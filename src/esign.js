// NX Kit: eSign status and signing launcher (nxkit__esign)
//
// A status chip and a "Sign now" button for a record that needs a signature.
// The signing page opens in a popup (signing services won't load in a frame),
// and the record is re-read every few seconds until the status moves to signed
// or declined, so the page updates without a manual refresh.
// If the record has no signing link yet, "Prepare for signing" runs an action
// sequence or starts a component workflow that writes the link back, and the
// component waits for it. Browsers only allow a popup straight from a click,
// so once the link arrives the user clicks "Sign now" (no surprise popups).
// Only the status and link fields are read. Keys for the signing service are
// never touched here; they stay in the workflow that creates the link.
//
// Publishes nxkit.esign.status { status, state } when the status changes.

const styles = skuidRequire("esign.styles.js");
const schema = skuidRequire("esign.schema.js");
const nx = skuidRequire("nxcommon.js");
const P = nx.forSchema(schema);
// Numbered slot properties and the text property each one fills (see nxcommon withSlots).
const SLOT_RULES = [{"p":"status","m":6,"k":["Value","Colour"],"o":[["statusColours","map:Colour"]]},{"p":"ready","m":4,"k":["Value"],"o":[["readyValues","list"]]},{"p":"var","m":4,"k":["Name","Value"],"o":[["prepareVars","map:Value"]]}];

function merge(text, row) {
  return String(text || "").replace(/\{\{?([A-Za-z0-9_.]+)\}?\}/g, (m, k) => (row && row[k] != null ? String(row[k]) : ""));
}
function parseVars(text, row) {
  const out = {};
  String(text || "").split(",").forEach(pair => {
    const i = pair.indexOf("="); if (i < 1) return;
    const k = pair.slice(0, i).trim(); if (k) out[k] = merge(pair.slice(i + 1).trim(), row);
  });
  return out;
}
// "Signed=success, Declined=error" -> { signed: "success", declined: "error" }
function colourMap(text) {
  const m = {};
  String(text || "").split(",").forEach(p => { const i = p.indexOf("="); if (i > 0) m[p.slice(0, i).trim().toLowerCase()] = p.slice(i + 1).trim().toLowerCase(); });
  return m;
}
const inList = (v, list) => list.map(x => x.toLowerCase()).indexOf(String(v || "").toLowerCase()) >= 0;

