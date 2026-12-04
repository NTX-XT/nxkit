// NX Kit: risk heat map (nxkit__heatmap)
//
// A likelihood by impact matrix (5 by 5 unless set otherwise) that counts the
// rows of any page model in each cell, computed in the browser from the model's
// loaded rows. Cells are coloured by rating band (score = likelihood x impact:
// critical, high, medium, low). Likelihood runs up the side (highest at the top),
// impact across the bottom.
// Select a cell and either:
//   - the rows in it are listed underneath (title field and score), or
//   - if a model to filter is set, that model gets a condition on its likelihood
//     and impact fields and is re-queried, so a table bound to it shows just those
//     rows. This is the same approach as the chip filter: the component adds its
//     own conditions (nxkit_heatmap_<field>) and clears them on Clear.
// An optional second pair of fields adds a toggle between two views (for example
// inherent and residual). It redraws whenever the model reloads or saves. It
// reads the model's loaded rows, so the model's own conditions decide which
// rows count; models load up to their row limit (5,000 max).
// Styles (the style property):
//   count  cells coloured by band, each showing how many rows fall in it (the default);
//   score  the classic risk matrix: each cell shows its score, with a count badge;
//   plot   a smooth gradient with each row drawn as a numbered marker. With a second
//          pair of fields, a hollow marker at the first pair (for example inherent)
//          is joined by an arrow to a filled marker at the second pair (residual).
// Plot markers show their label only when 9px or larger; in a crowded cell they are plain dots (label in
// the tooltip and accessible name). movementMode auto (the default) draws flows when more than 30 rows moved.
// The appetite line can follow the group chip when the appetite model has one row per group.
// Other options: swap the axes, start level 1 top or bottom, a risk appetite line,
// percent or no values, proportional circles, group chips (client-side filter),
// PNG and CSV export (the PNG is drawn from an SVG built here, no libraries), and a
// compact mode for dashboard tiles.
// Every element carries a key (see nxcommon redraw note).

const styles = skuidRequire("heatmap.styles.js");
const schema = skuidRequire("heatmap.schema.js");
const nx = skuidRequire("nxcommon.js");
const P = nx.forSchema(schema);

// ---------- calculation (pure, testable outside Apps) ----------
// A level is a whole number from 1 to n; anything else is not scored (0).
function level(v, n) {
  if (v == null || v === "") return 0;
  const x = Number(v); if (!isFinite(x)) return 0;
  const r = Math.round(x);
  return r >= 1 && r <= n ? r : 0;
}
// cfg: { n, lField, iField, critical, high, medium }. Returns the rows in each cell
// (cells[l][i], both 1-based, so cells[4][5] is likelihood 4, impact 5).
function compute(data, cfg) {
  const cells = [];
  for (let l = 0; l <= cfg.n; l++) { cells.push([]); for (let i = 0; i <= cfg.n; i++) cells[l].push([]); }
  let unscored = 0;
  (data || []).forEach(r => {
    const l = level(r[cfg.lField], cfg.n), i = level(r[cfg.iField], cfg.n);
    if (!l || !i) { unscored++; return; }
    cells[l][i].push(r);
  });
  return { cells, unscored };
}
function bandOf(score, cfg) { return score >= cfg.critical ? "critical" : score >= cfg.high ? "high" : score >= cfg.medium ? "medium" : "low"; }


