// NX Kit: heat treemap (nxkit__treemap)
//
// Rectangles sized by one measure and coloured by another, grouped by up to two
// levels, computed in the browser from the loaded rows of any page model. Either
// every row is a tile (grouped by the group fields) or the deepest groups are the
// tiles and their rows are combined (sum, count or average of the size field).
// Tiles are laid out with the squarified treemap algorithm, so a tile's area
// follows its size and tiles stay close to square.
// Colour: rating bands (thresholds and colours), a sequential or diverging scale,
// or one colour per category value. A group's colour is the size-weighted average
// of its rows, or the worst one.
// Click a group header to zoom into it (a breadcrumb zooms back out, so does
// Escape); click a tile to select it, and either the row(s) are listed underneath
// or, if a model to filter is set, that model gets conditions on the group fields
// (nxkit_treemap_<field>) and is re-queried, as the chip filter and heat map do.
// Keyboard: Tab into the map, arrow keys move between tiles, Enter selects or
// zooms, Escape zooms out. It redraws whenever the model reloads or saves, and
// when its width changes. It reads the model's loaded rows, so the model's own
// conditions decide which rows count; models load up to their row limit (5,000 max).
// Every element carries a key (see nxcommon redraw note).

const styles = skuidRequire("treemap.styles.js");
const schema = skuidRequire("treemap.schema.js");
const nx = skuidRequire("nxcommon.js");
const P = nx.forSchema(schema);
// Numbered slot properties and the text property each one fills (see nxcommon withSlots).
const SLOT_RULES = [{"p":"cat","m":12,"k":["Value","Colour"],"o":[["categoryColours","map:Colour"]]}];

const SEP = "\u001f";
const ROLES = ["error", "orange", "warning", "success", "primary", "neutral"];
const STEPS = 10;
const DEFAULT_BANDS = [["Low", -Infinity, "success"], ["Medium", 5, "warning"], ["High", 10, "orange"], ["Critical", 16, "error"]];
// Colour order for categories without a chosen colour (the roles, then mixed colours).
const CAT_ORDER = ["primary", "success", "warning", "error", "orange", "neutral", "x6", "x7", "x8", "x9", "x10", "x11"];