["nxkit__esign", "esign"].forEach(CID => {
  skuid.componentType.register(CID, {
    ...styles,
    schema,

    init(c) {
      c._st = { phase: "idle", msg: null, err: false, blocked: null, timer: null, until: 0, last: undefined };
      c._sub = nx.subscribe("models.loaded", () => nx.redraw(c));
    },
    destroy(c) { nx.unsubscribe(c._sub); if (c._st.timer) clearInterval(c._st.timer); },

    // Every element carries a key (see nxcommon redraw note).
    render(c, s, cpi, h) {
      s = nx.withSlots(s, SLOT_RULES);
      const st = c._st;
      const inline = P.prop(s, "layout") === "inline";
      const wrap = kids => h("div", { key: "nx-es-root", class: "nx-es" + (inline ? " nx-es-inline" : "") }, kids);
      const f = nx.findModel(s.model);
      const sf = P.prop(s, "statusField");
      if (!s.model || !f || !sf) return wrap([h("div", { key: "err", class: "nx-es-err" }, [P.txt(s, "textNoModel")])]);

      const row = nx.rows(f)[0];
      const title = P.prop(s, "title");
      const head = [];
      if (title) head.push(h("p", { key: "t", class: "nx-es-title" }, [title]));
      if (!row) return wrap(head.concat([h("div", { key: "empty", class: "nx-es-note" }, [P.txt(s, "textEmpty")])]));

      const lf = P.prop(s, "linkField");
      const status = row[sf] == null || row[sf] === "" ? P.txt(s, "textNotStarted") : String(row[sf]);
      // Only http(s) links are used: anyone who can edit the field must not be able to plant javascript:.
      const link = lf ? nx.safeUrl(row[lf]) : null;
      const signed = inList(row[sf], P.list(s, "signedValues"));
      const declined = inList(row[sf], P.list(s, "declinedValues"));
      const ready = P.list(s, "readyValues");
      const canSign = !!link && !signed && !declined && (!ready.length || inList(row[sf], ready));

      // Status change: tell the page, and stop waiting once it's final.
      if (st.last !== undefined && st.last !== row[sf]) nx.publish("nxkit.esign.status", { status: row[sf], state: signed ? "signed" : declined ? "declined" : "open" });
      st.last = row[sf];
      if ((signed || declined) && st.timer) { clearInterval(st.timer); st.timer = null; st.phase = "done"; st.blocked = null; }
      if (st.phase === "waitlink" && link && st.timer) { clearInterval(st.timer); st.timer = null; st.phase = "ready"; }

      // Re-read the record every few seconds until `stop()` says so.
      const poll = phase => {
        if (st.timer) clearInterval(st.timer);
        st.phase = phase;
        st.until = Date.now() + Math.max(1, P.num(s, "pollMinutes") || 10) * 60000;
        st.timer = setInterval(() => {
          if (Date.now() > st.until) { clearInterval(st.timer); st.timer = null; st.phase = "timeout"; nx.redraw(c); return; }
          Promise.resolve(f.model.updateData()).then(() => nx.redraw(c)).catch(() => { });
        }, Math.max(2, P.num(s, "pollSeconds") || 5) * 1000);
      };

      const sign = () => {
        st.msg = null; st.err = false; st.blocked = null;
        const w = Math.round(P.num(s, "popupWidth") || 960), ht = Math.round(P.num(s, "popupHeight") || 760);
        let win = null;
        // Open blank first so a blocked popup can still be detected, cut the opener link, then load the signing page.
        try { win = window.open("", "nxkit-esign", "popup=yes,width=" + w + ",height=" + ht); if (win) { try { win.opener = null; } catch (e) { } win.location.href = link; } } catch (e) { win = null; }
        if (!win) st.blocked = link;
        poll("waitsign");
        nx.redraw(c);
      };
      const prepare = () => {
        // One envelope per click: a second click while preparing would start the workflow again.
        if (st.phase === "waitlink") return;
        st.msg = null; st.err = false;
        const type = P.prop(s, "prepareType"), target = merge(P.prop(s, "prepareTarget"), row);
        let p;
        try {
          if (type === "workflow") {
            const vars = parseVars(P.prop(s, "prepareVars"), row);
            const params = Object.keys(vars).map(k => '<parameter name="' + nx.xesc(/^se_/.test(k) ? k : "se_" + k) + '" scope="body" value="' + nx.xesc(vars[k]) + '"/>').join("");
            p = nx.runSeq(f.page, '<action type="datasource-action" actionname="start_a_specific_component_workflow" datasource="ntx__Automation"><parameters><parameter name="workflow_id" scope="path" value="' + nx.xesc(target) + '" required="true"/>' + params + "</parameters></action>");
          } else p = nx.runNamedSeq(target, parseVars(P.prop(s, "prepareVars"), row)).then(r => { if (r && r.status === "error") throw new Error(r.message || "error"); return r; });
        } catch (e) { p = Promise.reject(e); }
        poll("waitlink");
        nx.redraw(c);
        p.then(() => Promise.resolve(f.model.updateData())).then(() => nx.redraw(c)).catch(e => {
          if (st.timer) { clearInterval(st.timer); st.timer = null; }
          st.phase = "idle"; st.err = true; st.msg = P.txt(s, "textError", { error: (e && e.message) || "error" }); nx.redraw(c);
        });
      };
      const refresh = () => { st.phase = "idle"; st.msg = null; Promise.resolve(f.model.updateData()).then(() => nx.redraw(c)).catch(() => { }); };

      // Chip.
      const cmap = colourMap(P.prop(s, "statusColours"));
      let kind = cmap[String(status).toLowerCase()] || (signed ? "success" : declined ? "error" : "neutral");
      if (["success", "warning", "error", "primary", "neutral"].indexOf(kind) < 0) kind = "neutral";
      head.push(h("span", { key: "chip", class: "nx-es-chip nx-es-c-" + kind }, [h("span", { key: "dot", class: "nx-es-dot" }, []), h("span", { key: "lb" }, [status])]));
      const kids = [h("div", { key: "head", class: "nx-es-head" }, head)];
      const tf = P.prop(s, "titleField");
      if (tf && row[tf]) kids.push(h("div", { key: "doc", class: "nx-es-doc" }, [String(row[tf])]));

      // Actions and messages.
      const acts = [];
      const prepType = P.prop(s, "prepareType");
      if (signed) acts.push(h("span", { key: "signed", class: "nx-es-ok" }, [P.txt(s, "textSigned")]));
      else if (declined) acts.push(h("span", { key: "declined", class: "nx-es-err" }, [P.txt(s, "textDeclined")]));
      else if (canSign) {
        acts.push(h("button", { key: "sign", type: "button", class: "nx-es-btn", onclick: sign }, [P.txt(s, "textSign")]));
        if (st.phase === "ready") acts.push(h("span", { key: "ready", class: "nx-es-note" }, [P.txt(s, "textReady")]));
      } else if (!link && prepType && prepType !== "none" && P.prop(s, "prepareTarget")) {
        const busy = st.phase === "waitlink";
        acts.push(h("button", { key: "prep", type: "button", class: "nx-es-btn" + (busy ? " nx-es-off" : ""), disabled: busy, onclick: prepare }, [P.txt(s, "textPrepare")]));
      }
      if (st.phase === "waitlink") acts.push(h("span", { key: "wl", class: "nx-es-note" }, [h("span", { key: "sp", class: "nx-es-spin" }, []), P.txt(s, "textPreparing")]));
      if (st.phase === "waitsign" && !signed && !declined) acts.push(h("span", { key: "ws", class: "nx-es-note" }, [h("span", { key: "sp", class: "nx-es-spin" }, []), P.txt(s, "textWaiting")]));
      if (st.phase === "timeout") {
        acts.push(h("span", { key: "to", class: "nx-es-note" }, [P.txt(s, "textTimeout")]));
        acts.push(h("button", { key: "rf", type: "button", class: "nx-es-btn2", onclick: refresh }, [P.txt(s, "textRefresh")]));
      }
      if (signed && P.bool(s, "hideWhenSigned") === false && link) acts.push(h("a", { key: "view", class: "nx-es-link", href: link, target: "_blank", rel: "noopener" }, [P.txt(s, "textOpenLink")]));
      if (acts.length) kids.push(h("div", { key: "acts", class: "nx-es-acts" }, acts));
      if (st.blocked && !signed && !declined) kids.push(h("div", { key: "blocked", class: "nx-es-note" }, [
        P.txt(s, "textBlocked") + " ",
        h("a", { key: "a", class: "nx-es-link", href: st.blocked, target: "_blank", rel: "noopener" }, [P.txt(s, "textOpenLink")])
      ]));
      if (st.msg) kids.push(h("div", { key: "msg", class: st.err ? "nx-es-err" : "nx-es-note" }, [st.msg]));
      return wrap(kids);
    }
  });
});
