// NX Kit: heat table (nxkit__heattable)
//
// A general tabular heat map, computed in the browser from the loaded rows of any
// page model. Rows are grouped into a grid and each cell is coloured by its value:
//   matrix    row field x column field, each cell an aggregate (count, sum, average,
//             min, max). Date fields can be grouped by day, week, month, quarter, year.
//   cohort    a retention style triangle: rows are cohorts (the period of a cohort date),
//             columns are the periods since, cells are the percent of the cohort reached.
//   calendar  weeks across, weekdays down, one cell per day, with month labels.
// Colour scale: sequential (one colour role, light to strong), diverging (low, middle,
// high around a midpoint) or bands (thresholds, each with a colour). Colours are the
// design system's palette roles mixed with the page background in steps (see the styles
// file), and the text on each cell is picked for contrast.
// Select a cell and either (or both):
//   - the rows in it are listed underneath, and/or
//   - if a model to filter is set, that model gets conditions on the row and column
//     values (nxkit_heattable_<field>; date groups use _from and _to range conditions)
//     and is re-queried, so a table bound to it shows just those rows. Same approach as
//     the chip filter and the risk heat map. After each change nxkit.filter.changed is
//     published.
// Keyboard: arrow keys move between cells (Home and End go to the ends of a row),
// Enter or Space selects. Every cell is a button with a full accessible name.
// Every element carries a key (see nxcommon redraw note).

const styles = skuidRequire("heattable.styles.js");
const schema = skuidRequire("heattable.schema.js");
const nx = skuidRequire("nxcommon.js");
const P = nx.forSchema(schema);
// Numbered slot properties and the text property each one fills (see nxcommon withSlots).
const SLOT_RULES = [
  { p: "band", m: 6, k: ["From", "Colour", "Label"], o: [["bandThresholds", "list"], ["bandColours", "listAll:Colour,x"], ["bandLabels", "listAll:Label,x"]] },
  { p: "rowOrder", m: 12, k: ["Value"], o: [["rowOrder", "list"]] },
  { p: "columnOrder", m: 12, k: ["Value"], o: [["columnOrder", "list"]] },
  { p: "colour", m: 8, k: ["Value", "Colour"], o: [["colourMap", "map:Colour"]] },
  { p: "colourOrder", m: 8, k: ["Value"], o: [["colourOrder", "list"]] }
];

const SEP = "\u0001", OTHER = "\u0002other", BLANK = "\u0003blank", STEPS = 20;

// ---------- small helpers (pure) ----------
const fill = (t, vars) => { let x = String(t == null ? "" : t); Object.keys(vars || {}).forEach(k => { x = x.split("{" + k + "}").join(String(vars[k])); }); return x; };
const dayNum = d => Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000);
const fromDayNum = n => { const u = new Date(n * 86400000); return new Date(u.getUTCFullYear(), u.getUTCMonth(), u.getUTCDate()); };
const pad2 = n => (n < 10 ? "0" : "") + n;
const iso = d => d.getFullYear() + "-" + pad2(d.getMonth() + 1) + "-" + pad2(d.getDate());
const addMonths = (d, n) => new Date(d.getFullYear(), d.getMonth() + n, 1);
// Start of the week containing d. ws "mon" or "sun".
function weekStartOf(d, ws) { const back = ws === "sun" ? d.getDay() : (d.getDay() + 6) % 7; return nx.addDays(d, -back); }
function toNum(v) {
  if (v == null || v === "") return null;
  if (typeof v === "number") return isFinite(v) ? v : null;
  const n = Number(String(v).replace(/[,$\s]/g, ""));
  return isFinite(n) ? n : null;
}
// Words for dates and labels, from the text properties.
function words(s) {
  const list = k => String(P.prop(s, k) || "").split(",").map(x => x.trim());
  const months = list("textMonths"), days = list("textWeekdays");
  return {
    months: months.length >= 12 ? months : "Jan,Feb,Mar,Apr,May,Jun,Jul,Aug,Sep,Oct,Nov,Dec".split(","),
    days: days.length >= 7 ? days : "Mon,Tue,Wed,Thu,Fri,Sat,Sun".split(","),
    blank: P.txt(s, "textBlank"), other: P.txt(s, "textOther"), weekOf: P.prop(s, "textWeekOf"), quarter: P.prop(s, "textQuarter"), total: P.txt(s, "textTotal")
  };
}
// Weekday name for a date (names are Monday first).
const dayName = (T, d) => T.days[(d.getDay() + 6) % 7];
const shortDay = (T, d, yearLong) => d.getDate() + " " + T.months[d.getMonth()] + " " + (yearLong ? d.getFullYear() : String(d.getFullYear()).slice(-2));

// ---------- grouping ----------
// A row's value as a group: { key, label, full, raw, blank, start, end, kind }.
// Dates are grouped by day, week (starting Monday), month, quarter or year; null if the value is not a date.
function bucketFor(v, kind, T) {
  if (!kind || kind === "none") {
    const blank = v == null || String(v).trim() === "";
    const t = blank ? T.blank : String(v);
    return { key: blank ? BLANK : String(v), label: t, full: t, raw: v, blank: blank, kind: "none" };
  }
  const d = nx.toDay(v); if (!d) return null;
  const y = d.getFullYear(), m = d.getMonth(), yy = String(y).slice(-2);
  let start, end, key, label, full;
  if (kind === "day") { start = d; end = nx.addDays(d, 1); key = iso(d); label = shortDay(T, d); full = shortDay(T, d, true); }
  else if (kind === "week") { start = weekStartOf(d, "mon"); end = nx.addDays(start, 7); key = iso(start); label = shortDay(T, start); full = fill(T.weekOf, { date: shortDay(T, start, true) }); }
  else if (kind === "month") { start = new Date(y, m, 1); end = new Date(y, m + 1, 1); key = y + "-" + pad2(m + 1); label = T.months[m] + " " + yy; full = T.months[m] + " " + y; }
  else if (kind === "quarter") { const q = Math.floor(m / 3) + 1; start = new Date(y, (q - 1) * 3, 1); end = new Date(y, q * 3, 1); key = y + "-Q" + q; label = fill(T.quarter, { n: q, year: yy }); full = fill(T.quarter, { n: q, year: y }); }
  else { start = new Date(y, 0, 1); end = new Date(y + 1, 0, 1); key = String(y); label = String(y); full = String(y); }
  return { key, label, full, raw: v, blank: false, start, end, kind };
}
function advance(start, kind) {
  if (kind === "day") return nx.addDays(start, 1);
  if (kind === "week") return nx.addDays(start, 7);
  if (kind === "month") return addMonths(start, 1);
  if (kind === "quarter") return addMonths(start, 3);
  return new Date(start.getFullYear() + 1, 0, 1);
}

// ---------- aggregation ----------
const newAcc = () => ({ n: 0, vals: [], rows: [] });
function addRow(acc, r, valueField) {
  acc.n++; acc.rows.push(r);
  if (valueField) { const x = toNum(r[valueField]); if (x != null) acc.vals.push(x); }
}
// The value of an accumulator, or null when there is nothing to show.
function aggregate(acc, kind) {
  if (!acc || !acc.n) return null;
  if (!kind || kind === "count") return acc.n;
  const v = acc.vals; if (!v.length) return null;
  if (kind === "sum") return v.reduce((a, b) => a + b, 0);
  if (kind === "average") return v.reduce((a, b) => a + b, 0) / v.length;
  if (kind === "min") return Math.min.apply(null, v);
  if (kind === "max") return Math.max.apply(null, v);
  return acc.n;
}

