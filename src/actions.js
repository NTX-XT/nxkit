// NX Kit: action bar (nxkit__actions)
//
// A row of buttons, each configured in its own property section: run an action
// sequence, start a component workflow (with start variables merged from the
// record), open a link, or save or cancel the record model.
//
// Permission-aware: each button can need edit or create permission on a probe
// field. Apps fills in field metadata (editable, createable) from the user's
// permission set, so a user who can't edit that field doesn't get the button.
// Add ?nxRO=1 (or the flag set in Data) to the URL to see the read-only view.
// This hides controls only; the permission set still protects the data.
//
// Publishes nxkit.action.done { label, type } after an action succeeds.

const styles = skuidRequire("actions.styles.js");
const schema = skuidRequire("actions.schema.js");
const nx = skuidRequire("nxcommon.js");
const P = nx.forSchema(schema);
// Numbered slot properties and the text property each one fills (see nxcommon withSlots).
const SLOT_RULES = [{"p":"a1Var","m":3,"k":["Name","Value"],"o":[["a1Vars","map:Value"]]},{"p":"a2Var","m":3,"k":["Name","Value"],"o":[["a2Vars","map:Value"]]},{"p":"a3Var","m":3,"k":["Name","Value"],"o":[["a3Vars","map:Value"]]},{"p":"a4Var","m":3,"k":["Name","Value"],"o":[["a4Vars","map:Value"]]},{"p":"a5Var","m":3,"k":["Name","Value"],"o":[["a5Vars","map:Value"]]},{"p":"a6Var","m":3,"k":["Name","Value"],"o":[["a6Vars","map:Value"]]},{"to":"a1ShowWhen","when":["a1WhenField","a1WhenIs","a1When",3]},{"to":"a2ShowWhen","when":["a2WhenField","a2WhenIs","a2When",3]},{"to":"a3ShowWhen","when":["a3WhenField","a3WhenIs","a3When",3]},{"to":"a4ShowWhen","when":["a4WhenField","a4WhenIs","a4When",3]},{"to":"a5ShowWhen","when":["a5WhenField","a5WhenIs","a5When",3]},{"to":"a6ShowWhen","when":["a6WhenField","a6WhenIs","a6When",3]}];
const SLOTS = 6;

// {field} placeholders filled from a row. Unknown fields become "".
function merge(text, row) {
  return String(text || "").replace(/\{\{?([A-Za-z0-9_.]+)\}?\}/g, (m, k) => {
    const v = row ? row[k] : undefined;
    return v == null ? "" : String(v);
  });
}
// The same for a link: a value is URL-encoded unless it starts the link (so a {Website}
// field can hold a whole URL), then only http(s), mailto, tel or relative links pass.
function mergeUrl(text, row) {
  const t = String(text || "");
  const u = t.replace(/\{\{?([A-Za-z0-9_.]+)\}?\}/g, (m, k, at) => {
    const v = row ? row[k] : undefined;
    const sv = v == null ? "" : String(v);
    return at === 0 ? sv : encodeURIComponent(sv);
  });
  return nx.safeUrl(u);
}
// "name={field}, other=text" -> { name: "...", other: "text" }
function parseVars(text, row) {
  const out = {};
  String(text || "").split(",").forEach(pair => {
    const i = pair.indexOf("=");
    if (i < 1) return;
    const k = pair.slice(0, i).trim(); if (!k) return;
    out[k] = merge(pair.slice(i + 1).trim(), row);
  });
  return out;
}
// "status=New,In Review" or "status!=Closed". Blank = always true.
function showWhen(rule, row) {
  rule = String(rule || "").trim();
  if (!rule) return true;
  const m = /^([A-Za-z0-9_.]+)\s*(!=|=)\s*(.*)$/.exec(rule);
  if (!m) return true;
  const vals = m[3].split(",").map(x => x.trim());
  const v = row ? String(row[m[1]] == null ? "" : row[m[1]]) : "";
  const hit = vals.indexOf(v) >= 0;
  return m[2] === "=" ? hit : !hit;
}
// Skuid model.save() resolves with { totalsuccess } rather than rejecting.
function saved(r) {
  if (r && r.totalsuccess === false) throw new Error("save failed");
  return r;
}

