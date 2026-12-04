// NX Kit: benchmark bars (nxkit__benchmark)
//
// Ranked horizontal bars that compare one thing with its peers on one measure,
// the consulting "you against your peers" chart. Bars are the rows of any page
// model (a label field and a value field) or the rows rolled up by a group field
// (count, sum, average, lowest or highest of a value field), computed in the
// browser from the model's loaded rows, so the model's own conditions decide
// which rows count.
// Highlighted bars (picked by name, by a true/false field on the rows, or by a
// field on another model's first row) are drawn in the primary colour and the
// rest in a neutral grey, or every bar takes the colour of its value band.
// Reference lines: the peer average (the bars that aren't highlighted) or the
// average of all bars, the median, and a target (a number or a field on a
// model's first row); highlighted bars can carry their gap to the average
// ("+18% vs average"). Sort high to low or low to high, show the top n and
// still show the highlighted bars when they fall outside it.
// Hover or focus a bar for a tooltip; click (or Enter) selects it: its rows are
// listed underneath and/or another model is filtered (condition
// nxkit_benchmark_<field>), with a Clear link (or Escape) that removes the
// condition again. Arrow keys move between bars. Optional CSV download.
// Every element carries a key (see nxcommon redraw note), and no element gets
// styles, attrs or classes as undefined or null.

const styles = skuidRequire("benchmark.styles.js");
const schema = skuidRequire("benchmark.schema.js");
const nx = skuidRequire("nxcommon.js");
const P = nx.forSchema(schema);

const SEP = "\u001f";
const ROLES = ["error", "orange", "warning", "success", "primary", "neutral"];
const AGGS = ["count", "sum", "average", "min", "max"];

// ---------- pure helpers (exported for tests) ----------
const norm = v => String(v == null ? "" : v).trim().toLowerCase();
function truthy(v) { return v === true || v === 1 || /^(true|1|yes|y)$/i.test(String(v == null ? "" : v).trim()); }
function numOf(v) { if (v == null || v === "" || typeof v === "boolean") return null; const n = Number(v); return isFinite(n) ? n : null; }
function rowId(r, i) { const id = r && (r._id != null ? r._id : r.Id != null ? r.Id : r.id != null ? r.id : null); return id != null ? "#" + String(id) : "@" + i; }

// cfg: { mode ("group" | "rows"), groupField, labelField, valueField, agg, blank, hlNames (lower-case names), hlField }
// Returns { bars: [{ id, label, raw, value, rows, n, hl }], excluded }.
function computeBars(data, cfg) {
  const names = cfg.hlNames || [];
  const isHlName = label => names.indexOf(norm(label)) >= 0;
  let excluded = 0;
  const bars = [];
  if (cfg.mode === "rows") {
    (data || []).forEach((r, i) => {
      const v = numOf(r[cfg.valueField]);
      if (v == null) { excluded++; return; }
      const raw = r[cfg.labelField] == null ? "" : String(r[cfg.labelField]);
      const label = raw.trim() === "" ? cfg.blank : raw;
      bars.push({ id: "r" + rowId(r, i), label, raw, value: v, rows: [r], n: 1, hl: isHlName(label) || (!!cfg.hlField && truthy(r[cfg.hlField])) });
    });
    return { bars, excluded };
  }
  const agg = AGGS.indexOf(cfg.agg) >= 0 ? cfg.agg : "count";
  const by = new Map();
  (data || []).forEach(r => {
    const raw = r[cfg.groupField] == null ? "" : String(r[cfg.groupField]);
    const label = raw.trim() === "" ? cfg.blank : raw;
    let g = by.get(label);
    if (!g) { g = { id: "g" + SEP + label, label, raw, rows: [], vals: [], hl: isHlName(label) }; by.set(label, g); bars.push(g); }
    g.rows.push(r);
    if (cfg.hlField && truthy(r[cfg.hlField])) g.hl = true;
    if (agg !== "count") { const v = numOf(r[cfg.valueField]); if (v == null) excluded++; else g.vals.push(v); }
  });
  const out = [];
  bars.forEach(g => {
    let v = null;
    if (agg === "count") v = g.rows.length;
    else if (g.vals.length) {
      if (agg === "sum") v = g.vals.reduce((a, b) => a + b, 0);
      else if (agg === "average") v = g.vals.reduce((a, b) => a + b, 0) / g.vals.length;
      else if (agg === "min") v = Math.min.apply(null, g.vals);
      else v = Math.max.apply(null, g.vals);
    }
    if (v == null) return; // every row in the group had no number: counted in excluded already
    out.push({ id: g.id, label: g.label, raw: g.raw, value: v, rows: g.rows, n: g.rows.length, hl: g.hl });
  });
  return { bars: out, excluded };
}
function mean(a) { return a.length ? a.reduce((x, y) => x + y, 0) / a.length : null; }
function median(a) {
  if (!a.length) return null;
  const s = a.slice().sort((x, y) => x - y), m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}