// ---------- axes: ordering, limits, Other ----------
const cmpText = (a, b) => String(a).localeCompare(String(b), undefined, { numeric: true, sensitivity: "base" });
const norm = x => String(x == null ? "" : x).trim().toLowerCase();
function orderPos(item, order) {
  if (!order || !order.length) return Infinity;
  const names = [norm(item.key), norm(item.label), norm(item.full)];
  const i = order.findIndex(o => names.indexOf(norm(o)) >= 0);
  return i < 0 ? Infinity : i;
}
// entries: [{ item, acc }] per distinct value. Returns { items (display order), map (value key -> display key or null) }.
function buildAxis(entries, kind, sort, order, max, cfg, T) {
  const isDate = !!kind && kind !== "none";
  let list = entries.slice().sort((a, b) => (a.item.key < b.item.key ? -1 : a.item.key > b.item.key ? 1 : 0));
  if (isDate && list.length > 1) {
    // Continuous periods: months with no rows still get a place, so gaps are visible.
    const have = new Set(list.map(e => e.item.key)), out = [];
    let d = list[0].item.start; const last = list[list.length - 1].item.start;
    for (let guard = 0; d <= last && guard < 400; guard++) {
      const b = bucketFor(d, kind, T);
      out.push(have.has(b.key) ? list.find(e => e.item.key === b.key) : { item: b, acc: newAcc() });
      d = advance(d, kind);
    }
    if (d > last) list = out;
  }
  const total = e => { const v = aggregate(e.acc, cfg.aggregate); return v == null ? -Infinity : v; };
  const alpha = (a, b) => isDate ? (a.item.key < b.item.key ? -1 : a.item.key > b.item.key ? 1 : 0) : cmpText(a.item.label, b.item.label);
  const byTotal = dir => (a, b) => { const x = total(a), y = total(b); return x !== y ? (x > y ? -dir : dir) : alpha(a, b); };
  const sorter = sort === "total" ? byTotal(1) : sort === "totalAsc" ? byTotal(-1) : alpha;
  const cmp = (a, b) => {
    if (a.item.blank !== b.item.blank) return a.item.blank ? 1 : -1;
    const pa = orderPos(a.item, order), pb = orderPos(b.item, order);
    if (pa !== pb) return pa < pb ? -1 : 1;
    return sorter(a, b);
  };
  const map = new Map();
  let keep = list, other = null;
  if (max > 0 && list.length > max) {
    if (isDate) {
      keep = list.slice(-max);
      list.forEach(e => { if (keep.indexOf(e) < 0) map.set(e.item.key, null); });
    } else {
      const rank = list.slice().sort((a, b) => {
        const pa = orderPos(a.item, order), pb = orderPos(b.item, order);
        if (pa !== pb) return pa < pb ? -1 : 1;
        return b.acc.n - a.acc.n || cmpText(a.item.label, b.item.label);
      });
      keep = rank.slice(0, Math.max(1, max - 1));
      other = { key: OTHER, label: T.other, full: T.other, other: true, kind: "none" };
      list.forEach(e => { if (keep.indexOf(e) < 0) map.set(e.item.key, OTHER); });
    }
  }
  keep = keep.slice().sort(cmp);
  keep.forEach(e => map.set(e.item.key, e.item.key));
  const items = keep.map(e => e.item);
  if (other) items.push(other);
  return { items, map };
}

// ---------- matrix ----------
// cfg: { rowField, columnField, rowBucket, columnBucket, aggregate, valueField, rowSort, columnSort,
//        rowOrder[], columnOrder[], maxRows, maxColumns, T }
function computeMatrix(data, cfg) {
  const T = cfg.T; let skipped = 0;
  const prepared = [], rmap = new Map(), cmap = new Map();
  const entry = (map, b) => { let e = map.get(b.key); if (!e) { e = { item: b, acc: newAcc() }; map.set(b.key, e); } return e; };
  (data || []).forEach(r => {
    const rb = bucketFor(r[cfg.rowField], cfg.rowBucket, T), cb = bucketFor(r[cfg.columnField], cfg.columnBucket, T);
    if (!rb || !cb) { skipped++; return; }
    prepared.push([r, rb, cb]);
    addRow(entry(rmap, rb).acc, r, cfg.valueField); addRow(entry(cmap, cb).acc, r, cfg.valueField);
  });
  const ra = buildAxis([...rmap.values()], cfg.rowBucket, cfg.rowSort, cfg.rowOrder, cfg.maxRows, cfg, T);
  const ca = buildAxis([...cmap.values()], cfg.columnBucket, cfg.columnSort, cfg.columnOrder, cfg.maxColumns, cfg, T);
  const cells = new Map(), rowTot = new Map(), colTot = new Map(), grand = newAcc();
  const get = (m, k) => { let a = m.get(k); if (!a) { a = newAcc(); m.set(k, a); } return a; };
  prepared.forEach(p => {
    const rk = ra.map.get(p[1].key), ck = ca.map.get(p[2].key);
    if (rk == null || ck == null) return;
    addRow(get(cells, rk + SEP + ck), p[0], cfg.valueField); addRow(get(rowTot, rk), p[0], cfg.valueField);
    addRow(get(colTot, ck), p[0], cfg.valueField); addRow(grand, p[0], cfg.valueField);
  });
  return { rows: ra.items, cols: ca.items, cells, rowTot, colTot, grand, skipped };
}

// ---------- cohort ----------
const periodIndex = (d, period) => period === "week" ? (dayNum(weekStartOf(d, "mon")) - 4) / 7 : d.getFullYear() * 12 + d.getMonth();
const periodStart = (i, period) => period === "week" ? fromDayNum(i * 7 + 4) : new Date(Math.floor(i / 12), i % 12, 1);
// cfg: { cohortField, eventField, period, periods, base, cumulative, aggregate, valueField, asOf (Date), maxRows, T }
// Returns { cohorts: [{ idx, start, end, label, full, size, cells: [{ valid, n, count, base, pct, rows }] }], skipped, early }.
function computeCohort(data, cfg) {
  const T = cfg.T, N = Math.max(1, Math.min(60, Math.round(cfg.periods) || 12));
  const sum = cfg.aggregate === "sum" && !!cfg.valueField;
  const by = new Map(); let skipped = 0, early = 0;
  const cur = periodIndex(cfg.asOf, cfg.period);
  (data || []).forEach(r => {
    const cd = nx.toDay(r[cfg.cohortField]);
    if (!cd) { skipped++; return; }
    const ci = periodIndex(cd, cfg.period);
    let c = by.get(ci); if (!c) { c = { idx: ci, all: newAcc(), cells: [] }; for (let k = 0; k <= N; k++) c.cells.push(newAcc()); by.set(ci, c); }
    addRow(c.all, r, cfg.valueField);
    const ed = nx.toDay(r[cfg.eventField]);
    if (!ed) return;
    const off = periodIndex(ed, cfg.period) - ci;
    if (off < 0) { early++; return; }
    if (off <= N) addRow(c.cells[off], r, cfg.valueField);
  });
  let idxs = [...by.keys()].sort((a, b) => a - b);
  if (idxs.length) { const all = []; for (let i = idxs[0]; i <= idxs[idxs.length - 1] && all.length < 400; i++) all.push(i); idxs = all; }
  const max = cfg.maxRows > 0 ? cfg.maxRows : 0;
  if (max && idxs.length > max) idxs = idxs.slice(-max);
  const val = a => sum ? (a.vals.length ? a.vals.reduce((x, y) => x + y, 0) : 0) : a.n;
  const cohorts = idxs.map(i => {
    const c = by.get(i) || { idx: i, all: newAcc(), cells: Array.from({ length: N + 1 }, newAcc) };
    const start = periodStart(i, cfg.period), end = periodStart(i + 1, cfg.period);
    const size = val(c.all), base = cfg.base === "period0" ? val(c.cells[0]) : size;
    let run = 0, runRows = [];
    const cells = c.cells.map((a, k) => {
      const valid = i + k <= cur;
      const v = val(a);
      if (cfg.cumulative) { run += v; runRows = runRows.concat(a.rows); } else { run = v; runRows = a.rows; }
      return { valid, k, n: runRows.length, count: run, base, pct: valid && base > 0 ? run / base * 100 : null, rows: runRows };
    });
    const lab = cfg.period === "week" ? shortDay(T, start) : T.months[start.getMonth()] + " " + String(start.getFullYear()).slice(-2);
    const full = cfg.period === "week" ? fill(T.weekOf, { date: shortDay(T, start, true) }) : T.months[start.getMonth()] + " " + start.getFullYear();
    return { idx: i, key: iso(start), start, end, label: lab, full, size, n: c.all.n, rows: c.all.rows, cells };
  });
  return { cohorts, N, skipped, early };
}

