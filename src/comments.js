// NX Kit: comments thread (nxkit__comments)
//
// Comments on one record. The thread shows the comments whose key matches the
// record (from the record model, or a fixed key), with one level of replies.
// Post, reply, and edit or delete your own (matched by email to the signed-in
// user). @First Last mentions are highlighted. New comments are stamped with
// the user's name, email and the time, and saved straight away.
//
// Publishes nxkit.comments.posted { key, id, mentions } after a post or reply.
// Every element carries a key (see nxcommon redraw note).

const styles = skuidRequire("comments.styles.js");
const schema = skuidRequire("comments.schema.js");
const nx = skuidRequire("nxcommon.js");
const P = nx.forSchema(schema);

const MENTION = /@([A-Z][\w'-]*(?: [A-Z][\w'-]*)?)/g;
function me(page) {
  let u = {};
  try { u = (page && page.utils && page.utils.userInfo) || (skuid.utils && skuid.utils.userInfo) || {}; } catch (e) { u = {}; }
  return { email: String(u.email || u.userName || "").toLowerCase(), name: u.name || ((u.firstName || "") + " " + (u.lastName || "")).trim() || u.email || "" };
}
const initials = n => String(n || "?").split(/\s+/).filter(Boolean).slice(0, 2).map(x => x[0].toUpperCase()).join("") || "?";
const idOf = r => String(r._id != null ? r._id : r.Id != null ? r.Id : r.id != null ? r.id : "");
function when(v) { const t = new Date(v).getTime(); return isNaN(t) ? 0 : t; }
function saved(r) { if (r && r.totalsuccess === false) throw new Error("save failed"); return r; }

