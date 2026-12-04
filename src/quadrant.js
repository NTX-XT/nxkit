// NX Kit: 2x2 matrix, a bubble chart with quadrants (nxkit__quadrant)
//
// One bubble per row of any page model, placed by two number fields (X across,
// Y up), optionally sized by a third (bubble area follows the value) and coloured
// by a category or a number (rating bands or a sequential scale). A roll-up field
// turns many rows into one bubble per value, each measure combined by sum,
// average, count, lowest or highest. Dividers at a fixed value, halfway along the
// axis, or at the median or average of the bubbles split the plot into four
// quadrants, named in the corners, optionally tinted, one optionally highlighted.
// Labels sit beside the bubbles where there is room and are shortened or hidden
// where there is not (the full label is always in the tooltip and the accessible
// name). Larger bubbles are drawn first so smaller ones stay on top.
// Click (or Enter) a bubble to select it; optionally click a quadrant to select
// every bubble in it. The selection lists its rows underneath and/or filters
// another model (conditions nxkit_quadrant_*, removed again on Clear), as the
// heat table and treemap do. Keyboard: Tab into the chart, arrow keys move to the
// nearest bubble in that direction, Home and End go to the first and last bubble
// from left to right, Escape clears. It redraws whenever the model reloads or
// saves, and when its width changes. Every element carries a key (see nxcommon).

const styles = skuidRequire("quadrant.styles.js");
const schema = skuidRequire("quadrant.schema.js");
const nx = skuidRequire("nxcommon.js");
const P = nx.forSchema(schema);

const ROLES = ["error", "orange", "warning", "success", "primary", "neutral"];
const STEPS = 10;
const CAT_ORDER = ["primary", "success", "warning", "error", "orange", "neutral", "x6", "x7", "x8", "x9", "x10", "x11"];
const QUADS = ["tl", "tr", "bl", "br"];

// ---------- numbers ----------
function numOf(v) {
  if (v == null || v === "" || typeof v === "boolean") return null;
  const n = typeof v === "number" ? v : Number(String(v).replace(/[,\s]/g, ""));
  return isFinite(n) ? n : null;
}
function aggregate(vals, kind, count) {
  if (kind === "count") return count;
  if (!vals.length) return null;
  if (kind === "average") return vals.reduce((a, b) => a + b, 0) / vals.length;
  if (kind === "min") return Math.min.apply(null, vals);
  if (kind === "max") return Math.max.apply(null, vals);
  return vals.reduce((a, b) => a + b, 0);
}
function median(vals) {
  if (!vals.length) return null;
  const v = vals.slice().sort((a, b) => a - b), m = Math.floor(v.length / 2);
  return v.length % 2 ? v[m] : (v[m - 1] + v[m]) / 2;
}
function rowId(r, idx) { const id = r._id != null ? r._id : r.Id != null ? r.Id : r.id != null ? r.id : null; return id != null ? "r#" + String(id) : "i#" + idx; }

// ---------- the bubbles (pure, testable outside Apps) ----------
// cfg: { x, y, size, colour, colMode, label, group, xAgg, yAgg, sizeAgg, log, blank, untitled }
// Returns { points: [{ id, label, raw, x, y, size, colour, cat, n, rows }], excluded, cats }.
function build(data, cfg) {
  const out = [], cats = new Set();
  let excluded = 0;
  const text = (r, f) => { const v = f ? r[f] : null; return v == null || v === "" ? null : String(v); };
  const okX = v => v != null && (!cfg.log || v > 0);
  if (!cfg.group) {
    (data || []).forEach((r, idx) => {
      const x = numOf(r[cfg.x]), y = numOf(r[cfg.y]);
      if (!okX(x) || y == null) { excluded++; return; }
      const lv = text(r, cfg.label);
      const p = { id: rowId(r, idx), label: lv == null ? cfg.untitled : lv, raw: lv, x, y, size: cfg.size ? numOf(r[cfg.size]) : null, colour: null, cat: null, n: 1, rows: [r] };
      if (cfg.colour) {
        if (cfg.colMode === "category") { p.cat = text(r, cfg.colour); if (p.cat != null) cats.add(p.cat); }
        else p.colour = numOf(r[cfg.colour]);
      }
      out.push(p);
    });
    return { points: out, excluded, cats };
  }
  const groups = new Map();
  (data || []).forEach(r => {
    const gv = text(r, cfg.group), key = gv == null ? "\u0000" : gv;
    let g = groups.get(key);
    if (!g) { g = { raw: gv, rows: [], xs: [], ys: [], ss: [], cs: [], cc: new Map() }; groups.set(key, g); }
    g.rows.push(r);
    const x = numOf(r[cfg.x]), y = numOf(r[cfg.y]), sz = cfg.size ? numOf(r[cfg.size]) : null;
    if (x != null) g.xs.push(x); if (y != null) g.ys.push(y); if (sz != null) g.ss.push(sz);
    if (cfg.colour) {
      if (cfg.colMode === "category") { const c = text(r, cfg.colour); if (c != null) g.cc.set(c, (g.cc.get(c) || 0) + 1); }
      else { const c = numOf(r[cfg.colour]); if (c != null) g.cs.push(c); }
    }
  });
  groups.forEach((g, key) => {
    const x = aggregate(g.xs, cfg.xAgg, g.rows.length), y = aggregate(g.ys, cfg.yAgg, g.rows.length);
    if (!okX(x) || y == null) { excluded += g.rows.length; return; }
    const p = { id: "g#" + key, label: g.raw == null ? cfg.blank : g.raw, raw: g.raw, x, y, n: g.rows.length, rows: g.rows, colour: null, cat: null,
      size: cfg.size || cfg.sizeAgg === "count" ? aggregate(g.ss, cfg.sizeAgg, g.rows.length) : null };
    if (cfg.colour && cfg.colMode === "category") {
      let best = null, bw = -1; g.cc.forEach((w, k) => { if (w > bw || (w === bw && k < best)) { best = k; bw = w; } });
      p.cat = best; if (best != null) cats.add(best);
    } else if (cfg.colour) p.colour = g.cs.length ? g.cs.reduce((a, b) => a + b, 0) / g.cs.length : null;
    out.push(p);
  });
  return { points: out, excluded, cats };
}

// ---------- axes ----------
function niceStep(span, n) {
  const raw = span / Math.max(1, n), p = Math.pow(10, Math.floor(Math.log10(raw))), m = raw / p;
  return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 2.5 ? 2.5 : m <= 5 ? 5 : 10) * p;
}
// A linear axis: lo and hi (fixed ends are kept, automatic ends are rounded out) and its ticks.
function linearAxis(dlo, dhi, fixLo, fixHi, n) {
  let lo = fixLo != null ? fixLo : dlo, hi = fixHi != null ? fixHi : dhi;
  if (!(hi > lo)) { const d = Math.abs(lo) > 1 ? Math.abs(lo) * 0.1 : 1; if (fixLo == null) lo -= d; if (fixHi == null || !(hi > lo)) hi = lo + 2 * d; }
  const step = niceStep(hi - lo, n);
  if (fixLo == null) lo = Math.floor(lo / step + 1e-9) * step;
  if (fixHi == null) hi = Math.ceil(hi / step - 1e-9) * step;
  const ticks = [];
  for (let v = Math.ceil(lo / step - 1e-9) * step, k = 0; v <= hi + step * 1e-6 && k < 60; v += step, k++) ticks.push(Math.abs(v) < step * 1e-9 ? 0 : Math.round(v / step) * step);
  return { lo, hi, ticks, step, log: false };
}
// A log axis (values above zero): powers of ten, with 2 and 5 between them over a short range.
function logAxis(dlo, dhi, fixLo, fixHi) {
  let lo = fixLo != null && fixLo > 0 ? fixLo : Math.pow(10, Math.floor(Math.log10(dlo)));
  let hi = fixHi != null && fixHi > 0 ? fixHi : Math.pow(10, Math.ceil(Math.log10(dhi)));
  if (!(hi > lo)) hi = lo * 10;
  const ticks = [], decades = Math.log10(hi / lo), mult = decades <= 2 ? [1, 2, 5] : [1];
  for (let e = Math.floor(Math.log10(lo)); e <= Math.ceil(Math.log10(hi)); e++) mult.forEach(m => { const v = m * Math.pow(10, e); if (v >= lo * 0.999 && v <= hi * 1.001) ticks.push(v); });
  return { lo, hi, ticks, step: 0, log: true };
}
// Value to pixel along [a, b] (b may be less than a for a reversed or vertical axis).
function scaleOf(ax, a, b) {
  const t = ax.log ? (v => (Math.log(v) - Math.log(ax.lo)) / (Math.log(ax.hi) - Math.log(ax.lo))) : (v => (v - ax.lo) / (ax.hi - ax.lo));
  return v => a + (b - a) * t(v);
}