// { all, peers, median }: peers is the mean of the bars that aren't highlighted (all of them when none is).
function stats(bars) {
  const vals = bars.map(b => b.value), others = bars.filter(b => !b.hl).map(b => b.value);
  return { all: mean(vals), peers: others.length && others.length < vals.length ? mean(others) : mean(vals), median: median(vals) };
}
function sortBars(bars, order) {
  const byName = (a, b) => a.label < b.label ? -1 : a.label > b.label ? 1 : 0;
  const s = bars.slice();
  if (order === "asc") s.sort((a, b) => a.value - b.value || byName(a, b));
  else if (order === "label") s.sort(byName);
  else if (order === "none") { /* model order */ }
  else s.sort((a, b) => b.value - a.value || byName(a, b));
  return s;
}
// Ranks: by position for high-first or low-first, otherwise highest value = 1.
function ranks(sorted, order) {
  const r = new Map();
  const ranked = order === "asc" || order === "desc" ? sorted : sortBars(sorted, "desc");
  ranked.forEach((b, i) => r.set(b.id, i + 1));
  return r;
}
// The bars on show: the first n, then (optionally) highlighted bars beyond them.
// Returns { top, extra, hidden } (hidden = bars between the top n and the extras).
function pickShown(sorted, n, includeHl) {
  if (!(n > 0) || sorted.length <= n) return { top: sorted, extra: [], hidden: 0 };
  const top = sorted.slice(0, n), rest = sorted.slice(n), extra = includeHl ? rest.filter(b => b.hl) : [];
  return { top, extra, hidden: rest.length - extra.length };
}
function bandsOf(s) {
  let rows = [];
  for (let n = 1; n <= 5; n++) {
    const label = String(P.prop(s, "band" + n + "Label") || "").trim(); if (!label) break;
    const from = n === 1 ? -Infinity : Number(P.prop(s, "band" + n + "From"));
    rows.push({ label, from, colour: ROLES.indexOf(P.prop(s, "band" + n + "Colour")) >= 0 ? P.prop(s, "band" + n + "Colour") : "neutral" });
  }
  rows = rows.filter((r, i) => i === 0 || (P.prop(s, "band" + (i + 1) + "From") !== "" && isFinite(r.from)));
  // The band names and thresholds are the band properties (their defaults are in the schema).
  // With every band cleared, the bars are coloured as for highlight.
  if (!rows.length) return null;
  rows.sort((a, b) => a.from - b.from);
  rows[0].from = -Infinity;
  return rows;
}
function bandIndex(bands, v) { let k = 0; bands.forEach((b, i) => { if (v >= b.from) k = i; }); return k; }
// A number with prefix, suffix, decimal places and optional short form (12.5K).
function fmtNumber(v, o) {
  if (v == null || !isFinite(v)) return "";
  const dec = Math.max(0, Math.min(6, Math.round(o.dec || 0)));
  let t;
  try {
    t = o.compact && Math.abs(v) >= 1000
      ? new Intl.NumberFormat(undefined, { notation: "compact", maximumFractionDigits: Math.max(1, dec) }).format(Math.abs(v))
      : new Intl.NumberFormat(undefined, { minimumFractionDigits: o.compact ? 0 : dec, maximumFractionDigits: dec }).format(Math.abs(v));
  } catch (e) { t = Math.abs(v).toFixed(dec); }
  const neg = v < 0 && Number(Math.abs(v).toFixed(dec)) !== 0;
  return (neg ? "-" : "") + (o.prefix || "") + t + (o.suffix || "");
}
function fmtPct(f, dec) {
  if (f == null || !isFinite(f)) return "";
  const d = Math.max(0, Math.min(4, Math.round(dec || 0)));
  const x = Number((f * 100).toFixed(d));
  let t; try { t = new Intl.NumberFormat(undefined, { minimumFractionDigits: d, maximumFractionDigits: d }).format(Math.abs(x)); } catch (e) { t = Math.abs(x).toFixed(d); }
  return (x > 0 ? "+" : x < 0 ? "-" : "") + t + "%";
}
function csvCell(v) {
  if (v == null) return "";
  let t = String(v);
  if (typeof v === "string" && /^[=+\-@\t\r]/.test(t)) t = "'" + t; // text a spreadsheet would run as a formula
  return /[",\n\r]/.test(t) ? '"' + t.replace(/"/g, '""') + '"' : t;
}

let uid = 0;
["nxkit__benchmark", "benchmark"].forEach(CID => {
  skuid.componentType.register(CID, {
    ...styles,
    schema,

    init(c) {
      // sel: the selected bar's id. tip: the bar showing a tooltip. active: the bar that can be tabbed to.
      // ring: the bar with a keyboard focus ring. snap: rows seen while nothing was selected, so the chart
      // survives filtering the model it reads. applied: conditions currently on the filtered model.
      c._uid = ++uid;
      c._st = { w: 0, sel: null, selLabel: null, tip: null, active: null, ring: null, busy: false, err: null, snap: null, applied: [], el: null };
      c._sub = nx.subscribe("models.loaded", () => nx.redraw(c));
      c._sub2 = nx.subscribe("nxkit.filter.changed", () => setTimeout(() => nx.redraw(c), 50));
    },
    destroy(c) { nx.clearApplied(c._st); nx.unsubscribe(c._sub); nx.unsubscribe(c._sub2); try { if (c._st.ro) c._st.ro.disconnect(); } catch (e) { } try { if (c._st.onResize) window.removeEventListener("resize", c._st.onResize); } catch (e) { } },

    render(c, s, cpi, h) {
      const st = c._st;
      const wrap = kids => h("div", { key: "nx-bm-root", class: "nx-bm", afterCreate: track, afterUpdate: track }, kids);
      const msg = (key, cls) => wrap([h("div", { key: "msg", class: cls || "nx-bm-err" }, [P.txt(s, key)])]);

      const f = nx.findModel(s.model);
      if (!s.model || !f) return msg("textNoModel");
      const mode = P.prop(s, "mode") === "rows" ? "rows" : "group";
      const agg = AGGS.indexOf(P.prop(s, "aggregate")) >= 0 ? P.prop(s, "aggregate") : "count";
      const gF = P.prop(s, "groupField"), lF = P.prop(s, "labelField"), vF = P.prop(s, "valueField");
      if (mode === "group" && !gF) return msg("textNeedGroup");
      if (mode === "rows" && !lF) return msg("textNeedLabel");
      if ((mode === "rows" || agg !== "count") && !vF) return msg("textNeedValue");

      const clickAction = ["none", "list", "filter", "both"].indexOf(P.prop(s, "clickAction")) >= 0 ? P.prop(s, "clickAction") : "list";
      const clickable = clickAction !== "none";
      const target = clickAction === "filter" || clickAction === "both" ? nx.findModel(P.prop(s, "filterModel")) : null;
      const sameModel = !!target && target.model === f.model;

      // Rows: while the model this chart reads is itself filtered by a bar, keep the unfiltered rows.
      let data = nx.rows(f);
      if (!st.sel && !st.busy) st.snap = data.length ? data.slice() : null;
      else if (sameModel && st.snap) data = st.snap;

      const loading = f.model.isLoading === true || (typeof f.model.isLoading === "function" && f.model.isLoading());
      const title = P.prop(s, "title"), subtitle = P.prop(s, "subtitle");
      const head = [];
      if (title || subtitle) head.push(h("div", { key: "titles", class: "nx-bm-titles" }, [
        title ? h("div", { key: "t", class: "nx-bm-title" }, [title]) : null,
        subtitle ? h("div", { key: "s", class: "nx-bm-sub" }, [subtitle]) : null
      ]));
      if (!data.length) return wrap([head.length ? h("div", { key: "head", class: "nx-bm-head" }, head) : null, h("div", { key: "empty", class: "nx-bm-empty" }, [P.txt(s, loading ? "textLoading" : "textEmpty")])]);

      // ---- highlight ----
      const hlMode = ["none", "value", "field", "model"].indexOf(P.prop(s, "highlightMode")) >= 0 ? P.prop(s, "highlightMode") : "value";
      let hlNames = [];
      if (hlMode === "value") for (let n = 1; n <= 4; n++) { const v = String(P.prop(s, "hl" + n + "Value") || "").trim(); if (v) hlNames.push(norm(v)); }
      if (hlMode === "model") {
        const hm = nx.findModel(P.prop(s, "highlightModel")), hf = P.prop(s, "highlightModelField");
        const r0 = hm && hf ? nx.rows(hm)[0] : null;
        if (r0 && r0[hf] != null && String(r0[hf]).trim() !== "") hlNames = [norm(r0[hf])];
      }
      const blank = P.txt(s, "textBlank");
      const res = computeBars(data, { mode, groupField: gF, labelField: lF, valueField: vF, agg, blank, hlNames, hlField: hlMode === "field" ? P.prop(s, "highlightField") : "" });
      const noun = k => P.txt(s, k === 1 ? "textSingular" : "textPlural");
      if (!res.bars.length) return wrap([head.length ? h("div", { key: "head", class: "nx-bm-head" }, head) : null, h("div", { key: "empty", class: "nx-bm-empty" }, [P.txt(s, "textEmpty")]),
        res.excluded ? h("div", { key: "excluded", class: "nx-bm-note" }, [P.txt(s, "textExcluded", { count: res.excluded, noun: noun(res.excluded) })]) : null]);

      // ---- order, statistics, what is shown ----
      const order = ["desc", "asc", "label", "none"].indexOf(P.prop(s, "sortOrder")) >= 0 ? P.prop(s, "sortOrder") : "desc";
      const sorted = sortBars(res.bars, order), rank = ranks(sorted, order), total = sorted.length;
      const stat = stats(res.bars);
      const shown = pickShown(sorted, Math.round(P.num(s, "topN")), P.bool(s, "includeHighlighted"));
      const showList = shown.top.concat(shown.extra);
      const byId = new Map(res.bars.map(b => [b.id, b]));
      if (st.sel && !byId.get(st.sel)) { // the selected bar is gone (data changed): find it again by name, or drop it
        const again = res.bars.find(b => b.label === st.selLabel);
        st.sel = again ? again.id : null;
        if (!st.sel && st.applied.length && !st.busy) setTimeout(() => clear(true), 0); // and take its filter off
      }
      if (!st.active || !showList.some(b => b.id === st.active)) st.active = showList.length ? showList[0].id : null;

      // ---- formats ----
      const numOpt = { dec: P.num(s, "decimals"), prefix: P.prop(s, "prefix"), suffix: P.prop(s, "suffix"), compact: P.bool(s, "compactNumbers") };
      const fmt = v => fmtNumber(v, numOpt);
      const gapDec = P.num(s, "gapDecimals");
      const avgMode = ["none", "peers", "all"].indexOf(P.prop(s, "averageLine")) >= 0 ? P.prop(s, "averageLine") : "peers";
      const avgRef = avgMode === "all" ? stat.all : stat.peers; // the gap is measured against this
      const gapOf = v => avgRef != null && avgRef !== 0 ? (v - avgRef) / Math.abs(avgRef) : null;
      const diffText = v => avgRef == null ? "" : (v - avgRef > 0 ? "+" : "") + fmt(v - avgRef);
      const showGap = P.bool(s, "showGap"), showValues = P.bool(s, "showValues");
      const measure = P.prop(s, "valueLabel");
      const colourMode = P.prop(s, "colourMode") === "bands" ? "bands" : "highlight";
      const bands = colourMode === "bands" ? bandsOf(s) : null;

      // ---- reference lines ----
      const refs = [];
      if (avgMode !== "none" && avgRef != null) refs.push({ kind: "avg", v: avgRef, text: P.txt(s, avgMode === "all" ? "textAverageAll" : "textAveragePeers", { value: fmt(avgRef) }) });
      if (P.bool(s, "medianLine") && stat.median != null) refs.push({ kind: "med", v: stat.median, text: P.txt(s, "textMedian", { value: fmt(stat.median) }) });
      const tMode = P.prop(s, "targetMode");
      let tgt = null;
      if (tMode === "value") tgt = numOf(P.prop(s, "targetValue"));
      else if (tMode === "field") { const tm = nx.findModel(P.prop(s, "targetModel")), tf = P.prop(s, "targetField"); const r0 = tm && tf ? nx.rows(tm)[0] : null; tgt = r0 ? numOf(r0[tf]) : null; }
      if (tgt != null) refs.push({ kind: "tgt", v: tgt, text: P.txt(s, "textTarget", { value: fmt(tgt) }) });

      // ---- scale: zero is always on the axis ----
      let lo = 0, hi = 0;
      showList.forEach(b => { if (b.value < lo) lo = b.value; if (b.value > hi) hi = b.value; });
      refs.forEach(r => { if (r.v < lo) lo = r.v; if (r.v > hi) hi = r.v; });
      if (hi === lo) hi = lo + 1;
      const pos = v => Math.max(0, Math.min(1, (v - lo) / (hi - lo)));
      const r5 = x => Math.round(x * 100000) / 100000;
      // Room at the right of the track for the value labels, estimated from their length.
      const gapLabel = b => b.hl && showGap && gapOf(b.value) != null ? P.txt(s, "textGap", { gap: fmtPct(gapOf(b.value), gapDec), difference: diffText(b.value) }) : "";
      const compact = P.bool(s, "compact");
      const cw = compact ? 6.0 : 6.6;
      let G = 8;
      showList.forEach(b => { const t = (showValues ? fmt(b.value) : "") + (gapLabel(b) ? "  " + gapLabel(b) : ""); G = Math.max(G, t ? t.length * cw + 14 : 8); });
      G = Math.min(300, Math.round(G));
      const plot = f2 => "calc((100% - min(" + G + "px, 55%)) * " + r5(f2) + ")";
      const LW = ["25", "33", "40", "50"].indexOf(String(P.prop(s, "labelWidth"))) >= 0 ? Number(P.prop(s, "labelWidth")) : 33;
      const nameW = LW + "%";
      const zeroOn = lo < 0;

      const refSegs = (pre) => refs.map(r => h("span", { key: pre + r.kind, class: "nx-bm-ref nx-bm-ref-" + r.kind, "aria-hidden": "true", styles: { left: plot(pos(r.v)) } }, []))
        .concat(zeroOn ? [h("span", { key: pre + "zero", class: "nx-bm-zero", "aria-hidden": "true", styles: { left: plot(pos(0)) } }, [])] : []);

      const kids = [];
      // ---- line labels above the bars, stacked when they would overlap ----
      if (refs.length && P.bool(s, "lineLabels")) {
        const tw = Math.max(120, (st.w || 600) * (1 - LW / 100)), plotW = tw - Math.min(G, 0.55 * tw);
        const lines = [];
        const placed = refs.slice().sort((a, b) => a.v - b.v).map(r => {
          const w = r.text.length * 6.4 + 4, x = plotW * pos(r.v);
          const start = Math.max(0, Math.min(tw - w, x - w / 2));
          let line = 0;
          while (lines[line] && lines[line].some(o => start < o[1] + 8 && start + w > o[0] - 8)) line++;
          (lines[line] = lines[line] || []).push([start, start + w]);
          return { r, w, line };
        });
        const n = lines.length;
        kids.push(h("div", { key: "strip", class: "nx-bm-strip", "aria-hidden": "true" }, [
          h("span", { key: "pad", class: "nx-bm-name", styles: { width: nameW } }, []),
          h("span", { key: "tr", class: "nx-bm-striptrack", styles: { height: (n * 16 + 4) + "px" } }, refSegs("s").concat(placed.map(p => h("span", {
            key: "l" + p.r.kind, class: "nx-bm-rl" + (p.r.kind === "tgt" ? " nx-bm-rl-tgt" : ""),
            styles: { top: ((n - 1 - p.line) * 16) + "px", left: "clamp(0px, calc(" + plot(pos(p.r.v)) + " - " + Math.round(p.w / 2) + "px), calc(100% - " + Math.round(p.w) + "px))" }
          }, [p.r.text]))))
        ]));
      }

      // ---- bars ----
      const showRank = P.bool(s, "showRank");
      const tipOn = id => st.tip === id;
      const barEl = (b, idx) => {
        const v = b.value, f0 = pos(Math.min(0, v)), f1 = pos(Math.max(0, v)), fz = pos(0);
        const band = bands ? bands[bandIndex(bands, v)] : null;
        const fillCls = "nx-bm-fill" + (v < 0 ? " nx-bm-neg" : "") + (band ? " nx-bm-c-" + band.colour + (b.hl ? " nx-bm-hlring" : "") : (b.hl ? " nx-bm-hl" : "")) + (st.sel === b.id ? " nx-bm-sel" : "") + (st.sel && st.sel !== b.id ? " nx-bm-dim" : "");
        const gap = gapOf(v), gl = gapLabel(b);
        const aria = P.txt(s, "textBarLabel", {
          label: b.label, measure, value: fmt(v), rank: rank.get(b.id), total,
          gap: gap != null && (b.hl || showGap) && avgRef != null ? ", " + P.txt(s, "textGap", { gap: fmtPct(gap, gapDec), difference: diffText(v) }) : "",
          band: band ? ", " + band.label : "", highlighted: b.hl ? P.txt(s, "textHighlighted") : ""
        });
        const trackKids = refSegs("r").concat([
          h("span", { key: "f", class: fillCls, "aria-hidden": "true", styles: { left: plot(f0), width: plot(f1 - f0) } }, [])
        ]);
        // The value (and gap note) starts at the bar end. When a reference line falls where the note
        // would sit, the note moves just past the line (wrapping if it must); with no room there it
        // goes inside the bar end.
        let valStyles = null;
        if (showValues || gl) {
          const anchor = v < 0 ? fz : f1;
          const tw = Math.max(120, (st.w || 600) * (1 - LW / 100)), plotW = tw - Math.min(G, 0.55 * tw);
          const labW = ((showValues ? fmt(v) : "") + (gl ? "  " + gl : "")).length * cw + 14;
          const ax = anchor * plotW;
          const hits = refs.map(r => pos(r.v) * plotW).filter(x => x > ax - 2 && x < ax + labW);
          if (hits.length) {
            const past = Math.max.apply(null, hits) + 4;
            if (past + Math.min(labW, 60) <= tw) valStyles = { left: "calc(" + plot(anchor) + " + " + Math.round(past - ax) + "px)", maxWidth: "calc(100% - " + plot(anchor) + " - " + Math.round(past - ax) + "px)" };
            else if (v >= 0 && (f1 - f0) * plotW >= labW) valStyles = { right: "calc(100% - " + plot(f1) + ")", maxWidth: plot(f1 - f0) };
          }
          if (!valStyles) valStyles = { left: plot(anchor), maxWidth: "calc(100% - " + plot(anchor) + ")" };
        }
        if (showValues || gl) trackKids.push(h("span", { key: "v", class: "nx-bm-val" + (b.hl ? " nx-bm-valhl" : ""), "aria-hidden": "true", styles: valStyles }, [
          showValues ? fmt(v) : "", gl ? h("span", { key: "g", class: "nx-bm-gap" }, [gl]) : null
        ]));
        if (tipOn(b.id)) {
          const lines = [h("span", { key: "t1", class: "nx-bm-tip1" }, [b.label]),
            h("span", { key: "t2", class: "nx-bm-tipl" }, [P.txt(s, "textTipValue", { measure, value: fmt(v) })]),
            h("span", { key: "t3", class: "nx-bm-tipl" }, [P.txt(s, "textTipRank", { rank: rank.get(b.id), total })])];
          if (gap != null) lines.push(h("span", { key: "t4", class: "nx-bm-tipl" }, [P.txt(s, "textTipGap", { gap: fmtPct(gap, gapDec), difference: diffText(v), average: fmt(avgRef) })]));
          if (band) lines.push(h("span", { key: "t5", class: "nx-bm-tipl" }, [band.label]));
          if (mode === "group") lines.push(h("span", { key: "t6", class: "nx-bm-tipl" }, [P.txt(s, "textTipCount", { count: b.n, noun: noun(b.n) })]));
          const right = f1 > 0.55, up = idx >= Math.max(3, showList.length - 3);
          trackKids.push(h("span", { key: "tip", class: "nx-bm-tip" + (up ? " nx-bm-tipup" : ""), "aria-hidden": "true", styles: right ? { right: "calc(100% - " + plot(f1) + ")" } : { left: plot(f1) } }, lines));
        }
        // The rank sits inside the name, so it stays next to the first line when a long name wraps.
        const nameKids = [h("span", { key: "t", class: "nx-bm-nt" + (b.hl ? " nx-bm-hlname" : "") + (st.sel && st.sel !== b.id ? " nx-bm-dim" : "") }, [
          showRank ? h("span", { key: "k", class: "nx-bm-rank" }, [String(rank.get(b.id)) + "."]) : null, b.label])];
        const props = {
          key: clickable ? "b" : "d", class: "nx-bm-bar" + (clickable ? "" : " nx-bm-static") + (st.ring === b.id ? " nx-bm-focus" : "") + (st.sel === b.id ? " nx-bm-rowsel" : ""),
          "data-nxbm": b.id, tabindex: st.active === b.id ? "0" : "-1", "aria-label": aria,
          onmouseenter: () => showTip(b.id), onmouseleave: () => hideTip(b.id),
          onfocus: e => { st.active = b.id; st.ring = focusVisible(e) ? b.id : null; showTip(b.id); },
          onblur: () => { if (st.ring === b.id) st.ring = null; hideTip(b.id); }
        };
        if (clickable) { props.type = "button"; props["aria-pressed"] = st.sel === b.id ? "true" : "false"; props.onclick = () => choose(b); }
        else props.role = "img";
        return h("div", { key: "row" + SEP + b.id, class: "nx-bm-row", role: "listitem" }, [
          h(clickable ? "button" : "div", props, [
            h("span", { key: "n", class: "nx-bm-name", title: b.label, styles: { width: nameW } }, nameKids),
            h("span", { key: "tr", class: "nx-bm-track" }, trackKids)
          ])
        ]);
      };
      const rowsEls = shown.top.map((b, i) => barEl(b, i));
      if (shown.extra.length) {
        rowsEls.push(h("div", { key: "sep", class: "nx-bm-sep", role: "listitem" }, [
          h("span", { key: "pad", class: "nx-bm-name", styles: { width: nameW } }, []),
          h("span", { key: "t", class: "nx-bm-septext" }, [P.txt(s, "textMore", { n: shown.hidden })])
        ]));
        shown.extra.forEach((b, i) => rowsEls.push(barEl(b, shown.top.length + i)));
      }
      kids.push(h("div", { key: "bars", class: "nx-bm-bars", role: "list", "aria-label": title || P.txt(s, "textChart"), onkeydown: keydown }, rowsEls));

      // ---- header, legend, notes ----
      if (P.bool(s, "showExport")) head.push(h("button", { key: "export", type: "button", class: "nx-bm-btn", onclick: download }, [P.txt(s, "textExport")]));
      const out = [head.length ? h("div", { key: "head", class: "nx-bm-head" }, head) : null, h("div", { key: "chart", class: "nx-bm-chart" }, kids)];
      if (P.bool(s, "showLegend") && (refs.length || bands)) {
        const lg = [];
        if (bands) bands.forEach((b, i) => lg.push(h("span", { key: "b" + i, class: "nx-bm-lg" }, [h("span", { key: "sw", class: "nx-bm-sw nx-bm-c-" + b.colour, "aria-hidden": "true" }, []), h("span", { key: "t" }, [b.label + (i === 0 ? "" : " " + fmt(b.from) + "+")])])));
        refs.forEach(r => lg.push(h("span", { key: "l" + r.kind, class: "nx-bm-lg" }, [h("span", { key: "sw", class: "nx-bm-lline nx-bm-lk-" + r.kind, "aria-hidden": "true" }, []), h("span", { key: "t" }, [r.text])])));
        out.push(h("div", { key: "legend", class: "nx-bm-legend" }, lg));
      }
      if (res.excluded) out.push(h("div", { key: "excluded", class: "nx-bm-note" }, [P.txt(s, "textExcluded", { count: res.excluded, noun: noun(res.excluded) })]));
      if (st.err) out.push(h("div", { key: "ferr", class: "nx-bm-err", role: "alert" }, [st.err]));

      // ---- the selected bar ----
      if (st.sel) {
        const b = byId.get(st.sel);
        const vars = { label: b.label, value: fmt(b.value), count: b.rows.length, noun: noun(b.rows.length) };
        out.push(h("div", { key: "selbar", class: "nx-bm-selbar" }, [
          h("span", { key: "t" }, [P.txt(s, target ? "textFiltered" : "textSelected", vars)]),
          h("button", { key: "clear", type: "button", class: "nx-bm-clear", onclick: () => clear(true) }, [P.txt(s, "textClear")])
        ]));
        if (clickAction === "list" || clickAction === "both") {
          const tf = P.prop(s, "titleField") || (mode === "rows" ? lF : ""), max = Math.max(1, Math.round(P.num(s, "listMax")) || 25);
          const items = b.rows.slice(0, max).map((r, k) => {
            const t = tf ? r[tf] : null;
            return h("li", { key: "i" + rowId(r, k), class: "nx-bm-item" }, [t == null || t === "" ? P.txt(s, "textUntitled") : String(t)]);
          });
          if (b.rows.length > max) items.push(h("li", { key: "more", class: "nx-bm-more" }, [P.txt(s, "textListMore", { n: b.rows.length - max })]));
          out.push(h("ul", { key: "list", class: "nx-bm-list" }, items));
        }
      }
      st.clearFn = () => clear(true);
      return wrap(out);

      // ---------- interaction ----------
      function focusVisible(e) { try { return !!(e && e.target && e.target.matches(":focus-visible")); } catch (x) { return false; } }
      function showTip(id) { if (st.tip === id) return; st.tip = id; nx.redraw(c); }
      function hideTip(id) { if (st.tip !== id) return; st.tip = null; nx.redraw(c); }
      function track(el) {
        if (!el) return;
        st.el = el;
        const measureW = () => { const w = el.clientWidth || el.getBoundingClientRect().width; if (w && Math.abs(w - st.w) > 1) { st.w = w; nx.redraw(c); } };
        if (!el._nxObs) {
          el._nxObs = true;
          // A new chart element (after an empty or setup state): release the old observer first.
          if (st.ro) { try { st.ro.disconnect(); } catch (x) { } st.ro = null; }
          if (st.onResize) { try { window.removeEventListener("resize", st.onResize); } catch (x) { } st.onResize = null; }
          try { st.ro = new ResizeObserver(measureW); st.ro.observe(el); } catch (x) { st.onResize = measureW; window.addEventListener("resize", measureW); }
        }
        measureW();
      }
      function focusId(id) {
        if (!st.el) return;
        const el = Array.from(st.el.querySelectorAll("[data-nxbm]")).find(x => x.getAttribute("data-nxbm") === id);
        if (el) { st.active = id; try { el.focus(); } catch (x) { } }
      }
      function keydown(e) {
        const k = e.key;
        if (k === "Escape") { if (st.sel) { clear(true); e.preventDefault(); } return; }
        if (["ArrowUp", "ArrowDown", "Home", "End"].indexOf(k) < 0) return;
        const i = showList.findIndex(b => b.id === st.active); if (i < 0) return;
        e.preventDefault();
        const j = k === "Home" ? 0 : k === "End" ? showList.length - 1 : Math.max(0, Math.min(showList.length - 1, i + (k === "ArrowDown" ? 1 : -1)));
        st.ring = showList[j].id; focusId(showList[j].id); nx.redraw(c);
      }
      function choose(b) {
        if (st.busy) return; // a filter is still running: ignore the second click
        if (st.sel === b.id) return clear(true);
        st.sel = b.id; st.selLabel = b.label; st.err = null;
        if (target) filterTarget(b);
        announce(b);
        nx.redraw(c);
      }
      function clear(redraw) {
        const had = !!st.sel;
        st.sel = null; st.selLabel = null; st.err = null;
        if (st.applied.length) filterTarget(null);
        if (had) announce(null);
        if (redraw) nx.redraw(c);
      }
      function announce(b) {
        const ev = P.prop(s, "clickEvent");
        if (!ev) return;
        nx.publish(ev, b ? { component: "benchmark", label: b.label, value: b.value, rank: rank.get(b.id), highlighted: b.hl, count: b.rows.length } : { component: "benchmark", label: null });
      }
      // Put the selected bar's name on the model to filter, or take it off again.
      function filterTarget(b) {
        const t = nx.findModel(P.prop(s, "filterModel"));
        if (!t) return;
        const m = t.model, field = P.prop(s, "filterField") || (mode === "rows" ? lF : gF);
        const touched = [];
        try {
          if (b) {
            const cond = conditionFor(m, field, "nxkit_benchmark_" + field);
            if (!cond) throw new Error("condition");
            m.setCondition(cond, b.raw == null ? "" : String(b.raw)); m.activateCondition(cond); touched.push(cond);
          }
          st.applied.forEach(cond => { if (touched.indexOf(cond) < 0) { try { m.deactivateCondition(cond); } catch (e) { } } });
          st.applied = touched; st.appliedModel = m;
        } catch (e) { st.err = P.txt(s, "textError"); return; }
        st.busy = true;
        Promise.resolve(m.updateData()).then(() => {
          st.busy = false; nx.redraw(c);
          nx.publish("nxkit.filter.changed", { field, value: b ? b.raw : null });
        }, () => { st.busy = false; st.err = P.txt(s, "textError"); nx.redraw(c); });
      }
      // Every bar (not only those on show), in the chart's order, as a CSV file.
      function download() {
        const head2 = [P.txt(s, "textCsvRank"), P.txt(s, "textCsvName"), measure, P.txt(s, "textCsvHighlighted")].concat(bands ? [P.txt(s, "textCsvBand")] : []).concat([P.txt(s, "textCsvGap")]);
        const lines = [head2.map(csvCell).join(",")];
        sorted.forEach(b => {
          const g = gapOf(b.value);
          lines.push([rank.get(b.id), csvCell(b.label), Math.round(b.value * 1e6) / 1e6, csvCell(P.txt(s, b.hl ? "textYes" : "textNo"))]
            .concat(bands ? [csvCell(bands[bandIndex(bands, b.value)].label)] : [])
            .concat([g == null ? "" : Math.round(g * 1000) / 10]).join(","));
        });
        try {
          const blob = new Blob(["﻿" + lines.join("\r\n")], { type: "text/csv;charset=utf-8" });
          const a = document.createElement("a"); a.href = URL.createObjectURL(blob);
          a.download = (String(P.prop(s, "exportName") || "benchmark").replace(/[\\/:*?"<>|]+/g, "-") || "benchmark") + ".csv";
          document.body.appendChild(a); a.click(); a.remove();
          setTimeout(() => { try { URL.revokeObjectURL(a.href); } catch (x) { } }, 4000);
        } catch (e) { st.err = P.txt(s, "textError"); nx.redraw(c); }
      }
    },

    cpi: {
      // Clear the selected bar (and its filter) from code: cpi.clear().
      clear(c) { const st = c._st; if (st && st.clearFn) st.clearFn(); }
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

skuidModule.exports = { computeBars, stats, sortBars, ranks, pickShown, fmtNumber, fmtPct, csvCell, median };