["nxkit__comments", "comments"].forEach(CID => {
  skuid.componentType.register(CID, {
    ...styles,
    schema,

    init(c) {
      c._st = { draft: "", reply: null, edit: null, del: null, busy: false, msg: null };
      c._sub = nx.subscribe("models.loaded", () => nx.redraw(c));
    },
    destroy(c) { nx.unsubscribe(c._sub); },

    render(c, s, cpi, h) {
      const st = c._st;
      const wrap = kids => h("div", { key: "nx-cm-root", class: "nx-cm" }, kids);
      const f = nx.findModel(s.model);
      const kf = P.prop(s, "keyField"), bf = P.prop(s, "bodyField");
      if (!f || !bf) return wrap([h("div", { key: "err", class: "nx-cm-err" }, [P.txt(s, "textNoModel")])]);
      const m = f.model;
      const af = P.prop(s, "authorField"), ef = P.prop(s, "emailField"), df = P.prop(s, "dateField");
      const edf = P.prop(s, "editedField"), pf = P.prop(s, "parentField");

      // Which record?
      let key = P.prop(s, "recordKey");
      if (!key && s.recordModel) { const rf = nx.findModel(s.recordModel); const rr = rf && nx.rows(rf)[0]; const rk = P.prop(s, "recordKeyField"); if (rr && rk) key = rr[rk]; }
      key = key == null ? "" : String(key);

      const user = me(f.page);
      const flag = String(P.prop(s, "roParam") || "").replace(/[^A-Za-z0-9_]/g, "");
      const readOnly = !!flag && new RegExp("[?&]" + flag + "=1(&|$)").test(location.search);
      const mine = r => !!ef && !!user.email && String(r[ef] || "").toLowerCase() === user.email;

      const all = nx.rows(f).filter(r => !kf || !key || String(r[kf] == null ? "" : r[kf]) === key);
      const ids = new Set(all.map(idOf));
      const tops = all.filter(r => !pf || !r[pf] || !ids.has(String(r[pf])));
      const repliesOf = id => pf ? all.filter(r => String(r[pf] || "") === id).sort((a, b) => when(a[df]) - when(b[df])) : [];
      const newest = P.prop(s, "order") !== "oldest";
      tops.sort((a, b) => newest ? when(b[df]) - when(a[df]) : when(a[df]) - when(b[df]));

      const fail = e => { st.busy = false; st.msg = P.txt(s, "textError", { error: (nx.toError ? nx.toError(e) : e).message || "error" }); nx.redraw(c); };
      const post = (text, parentId) => {
        text = String(text || "").trim();
        if (!text || st.busy) return;
        st.busy = true; st.msg = null; nx.redraw(c);
        try {
          const vals = {};
          vals[bf] = text;
          if (kf && key) vals[kf] = key;
          if (af) vals[af] = user.name;
          if (ef) vals[ef] = user.email;
          if (df) vals[df] = new Date().toISOString();
          if (pf && parentId) vals[pf] = parentId;
          const row = m.createRow({ doAppend: true });
          m.updateRow(row, vals);
          Promise.resolve(m.save()).then(saved).then(() => {
            st.busy = false;
            if (parentId) st.reply = null; else st.draft = "";
            const mentions = []; let x; MENTION.lastIndex = 0; while ((x = MENTION.exec(text))) mentions.push(x[1]);
            nx.publish("nxkit.comments.posted", { key, id: idOf(row), mentions });
            nx.redraw(c);
          }).catch(e => { try { m.cancel(); } catch (x) { } fail(e); });
        } catch (e) { fail(e); }
      };
      const saveEdit = r => {
        const text = String(st.edit.text || "").trim(); if (!text || st.busy) return;
        st.busy = true; nx.redraw(c);
        const vals = {}; vals[bf] = text; if (edf) vals[edf] = new Date().toISOString();
        try { m.updateRow(r, vals); } catch (e) { fail(e); return; }
        Promise.resolve(m.save()).then(saved).then(() => { st.busy = false; st.edit = null; nx.redraw(c); }).catch(e => { try { m.cancel(); } catch (x) { } fail(e); });
      };
      const remove = r => {
        if (st.busy) return;
        st.busy = true; st.del = null; nx.redraw(c);
        try { m.deleteRow(r); } catch (e) { fail(e); return; }
        Promise.resolve(m.save()).then(saved).then(() => { st.busy = false; nx.redraw(c); }).catch(e => { try { m.cancel(); } catch (x) { } fail(e); });
      };

      // Body text with highlighted mentions.
      const bodyEls = (text, k) => {
        const out = []; let last = 0, x, n = 0; MENTION.lastIndex = 0;
        text = String(text || "");
        while ((x = MENTION.exec(text))) {
          if (x.index > last) out.push(text.slice(last, x.index));
          out.push(h("span", { key: k + "m" + (n++), class: "nx-cm-mention" }, [x[0]]));
          last = x.index + x[0].length;
        }
        if (last < text.length) out.push(text.slice(last));
        return out;
      };
      const ago = v => {
        const t = when(v); if (!t) return "";
        if (P.prop(s, "dateFormat") === "datetime") { try { return new Date(t).toLocaleString(undefined, { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }); } catch (e) { return ""; } }
        const d = (Date.now() - t) / 60000;
        if (d < 1) return P.txt(s, "textJustNow");
        if (d < 60) return P.txt(s, "textMinutes", { n: Math.floor(d) });
        if (d < 1440) return P.txt(s, "textHours", { n: Math.floor(d / 60) });
        return P.txt(s, "textDays", { n: Math.floor(d / 1440) });
      };
      const box = (k, value, placeholder, onInput) => h("textarea", { key: k, class: "nx-cm-input", value, placeholder, disabled: st.busy || readOnly, oninput: e => onInput(e.target.value) });

      const item = (r, depth) => {
        const id = idOf(r);
        const own = mine(r);
        const name = af ? String(r[af] || "") : "";
        const head = [h("span", { key: "a", class: "nx-cm-author" }, [name])];
        if (own) head.push(h("span", { key: "you", class: "nx-cm-you" }, [P.txt(s, "textYou")]));
        head.push(h("span", { key: "d", class: "nx-cm-date" }, [ago(r[df]) + (edf && r[edf] ? " · " + P.txt(s, "textEdited") : "")]));
        const main = [h("div", { key: "h", class: "nx-cm-head" }, head)];
        if (st.edit && st.edit.id === id) {
          main.push(box("eb", st.edit.text, "", v => { st.edit.text = v; }));
          main.push(h("div", { key: "er", class: "nx-cm-row" }, [
            h("button", { key: "s", type: "button", class: "nx-cm-btn" + (st.busy ? " nx-cm-off" : ""), disabled: st.busy, onclick: () => saveEdit(r) }, [P.txt(s, "textSave")]),
            h("button", { key: "c", type: "button", class: "nx-cm-btn2", onclick: () => { st.edit = null; nx.redraw(c); } }, [P.txt(s, "textCancel")])
          ]));
        } else main.push(h("div", { key: "b", class: "nx-cm-body" }, bodyEls(r[bf], "b" + id)));
        const acts = [];
        if (!readOnly && !(st.edit && st.edit.id === id)) {
          if (depth === 0 && pf && P.bool(s, "allowReply") && P.bool(s, "allowPost")) acts.push(h("button", { key: "r", type: "button", class: "nx-cm-link", onclick: () => { st.reply = { id, text: "" }; st.del = null; nx.redraw(c); } }, [P.txt(s, "textReply")]));
          if (own && P.bool(s, "allowEdit")) acts.push(h("button", { key: "e", type: "button", class: "nx-cm-link", onclick: () => { st.edit = { id, text: String(r[bf] || "") }; st.del = null; nx.redraw(c); } }, [P.txt(s, "textEdit")]));
          if (own && P.bool(s, "allowDelete")) acts.push(h("button", { key: "x", type: "button", class: "nx-cm-link", onclick: () => { st.del = id; nx.redraw(c); } }, [P.txt(s, "textDelete")]));
        }
        if (acts.length) main.push(h("div", { key: "acts", class: "nx-cm-acts" }, acts));
        if (st.del === id) main.push(h("div", { key: "cf", class: "nx-cm-confirm" }, [
          h("span", { key: "q" }, [P.txt(s, "textConfirmDelete")]),
          h("button", { key: "y", type: "button", class: "nx-cm-danger", onclick: () => remove(r) }, [P.txt(s, "textYes")]),
          h("button", { key: "n", type: "button", class: "nx-cm-btn2", onclick: () => { st.del = null; nx.redraw(c); } }, [P.txt(s, "textCancel")])
        ]));
        if (depth === 0) {
          const reps = repliesOf(id).map(x => item(x, 1));
          if (st.reply && st.reply.id === id) {
            reps.push(h("div", { key: "rb", class: "nx-cm-compose" }, [
              box("rt", st.reply.text, P.txt(s, "textReplyPlaceholder", { name }), v => { st.reply.text = v; }),
              h("div", { key: "rr", class: "nx-cm-row" }, [
                h("button", { key: "p", type: "button", class: "nx-cm-btn" + (st.busy ? " nx-cm-off" : ""), disabled: st.busy, onclick: () => post(st.reply.text, id) }, [P.txt(s, "textReply")]),
                h("button", { key: "c", type: "button", class: "nx-cm-btn2", onclick: () => { st.reply = null; nx.redraw(c); } }, [P.txt(s, "textCancel")])
              ])
            ]));
          }
          if (reps.length) main.push(h("div", { key: "reps", class: "nx-cm-replies" }, reps));
        }
        return h("div", { key: "i" + id, class: "nx-cm-item" }, [
          h("div", { key: "av", class: "nx-cm-avatar" + (own ? " nx-cm-avatar-me" : "") }, [initials(name)]),
          h("div", { key: "mn", class: "nx-cm-main" }, main)
        ]);
      };

      const kids = [];
      const title = P.prop(s, "title");
      if (title) kids.push(h("p", { key: "t", class: "nx-cm-title" }, [title, h("span", { key: "n", class: "nx-cm-count" }, [String(all.length)])]));
      const compose = (!readOnly && P.bool(s, "allowPost")) ? h("div", { key: "compose", class: "nx-cm-compose" }, [
        box("nb", st.draft, P.txt(s, "textPlaceholder"), v => { st.draft = v; }),
        h("div", { key: "pr", class: "nx-cm-row" }, [h("button", { key: "p", type: "button", class: "nx-cm-btn" + (st.busy ? " nx-cm-off" : ""), disabled: st.busy, onclick: () => post(st.draft, null) }, [P.txt(s, "textPost")])])
      ]) : null;
      const bottom = P.prop(s, "composerPosition") === "bottom";
      if (compose && !bottom) kids.push(compose);
      if (st.msg) kids.push(h("div", { key: "msg", class: "nx-cm-err" }, [st.msg]));
      const mh = P.prop(s, "maxHeight");
      kids.push(h("div", { key: "thread", class: "nx-cm-thread", styles: mh ? { maxHeight: mh } : {} },
        tops.length ? tops.map(r => item(r, 0)) : [h("div", { key: "empty", class: "nx-cm-note" }, [P.txt(s, "textEmpty")])]));
      if (compose && bottom) kids.push(compose);
      return wrap(kids);
    }
  });
});
