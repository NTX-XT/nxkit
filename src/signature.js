// NX Kit: signature pad (nxkit__signature)
//
// Sign on screen with a finger, pen or mouse. The signature is kept as an SVG
// path (pen strokes), not an image, so it fits a Tables long-text column (5,000
// characters at most): strokes are simplified until the path fits the limit set
// in the properties. The signer's name, email and the time are written to their
// own fields, and the record saves straight away by default.
// Once signed, the signature shows read-only with "Signed by ... on ...", and an
// optional "Sign again". Read-only when the user can't edit the signature field
// (or the probe field), or with ?nxRO=1.
//
// Stored value: "nxsig1 <width> <height> <path>" (path in relative moves).
// Publishes nxkit.signature.signed { id } after a successful save.
// Every element carries a key (see nxcommon redraw note).

const styles = skuidRequire("signature.styles.js");
const schema = skuidRequire("signature.schema.js");
const nx = skuidRequire("nxcommon.js");
const P = nx.forSchema(schema);

function me(page) {
  let u = {};
  try { u = (page && page.utils && page.utils.userInfo) || (skuid.utils && skuid.utils.userInfo) || {}; } catch (e) { u = {}; }
  return { email: String(u.email || u.userName || ""), name: u.name || ((u.firstName || "") + " " + (u.lastName || "")).trim() || "" };
}

// Ramer-Douglas-Peucker: drop points closer than tol to the line between neighbours.
function simplify(pts, tol) {
  if (pts.length < 3 || tol <= 0) return pts;
  const d2 = (p, a, b) => {
    const dx = b[0] - a[0], dy = b[1] - a[1];
    const L = dx * dx + dy * dy;
    let t = L ? ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / L : 0;
    t = Math.max(0, Math.min(1, t));
    const x = a[0] + t * dx - p[0], y = a[1] + t * dy - p[1];
    return x * x + y * y;
  };
  const keep = new Array(pts.length).fill(false); keep[0] = keep[pts.length - 1] = true;
  const stack = [[0, pts.length - 1]];
  while (stack.length) {
    const [i, j] = stack.pop(); let max = 0, at = -1;
    for (let k = i + 1; k < j; k++) { const d = d2(pts[k], pts[i], pts[j]); if (d > max) { max = d; at = k; } }
    if (at > 0 && max > tol * tol) { keep[at] = true; stack.push([i, at], [at, j]); }
  }
  return pts.filter((p, i) => keep[i]);
}
// Strokes -> compact relative SVG path, rounded to whole units.
function toPath(strokes, tol) {
  let out = "", lx = 0, ly = 0;
  strokes.forEach(st => {
    const pts = simplify(st.map(p => [Math.round(p[0]), Math.round(p[1])]), tol);
    if (!pts.length) return;
    out += "M" + pts[0][0] + " " + pts[0][1]; lx = pts[0][0]; ly = pts[0][1];
    if (pts.length === 1) { out += "l0 0"; return; }
    out += "l";
    for (let i = 1; i < pts.length; i++) {
      const dx = pts[i][0] - lx, dy = pts[i][1] - ly; lx = pts[i][0]; ly = pts[i][1];
      out += (i > 1 && dx >= 0 ? " " : "") + dx + (dy >= 0 ? " " : "") + dy;
    }
  });
  return out;
}
function encode(strokes, w, h, maxChars) {
  const tols = [0, 0.6, 1, 1.5, 2, 3, 4, 6, 8, 12];
  for (const t of tols) {
    const v = "nxsig1 " + Math.round(w) + " " + Math.round(h) + " " + toPath(strokes, t);
    if (v.length <= maxChars) return v;
  }
  return null;
}
function decode(v) {
  const m = /^nxsig1 (\d+) (\d+) (.*)$/.exec(String(v || ""));
  return m ? { w: +m[1], h: +m[2], d: m[3] } : null;
}

