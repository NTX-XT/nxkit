// NX Kit: share access (nxkit__share)
//
// A Share button for a dashboard or page, for a colleague who has no access yet.
// The user enters the colleague's work email (and name, level and a note if asked).
// The component checks the email and its domain, then starts a component workflow
// or a page action sequence with the details. That workflow does the real work:
// approval if wanted, adding the tenant user, putting them in the group that holds
// the app's permission set, sending the email, and writing the share log.
// Nothing is granted from the browser and no credential is ever in the page.
// Every check here is a convenience, not security: anyone can start the workflow from the
// browser with values of their own. The workflow must map the level to a group from its
// own list, re-check the domain and take the requester from its initiator (connector README).
// With a share log model, the component lists who the page is shared with and
// re-reads the log while a share is still in progress.
//
// Publishes nxkit.share.requested { email, level } after the start succeeds.

const styles = skuidRequire("share.styles.js");
const schema = skuidRequire("share.schema.js");
const nx = skuidRequire("nxcommon.js");
const P = nx.forSchema(schema);
// Numbered slot properties and the text property each one fills (see nxcommon withSlots).
const SLOT_RULES = [{ "p": "status", "m": 6, "k": ["Value", "Colour"], "o": [["statusColours", "map:Colour"]] }, { "p": "pending", "m": 4, "k": ["Value"], "o": [["pendingValues", "list"]] }, { "p": "domain", "m": 6, "k": ["Value"], "o": [["domains", "list"]] }, { "p": "level", "m": 4, "k": ["Label", "Value"], "o": [["levels", "map:Value"]] }];
const KINDS = ["primary", "success", "warning", "error", "neutral"];

function me(page) {
  let u = {};
  try { u = (page && page.utils && page.utils.userInfo) || (skuid.utils && skuid.utils.userInfo) || {}; } catch (e) { u = {}; }
  return { email: String(u.email || u.userName || ""), name: u.name || ((u.firstName || "") + " " + (u.lastName || "")).trim() || "" };
}
// "Viewer=grp-1, Editor=grp-2" -> [{ label, value }] in order.
function pairList(text) {
  return String(text || "").split(",").map(p => { const i = p.indexOf("="); return i < 1 ? null : { label: p.slice(0, i).trim(), value: p.slice(i + 1).trim() }; }).filter(Boolean);
}
function kindMap(text) {
  const m = {};
  pairList(text).forEach(p => { m[p.label.toLowerCase()] = p.value.toLowerCase(); });
  return m;
}
const domainOf = email => { const i = String(email || "").lastIndexOf("@"); return i < 0 ? "" : String(email).slice(i + 1).trim().toLowerCase(); };
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