// ---------- calendar ----------
// cfg: { dateField, aggregate, valueField, from (Date), to (Date), ws }
function computeCalendar(data, cfg) {
  let from = cfg.from, to = cfg.to; if (from > to) { const x = from; from = to; to = x; }
  const days = new Map(); let skipped = 0;
  (data || []).forEach(r => {
    const d = nx.toDay(r[cfg.dateField]);
    if (!d) { skipped++; return; }
    if (d < from || d > to) return;
    const k = iso(d); let a = days.get(k); if (!a) { a = newAcc(); days.set(k, a); }
    addRow(a, r, cfg.valueField);
  });
  const first = weekStartOf(from, cfg.ws);
  const weeks = Math.min(160, Math.floor((dayNum(to) - dayNum(first)) / 7) + 1);
  return { days, from, to, first, weeks, skipped };
}

// ---------- colour scale ----------
// cfg: { scale, role, low, mid, high, midpoint, reverse, min, max, bands: [{ from, role }] }
function makeScale(cfg) {
  const lo = cfg.min, hi = cfg.max;
  const step = t => Math.max(0, Math.min(STEPS, Math.round(t * STEPS)));
  const cls = (role, k) => "nx-ht-s-" + role + "-" + k;
  if (cfg.scale === "bands" && cfg.bands.length) {
    const b = cfg.bands;
    return v => {
      let i = 0; for (let j = 0; j < b.length; j++) if (v >= b[j].from) i = j;
      return cls(cfg.reverse ? b[b.length - 1 - i].role : b[i].role, STEPS);
    };
  }
  if (cfg.scale === "diverging") {
    const mid = cfg.midpoint != null ? cfg.midpoint : (lo + hi) / 2;
    const span = Math.max(hi - mid, mid - lo) || 1;
    return v => {
      let d = (v - mid) / span; if (cfg.reverse) d = -d;
      const k = step(Math.abs(d));
      return k === 0 ? cls(cfg.mid, 2) : cls(d < 0 ? cfg.low : cfg.high, k);
    };
  }
  return v => { let t = hi > lo ? (v - lo) / (hi - lo) : (v ? 1 : 0); t = Math.max(0, Math.min(1, t)); if (cfg.reverse) t = 1 - t; return cls(cfg.role, step(t)); };
}

// ---------- number formatting ----------
function fmtNum(v, decimals) {
  if (v == null || !isFinite(v)) return "";
  const d = decimals == null ? (Number.isInteger(v) ? 0 : (Math.abs(v) < 1 ? 2 : 1)) : decimals;
  const fixed = Math.abs(v).toFixed(d), parts = fixed.split(".");
  parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return (v < 0 && Number(fixed) !== 0 ? "-" : "") + parts.join(".");
}