["nxkit__signature", "signature"].forEach(CID => {
  skuid.componentType.register(CID, {
    ...styles,
    schema,

    init(c) {
      c._st = { strokes: [], name: null, agree: false, busy: false, msg: null, ok: false, again: false, el: null };
      c._sub = nx.subscribe("models.loaded", () => nx.redraw(c));
    },
    destroy(c) { nx.unsubscribe(c._sub); },

    render(c, s, cpi, h) {
      const st = c._st;
      const wrap = kids => h("div", { key: "nx-sg-root", class: "nx-sg" }, kids);
      const f = nx.findModel(s.model);
      const sigF = P.prop(s, "signatureField");
      if (!f || !sigF) return wrap([h("div", { key: "err", class: "nx-sg-err" }, [P.txt(s, "textNoModel")])]);
      const m = f.model;
      const row = nx.rows(f)[0];
      if (!row) return wrap([h("div", { key: "empty", class: "nx-sg-note" }, [P.txt(s, "textNoRecord")])]);
      const nameF = P.prop(s, "nameField"), emailF = P.prop(s, "emailField"), dateF = P.prop(s, "dateField");
      const user = me(f.page);
      if (st.name === null) st.name = user.name;

      // Read-only?
      const flag = String(P.prop(s, "roParam") || "").replace(/[^A-Za-z0-9_]/g, "");
      let readOnly = !!(flag && new RegExp("[?&]" + flag + "=1(&|$)").test(location.search));
      if (!readOnly) { try { const fld = m.getField(P.prop(s, "probeField") || sigF); if (fld && fld.editable === false) readOnly = true; } catch (e) { } }

      const kids = [];
      const title = P.prop(s, "title");
      if (title) kids.push(h("p", { key: "t", class: "nx-sg-title" }, [title]));
      const height = Math.max(80, P.num(s, "padHeight") || 180);
      const existing = decode(row[sigF]);

      // ---- Signed: show it ----
      if (existing && !st.again) {
        kids.push(h("div", { key: "view", class: "nx-sg-view" }, [
          h("svg", { key: "svg", class: "nx-sg-svg", viewBox: "0 0 " + existing.w + " " + existing.h, preserveAspectRatio: "xMidYMid meet", role: "img", "aria-label": P.txt(s, "textSignedAria", { name: nameF ? row[nameF] || "" : "" }) }, [
            h("path", { key: "p", d: existing.d, fill: "none", class: "nx-sg-ink", "stroke-width": String(P.num(s, "penWidth") || 2.5), "stroke-linecap": "round", "stroke-linejoin": "round" }, [])
          ])
        ]));
        let when = "";
        if (dateF && row[dateF]) { try { when = new Date(row[dateF]).toLocaleString(undefined, { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" }); } catch (e) { when = String(row[dateF]); } }
        const who = nameF ? String(row[nameF] || "") : "";
        kids.push(h("div", { key: "cap", class: "nx-sg-caption" }, [who || when ? P.txt(s, "textSignedBy", { name: who, date: when }) : P.txt(s, "textSigned")]));
        if (st.msg) kids.push(h("div", { key: "msg", class: st.ok ? "nx-sg-ok" : "nx-sg-err" }, [st.msg]));
        if (!readOnly && P.bool(s, "allowResign")) kids.push(h("div", { key: "acts", class: "nx-sg-actions" }, [
          h("button", { key: "again", type: "button", class: "nx-sg-btn", onclick: () => { st.again = true; st.strokes = []; st.msg = null; nx.redraw(c); } }, [P.txt(s, "textSignAgain")])
        ]));
        return wrap(kids);
      }

      if (readOnly) return wrap(kids.concat([h("div", { key: "ro", class: "nx-sg-note" }, [P.txt(s, "textNotSigned")])]));

      // ---- Pad ----
      const statement = P.prop(s, "statement");
      if (statement) kids.push(h("p", { key: "stm", class: "nx-sg-statement" }, [P.txt(s, "statement", { name: st.name || user.name })]));

      const bind = el => {
        if (!el || el._nxBound) return; el._nxBound = true; st.el = el;
        const ctx = el.getContext("2d");
        const fit = () => {
          const dpr = window.devicePixelRatio || 1, r = el.getBoundingClientRect();
          el.width = Math.max(1, Math.round(r.width * dpr)); el.height = Math.max(1, Math.round(r.height * dpr));
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0); paint();
        };
        const ink = () => { try { return getComputedStyle(el).color || "#1F2532"; } catch (e) { return "#1F2532"; } };
        const paint = () => {
          const r = el.getBoundingClientRect(); ctx.clearRect(0, 0, r.width, r.height);
          ctx.strokeStyle = ink(); ctx.lineWidth = P.num(s, "penWidth") || 2.5; ctx.lineCap = "round"; ctx.lineJoin = "round";
          st.strokes.forEach(sk => { if (!sk.length) return; ctx.beginPath(); ctx.moveTo(sk[0][0], sk[0][1]); sk.forEach(p => ctx.lineTo(p[0], p[1])); if (sk.length === 1) ctx.lineTo(sk[0][0] + 0.1, sk[0][1]); ctx.stroke(); });
        };
        el._nxPaint = paint;
        let cur = null;
        const pt = e => { const r = el.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
        el.addEventListener("pointerdown", e => { e.preventDefault(); try { el.setPointerCapture(e.pointerId); } catch (x) { } cur = [pt(e)]; st.strokes.push(cur); paint(); });
        el.addEventListener("pointermove", e => {
          if (!cur) return; e.preventDefault();
          const p = pt(e), q = cur[cur.length - 1];
          if (Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1]) < 1.5) return;
          cur.push(p); ctx.beginPath(); ctx.moveTo(q[0], q[1]); ctx.lineTo(p[0], p[1]); ctx.strokeStyle = ink(); ctx.lineWidth = P.num(s, "penWidth") || 2.5; ctx.lineCap = "round"; ctx.stroke();
        });
        const end = () => { if (!cur) return; cur = null; st.msg = null; nx.redraw(c); };
        el.addEventListener("pointerup", end); el.addEventListener("pointercancel", end); el.addEventListener("pointerleave", end);
        try { new ResizeObserver(fit).observe(el); } catch (e) { setTimeout(fit, 50); }
        fit();
      };
      kids.push(h("div", { key: "padwrap", class: "nx-sg-padwrap" }, [
        h("canvas", { key: "pad", class: "nx-sg-pad", styles: { height: height + "px" }, "aria-label": P.txt(s, "textPadAria"), afterCreate: bind, afterUpdate: bind }, []),
        h("div", { key: "line", class: "nx-sg-line" }, [P.txt(s, "textSignHere")])
      ]));

      if (P.bool(s, "askName")) kids.push(h("label", { key: "nm", class: "nx-sg-field" }, [
        h("span", { key: "l" }, [P.txt(s, "textNameLabel")]),
        h("input", { key: "i", type: "text", class: "nx-sg-input", value: st.name || "", oninput: e => { st.name = e.target.value; }, onchange: () => nx.redraw(c) }, [])
      ]));
      if (P.bool(s, "requireAgree")) kids.push(h("label", { key: "ag", class: "nx-sg-agree" }, [
        h("input", { key: "c", type: "checkbox", checked: st.agree, onchange: e => { st.agree = e.target.checked; nx.redraw(c); } }, []),
        h("span", { key: "t" }, [P.txt(s, "textAgree")])
      ]));

      const has = st.strokes.some(sk => sk.length > 1) || st.strokes.length > 2;
      const nameOk = !P.bool(s, "askName") || String(st.name || "").trim().length > 1;
      const ready = has && nameOk && (!P.bool(s, "requireAgree") || st.agree) && !st.busy;

      const sign = () => {
        if (!ready) return;
        const el = st.el, r = el ? el.getBoundingClientRect() : { width: 600, height };
        const value = encode(st.strokes, r.width, r.height, Math.max(200, Math.min(5000, P.num(s, "maxChars") || 4800)));
        if (!value) { st.ok = false; st.msg = P.txt(s, "textTooLong"); nx.redraw(c); return; }
        const upd = {}; upd[sigF] = value;
        if (nameF) upd[nameF] = String(st.name || user.name || "").trim();
        if (emailF) upd[emailF] = user.email;
        if (dateF) upd[dateF] = new Date().toISOString();
        const prev = {}; Object.keys(upd).forEach(k => { prev[k] = row[k] === undefined ? null : row[k]; });
        try { m.updateRow(row, upd); } catch (e) { st.ok = false; st.msg = P.txt(s, "textError", { error: e.message || "error" }); nx.redraw(c); return; }
        const done = () => { st.busy = false; st.again = false; st.strokes = []; st.ok = true; st.msg = P.txt(s, "textDone"); nx.publish("nxkit.signature.signed", { id: row._id || row.Id || row.id }); nx.redraw(c); };
        if (!P.bool(s, "saveOnSign")) { done(); st.msg = P.txt(s, "textUnsaved"); return; }
        st.busy = true; st.msg = null; nx.redraw(c);
        Promise.resolve(m.save()).then(r2 => { if (r2 && r2.totalsuccess === false) throw new Error("save failed"); done(); })
          .catch(e => { try { m.updateRow(row, prev); } catch (e2) { } st.busy = false; st.ok = false; st.msg = P.txt(s, "textError", { error: nx.toError(e).message || "error" }); nx.redraw(c); });
      };

      kids.push(h("div", { key: "acts", class: "nx-sg-actions" }, [
        h("button", { key: "sign", type: "button", class: "nx-sg-btn nx-sg-primary" + (ready ? "" : " nx-sg-off"), disabled: !ready, onclick: sign }, [st.busy ? P.txt(s, "textSaving") : P.txt(s, "textSign")]),
        h("button", { key: "clear", type: "button", class: "nx-sg-btn", disabled: !st.strokes.length || st.busy, onclick: () => { st.strokes = []; st.msg = null; if (st.el && st.el._nxPaint) st.el._nxPaint(); nx.redraw(c); } }, [P.txt(s, "textClear")])
      ].concat(st.again ? [h("button", { key: "cancel", type: "button", class: "nx-sg-btn nx-sg-link", onclick: () => { st.again = false; st.strokes = []; nx.redraw(c); } }, [P.txt(s, "textCancel")])] : [])));
      if (st.msg) kids.push(h("div", { key: "msg", class: st.ok ? "nx-sg-ok" : "nx-sg-err" }, [st.msg]));
      return wrap(kids);
    }
  });
});
