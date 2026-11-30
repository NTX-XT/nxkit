// NX Kit: connect card (nxkit__connect)
//
// Links the signed-in user's account to another app, and shows whether they're
// linked. Before connecting, the card says what the app will be able to do (and
// can ask for an "I agree" tick), so people know what they're agreeing to.
// Connect opens the app's connect page in a popup (or runs an action sequence
// or starts a component workflow); the card then re-reads the connection record
// every few seconds until it shows connected. Disconnect asks first, inline.
//
// The card never sees tokens, passwords or the session: the link can carry only
// {email}, {name}, {firstName}, {lastName}, {userId}, {tenant}, {returnUrl} and
// fields of the connection record. Whatever stores the connection (the other
// app, or a workflow) writes the status back to the record.
//
// Publishes nxkit.connect.status { app, state } when the state changes.

const styles = skuidRequire("connect.styles.js");
const schema = skuidRequire("connect.schema.js");
const nx = skuidRequire("nxcommon.js");
const P = nx.forSchema(schema);
// Numbered slot properties and the text property each one fills (see nxcommon withSlots).
const SLOT_RULES = [{"p":"perm","m":6,"k":["Text"],"o":[["permissions","bar"]]},{"p":"var","m":4,"k":["Name","Value"],"o":[["connectVars","map:Value"]]}];