// ---------- labels: greedy placement without overlaps (pure, testable) ----------
// items: [{ id, cx, cy, r, text, w (text width px), h }], in priority order.
// circles: every bubble [{ cx, cy, r }]. blocks: rectangles already taken. bounds: { x0, y0, x1, y1 }.
// measure(text) -> width. Returns { id: { x, y, w, h, text, anchor } } for the labels that fit.
function rectHitsCircle(x, y, w, h, c, pad) {
  const nxp = Math.max(x, Math.min(c.cx, x + w)), nyp = Math.max(y, Math.min(c.cy, y + h));
  const dx = c.cx - nxp, dy = c.cy - nyp, rr = c.r + pad;
  return dx * dx + dy * dy < rr * rr;
}
function rectsHit(a, b, pad) { return a.x < b.x + b.w + pad && b.x < a.x + a.w + pad && a.y < b.y + b.h + pad && b.y < a.y + a.h + pad; }
function placeLabels(items, circles, blocks, bounds, measure, lineH) {
  const placed = Object.create(null), taken = blocks.slice();
  // A grid of buckets over the plot keeps the overlap checks local when there are hundreds of bubbles.
  const B = 48, buckets = new Map(), bucketKey = (i, j) => i + ":" + j;
  circles.forEach((c, k) => {
    for (let i = Math.floor((c.cx - c.r) / B); i <= Math.floor((c.cx + c.r) / B); i++)
      for (let j = Math.floor((c.cy - c.r) / B); j <= Math.floor((c.cy + c.r) / B); j++) { const kk = bucketKey(i, j); if (!buckets.has(kk)) buckets.set(kk, []); buckets.get(kk).push(k); }
  });
  const near = (x, y, w, h) => {
    const seen = new Set(), out = [];
    for (let i = Math.floor((x - 4) / B); i <= Math.floor((x + w + 4) / B); i++)
      for (let j = Math.floor((y - 4) / B); j <= Math.floor((y + h + 4) / B); j++) (buckets.get(bucketKey(i, j)) || []).forEach(k => { if (!seen.has(k)) { seen.add(k); out.push(circles[k]); } });
    return out;
  };
  const fits = (x, y, w, h) => {
    if (x < bounds.x0 || y < bounds.y0 || x + w > bounds.x1 || y + h > bounds.y1) return false;
    const box = { x, y, w, h };
    if (taken.some(t => rectsHit(box, t, 2))) return false;
    return !near(x, y, w, h).some(c => rectHitsCircle(x, y, w, h, c, 1.5));
  };
  const tryAt = (it, text, w) => {
    const h = lineH, g = 3, r = it.r, d = r * 0.71;
    const spots = [
      [it.cx + r + g, it.cy - h / 2, "start"], [it.cx - r - g - w, it.cy - h / 2, "end"],
      [it.cx - w / 2, it.cy - r - g - h, "middle"], [it.cx - w / 2, it.cy + r + g, "middle"],
      [it.cx + d + g, it.cy - d - h, "start"], [it.cx - d - g - w, it.cy - d - h, "end"],
      [it.cx + d + g, it.cy + d, "start"], [it.cx - d - g - w, it.cy + d, "end"]
    ];
    for (const sp of spots) if (fits(sp[0], sp[1], w, h)) return { x: sp[0], y: sp[1], w, h, text, anchor: sp[2] };
    return null;
  };
  items.forEach(it => {
    const full = String(it.text || "");
    if (!full) return;
    const tries = [full];
    // Shorter forms end at a word (so a code such as REQ-1042 is never cut to a meaningless stub).
    [Math.ceil(full.length * 0.6), 14, 8].forEach(n => {
      if (n >= full.length - 1) return;
      const cut = full.slice(0, n + 1), sp = cut.lastIndexOf(" ");
      let t = sp >= 3 ? full.slice(0, sp) : (full.length >= 16 && n >= 8 && !/\s/.test(full) ? full.slice(0, n) : "");
      t = t.replace(/[\s,;:–-]+$/, "");
      if (t.length >= 3) { t += "…"; if (tries.indexOf(t) < 0) tries.push(t); }
    });
    for (const t of tries) {
      const spot = tryAt(it, t, measure(t));
      if (spot) { placed[it.id] = spot; taken.push(spot); return; }
    }
  });
  return placed;
}

// Text width: a canvas measure where there is one, else an estimate.
let ctx2d = null, ctxTried = false;
function measurer(fontPx, bold) {
  if (!ctxTried) { ctxTried = true; try { if (typeof document !== "undefined") ctx2d = document.createElement("canvas").getContext("2d") || null; } catch (e) { ctx2d = null; } }
  const font = (bold ? "600 " : "") + fontPx + "px system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";
  return t => {
    if (ctx2d) { try { ctx2d.font = font; const w = ctx2d.measureText(t).width; if (w > 0) return Math.ceil(w * 1.06) + 2; } catch (e) { } }
    return Math.ceil(String(t).length * fontPx * 0.58) + 2;
  };
}

// ---------- colour ----------
function bandsOf(s) {
  let rows = [];
  for (let n = 1; n <= 6; n++) {
    const label = String(P.prop(s, "band" + n + "Label") || "").trim(); if (!label) break;
    const from = n === 1 ? -Infinity : Number(P.prop(s, "band" + n + "From"));
    rows.push([label, from, P.prop(s, "band" + n + "Colour") || "neutral"]);
  }
  rows = rows.filter((r, i) => i === 0 || (String(P.prop(s, "band" + (i + 1) + "From")).trim() !== "" && isFinite(r[1])));
  // The band names and thresholds are the band properties (their defaults are in the schema).
  // With every band cleared there are no bands, and bubbles take the plain bubble colour.
  rows = rows.map((r, i) => ({ label: r[0], from: i === 0 ? -Infinity : r[1], colour: ROLES.indexOf(r[2]) >= 0 ? r[2] : "neutral" }));
  rows.sort((a, b) => a.from - b.from);
  return rows;
}
function bandIndex(bands, v) { let k = 0; bands.forEach((b, i) => { if (v >= b.from) k = i; }); return k; }
function catMap(s) {
  const m = Object.create(null); // keyed by category values: no prototype
  for (let n = 1; n <= 12; n++) {
    const v = String(P.prop(s, "cat" + n + "Value") || "").trim(); if (!v) break;
    const c = P.prop(s, "cat" + n + "Colour"); if (ROLES.indexOf(c) >= 0) m[v] = c;
  }
  return m;
}
function roleOf(r, d) { return ROLES.indexOf(r) >= 0 ? r : d; }