// ---------- contrast (the styles file has the same helpers for the theme's colours) ----------
function lum(c) {
  let r, g, b, m;
  c = String(c || "").trim();
  if ((m = /^#([0-9a-f]{3})$/i.exec(c))) { r = parseInt(m[1][0] + m[1][0], 16); g = parseInt(m[1][1] + m[1][1], 16); b = parseInt(m[1][2] + m[1][2], 16); }
  else if ((m = /^#([0-9a-f]{6})/i.exec(c))) { r = parseInt(m[1].slice(0, 2), 16); g = parseInt(m[1].slice(2, 4), 16); b = parseInt(m[1].slice(4, 6), 16); }
  else if ((m = /^rgba?\(\s*(\d+)[ ,]+(\d+)[ ,]+(\d+)/i.exec(c))) { r = +m[1]; g = +m[2]; b = +m[3]; }
  else return null;
  const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}
function readable(bg) {
  const L = lum(bg); if (L == null) return "#FFFFFF";
  return 1.05 / (L + 0.05) >= (L + 0.05) / 0.06 ? "#FFFFFF" : "#1A1A1A";
}

// ---------- squarified layout (Bruls, Huizing and van Wijk), pure and testable ----------
// items: [{ v: value > 0, ... }] sorted by v, largest first. Returns [{ item, x, y, w, h }]
// that fill the rectangle, each with an area in proportion to its value.
function squarify(items, x, y, w, h) {
  const out = [];
  const total = items.reduce((a, i) => a + i.v, 0);
  if (!items.length || !(total > 0) || !(w > 0) || !(h > 0)) return out;
  const k = (w * h) / total;
  let rx = x, ry = y, rw = w, rh = h, row = [], rowSum = 0;
  // The worst aspect ratio in a row laid along a side of this length.
  const worst = (r, sum, side) => {
    let mx = -Infinity, mn = Infinity;
    r.forEach(e => { if (e.a > mx) mx = e.a; if (e.a < mn) mn = e.a; });
    const s2 = side * side, sm = sum * sum;
    return Math.max(s2 * mx / sm, sm / (s2 * mn));
  };
  const flush = () => {
    const side = Math.min(rw, rh), thick = side > 0 ? rowSum / side : 0;
    let off = 0;
    if (rw >= rh) { // a column down the left edge
      row.forEach(e => { const len = thick > 0 ? e.a / thick : 0; out.push({ item: e.it, x: rx, y: ry + off, w: thick, h: len }); off += len; });
      rx += thick; rw -= thick;
    } else { // a row along the top edge
      row.forEach(e => { const len = thick > 0 ? e.a / thick : 0; out.push({ item: e.it, x: rx + off, y: ry, w: len, h: thick }); off += len; });
      ry += thick; rh -= thick;
    }
    row = []; rowSum = 0;
  };
  items.forEach(it => {
    const e = { it, a: it.v * k }, side = Math.min(rw, rh);
    if (!row.length || side <= 0 || worst(row.concat([e]), rowSum + e.a, side) <= worst(row, rowSum, side)) { row.push(e); rowSum += e.a; }
    else { flush(); row.push(e); rowSum += e.a; }
  });
  if (row.length) flush();
  return out;
}

// ---------- the tree (pure, testable outside Apps) ----------
// cfg: { group, sub, label, mode ("rows" | "aggregate"), size, sizeAgg, colour, colMode, blank }
// Returns { root, excluded, byId, cats }. Every node: { id, kind ("group" | "leaf"), name, path, size, n, children, ... }.
function newNode(id, kind, name, path, level) {
  return { id, kind, name, path, level, size: 0, n: 0, sum: 0, children: [], map: new Map(), rows: [], cw: 0, cwv: 0, cn: 0, cmax: -Infinity, cdev: null, cats: null, raw: [] };
}
function build(data, cfg) {
  const root = newNode("", "group", "", [], 0);
  const byId = new Map(), cats = new Set();
  let excluded = 0;
  const mid = cfg.mid || 0;
  const text = (r, f) => { const v = r[f]; return v == null || v === "" ? null : String(v); };
  const levels = cfg.sub ? 2 : 1;
  const aggLeaf = cfg.mode === "aggregate";
  const addColour = (node, w, v, c) => {
    if (c != null) { node.cats = node.cats || new Map(); node.cats.set(c, (node.cats.get(c) || 0) + w); node.cn++; }
    else if (v != null) {
      node.cw += w; node.cwv += w * v; node.cn++;
      if (v > node.cmax) node.cmax = v;
      if (node.cdev === null || Math.abs(v - mid) > Math.abs(node.cdev - mid)) node.cdev = v;
    }
  };
  const child = (parent, kind, name, rawValue) => {
    const key = kind + SEP + name;
    let n = parent.map.get(key);
    if (!n) {
      n = newNode(parent.id + SEP + key, kind, name, parent.path.concat([name]), parent.level + 1);
      n.raw = parent.raw.concat([rawValue]);
      parent.map.set(key, n); parent.children.push(n); byId.set(n.id, n);
    }
    return n;
  };
  (data || []).forEach((r, idx) => {
    let w = 1;
    if (cfg.sizeAgg !== "count") { w = Number(r[cfg.size]); if (r[cfg.size] == null || r[cfg.size] === "" || !isFinite(w) || w <= 0) { excluded++; return; } }
    const chain = [];
    const gv = text(r, cfg.group); let node = child(root, "group", gv == null ? cfg.blank : gv, gv == null ? "" : gv); chain.push(node);
    if (cfg.sub) { const sv = text(r, cfg.sub); node = child(node, "group", sv == null ? cfg.blank : sv, sv == null ? "" : sv); chain.push(node); }
    let leaf = node;
    if (aggLeaf) { leaf.kind = "leaf"; leaf.n++; leaf.sum += w; leaf.rows.push(r); }
    else {
      const lv = cfg.label ? text(r, cfg.label) : null;
      // Key a tile by the record's id where there is one, so a requery that reorders rows keeps
      // each tile with its own record (the row index alone would hand tile 5 another record's label).
      const rid = r._id != null ? r._id : r.Id != null ? r.Id : r.id != null ? r.id : null;
      leaf = newNode(node.id + SEP + "row" + (rid != null ? "#" + String(rid) : idx), "leaf", lv == null ? cfg.untitled : lv, node.path.concat([lv == null ? cfg.untitled : lv]), levels + 1);
      leaf.raw = node.raw.concat([lv == null ? "" : lv]); leaf.size = w; leaf.n = 1; leaf.rows = [r];
      node.children.push(leaf); byId.set(leaf.id, leaf); chain.push(leaf);
    }
    let v = null, c = null;
    if (cfg.colour) {
      if (cfg.colMode === "category") { c = text(r, cfg.colour); if (c != null) cats.add(c); }
      else if (r[cfg.colour] != null && r[cfg.colour] !== "") { const x = Number(r[cfg.colour]); if (isFinite(x)) v = x; }
    }
    chain.forEach(n => { addColour(n, w, v, c); });
  });
  // Sizes: a combined tile from its rows, a group from its children.
  const total = n => {
    if (n.kind === "leaf" && aggLeaf) n.size = cfg.sizeAgg === "count" ? n.n : cfg.sizeAgg === "average" ? n.sum / n.n : n.sum;
    else if (n.kind === "group") { n.size = 0; n.n = 0; n.children.forEach(k => { total(k); n.size += k.size; n.n += k.n; }); n.children.sort((a, b) => b.size - a.size || (a.name < b.name ? -1 : 1)); }
    return n.size;
  };
  total(root);
  // Rows in each group (children's rows), for lists and exports.
  return { root, excluded, byId, cats };
}
// A node's colour value: { v } for numbers, { cat } for categories, or null.
function colourOf(n, mode, agg) {
  if (mode === "category") {
    if (!n.cats || !n.cats.size) return null;
    let best = null, bw = -1; n.cats.forEach((w, k) => { if (w > bw || (w === bw && k < best)) { best = k; bw = w; } });
    return { cat: best };
  }
  if (!n.cn) return null;
  let v = null;
  if (agg === "worst") v = mode === "diverging" ? n.cdev : n.cmax;
  else v = n.cw > 0 ? n.cwv / n.cw : null;
  return v == null || !isFinite(v) ? null : { v };
}
function leavesOf(n, out) { out = out || []; if (n.kind === "leaf") out.push(n); else n.children.forEach(k => leavesOf(k, out)); return out; }
function rowsOf(n, out) { out = out || []; if (n.kind === "leaf") n.rows.forEach(r => out.push(r)); else n.children.forEach(k => rowsOf(k, out)); return out; }

// ---------- layout ----------
// Fills `out` with the items to draw, positioned in the rectangle:
// { id, node, kind: "leaf" | "group" | "tiny", x, y, w, h, hh (header height) }.
function layout(nodes, rect, depth, g, out) {
  const items = nodes.filter(n => n.size > 0).map(n => ({ v: n.size, node: n }));
  squarify(items, rect.x, rect.y, rect.w, rect.h).forEach(r => {
    const n = r.item.node;
    if (n.kind === "leaf") { out.push({ id: n.id, node: n, kind: "leaf", x: r.x, y: r.y, w: r.w, h: r.h }); return; }
    const hh = depth === 0 ? g.hh1 : g.hh2;
    const fx = r.x + g.gap, fy = r.y + g.gap, fw = r.w - 2 * g.gap, fh = r.h - 2 * g.gap;
    const iw = fw - 2 * g.pad, ih = fh - hh - g.pad;
    if (fw < g.minW || iw < g.minInner || ih < g.minInner) { out.push({ id: n.id, node: n, kind: "tiny", x: r.x, y: r.y, w: r.w, h: r.h }); return; }
    out.push({ id: n.id, node: n, kind: "group", x: fx, y: fy, w: fw, h: fh, hh });
    layout(n.children, { x: fx + g.pad, y: fy + hh, w: iw, h: ih }, depth + 1, g, out);
  });
  return out;
}

// ---------- colour scales ----------
function bandsOf(s) {
  const labels = P.list(s, "bandLabels");
  let rows = [];
  if (labels.length) { // the text form
    const th = P.list(s, "bandThresholds").map(Number), cl = P.list(s, "bandColours");
    rows = labels.map((label, i) => [label, i === 0 ? -Infinity : th[i - 1], cl[i] || (DEFAULT_BANDS[i] ? DEFAULT_BANDS[i][2] : "neutral")]);
  } else {
    for (let n = 1; n <= 6; n++) {
      const label = String(P.prop(s, "band" + n + "Label") || "").trim(); if (!label) break;
      const from = n === 1 ? -Infinity : Number(P.prop(s, "band" + n + "From"));
      rows.push([label, from, P.prop(s, "band" + n + "Colour") || (DEFAULT_BANDS[n - 1] ? DEFAULT_BANDS[n - 1][2] : "neutral")]);
    }
  }
  rows = rows.filter((r, i) => i === 0 || isFinite(r[1]));
  if (!rows.length) rows = DEFAULT_BANDS.slice();
  rows = rows.map((r, i) => ({ label: r[0], from: i === 0 ? -Infinity : r[1], colour: r[2] }));
  rows.sort((a, b) => a.from - b.from);
  return rows;
}
function bandIndex(bands, v) { let k = 0; bands.forEach((b, i) => { if (v >= b.from) k = i; }); return k; }
// A colour role (or #hex) as a class and/or inline style.
function roleAttr(role) {
  if (/^(#|rgb)/i.test(role)) return { cls: "", style: { background: role, color: readable(role) } };
  return { cls: "nx-tm-c-" + (ROLES.indexOf(role) >= 0 ? role : "neutral") };
}
function roleOf(r) { return ROLES.indexOf(r) >= 0 ? r : "primary"; }
function catMap(s) {
  const m = {};
  P.list(s, "categoryColours").forEach(p => { const i = p.indexOf("="); if (i > 0) m[p.slice(0, i).trim()] = p.slice(i + 1).trim(); });
  return m;
}

let uid = 0; // makes tooltip ids unique when a page has several treemaps
["nxkit__treemap", "treemap"].forEach(CID => {
  skuid.componentType.register(CID, {
    ...styles,
    schema,

    init(c) {
      // zoom: the group names from the top down. active: the tile that can be tabbed to. tip: { id, x, y }.
      // sel: the selected tile's id. snap: the rows seen while nothing was selected, so the map survives
      // filtering the model it reads. applied: the conditions currently on the filtered model.
      c._uid = ++uid;
      c._st = { w: 0, zoom: [], active: null, tip: null, ring: null, sel: null, busy: false, err: null, snap: null, applied: [], el: null, pend: null };
      c._sub = nx.subscribe("models.loaded", () => nx.redraw(c));
    },
    destroy(c) { nx.clearApplied(c._st); nx.unsubscribe(c._sub); try { if (c._st.ro) c._st.ro.disconnect(); } catch (e) { } },

    render(c, s, cpi, h) {
      s = nx.withSlots(s, SLOT_RULES);
      const st = c._st;
      const wrap = kids => h("div", { key: "nx-tm-root", class: "nx-tm" }, kids);
      const msg = (key, cls) => wrap([h("div", { key: "err", class: cls || "nx-tm-err" }, [P.txt(s, key)])]);

      const f = nx.findModel(s.model);
      if (!s.model || !f) return msg("textNoModel");
      const gF = P.prop(s, "groupField"), sF = P.prop(s, "subgroupField") || "", lF = P.prop(s, "labelField") || "";
      const sizeAgg = ["sum", "count", "average"].indexOf(P.prop(s, "sizeAggregate")) >= 0 ? P.prop(s, "sizeAggregate") : "sum";
      const sizeF = P.prop(s, "sizeField");
      if (!gF) return msg("textNeedGroup");
      if (!sizeF && sizeAgg !== "count") return msg("textNeedSize");

      const mode = ["bands", "sequential", "diverging", "category"].indexOf(P.prop(s, "colourMode")) >= 0 ? P.prop(s, "colourMode") : "bands";
      const colF = P.prop(s, "colourField") || (mode === "category" ? gF : "");
      const agg = P.prop(s, "colourAggregate") === "worst" ? "worst" : "weighted";
      const leafMode = P.prop(s, "leafMode") === "aggregate" ? "aggregate" : "rows";
      const compact = P.bool(s, "compact");
      const mid = P.num(s, "midpoint");
      const target = nx.findModel(P.prop(s, "targetModel"));
      const sameModel = !!target && target.model === f.model;

      // Rows: while another model is filtered (and it is the one the map reads), keep the
      // unfiltered rows so the map does not shrink to the selected tile.
      let data = nx.rows(f);
      if (!st.sel && !st.busy) st.snap = data.length ? data.slice() : null;
      else if (sameModel && st.snap) data = st.snap;

      const loading = f.model.isLoading === true || (typeof f.model.isLoading === "function" && f.model.isLoading());
      const title = P.prop(s, "title");
      const headTitle = title ? h("span", { key: "title", class: "nx-tm-title" }, [title]) : null;
      if (!data.length) return wrap([headTitle, h("div", { key: "empty", class: "nx-tm-empty" }, [P.txt(s, loading ? "textLoading" : "textEmpty")])]);

      const blank = P.txt(s, "textBlank");
      const tree = build(data, { group: gF, sub: sF, label: lF, mode: leafMode, size: sizeF, sizeAgg, colour: colF, colMode: mode, blank, untitled: P.txt(s, "textUntitled"), mid });
      if (!tree.root.size) return wrap([headTitle, h("div", { key: "empty", class: "nx-tm-empty" }, [P.txt(s, "textNothing")]),
        tree.excluded ? h("div", { key: "excluded", class: "nx-tm-note" }, [P.txt(s, "textExcluded", { count: tree.excluded })]) : null]);

      // ---- zoom: follow the path, dropping what no longer exists ----
      let view = tree.root; const zpath = [];
      for (let k = 0; k < st.zoom.length; k++) {
        const nx2 = view.children.find(x => x.kind === "group" && x.name === st.zoom[k]);
        if (!nx2) break;
        view = nx2; zpath.push(nx2);
      }
      if (zpath.length !== st.zoom.length) st.zoom = zpath.map(x => x.name);

      // ---- number formats ----
      const fmt = (v, dec) => { try { return new Intl.NumberFormat(undefined, { minimumFractionDigits: 0, maximumFractionDigits: dec }).format(v); } catch (e) { return String(v); } };
      const sizeDec = Math.max(0, Math.min(6, Math.round(P.num(s, "sizeDecimals")))), colDec = Math.max(0, Math.min(6, Math.round(P.num(s, "colourDecimals"))));
      const fmtSize = v => P.prop(s, "sizePrefix") + fmt(v, sizeDec) + P.prop(s, "sizeSuffix");
      const fmtCol = v => P.prop(s, "colourPrefix") + fmt(v, colDec) + P.prop(s, "colourSuffix");
      const noun = k => P.txt(s, k === 1 ? "textSingular" : "textPlural");
      const sizeLabel = P.prop(s, "sizeLabel"), colourLabel = P.prop(s, "colourLabel");

      // ---- the colour scale ----
      const bands = bandsOf(s);
      const explicit = catMap(s);
      const catList = [...tree.cats].sort((a, b) => a < b ? -1 : a > b ? 1 : 0);
      const usedRoles = Object.keys(explicit).map(k => explicit[k]);
      const free = CAT_ORDER.filter(k => usedRoles.indexOf(k) < 0); const pal = free.length ? free : CAT_ORDER;
      const catAttr = name => {
        if (explicit[name] != null && explicit[name] !== "") return roleAttr(explicit[name]);
        const i = catList.indexOf(name), k = pal[(i < 0 ? 0 : i) % pal.length];
        return { cls: "nx-tm-" + (/^x/.test(k) ? k : "c-" + k) };
      };
      const leavesAll = leavesOf(tree.root);
      let lo = Infinity, hi = -Infinity;
      if (mode === "sequential" || mode === "diverging") {
        leavesAll.forEach(l => { const cv = colourOf(l, mode, agg); if (cv && cv.v != null) { if (cv.v < lo) lo = cv.v; if (cv.v > hi) hi = cv.v; } });
        const cmin = P.prop(s, "colourMin"), cmax = P.prop(s, "colourMax");
        if (cmin !== "" && cmin != null && isFinite(Number(cmin))) lo = Number(cmin);
        if (cmax !== "" && cmax != null && isFinite(Number(cmax))) hi = Number(cmax);
        if (!isFinite(lo)) { lo = 0; hi = 1; }
      }
      const ext = mode === "diverging" ? (Math.max(Math.abs(lo - mid), Math.abs(hi - mid)) || 1) : 0;
      // Diverging with every value on one side of the midpoint (and no range set): the scale runs over the data's
      // own range in that side's colour, so the tiles differ and the strongest one reads clearly.
      const userRange = (P.prop(s, "colourMin") !== "" && P.prop(s, "colourMin") != null) || (P.prop(s, "colourMax") !== "" && P.prop(s, "colourMax") != null);
      const oneSided = mode === "diverging" && !userRange && lo < hi && (lo >= mid || hi <= mid);
      const seqRole = roleOf(P.prop(s, "sequentialColour")), negRole = roleOf(P.prop(s, "negativeColour")), posRole = roleOf(P.prop(s, "positiveColour"));
      // paint(node) -> { cls, style, text (colour value shown), band, none }
      const paint = n => {
        if (!colF) return Object.assign({ text: "", band: "" }, roleAttr("primary"));
        const cv = colourOf(n, mode, agg);
        if (!cv) return { cls: "nx-tm-none", text: P.txt(s, "textNoColour"), band: "", none: true };
        if (mode === "category") return Object.assign({ text: cv.cat, band: "" }, catAttr(cv.cat));
        if (mode === "sequential") {
          const t = hi > lo ? Math.max(0, Math.min(1, (cv.v - lo) / (hi - lo))) : 0.5, k = Math.round(t * STEPS);
          return { cls: k === 0 ? "nx-tm-r0" : "nx-tm-r-" + seqRole + "-" + k, text: fmtCol(cv.v), band: "" };
        }
        if (mode === "diverging" && oneSided) {
          const t = Math.max(0, Math.min(1, (cv.v - lo) / (hi - lo))), k = Math.round(t * STEPS), role = hi <= mid ? negRole : posRole;
          return { cls: k === 0 ? "nx-tm-r0" : "nx-tm-r-" + role + "-" + k, text: fmtCol(cv.v), band: "" };
        }
        if (mode === "diverging") {
          const d = Math.max(-1, Math.min(1, (cv.v - mid) / ext)), k = Math.round(Math.abs(d) * STEPS);
          return { cls: k === 0 ? "nx-tm-r0" : "nx-tm-r-" + (d < 0 ? negRole : posRole) + "-" + k, text: fmtCol(cv.v), band: "" };
        }
        const b = bands[bandIndex(bands, cv.v)];
        return Object.assign({ text: fmtCol(cv.v), band: b.label }, roleAttr(b.colour));
      };

      // ---- geometry ----
      const W = Math.max(120, Math.round(st.w || 640)), H = Math.max(120, Math.round(P.num(s, "height")) || 420);
      const g = compact ? { hh1: 18, hh2: 16, gap: 1.5, pad: 2, minW: 22, minInner: 5, lblW: 34, lblH: 15, valH: 28, valW: 44 }
        : { hh1: 24, hh2: 20, gap: 2, pad: 3, minW: 30, minInner: 6, lblW: 44, lblH: 20, valH: 38, valW: 56 };
      const items = layout(view.children, { x: 0, y: 0, w: W, h: H }, 0, g, []);
      const focusable = items.map(i => i.kind === "group" ? { id: i.id, kind: i.kind, x: i.x, y: i.y, w: i.w, h: i.hh } : i);
      if (!st.active || !focusable.some(i => i.id === st.active)) st.active = focusable.length ? focusable[0].id : null;
      const viewTotal = view.size;
      if (st.sel && !tree.byId.get(st.sel)) st.sel = null;
      const animClass = P.bool(s, "animate") ? " nx-tm-anim" : "";
      const px = v => (Math.round(v * 100) / 100) + "px";
      // Words are never broken mid-word: the label wraps at spaces only, and a word wider than the tile is cut with an ellipsis.
      const labelWords = name => {
        const out = [];
        String(name == null ? "" : name).split(/\s+/).filter(Boolean).forEach((w, i) => { if (i) out.push(" "); out.push(h("span", { key: "w" + i, class: "nx-tm-lw" }, [w])); }); // keyed: maquette throws on unkeyed same-type siblings when the count changes
        return out;
      };
      const pathText = n => n.path.join(" › ");
      const tipOf = id => (id && st.tip && st.tip.id === id) ? st.tip : null;

      // ---- the map ----
      const kids = [];
      items.forEach(it => {
        const n = it.node, pt = paint(n), tipOn = !!tipOf(it.id), tipId = "nx-tm-tip-" + c._uid;
        const sizeText = fmtSize(n.size), colourText = colF ? (pt.text + (pt.band ? " (" + pt.band + ")" : "")) : "";
        const aria = (key) => P.txt(s, key, { path: pathText(n), size: sizeLabel + " " + sizeText, colour: colF ? colourLabel + " " + colourText : "" }).replace(/(\.\s*)+\./g, ".").replace(/\.\s*$/, "").trim();
        const ev = {
          onmouseenter: e => showTip(it, e), onmouseleave: () => hideTip(it.id), onfocus: e => { st.active = it.id; st.ring = focusVisible(e) ? it.id : null; showTip(it, null); }, onblur: () => { if (st.ring === it.id) st.ring = null; hideTip(it.id); }
        };
        if (it.kind === "group") {
          kids.push(h("div", { key: "f" + it.id, class: "nx-tm-gf", "aria-hidden": "true", styles: { left: px(it.x), top: px(it.y), width: px(it.w), height: px(it.h) } }, []));
          const hdr = it.node.level === 1 ? "nx-tm-gh" : "nx-tm-gh nx-tm-gh2";
          const showTotal = P.bool(s, "showTotals") && it.w >= 120, showName = it.w >= 44;
          const dot = P.bool(s, "showGroupColour") && colF && !pt.none ? h("span", { key: "d", class: "nx-tm-gd " + pt.cls, styles: pt.style || {}, "aria-hidden": "true" }, []) : null;
          const btn = {
            key: "h" + it.id, type: "button", class: hdr + animClass + (st.ring === it.id ? " nx-tm-focus" : ""), "data-nxtm": it.id, tabindex: st.active === it.id ? "0" : "-1",
            "aria-label": aria("textGroupLabel"), onclick: e => zoomInto(n, e), styles: { left: px(it.x), top: px(it.y), width: px(it.w), height: px(it.hh) }
          };
          if (tipOn) btn["aria-describedby"] = tipId;
          kids.push(h("button", Object.assign(btn, ev), [dot, showName ? h("span", { key: "n", class: "nx-tm-gl" }, [n.name]) : null, showName && showTotal ? h("span", { key: "t", class: "nx-tm-gt" }, [sizeText]) : null]));
          return;
        }
        // a tile (or a group too small to open, drawn as one tile)
        // The label wraps to as many lines as the tile allows, then ellipsis; the value sits below it when it fits.
        const showLbl = it.w >= g.lblW && it.h >= g.lblH;
        const lineH = compact ? 13.5 : 16, valH = compact ? 12.5 : 15, padV = compact ? 4 : 8;
        const cpl = Math.max(1, Math.floor((it.w - (compact ? 8 : 12)) / (compact ? 5.6 : 6.6)));
        const need = Math.max(1, Math.ceil(n.name.length / cpl)), maxLines = Math.max(1, Math.floor((it.h - padV) / lineH));
        const showVal = showLbl && it.w >= g.valW && it.h - padV - Math.min(need, maxLines) * lineH >= valH && maxLines >= need + 1 - (need > maxLines ? 1 : 0) && it.h - padV - need * lineH >= valH;
        const lines = showVal ? need : Math.max(1, maxLines);
        const selected = st.sel === it.id;
        const cls = "nx-tm-leaf " + (pt.cls || "") + animClass + (compact ? " nx-tm-lsm" : "") + (selected ? " nx-tm-sel" : (st.ring === it.id ? " nx-tm-focus" : "")) + (st.sel && !selected ? " nx-tm-dim" : "");
        const btn = {
          key: "l" + it.id, type: "button", class: cls, "data-nxtm": it.id, tabindex: st.active === it.id ? "0" : "-1",
          "aria-label": aria(it.kind === "tiny" ? "textGroupLabel" : "textTileLabel"),
          styles: Object.assign({ left: px(it.x), top: px(it.y), width: px(it.w), height: px(it.h) }, pt.style || {})
        };
        if (it.kind !== "tiny") btn["aria-pressed"] = selected ? "true" : "false";
        if (tipOn) btn["aria-describedby"] = tipId;
        btn.onclick = it.kind === "tiny" ? (e => zoomInto(n, e)) : (() => choose(it));
        kids.push(h("button", Object.assign(btn, ev), showLbl ? [h("span", { key: "n", class: "nx-tm-ll", styles: { webkitLineClamp: String(lines) } }, [h("span", { key: "t", class: "nx-tm-lt" }, labelWords(n.name))]), showVal ? h("span", { key: "v", class: "nx-tm-lv" }, [sizeText]) : null] : []));
      });

      // ---- tooltip ----
      if (st.tip) {
        const it = items.find(x => x.id === st.tip.id);
        if (it) {
          const n = it.node, pt = paint(n);
          const lines = [h("div", { key: "t1", class: "nx-tm-tip1" }, [pathText(n)]),
            h("div", { key: "t2" }, [P.txt(s, "textTipSize", { label: sizeLabel, value: fmtSize(n.size), share: fmt(viewTotal ? 100 * n.size / viewTotal : 0, 1) + "%" })])];
          if (colF) lines.push(h("div", { key: "t3" }, [P.txt(s, "textTipColour", { label: colourLabel, value: pt.text, band: pt.band ? " (" + pt.band + ")" : "" })]));
          if (n.n > 1) lines.push(h("div", { key: "t4" }, [P.txt(s, "textTipCount", { count: n.n, noun: noun(n.n) })]));
          const tw = 250, left = st.tip.x + 14 + tw > W ? Math.max(4, st.tip.x - 14 - tw) : st.tip.x + 14;
          const below = st.tip.y + 22 + 90 < H, pos = below ? { top: px(st.tip.y + 18) } : { bottom: px(Math.max(4, H - st.tip.y + 10)) };
          kids.push(h("div", { key: "tip", id: "nx-tm-tip-" + c._uid, role: "tooltip", class: "nx-tm-tip", styles: Object.assign({ left: px(left) }, pos) }, lines));
        }
      }

      const mapEl = h("div", {
        key: "map", class: "nx-tm-map", role: "group", "aria-label": title || P.txt(s, "textMap"), styles: { height: H + "px" },
        onkeydown: keydown, afterCreate: track, afterUpdate: track
      }, kids);

      // ---- header: heading, zoom path, download ----
      const head = [];
      if (headTitle) head.push(headTitle);
      if (zpath.length) {
        const crumbs = [h("button", { key: "c0", type: "button", class: "nx-tm-crumb", onclick: () => zoomTo(0) }, [P.txt(s, "textAll")])];
        zpath.forEach((z, k) => {
          crumbs.push(h("span", { key: "s" + k, class: "nx-tm-sep", "aria-hidden": "true" }, ["›"]));
          crumbs.push(k === zpath.length - 1
            ? h("span", { key: "c" + (k + 1), class: "nx-tm-crumbon", "aria-current": "location" }, [z.name + " · " + fmtSize(z.size)])
            : h("button", { key: "c" + (k + 1), type: "button", class: "nx-tm-crumb", onclick: () => zoomTo(k + 1) }, [z.name]));
        });
        head.push(h("nav", { key: "crumbs", class: "nx-tm-crumbs", "aria-label": P.txt(s, "textBreadcrumb") }, crumbs));
      }
      if (P.bool(s, "showExport")) head.push(h("button", { key: "export", type: "button", class: "nx-tm-btn", onclick: download }, [P.txt(s, "textExport")]));
      const out = [head.length ? h("div", { key: "head", class: "nx-tm-head" }, head) : null, mapEl];

      // ---- legend and notes ----
      if (P.bool(s, "showLegend") && colF) {
        const lg = [h("span", { key: "cap", class: "nx-tm-lgcap" }, [colourLabel])];
        const sw = (key, cls, style, label) => h("span", { key, class: "nx-tm-lg" }, [h("span", { key: "sw", class: "nx-tm-sw " + cls, styles: style || {}, "aria-hidden": "true" }, []), h("span", { key: "t" }, [label])]);
        if (mode === "bands") {
          bands.forEach((b, i) => {
            const a = roleAttr(b.colour), next = bands[i + 1];
            const range = i === 0 ? (next ? P.txt(s, "textRangeUnder", { to: fmt(next.from, colDec) }) : "")
              : next ? P.txt(s, "textRangeBetween", { from: fmt(b.from, colDec), to: fmt(next.from, colDec) }) : P.txt(s, "textRangeOver", { from: fmt(b.from, colDec) });
            lg.push(sw("b" + i, a.cls, a.style, b.label + (range ? " " + range : "")));
          });
        } else if (mode === "sequential" || mode === "diverging") {
          const seg = [];
          if (mode === "sequential" || oneSided) { const role = mode === "sequential" ? seqRole : (hi <= mid ? negRole : posRole); for (let k = 0; k <= STEPS; k++) seg.push(k === 0 ? "nx-tm-r0" : "nx-tm-r-" + role + "-" + k); }
          else { for (let k = STEPS; k >= 1; k--) seg.push("nx-tm-r-" + negRole + "-" + k); seg.push("nx-tm-r0"); for (let k = 1; k <= STEPS; k++) seg.push("nx-tm-r-" + posRole + "-" + k); }
          const wide = mode === "diverging" && !oneSided, lowV = wide ? mid - ext : lo, highV = wide ? mid + ext : hi;
          lg.push(h("span", { key: "lo", class: "nx-tm-lg" }, [fmtCol(lowV)]));
          lg.push(h("span", { key: "ramp", class: "nx-tm-ramp", "aria-hidden": "true" }, seg.map((cl, k) => h("span", { key: "r" + k, class: "nx-tm-rs " + cl }, []))));
          if (wide) lg.push(h("span", { key: "mid", class: "nx-tm-lg" }, [fmtCol(mid)]));
          lg.push(h("span", { key: "hi", class: "nx-tm-lg" }, [fmtCol(highV)]));
        } else {
          const tot = new Map();
          leavesAll.forEach(l => { if (l.cats) l.cats.forEach((w, k) => tot.set(k, (tot.get(k) || 0) + w)); });
          const names = [...tot.keys()].sort((a, b) => tot.get(b) - tot.get(a) || (a < b ? -1 : 1));
          names.slice(0, 12).forEach((nm, i) => { const a = catAttr(nm); lg.push(sw("k" + i, a.cls, a.style, nm)); });
          if (names.length > 12) lg.push(sw("more", "nx-tm-none", null, P.txt(s, "textOther")));
        }
        if (leavesAll.some(l => !colourOf(l, mode, agg))) lg.push(sw("none", "nx-tm-none", null, P.txt(s, "textNoColour")));
        out.push(h("div", { key: "legend", class: "nx-tm-legend" }, lg));
      }
      if (tree.excluded) out.push(h("div", { key: "excluded", class: "nx-tm-note" }, [P.txt(s, "textExcluded", { count: tree.excluded, noun: noun(tree.excluded) })]));
      if (st.err) out.push(h("div", { key: "ferr", class: "nx-tm-err" }, [st.err]));

      // ---- the selected tile ----
      if (st.sel) {
        const n = tree.byId.get(st.sel), rows = rowsOf(n), pt = paint(n);
        const vars = { path: pathText(n), size: fmtSize(n.size), count: rows.length, noun: noun(rows.length) };
        out.push(h("div", { key: "bar", class: "nx-tm-bar" }, [
          h("span", { key: "t" }, [P.txt(s, target ? "textFiltered" : "textSelected", vars)]),
          h("button", { key: "clear", type: "button", class: "nx-tm-clear", onclick: () => clear(true) }, [P.txt(s, "textClear")])
        ]));
        if (!target) {
          const tf = P.prop(s, "titleField") || lF, max = Math.max(1, Math.round(P.num(s, "listMax")) || 25);
          const items2 = rows.slice(0, max).map((r, k) => {
            const t = tf ? r[tf] : null, t2 = t == null || t === "" ? (leafMode === "rows" ? n.name : P.txt(s, "textUntitled")) : String(t);
            const rowPaint = colF && leafMode === "rows" ? pt : null;
            return h("li", { key: "r" + k, class: "nx-tm-item" }, [
              h("span", { key: "t", class: "nx-tm-itemtitle" }, [t2]),
              rowPaint ? h("span", { key: "s", class: "nx-tm-badge " + rowPaint.cls, styles: rowPaint.style || {} }, [rowPaint.text]) : null
            ]);
          });
          if (rows.length > max) items2.push(h("li", { key: "more", class: "nx-tm-more" }, [P.txt(s, "textMore", { n: rows.length - max })]));
          out.push(h("ul", { key: "list", class: "nx-tm-list" }, items2));
        }
      }
      return wrap(out);

      // ---------- interaction ----------
      function focusVisible(e) { try { return !!(e && e.target && e.target.matches(":focus-visible")); } catch (x) { return false; } }
      function mapPoint(e) {
        try { const r = st.el.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; } catch (x) { return null; }
      }
      function showTip(it, e) {
        const p = e ? mapPoint(e) : null;
        const pos = p || { x: it.x + Math.min(it.w, 40) / 2 + 8, y: it.y + (it.kind === "group" ? it.hh : it.h) - 8 };
        if (st.tip && st.tip.id === it.id && !p) return;
        st.tip = { id: it.id, x: pos.x, y: pos.y }; nx.redraw(c);
      }
      function hideTip(id) { if (!st.tip || st.tip.id !== id) return; st.tip = null; nx.redraw(c); }
      function track(el) {
        if (!el) return;
        st.el = el;
        const measure = () => { const w = el.clientWidth || el.getBoundingClientRect().width; if (w && Math.abs(w - st.w) > 1) { st.w = w; nx.redraw(c); } };
        if (!el._nxObs) {
          el._nxObs = true;
          try { st.ro = new ResizeObserver(measure); st.ro.observe(el); } catch (x) { window.addEventListener("resize", measure); }
        }
        measure();
        if (st.pend) { const id = st.pend; st.pend = null; setTimeout(() => focusId(id), 0); }
      }
      function focusId(id) {
        if (!st.el) return;
        const el = Array.from(st.el.querySelectorAll("[data-nxtm]")).find(x => x.getAttribute("data-nxtm") === id);
        if (el) { st.active = id; try { el.focus(); } catch (x) { } }
      }
      function zoomTo(depth) { st.zoom = st.zoom.slice(0, depth); st.tip = null; st.active = null; st.pend = null; nx.redraw(c); }
      function zoomInto(n, e) {
        if (n.kind !== "group") return;
        const keyboard = !!e && e.detail === 0;
        // The group names from the top down: n's path, which is already that.
        st.zoom = n.path.slice(); st.tip = null; st.active = null;
        const first = n.children.slice().sort((a, b) => b.size - a.size)[0];
        st.pend = keyboard && first ? first.id : null;
        if (keyboard) st.ring = first ? first.id : null;
        nx.redraw(c);
      }
      function zoomOut() {
        if (!st.zoom.length) return false;
        const leaving = view.id;
        st.zoom = st.zoom.slice(0, -1); st.tip = null; st.active = leaving; st.pend = leaving; st.ring = leaving;
        nx.redraw(c); return true;
      }
      function keydown(e) {
        const k = e.key;
        if (k === "Escape") {
          if (zoomOut()) e.preventDefault();
          else if (st.sel) { clear(true); e.preventDefault(); }
          return;
        }
        if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End"].indexOf(k) < 0) return;
        const cur = focusable.find(i => i.id === st.active);
        if (!cur) return;
        e.preventDefault();
        let best = null;
        if (k === "Home") best = focusable[0]; else if (k === "End") best = focusable[focusable.length - 1];
        else {
          const cx = cur.x + cur.w / 2, cy = cur.y + cur.h / 2; let bs = Infinity;
          focusable.forEach(o => {
            if (o.id === cur.id) return;
            const dx = o.x + o.w / 2 - cx, dy = o.y + o.h / 2 - cy;
            const along = k === "ArrowRight" ? dx : k === "ArrowLeft" ? -dx : k === "ArrowDown" ? dy : -dy;
            const across = k === "ArrowRight" || k === "ArrowLeft" ? Math.abs(dy) : Math.abs(dx);
            if (along <= 1) return;
            const score = along + 2 * across; if (score < bs) { bs = score; best = o; }
          });
        }
        if (best) { st.ring = best.id; focusId(best.id); nx.redraw(c); }
      }
      function choose(it) {
        if (st.busy) return;
        if (st.sel === it.id) return clear(true);
        st.sel = it.id; st.err = null;
        filterTarget(it.node);
        announce(it.node);
        nx.redraw(c);
      }
      function clear(redraw) {
        const had = !!st.sel;
        st.sel = null; st.err = null;
        if (st.applied.length) filterTarget(null);
        if (had) announce(null);
        if (redraw) nx.redraw(c);
      }
      function announce(n) {
        const ev = P.prop(s, "clickEvent");
        if (!ev) return;
        const pt = n ? paint(n) : null, cv = n && colF ? colourOf(n, mode, agg) : null;
        nx.publish(ev, n ? { component: "treemap", path: n.path.slice(), group: n.raw[0] == null ? null : n.raw[0], subgroup: sF ? n.raw[1] : null, label: leafMode === "rows" ? n.name : null, size: n.size, colour: cv ? (cv.v != null ? cv.v : cv.cat) : null, rating: pt && pt.band ? pt.band : null, count: n.n } : { component: "treemap", path: null });
      }
      // Put the selected tile's group values on the model to filter, or take them off.
      function filterTarget(n) {
        const t = nx.findModel(P.prop(s, "targetModel"));
        if (!t) return;
        const m = t.model, touched = [];
        const pairs = [];
        if (n) {
          pairs.push([P.prop(s, "targetGroupField") || gF, n.raw[0]]);
          if (sF) pairs.push([P.prop(s, "targetSubgroupField") || sF, n.raw[1]]);
          if (leafMode === "rows" && lF && P.bool(s, "filterLeaf")) pairs.push([P.prop(s, "targetLabelField") || lF, n.raw[sF ? 2 : 1]]);
        }
        try {
          pairs.forEach(p => {
            const cond = conditionFor(m, p[0], "nxkit_treemap_" + p[0]);
            if (!cond) throw new Error("condition");
            m.setCondition(cond, p[1] == null ? "" : String(p[1])); m.activateCondition(cond); touched.push(cond);
          });
          // Anything applied earlier and not used now is switched off.
          st.applied.forEach(cond => { if (touched.indexOf(cond) < 0) { try { m.deactivateCondition(cond); } catch (e) { } } });
          st.applied = touched; st.appliedModel = m;
        } catch (e) { st.err = P.txt(s, "textError"); return; }
        st.busy = true;
        Promise.resolve(m.updateData()).then(() => {
          st.busy = false; nx.redraw(c);
          nx.publish("nxkit.filter.changed", { field: pairs.length ? pairs[0][0] : (P.prop(s, "targetGroupField") || gF), value: n ? n.raw[0] : null });
        }, () => { st.busy = false; st.err = P.txt(s, "textError"); nx.redraw(c); });
      }
      // The tiles on show as a CSV file.
      function download() {
        const cell = v => { let t = v == null ? "" : String(v); if (typeof v === "string" && /^[=+\-@\t\r]/.test(t)) t = "'" + t; return /[",\n\r]/.test(t) ? '"' + t.replace(/"/g, '""') + '"' : t; };
        const head2 = [gF].concat(sF ? [sF] : []).concat(leafMode === "rows" && lF ? [lF] : []).concat([sizeLabel]).concat(colF ? [colourLabel] : []).concat(colF && mode === "bands" ? [P.txt(s, "textCsvRating")] : []);
        const lines = [head2.map(cell).join(",")];
        leavesOf(view).forEach(n => {
          const pt = paint(n), cv = colF ? colourOf(n, mode, agg) : null;
          lines.push(n.path.map(cell).concat([String(Math.round(n.size * 1e6) / 1e6)]).concat(colF ? [cell(cv ? (cv.v != null ? Math.round(cv.v * 1e6) / 1e6 : cv.cat) : "")] : []).concat(colF && mode === "bands" ? [cell(pt.band)] : []).join(","));
        });
        try {
          const blob = new Blob(["﻿" + lines.join("\r\n")], { type: "text/csv;charset=utf-8" });
          const a = document.createElement("a"); a.href = URL.createObjectURL(blob);
          a.download = (String(P.prop(s, "exportName") || "treemap").replace(/[\\/:*?"<>|]+/g, "-") || "treemap") + ".csv";
          document.body.appendChild(a); a.click(); a.remove();
          setTimeout(() => { try { URL.revokeObjectURL(a.href); } catch (x) { } }, 4000);
        } catch (e) { st.err = P.txt(s, "textError"); nx.redraw(c); }
      }
    },

    cpi: {
      // Zoom back to the top from code: cpi.reset().
      reset(c) { const st = c._st; st.zoom = []; st.tip = null; st.active = null; nx.redraw(c); }
    }
  });
});

function conditionFor(model, field, name) {
  let cond = null;
  try { cond = model.getConditionByName(name); } catch (e) { }
  if (!cond) {
    model.addCondition({ type: "fieldvalue", field, operator: "=", value: "", name, encloseValueInQuotes: true, inactive: true });
    try { cond = model.getConditionByName(name); } catch (e) { }
    try { model.deactivateCondition(cond); } catch (e) { }
  }
  return cond;
}

skuidModule.exports = { squarify, build, layout, colourOf, bandsOf, bandIndex };