["nxkit__share", "share"].forEach(CID => {
  skuid.componentType.register(CID, {
    ...styles,
    schema,

    init(c) {
      c._st = { open: false, email: "", first: "", last: "", note: "", level: 0, busy: false, msg: null, ok: false, copied: false, timer: null, until: 0 };
      c._sub = nx.subscribe("models.loaded", () => nx.redraw(c));
    },
    destroy(c) { nx.unsubscribe(c._sub); if (c._st.timer) clearInterval(c._st.timer); },

    // Every element carries a key (see nxcommon redraw note).
    render(c, s, cpi, h) {
      s = nx.withSlots(s, SLOT_RULES);
      const st = c._st;
      const wrap = kids => h("div", { key: "nx-sh-root", class: "nx-sh" }, kids);
      const f = s.model ? nx.findModel(s.model) : null;
      const page = (f && f.page) || nx.anyPage();
      const user = me(page);

      const runWith = P.prop(s, "runWith") || "workflow";
      const target = String(runWith === "sequence" ? P.prop(s, "sequenceName") || "" : P.prop(s, "workflowId") || "").trim();
      if (!target) return wrap([h("div", { key: "err", class: "nx-sh-err" }, [P.txt(s, "textNoTarget")])]);

      const levels = pairList(P.prop(s, "levels"));
      let domains = P.list(s, "domains").map(d => d.replace(/^@/, "").toLowerCase());
      if (!domains.length && domainOf(user.email)) domains = [domainOf(user.email)];
      const link = String(P.prop(s, "linkUrl") || "").trim() || String(window.location.href).split("#")[0];
      const ef = P.prop(s, "emailField"), nf = P.prop(s, "nameField"), sf = P.prop(s, "statusField"), lf = P.prop(s, "levelField"), df = P.prop(s, "dateField"), bf = P.prop(s, "byField");
      const pending = P.list(s, "pendingValues").map(x => x.toLowerCase());
      const isPending = r => !!sf && pending.indexOf(String(r[sf] == null ? "" : r[sf]).toLowerCase()) >= 0;
      const logRows = f && ef ? nx.rows(f).filter(r => r[ef]) : [];

      // Stop re-reading once nothing is in progress.
      if (st.timer && st.settle && !logRows.some(isPending)) { clearInterval(st.timer); st.timer = null; }
      const poll = () => {
        if (!f) return;
        if (st.timer) clearInterval(st.timer);
        st.settle = false;
        st.until = Date.now() + Math.max(1, P.num(s, "pollMinutes") || 3) * 60000;
        let n = 0;
        st.timer = setInterval(() => {
          if (Date.now() > st.until) { clearInterval(st.timer); st.timer = null; return; }
          // Give the workflow two reads to write its first row before "nothing pending" can stop the polling.
          if (++n >= 2) st.settle = true;
          Promise.resolve(f.model.updateData()).then(() => nx.redraw(c)).catch(() => { });
        }, Math.max(2, P.num(s, "pollSeconds") || 5) * 1000);
      };

      const fail = m => { st.ok = false; st.msg = m; nx.redraw(c); };
      const send = () => {
        if (st.busy) return;
        const email = String(st.email || "").trim().toLowerCase();
        if (!EMAIL.test(email)) return fail(P.txt(s, "textBadEmail"));
        if (domains.length && domains.indexOf(domainOf(email)) < 0) return fail(P.txt(s, "textBadDomain", { domains: domains.join(", ") }));
        if (!P.bool(s, "allowSelf") && user.email && email === user.email.toLowerCase()) return fail(P.txt(s, "textSelf"));
        const askName = P.bool(s, "askName");
        const first = String(st.first || "").trim(), last = String(st.last || "").trim();
        if (askName && (!first || !last)) return fail(P.txt(s, "textNeedName"));
        const dupe = logRows.find(r => String(r[ef]).trim().toLowerCase() === email && sf && !/fail|declin|reject|revok|remov/i.test(String(r[sf] || "")));
        if (dupe) return fail(P.txt(s, "textAlready", { email, status: String(dupe[sf] || "") }));
        const lvl = levels[Math.min(st.level, Math.max(0, levels.length - 1))] || { label: "", value: "" };
        const vars = {};
        const put = (key, v) => { const name = String(P.prop(s, key) || "").trim(); if (name) vars[name] = v == null ? "" : String(v); };
        put("varEmail", email); put("varFirstName", first); put("varLastName", last); put("varLevel", lvl.value); put("varLevelLabel", lvl.label);
        put("varLink", link); put("varNote", String(st.note || "").trim()); put("varBy", user.email); put("varByName", user.name);
        st.busy = true; st.msg = null; nx.redraw(c);
        let p;
        try {
          if (runWith === "sequence") p = nx.runNamedSeq(target, vars);
          else {
            const params = Object.keys(vars).map(k => '<parameter name="' + nx.xesc(/^se_/.test(k) ? k : "se_" + k) + '" scope="body" value="' + nx.xesc(vars[k]) + '"/>').join("");
            p = nx.runSeq(page, '<action type="datasource-action" actionname="start_a_specific_component_workflow" datasource="ntx__Automation"><parameters><parameter name="workflow_id" scope="path" value="' + nx.xesc(target) + '" required="true"/>' + params + "</parameters></action>");
          }
        } catch (e) { p = Promise.reject(e); }
        Promise.resolve(p).then(() => {
          st.busy = false; st.ok = true; st.msg = P.txt(s, "textSent", { email });
          st.email = ""; st.first = ""; st.last = ""; st.note = "";
          if (!P.bool(s, "startOpen")) st.open = false;
          nx.publish("nxkit.share.requested", { email, level: lvl.label });
          poll();
          if (f) return Promise.resolve(f.model.updateData());
        }).then(() => nx.redraw(c)).catch(e => {
          st.busy = false; st.ok = false; st.msg = P.txt(s, "textError", { error: nx.toError(e).message || "error" }); nx.redraw(c);
        });
      };
      const copy = () => {
        const done = () => { st.copied = true; nx.redraw(c); setTimeout(() => { st.copied = false; nx.redraw(c); }, 2000); };
        try { navigator.clipboard.writeText(link).then(done, () => { }); } catch (e) { }
      };

      const kids = [];
      const title = P.prop(s, "title");
      if (title) kids.push(h("p", { key: "title", class: "nx-sh-title" }, [title]));
      const formOpen = st.open || P.bool(s, "startOpen");

      if (!formOpen) kids.push(h("div", { key: "bar", class: "nx-sh-actions" }, [
        h("button", { key: "open", type: "button", class: "nx-sh-btn nx-sh-primary", onclick: () => { st.open = true; st.msg = null; nx.redraw(c); } }, [P.txt(s, "textShare")])
      ]));
      else {
        const field = (key, label, input) => h("label", { key: key, class: "nx-sh-field" }, [h("span", { key: "l", class: "nx-sh-label" }, [label]), input]);
        const text = (key, prop, type) => h("input", { key: "i", type: type || "text", class: "nx-sh-input", value: st[prop] || "", oninput: e => { st[prop] = e.target.value; }, onchange: () => nx.redraw(c) }, []);
        const form = [h("p", { key: "intro", class: "nx-sh-intro" }, [P.txt(s, "textIntro")])];
        form.push(field("email", P.txt(s, "textEmail"), text("email", "email", "email")));
        if (P.bool(s, "askName")) form.push(h("div", { key: "names", class: "nx-sh-row" }, [field("first", P.txt(s, "textFirst"), text("first", "first")), field("last", P.txt(s, "textLast"), text("last", "last"))]));
        if (levels.length > 1) form.push(field("level", P.txt(s, "textLevel"), h("select", { key: "i", class: "nx-sh-input", onchange: e => { st.level = Number(e.target.value) || 0; nx.redraw(c); } },
          levels.map((l, i) => h("option", { key: "o" + i, value: String(i), selected: i === st.level }, [l.label])))));
        if (P.bool(s, "askNote")) form.push(field("note", P.txt(s, "textNote"), h("textarea", { key: "i", class: "nx-sh-input nx-sh-area", rows: "2", value: st.note || "", oninput: e => { st.note = e.target.value; } }, [])));
        const acts = [h("button", { key: "send", type: "button", class: "nx-sh-btn nx-sh-primary" + (st.busy ? " nx-sh-off" : ""), disabled: st.busy, onclick: send }, [st.busy ? P.txt(s, "textSending") : P.txt(s, "textSend")])];
        if (!P.bool(s, "startOpen")) acts.push(h("button", { key: "cancel", type: "button", class: "nx-sh-btn", disabled: st.busy, onclick: () => { st.open = false; st.msg = null; nx.redraw(c); } }, [P.txt(s, "textCancel")]));
        form.push(h("div", { key: "acts", class: "nx-sh-actions" }, acts));
        kids.push(h("div", { key: "form", class: "nx-sh-form" }, form));
      }
      if (st.msg) kids.push(h("div", { key: "msg", class: st.ok ? "nx-sh-ok" : "nx-sh-err" }, [st.msg]));

      if (P.bool(s, "showLink")) kids.push(h("div", { key: "link", class: "nx-sh-linkrow" }, [
        h("span", { key: "l", class: "nx-sh-label" }, [P.txt(s, "textLink")]),
        h("span", { key: "u", class: "nx-sh-url", title: link }, [link]),
        h("button", { key: "c", type: "button", class: "nx-sh-btn nx-sh-small", onclick: copy }, [st.copied ? P.txt(s, "textCopied") : P.txt(s, "textCopy")])
      ]));

      if (P.bool(s, "showList") && f && ef) {
        const kinds = kindMap(P.prop(s, "statusColours"));
        const max = Math.max(1, P.num(s, "maxRows") || 8);
        const sorted = logRows.slice().sort((a, b) => df ? String(b[df] || "").localeCompare(String(a[df] || "")) : 0).slice(0, max);
        const list = [h("p", { key: "lt", class: "nx-sh-listtitle" }, [P.txt(s, "textListTitle")])];
        if (!sorted.length) list.push(h("div", { key: "empty", class: "nx-sh-note" }, [P.txt(s, "textListEmpty")]));
        sorted.forEach((r, i) => {
          const status = sf ? String(r[sf] == null ? "" : r[sf]) : "";
          let kind = kinds[status.toLowerCase()] || "neutral"; if (KINDS.indexOf(kind) < 0) kind = "neutral";
          const who = nf && r[nf] ? String(r[nf]) : String(r[ef]);
          const sub = [nf && r[nf] ? String(r[ef]) : "", lf && r[lf] ? String(r[lf]) : "", df && r[df] ? (nx.toDay(r[df]) ? nx.toDay(r[df]).toLocaleDateString() : "") : "", bf && r[bf] ? P.txt(s, "textBy", { name: String(r[bf]) }) : ""].filter(Boolean).join(" · ");
          list.push(h("div", { key: "r" + (r._id || r.Id || r.id || i), class: "nx-sh-item" }, [
            h("div", { key: "t", class: "nx-sh-itemtext" }, [h("span", { key: "w", class: "nx-sh-who" }, [who]), h("span", { key: "s", class: "nx-sh-sub" }, [sub])]),
            status ? h("span", { key: "chip", class: "nx-sh-chip nx-sh-c-" + kind }, [status]) : h("span", { key: "chip" }, [])
          ]));
        });
        kids.push(h("div", { key: "list", class: "nx-sh-list" }, list));
      }
      return wrap(kids);
    }
  });
});
