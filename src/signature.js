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
// Or, or as well, the signature is saved as a PNG in a Tables file field (Apps
// 17.14.2+): cropped to the ink, on white, at twice screen resolution, named from
// the "Signature file name" property. Signing again can replace the earlier file.
// With only a file field, the signature shown is the newest file whose name starts
// like the file name property (before the first {).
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
// Strokes -> PNG Blob, cropped to the ink with a margin, on white, at 2x.
function toPng(strokes, ink, pen) {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  strokes.forEach(sk => sk.forEach(p => { x0 = Math.min(x0, p[0]); y0 = Math.min(y0, p[1]); x1 = Math.max(x1, p[0]); y1 = Math.max(y1, p[1]); }));
  if (!isFinite(x0)) return Promise.resolve(null);
  const pad = Math.ceil(pen * 2 + 10), sc = 2;
  const w = Math.ceil(x1 - x0 + pad * 2), h = Math.ceil(y1 - y0 + pad * 2);
  const cv = document.createElement("canvas"); cv.width = w * sc; cv.height = h * sc;
  const ctx = cv.getContext("2d"); ctx.scale(sc, sc);
  ctx.fillStyle = "#FFFFFF"; ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = ink; ctx.lineWidth = pen; ctx.lineCap = "round"; ctx.lineJoin = "round";
  strokes.forEach(sk => {
    if (!sk.length) return;
    ctx.beginPath(); ctx.moveTo(sk[0][0] - x0 + pad, sk[0][1] - y0 + pad);
    sk.forEach(p => ctx.lineTo(p[0] - x0 + pad, p[1] - y0 + pad));
    if (sk.length === 1) ctx.lineTo(sk[0][0] - x0 + pad + 0.1, sk[0][1] - y0 + pad);
    ctx.stroke();
  });
  return new Promise(r => cv.toBlob(r, "image/png"));
}
function stamp(d) { const z = n => (n < 10 ? "0" : "") + n; return d.getFullYear() + "-" + z(d.getMonth() + 1) + "-" + z(d.getDate()) + "-" + z(d.getHours()) + z(d.getMinutes()); }
function safeName(v) { return String(v || "").replace(/[\\/:*?"<>|\u0000-\u001f]+/g, "-").replace(/\s+/g, " ").trim().slice(0, 120); }

function decode(v) {
  const m = /^nxsig1 (\d+) (\d+) (.*)$/.exec(String(v || ""));
  return m ? { w: +m[1], h: +m[2], d: m[3] } : null;
}

["nxkit__signature", "signature"].forEach(CID => {
  skuid.componentType.register(CID, {
    ...styles,
    schema,

    init(c) {
      c._st = { strokes: [], name: null, agree: false, busy: false, msg: null, ok: false, again: false, el: null, img: {} };
      c._sub = nx.subscribe("models.loaded", () => nx.redraw(c));
    },
    destroy(c) { nx.unsubscribe(c._sub); },

    render(c, s, cpi, h) {
      const st = c._st;
      const wrap = kids => h("div", { key: "nx-sg-root", class: "nx-sg" }, kids);
      const f = nx.findModel(s.model);
      const sigF = P.prop(s, "signatureField");
      const fileF = P.prop(s, "fileField");
      if (!f || (!sigF && !fileF)) return wrap([h("div", { key: "err", class: "nx-sg-err" }, [P.txt(s, "textNoModel")])]);
      if (fileF && !(nx.fileApi(f) && nx.isFileField(f, fileF))) return wrap([h("div", { key: "err", class: "nx-sg-err" }, [P.txt(s, "textNoFileSupport")])]);
      const m = f.model;
      const row = nx.rows(f)[0];
      if (!row) return wrap([h("div", { key: "empty", class: "nx-sg-note" }, [P.txt(s, "textNoRecord")])]);
      const nameF = P.prop(s, "nameField"), emailF = P.prop(s, "emailField"), dateF = P.prop(s, "dateField");
      const user = me(f.page);
      if (st.name === null) st.name = user.name;

      // Read-only?
      const flag = String(P.prop(s, "roParam") || "").replace(/[^A-Za-z0-9_]/g, "");
      let readOnly = !!(flag && new RegExp("[?&]" + flag + "=1(&|$)").test(location.search));
      if (!readOnly) { try { const fld = m.getField(P.prop(s, "probeField") || sigF || fileF); if (fld && fld.editable === false) readOnly = true; } catch (e) { } }

      const kids = [];
      const title = P.prop(s, "title");
      if (title) kids.push(h("p", { key: "t", class: "nx-sg-title" }, [title]));
      const height = Math.max(80, P.num(s, "padHeight") || 180);
      const existing = sigF ? decode(row[sigF]) : null;
      // The signature file: newest file named like the file name property.
      let sigFile = null;
      if (fileF) {
        const pre = String(P.prop(s, "fileName") || "").split("{")[0].trim().toLowerCase();
        const all = nx.fileListOrLoad(f, row, fileF, c);
        if (!all) return wrap(kids.concat([h("div", { key: "ld", class: "nx-sg-note" }, [P.txt(s, "textLoading")])]));
        const files = all.filter(x => pre ? String(x.name || "").toLowerCase().indexOf(pre) === 0 : /^image\//.test(String(x.contentType || "")));
        sigFile = files.length ? files[files.length - 1] : null;
      }
      const sigAria = P.txt(s, "textSignedAria", { name: nameF ? row[nameF] || "" : "" });

      // ---- Signed: show it ----
      if ((existing || sigFile) && !st.again) {
        if (existing) kids.push(h("div", { key: "view", class: "nx-sg-view" }, [
          h("svg", { key: "svg", class: "nx-sg-svg", viewBox: "0 0 " + existing.w + " " + existing.h, preserveAspectRatio: "xMidYMid meet", role: "img", "aria-label": sigAria }, [
            h("path", { key: "p", d: existing.d, fill: "none", class: "nx-sg-ink", "stroke-width": String(P.num(s, "penWidth") || 2.5), "stroke-linecap": "round", "stroke-linejoin": "round" }, [])
          ])
        ]));
        else {
          const url = st.img[sigFile.id];
          if (url === undefined) {
            st.img[sigFile.id] = null;
            nx.fileGet(f, row, fileF, sigFile.id).then(b => { st.img[sigFile.id] = URL.createObjectURL(new Blob([b], { type: "image/png" })); /* never the stored type */ nx.redraw(c); }, e => { st.img[sigFile.id] = ""; st.ok = false; st.msg = P.txt(s, "textError", { error: nx.toError(e).message || "error" }); nx.redraw(c); });
          }
          kids.push(h("div", { key: "view", class: "nx-sg-view" }, [
            url ? h("img", { key: "img", class: "nx-sg-img", src: url, alt: sigAria }, []) : h("div", { key: "ld", class: "nx-sg-note" }, [url === "" ? "" : P.txt(s, "textLoading")])
          ]));
        }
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

      const sign = async () => {
        // st.busy, not the render-time "ready": a double click would otherwise sign (and upload) twice.
        if (!ready || st.busy) return;
        st.busy = true;
        const el = st.el, r = el ? el.getBoundingClientRect() : { width: 600, height };
        const value = sigF ? encode(st.strokes, r.width, r.height, Math.max(200, Math.min(5000, P.num(s, "maxChars") || 4800))) : null;
        if (sigF && !value && !fileF) { st.busy = false; st.ok = false; st.msg = P.txt(s, "textTooLong"); nx.redraw(c); return; }
        const fail = e => { st.busy = false; st.ok = false; st.msg = P.txt(s, "textError", { error: nx.toError(e).message || "error" }); nx.redraw(c); };
        const prevFile = {};
        if (fileF) {
          prevFile[fileF] = row[fileF] === undefined ? null : row[fileF];
          prevFile[fileF + "__rel"] = row[fileF + "__rel"] === undefined ? null : row[fileF + "__rel"];
          st.busy = true; st.msg = null; nx.redraw(c);
          try {
            let ink = "#1F2532"; try { ink = getComputedStyle(el).color || ink; } catch (e) { }
            const blob = await toPng(st.strokes, ink, P.num(s, "penWidth") || 2.5);
            if (!blob) throw new Error("empty signature");
            let fname = safeName(P.txt(s, "fileName", { date: stamp(new Date()), name: String(st.name || user.name || "").trim() })) || "signature.png";
            if (!/\.png$/i.test(fname)) fname += ".png";
            await nx.fileAdd(f, row, fileF, new File([blob], fname, { type: "image/png" }), { replace: P.bool(s, "fileReplace") && sigFile ? [sigFile.id] : [] });
          } catch (e) { fail(e); return; }
        }
        const upd = {}; if (sigF && value) upd[sigF] = value;
        if (nameF) upd[nameF] = String(st.name || user.name || "").trim();
        if (emailF) upd[emailF] = user.email;
        if (dateF) upd[dateF] = new Date().toISOString();
        const prev = Object.assign({}, prevFile); Object.keys(upd).forEach(k => { prev[k] = row[k] === undefined ? null : row[k]; });
        try { if (Object.keys(upd).length) m.updateRow(row, upd); } catch (e) { try { if (fileF) m.updateRow(row, prevFile); } catch (e2) { } fail(e); return; }
        const done = () => { st.busy = false; st.again = false; st.strokes = []; st.ok = true; st.msg = P.txt(s, "textDone"); nx.publish("nxkit.signature.signed", { id: row._id || row.Id || row.id }); nx.redraw(c); };
        if (!P.bool(s, "saveOnSign")) { done(); st.msg = P.txt(s, "textUnsaved"); nx.redraw(c); return; }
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