["nxkit__actions", "actions"].forEach(CID => {
  skuid.componentType.register(CID, {
    ...styles,
    schema,

    init(c) {
      c._st = { busy: null, confirm: null, msg: null, ok: false };
      c._sub = nx.subscribe("models.loaded", () => nx.redraw(c));
    },
    destroy(c) { nx.unsubscribe(c._sub); },

    // Every element carries a key (see nxcommon redraw note).
    render(c, s, cpi, h) {
      s = nx.withSlots(s, SLOT_RULES);
      const st = c._st;
      const framed = P.bool(s, "framed");
      const wrap = kids => h("div", { key: "nx-ab-root", class: "nx-ab" + (framed ? " nx-ab-framed" : "") }, kids);

      // Configured buttons.
      const acts = [];
      for (let i = 1; i <= SLOTS; i++) {
        const label = P.prop(s, "a" + i + "Label");
        if (label) acts.push({
          i, label, type: P.prop(s, "a" + i + "Type"), target: P.prop(s, "a" + i + "Target"), vars: P.prop(s, "a" + i + "Vars"),
          style: P.prop(s, "a" + i + "Style"), icon: P.prop(s, "a" + i + "Icon"), needs: P.prop(s, "a" + i + "Needs"),
          when: P.prop(s, "a" + i + "ShowWhen"), confirm: P.prop(s, "a" + i + "Confirm"), done: P.prop(s, "a" + i + "Done")
        });
      }
      if (!acts.length) return wrap([h("div", { key: "err", class: "nx-ab-err" }, [P.txt(s, "textNoActions")])]);

      const rec = s.model ? nx.findModel(s.model) : null;
      const row = rec ? nx.rows(rec)[0] : null;

      // Permission probe: null = no check, else { edit, create, known }.
      let perm = null, probeNote = null;
      const pf = P.prop(s, "probeField");
      const flag = P.prop(s, "roParam");
      const forced = !!flag && new RegExp("[?&]" + String(flag).replace(/[^A-Za-z0-9_]/g, "") + "=1(&|$)").test(location.search);
      if (forced) perm = { edit: false, create: false };
      else if (pf) {
        const pm = s.probeModel ? nx.findModel(s.probeModel) : rec;
        let fld = null;
        try { fld = pm && pm.model.getField ? pm.model.getField(pf) : null; } catch (e) { fld = null; }
        if (!pm) perm = { edit: false, create: false };
        else if (!fld) { perm = { edit: false, create: false }; probeNote = "Action bar: probe field \"" + pf + "\" isn't on the model."; }
        else perm = { edit: fld.editable === true, create: fld.createable === true };
      }
      const allowed = a => {
        if (!perm || a.needs === "none") return true;
        if (a.needs === "create") return perm.create;
        if (a.needs === "editcreate") return perm.edit && perm.create;
        return perm.edit;
      };

      const run = a => {
        if (st.busy) return;
        st.busy = a.i; st.confirm = null; st.ok = false;
        st.msg = P.txt(s, "textWorking", { label: a.label });
        nx.redraw(c);
        const page = (rec && rec.page) || nx.anyPage();
        const target = merge(a.target, row);
        let p;
        try {
          if (a.type === "workflow") {
            if (!target) throw new Error("no workflow id");
            const vars = parseVars(a.vars, row);
            const params = Object.keys(vars).map(k => '<parameter name="' + nx.xesc(/^se_/.test(k) ? k : "se_" + k) + '" scope="body" value="' + nx.xesc(vars[k]) + '"/>').join("");
            p = nx.runSeq(page, '<action type="datasource-action" actionname="start_a_specific_component_workflow" datasource="ntx__Automation"><parameters><parameter name="workflow_id" scope="path" value="' + nx.xesc(target) + '" required="true"/>' + params + "</parameters></action>");
          } else if (a.type === "sequence") {
            if (!target) throw new Error("no action sequence");
            p = nx.runNamedSeq(target, parseVars(a.vars, row)).then(r => { if (r && r.status === "error") throw new Error(r.message || "error"); return r; });
          } else if (a.type === "link" || a.type === "linknew") {
            if (!target) throw new Error("no link");
            const url = mergeUrl(a.target, row);
            if (!url) throw new Error("link not allowed (only http, https, mailto and tel)");
            if (a.type === "linknew") window.open(url, "_blank", "noopener"); else window.location.href = url;
            p = Promise.resolve();
          } else if (a.type === "save") {
            if (!rec) throw new Error("no record model");
            p = Promise.resolve(rec.model.save()).then(saved);
          } else if (a.type === "cancel") {
            if (!rec) throw new Error("no record model");
            rec.model.cancel(); p = Promise.resolve();
          } else throw new Error("unknown action type");
        } catch (e) { p = Promise.reject(e); }
        p.then(() => {
          st.busy = null; st.ok = true;
          st.msg = a.done ? merge(a.done, row) : P.txt(s, "textDone", { label: a.label });
          nx.publish("nxkit.action.done", { label: a.label, type: a.type });
          // A workflow or sequence may change the record: reload it.
          if (rec && (a.type === "workflow" || a.type === "sequence")) { try { rec.model.updateData(); } catch (e) { } }
          nx.redraw(c);
        }).catch(e => {
          st.busy = null; st.ok = false;
          st.msg = P.txt(s, "textError", { label: a.label, error: (e && e.message) || "error" });
          nx.redraw(c);
        });
      };

      const size = P.prop(s, "size") || "medium";
      const align = P.prop(s, "align") || "start";
      const disableMode = P.prop(s, "noPermission") === "disable";
      const btns = [];
      let shown = 0, blocked = 0;
      acts.forEach(a => {
        if (!showWhen(a.when, row)) return;
        const ok = allowed(a);
        if (!ok) blocked++;
        if (!ok && !disableMode) return;
        shown++;
        const cls = "nx-ab-btn nx-ab-" + size + " nx-ab-" + (a.style || "secondary") + (align === "stretch" ? " nx-ab-grow" : "") + (!ok || (st.busy && st.busy !== a.i) ? " nx-ab-off" : "");
        btns.push(h("button", {
          key: "b" + a.i, type: "button", class: cls, disabled: !ok || !!st.busy,
          title: ok ? (a.label) : P.txt(s, "textNoAccess"),
          onclick: () => { if (!ok) return; if (a.confirm) { st.confirm = a.i; st.msg = null; nx.redraw(c); } else run(a); }
        }, [a.icon ? h("span", { key: "ic", "aria-hidden": "true" }, [a.icon]) : null, h("span", { key: "lb" }, [st.busy === a.i ? "…" + a.label : a.label])].filter(Boolean)));
      });

      const kids = [];
      const title = P.prop(s, "title");
      const rowKids = [];
      if (title && btns.length) rowKids.push(h("span", { key: "title", class: "nx-ab-title" }, [title]));
      btns.forEach(b => rowKids.push(b));
      if (rowKids.length) kids.push(h("div", { key: "row", class: "nx-ab-row nx-ab-" + align }, rowKids));

      // Inline confirmation (no browser dialogs).
      const ca = st.confirm && acts.find(a => a.i === st.confirm);
      if (ca) kids.push(h("div", { key: "confirm", class: "nx-ab-confirm" }, [
        h("span", { key: "q" }, [merge(ca.confirm, row)]),
        h("button", { key: "yes", type: "button", class: "nx-ab-btn nx-ab-small nx-ab-primary", onclick: () => run(ca) }, [P.txt(s, "textYes")]),
        h("button", { key: "no", type: "button", class: "nx-ab-btn nx-ab-small nx-ab-link", onclick: () => { st.confirm = null; nx.redraw(c); } }, [P.txt(s, "textNo")])
      ]));

      // Some buttons were withheld for lack of permission: say so once.
      if (blocked && P.bool(s, "showReadOnly")) kids.push(h("div", { key: "ro", class: "nx-ab-ro" }, [P.txt(s, "textReadOnly")]));
      if (probeNote) kids.push(h("div", { key: "probe", class: "nx-ab-err" }, [probeNote]));
      if (st.msg) kids.push(h("div", { key: "msg", class: st.busy ? "nx-ab-note" : (st.ok ? "nx-ab-ok" : "nx-ab-err") }, [st.msg]));
      return wrap(kids);
    }
  });
});