// The user fields a link may use. Nothing session-related is exposed.
function userVars(page) {
  let u = {};
  try { u = (page && page.utils && page.utils.userInfo) || (skuid.utils && skuid.utils.userInfo) || {}; } catch (e) { u = {}; }
  return {
    email: u.email || u.userName || "", name: u.name || "", firstName: u.firstName || "", lastName: u.lastName || "",
    userId: u.userId || "", tenant: u.organizationSubdomain || u.organizationName || "",
    returnUrl: location.href
  };
}
// {key} from the user fields first, then the record. Values are URL-encoded
// when the text is a link.
function merge(text, row, vars, forUrl) {
  return String(text || "").replace(/\{\{?([A-Za-z0-9_.]+)\}?\}/g, (m, k) => {
    let v = vars[k] != null ? vars[k] : (row && row[k] != null ? row[k] : "");
    v = String(v);
    return forUrl ? encodeURIComponent(v) : v;
  });
}
function parseVars(text, row, vars) {
  const out = {};
  String(text || "").split(",").forEach(pair => {
    const i = pair.indexOf("="); if (i < 1) return;
    const k = pair.slice(0, i).trim(); if (k) out[k] = merge(pair.slice(i + 1).trim(), row, vars, false);
  });
  return out;
}
const inList = (v, list) => list.map(x => x.toLowerCase()).indexOf(String(v || "").toLowerCase()) >= 0;
function fmtDate(v) {
  const d = nx.toDay(v); if (!d) return String(v);
  try { return d.toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" }); } catch (e) { return String(v); }
}

["nxkit__connect", "connect"].forEach(CID => {
  skuid.componentType.register(CID, {
    ...styles,
    schema,

    init(c) {
      c._st = { phase: "idle", agreed: false, confirm: false, msg: null, err: false, blocked: null, timer: null, until: 0, last: undefined };
      c._sub = nx.subscribe("models.loaded", () => nx.redraw(c));
    },
    destroy(c) { nx.unsubscribe(c._sub); if (c._st.timer) clearInterval(c._st.timer); },

    // Every element carries a key (see nxcommon redraw note).
    render(c, s, cpi, h) {
      s = nx.withSlots(s, SLOT_RULES);
      const st = c._st;
      const compact = P.prop(s, "layout") === "compact";
      const wrap = kids => h("div", { key: "nx-cn-root", class: "nx-cn" + (compact ? " nx-cn-compact" : "") }, kids);
      const f = s.model ? nx.findModel(s.model) : null;
      const sf = P.prop(s, "statusField");
      if (!f || !sf) return wrap([h("div", { key: "err", class: "nx-cn-err" }, [P.txt(s, "textNoModel")])]);

      const app = P.prop(s, "appName") || "";
      const row = nx.rows(f)[0] || null;
      const vars = userVars(f.page);
      const raw = row ? row[sf] : null;
      const state = inList(raw, P.list(s, "connectedValues")) ? "on" : inList(raw, P.list(s, "pendingValues")) ? "wait" : "off";

      // State changed: tell the page, and drop any message about the old state.
      if (st.last !== undefined && st.last !== state) { nx.publish("nxkit.connect.status", { app, state }); st.msg = null; st.err = false; }
      st.last = state;
      if (state === "on" && st.timer && st.phase === "connecting") { clearInterval(st.timer); st.timer = null; st.phase = "idle"; st.blocked = null; }

      const poll = (phase, until) => {
        if (st.timer) clearInterval(st.timer);
        st.phase = phase;
        st.until = Date.now() + Math.max(1, P.num(s, "pollMinutes") || 5) * 60000;
        st.timer = setInterval(() => {
          if (Date.now() > st.until) { clearInterval(st.timer); st.timer = null; st.phase = "timeout"; nx.redraw(c); return; }
          Promise.resolve(f.model.updateData()).then(() => {
            const r = nx.rows(f)[0]; const v = r ? r[sf] : null;
            if (until(v)) { clearInterval(st.timer); st.timer = null; if (st.phase === phase) st.phase = "idle"; }
            nx.redraw(c);
          }).catch(() => { });
        }, Math.max(2, P.num(s, "pollSeconds") || 4) * 1000);
      };
      // Run the configured connect or disconnect step. Resolves once started.
      const runStep = (type, target, varText) => {
        if (type === "workflow") {
          const v = parseVars(varText, row, vars);
          const params = Object.keys(v).map(k => '<parameter name="' + nx.xesc(/^se_/.test(k) ? k : "se_" + k) + '" scope="body" value="' + nx.xesc(v[k]) + '"/>').join("");
          return nx.runSeq(f.page, '<action type="datasource-action" actionname="start_a_specific_component_workflow" datasource="ntx__Automation"><parameters><parameter name="workflow_id" scope="path" value="' + nx.xesc(merge(target, row, vars, false)) + '" required="true"/>' + params + "</parameters></action>");
        }
        if (type === "sequence") return nx.runNamedSeq(merge(target, row, vars, false), parseVars(varText, row, vars)).then(r => { if (r && r.status === "error") throw new Error(r.message || "error"); return r; });
        return Promise.reject(new Error("not configured"));
      };
      const fail = e => { if (st.timer) { clearInterval(st.timer); st.timer = null; } st.phase = "idle"; st.err = true; st.msg = P.txt(s, "textError", { error: (e && e.message) || "error" }); nx.redraw(c); };

      const connect = () => {
        st.msg = null; st.err = false; st.blocked = null;
        const type = P.prop(s, "connectType"), target = P.prop(s, "connectTarget");
        const done = v => inList(v, P.list(s, "connectedValues"));
        if (type === "link") {
          const url = merge(target, row, vars, true);
          let win = null;
          try { win = window.open(url, "nxkit-connect", "popup=yes,width=" + Math.round(P.num(s, "popupWidth") || 600) + ",height=" + Math.round(P.num(s, "popupHeight") || 720)); } catch (e) { win = null; }
          if (!win) st.blocked = url;
          poll("connecting", done);
          nx.redraw(c);
          return;
        }
        poll("connecting", done);
        nx.redraw(c);
        runStep(type, target, P.prop(s, "connectVars")).then(() => Promise.resolve(f.model.updateData())).then(() => nx.redraw(c)).catch(fail);
      };
      const disconnect = () => {
        st.confirm = false; st.msg = null; st.err = false;
        const type = P.prop(s, "disconnectType"), target = P.prop(s, "disconnectTarget");
        if (type === "link") { try { window.open(merge(target, row, vars, true), "nxkit-connect"); } catch (e) { } }
        poll("disconnecting", v => !inList(v, P.list(s, "connectedValues")));
        nx.redraw(c);
        const p = type === "link" ? Promise.resolve() : runStep(type, target, P.prop(s, "disconnectVars"));
        p.then(() => Promise.resolve(f.model.updateData())).then(() => {
          const r = nx.rows(f)[0];
          if (!r || !inList(r[sf], P.list(s, "connectedValues"))) { st.msg = P.txt(s, "textDone", { app }); st.err = false; }
          nx.redraw(c);
        }).catch(fail);
      };
      const refresh = () => { st.phase = "idle"; Promise.resolve(f.model.updateData()).then(() => nx.redraw(c)).catch(() => { }); };

      // Header: icon, title, summary, status chip.
      const icon = P.prop(s, "appIcon");
      const iconEl = icon ? h("div", { key: "icon", class: "nx-cn-icon" }, [/^(https?:)?\/\//.test(icon) || /^\//.test(icon) ? h("img", { key: "img", class: "nx-cn-img", src: icon, alt: "" }) : icon]) : null;
      const chipText = state === "on" ? P.txt(s, "textConnected") : state === "wait" ? P.txt(s, "textPending") : P.txt(s, "textNotConnected");
      const names = [h("p", { key: "t", class: "nx-cn-title" }, [P.txt(s, state === "on" ? "textConnectedTitle" : "textTitle", { app })])];
      const sum = P.prop(s, "appSummary");
      if (sum && !compact) names.push(h("div", { key: "sum", class: "nx-cn-sum" }, [sum]));
      const head = [iconEl, h("div", { key: "names", class: "nx-cn-names" }, names),
        h("span", { key: "chip", class: "nx-cn-chip nx-cn-" + state }, [h("span", { key: "dot", class: "nx-cn-dot" }, []), h("span", { key: "lb" }, [chipText])])].filter(Boolean);
      const kids = [h("div", { key: "head", class: "nx-cn-head" }, head)];

      // Linked account details.
      if (state !== "off" && row && !compact) {
        const meta = [];
        const af = P.prop(s, "accountField"), df = P.prop(s, "sinceField");
        if (af && row[af]) meta.push(h("span", { key: "acc" }, [P.txt(s, "textAccount", { value: row[af] })]));
        if (df && row[df]) meta.push(h("span", { key: "since" }, [P.txt(s, "textSince", { value: fmtDate(row[df]) })]));
        if (meta.length) kids.push(h("div", { key: "meta", class: "nx-cn-meta" }, meta));
      }

      // What the app will be able to do.
      const perms = String(P.prop(s, "permissions") || "").split("|").map(x => x.trim()).filter(Boolean);
      if (perms.length && !compact && (state !== "on" || P.bool(s, "showPermissionsConnected"))) {
        kids.push(h("div", { key: "perms", class: "nx-cn-perms" }, [
          h("div", { key: "ph", class: "nx-cn-ph" }, [P.txt(s, "textPermsHeading", { app })]),
          h("ul", { key: "ul", class: "nx-cn-ul" }, perms.map((p, i) => h("li", { key: "p" + i }, [p])))
        ]));
      }

      // Actions.
      const acts = [];
      const needAgree = P.bool(s, "requireAgree") && state === "off";
      const connType = P.prop(s, "connectType"), discType = P.prop(s, "disconnectType");
      if (state === "off" && connType !== "none" && P.prop(s, "connectTarget")) {
        const busy = st.phase === "connecting";
        if (needAgree && !compact) acts.push(h("label", { key: "agree", class: "nx-cn-agree" }, [
          h("input", { key: "cb", type: "checkbox", checked: st.agreed, onchange: e => { st.agreed = !!e.target.checked; nx.redraw(c); } }),
          h("span", { key: "lb" }, [P.txt(s, "textAgree")])
        ]));
        const off = busy || (needAgree && !st.agreed && !compact);
        acts.push(h("button", { key: "connect", type: "button", class: "nx-cn-btn" + (off ? " nx-cn-disabled" : ""), disabled: off, onclick: connect }, [P.txt(s, "textConnect")]));
      }
      if (state !== "off" && discType !== "none" && P.prop(s, "disconnectTarget") && !st.confirm) {
        const busy = st.phase === "disconnecting";
        acts.push(h("button", { key: "disc", type: "button", class: "nx-cn-danger" + (busy ? " nx-cn-disabled" : ""), disabled: busy, onclick: () => { st.confirm = true; st.msg = null; nx.redraw(c); } }, [P.txt(s, "textDisconnect")]));
      }
      const privacy = P.prop(s, "privacyUrl");
      if (privacy && !compact) acts.push(h("a", { key: "priv", class: "nx-cn-link", href: privacy, target: "_blank", rel: "noopener" }, [P.txt(s, "textPrivacy")]));
      if (acts.length) kids.push(h("div", { key: "acts", class: "nx-cn-acts" }, acts));

      if (st.confirm) kids.push(h("div", { key: "confirm", class: "nx-cn-confirm" }, [
        h("span", { key: "q" }, [P.txt(s, "textConfirmDisconnect", { app })]),
        h("button", { key: "yes", type: "button", class: "nx-cn-danger", onclick: disconnect }, [P.txt(s, "textYes")]),
        h("button", { key: "no", type: "button", class: "nx-cn-btn2", onclick: () => { st.confirm = false; nx.redraw(c); } }, [P.txt(s, "textNo")])
      ]));
      if (st.phase === "connecting") kids.push(h("div", { key: "wait", class: "nx-cn-note" }, [h("span", { key: "sp", class: "nx-cn-spin" }, []), P.txt(s, "textWaiting", { app })]));
      if (st.blocked && st.phase === "connecting") kids.push(h("div", { key: "blocked", class: "nx-cn-note" }, [
        P.txt(s, "textBlocked") + " ",
        h("a", { key: "a", class: "nx-cn-link", href: st.blocked, target: "_blank", rel: "noopener" }, [P.txt(s, "textOpenLink", { app })])
      ]));
      if (st.phase === "timeout") kids.push(h("div", { key: "to", class: "nx-cn-acts" }, [
        h("span", { key: "t", class: "nx-cn-note" }, [P.txt(s, "textTimeout")]),
        h("button", { key: "rf", type: "button", class: "nx-cn-btn2", onclick: refresh }, [P.txt(s, "textRefresh")])
      ]));
      if (st.msg) kids.push(h("div", { key: "msg", class: st.err ? "nx-cn-err" : "nx-cn-ok" }, [st.msg]));
      return wrap(kids);
    }
  });
});