// ---------- plot helpers (pure) ----------
// Short marker label: the whole value when it is 3 characters or fewer, otherwise its
// trailing digits (last 3: "RISK-0012" shows "012"), otherwise the first 3 characters.
// No value: the row number.
function shortId(v, idx) {
  if (v == null || String(v).trim() === "") return String(idx + 1);
  const t = String(v).trim();
  if (t.length <= 3) return t;
  const m = /(\d+)$/.exec(t);
  return m ? m[1].slice(-3) : t.slice(0, 3);
}
// The markers to draw. pairs: [{l, i}, {l, i}] field names (the second may be missing).
// mode: "move" (hollow at the first pair, filled at the second, joined by an arrow when
// they differ), or 0 / 1 (one filled marker per row, from that pair). keep: optional row filter.
// Rows with nothing scored are counted in unscored. A row whose two positions are equal
// gets only the filled marker.
function markers(data, n, pairs, mode, keep) {
  const items = [], arrows = []; let unscored = 0;
  (data || []).forEach((r, k) => {
    if (keep && !keep(r)) return;
    const at = p => p && p.l && p.i ? { l: level(r[p.l], n), i: level(r[p.i], n) } : { l: 0, i: 0 };
    const a = at(pairs[0]), b = at(pairs[1]);
    const okA = !!(a.l && a.i), okB = !!(b.l && b.i);
    const mk = (pos, kind, pair) => ({ row: r, k, l: pos.l, i: pos.i, kind, pair, primary: true, move: null });
    if (mode === "move") {
      if (!okA && !okB) { unscored++; return; }
      if (okA && okB && (a.l !== b.l || a.i !== b.i)) {
        const from = mk(a, "hollow", 0), to = mk(b, "fill", 1);
        from.primary = false; from.move = to.move = { a, b };
        items.push(from, to); arrows.push({ from, to });
      } else if (okB) items.push(mk(b, "fill", 1));
      else items.push(mk(a, "hollow", 0));
    } else {
      const pos = mode === 1 ? b : a;
      if (!pos.l || !pos.i) { unscored++; return; }
      items.push(mk(pos, "fill", mode === 1 ? 1 : 0));
    }
  });
  return { items, arrows, unscored };
}
// A marker is only given a text label when its radius is at least this many px (a 3 character
// label is about 8px type at this radius). Smaller markers are plain dots; the label stays in the
// tooltip and the accessible name.
const LABEL_MIN_R = 9, DOT_MIN_R = 3;
// Place c markers of radius up to rMax inside a w by h cell: the largest radius at which they fit
// as a centred block of rows, so markers in one cell never overlap. Radii of LABEL_MIN_R and up
// (labelled markers) are tried first; when the markers do not fit at that size they become plain
// dots, as large as will fit down to DOT_MIN_R, using the whole cell. Past that they are spread
// tighter and overlap a little. Deterministic. Returns { r, pts }.
function pack(c, w, h, rMax, rMin) {
  const pad = 3, aw = Math.max(1, w - 2 * pad), ah = Math.max(1, h - 2 * pad);
  const lo = Math.min(rMin, DOT_MIN_R);
  let r = rMax, cols = 1, rows = 1, found = false;
  for (; r >= lo; r--) {
    const px = 2 * r + 2, cm = Math.max(1, Math.floor(aw / px)), rm = Math.max(1, Math.floor(ah / px));
    if (cm * rm >= c) {
      cols = Math.min(cm, Math.max(1, Math.ceil(Math.sqrt(c * aw / ah))));
      rows = Math.ceil(c / cols);
      while (rows > rm && cols < cm) { cols++; rows = Math.ceil(c / cols); }
      found = true; break;
    }
  }
  if (!found) { r = lo; cols = Math.max(1, Math.floor(aw / (2 * r + 2))); while (cols * cols < c && cols < c) cols++; rows = Math.ceil(c / cols); }
  const pitchX = Math.min(2 * r + 3, aw / cols), pitchY = Math.min(2 * r + 3, ah / rows);
  const pts = [];
  for (let k = 0; k < c; k++) {
    const row = Math.floor(k / cols), col = k % cols, inRow = Math.min(cols, c - row * cols);
    pts.push({ x: w / 2 + (col - (inRow - 1) / 2) * pitchX, y: h / 2 + (row - (rows - 1) / 2) * pitchY });
  }
  return { r, pts };
}
// Fixed slot layout for movement: one radius for the whole plot and a grid of slots in every cell, ordered
// from the centre out. A moved row's hollow and filled markers take the same slot in both cells when one
// is free in both, so arrows run parallel and short. Returns false when the busiest cell does not fit
// (the caller then packs each cell on its own). Sets sx, sy (relative to the cell) and r.
function slotLayout(items, w, h, rMax, rMin) {
  const cnt = {}; let m = 0;
  items.forEach(it => { const k = it.l + "," + it.i; cnt[k] = (cnt[k] || 0) + 1; if (cnt[k] > m) m = cnt[k]; });
  const pad = 3, aw = w - 2 * pad, ah = h - 2 * pad;
  let r = rMax, cm = 1, rm = 1, ok = false;
  for (; r >= rMin; r--) { const px = 2 * r + 2; cm = Math.max(1, Math.floor(aw / px)); rm = Math.max(1, Math.floor(ah / px)); if (cm * rm >= m) { ok = true; break; } }
  if (!ok) return false;
  const px = Math.min(2 * r + 3, aw / cm), py = Math.min(2 * r + 3, ah / rm), slots = [];
  for (let a = 0; a < rm; a++) for (let b = 0; b < cm; b++) slots.push({ x: w / 2 + (b - (cm - 1) / 2) * px, y: h / 2 + (a - (rm - 1) / 2) * py });
  const dist = q => Math.hypot(q.x - w / 2, q.y - h / 2);
  slots.sort((p, q) => (dist(p) - dist(q)) || (p.y - q.y) || (p.x - q.x));
  const used = {}, key = it => it.l + "," + it.i;
  const free = (it, s) => !(used[key(it)] && used[key(it)][s]);
  const place = (it, s) => { it.sx = slots[s].x; it.sy = slots[s].y; it.r = r; (used[key(it)] = used[key(it)] || {})[s] = true; };
  const firstFree = it => { for (let s = 0; s < slots.length; s++) if (free(it, s)) return s; return 0; };
  const byRow = {};
  items.forEach(it => { if (it.move) (byRow[it.k] = byRow[it.k] || []).push(it); });
  Object.keys(byRow).forEach(kk => {
    const pr = byRow[kk]; let s = -1;
    for (let q = 0; q < slots.length && s < 0; q++) if (pr.every(it => free(it, q))) s = q;
    if (s >= 0) pr.forEach(it => place(it, s)); else pr.forEach(it => place(it, firstFree(it)));
  });
  items.forEach(it => { if (it.sx == null) place(it, firstFree(it)); });
  return true;
}
// An arrow from (ax, ay) to (bx, by), starting so off from the first centre and stopping eo short of the
// second (so the head sits on the edge of its target); never shorter than a 3px stub.
function segGeo(ax, ay, so, bx, by, eo) {
  const dx = bx - ax, dy = by - ay, len = Math.sqrt(dx * dx + dy * dy) || 1, ux = dx / len, uy = dy / len;
  const x1 = ax + ux * so, y1 = ay + uy * so, le = Math.max(3, len - so - eo);
  return { x1, y1, x2: x1 + ux * le, y2: y1 + uy * le };
}
const esc = x => String(x == null ? "" : x).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
// Text a spreadsheet would run as a formula (=, +, -, @) gets a leading apostrophe, as in the heat table.
const csvCell = x => { let v = String(x == null ? "" : x); if (typeof x === "string" && /^[=+\-@\t\r]/.test(v)) v = "'" + v; return /[",\r\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
function download(name, blob) {
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name;
  document.body.appendChild(a); a.click();
  setTimeout(() => { try { URL.revokeObjectURL(a.href); a.remove(); } catch (e) { } }, 1500);
}

// ---------- filtering another model (as the chip filter does) ----------
function conditionFor(model, field, name, quote) {
  let cond = null;
  try { cond = model.getConditionByName(name); } catch (e) { }
  if (!cond) {
    model.addCondition({ type: "fieldvalue", field, operator: "=", value: "", name, encloseValueInQuotes: !!quote, inactive: true });
    try { cond = model.getConditionByName(name); } catch (e) { }
    try { model.deactivateCondition(cond); } catch (e) { }
  }
  return cond;
}

let uid = 0; // makes ids unique when a page has several heat maps
const ROLE_DEFAULT = { critical: "error", high: "orange", medium: "warning", low: "success" };
const FALLBACK = { error: ["#C62828", "#FFFFFF"], orange: ["#E8710A", "#1A1A1A"], warning: ["#E0A800", "#1A1A1A"], success: ["#2E7D32", "#FFFFFF"], primary: ["#1F4E79", "#FFFFFF"], neutral: ["#6B7280", "#FFFFFF"] };

["nxkit__heatmap", "heatmap"].forEach(CID => {
  skuid.componentType.register(CID, {
    ...styles,
    schema,

    init(c) {
      // view: 0 first pair of fields, 1 second pair. sel: { l, i, key, pair } or null (key: the
      // selected plot marker's label value). tip: id of the cell or marker with a tooltip.
      // snap: the rows seen while nothing was selected, so counts survive filtering the model
      // the matrix itself reads. applied: the conditions currently on the filtered model.
      // group: the chip chosen, or null for all.
      c._uid = ++uid;
      c._st = { view: 0, sel: null, tip: null, busy: false, err: null, snap: null, applied: [], group: null, menu: false };
      c._sub = nx.subscribe("models.loaded", () => nx.redraw(c));
    },
    destroy(c) { nx.clearApplied(c._st); nx.unsubscribe(c._sub); },

    render(c, s, cpi, h) {
      const st = c._st;
      const wrap = (kids, compact) => h("div", { key: "nx-hm-root", class: "nx-hm" }, kids);
      const msg = (key, cls) => wrap([h("div", { key: "err", class: cls || "nx-hm-err" }, [P.txt(s, key)])]);

      const f = nx.findModel(s.model);
      if (!s.model || !f) return msg("textNoModel");
      const hasSecond = !!(P.prop(s, "likelihood2Field") && P.prop(s, "impact2Field"));
      if (!hasSecond && st.view) st.view = 0;
      const pairF = [{ l: P.prop(s, "likelihoodField"), i: P.prop(s, "impactField") }, { l: P.prop(s, "likelihood2Field"), i: P.prop(s, "impact2Field") }];
      const fields = pairF[st.view];
      if (!fields.l || !fields.i) return msg("textNeedField");

      const rawStyle = P.prop(s, "style");
      const style = rawStyle === "score" || rawStyle === "plot" ? rawStyle : "count";
      const plot = style === "plot";
      const movement = plot && hasSecond && P.bool(s, "showMovement");
      const compact = P.bool(s, "compact");
      const swap = P.bool(s, "axisSwap"), top = P.prop(s, "originCorner") === "top-left";
      const valueMode = P.prop(s, "valueMode") === "percent" ? "percent" : P.prop(s, "valueMode") === "none" ? "none" : "count";
      const scaled = style === "count" && P.bool(s, "scaleByCount");

      const n = Math.max(2, Math.min(10, Math.round(P.num(s, "size")) || 5));
      const cfg = { n, lField: fields.l, iField: fields.i, critical: P.num(s, "criticalFrom"), high: P.num(s, "highFrom"), medium: P.num(s, "mediumFrom") };
      const cfgFor = pair => Object.assign({}, cfg, { lField: pairF[pair].l, iField: pairF[pair].i });
      const target = nx.findModel(P.prop(s, "targetModel"));
      const sameModel = !!target && target.model === f.model;
      if (st.sel && (st.sel.l > n || st.sel.i > n)) st.sel = null;
      const labelField = P.prop(s, "labelField"), titleField = P.prop(s, "titleField"), groupField = P.prop(s, "groupField");

      // Rows: while another model is filtered (and it is the one the matrix reads), keep the
      // unfiltered rows so the counts do not shrink to the selected cell or group.
      let data = nx.rows(f);
      const frozen = !!st.sel || st.group != null || st.busy;
      if (!frozen) st.snap = data.length ? data.slice() : null;
      else if (sameModel && st.snap) data = st.snap;

      const loading = f.model.isLoading === true || (typeof f.model.isLoading === "function" && f.model.isLoading());
      const head = [];
      const title = P.prop(s, "title");
      if (title) head.push(h("span", { key: "title", class: "nx-hm-title" }, [title]));
      const headr = [];
      if (hasSecond && !movement) {
        const views = [P.txt(s, "textView1"), P.txt(s, "textView2")];
        headr.push(h("div", { key: "seg", class: "nx-hm-seg", role: "group", "aria-label": P.txt(s, "textViewGroup") }, views.map((tx, k) => h("button", {
          key: "v" + k, type: "button", class: st.view === k ? "nx-hm-segon" : "nx-hm-segbtn", "aria-pressed": st.view === k ? "true" : "false",
          onclick: () => { if (st.view === k) return; clear(false); st.view = k; st.tip = null; nx.redraw(c); }
        }, [tx]))));
      }
      if (P.bool(s, "showExport") && data.length) {
        headr.push(h("div", { key: "exw", class: "nx-hm-menuwrap", onkeydown: e => { if (e.key === "Escape" && st.menu) { st.menu = false; nx.redraw(c); } } }, [
          h("button", { key: "exb", type: "button", class: "nx-hm-chip", "aria-haspopup": "menu", "aria-expanded": st.menu ? "true" : "false", onclick: () => { st.menu = !st.menu; nx.redraw(c); } }, [P.txt(s, "textExport")]),
          st.menu ? h("div", { key: "exm", class: "nx-hm-menu", role: "menu" }, [
            h("button", { key: "png", type: "button", role: "menuitem", class: "nx-hm-menuitem", onclick: e => doExport("png", e) }, [P.txt(s, "textExportPng")]),
            h("button", { key: "csv", type: "button", role: "menuitem", class: "nx-hm-menuitem", onclick: e => doExport("csv", e) }, [P.txt(s, "textExportCsv")])
          ]) : null
        ]));
      }
      if (headr.length) head.push(h("div", { key: "headr", class: "nx-hm-headr" }, headr));
      const header = head.length ? h("div", { key: "head", class: "nx-hm-head", styles: compact ? { marginBottom: "4px" } : {} }, head) : null;

      if (!data.length) return wrap([header, h("div", { key: "empty", class: "nx-hm-empty" }, [P.txt(s, loading ? "textLoading" : "textEmpty")])]);

      // ---- group chips: All plus each distinct value; the matrix reads just that group ----
      let chips = null;
      if (groupField) {
        const seen = {}, vals = [];
        data.forEach(r => { const v = r[groupField]; if (v != null && String(v).trim() !== "" && !seen[String(v)]) { seen[String(v)] = 1; vals.push(String(v)); } });
        vals.sort((a, b) => a.localeCompare(b));
        if (st.group != null && vals.indexOf(st.group) < 0) st.group = null;
        if (vals.length) chips = h("div", { key: "chips", class: "nx-hm-chips", role: "group", "aria-label": P.txt(s, "textGroupLabel") },
          [null].concat(vals).map((v, k) => h("button", {
            key: "g" + k, type: "button", class: (v === null ? st.group == null : st.group === v) ? "nx-hm-chipon" : "nx-hm-chip",
            "aria-pressed": (v === null ? st.group == null : st.group === v) ? "true" : "false", onclick: () => chooseGroup(v)
          }, [v === null ? P.txt(s, "textAll") : v])));
      }
      const inGroup = groupField && st.group != null ? (r => String(r[groupField]) === st.group) : null;
      const shown = inGroup ? data.filter(inGroup) : data;

      const lNames = P.list(s, "likelihoodLabels"), iNames = P.list(s, "impactLabels");
      const axisL = P.prop(s, "likelihoodTitle") || "", axisI = P.prop(s, "impactTitle") || "";
      const bandName = b => P.txt(s, "text" + b.charAt(0).toUpperCase() + b.slice(1));
      const bandAction = b => P.txt(s, "textAction" + b.charAt(0).toUpperCase() + b.slice(1));
      const bandColour = b => P.prop(s, b + "Colour") || ROLE_DEFAULT[b];
      const noun = k => P.txt(s, k === 1 ? "textSingular" : "textPlural");
      const vars = (l, i, count, rating) => ({ likelihood: axisL, impact: axisI, l, i, count, noun: noun(count), rating: rating || "", score: l * i });

      // ---- appetite: the highest score inside appetite (a number, or read from a model) ----
      // With appetiteGroupField (a field on the appetite model, for example category) the appetite model has
      // one row per group: the row matching the chosen chip is used. With All chosen the line is hidden
      // (appetiteAllMode hide, the default), or is the lowest (min) or highest (max) appetite of any group.
      // appetiteKind says which: "" (one value), "group", "min" or "max", for the legend. The fixed score is
      // the fallback when the model gives nothing.
      let appetite = null, appetiteKind = "";
      { const am = nx.findModel(P.prop(s, "appetiteModel")), af = P.prop(s, "appetiteField"), agf = P.prop(s, "appetiteGroupField");
        const num = v => v != null && String(v).trim() !== "" && isFinite(Number(v)) ? Number(v) : null;
        if (am && af) {
          const arows = nx.rows(am);
          if (agf) {
            const same = (a, b) => String(a == null ? "" : a).trim().toLowerCase() === String(b == null ? "" : b).trim().toLowerCase();
            if (st.group != null) {
              const hit = arows.find(r => same(r[agf], st.group) && num(r[af]) != null);
              if (hit) { appetite = num(hit[af]); appetiteKind = "group"; }
            } else {
              const mode = P.prop(s, "appetiteAllMode"), vals = arows.map(r => num(r[af])).filter(v => v != null);
              if ((mode === "min" || mode === "max") && vals.length) { appetite = mode === "min" ? Math.min.apply(null, vals) : Math.max.apply(null, vals); appetiteKind = mode; }
            }
          } else { const r0 = arows[0]; appetite = r0 ? num(r0[af]) : null; }
        }
        const fixed = P.prop(s, "appetiteScore");
        if (appetite == null && num(fixed) != null) { appetite = num(fixed); appetiteKind = ""; } }
      const appetiteLabel = () => P.txt(s, appetiteKind === "group" ? "textAppetiteGroup" : appetiteKind === "min" ? "textAppetiteMin" : appetiteKind === "max" ? "textAppetiteMax" : "textAppetite", { score: appetite, group: st.group == null ? "" : st.group });

      // ---- geometry. Axes: likelihood up the side unless swapped; level 1 at the bottom unless top-left. ----
      const yNames = compact ? [] : (swap ? iNames : lNames), xNames = compact ? [] : (swap ? lNames : iNames);
      const yTitle = swap ? axisI : axisL, xTitle = swap ? axisL : axisI;
      const cw = Math.max(32, Math.round(P.num(s, "cellSize")) || 60, xNames.length ? 76 : 0);
      const rh = plot ? cw : Math.round(cw * 0.8);
      const scoreFs = Math.max(11, Math.min(20, Math.round(Math.min(cw, rh) * 0.42))), dotBadge = compact && cw < 44;
      const G = plot ? 0 : (compact ? 2 : 3);
      const W = n * cw + (n - 1) * G, H = n * rh + (n - 1) * G;
      const yLevelOfRow = r => top ? r : n - r + 1;            // visual row (1 = top) -> level on the side axis
      const rowOfYLevel = y => top ? y : n - y + 1;
      const lOf = (x, y) => swap ? x : y, iOf = (x, y) => swap ? y : x; // (x level, y level) -> likelihood, impact
      const xOf = (l, i) => swap ? l : i, yOf = (l, i) => swap ? i : l;
      const x0 = col => (col - 1) * (cw + G), y0 = row => (row - 1) * (rh + G);

      // Segments of the appetite boundary along cell edges (cells above the score vs at or below it).
      const appSegs = () => {
        const segs = [];
        if (appetite == null) return segs;
        const inside = (col, row) => lOf(col, yLevelOfRow(row)) * iOf(col, yLevelOfRow(row)) <= appetite;
        const hg = G / 2;
        for (let row = 1; row <= n; row++) for (let col = 1; col <= n; col++) {
          if (col < n && inside(col, row) !== inside(col + 1, row)) { const x = x0(col) + cw + hg; segs.push([x, y0(row) - (row > 1 ? hg : 0), x, y0(row) + rh + (row < n ? hg : 0)]); }
          if (row < n && inside(col, row) !== inside(col, row + 1)) { const y = y0(row) + rh + hg; segs.push([x0(col) - (col > 1 ? hg : 0), y, x0(col) + cw + (col < n ? hg : 0), y]); }
        }
        return segs;
      };
      const segPath = segs => segs.map(q => "M" + q[0] + " " + q[1] + "L" + q[2] + " " + q[3]).join("");
      const appNodes = segs => segs.length ? [
        h("path", { key: "apph", d: segPath(segs), class: "nx-hm-apphalo" }, []),
        h("path", { key: "app", d: segPath(segs), class: "nx-hm-app" }, [])
      ] : [];

      // ---- the data for the style ----
      // movementMode: rows, flows, or (the default, unset) auto: rows, switching to flows when more rows
      // moved than movementAutoFlows (default 30), because that many arrows is a tangle.
      const modeProp = P.prop(s, "movementMode");
      let flowsMode = false;
      let calc = null, pl = null, aGeo = [], fl = null;
      if (plot) {
        pl = markers(data, n, pairF, movement ? "move" : st.view, inGroup);
        if (movement) flowsMode = modeProp === "flows" || (modeProp !== "rows" && pl.arrows.length > (P.num(s, "movementAutoFlows") || 30));
        pl.items.forEach(it => { const raw = labelField ? it.row[labelField] : null; it.label = shortId(raw, it.k); it.key = raw == null || String(raw).trim() === "" ? null : String(raw); it.id = it.kind + it.k; });
        const rMax = Math.max(7, Math.min(12, Math.round(Math.min(cw, rh) * 0.18)));
        const cellXY = (l, i) => ({ x: x0(xOf(l, i)), y: y0(rowOfYLevel(yOf(l, i))) });
        if (flowsMode) {
          // one hollow bubble per cell rows leave, one filled bubble per cell rows end in, one arrow per distinct pair of cells
          const info = {};
          pl.items.forEach(it => { const kk = it.l + "," + it.i, c0 = info[kk] || (info[kk] = { l: it.l, i: it.i, from: 0, to: 0 }); if (it.kind === "hollow") c0.from++; else c0.to++; });
          const rad = k => Math.min(Math.min(cw, rh) * 0.3, 8 + 2.2 * Math.sqrt(k)), bubbles = [], bAt = {};
          Object.keys(info).forEach(kk => {
            const c0 = info[kk], o = cellXY(c0.l, c0.i), both = c0.from && c0.to, dx = both ? cw * 0.2 : 0, dy = both ? rh * 0.2 : 0;
            [["hollow", c0.from, -1], ["fill", c0.to, 1]].forEach(q => {
              if (!q[1]) return;
              const bb = { kind: q[0], l: c0.l, i: c0.i, count: q[1], cx: o.x + cw / 2 + q[2] * dx, cy: o.y + rh / 2 + q[2] * dy, r: rad(q[1]), pair: q[0] === "hollow" ? 0 : 1, id: (q[0] === "hollow" ? "bh" : "bf") + kk, label: String(q[1]) };
              bubbles.push(bb); bAt[q[0] + kk] = bb;
            });
          });
          const fm = {};
          pl.arrows.forEach(ar => { const key = ar.from.l + "," + ar.from.i + ">" + ar.to.l + "," + ar.to.i; (fm[key] || (fm[key] = { key, from: { l: ar.from.l, i: ar.from.i }, to: { l: ar.to.l, i: ar.to.i }, rows: [] })).rows.push(ar.from.row); });
          const flows = Object.keys(fm).map(key => fm[key]);
          const maxF = Math.max(1, ...flows.map(f0 => f0.rows.length));
          flows.forEach(f0 => {
            f0.count = f0.rows.length; f0.id = "f" + f0.key;
            const a0 = bAt["hollow" + f0.from.l + "," + f0.from.i], b0 = bAt["fill" + f0.to.l + "," + f0.to.i];
            Object.assign(f0, segGeo(a0.cx, a0.cy, a0.r + 1.5, b0.cx, b0.cy, b0.r + 3), { w: 1.5 + 3.5 * f0.count / maxF });
            f0.mx = (f0.x1 + f0.x2) / 2; f0.my = (f0.y1 + f0.y2) / 2;
          });
          fl = { bubbles, flows };
        } else {
          const slotted = movement && (slotLayout(pl.items, cw, rh, rMax, LABEL_MIN_R) || slotLayout(pl.items, cw, rh, Math.min(rMax, LABEL_MIN_R - 1), 5));
          if (slotted) pl.items.forEach(it => { const o = cellXY(it.l, it.i); it.cx = o.x + it.sx; it.cy = o.y + it.sy; });
          else {
            const byCell = {};
            pl.items.forEach(it => { const kk = it.l + "," + it.i; (byCell[kk] = byCell[kk] || []).push(it); });
            Object.keys(byCell).forEach(kk => {
              const list = byCell[kk], o = cellXY(list[0].l, list[0].i), pk = pack(list.length, cw, rh, rMax, DOT_MIN_R);
              list.forEach((it, k) => { it.r = pk.r; it.cx = o.x + pk.pts[k].x; it.cy = o.y + pk.pts[k].y; });
            });
          }
          aGeo = pl.arrows.map(ar => Object.assign({ k: ar.from.k }, segGeo(ar.from.cx, ar.from.cy, ar.from.r + 1.5, ar.to.cx, ar.to.cy, ar.to.r + 2.5)));
        }
      } else calc = compute(shown, cfg);
      const total = plot ? 0 : calc.cells.reduce((a, row) => a + row.reduce((b, x) => b + x.length, 0), 0);
      const unscoredN = plot ? pl.unscored : calc.unscored;
      const pct = k => { const p = total ? k / total * 100 : 0; return p > 0 && p < 1 ? "<1%" : Math.round(p) + "%"; };
      const valText = k => !k || valueMode === "none" ? "" : valueMode === "percent" ? pct(k) : String(k);
      const maxCount = plot ? 0 : Math.max(1, ...calc.cells.map(row => Math.max(0, ...row.map(x => x.length))));

      const moveText = (a0, b0) => P.txt(s, "textTipMove", { from: P.txt(s, "textView1"), to: P.txt(s, "textView2"), fromScore: a0.l * a0.i, toScore: b0.l * b0.i });
      const titleOf = (r, k) => {
        const tv = titleField ? r[titleField] : null;
        if (tv != null && tv !== "") return String(tv);
        const lv = labelField ? r[labelField] : null;
        return lv != null && lv !== "" ? String(lv) : P.txt(s, "textUntitled");
      };
      const idOf = r => { const lv = labelField ? r[labelField] : null; if (lv != null && lv !== "") return String(lv); const tv = titleField ? r[titleField] : null; return tv != null && tv !== "" ? String(tv) : "#" + (data.indexOf(r) + 1); };

      // ---- shared axis labels ----
      const kids = [];
      if (!compact) kids.push(h("div", { key: "yt", class: "nx-hm-ytitle", "aria-hidden": "true", styles: { gridColumn: "1", gridRow: "1 / span " + n } }, [yTitle]));
      for (let row = 1; row <= n; row++) {
        const y = yLevelOfRow(row);
        kids.push(h("div", { key: "ly" + y, class: "nx-hm-lvl", "aria-hidden": "true", styles: { gridColumn: "2", gridRow: String(row) } },
          [h("span", { key: "n", class: "nx-hm-lvlnum" }, [String(y)]), yNames[y - 1] ? h("span", { key: "t" }, [yNames[y - 1]]) : null]));
      }
      for (let x = 1; x <= n; x++) {
        kids.push(h("div", { key: "ix" + x, class: "nx-hm-lvlx", "aria-hidden": "true", styles: { gridColumn: String(2 + x), gridRow: String(n + 1) } },
          [h("span", { key: "n", class: "nx-hm-lvlnum" }, [String(x)]), xNames[x - 1] ? h("span", { key: "t" }, [xNames[x - 1]]) : null]));
      }
      if (!compact) kids.push(h("div", { key: "xt", class: "nx-hm-xtitle", "aria-hidden": "true", styles: { gridColumn: "3 / span " + n, gridRow: String(n + 2) } }, [xTitle]));

      // ---- the middle of the grid ----
      let tipNode = null;
      if (!plot) {
        for (let row = 1; row <= n; row++) for (let col = 1; col <= n; col++) {
          const y = yLevelOfRow(row), l = lOf(col, y), i = iOf(col, y);
          const list = calc.cells[l][i], count = list.length, score = l * i, band = bandOf(score, cfg), role = bandColour(band);
          const sel = !!st.sel && st.sel.l === l && st.sel.i === i, tid = "c" + l + "_" + i, tipOn = st.tip === tid;
          const tipId = "nx-hm-tip-" + c._uid + "-" + l + "-" + i;
          const names = [lNames[l - 1], iNames[i - 1]].filter(Boolean).join(", ");
          const inner = [];
          if (scaled) {
            inner.push(h("span", { key: "tint", class: "nx-hm-tintbg nx-hm-bg-" + role, "aria-hidden": "true" }, []));
            if (count) { const d = Math.round(Math.max(20, Math.min(cw, rh) - 6) * Math.sqrt(count / maxCount)); inner.push(h("span", { key: "dot", class: "nx-hm-dot nx-hm-c-" + role, styles: { width: Math.max(20, d) + "px", height: Math.max(20, d) + "px" } }, [valText(count)])); }
          } else if (style === "score") {
            inner.push(h("span", { key: "sc", class: "nx-hm-score", styles: compact ? { fontSize: scoreFs + "px" } : {} }, [String(score)]));
            // compact: smaller number; on narrow cells the badge shrinks to a dot (the count is in the tooltip and the accessible name)
            if (count && valueMode !== "none") inner.push(h("span", { key: "cb", class: "nx-hm-countbadge", "aria-hidden": "true", styles: !compact ? {} : dotBadge ? { minWidth: "6px", width: "6px", height: "6px", padding: "0", top: "2px", right: "2px" } : { minWidth: "13px", height: "13px", padding: "0 3px", fontSize: "9px", top: "1px", right: "1px" } }, [dotBadge ? "" : valText(count)]));
          } else inner.push(valText(count));
          const btn = {
            key: "b", type: "button", class: "nx-hm-cell " + (scaled ? "" : "nx-hm-c-" + role) + (count || style === "score" || scaled ? "" : " nx-hm-zero") + (sel ? " nx-hm-sel" : ""),
            "aria-label": P.txt(s, "textCellLabel", vars(l, i, count, bandName(band))), "aria-pressed": sel ? "true" : "false",
            onclick: () => choose(l, i),
            onmouseenter: () => showTip(tid), onmouseleave: () => hideTip(tid), onfocus: () => showTip(tid), onblur: () => hideTip(tid)
          };
          if (tipOn) btn["aria-describedby"] = tipId;
          kids.push(h("div", { key: "w" + l + "_" + i, class: "nx-hm-wrap", styles: { gridColumn: String(2 + col), gridRow: String(row) } }, [
            h("button", btn, inner),
            tipOn ? h("div", { key: "tip", id: tipId, role: "tooltip", class: "nx-hm-tip" + (row <= 2 ? " nx-hm-tipbelow" : "") }, [
              h("span", { key: "ca", class: "nx-hm-caret " + (row <= 2 ? "nx-hm-caretup" : "nx-hm-caretdn"), "aria-hidden": "true" }, []),
              h("div", { key: "t1", class: "nx-hm-tip1" }, [P.txt(s, "textTipScore", { score, rating: bandName(band) })]),
              h("div", { key: "t2" }, [P.txt(s, "textTipCount", { count, noun: noun(count) })]),
              h("div", { key: "t3" }, [P.txt(s, "textTipPosition", vars(l, i, count)) + (names ? " (" + names + ")" : "")])
            ]) : null
          ]));
        }
        const segs = appSegs();
        if (segs.length) kids.push(h("svg", { key: "appsvg", class: "nx-hm-over", width: String(W), height: String(H), viewBox: "0 0 " + W + " " + H, "aria-hidden": "true", styles: { gridColumn: "3 / span " + n, gridRow: "1 / span " + n } }, appNodes(segs)));
      } else {
        // plot: one SVG for the gradient, appetite line, arrows and markers
        const fid = "nx-hm-blur-" + c._uid, aid = "nx-hm-ah-" + c._uid;
        const sigma = Math.round(Math.min(cw, rh) * 0.3), ext = sigma * 3;
        const layers = [];
        const defs = [h("filter", { key: "flt", id: fid, filterUnits: "userSpaceOnUse", x: String(-ext), y: String(-ext), width: String(W + 2 * ext), height: String(H + 2 * ext), "color-interpolation-filters": "sRGB" }, [h("feGaussianBlur", { key: "b", stdDeviation: String(sigma) }, [])])];
        if (aGeo.length || (fl && fl.flows.length)) defs.push(h("marker", { key: "mk", id: aid, markerWidth: "8", markerHeight: "8", refX: "7", refY: "4", orient: "auto", markerUnits: "userSpaceOnUse" }, [h("path", { key: "p", d: "M0 0L8 4L0 8z", class: "nx-hm-ahead" }, [])]));
        layers.push(h("defs", { key: "defs" }, defs));
        const rects = [];
        for (let row = 1; row <= n; row++) for (let col = 1; col <= n; col++) {
          const y = yLevelOfRow(row), l = lOf(col, y), i = iOf(col, y);
          const a = col === 1 ? ext : 0, b = row === 1 ? ext : 0, d = col === n ? ext : 0, e = row === n ? ext : 0;
          rects.push(h("rect", { key: "g" + col + "_" + row, x: String(x0(col) - a), y: String(y0(row) - b), width: String(cw + a + d), height: String(rh + b + e), class: "nx-hm-f-" + bandColour(bandOf(l * i, cfg)) }, []));
        }
        layers.push(h("g", { key: "grad", filter: "url(#" + fid + ")", opacity: "0.92", "aria-hidden": "true" }, rects));
        const lines = [];
        for (let k = 1; k < n; k++) {
          lines.push(h("line", { key: "vx" + k, x1: String(k * cw), y1: "0", x2: String(k * cw), y2: String(H), class: "nx-hm-grl" }, []));
          lines.push(h("line", { key: "hx" + k, x1: "0", y1: String(k * rh), x2: String(W), y2: String(k * rh), class: "nx-hm-grl" }, []));
        }
        layers.push(h("g", { key: "grl", "aria-hidden": "true" }, lines));
        const segs = appSegs();
        if (segs.length) layers.push(h("g", { key: "appg", "aria-hidden": "true" }, appNodes(segs)));
        const f2 = v => v.toFixed(1);
        const rowSel = it => !!st.sel && !st.sel.flow && (it.key != null ? st.sel.key === it.key : (st.sel.l === it.l && st.sel.i === it.i && st.sel.pair === it.pair));
        // the row (or flow) in focus: hovered, focused or selected. Everything else is dimmed.
        let actK = null, actF = null;
        if (flowsMode) { const tf = fl.flows.find(f0 => f0.id === st.tip); actF = tf ? tf.key : (st.sel && st.sel.flow) || null; }
        else if (movement) { const ti = pl.items.find(it => it.id === st.tip) || pl.items.find(rowSel); actK = ti ? ti.k : null; }
        const actFlow = actF ? fl.flows.find(f0 => f0.key === actF) : null;
        if (!flowsMode && aGeo.length) layers.push(h("g", { key: "arrows", "aria-hidden": "true" }, aGeo.map((a0, k) => h("g", { key: "ag" + k, opacity: String(actK == null ? 0.35 : a0.k === actK ? 1 : 0.1) }, [
          h("line", { key: "h", x1: f2(a0.x1), y1: f2(a0.y1), x2: f2(a0.x2), y2: f2(a0.y2), class: "nx-hm-arrowhalo" }, []),
          h("line", { key: "a", x1: f2(a0.x1), y1: f2(a0.y1), x2: f2(a0.x2), y2: f2(a0.y2), class: "nx-hm-arrow", "marker-end": "url(#" + aid + ")", "data-nx-arrow": "1" }, [])
        ]))));
        let tipSpec = null;
        if (flowsMode) {
          layers.push(h("g", { key: "flows" }, fl.flows.map(f0 => {
            const isSel = !!st.sel && st.sel.flow === f0.key, lab = P.txt(s, "textTipCount", { count: f0.count, noun: noun(f0.count) }) + ", " + moveText(f0.from, f0.to);
            const at = { x1: f2(f0.x1), y1: f2(f0.y1), x2: f2(f0.x2), y2: f2(f0.y2) };
            return h("g", {
              key: f0.id, class: "nx-hm-mk", role: "button", tabindex: "0", "aria-label": lab, "aria-pressed": isSel ? "true" : "false", "data-nx-flow": String(f0.count),
              opacity: String(actF == null || f0.key === actF ? 1 : 0.15),
              onclick: () => selectFlow(f0), onkeydown: e => { if (e.key === "Enter" || e.key === " " || e.key === "Spacebar") { e.preventDefault(); selectFlow(f0); } },
              onmouseenter: () => showTip(f0.id), onmouseleave: () => hideTip(f0.id), onfocus: () => showTip(f0.id), onblur: () => hideTip(f0.id)
            }, [
              h("line", Object.assign({ key: "hit", class: "nx-hm-hit" }, at), []),
              h("g", { key: "ln", opacity: actF == null ? "0.5" : "1" }, [
                h("line", Object.assign({ key: "h", class: "nx-hm-arrowhalo", style: "stroke-width:" + (f0.w + 2.4).toFixed(1) }, at), []),
                h("line", Object.assign({ key: "a", class: "nx-hm-arrow", style: "stroke-width:" + f0.w.toFixed(1), "marker-end": "url(#" + aid + ")", "data-nx-arrow": "1" }, at), [])
              ]),
              h("circle", { key: "lc", cx: f2(f0.mx), cy: f2(f0.my), r: "7.5", class: "nx-hm-mkhollow" }, []),
              h("text", { key: "lt", x: f2(f0.mx), y: f2(f0.my), dy: "0.35em", "font-size": "10", class: "nx-hm-mktd" }, [String(f0.count)])
            ]);
          })));
          layers.push(h("g", { key: "bubbles" }, fl.bubbles.map(bb => {
            const isSel = !!st.sel && !st.sel.flow && st.sel.key == null && st.sel.pair === bb.pair && st.sel.l === bb.l && st.sel.i === bb.i;
            const dim = actFlow && !((bb.kind === "hollow" && bb.l === actFlow.from.l && bb.i === actFlow.from.i) || (bb.kind === "fill" && bb.l === actFlow.to.l && bb.i === actFlow.to.i));
            const band = bandOf(bb.l * bb.i, cfg), cx = f2(bb.cx), cy = f2(bb.cy), hol = bb.kind === "hollow";
            return h("g", {
              key: bb.id, class: "nx-hm-mk", role: "button", tabindex: "0", "aria-pressed": isSel ? "true" : "false", "data-nx-bubble": bb.kind, opacity: dim ? "0.3" : "1",
              "aria-label": P.txt(s, hol ? "textView1" : "textView2") + ": " + P.txt(s, "textCellLabel", vars(bb.l, bb.i, bb.count, bandName(band))),
              onclick: () => select(bb.l, bb.i, null, bb.pair), onkeydown: e => { if (e.key === "Enter" || e.key === " " || e.key === "Spacebar") { e.preventDefault(); select(bb.l, bb.i, null, bb.pair); } },
              onmouseenter: () => showTip(bb.id), onmouseleave: () => hideTip(bb.id), onfocus: () => showTip(bb.id), onblur: () => hideTip(bb.id)
            }, [
              isSel ? h("circle", { key: "r2", cx, cy, r: String(bb.r + 3.5), class: "nx-hm-mkring2" }, []) : null,
              isSel || st.tip === bb.id ? h("circle", { key: "r1", cx, cy, r: String(bb.r + 3), class: "nx-hm-mkring" }, []) : null,
              h("circle", { key: "c", cx, cy, r: String(bb.r), class: hol ? "nx-hm-mkhollow" : "nx-hm-mkfill" }, []),
              h("text", { key: "t", x: cx, y: cy, dy: "0.35em", "font-size": "12", class: hol ? "nx-hm-mktd" : "nx-hm-mkt" }, [bb.label])
            ]);
          })));
          const tb = fl.bubbles.find(bb => bb.id === st.tip), tf = fl.flows.find(f0 => f0.id === st.tip);
          if (tb) { const sc = tb.l * tb.i; tipSpec = { cx: tb.cx, cy: tb.cy, r: tb.r, lines: [P.txt(s, tb.pair ? "textView2" : "textView1") + ": " + P.txt(s, "textTipScore", { score: sc, rating: bandName(bandOf(sc, cfg)) }), P.txt(s, "textTipCount", { count: tb.count, noun: noun(tb.count) }), P.txt(s, "textTipPosition", vars(tb.l, tb.i, tb.count))] }; }
          else if (tf) tipSpec = { cx: tf.mx, cy: tf.my, r: 8, lines: [P.txt(s, "textTipCount", { count: tf.count, noun: noun(tf.count) }), moveText(tf.from, tf.to)] };
        } else {
          const markerNode = it => {
            const score = it.l * it.i, band = bandOf(score, cfg), isSel = rowSel(it);
            const active = st.tip === it.id, fs = Math.max(6, Math.min(it.r * 1.15, (it.r * 1.65) / (it.label.length * 0.6))), dot = it.r < LABEL_MIN_R;
            const ttl = titleOf(it.row, it.k);
            const mv = it.move ? moveText(it.move.a, it.move.b) : "";
            const lab = P.txt(s, "textMarkerLabel", Object.assign(vars(it.l, it.i, 1, bandName(band)), { title: ttl, label: it.label })) + (mv ? ", " + mv : "");
            const g = {
              key: it.id, class: "nx-hm-mk", role: "button", tabindex: it.primary ? "0" : "-1", "aria-label": lab, "aria-pressed": isSel ? "true" : "false", "data-nx-marker": it.kind,
              opacity: actK != null && it.k !== actK ? "0.28" : "1",
              onclick: () => chooseMarker(it),
              onkeydown: e => { if (e.key === "Enter" || e.key === " " || e.key === "Spacebar") { e.preventDefault(); chooseMarker(it); } },
              onmouseenter: () => showTip(it.id), onmouseleave: () => hideTip(it.id), onfocus: () => showTip(it.id), onblur: () => hideTip(it.id)
            };
            if (!it.primary) { g["aria-hidden"] = "true"; delete g.role; delete g["aria-pressed"]; delete g["aria-label"]; }
            const cx = it.cx.toFixed(1), cy = it.cy.toFixed(1);
            return h("g", g, [
              isSel ? h("circle", { key: "r2", cx, cy, r: String(it.r + 3.5), class: "nx-hm-mkring2" }, []) : null,
              isSel || active ? h("circle", { key: "r1", cx, cy, r: String(it.r + 3), class: "nx-hm-mkring" }, []) : null,
              h("circle", { key: "c", cx, cy, r: String(it.r), class: it.kind === "hollow" ? "nx-hm-mkhollow" : "nx-hm-mkfill" }, []),
              dot ? null : h("text", { key: "t", x: cx, y: cy, dy: "0.35em", "font-size": fs.toFixed(1), class: it.kind === "hollow" ? "nx-hm-mktd" : "nx-hm-mkt" }, [it.label])
            ]);
          };
          // hollow markers first, filled on top, so an arrow's head is never covered by its own start
          layers.push(h("g", { key: "mks" }, pl.items.filter(it => it.kind === "hollow").map(markerNode).concat(pl.items.filter(it => it.kind !== "hollow").map(markerNode))));
          const act = pl.items.find(it => it.id === st.tip);
          if (act) {
            const score = act.l * act.i, band = bandOf(score, cfg);
            tipSpec = { cx: act.cx, cy: act.cy, r: act.r, lines: [titleOf(act.row, act.k), P.txt(s, "textTipScore", { score, rating: bandName(band) }), P.txt(s, "textTipPosition", vars(act.l, act.i, 1))].concat(act.move ? [moveText(act.move.a, act.move.b)] : []) };
          }
        }
        if (tipSpec) {
          const above = tipSpec.cy - tipSpec.r > 78, centre = Math.min(Math.max(tipSpec.cx, 78), Math.max(78, W - 78)), dx = tipSpec.cx - centre;
          tipNode = h("div", { key: "ptip", role: "tooltip", class: "nx-hm-tip", styles: { left: centre.toFixed(1) + "px", top: (above ? tipSpec.cy - tipSpec.r - 9 : tipSpec.cy + tipSpec.r + 9).toFixed(1) + "px", bottom: "auto", transform: "translate(-50%," + (above ? "-100%" : "0") + ")" } },
            [h("span", { key: "ca", class: "nx-hm-caret " + (above ? "nx-hm-caretdn" : "nx-hm-caretup"), styles: { left: "calc(50% + " + dx.toFixed(1) + "px)" }, "aria-hidden": "true" }, [])]
              .concat(tipSpec.lines.map((tx, k) => h("div", { key: "t" + k, class: k === 0 ? "nx-hm-tip1" : "" }, [tx]))));
        }
        kids.push(h("div", { key: "plot", class: "nx-hm-plot", styles: { gridColumn: "3 / span " + n, gridRow: "1 / span " + n, width: W + "px", height: H + "px" } }, [
          h("svg", { key: "psvg", class: "nx-hm-svg", width: String(W), height: String(H), viewBox: "0 0 " + W + " " + H, role: "group", "aria-label": title || P.txt(s, "textMatrix") }, layers),
          tipNode
        ]));
      }
      const grid = h("div", {
        key: "grid", class: "nx-hm-grid", role: "group", "aria-label": title || P.txt(s, "textMatrix"),
        styles: { columnGap: G + "px", rowGap: G + "px", gridTemplateColumns: "auto " + (yNames.length ? "minmax(56px, auto)" : "auto") + " repeat(" + n + ", " + cw + "px)", gridTemplateRows: "repeat(" + n + ", " + rh + "px) auto auto" }
      }, kids);

      const out = [header, chips, grid];

      // ---- legend and notes ----
      if (P.bool(s, "showLegend") && !compact) {
        const rng = { critical: cfg.critical + "+", high: cfg.high + "-" + (cfg.critical - 1), medium: cfg.medium + "-" + (cfg.high - 1), low: "1-" + (cfg.medium - 1) };
        const items = ["critical", "high", "medium", "low"].map(b => {
          const act = style === "score" ? bandAction(b) : "";
          return h("span", { key: "lg" + b, class: "nx-hm-lg" }, [
            h("span", { key: "sw", class: "nx-hm-sw nx-hm-c-" + bandColour(b), "aria-hidden": "true" }, []),
            h("span", { key: "t" }, [bandName(b) + " " + rng[b] + (act ? ": " + act : "")])
          ]);
        });
        if (appetite != null) items.push(h("span", { key: "lgapp", class: "nx-hm-lg" }, [
          h("svg", { key: "sw", width: "18", height: "12", viewBox: "0 0 18 12", "aria-hidden": "true" }, [h("path", { key: "h", d: "M1 6H17", class: "nx-hm-apphalo" }, []), h("path", { key: "l", d: "M1 6H17", class: "nx-hm-app" }, [])]),
          h("span", { key: "t" }, [appetiteLabel()])
        ]));
        if (movement) {
          items.push(h("span", { key: "lgm1", class: "nx-hm-lg" }, [h("svg", { key: "sw", width: "14", height: "14", viewBox: "0 0 14 14", "aria-hidden": "true" }, [h("circle", { key: "c", cx: "7", cy: "7", r: "5.5", class: "nx-hm-lgline" }, [])]), h("span", { key: "t" }, [P.txt(s, "textView1")])]));
          items.push(h("span", { key: "lgm2", class: "nx-hm-lg" }, [h("svg", { key: "sw", width: "14", height: "14", viewBox: "0 0 14 14", "aria-hidden": "true" }, [h("circle", { key: "c", cx: "7", cy: "7", r: "6", class: "nx-hm-lgdot" }, [])]), h("span", { key: "t" }, [P.txt(s, "textView2")])]));
        }
        out.push(h("div", { key: "legend", class: "nx-hm-legend" }, items));
      }
      if (unscoredN) out.push(h("div", { key: "unscored", class: "nx-hm-note" }, [P.txt(s, "textUnscored", { count: unscoredN, noun: noun(unscoredN) })]));
      if (st.err) out.push(h("div", { key: "ferr", class: "nx-hm-err" }, [st.err]));

      // ---- the selected cell or marker ----
      if (st.sel) {
        const sl = st.sel.l, si = st.sel.i, score = sl * si, band = bandOf(score, cfg);
        let list;
        const selFlow = plot && st.sel.flow && fl ? fl.flows.find(f0 => f0.key === st.sel.flow) : null;
        if (selFlow) list = selFlow.rows;
        else if (plot) list = st.sel.key != null && labelField ? shown.filter(r => String(r[labelField]) === st.sel.key) : pl.items.filter(it => it.l === sl && it.i === si && it.pair === st.sel.pair).map(it => it.row);
        else list = calc.cells[sl][si];
        const max = Math.max(1, Math.round(P.num(s, "listMax")) || 25);
        out.push(h("div", { key: "bar", class: "nx-hm-bar", styles: compact ? { marginTop: "8px" } : {} }, [
          h("span", { key: "t" }, [selFlow ? P.txt(s, "textTipCount", { count: list.length, noun: noun(list.length) }) + ": " + moveText(selFlow.from, selFlow.to) : P.txt(s, target ? "textFiltered" : "textSelected", vars(sl, si, list.length))]),
          h("button", { key: "clear", type: "button", class: "nx-hm-clear", onclick: () => clear(true) }, [P.txt(s, "textClear")])
        ]));
        if (!target) {
          if (!list.length) out.push(h("div", { key: "none", class: "nx-hm-more" }, [P.txt(s, "textNone")]));
          else {
            const items = list.slice(0, max).map((r, k) => {
              const tv = titleField ? r[titleField] : null;
              return h("li", { key: "r" + k, class: "nx-hm-item" }, [
                h("span", { key: "t", class: "nx-hm-itemtitle" }, [tv == null || tv === "" ? (plot ? titleOf(r, k) : P.txt(s, "textUntitled")) : String(tv)]),
                h("span", { key: "s", class: "nx-hm-badge nx-hm-c-" + bandColour(band), "aria-label": P.txt(s, "textTipScore", { score, rating: bandName(band) }) }, [String(score)])
              ]);
            });
            if (list.length > max) items.push(h("li", { key: "more", class: "nx-hm-more" }, [P.txt(s, "textMore", { n: list.length - max })]));
            out.push(h("ul", { key: "list", class: "nx-hm-list" }, items));
          }
        }
      }
      return wrap(out);

      // ---- interaction ----
      function showTip(id) { if (st.tip === id) return; st.tip = id; nx.redraw(c); }
      function hideTip(id) { if (st.tip !== id) return; st.tip = null; nx.redraw(c); }
      function selectFlow(f0) { select(f0.to.l, f0.to.i, null, 1, f0); }
      function select(l, i, key, pair, flow) {
        if (st.busy) return;
        const same = st.sel && (flow ? st.sel.flow === flow.key : (!st.sel.flow && (key != null ? st.sel.key === key : (st.sel.key == null && st.sel.l === l && st.sel.i === i && st.sel.pair === pair))));
        if (same) return clear(true);
        st.sel = { l, i, key, pair, flow: flow ? flow.key : null, from: flow ? flow.from : null, to: flow ? flow.to : null }; st.err = null;
        filterTarget();
        announce();
        nx.redraw(c);
      }
      function choose(l, i) { select(l, i, null, st.view); }
      function chooseMarker(it) { select(it.l, it.i, labelField ? it.key : null, it.pair); }
      function chooseGroup(v) {
        if (st.busy || st.group === v) return;
        const had = !!st.sel;
        st.sel = null; st.err = null; st.group = v; st.tip = null;
        if (target) filterTarget();
        if (had) announce();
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
        if (ev) nx.publish(ev, { component: "heatmap", likelihood: st.sel ? st.sel.l : null, impact: st.sel ? st.sel.i : null, id: st.sel && st.sel.key != null ? st.sel.key : null });
      }
      // Put the selection (a cell's likelihood and impact, or one marker's label value) and the
      // chosen group on the model to filter, or take them off.
      function filterTarget() {
        const t = nx.findModel(P.prop(s, "targetModel"));
        if (!t) return;
        const m = t.model, pair = st.sel ? st.sel.pair : st.view, second = pair === 1;
        const tl = P.prop(s, second ? "targetLikelihood2Field" : "targetLikelihoodField") || pairF[pair].l;
        const ti = P.prop(s, second ? "targetImpact2Field" : "targetImpactField") || pairF[pair].i;
        const tk = P.prop(s, "targetLabelField") || labelField, tg = P.prop(s, "targetGroupField") || groupField;
        const want = []; // [field, value, quote]
        const tf2 = (pr, isL) => P.prop(s, pr ? (isL ? "targetLikelihood2Field" : "targetImpact2Field") : (isL ? "targetLikelihoodField" : "targetImpactField")) || (isL ? pairF[pr].l : pairF[pr].i);
        if (st.sel && st.sel.flow) want.push([tf2(0, true), st.sel.from.l, false], [tf2(0, false), st.sel.from.i, false], [tf2(1, true), st.sel.to.l, false], [tf2(1, false), st.sel.to.i, false]);
        else if (st.sel) { if (st.sel.key != null && tk) want.push([tk, st.sel.key, true]); else want.push([tl, st.sel.l, false], [ti, st.sel.i, false]); }
        if (st.group != null && tg) want.push([tg, st.group, true]);
        const touched = [];
        try {
          want.forEach(p => {
            const cond = conditionFor(m, p[0], "nxkit_heatmap_" + p[0], p[2]);
            if (!cond) throw new Error("condition");
            m.setCondition(cond, String(p[1])); m.activateCondition(cond); touched.push(cond);
          });
          // Anything applied earlier and not used now is switched off.
          st.applied.forEach(cond => { if (touched.indexOf(cond) < 0) { try { m.deactivateCondition(cond); } catch (e) { } } });
          st.applied = touched; st.appliedModel = m;
        } catch (e) { st.err = P.txt(s, "textError"); return; }
        st.busy = true;
        const ev = st.sel ? (st.sel.flow ? { field: tf2(1, true), value: st.sel.to.l } : st.sel.key != null && tk ? { field: tk, value: st.sel.key } : { field: tl, value: st.sel.l }) : (st.group != null ? { field: tg, value: st.group } : { field: tl, value: null });
        Promise.resolve(m.updateData()).then(() => {
          st.busy = false; nx.redraw(c);
          nx.publish("nxkit.filter.changed", ev);
        }, () => { st.busy = false; st.err = P.txt(s, "textError"); nx.redraw(c); });
      }

      // ---- export: CSV of the cells, PNG drawn from an SVG built here ----
      function doExport(kind, e) {
        st.menu = false; nx.redraw(c);
        const rootEl = e && e.currentTarget && e.currentTarget.closest ? e.currentTarget.closest(".nx-hm") : null;
        try { if (kind === "csv") download("risk-matrix.csv", new Blob(["﻿" + csvText()], { type: "text/csv;charset=utf-8" })); else pngExport(rootEl); }
        catch (x) { st.err = P.txt(s, "textError"); nx.redraw(c); }
      }
      function csvText() {
        const pairs = movement ? [0, 1] : [st.view], lines = [];
        const head = ["Likelihood", "Impact", "Score", "Band", "Count", "Rows"];
        lines.push((hasSecond && movement ? ["View"] : []).concat(head).map(csvCell).join(","));
        pairs.forEach(pr => {
          const cc = cfgFor(pr), cal = compute(shown, cc);
          for (let l = n; l >= 1; l--) for (let i = 1; i <= n; i++) {
            const list = cal.cells[l][i], score = l * i;
            lines.push((hasSecond && movement ? [P.txt(s, pr ? "textView2" : "textView1")] : []).concat([l, i, score, bandName(bandOf(score, cfg)), list.length, list.map(idOf).join("; ")]).map(csvCell).join(","));
          }
        });
        return lines.join("\r\n") + "\r\n";
      }
      function probe(rootEl) {
        const out = {}, roles = Object.keys(FALLBACK);
        roles.forEach(r => { out[r] = FALLBACK[r].slice(); });
        let fam = "system-ui, sans-serif";
        try {
          if (rootEl) {
            fam = getComputedStyle(rootEl).fontFamily || fam;
            roles.forEach(r => {
              const el = document.createElement("span"); el.className = "nx-hm-c-" + r; el.style.display = "none"; rootEl.appendChild(el);
              const cs = getComputedStyle(el); if (cs.backgroundColor && cs.backgroundColor !== "rgba(0, 0, 0, 0)") out[r] = [cs.backgroundColor, cs.color];
              rootEl.removeChild(el);
            });
          }
        } catch (x) { }
        return { roles: out, font: fam };
      }
      function pngExport(rootEl) {
        const svg = exportSvg(probe(rootEl));
        const img = new Image();
        img.onload = () => {
          const k = 2, cv = document.createElement("canvas"); cv.width = svg.w * k; cv.height = svg.h * k;
          const ctx = cv.getContext("2d"); ctx.fillStyle = "#FFFFFF"; ctx.fillRect(0, 0, cv.width, cv.height); ctx.drawImage(img, 0, 0, cv.width, cv.height);
          cv.toBlob(b => { if (b) download("risk-matrix.png", b); }, "image/png");
        };
        img.onerror = () => { st.err = P.txt(s, "textError"); nx.redraw(c); };
        img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg.text);
      }
      // A standalone SVG of the matrix as shown (white background, dark text, the band colours
      // of the page's theme). Every style is drawn from SVG, so nothing depends on the DOM.
      function exportSvg(pal) {
        const INK = "#1A1A1A", MUTED = "#555B63";
        const fill = b => pal.roles[bandColour(b)] || FALLBACK.neutral;
        const pad = 16, gap = G, fs = 12;
        const ttl = title ? 26 : 0;
        const yw = Math.max(0, ...yNames.map(x => x.length)) * 6.4 + (yNames.length ? 8 : 0);
        const left = pad + (compact ? 0 : 22) + 22 + yw;
        const topY = pad + ttl;
        const gw = W, gh = H;
        const xlabH = xNames.length ? 40 : 22;
        let width = left + gw + pad, o = [];
        const txt = (x, y, tx, o2) => '<text x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" ' + (o2 || "") + '>' + esc(tx) + '</text>';
        if (title) o.push(txt(pad, pad + 16, title, 'font-size="15" font-weight="700" fill="' + INK + '"'));
        // axis labels
        for (let row = 1; row <= n; row++) {
          const yv = yLevelOfRow(row), cy = topY + y0(row) + rh / 2;
          o.push(txt(left - 6, cy + (yNames[yv - 1] ? -2 : 4), String(yv), 'font-size="' + fs + '" font-weight="700" fill="' + INK + '" text-anchor="end"'));
          if (yNames[yv - 1]) o.push(txt(left - 6, cy + 11, yNames[yv - 1], 'font-size="11" fill="' + MUTED + '" text-anchor="end"'));
        }
        for (let x = 1; x <= n; x++) {
          const cx = left + x0(x) + cw / 2;
          o.push(txt(cx, topY + gh + 16, String(x), 'font-size="' + fs + '" font-weight="700" fill="' + INK + '" text-anchor="middle"'));
          if (xNames[x - 1]) o.push(txt(cx, topY + gh + 30, xNames[x - 1], 'font-size="11" fill="' + MUTED + '" text-anchor="middle"'));
        }
        if (!compact) {
          o.push(txt(left + gw / 2, topY + gh + xlabH + 14, xTitle.toUpperCase(), 'font-size="11" font-weight="700" fill="' + MUTED + '" text-anchor="middle" letter-spacing="0.5"'));
          o.push('<g transform="translate(' + (pad + 8) + ' ' + (topY + gh / 2) + ') rotate(-90)">' + txt(0, 0, yTitle.toUpperCase(), 'font-size="11" font-weight="700" fill="' + MUTED + '" text-anchor="middle" letter-spacing="0.5"') + '</g>');
        }
        // the matrix
        const defs = [];
        o.push('<g transform="translate(' + left + ' ' + topY + ')">');
        if (!plot) {
          for (let row = 1; row <= n; row++) for (let col = 1; col <= n; col++) {
            const yv = yLevelOfRow(row), l = lOf(col, yv), i = iOf(col, yv), list = calc.cells[l][i], count = list.length, sc = l * i, fl = fill(bandOf(sc, cfg));
            const X = x0(col), Y = y0(row), cx = X + cw / 2, cy = Y + rh / 2;
            if (scaled) {
              o.push('<rect x="' + X + '" y="' + Y + '" width="' + cw + '" height="' + rh + '" rx="4" fill="' + fl[0] + '" fill-opacity="0.22"/>');
              if (count) { const d = Math.max(20, Math.round(Math.max(20, Math.min(cw, rh) - 6) * Math.sqrt(count / maxCount))); o.push('<circle cx="' + cx + '" cy="' + cy + '" r="' + d / 2 + '" fill="' + fl[0] + '"/>' + txt(cx, cy + 4, valText(count), 'font-size="12" font-weight="700" fill="' + fl[1] + '" text-anchor="middle"')); }
            } else {
              o.push('<rect x="' + X + '" y="' + Y + '" width="' + cw + '" height="' + rh + '" rx="4" fill="' + fl[0] + '"' + (style === "count" && !count ? ' fill-opacity="0.45"' : '') + '/>');
              if (style === "score") {
                const sfs = compact ? scoreFs : 24;
                o.push(txt(cx, cy + sfs / 3, String(sc), 'font-size="' + sfs + '" font-weight="700" fill="' + fl[1] + '" text-anchor="middle"'));
                if (count && valueMode !== "none" && dotBadge) o.push('<circle cx="' + (X + cw - 5) + '" cy="' + (Y + 5) + '" r="3" fill="#FFFFFF" stroke="rgba(0,0,0,0.35)"/>');
                else if (count && valueMode !== "none") { const vt = valText(count), bw = Math.max(16, vt.length * 6.5 + 8); o.push('<rect x="' + (X + cw - bw - 3) + '" y="' + (Y + 3) + '" width="' + bw + '" height="16" rx="8" fill="#FFFFFF" stroke="rgba(0,0,0,0.25)"/>' + txt(X + cw - bw / 2 - 3, Y + 14.5, vt, 'font-size="11" font-weight="700" fill="' + INK + '" text-anchor="middle"')); }
              } else if (count) o.push(txt(cx, cy + 5, valText(count), 'font-size="16" font-weight="700" fill="' + fl[1] + '" text-anchor="middle"'));
            }
          }
        } else {
          const sigma = Math.round(Math.min(cw, rh) * 0.3), ext = sigma * 3;
          defs.push('<filter id="b" filterUnits="userSpaceOnUse" x="' + -ext + '" y="' + -ext + '" width="' + (W + 2 * ext) + '" height="' + (H + 2 * ext) + '" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="' + sigma + '"/></filter><clipPath id="k"><rect width="' + W + '" height="' + H + '" rx="4"/></clipPath><marker id="a" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto" markerUnits="userSpaceOnUse"><path d="M0 0L8 4L0 8z" fill="' + INK + '" stroke="#FFFFFF" stroke-width="0.6"/></marker>');
          o.push('<g clip-path="url(#k)"><g filter="url(#b)" opacity="0.92">');
          for (let row = 1; row <= n; row++) for (let col = 1; col <= n; col++) {
            const yv = yLevelOfRow(row), a = col === 1 ? ext : 0, b = row === 1 ? ext : 0, d = col === n ? ext : 0, e = row === n ? ext : 0;
            o.push('<rect x="' + (x0(col) - a) + '" y="' + (y0(row) - b) + '" width="' + (cw + a + d) + '" height="' + (rh + b + e) + '" fill="' + fill(bandOf(lOf(col, yv) * iOf(col, yv), cfg))[0] + '"/>');
          }
          o.push('</g>');
          for (let k = 1; k < n; k++) o.push('<line x1="' + k * cw + '" y1="0" x2="' + k * cw + '" y2="' + H + '" stroke="#FFFFFF" stroke-opacity="0.3"/><line x1="0" y1="' + k * rh + '" x2="' + W + '" y2="' + k * rh + '" stroke="#FFFFFF" stroke-opacity="0.3"/>');
          o.push('</g>');
        }
        const aseg = appSegs();
        if (aseg.length) { const d = segPath(aseg); o.push('<path d="' + d + '" fill="none" stroke="#FFFFFF" stroke-opacity="0.9" stroke-width="8" stroke-linecap="square"/><path d="' + d + '" fill="none" stroke="' + INK + '" stroke-width="4" stroke-linecap="square"/>'); }
        if (plot) {
          if (flowsMode) {
            fl.flows.forEach(f0 => {
              const at = 'x1="' + f0.x1.toFixed(1) + '" y1="' + f0.y1.toFixed(1) + '" x2="' + f0.x2.toFixed(1) + '" y2="' + f0.y2.toFixed(1) + '"';
              o.push('<g opacity="0.5"><line ' + at + ' stroke="#FFFFFF" stroke-opacity="0.65" stroke-width="' + (f0.w + 2.4).toFixed(1) + '"/><line ' + at + ' stroke="' + INK + '" stroke-width="' + f0.w.toFixed(1) + '" marker-end="url(#a)"/></g>');
            });
            fl.bubbles.forEach(bb => {
              const hol = bb.kind === "hollow";
              o.push('<circle cx="' + bb.cx.toFixed(1) + '" cy="' + bb.cy.toFixed(1) + '" r="' + bb.r.toFixed(1) + '" ' + (hol ? 'fill="#FFFFFF" fill-opacity="0.78" stroke="' + INK + '" stroke-width="2"' : 'fill="' + INK + '" stroke="#FFFFFF" stroke-width="1.5"') + '/>' + txt(bb.cx, bb.cy + 4, bb.label, 'font-size="12" font-weight="700" text-anchor="middle" fill="' + (hol ? INK : "#FFFFFF") + '"'));
            });
            fl.flows.forEach(f0 => o.push('<circle cx="' + f0.mx.toFixed(1) + '" cy="' + f0.my.toFixed(1) + '" r="7.5" fill="#FFFFFF" fill-opacity="0.9" stroke="' + INK + '" stroke-width="1.5"/>' + txt(f0.mx, f0.my + 3.5, String(f0.count), 'font-size="10" font-weight="700" text-anchor="middle" fill="' + INK + '"')));
          } else {
            aGeo.forEach(a0 => {
              const at = 'x1="' + a0.x1.toFixed(1) + '" y1="' + a0.y1.toFixed(1) + '" x2="' + a0.x2.toFixed(1) + '" y2="' + a0.y2.toFixed(1) + '"';
              o.push('<g opacity="0.35"><line ' + at + ' stroke="#FFFFFF" stroke-opacity="0.65" stroke-width="3.8"/><line ' + at + ' stroke="' + INK + '" stroke-width="1.5" marker-end="url(#a)"/></g>');
            });
            pl.items.slice().sort((a, b) => (a.kind === "hollow" ? 0 : 1) - (b.kind === "hollow" ? 0 : 1)).forEach(it => {
              const hol = it.kind === "hollow", fsz = Math.max(6, Math.min(it.r * 1.15, (it.r * 1.65) / (it.label.length * 0.6)));
              o.push('<circle cx="' + it.cx.toFixed(1) + '" cy="' + it.cy.toFixed(1) + '" r="' + it.r + '" ' + (hol ? 'fill="#FFFFFF" fill-opacity="0.78" stroke="' + INK + '" stroke-width="2"' : 'fill="' + INK + '" stroke="#FFFFFF" stroke-width="1.5"') + '/>' + (it.r < LABEL_MIN_R ? '' : txt(it.cx, it.cy + fsz * 0.35, it.label, 'font-size="' + fsz.toFixed(1) + '" font-weight="700" text-anchor="middle" fill="' + (hol ? INK : "#FFFFFF") + '"')));
            });
          }
        }
        o.push('</g>');
        // legend
        let ly = topY + gh + xlabH + (compact ? 4 : 30), lx = pad, rowsN = 0;
        const legend = [];
        if (P.bool(s, "showLegend") && !compact) {
          ["critical", "high", "medium", "low"].forEach(b => {
            const rg = { critical: cfg.critical + "+", high: cfg.high + "-" + (cfg.critical - 1), medium: cfg.medium + "-" + (cfg.high - 1), low: "1-" + (cfg.medium - 1) }[b];
            const act = style === "score" ? bandAction(b) : "", tx = bandName(b) + " " + rg + (act ? ": " + act : "");
            legend.push({ w: 18 + tx.length * 6.2 + 14, svg: x => '<rect x="' + x + '" y="0" width="12" height="12" rx="3" fill="' + fill(b)[0] + '"/>' + txt(x + 18, 10, tx, 'font-size="11" fill="' + MUTED + '"') });
          });
          if (appetite != null) { const tx = appetiteLabel(); legend.push({ w: 24 + tx.length * 6.2 + 14, svg: x => '<path d="M' + x + ' 6H' + (x + 16) + '" stroke="#FFFFFF" stroke-width="5"/><path d="M' + x + ' 6H' + (x + 16) + '" stroke="' + INK + '" stroke-width="2.5"/>' + txt(x + 22, 10, tx, 'font-size="11" fill="' + MUTED + '"') }); }
          if (movement) {
            const a1 = P.txt(s, "textView1"), a2 = P.txt(s, "textView2");
            legend.push({ w: 20 + a1.length * 6.2 + 14, svg: x => '<circle cx="' + (x + 6) + '" cy="6" r="5.5" fill="none" stroke="' + INK + '" stroke-width="1.5"/>' + txt(x + 18, 10, a1, 'font-size="11" fill="' + MUTED + '"') });
            legend.push({ w: 20 + a2.length * 6.2 + 14, svg: x => '<circle cx="' + (x + 6) + '" cy="6" r="6" fill="' + INK + '"/>' + txt(x + 18, 10, a2, 'font-size="11" fill="' + MUTED + '"') });
          }
        }
        const maxW = Math.max(width - pad, 360);
        const lg = [];
        legend.forEach(it => { if (lx + it.w > maxW && lx > pad) { lx = pad; rowsN++; } lg.push('<g transform="translate(0 ' + (ly + rowsN * 20) + ')">' + it.svg(lx) + '</g>'); lx += it.w; });
        let height = ly + (legend.length ? (rowsN + 1) * 20 : 0) + pad;
        if (unscoredN) { o.push(txt(pad, height - 4, P.txt(s, "textUnscored", { count: unscoredN, noun: noun(unscoredN) }), 'font-size="11" fill="' + MUTED + '"')); height += 18; }
        width = Math.max(width, maxW + pad, (title ? title.length * 9 : 0) + 2 * pad);
        const text = '<svg xmlns="http://www.w3.org/2000/svg" width="' + Math.ceil(width) + '" height="' + Math.ceil(height) + '" viewBox="0 0 ' + Math.ceil(width) + ' ' + Math.ceil(height) + '" font-family="' + esc(pal.font) + '"><defs>' + defs.join("") + '</defs><rect width="100%" height="100%" fill="#FFFFFF"/>' + o.join("") + lg.join("") + '</svg>';
        return { text, w: Math.ceil(width), h: Math.ceil(height) };
      }
    }
  });
});

skuidModule.exports = { compute, level, bandOf, markers, pack, shortId };