function csvCell(v) {
  if (v == null) return "";
  let t = String(v);
  if (typeof v === "string" && /^[=+\-@\t\r]/.test(t)) t = "'" + t; // text that a spreadsheet would run as a formula
  return /[",\n\r]/.test(t) ? '"' + t.replace(/"/g, '""') + '"' : t;
}

let uid = 0;
["nxkit__quadrant", "quadrant"].forEach(CID => {
  skuid.componentType.register(CID, {
    ...styles,
    schema,

    init(c) {
      // sel: null, { kind: "pt", id } or { kind: "quad", q }. tip: the bubble id under the pointer or in focus.
      // active: the bubble that can be tabbed to. ring: the bubble with a keyboard focus ring.
      // snap: the rows seen while nothing was selected, so the chart survives filtering the model it reads.
      // applied: the conditions currently on the filtered model. memo: the last label layout.
      c._uid = ++uid;
      c._st = { w: 0, sel: null, tip: null, qtip: null, active: null, ring: null, qring: null, busy: false, err: null, snap: null, applied: [], el: null, memo: null };
      c._sub = nx.subscribe("models.loaded", () => nx.redraw(c));
    },
    destroy(c) { nx.clearApplied(c._st); nx.unsubscribe(c._sub); try { if (c._st.ro) c._st.ro.disconnect(); } catch (e) { } try { if (c._st.onResize) window.removeEventListener("resize", c._st.onResize); } catch (e) { } },

    render(c, s, cpi, h) {
      const st = c._st;
      const wrap = kids => h("div", { key: "nx-qd-root", class: "nx-qd" }, kids);
      const msg = key => wrap([h("div", { key: "err", class: "nx-qd-err" }, [P.txt(s, key)])]);

      const f = nx.findModel(s.model);
      if (!s.model || !f) return msg("textNoModel");
      const gF = P.prop(s, "groupField") || "";
      const aggOf = k => ["sum", "average", "count", "min", "max"].indexOf(P.prop(s, k)) >= 0 ? P.prop(s, k) : "sum";
      const xAgg = gF ? aggOf("xAggregate") : "sum", yAgg = gF ? aggOf("yAggregate") : "sum", sAgg = gF ? aggOf("sizeAggregate") : "sum";
      const xF = P.prop(s, "xField") || "", yF = P.prop(s, "yField") || "", sF = P.prop(s, "sizeField") || "", lF = P.prop(s, "labelField") || "";
      if (!xF && !(gF && xAgg === "count")) return msg("textNeedX");
      if (!yF && !(gF && yAgg === "count")) return msg("textNeedY");
      const sized = !!sF || (!!gF && sAgg === "count");
      const colF = P.prop(s, "colourField") || "";
      const mode = ["category", "bands", "sequential"].indexOf(P.prop(s, "colourMode")) >= 0 ? P.prop(s, "colourMode") : "category";
      const compact = P.bool(s, "compact");
      const xLog = P.bool(s, "xLog"), xRev = P.bool(s, "xReverse"), yRev = P.bool(s, "yReverse");
      const target = nx.findModel(P.prop(s, "targetModel"));
      const sameModel = !!target && target.model === f.model;

      let data = nx.rows(f);
      if (!st.sel && !st.busy) st.snap = data.length ? data.slice() : null;
      else if (sameModel && st.snap) data = st.snap;

      const loading = f.model.isLoading === true || (typeof f.model.isLoading === "function" && f.model.isLoading());
      const title = P.prop(s, "title"), subtitle = P.prop(s, "subtitle");
      const titles = title || subtitle ? h("div", { key: "titles", class: "nx-qd-titles" }, [
        title ? h("span", { key: "t", class: "nx-qd-title" }, [title]) : null,
        subtitle ? h("span", { key: "s", class: "nx-qd-sub" }, [subtitle]) : null
      ]) : null;
      const noun = k => P.txt(s, k === 1 ? "textSingular" : "textPlural");
      if (!data.length) return wrap([titles ? h("div", { key: "head", class: "nx-qd-head" }, [titles]) : null, h("div", { key: "empty", class: "nx-qd-empty" }, [P.txt(s, loading ? "textLoading" : "textEmpty")])]);

      const built = build(data, { x: xF, y: yF, size: sF, colour: colF, colMode: mode, label: lF, group: gF, xAgg, yAgg, sizeAgg: sAgg, log: xLog, blank: P.txt(s, "textBlank"), untitled: P.txt(s, "textUntitled") });
      const pts = built.points;
      const excludedNote = built.excluded ? h("div", { key: "excluded", class: "nx-qd-note" }, [P.txt(s, "textExcluded", { count: built.excluded, noun: noun(built.excluded) })]) : null;
      if (!pts.length) return wrap([titles ? h("div", { key: "head", class: "nx-qd-head" }, [titles]) : null, h("div", { key: "empty", class: "nx-qd-empty" }, [P.txt(s, "textNothing")]), excludedNote]);
      const byId = new Map(); pts.forEach(p => byId.set(p.id, p));

      // ---- number formats ----
      const dec = k => Math.max(0, Math.min(6, Math.round(P.num(s, k))));
      const fmtN = (v, d, short) => {
        try { return new Intl.NumberFormat(undefined, short ? { notation: "compact", maximumFractionDigits: Math.max(1, d) } : { minimumFractionDigits: 0, maximumFractionDigits: d }).format(v); }
        catch (e) { return String(Math.round(v * Math.pow(10, d)) / Math.pow(10, d)); }
      };
      const fmtOf = pre => (v, d) => v == null ? P.txt(s, "textNoColour") : P.prop(s, pre + "Prefix") + fmtN(v, d == null ? dec(pre + "Decimals") : d, P.bool(s, pre + "Compact")) + P.prop(s, pre + "Suffix");
      const fmtX = fmtOf("x"), fmtY = fmtOf("y"), fmtS = fmtOf("size");
      const fmtC = v => P.prop(s, "colourPrefix") + fmtN(v, dec("colourDecimals"), false) + P.prop(s, "colourSuffix");
      const xLabel = P.prop(s, "xLabel"), yLabel = P.prop(s, "yLabel"), sizeLabel = P.prop(s, "sizeLabel"), colourLabel = P.prop(s, "colourLabel");

      // ---- colour ----
      const bands = bandsOf(s), explicit = catMap(s);
      const catList = [...built.cats].sort((a, b) => a < b ? -1 : a > b ? 1 : 0);
      const used = Object.keys(explicit).map(k => explicit[k]);
      const free = CAT_ORDER.filter(k => used.indexOf(k) < 0), pal = free.length ? free : CAT_ORDER;
      const catCls = name => explicit[name] ? explicit[name] : pal[Math.max(0, catList.indexOf(name)) % pal.length];
      let clo = Infinity, chi = -Infinity;
      if (colF && mode === "sequential") {
        pts.forEach(p => { if (p.colour != null) { clo = Math.min(clo, p.colour); chi = Math.max(chi, p.colour); } });
        const a = numOf(P.prop(s, "colourMin")), b = numOf(P.prop(s, "colourMax"));
        if (a != null) clo = a; if (b != null) chi = b;
        if (!isFinite(clo)) { clo = 0; chi = 1; }
      }
      const seqRole = roleOf(P.prop(s, "sequentialColour"), "primary"), pointRole = roleOf(P.prop(s, "pointColour"), "primary");
      // paint(p) -> { cls (colour class suffix), text (colour value shown), band }
      const paint = p => {
        if (!colF) return { cls: pointRole, text: "", band: "" };
        if (mode === "category") return p.cat == null ? { cls: "none", text: P.txt(s, "textNoColour"), band: "", none: true } : { cls: catCls(p.cat), text: p.cat, band: "" };
        if (p.colour == null) return { cls: "none", text: P.txt(s, "textNoColour"), band: "", none: true };
        if (mode === "sequential") {
          const t = chi > clo ? Math.max(0, Math.min(1, (p.colour - clo) / (chi - clo))) : 0.5;
          return { cls: "r-" + seqRole + "-" + Math.round(t * STEPS), text: fmtC(p.colour), band: "" };
        }
        const b = bands.length ? bands[bandIndex(bands, p.colour)] : null;
        return b ? { cls: b.colour, text: fmtC(p.colour), band: b.label } : { cls: pointRole, text: fmtC(p.colour), band: "" };
      };

      // ---- geometry ----
      const W = Math.max(240, Math.round(st.w || 640));
      const H = Math.max(200, Math.min(Math.round(P.num(s, "height")) || 460, Math.max(260, Math.round(W * 0.82))));
      const fs = compact ? { tick: 10, lbl: 11, quad: 11, title: 11 } : { tick: 11, lbl: 12, quad: 12, title: 12 };
      const mTick = measurer(fs.tick), mLbl = measurer(fs.lbl), mLblB = measurer(fs.lbl, true), mQuad = measurer(fs.quad, true);
      let smax = 0; if (sized) pts.forEach(p => { if (p.size > smax) smax = p.size; });

      const xs0 = pts.map(p => p.x), ys0 = pts.map(p => p.y);
      const nTicksX = Math.max(2, Math.min(10, Math.floor(W / (compact ? 90 : 110)))), nTicksY = Math.max(2, Math.min(8, Math.floor(H / (compact ? 55 : 65))));
      const fix = k => numOf(P.prop(s, k));
      const xa = xLog ? logAxis(Math.min.apply(null, xs0), Math.max.apply(null, xs0), fix("xMin"), fix("xMax")) : linearAxis(Math.min.apply(null, xs0), Math.max.apply(null, xs0), fix("xMin"), fix("xMax"), nTicksX);
      const ya = linearAxis(Math.min.apply(null, ys0), Math.max.apply(null, ys0), fix("yMin"), fix("yMax"), nTicksY);
      const stepDec = ax => ax.log || !ax.step ? 0 : Math.max(0, Math.min(6, -Math.floor(Math.log10(ax.step) + 1e-9)));
      const tickX = v => fmtX(v, Math.max(dec("xDecimals"), stepDec(xa))), tickY = v => fmtY(v, Math.max(dec("yDecimals"), stepDec(ya)));

      // dividers
      const divOf = (axis, ax, vals) => {
        const kind = ["none", "value", "midpoint", "median", "mean"].indexOf(P.prop(s, axis + "Divider")) >= 0 ? P.prop(s, axis + "Divider") : "none";
        let v = null;
        if (kind === "value") v = numOf(P.prop(s, axis + "DividerValue"));
        else if (kind === "midpoint") v = ax.log ? Math.sqrt(ax.lo * ax.hi) : (ax.lo + ax.hi) / 2;
        else if (kind === "median") v = median(vals);
        else if (kind === "mean") v = vals.reduce((a, b) => a + b, 0) / vals.length;
        if (v == null || !isFinite(v) || (ax.log && v <= 0)) return null;
        return { v, kind: { value: "textFixed", midpoint: "textMidpoint", median: "textMedian", mean: "textMean" }[kind] };
      };
      const dx = divOf("x", xa, xs0), dy = divOf("y", ya, ys0);
      const showDivVals = P.bool(s, "showDividerValues");
      const divText = (d, fmt) => P.txt(s, "textDividerValue", { kind: P.txt(s, d.kind), value: fmt(d.v) });

      const yTickW = Math.max.apply(null, ya.ticks.map(v => mTick(tickY(v))).concat([10]));
      const showYTitle = !!yLabel, showXTitle = !!xLabel;
      const mL = 6 + (showYTitle ? fs.title + 8 : 0) + yTickW + 6;
      const lastXW = xa.ticks.length ? mTick(tickX(xa.ticks[xRev ? 0 : xa.ticks.length - 1])) : 0;
      const mR = Math.max(10, Math.ceil(lastXW / 2) + 2);
      const mT = dx && showDivVals ? fs.tick + 10 : 8;
      const mB = 6 + fs.tick + 6 + (showXTitle ? fs.title + 8 : 0);
      const px0 = mL, px1 = W - mR, py0 = mT, py1 = H - mB;
      // Bubble sizes as set for a chart about 560px across; a smaller plot scales them down so they keep their room.
      const shrink = Math.max(0.45, Math.min(1, Math.min(px1 - px0, (py1 - py0) * 1.3) / 560));
      const rMin = Math.max(2, (P.num(s, "sizeMin") || 5) * Math.max(0.7, shrink)), rMax = Math.max(rMin, (P.num(s, "sizeMax") || 30) * shrink), rPt = Math.max(2.5, (P.num(s, "pointRadius") || 8) * Math.max(0.7, shrink));
      const radius = p => !sized ? rPt : (p.size > 0 && smax > 0 ? Math.max(rMin, rMax * Math.sqrt(p.size / smax)) : rMin);
      const bigR = sized ? rMax : rPt;
      // Bubbles at the ends of the axis keep inside the plot: the data range is inset by about a bubble.
      const inX = Math.min(bigR + 4, (px1 - px0) * 0.12), inY = Math.min(bigR + 4, (py1 - py0) * 0.12);
      const sx = scaleOf(xa, xRev ? px1 - inX : px0 + inX, xRev ? px0 + inX : px1 - inX);
      const sy = scaleOf(ya, yRev ? py0 + inY : py1 - inY, yRev ? py1 - inY : py0 + inY);
      const ddx = dx ? Math.max(px0, Math.min(px1, sx(dx.v))) : null, ddy = dy ? Math.max(py0, Math.min(py1, sy(dy.v))) : null;
      const quads = dx && dy;

      // quadrant of a point: high side of a divider is at or above its value
      const quadOf = p => {
        if (!quads) return null;
        const right = (p.x >= dx.v) !== xRev, top = (p.y >= dy.v) !== yRev;
        return (top ? "t" : "b") + (right ? "r" : "l");
      };
      const qName = q => {
        const nm = String(P.prop(s, { tl: "quadTopLeft", tr: "quadTopRight", bl: "quadBottomLeft", br: "quadBottomRight" }[q]) || "").trim();
        return nm || P.txt(s, { tl: "textTopLeft", tr: "textTopRight", bl: "textBottomLeft", br: "textBottomRight" }[q]);
      };
      const qShown = q => String(P.prop(s, { tl: "quadTopLeft", tr: "quadTopRight", bl: "quadBottomLeft", br: "quadBottomRight" }[q]) || "").trim();

      // positioned points; draw order: largest first so smaller bubbles stay on top
      pts.forEach(p => { p.cx = sx(p.x); p.cy = sy(p.y); p.r = radius(p); p.q = quadOf(p); p.pt = paint(p); });
      const drawOrder = pts.slice().sort((a, b) => b.r - a.r || (a.id < b.id ? -1 : 1));
      const navOrder = pts.slice().sort((a, b) => a.cx - b.cx || a.cy - b.cy);

      // selection
      // A selection that has gone (data changed, or the dividers were switched off) also takes its filter off.
      let dropped = false;
      if (st.sel && st.sel.kind === "pt" && !byId.has(st.sel.id)) { st.sel = null; dropped = true; }
      if (st.sel && st.sel.kind === "quad" && !quads) { st.sel = null; dropped = true; }
      if (dropped && st.applied.length && !st.busy) setTimeout(() => clear(true), 0);
      const selIds = new Set();
      if (st.sel && st.sel.kind === "pt") selIds.add(st.sel.id);
      if (st.sel && st.sel.kind === "quad") pts.forEach(p => { if (p.q === st.sel.q) selIds.add(p.id); });
      if (!st.active || !byId.has(st.active)) st.active = navOrder[0].id;
      if (st.tip && !byId.has(st.tip)) st.tip = null;

      // ---- quadrant names (corners), as blocks the labels keep clear of ----
      const blocks = [], qLabels = [];
      if (quads) {
        const pad = compact ? 5 : 8, lh = fs.quad + 4;
        QUADS.forEach(q => {
          const nm = qShown(q); if (!nm) return;
          const left = q[1] === "l", top = q[0] === "t";
          const room = (left ? ddx - px0 : px1 - ddx) - 2 * pad;
          if (room < 24) return;
          let t = nm, w = mQuad(t);
          while (w > room && t.length > 3) { t = t.slice(0, -2).replace(/\s+$/, "") + "…"; t = t.replace(/……$/, "…"); w = mQuad(t); }
          if (w > room) return;
          const x = left ? px0 + pad : px1 - pad - w, y = top ? py0 + pad : py1 - pad - lh;
          blocks.push({ x, y, w, h: lh }); qLabels.push({ q, x, y, w, h: lh, text: t, full: nm, left });
        });
      }
      let hDivLbl = null, hDivNote = "";
      if (dy && showDivVals) {
        const t = divText(dy, fmtY), w = mTick(t), lh = fs.tick + 4;
        // At the end of the line, above or below it, wherever no bubble or quadrant name is in the way.
        const ends = !xRev ? [px1 - 4 - w, px0 + 4] : [px0 + 4, px1 - 4 - w], ys = [ddy - lh - 1, ddy + 2];
        const spots = []; ends.forEach(x => ys.forEach(y => { if (y >= py0 && y + lh <= py1) spots.push({ x, y, w, h: lh, text: t }); }));
        const clearOf = b => !pts.some(p => rectHitsCircle(b.x, b.y, b.w, b.h, { cx: p.cx, cy: p.cy, r: p.r }, 1)) && !blocks.some(o => rectsHit(b, o, 2));
        hDivLbl = spots.find(clearOf) || null;
        if (hDivLbl) blocks.push(hDivLbl);
        else hDivNote = P.txt(s, "textTipValue", { label: yLabel, value: t }); // no clear spot: said under the chart instead
      }

      // ---- labels (memoised: placing is the slow part, and hover redraws often) ----
      const lblMode = ["room", "selected", "none"].indexOf(P.prop(s, "labels")) >= 0 ? P.prop(s, "labels") : "room";
      const lineH = fs.lbl + 3;
      let labels = {};
      if (lblMode !== "none") {
        const key = [W, H, lblMode, compact, [...selIds].join(","), blocks.map(b => b.x.toFixed(0) + "," + b.y.toFixed(0) + "," + b.w).join(";"),
          pts.map(p => p.id + "@" + p.cx.toFixed(1) + "," + p.cy.toFixed(1) + "," + p.r.toFixed(1) + "," + p.label).join("|")].join("#");
        if (st.memo && st.memo.key === key) labels = st.memo.labels;
        else {
          // Selected bubbles first, then the bigger ones.
          const pri = pts.filter(p => lblMode === "room" || selIds.has(p.id)).sort((a, b) => (selIds.has(b.id) ? 1 : 0) - (selIds.has(a.id) ? 1 : 0) || b.r - a.r || (a.id < b.id ? -1 : 1));
          const items = pri.map(p => ({ id: p.id, cx: p.cx, cy: p.cy, r: p.r, text: p.label }));
          const mm = t => (selIds.size ? mLblB : mLbl)(t);
          labels = placeLabels(items, pts.map(p => ({ cx: p.cx, cy: p.cy, r: p.r })), blocks, { x0: px0 + 2, y0: py0 + 1, x1: px1 - 2, y1: py1 - 1 }, mm, lineH);
          st.memo = { key, labels };
        }
      }

      // ---- the chart ----
      const f1 = v => (Math.round(v * 10) / 10).toFixed(1);
      const layers = [];
      const clipId = "nx-qd-clip-" + c._uid;
      layers.push(h("defs", { key: "defs" }, [h("clipPath", { key: "cp", id: clipId }, [h("rect", { key: "r", x: f1(px0), y: f1(py0), width: f1(px1 - px0), height: f1(py1 - py0) }, [])])]));
      // quadrant backgrounds (tint, highlight, click targets)
      const qClick = P.bool(s, "quadrantClick") && quads;
      if (quads) {
        const hl = P.prop(s, "highlightQuadrant"), hlRole = roleOf(P.prop(s, "highlightColour"), "success"), tint = P.bool(s, "quadTint");
        const qCount = q => pts.filter(p => p.q === q).length;
        layers.push(h("g", { key: "quads" }, QUADS.map(q => {
          const left = q[1] === "l", top = q[0] === "t";
          const x = left ? px0 : ddx, y = top ? py0 : ddy, w = left ? ddx - px0 : px1 - ddx, hh = top ? ddy - py0 : py1 - ddy;
          const on = st.sel && st.sel.kind === "quad" && st.sel.q === q;
          const cls = "nx-qd-q" + (tint && (q === "tr" || q === "bl") ? " nx-qd-qt" : "") + (on ? " nx-qd-qsel" : "") + (hl === q ? " nx-qd-qh-" + hlRole : "") + (qClick ? " nx-qd-qclick" : "");
          const a = { key: "q" + q, class: cls, x: f1(x), y: f1(y), width: f1(Math.max(0, w)), height: f1(Math.max(0, hh)), "data-nxqd-quad": q };
          if (qClick) {
            const n = qCount(q);
            Object.assign(a, {
              role: "button", tabindex: "0", "aria-pressed": on ? "true" : "false", "aria-label": P.txt(s, "textQuadLabel", { name: qName(q), count: n, noun: noun(n) }),
              onclick: () => chooseQuad(q), onkeydown: e => { if (e.key === "Enter" || e.key === " " || e.key === "Spacebar") { e.preventDefault(); chooseQuad(q); } },
              onfocus: e => { st.qring = focusVisible(e) ? q : null; nx.redraw(c); }, onblur: () => { if (st.qring === q) { st.qring = null; nx.redraw(c); } }
            });
          } else a["aria-hidden"] = "true";
          return h("rect", a, []);
        })));
      }
      // grid and ticks
      const grid = [], ticks = [], showGrid = P.bool(s, "showGrid");
      xa.ticks.forEach((v, k) => {
        const x = sx(v); if (x < px0 - 0.5 || x > px1 + 0.5) return;
        if (showGrid) grid.push(h("line", { key: "gx" + k, class: "nx-qd-grid", x1: f1(x), x2: f1(x), y1: f1(py0), y2: f1(py1) }, []));
        ticks.push(h("text", { key: "tx" + k, class: "nx-qd-tick", x: f1(x), y: f1(py1 + 6 + fs.tick), "text-anchor": "middle" }, [tickX(v)]));
      });
      ya.ticks.forEach((v, k) => {
        const y = sy(v); if (y < py0 - 0.5 || y > py1 + 0.5) return;
        if (showGrid) grid.push(h("line", { key: "gy" + k, class: "nx-qd-grid", x1: f1(px0), x2: f1(px1), y1: f1(y), y2: f1(y) }, []));
        ticks.push(h("text", { key: "ty" + k, class: "nx-qd-tick", x: f1(px0 - 6), y: f1(y + fs.tick * 0.35), "text-anchor": "end" }, [tickY(v)]));
      });
      layers.push(h("g", { key: "grid", "aria-hidden": "true" }, grid));
      layers.push(h("rect", { key: "frame", class: "nx-qd-frame", x: f1(px0), y: f1(py0), width: f1(px1 - px0), height: f1(py1 - py0), "aria-hidden": "true" }, []));
      layers.push(h("g", { key: "ticks", "aria-hidden": "true" }, ticks));
      // dividers
      const divs = [];
      if (dx) {
        divs.push(h("line", { key: "dx", class: "nx-qd-div", x1: f1(ddx), x2: f1(ddx), y1: f1(py0), y2: f1(py1) }, []));
        if (showDivVals) { const t = divText(dx, fmtX), hw = mTick(t) / 2; divs.push(h("text", { key: "dxl", class: "nx-qd-divlbl", x: f1(Math.max(hw + 2, Math.min(W - hw - 2, ddx))), y: f1(py0 - 5), "text-anchor": "middle" }, [t])); }
      }
      if (dy) {
        divs.push(h("line", { key: "dy", class: "nx-qd-div", x1: f1(px0), x2: f1(px1), y1: f1(ddy), y2: f1(ddy) }, []));
        if (hDivLbl) divs.push(h("text", { key: "dyl", class: "nx-qd-divlbl", x: f1(hDivLbl.x), y: f1(hDivLbl.y + fs.tick), "text-anchor": "start" }, [hDivLbl.text]));
      }
      layers.push(h("g", { key: "divs", "aria-hidden": "true" }, divs));
      // quadrant names
      layers.push(h("g", { key: "qnames", "aria-hidden": "true" }, qLabels.map(ql => {
        const on = (st.sel && st.sel.kind === "quad" && st.sel.q === ql.q) || P.prop(s, "highlightQuadrant") === ql.q;
        return h("text", { key: "qn" + ql.q, class: "nx-qd-qname" + (on ? " nx-qd-qnameon" : ""), x: f1(ql.x), y: f1(ql.y + fs.quad), "text-anchor": "start" }, [ql.text]);
      })));
      // quadrant focus ring
      if (qClick && st.qring) {
        const q = st.qring, left = q[1] === "l", top = q[0] === "t";
        const x = left ? px0 : ddx, y = top ? py0 : ddy, w = left ? ddx - px0 : px1 - ddx, hh = top ? ddy - py0 : py1 - ddy;
        layers.push(h("rect", { key: "qring", class: "nx-qd-qring", x: f1(x + 2), y: f1(y + 2), width: f1(Math.max(0, w - 4)), height: f1(Math.max(0, hh - 4)) }, []));
      } else layers.push(null);
      // bubbles
      const ariaPt = p => P.txt(s, "textPointLabel", {
        label: p.label + (p.n > 1 || gF ? " (" + P.txt(s, "textTipCount", { count: p.n, noun: noun(p.n) }) + ")" : ""),
        x: xLabel + " " + fmtX(p.x), y: yLabel + " " + fmtY(p.y),
        size: sized ? sizeLabel + " " + fmtS(p.size) : "", colour: colF ? colourLabel + " " + p.pt.text + (p.pt.band ? " (" + p.pt.band + ")" : "") : "",
        quadrant: p.q ? qName(p.q) : ""
      }).replace(/(\.\s*)+\./g, ".").replace(/^\s*\.\s*/, "").replace(/\.\s*$/, "").trim();
      layers.push(h("g", { key: "pts", "clip-path": "url(#" + clipId + ")" }, drawOrder.map(p => {
        const sel = selIds.has(p.id);
        const a = {
          key: "p" + p.id, class: "nx-qd-pt nx-qd-b nx-qd-c-" + p.pt.cls + (selIds.size && !sel ? " nx-qd-dim" : ""),
          cx: f1(p.cx), cy: f1(p.cy), r: f1(p.r), role: "button", tabindex: st.active === p.id ? "0" : "-1", focusable: "true",
          "aria-label": ariaPt(p), "aria-pressed": sel ? "true" : "false", "data-nxqd": p.id,
          onclick: e => choose(p, e), onkeydown: e => { if (e.key === "Enter" || e.key === " " || e.key === "Spacebar") { e.preventDefault(); e.stopPropagation(); choose(p, e); } },
          onmouseenter: () => showTip(p.id), onmouseleave: () => hideTip(p.id),
          onfocus: e => { st.active = p.id; st.ring = focusVisible(e) ? p.id : null; showTip(p.id, true); }, onblur: () => { if (st.ring === p.id) st.ring = null; hideTip(p.id); }
        };
        if (st.tip === p.id) a["aria-describedby"] = "nx-qd-tip-" + c._uid;
        return h("circle", a, []);
      })));
      // rings (selected, hovered, focused) on top of every bubble
      const rings = [];
      pts.forEach(p => {
        const sel = selIds.has(p.id) && st.sel && st.sel.kind === "pt", on = sel || st.tip === p.id || st.ring === p.id;
        if (!on) return;
        rings.push(h("circle", { key: "o" + p.id, class: "nx-qd-ring2", cx: f1(p.cx), cy: f1(p.cy), r: f1(p.r + 3) }, []));
        rings.push(h("circle", { key: "i" + p.id, class: "nx-qd-ring", cx: f1(p.cx), cy: f1(p.cy), r: f1(p.r + 3) }, []));
      });
      layers.push(h("g", { key: "rings", "aria-hidden": "true" }, rings));
      // labels
      layers.push(h("g", { key: "lbls", "aria-hidden": "true" }, pts.filter(p => labels[p.id]).map(p => {
        const L = labels[p.id], x = L.anchor === "start" ? L.x : L.anchor === "end" ? L.x + L.w : L.x + L.w / 2;
        return h("text", { key: "l" + p.id, class: "nx-qd-lbl" + (selIds.has(p.id) ? " nx-qd-lblsel" : selIds.size ? " nx-qd-lbldim" : ""), x: f1(x), y: f1(L.y + fs.lbl), "text-anchor": L.anchor }, [L.text]);
      })));
      // axis titles
      layers.push(showXTitle ? h("text", { key: "xt", class: "nx-qd-atitle", x: f1((px0 + px1) / 2), y: f1(H - 6), "text-anchor": "middle", "aria-hidden": "true" }, [xLabel]) : null);
      layers.push(showYTitle ? h("text", { key: "yt", class: "nx-qd-atitle", x: "0", y: "0", transform: "translate(" + f1(6 + fs.title) + "," + f1((py0 + py1) / 2) + ") rotate(-90)", "text-anchor": "middle", "aria-hidden": "true" }, [yLabel]) : null);

      // ---- tooltip ----
      let tip = null;
      if (st.tip && byId.has(st.tip)) {
        const p = byId.get(st.tip);
        const lines = [p.label,
          P.txt(s, "textTipValue", { label: xLabel, value: fmtX(p.x) }),
          P.txt(s, "textTipValue", { label: yLabel, value: fmtY(p.y) })];
        if (sized) lines.push(P.txt(s, "textTipValue", { label: sizeLabel, value: fmtS(p.size) }));
        if (colF) lines.push(P.txt(s, "textTipColour", { label: colourLabel, value: p.pt.text, band: p.pt.band ? " (" + p.pt.band + ")" : "" }));
        if (gF) lines.push(P.txt(s, "textTipCount", { count: p.n, noun: noun(p.n) }));
        if (p.q) lines.push(P.txt(s, "textTipQuadrant", { name: qName(p.q) }));
        const above = p.cy - p.r > 96, half = 120, centre = Math.min(Math.max(p.cx, half), Math.max(half, W - half));
        tip = h("div", {
          key: "tip", id: "nx-qd-tip-" + c._uid, role: "tooltip", class: "nx-qd-tip",
          styles: { left: f1(centre) + "px", top: f1(above ? p.cy - p.r - 8 : p.cy + p.r + 8) + "px", transform: "translate(-50%," + (above ? "-100%" : "0") + ")" }
        }, lines.map((t, k) => h("div", { key: "t" + k, class: k === 0 ? "nx-qd-tip1" : "" }, [t])));
      }

      const chartName = title || P.txt(s, "textChart");
      const plot = h("div", { key: "plot", class: "nx-qd-plot", styles: { height: H + "px" }, afterCreate: track, afterUpdate: track, onkeydown: keydown }, [
        h("svg", { key: "svg", class: "nx-qd-svg", width: String(W), height: String(H), viewBox: "0 0 " + W + " " + H, role: "group", "aria-label": chartName }, layers),
        tip
      ]);

      // ---- header ----
      const head = [];
      if (titles) head.push(titles);
      if (P.bool(s, "showExport")) head.push(h("button", { key: "export", type: "button", class: "nx-qd-btn", onclick: download }, [P.txt(s, "textExport")]));
      const out = [head.length ? h("div", { key: "head", class: "nx-qd-head" }, head) : null, plot];

      // ---- legend ----
      if (P.bool(s, "showLegend") && (colF || sized)) {
        const sets = [];
        if (colF) {
          const lg = [h("span", { key: "cap", class: "nx-qd-lgcap" }, [colourLabel])];
          const sw = (key, cls, label) => h("span", { key, class: "nx-qd-lg" }, [h("span", { key: "sw", class: "nx-qd-sw nx-qd-s-" + cls, "aria-hidden": "true" }, []), h("span", { key: "t" }, [label])]);
          if (mode === "category") {
            const tot = new Map(); pts.forEach(p => { if (p.cat != null) tot.set(p.cat, (tot.get(p.cat) || 0) + 1); });
            const names = [...tot.keys()].sort((a, b) => tot.get(b) - tot.get(a) || (a < b ? -1 : 1));
            names.slice(0, 12).forEach((nm, i) => lg.push(sw("k" + nm, catCls(nm), nm)));
            if (names.length > 12) lg.push(sw("more", "none", P.txt(s, "textOther")));
          } else if (mode === "bands") {
            const fmtB = v => fmtN(v, dec("colourDecimals"), false);
            bands.forEach((b, i) => {
              const next = bands[i + 1];
              const range = i === 0 ? (next ? P.txt(s, "textRangeUnder", { to: fmtB(next.from) }) : "") : next ? P.txt(s, "textRangeBetween", { from: fmtB(b.from), to: fmtB(next.from) }) : P.txt(s, "textRangeOver", { from: fmtB(b.from) });
              lg.push(sw("b" + i, b.colour, b.label + (range ? " " + range : "")));
            });
          } else {
            lg.push(h("span", { key: "lo", class: "nx-qd-lg" }, [fmtC(clo)]));
            const seg = []; for (let k = 0; k <= STEPS; k++) seg.push(h("span", { key: "r" + k, class: "nx-qd-rs nx-qd-bg-r-" + seqRole + "-" + k }, []));
            lg.push(h("span", { key: "ramp", class: "nx-qd-ramp", "aria-hidden": "true" }, seg));
            lg.push(h("span", { key: "hi", class: "nx-qd-lg" }, [fmtC(chi)]));
          }
          if (pts.some(p => p.pt.none)) lg.push(sw("none", "none", P.txt(s, "textNoColour")));
          sets.push(h("div", { key: "lgc", class: "nx-qd-lgset" }, lg));
        }
        if (sized && smax > 0) {
          const nice = v => { const p = Math.pow(10, Math.floor(Math.log10(v))), m = v / p; return (m >= 5 ? 5 : m >= 2 ? 2 : 1) * p; };
          const vals = []; [smax, smax / 4, smax / 16].forEach(v => { if (v > 0) { const n = nice(v); if (vals.indexOf(n) < 0 && rMax * Math.sqrt(n / smax) >= rMin) vals.push(n); } });
          const rs = vals.map(v => Math.max(rMin, rMax * Math.sqrt(v / smax)));
          const hh = Math.ceil(2 * (rs[0] || rMin)) + 4;
          let x = 2; const parts = [];
          vals.forEach((v, k) => {
            const r = rs[k], t = fmtS(v), tw = measurer(10)(t);
            parts.push(h("circle", { key: "c" + k, class: "nx-qd-szc", cx: f1(x + r), cy: f1(hh - 2 - r), r: f1(r) }, []));
            parts.push(h("text", { key: "t" + k, class: "nx-qd-szt", x: f1(x + 2 * r + 4), y: f1(hh - 4) }, [t]));
            x += 2 * r + 4 + tw + 12;
          });
          sets.push(h("div", { key: "lgs", class: "nx-qd-lgset" }, [
            h("span", { key: "cap", class: "nx-qd-lgcap" }, [sizeLabel]),
            h("svg", { key: "sz", class: "nx-qd-szsvg", width: String(Math.ceil(x)), height: String(hh), viewBox: "0 0 " + Math.ceil(x) + " " + hh, "aria-hidden": "true" }, parts)
          ]));
        }
        out.push(h("div", { key: "legend", class: "nx-qd-legend" }, sets));
      }
      if (hDivNote) out.push(h("div", { key: "divnote", class: "nx-qd-note" }, [hDivNote]));
      if (excludedNote) out.push(excludedNote);
      if (st.err) out.push(h("div", { key: "ferr", class: "nx-qd-err" }, [st.err]));

      // ---- the selection ----
      if (st.sel && selIds.size + (st.sel.kind === "quad" ? 1 : 0)) {
        const chosen = pts.filter(p => selIds.has(p.id));
        const rows = []; chosen.forEach(p => p.rows.forEach(r => rows.push({ r, p })));
        const isQuad = st.sel.kind === "quad", name = isQuad ? qName(st.sel.q) : (byId.get(st.sel.id) || {}).label;
        const vars = { label: name, name, count: rows.length, noun: noun(rows.length) };
        out.push(h("div", { key: "bar", class: "nx-qd-bar" }, [
          h("span", { key: "t" }, [P.txt(s, target ? "textFiltered" : isQuad ? "textSelectedQuad" : "textSelected", vars)]),
          h("button", { key: "clear", type: "button", class: "nx-qd-clear", onclick: () => clear(true) }, [P.txt(s, "textClear")])
        ]));
        const tf = P.prop(s, "titleField") || lF, max = Math.max(1, Math.round(P.num(s, "listMax")) || 25);
        if (P.bool(s, "showList") && rows.length && gF && !tf) {
          // Rolled up with no title field: list the bubbles (one line per group) rather than every row.
          const byX = chosen.slice().sort((a, b) => b.n - a.n || (a.label < b.label ? -1 : 1));
          const items = byX.slice(0, max).map(p => h("li", { key: "g" + p.id, class: "nx-qd-item" }, [
            h("span", { key: "t", class: "nx-qd-itemtitle" }, [h("span", { key: "sw", class: "nx-qd-sw nx-qd-s-" + p.pt.cls, "aria-hidden": "true" }, []), h("span", { key: "n" }, [p.label + " (" + P.txt(s, "textTipCount", { count: p.n, noun: noun(p.n) }) + ")"])]),
            h("span", { key: "v", class: "nx-qd-itemvals" }, [xLabel + " " + fmtX(p.x) + " · " + yLabel + " " + fmtY(p.y)])
          ]));
          if (byX.length > max) items.push(h("li", { key: "more", class: "nx-qd-more" }, [P.txt(s, "textMore", { n: byX.length - max })]));
          out.push(h("ul", { key: "list", class: "nx-qd-list" }, items));
        } else if (P.bool(s, "showList") && rows.length) {
          const items = rows.slice(0, max).map((x, k) => {
            const t = tf ? x.r[tf] : null, t2 = t == null || t === "" ? x.p.label : String(t);
            const vals = gF ? [] : [fmtX(x.p.x), fmtY(x.p.y)];
            return h("li", { key: "r" + rowId(x.r, k) + "@" + x.p.id, class: "nx-qd-item" }, [
              h("span", { key: "t", class: "nx-qd-itemtitle" }, [h("span", { key: "sw", class: "nx-qd-sw nx-qd-s-" + x.p.pt.cls, "aria-hidden": "true" }, []), h("span", { key: "n" }, [t2])]),
              vals.length ? h("span", { key: "v", class: "nx-qd-itemvals" }, [xLabel + " " + vals[0] + " · " + yLabel + " " + vals[1]]) : null
            ]);
          });
          if (rows.length > max) items.push(h("li", { key: "more", class: "nx-qd-more" }, [P.txt(s, "textMore", { n: rows.length - max })]));
          out.push(h("ul", { key: "list", class: "nx-qd-list" }, items));
        }
      }
      st.clearFn = () => clear(true);
      return wrap(out);

      // ---------- interaction ----------
      function focusVisible(e) { try { return !!(e && e.target && e.target.matches(":focus-visible")); } catch (x) { return false; } }
      function showTip(id, focus) { if (st.tip === id && !focus) return; st.tip = id; nx.redraw(c); }
      function hideTip(id) { if (st.tip !== id) return; st.tip = null; nx.redraw(c); }
      function track(el) {
        if (!el) return;
        st.el = el;
        const measure = () => { const w = el.clientWidth || el.getBoundingClientRect().width; if (w && Math.abs(w - st.w) > 1) { st.w = w; nx.redraw(c); } };
        if (!el._nxObs) {
          el._nxObs = true;
          // A new chart element (after an empty or setup state): release the old observer first.
          if (st.ro) { try { st.ro.disconnect(); } catch (x) { } st.ro = null; }
          if (st.onResize) { try { window.removeEventListener("resize", st.onResize); } catch (x) { } st.onResize = null; }
          try { st.ro = new ResizeObserver(measure); st.ro.observe(el); } catch (x) { st.onResize = measure; window.addEventListener("resize", measure); }
        }
        measure();
      }
      function focusId(id) {
        if (!st.el) return;
        const el = Array.from(st.el.querySelectorAll("[data-nxqd]")).find(x => x.getAttribute("data-nxqd") === id);
        if (el) { st.active = id; try { el.focus(); } catch (x) { } }
      }
      function keydown(e) {
        const k = e.key;
        if (k === "Escape") { if (st.sel) { clear(true); e.preventDefault(); } return; }
        if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End"].indexOf(k) < 0) return;
        const on = e.target && e.target.getAttribute && e.target.getAttribute("data-nxqd");
        if (!on) return; // arrows move between bubbles only when a bubble has focus
        const cur = byId.get(on) || byId.get(st.active); if (!cur) return;
        e.preventDefault();
        let best = null;
        if (k === "Home") best = navOrder[0]; else if (k === "End") best = navOrder[navOrder.length - 1];
        else {
          let bs = Infinity;
          pts.forEach(o => {
            if (o.id === cur.id) return;
            const ddx2 = o.cx - cur.cx, ddy2 = o.cy - cur.cy;
            const along = k === "ArrowRight" ? ddx2 : k === "ArrowLeft" ? -ddx2 : k === "ArrowDown" ? ddy2 : -ddy2;
            const across = k === "ArrowRight" || k === "ArrowLeft" ? Math.abs(ddy2) : Math.abs(ddx2);
            if (along <= 0.5) return;
            const score = along + 2 * across; if (score < bs) { bs = score; best = o; }
          });
          // Nothing that way: step through the bubbles in order instead (left to right).
          if (!best) { const i = navOrder.indexOf(cur), j = k === "ArrowRight" || k === "ArrowDown" ? i + 1 : i - 1; best = navOrder[j] || null; }
        }
        if (best) { st.ring = best.id; st.active = best.id; nx.redraw(c); setTimeout(() => focusId(best.id), 0); }
      }
      function choose(p) {
        if (st.busy) return;
        if (st.sel && st.sel.kind === "pt" && st.sel.id === p.id) return clear(true);
        st.sel = { kind: "pt", id: p.id }; st.err = null; st.active = p.id;
        filterTarget();
        announce();
        nx.redraw(c);
      }
      function chooseQuad(q) {
        if (st.busy) return;
        if (st.sel && st.sel.kind === "quad" && st.sel.q === q) return clear(true);
        st.sel = { kind: "quad", q }; st.err = null;
        filterTarget();
        announce();
        nx.redraw(c);
      }
      function clear(redraw) {
        const had = !!st.sel;
        st.sel = null; st.err = null;
        if (st.applied.length) filterTarget();
        if (had) announce();
        if (redraw) nx.redraw(c);
      }
      function announce() {
        const ev = P.prop(s, "clickEvent");
        if (!ev) return;
        const sel = st.sel;
        if (!sel) return nx.publish(ev, { component: "quadrant", selection: null });
        const chosen = pts.filter(p => sel.kind === "quad" ? p.q === sel.q : p.id === sel.id);
        const one = sel.kind === "pt" ? chosen[0] : null;
        nx.publish(ev, {
          component: "quadrant", selection: sel.kind === "quad" ? "quadrant" : "bubble", quadrant: sel.kind === "quad" ? qName(sel.q) : (one && one.q ? qName(one.q) : null),
          label: one ? one.label : null, value: one ? one.raw : null, x: one ? one.x : null, y: one ? one.y : null, size: one ? one.size : null,
          colour: one ? (one.cat != null ? one.cat : one.colour) : null, count: chosen.reduce((a, p) => a + p.n, 0), values: chosen.map(p => p.raw)
        });
      }
      // The conditions for the current selection on the model to filter: [{ field, name, op, value, quote }].
      function wanted() {
        const sel = st.sel; if (!sel) return [];
        if (gF) {
          const tf = P.prop(s, "targetGroupField") || gF;
          if (sel.kind === "pt") { const p = byId.get(sel.id); return p ? [{ field: tf, name: "nxkit_quadrant_" + tf, op: "=", value: p.raw == null ? "" : String(p.raw), quote: true }] : []; }
          const vals = pts.filter(p => p.q === sel.q).map(p => p.raw == null ? "" : String(p.raw));
          return [{ field: tf, name: "nxkit_quadrant_" + tf + "_in", op: "in", value: vals.length ? vals : ["\u0000"], quote: true }];
        }
        if (sel.kind === "pt") {
          const p = byId.get(sel.id), mf = P.prop(s, "matchField") || lF; if (!p || !mf) return [];
          const v = p.rows[0][mf];
          const tf = P.prop(s, "targetMatchField") || mf;
          return [{ field: tf, name: "nxkit_quadrant_" + tf, op: "=", value: v == null ? "" : String(v), quote: typeof v !== "number" }];
        }
        // A quadrant of rows: the X and Y ranges either side of the dividers.
        const right = sel.q[1] === "r", top = sel.q[0] === "t";
        const xHigh = right !== xRev, yHigh = top !== yRev;
        const tx = P.prop(s, "targetXField") || xF, ty = P.prop(s, "targetYField") || yF;
        return [{ field: tx, name: "nxkit_quadrant_" + tx + (xHigh ? "_gte" : "_lt"), op: xHigh ? "gte" : "lt", value: String(dx.v), quote: false },
          { field: ty, name: "nxkit_quadrant_" + ty + (yHigh ? "_gte" : "_lt"), op: yHigh ? "gte" : "lt", value: String(dy.v), quote: false }];
      }
      // Put the selection on the model to filter, or take it off again.
      function filterTarget() {
        const t = nx.findModel(P.prop(s, "targetModel"));
        if (!t) return;
        const m = t.model, want = wanted(), touched = [];
        try {
          want.forEach(w => {
            const cond = conditionFor(m, w.field, w.name, w.op, w.quote);
            if (!cond) throw new Error("condition");
            m.setCondition(cond, w.value); m.activateCondition(cond); touched.push(cond);
          });
          st.applied.forEach(cond => { if (touched.indexOf(cond) < 0) { try { m.deactivateCondition(cond); } catch (e) { } } });
          st.applied = touched; st.appliedModel = m;
        } catch (e) { st.err = P.txt(s, "textError"); return; }
        st.busy = true;
        Promise.resolve(m.updateData()).then(() => {
          st.busy = false; nx.redraw(c);
          nx.publish("nxkit.filter.changed", { field: want[0] ? want[0].field : null, value: want[0] ? want[0].value : null });
        }, () => { st.busy = false; st.err = P.txt(s, "textError"); nx.redraw(c); });
      }
      // The bubbles as a CSV file.
      function download() {
        const head2 = [P.txt(s, "textCsvLabel"), xLabel, yLabel].concat(sized ? [sizeLabel] : []).concat(colF ? [colourLabel] : []).concat(colF && mode === "bands" ? [P.txt(s, "textCsvRating")] : [])
          .concat(quads ? [P.txt(s, "textCsvQuadrant")] : []).concat(gF ? [P.txt(s, "textCsvCount")] : []);
        const r6 = v => v == null ? "" : String(Math.round(v * 1e6) / 1e6);
        const lines = [head2.map(csvCell).join(",")];
        navOrder.forEach(p => {
          lines.push([csvCell(p.label), r6(p.x), r6(p.y)].concat(sized ? [r6(p.size)] : []).concat(colF ? [mode === "category" ? csvCell(p.cat) : r6(p.colour)] : [])
            .concat(colF && mode === "bands" ? [csvCell(p.pt.band)] : []).concat(quads ? [csvCell(p.q ? qName(p.q) : "")] : []).concat(gF ? [String(p.n)] : []).join(","));
        });
        try {
          const blob = new Blob(["﻿" + lines.join("\r\n")], { type: "text/csv;charset=utf-8" });
          const a = document.createElement("a"); a.href = URL.createObjectURL(blob);
          a.download = (String(P.prop(s, "exportName") || "matrix").replace(/[\\/:*?"<>|]+/g, "-") || "matrix") + ".csv";
          document.body.appendChild(a); a.click(); a.remove();
          setTimeout(() => { try { URL.revokeObjectURL(a.href); } catch (x) { } }, 4000);
        } catch (e) { st.err = P.txt(s, "textError"); nx.redraw(c); }
      }
    },

    cpi: {
      // Clear the selection (and any filter it set) from code: cpi.clear().
      clear(c) { const st = c._st; if (st.clearFn) st.clearFn(); else { st.sel = null; nx.redraw(c); } }
    }
  });
});

function conditionFor(model, field, name, op, quote) {
  let cond = null;
  try { cond = model.getConditionByName(name); } catch (e) { }
  if (!cond) {
    const def = { type: op === "in" ? "multiple" : "fieldvalue", field, operator: op, value: "", name, encloseValueInQuotes: quote, inactive: true };
    if (op === "in") def.values = [];
    model.addCondition(def);
    try { cond = model.getConditionByName(name); } catch (e) { }
    try { model.deactivateCondition(cond); } catch (e) { }
  }
  return cond;
}

skuidModule.exports = { build, aggregate, median, linearAxis, logAxis, scaleOf, placeLabels, rectHitsCircle, bandsOf, csvCell };