// ---------- CSV ----------
function csvCell(v) {
  if (v == null) return "";
  let t = String(v);
  if (typeof v === "string" && /^[=+\-@\t\r]/.test(t)) t = "'" + t; // text that a spreadsheet would run as a formula
  return /[",\n\r]/.test(t) ? '"' + t.replace(/"/g, '""') + '"' : t;
}
function toCsv(rows) { return rows.map(r => r.map(csvCell).join(",")).join("\r\n"); }
function download(name, text) {
  try {
    const url = URL.createObjectURL(new Blob(["﻿" + text], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a"); a.href = url; a.download = name || "heat-table.csv"; a.style.display = "none";
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    setTimeout(() => { try { URL.revokeObjectURL(url); } catch (e) { } }, 1000);
  } catch (e) { }
}

// ---------- filtering another model (as the chip filter does) ----------
function conditionFor(model, field, name, op, quote) {
  let cond = null;
  try { cond = model.getConditionByName(name); } catch (e) { }
  if (!cond) {
    model.addCondition({ type: "fieldvalue", field, operator: op, value: "", name, encloseValueInQuotes: quote, inactive: true });
    try { cond = model.getConditionByName(name); } catch (e) { }
    try { model.deactivateCondition(cond); } catch (e) { }
  }
  return cond;
}
// Conditions that pick one axis value: a plain value, or a date range for a group.
function axisConds(item, field) {
  if (!item || item.other || item.blank || !field) return null;
  // Date ranges use Skuid's "gte" and "lt" operators, with the date not in quotes.
  if (item.start) return [{ field, op: "gte", value: iso(item.start), name: "nxkit_heattable_" + field + "_from", quote: false }, { field, op: "lt", value: iso(item.end), name: "nxkit_heattable_" + field + "_to", quote: false }];
  return [{ field, op: "=", value: String(item.raw), name: "nxkit_heattable_" + field, quote: typeof item.raw !== "number" }];
}

let uid = 0; // makes DOM ids unique when a page has several heat tables
["nxkit__heattable", "heattable"].forEach(CID => {
  skuid.componentType.register(CID, {
    ...styles,
    schema,

    init(c) {
      // sel: id of the selected cell or null. tip: { id, x, top, bottom } or null. focus: id that holds the tab stop.
      // snap: the rows seen while nothing was selected, so counts survive filtering the model the grid itself reads.
      // applied: the conditions currently on the filtered model.
      c._uid = ++uid;
      c._st = { sel: null, tip: null, focus: null, busy: false, err: null, snap: null, applied: [] };
      c._sub = nx.subscribe("models.loaded", () => nx.redraw(c));
    },
    destroy(c) { nx.clearApplied(c._st); nx.unsubscribe(c._sub); },

    // Every element carries a key (see nxcommon redraw note).
    render(c, s, cpi, h) {
      s = nx.withSlots(s, SLOT_RULES);
      const st = c._st;
      const wrap = kids => h("div", { key: "nx-ht-root", class: "nx-ht" + (P.bool(s, "compact") ? " nx-ht-compact" : "") }, kids);
      const msg = key => wrap([h("div", { key: "err", class: "nx-ht-err" }, [P.txt(s, key)])]);

      const f = nx.findModel(s.model);
      if (!s.model || !f) return msg("textNoModel");
      const layout = ["cohort", "calendar"].indexOf(P.prop(s, "layout")) >= 0 ? P.prop(s, "layout") : "matrix";
      const F = k => P.prop(s, k) || "";
      if (layout === "matrix" && (!F("rowField") || !F("columnField"))) return msg("textNeedMatrix");
      if (layout === "cohort" && (!F("cohortDateField") || !F("eventDateField"))) return msg("textNeedCohort");
      if (layout === "calendar" && !F("dateField")) return msg("textNeedCalendar");

      const target = nx.findModel(P.prop(s, "targetModel"));
      const sameModel = !!target && target.model === f.model;
      let data = nx.rows(f);
      // Rows: while another model is filtered (and it is the one the grid reads), keep the unfiltered rows
      // so the cells do not shrink to the selected one.
      if (!st.sel && !st.busy) st.snap = data.length ? data.slice() : null;
      else if (sameModel && st.snap) data = st.snap;

      const loading = f.model.isLoading === true || (typeof f.model.isLoading === "function" && f.model.isLoading());
      const title = F("title");
      const T = words(s);
      const agg = ["sum", "average", "min", "max"].indexOf(F("aggregate")) >= 0 && F("valueField") ? F("aggregate") : "count";
      const measureName = P.txt(s, { count: "textCount", sum: "textSum", average: "textAverage", min: "textMin", max: "textMax" }[agg]);
      const noun = k => P.txt(s, k === 1 ? "textSingular" : "textPlural");
      const decRaw = String(F("decimals")).trim(), decimals = decRaw !== "" && isFinite(Number(decRaw)) ? Math.max(0, Math.min(6, Math.round(Number(decRaw)))) : null;
      const pfx = agg === "count" ? "" : F("valuePrefix"), sfx = agg === "count" ? "" : F("valueSuffix");
      const money = v => { if (v == null) return ""; const t = fmtNum(v, decimals); return t.charAt(0) === "-" ? "-" + pfx + t.slice(1) + sfx : pfx + t + sfx; };
      const pctText = v => v == null ? "" : P.txt(s, "textPercent", { n: fmtNum(v, decimals == null ? 0 : decimals) });
      const showTotals = P.bool(s, "showTotals");

      const head = [];
      if (title) head.push(h("span", { key: "title", class: "nx-ht-title" }, [title]));
      if (P.bool(s, "showExport")) head.push(h("button", { key: "export", type: "button", class: "nx-ht-export", onclick: () => doExport() }, [P.txt(s, "textExport")]));
      const header = head.length ? h("div", { key: "head", class: "nx-ht-head" }, head) : null;
      if (!data.length) return wrap([header, h("div", { key: "empty", class: "nx-ht-empty" }, [P.txt(s, loading ? "textLoading" : "textEmpty")])]);

      // ---------- build the grid model: G ----------
      // G.rows / G.cols: headings. G.body[r][k]: a cell or null. G.rowTot / G.colTot / G.grand: totals (or null).
      // A cell: { id, state ("data" or "empty"), n, text, num (number the colour is picked from, or null),
      //           rows (the records), rowL, colL, valText (for the tooltip and the accessible name), filter (a function or null) }
      const G = { rows: [], cols: [], body: [], rowTot: null, colTot: null, grand: null, skipped: 0, colHeadTitle: "", scaleRange: null, pctScale: false, cal: null };
      const asOf = nx.asOf(F("asOf"));
      const display = F("cellDisplay") || "auto";
      const cellMode = display === "auto" ? (layout === "calendar" ? "none" : "value") : display;
      const targetRowField = F("targetRowField"), targetColField = F("targetColumnField");
      let exportRows = [];

      if (layout === "matrix") {
        const cfg = {
          rowField: F("rowField"), columnField: F("columnField"), rowBucket: F("rowBucket") || "none", columnBucket: F("columnBucket") || "none",
          aggregate: agg, valueField: F("valueField"), rowSort: F("rowSort") || "alpha", columnSort: F("columnSort") || "alpha",
          rowOrder: P.list(s, "rowOrder"), columnOrder: P.list(s, "columnOrder"), maxRows: Math.round(P.num(s, "maxRows")), maxColumns: Math.round(P.num(s, "maxColumns")), T
        };
        const m = computeMatrix(data, cfg);
        G.skipped = m.skipped; G.rows = m.rows; G.cols = m.cols;
        const grandV = aggregate(m.grand, agg);
        const rowTv = k => aggregate(m.rowTot.get(k), agg), colTv = k => aggregate(m.colTot.get(k), agg);
        const rField = targetRowField || cfg.rowField, cField = targetColField || cfg.columnField;
        const mk = (id, rowItem, colItem, acc, shownDenom) => {
          const n = acc ? acc.n : 0, v = acc ? aggregate(acc, agg) : null;
          let text = "", num = v;
          if (n && v != null) {
            const denom = shownDenom === undefined ? null : shownDenom;
            if (cellMode === "value" || denom == null) text = money(v);
            else if (cellMode !== "none") { const pc = denom ? v / denom * 100 : null; text = pctText(pc); if (F("colourBy") === "shown") num = pc; }
            if (cellMode === "none") text = "";
          }
          const conds = () => {
            const a = rowItem ? axisConds(rowItem, rField) : [], b = colItem ? axisConds(colItem, cField) : [];
            return a && b ? a.concat(b) : null;
          };
          return { id, state: n && v != null ? "data" : "empty", n, text, num: n && v != null ? num : null, rows: acc ? acc.rows : [], rowL: rowItem ? rowItem.full : T.total, colL: colItem ? colItem.full : T.total, valText: v == null ? "" : money(v), measure: measureName, filter: conds, raw: v };
        };
        G.body = m.rows.map(ri => m.cols.map(ci => {
          const denom = cellMode === "percentRow" ? rowTv(ri.key) : cellMode === "percentColumn" ? colTv(ci.key) : cellMode === "percentTotal" ? grandV : null;
          return mk(ri.key + SEP + ci.key, ri, ci, m.cells.get(ri.key + SEP + ci.key), denom);
        }));
        if (showTotals) {
          const tot = (id, ri, ci, acc) => { const x = mk(id, ri, ci, acc, null); x.total = true; x.num = null; return x; };
          G.rowTot = m.rows.map(ri => tot(ri.key + SEP + "*", ri, null, m.rowTot.get(ri.key)));
          G.colTot = m.cols.map(ci => tot("*" + SEP + ci.key, null, ci, m.colTot.get(ci.key)));
          G.grand = tot("*" + SEP + "*", null, null, m.grand); G.grand.grand = true;
        }
        G.pctScale = cellMode.indexOf("percent") === 0 && F("colourBy") === "shown";
        exportRows = [[F("rowTitle") || F("rowField")].concat(m.cols.map(x => x.full), showTotals ? [T.total] : [])]
          .concat(m.rows.map((ri, i) => [ri.full].concat(G.body[i].map(x => x.raw == null ? "" : x.raw), showTotals ? [G.rowTot[i].raw == null ? "" : G.rowTot[i].raw] : [])));
        if (showTotals) exportRows.push([T.total].concat(G.colTot.map(x => x.raw == null ? "" : x.raw), [G.grand.raw == null ? "" : G.grand.raw]));
      } else if (layout === "cohort") {
        const period = F("cohortPeriod") === "week" ? "week" : "month";
        const cm = computeCohort(data, {
          cohortField: F("cohortDateField"), eventField: F("eventDateField"), period, periods: P.num(s, "cohortPeriods"), base: F("cohortBase"), cumulative: P.bool(s, "cohortCumulative"),
          aggregate: agg === "sum" ? "sum" : "count", valueField: F("valueField"), asOf, maxRows: Math.round(P.num(s, "maxRows")), T
        });
        G.skipped = cm.skipped; G.pctScale = true;
        const offText = k => P.txt(s, period === "week" ? "textOffsetWeek" : "textOffsetMonth", { n: k });
        G.rows = cm.cohorts.map(x => ({ key: x.key, label: x.label, full: x.full }));
        G.cols = Array.from({ length: cm.N + 1 }, (_, k) => ({ key: String(k), label: offText(k), full: offText(k) }));
        const rField = targetRowField || F("cohortDateField"), cField = targetColField || F("eventDateField");
        const sumMode = agg === "sum";
        G.body = cm.cohorts.map(co => co.cells.map((cell, k) => {
          if (!cell.valid) return null;
          const has = cell.pct != null;
          const valText = has ? P.txt(s, "textCohortValue", { pct: pctText(cell.pct), count: sumMode ? money(cell.count) : fmtNum(cell.count, 0), base: sumMode ? money(cell.base) : fmtNum(cell.base, 0) }) : "";
          const conds = () => {
            const a = axisConds({ start: co.start, end: co.end }, rField);
            if (!a) return null;
            const from = P.bool(s, "cohortCumulative") ? co.start : periodStart(co.idx + k, period), to = periodStart(co.idx + k + 1, period);
            const b = axisConds({ start: from, end: to }, cField);
            return b ? a.concat(b) : null;
          };
          return { id: co.key + SEP + k, state: has ? "data" : "empty", n: cell.n, text: has && cellMode !== "none" ? pctText(cell.pct) : "", num: has ? cell.pct : null, rows: cell.rows, rowL: co.full, colL: offText(k), valText, measure: P.txt(s, "textCohortMeasure"), filter: conds, raw: has ? Math.round(cell.pct * 100) / 100 : null };
        }));
        if (showTotals) {
          G.extraTitle = P.txt(s, "textCohortSize");
          G.rowTot = cm.cohorts.map(co => ({ id: co.key + SEP + "*", state: "data", total: true, n: co.n, text: sumMode ? money(co.size) : fmtNum(co.size, 0), num: null, rows: co.rows, rowL: co.full, colL: G.extraTitle, valText: sumMode ? money(co.size) : fmtNum(co.size, 0), measure: G.extraTitle, raw: co.size, filter: () => axisConds({ start: co.start, end: co.end }, rField) }));
        }
        exportRows = [[F("rowTitle") || F("cohortDateField"), P.txt(s, "textCohortSize")].concat(G.cols.map(x => x.full))]
          .concat(cm.cohorts.map((co, i) => [co.full, co.size].concat(G.body[i].map(x => x ? (x.raw == null ? "" : x.raw) : ""))));
      } else {
        const toDate = nx.toDay(F("calendarTo")) || asOf;
        const months = Math.max(1, Math.min(36, Math.round(P.num(s, "calendarMonths")) || 12));
        const fromDate = nx.toDay(F("calendarFrom")) || addMonths(toDate, -(months - 1));
        const ws = F("weekStart") === "sun" ? "sun" : "mon";
        const cal = computeCalendar(data, { dateField: F("dateField"), aggregate: agg, valueField: F("valueField"), from: fromDate, to: toDate, ws });
        G.skipped = cal.skipped; G.cal = cal;
        const rField = targetRowField || F("dateField");
        // Week columns: the label of each is blank; month names sit above the first week of each month.
        G.cols = Array.from({ length: cal.weeks }, (_, w) => ({ key: iso(nx.addDays(cal.first, w * 7)), label: "", full: "" }));
        const order = ws === "sun" ? [6, 0, 1, 2, 3, 4, 5] : [0, 1, 2, 3, 4, 5, 6];
        G.rows = order.map(i => ({ key: String(i), label: T.days[i], full: T.days[i] }));
        const tiny = (Math.round(P.num(s, "cellSize")) || 14) < 24;
        if (tiny) G.rows.forEach((r, i) => { if (i % 2 === 1) r.label = ""; });
        G.body = G.rows.map((_, d) => G.cols.map((__, w) => {
          const day = nx.addDays(cal.first, w * 7 + d);
          if (day < cal.from || day > cal.to) return null;
          const acc = cal.days.get(iso(day)), n = acc ? acc.n : 0, v = aggregate(acc, agg);
          const full = dayName(T, day) + " " + shortDay(T, day, true);
          return { id: iso(day), state: n && v != null ? "data" : "empty", n, text: n && v != null && cellMode !== "none" ? money(v) : "", num: n && v != null ? v : null, rows: acc ? acc.rows : [], rowL: full, colL: "", valText: v == null ? "" : money(v), measure: measureName, filter: () => axisConds({ start: day, end: nx.addDays(day, 1) }, rField), raw: v };
        }));
        const months2 = []; let last = -1;
        G.cols.forEach((col, w) => {
          const first = nx.addDays(cal.first, w * 7), d0 = first < cal.from ? cal.from : first;
          if (d0.getMonth() !== last) { months2.push({ w, label: T.months[d0.getMonth()] }); last = d0.getMonth(); }
        });
        months2.forEach((x, i) => { x.span = (i + 1 < months2.length ? months2[i + 1].w : G.cols.length) - x.w; if (x.span < 2) x.label = ""; });
        G.monthLabels = months2;
        exportRows = [[F("dateField"), measureName]];
        for (let d = cal.from; d <= cal.to; d = nx.addDays(d, 1)) { const a = cal.days.get(iso(d)); exportRows.push([iso(d), a ? (aggregate(a, agg) == null ? "" : aggregate(a, agg)) : (agg === "count" || agg === "sum" ? 0 : "")]); }
      }

      // ---------- colour scale ----------
      const cells = [];
      G.body.forEach(r => r.forEach(x => { if (x) cells.push(x); }));
      const byId = {}; const addId = x => { if (x) byId[x.id] = x; };
      cells.forEach(addId); (G.rowTot || []).forEach(addId); (G.colTot || []).forEach(addId); addId(G.grand);
      const nums = cells.map(x => x.num).filter(v => v != null && isFinite(v));
      let lo = nums.length ? Math.min.apply(null, nums) : 0, hi = nums.length ? Math.max.apply(null, nums) : 1;
      const scale = F("scale") || "sequential";
      const additive = (agg === "count" || agg === "sum") && !G.pctScale;
      if (scale === "sequential" && additive && lo > 0) lo = 0;
      if (G.pctScale && layout === "cohort") { lo = 0; hi = 100; }
      const optNum = k => { const t = String(F(k)).trim(); return t !== "" && isFinite(Number(t)) ? Number(t) : null; };
      if (optNum("scaleMin") != null) lo = optNum("scaleMin");
      if (optNum("scaleMax") != null) hi = optNum("scaleMax");
      const roleOk = r => ["primary", "error", "orange", "warning", "success", "neutral"].indexOf(r) >= 0;
      const role = (r, d) => roleOk(r) ? r : d;
      const thr = String(F("bandThresholds")).split(",").map(x => x.trim()).filter(x => x !== "");
      const cols = String(F("bandColours")).split(",").map(x => x.trim()), labs = String(F("bandLabels")).split(",").map(x => x.trim());
      const defaults = ["success", "warning", "orange", "error", "primary", "neutral"];
      const bands = thr.map((t, i) => ({ from: Number(t), role: role(cols[i], defaults[i % defaults.length]), label: labs[i] || "" })).filter(b => isFinite(b.from)).sort((a, b) => a.from - b.from);
      const scaleCfg = {
        scale, min: lo, max: hi, reverse: P.bool(s, "reverseScale"), role: role(F("scaleColour"), "primary"), low: role(F("divergeLow"), "primary"), mid: role(F("divergeMid"), "neutral"), high: role(F("divergeHigh"), "error"),
        midpoint: optNum("midpoint"), bands
      };
      const colourOf = makeScale(scaleCfg);

      // ---------- colour by status, or a scale of its own for each row or column ----------
      // colourField: cell colour is the colour of one status among the cell's rows (the worst, or the latest
      // by date), taken from colourMap (Value=colour, best first); the number in the cell is unchanged.
      // scaleScope row or column: each cell is placed between the smallest and largest cell of its own row or
      // column (matrix layout, sequential and diverging scales), so rows in different units each use the
      // whole colour range.
      const statusField = F("colourField"), statusOn = !!statusField;
      const cmap = String(F("colourMap")).split(",").map(x => x.trim()).filter(Boolean).map(x => { const k = x.indexOf("="); return k < 0 ? null : { name: x.slice(0, k).trim(), role: role(x.slice(k + 1).trim(), "neutral") }; }).filter(x => x && x.name);
      const roleOfStatus = {}; cmap.forEach(x => { roleOfStatus[norm(x.name)] = x.role; });
      const worstFirst = (P.list(s, "colourOrder").length ? P.list(s, "colourOrder") : cmap.map(x => x.name).reverse()).map(norm);
      const statusRank = name => { const i = worstFirst.indexOf(norm(name)); return i < 0 ? Infinity : i; };
      const pickLatest = F("colourPick") === "latest";
      const dateFieldFor = F("colourDateField") || (layout === "calendar" ? F("dateField") : layout === "cohort" ? F("eventDateField") : (F("columnBucket") || "none") !== "none" ? F("columnField") : (F("rowBucket") || "none") !== "none" ? F("rowField") : "");
      const NO_STATUS = "nx-ht-s-neutral-5";
      let sawNoStatus = false;
      if (statusOn) cells.forEach(x => {
        if (x.state !== "data") return;
        let best = null;
        x.rows.forEach((r, i) => {
          const raw = r[statusField], name = raw == null ? "" : String(raw).trim(); if (name === "") return;
          const rk = statusRank(name);
          if (pickLatest) { const d = dateFieldFor ? nx.toDay(r[dateFieldFor]) : null, tm = d ? d.getTime() : -Infinity; if (!best || tm >= best.tm) best = { name, tm, rk }; }
          else if (!best || rk < best.rk) best = { name, rk };
        });
        x.status = best ? best.name : "";
        x.statusCls = best && roleOfStatus[norm(best.name)] ? "nx-ht-s-" + roleOfStatus[norm(best.name)] + "-" + STEPS : NO_STATUS;
        if (x.statusCls === NO_STATUS) sawNoStatus = true;
      });
      const scopeProp = F("scaleScope") === "row" ? "row" : F("scaleScope") === "column" ? "column" : "all";
      const scope = layout === "matrix" && scale !== "bands" && !statusOn ? scopeProp : "all";
      const scopeScales = {};
      if (scope !== "all") {
        const groups = {};
        G.body.forEach((rw, i) => rw.forEach((x, j) => { if (x && x.num != null && isFinite(x.num)) (groups[scope === "row" ? i : j] = groups[scope === "row" ? i : j] || []).push(x.num); }));
        Object.keys(groups).forEach(k => {
          let a = Math.min.apply(null, groups[k]), b = Math.max.apply(null, groups[k]);
          if (a === b) { a -= 1; b += 1; } // one value (or all the same) in the line: the middle of the colours
          scopeScales[k] = makeScale(Object.assign({}, scaleCfg, { min: a, max: b, midpoint: null }));
        });
      }
      const cellColour = (x, gi, gj) => statusOn && x.statusCls ? x.statusCls : scope !== "all" && scopeScales[scope === "row" ? gi : gj] ? scopeScales[scope === "row" ? gi : gj](x.num) : colourOf(x.num);

      // ---------- grid ----------
      // Sizes: wide enough for the longest word in a heading, so words never break mid-word.
      const compact = P.bool(s, "compact");
      const userW = Math.round(P.num(s, "cellSize")) || 0;
      const calendar = layout === "calendar";
      const longest = G.cols.reduce((m, x) => Math.max(m, ...String(x.label).split(/\s+/).map(w => w.length)), 0);
      const cw = calendar ? (userW || 14) : Math.min(140, Math.max(userW || (compact ? 44 : 56), Math.ceil(longest * (compact ? 6 : 6.6)) + 10));
      const ch = calendar ? cw : Math.min(compact ? 34 : 44, Math.max(compact ? 22 : 28, Math.round(cw * 0.6)));
      const nr = G.rows.length, nc = G.cols.length;
      const extraCol = !!G.rowTot, extraRow = !!G.colTot;
      const colTitle = F("columnTitle");
      const hRow = (colTitle ? 1 : 0) + 1; // grid row holding the column headings (month names on a calendar)
      const r0 = hRow + 1; // first body grid row (1-based)
      const fs = compact ? { fontSize: "11px" } : {};
      const kids = [];
      const pos = (gr, gc) => ({ gridRow: String(gr), gridColumn: String(gc) });
      if (colTitle) kids.push(h("div", { key: "ctitle", class: "nx-ht-caption", "aria-hidden": "true", styles: { gridRow: "1", gridColumn: "2 / span " + (nc + (extraCol ? 1 : 0)) } }, [colTitle]));
      kids.push(h("div", { key: "corner", class: "nx-ht-corner", "aria-hidden": "true", styles: pos(hRow, 1) }, [F("rowTitle")]));
      if (calendar) {
        (G.monthLabels || []).forEach((x, i) => kids.push(h("div", { key: "mo" + i, class: "nx-ht-month", "aria-hidden": "true", styles: Object.assign({ gridRow: String(hRow), gridColumn: (x.w + 2) + " / span " + x.span }, fs) }, [x.label])));
      } else {
        G.cols.forEach((x, j) => kids.push(h("div", { key: "ch" + j, class: "nx-ht-colh", "aria-hidden": "true", styles: Object.assign(pos(hRow, j + 2), fs), title: x.full }, [x.label])));
        if (extraCol) kids.push(h("div", { key: "cht", class: "nx-ht-colt", "aria-hidden": "true", styles: pos(hRow, nc + 2) }, [G.extraTitle || T.total]));
      }
      // Cell positions for keyboard navigation.
      const nav = {}, where = {};
      const domId = (gi, gj) => "nx-ht-" + c._uid + "-" + gi + "-" + gj;
      const tabStop = st.focus && byId[st.focus] && byId[st.focus].state === "data" ? st.focus : (cells.concat(G.rowTot || [], G.colTot || []).find(x => x.state === "data") || {}).id;
      const cellNode = (x, gi, gj, gr, gc) => {
        if (!x) return null;
        const key = "c" + gi + "_" + gj;
        if (x.grand) return h("div", { key, class: "nx-ht-cellwrap", styles: pos(gr, gc) }, [h("div", { key: "g", class: "nx-ht-grand" }, [x.text])]);
        if (x.state !== "data") return h("div", { key, class: "nx-ht-cellwrap", styles: pos(gr, gc) }, [h("div", { key: "e", class: "nx-ht-blank" }, [])]);
        nav[gi + "," + gj] = x.id; where[x.id] = [gi, gj];
        const sel = st.sel === x.id, hot = !!st.tip && st.tip.id === x.id;
        const vars = cellVars(x);
        return h("div", { key, class: "nx-ht-cellwrap", styles: pos(gr, gc) }, [h("button", {
          key: "b", id: domId(gi, gj), type: "button",
          class: (x.total ? "nx-ht-total" : "nx-ht-cell " + cellColour(x, gi, gj)) + (sel ? " nx-ht-sel" : "") + (hot ? " nx-ht-hot" : ""),
          "aria-label": P.txt(s, "textCellLabel", vars) + (x.status ? ", " + P.txt(s, "textTipStatus", { status: x.status }) : ""), "aria-pressed": sel ? "true" : "false", tabindex: tabStop === x.id ? "0" : "-1", styles: fs,
          onclick: () => choose(x.id),
          onkeydown: e => keyNav(e, x.id),
          onmouseenter: e => showTip(x.id, e.currentTarget), onmouseleave: () => hideTip(x.id), onfocus: e => { st.focus = x.id; showTip(x.id, e.currentTarget); }, onblur: () => hideTip(x.id)
        }, [x.text])]);
      };
      G.rows.forEach((r, i) => {
        kids.push(h("div", { key: "rh" + i, class: "nx-ht-rowh", "aria-hidden": "true", title: r.full, styles: Object.assign(pos(r0 + i, 1), fs) }, [h("span", { key: "t", class: "nx-ht-rowt" }, [r.label])]));
        G.cols.forEach((x, j) => { const n = cellNode(G.body[i][j], i, j, r0 + i, j + 2); if (n) kids.push(n); });
        if (extraCol) { const n = cellNode(G.rowTot[i], i, nc, r0 + i, nc + 2); if (n) kids.push(n); }
      });
      if (extraRow) {
        kids.push(h("div", { key: "rht", class: "nx-ht-rowh", "aria-hidden": "true", styles: pos(r0 + nr, 1) }, [T.total]));
        G.colTot.forEach((x, j) => { const n = cellNode(x, nr, j, r0 + nr, j + 2); if (n) kids.push(n); });
        if (G.grand) { const n = cellNode(G.grand, nr, nc, r0 + nr, nc + 2); if (n) kids.push(n); }
      }
      const colsTpl = "auto repeat(" + nc + ", " + cw + "px)" + (extraCol ? " " + Math.max(cw, 48) + "px" : "");
      const rowsTpl = (colTitle ? "auto " : "") + "auto repeat(" + nr + ", " + ch + "px)" + (extraRow ? " " + ch + "px" : "");
      const maxH = Math.round(P.num(s, "maxHeight")) || 0;
      const scroller = h("div", {
        key: "scroll", class: "nx-ht-scroll", styles: maxH ? { maxHeight: maxH + "px" } : {}, onscroll: () => { if (st.tip) { st.tip = null; nx.redraw(c); } }
      }, [h("div", { key: "grid", class: "nx-ht-grid", role: "group", "aria-label": title || P.txt(s, "textGrid"), styles: { gridTemplateColumns: colsTpl, gridTemplateRows: rowsTpl } }, kids)]);
      const out = [header, scroller];

      // ---------- legend and notes ----------
      if (P.bool(s, "showLegend") && (nums.length || (statusOn && cells.length))) {
        const fmtScale = v => G.pctScale ? pctText(v) : money(v);
        const lg = [];
        if (statusOn) {
          cmap.forEach((m, i) => lg.push(h("span", { key: "lg" + i, class: "nx-ht-lg" }, [
            h("span", { key: "sw", class: "nx-ht-sw nx-ht-s-" + m.role + "-" + STEPS, "aria-hidden": "true" }, []), h("span", { key: "t" }, [m.name])
          ])));
          if (sawNoStatus) lg.push(h("span", { key: "lgno", class: "nx-ht-lg" }, [h("span", { key: "sw", class: "nx-ht-sw " + NO_STATUS, "aria-hidden": "true" }, []), h("span", { key: "t" }, [P.txt(s, "textNoStatus")])]));
        } else if (scope !== "all") {
          const unit = makeScale(Object.assign({}, scaleCfg, { min: 0, max: 1, midpoint: null }));
          const steps = [];
          for (let i = 0; i <= STEPS; i++) steps.push(h("span", { key: "st" + i, class: "nx-ht-step " + unit(i / STEPS), "aria-hidden": "true" }, []));
          lg.push(h("span", { key: "ramp", class: "nx-ht-ramp" }, [h("span", { key: "sc" }, [P.txt(s, scope === "row" ? "textScaledRow" : "textScaledColumn")]), h("span", { key: "lo" }, [P.txt(s, "textScaleLow")]), h("span", { key: "bar", class: "nx-ht-rampbar" }, steps), h("span", { key: "hi" }, [P.txt(s, "textScaleHigh")])]));
        } else if (scale === "bands" && bands.length) {
          bands.forEach((b, i) => {
            const next = bands[i + 1];
            let range;
            if (!next) range = P.txt(s, "textBandLast", { a: fmtNum(b.from, decimals) });
            else if (Number.isInteger(b.from) && Number.isInteger(next.from) && next.from - 1 >= b.from) range = P.txt(s, "textBandRange", { a: fmtNum(b.from, decimals), b: fmtNum(next.from - 1, decimals) });
            else range = P.txt(s, "textBandRangeOpen", { a: fmtNum(b.from, decimals), b: fmtNum(next.from, decimals) });
            const shown = scaleCfg.reverse ? bands[bands.length - 1 - i].role : b.role;
            lg.push(h("span", { key: "lg" + i, class: "nx-ht-lg" }, [
              h("span", { key: "sw", class: "nx-ht-sw nx-ht-s-" + shown + "-" + STEPS, "aria-hidden": "true" }, []),
              h("span", { key: "t" }, [(b.label ? b.label + " " : "") + range])
            ]));
          });
        } else {
          const steps = [];
          for (let i = 0; i <= STEPS; i++) steps.push(h("span", { key: "st" + i, class: "nx-ht-step " + colourOf(lo + (hi - lo) * i / STEPS), "aria-hidden": "true" }, []));
          lg.push(h("span", { key: "ramp", class: "nx-ht-ramp" }, [h("span", { key: "lo" }, [fmtScale(lo)]), h("span", { key: "bar", class: "nx-ht-rampbar" }, steps), h("span", { key: "hi" }, [fmtScale(hi)])]));
        }
        out.push(h("div", { key: "legend", class: "nx-ht-legend" }, lg));
      }
      if (G.skipped) out.push(h("div", { key: "skipped", class: "nx-ht-note" }, [P.txt(s, "textSkipped", { n: G.skipped, noun: noun(G.skipped) })]));
      if (st.err) out.push(h("div", { key: "ferr", class: "nx-ht-err" }, [st.err]));

      // ---------- the selected cell ----------
      if (st.sel && !byId[st.sel] && !st.busy) setTimeout(() => clear(true), 0);
      const selCell = st.sel ? byId[st.sel] : null;
      if (selCell) {
        const list = selCell.rows, max = Math.max(1, Math.round(P.num(s, "listMax")) || 25);
        const vars = cellVars(selCell);
        const canFilter = !!target && !!selCell.filter && !!selCell.filter();
        out.push(h("div", { key: "bar", class: "nx-ht-bar" }, [
          h("span", { key: "t" }, [P.txt(s, target && canFilter ? "textFiltered" : "textSelected", vars)]),
          h("button", { key: "clear", type: "button", class: "nx-ht-clear", onclick: () => clear(true) }, [P.txt(s, "textClear")])
        ]));
        if (target && !canFilter) out.push(h("div", { key: "nofilter", class: "nx-ht-more" }, [P.txt(s, "textOtherNoFilter")]));
        if (P.bool(s, "listRows")) {
          const tf = F("titleField"), df = F("detailField");
          if (!list.length) out.push(h("div", { key: "none", class: "nx-ht-more" }, [P.txt(s, "textNone")]));
          else {
            const items = list.slice(0, max).map((r, k) => {
              const t = tf ? r[tf] : null, d = df ? r[df] : null;
              return h("li", { key: "r" + k, class: "nx-ht-item" }, [
                h("span", { key: "t", class: "nx-ht-itemtitle" }, [t == null || t === "" ? P.txt(s, "textUntitled") : String(t)]),
                d == null || d === "" ? null : h("span", { key: "d", class: "nx-ht-itemdetail" }, [String(d)])
              ]);
            });
            if (list.length > max) items.push(h("li", { key: "more", class: "nx-ht-more" }, [P.txt(s, "textMore", { n: list.length - max })]));
            out.push(h("ul", { key: "list", class: "nx-ht-list" }, items));
          }
        }
      }
      // The tooltip is fixed to the screen so a scrolling grid never clips it.
      const tipCell = st.tip ? byId[st.tip.id] : null;
      if (tipCell) {
        const below = st.tip.top < 90;
        out.push(h("div", { key: "tip", role: "tooltip", class: "nx-ht-tip", styles: { left: Math.round(st.tip.x) + "px", top: Math.round(below ? st.tip.bottom + 6 : st.tip.top - 6) + "px", transform: below ? "translateX(-50%)" : "translate(-50%, -100%)" } }, [
          h("div", { key: "t1", class: "nx-ht-tip1" }, [P.txt(s, "textTipTitle", cellVars(tipCell))]),
          tipCell.valText ? h("div", { key: "t2" }, [P.txt(s, "textTipValue", { measure: tipCell.measure, value: tipCell.valText })]) : null,
          tipCell.status ? h("div", { key: "t2s" }, [P.txt(s, "textTipStatus", { status: tipCell.status })]) : null,
          h("div", { key: "t3" }, [P.txt(s, "textTipRows", { n: tipCell.n, noun: noun(tipCell.n) })])
        ]));
      }
      return wrap(out);

      // ---------- helpers that need the render's values ----------
      function cellVars(x) {
        const cell = [x.rowL, x.colL].filter(Boolean).join(", ");
        return { cell, row: x.rowL, column: x.colL, value: x.valText || x.text, n: x.n, noun: noun(x.n), status: x.status || "" };
      }
      function showTip(id, el) {
        if (st.tip && st.tip.id === id) return;
        let r = null; try { r = el.getBoundingClientRect(); } catch (e) { }
        st.tip = r ? { id, x: r.left + r.width / 2, top: r.top, bottom: r.bottom } : null; nx.redraw(c);
      }
      function hideTip(id) { if (!st.tip || st.tip.id !== id) return; st.tip = null; nx.redraw(c); }
      // Arrow keys move to the nearest cell with data in that direction; Home and End go to the ends of the row.
      function keyNav(e, id) {
        const k = e.key, at = where[id]; if (!at) return;
        const d = { ArrowRight: [0, 1], ArrowLeft: [0, -1], ArrowDown: [1, 0], ArrowUp: [-1, 0] }[k];
        let to = null;
        if (d) { let i = at[0] + d[0], j = at[1] + d[1]; for (let g = 0; g < 500 && i >= 0 && j >= 0 && i <= nr + 1 && j <= nc + 1; g++, i += d[0], j += d[1]) if (nav[i + "," + j]) { to = [i, j]; break; } }
        else if (k === "Home" || k === "End") { const step = k === "Home" ? 1 : -1; for (let j = k === "Home" ? 0 : nc + 1; j >= 0 && j <= nc + 1; j += step) if (nav[at[0] + "," + j]) { to = [at[0], j]; break; } }
        else return;
        if (e.preventDefault) e.preventDefault();
        if (!to) return;
        st.focus = nav[to[0] + "," + to[1]];
        const el = document.getElementById(domId(to[0], to[1])); if (el) el.focus();
      }
      function choose(id) {
        if (st.busy) return;
        if (st.sel === id) return clear(true);
        st.sel = id; st.err = null; st.focus = id;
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
        const ev = P.prop(s, "clickEvent"), x = st.sel ? byId[st.sel] : null;
        if (ev) nx.publish(ev, { component: "heattable", layout, row: x ? x.rowL : null, column: x ? x.colL : null, id: st.sel });
      }
      // Put the selected cell's row and column values on the model to filter, or take them off.
      function filterTarget() {
        const t = nx.findModel(P.prop(s, "targetModel"));
        if (!t) return;
        const m = t.model, x = st.sel ? byId[st.sel] : null;
        const want = x && x.filter ? x.filter() : null; // null: a grouped or blank cell cannot be expressed as a condition
        const touched = [];
        try {
          (want || []).forEach(w => {
            const cond = conditionFor(m, w.field, w.name, w.op, w.quote);
            if (!cond) throw new Error("condition");
            m.setCondition(cond, w.value); m.activateCondition(cond); touched.push(cond);
          });
          // Anything applied earlier and not used now is switched off.
          st.applied.forEach(cond => { if (touched.indexOf(cond) < 0) { try { m.deactivateCondition(cond); } catch (e) { } } });
          st.applied = touched; st.appliedModel = m;
        } catch (e) { st.err = P.txt(s, "textError"); return; }
        st.busy = true;
        Promise.resolve(m.updateData()).then(() => {
          st.busy = false; nx.redraw(c);
          nx.publish("nxkit.filter.changed", { field: want && want[0] ? want[0].field : null, value: want && want[0] ? want[0].value : null });
        }, () => { st.busy = false; st.err = P.txt(s, "textError"); nx.redraw(c); });
      }
      function doExport() { download(P.prop(s, "exportName") || "heat-table.csv", toCsv(exportRows)); }
    },

  });
});

skuidModule.exports = { computeMatrix, computeCohort, computeCalendar, bucketFor, aggregate, makeScale, fmtNum, toCsv, axisConds, words };
