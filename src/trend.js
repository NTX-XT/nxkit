// NX Kit: trend chart (nxkit__trend)
//
// Groups any page model's rows into weeks, months or quarters in the browser
// and draws a chart as plain SVG (no chart library), coloured from the page's
// design system. Typical use: opened vs closed per month.
// Works from row models or from per-day aggregate models (set "Sum this number
// field" to the aggregate's count), which keeps big tables under the model row
// limit. Redraws whenever the model reloads, so filters change the chart.
//
// Chart types: line and bars (the originals, drawn exactly as before), stacked
// bars, 100% stacked bars, area, stacked area, and combo (bars plus a line, with
// an optional second axis). Bar types can run horizontally.
// Decorators (consulting style annotations): a growth arrow (CAGR, growth per
// period or total change) between two periods, a difference arrow between two
// periods, a target line, an average line, value labels and stack totals.
// Legend items show and hide their series. Every bar and point has an accessible
// name. When a model to filter, a row list or an event is set, bars and points
// can be selected (mouse or keyboard): the period (and series) goes onto the
// other model as conditions, which come off again on Clear.

const styles = skuidRequire("trend.styles.js");
const schema = skuidRequire("trend.schema.js");
const nx = skuidRequire("nxcommon.js");
const P = nx.forSchema(schema);

// ---------- bucketing (pure, testable) ----------
function bucketStart(d, bucket, weekStart) {
  if (bucket === "week") { const x = new Date(d); const back = (x.getDay() - weekStart + 7) % 7; x.setDate(x.getDate() - back); return x; }
  if (bucket === "quarter") return new Date(d.getFullYear(), Math.floor(d.getMonth() / 3) * 3, 1);
  return new Date(d.getFullYear(), d.getMonth(), 1);
}
function stepBack(d, bucket, k) {
  if (bucket === "week") return nx.addDays(d, -7 * k);
  if (bucket === "quarter") return new Date(d.getFullYear(), d.getMonth() - 3 * k, 1);
  return new Date(d.getFullYear(), d.getMonth() - k, 1);
}
function periodEnd(d, bucket) { return stepBack(d, bucket, -1); }

// One period's accumulator: sum, count of numbers, min, max, and (optionally) the rows.
function cell(keep) { return { s: 0, n: 0, c: 0, mn: null, mx: null, rows: keep ? [] : null }; }
function merge(a, b) {
  a.s += b.s; a.n += b.n; a.c += b.c;
  if (b.mn != null) a.mn = a.mn == null ? b.mn : Math.min(a.mn, b.mn);
  if (b.mx != null) a.mx = a.mx == null ? b.mx : Math.max(a.mx, b.mx);
  if (a.rows && b.rows) b.rows.forEach(r => a.rows.push(r));
  return a;
}
function cellValue(x, agg) {
  if (agg === "average") return x.n ? x.s / x.n : 0;
  if (agg === "min") return x.mn == null ? 0 : x.mn;
  if (agg === "max") return x.mx == null ? 0 : x.mx;
  return x.s; // sum, or a count (each row adds 1)
}

// Returns { starts: Date[], series: [{ name, key, values: number[], cells, total, ... }] }
// cfg.agg: "sum" (default), "average", "min", "max"; only used with a value field.
// cfg.order: split values that come first, in that order. cfg.keepRows keeps each period's rows.
function compute(data, cfg) {
  const last = bucketStart(cfg.asOf, cfg.bucket, cfg.weekStart);
  const starts = []; for (let k = cfg.periods - 1; k >= 0; k--) starts.push(stepBack(last, cfg.bucket, k));
  const keyOf = d => d.getTime();
  const index = new Map(starts.map((d, i) => [keyOf(d), i]));
  const agg = cfg.valueField ? (["average", "min", "max"].indexOf(cfg.agg) >= 0 ? cfg.agg : "sum") : "count";
  const place = (arr, r, field) => {
    const d = nx.toDay(r[field]); if (!d) return;
    const i = index.get(keyOf(bucketStart(d, cfg.bucket, cfg.weekStart)));
    if (i == null) return;
    const x = arr[i]; x.c++;
    if (x.rows) x.rows.push(r);
    if (!cfg.valueField) { x.s += 1; return; }
    const raw = r[cfg.valueField], v = Number(raw);
    if (raw == null || raw === "" || !isFinite(v)) return; // blank: adds nothing (as before), and isn't averaged
    x.s += v; x.n++;
    x.mn = x.mn == null ? v : Math.min(x.mn, v); x.mx = x.mx == null ? v : Math.max(x.mx, v);
  };
  const zeros = () => starts.map(() => cell(cfg.keepRows));
  const finish = (o) => { o.values = o.cells.map(x => cellValue(x, agg)); o.total = o.values.reduce((a, b) => a + b, 0); return o; };
  let series = [];
  if (cfg.splitField && !cfg.date2) {
    const by = new Map();
    data.forEach(r => {
      const raw = r[cfg.splitField], blank = raw == null || raw === "", k = blank ? cfg.blank : String(raw);
      if (!by.has(k)) by.set(k, { name: k, key: "s:" + k, raw: blank ? null : raw, blank, cells: zeros(), date: cfg.date1, which: 1 });
      place(by.get(k).cells, r, cfg.date1);
    });
    let all = [...by.values()].map(finish).sort((a, b) => b.total - a.total);
    const order = (cfg.order || []).filter(Boolean);
    if (order.length) {
      const pos = n => { const i = order.indexOf(n); return i < 0 ? order.length : i; };
      all = all.map((x, i) => ({ x, i })).sort((a, b) => pos(a.x.name) - pos(b.x.name) || a.i - b.i).map(o => o.x);
    }
    if (all.length > cfg.maxSplits) {
      const keep = all.slice(0, cfg.maxSplits - 1), rest = all.slice(cfg.maxSplits - 1);
      const other = { name: cfg.other, key: "o:", other: true, raw: null, cells: zeros(), date: cfg.date1, which: 1, members: rest.map(x => x.name) };
      rest.forEach(x => x.cells.forEach((c, i) => merge(other.cells[i], c)));
      keep.push(finish(other));
      all = keep;
    }
    series = all;
  } else {
    const a = zeros(); data.forEach(r => place(a, r, cfg.date1));
    series.push(finish({ name: cfg.label1, key: "d1:", cells: a, date: cfg.date1, which: 1 }));
    if (cfg.date2) { const b = zeros(); data.forEach(r => place(b, r, cfg.date2)); series.push(finish({ name: cfg.label2, key: "d2:", cells: b, date: cfg.date2, which: 2 })); }
  }
  return { starts, series, agg };
}

// ---------- decorator maths (pure, testable) ----------
// Growth between two values over k periods. mode: cagr (annualised), period (per period), total.
function growth(a, b, k, mode, perYear) {
  if (!(a > 0) || !(b >= 0) || !(k > 0)) return null;
  if (mode === "total") return b / a - 1;
  const per = Math.pow(b / a, 1 / k) - 1;
  if (mode === "period") return per;
  return Math.pow(1 + per, perYear) - 1;
}
function periodsPerYear(bucket) { return bucket === "week" ? 52 : bucket === "quarter" ? 4 : 12; }
// A period number property (1 = first shown) as an index, or the fallback.
function periodIndex(v, n, fallback) {
  const s = String(v == null ? "" : v).trim(); if (s === "") return fallback;
  const k = Math.round(Number(s)); if (!isFinite(k)) return fallback;
  return Math.max(0, Math.min(n - 1, k - 1));
}

function label(s, d, bucket) {
  let mon = ""; try { mon = new Intl.DateTimeFormat(undefined, { month: "short" }).format(d); } catch (e) { mon = String(d.getMonth() + 1); }
  const key = bucket === "week" ? "textWeek" : bucket === "quarter" ? "textQuarter" : "textMonth";
  return P.txt(s, key, dateVars(d, mon));
}
function fullLabel(s, d, bucket) {
  let mon = "", month = "";
  try { mon = new Intl.DateTimeFormat(undefined, { month: "short" }).format(d); month = new Intl.DateTimeFormat(undefined, { month: "long" }).format(d); } catch (e) { mon = month = String(d.getMonth() + 1); }
  const key = bucket === "week" ? "textWeekFull" : bucket === "quarter" ? "textQuarterFull" : "textMonthFull";
  return P.txt(s, key, Object.assign(dateVars(d, mon), { month }));
}
function dateVars(d, mon) { return { q: Math.floor(d.getMonth() / 3) + 1, yyyy: d.getFullYear(), yy: String(d.getFullYear()).slice(-2), mon, d: d.getDate() }; }
function niceMax(v) {
  if (v <= 0) return 1;
  const p = Math.pow(10, Math.floor(Math.log10(v))), n = v / p;
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * p;
}
// Value axis with round steps: the smallest top that 3 to 6 equal steps of 1, 2, 2.5 or 5 (x 10^k)
// reach. Whole-number data (counts) only gets whole steps.
function niceAxis(max, whole) {
  if (!(max > 0)) return { top: whole ? 4 : 1, n: 4 };
  let best = null;
  [4, 5, 6, 3].forEach(n => {
    const raw = max / n, p = Math.pow(10, Math.floor(Math.log10(raw)));
    for (const m of [1, 2, 2.5, 5, 10]) {
      const step = m * p;
      if (whole && (step < 1 || Math.abs(step - Math.round(step)) > 1e-9)) continue;
      if (step >= raw - 1e-9) { const top = step * n; if (!best || top < best.top - 1e-9) best = { top, n }; break; }
    }
  });
  return best || { top: niceMax(max), n: 4 };
}
function fmt(v) { try { return new Intl.NumberFormat(undefined, { maximumFractionDigits: 1 }).format(v); } catch (e) { return String(v); } }
// Number format from the Numbers properties. With every property at its default this is fmt().
function makeFmt(prefix, suffix, decimals, compact) {
  const dRaw = String(decimals == null ? "" : decimals).trim();
  const dec = dRaw !== "" && isFinite(Number(dRaw)) ? Math.max(0, Math.min(6, Math.round(Number(dRaw)))) : null;
  if (!prefix && !suffix && dec == null && !compact) return fmt;
  return v => {
    let t;
    try {
      // Compact applies from 1,000 up (and keeps one decimal there, so 1,600 and 2,000 stay apart).
      const o = compact && Math.abs(v) >= 1000 ? { notation: "compact", maximumFractionDigits: Math.max(1, dec == null ? 1 : dec) } : (dec == null ? { maximumFractionDigits: 1 } : { minimumFractionDigits: dec, maximumFractionDigits: dec });
      t = new Intl.NumberFormat(undefined, o).format(Math.abs(v));
    } catch (e) { t = String(Math.abs(v)); }
    return (v < 0 ? "-" : "") + (prefix || "") + t + (suffix || "");
  };
}
const sign = (t, v) => (v > 0 ? "+" : "") + t;
const iso = d => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
// Width of a short label in px at 11px (an estimate: no layout pass in the render).
const textW = (t, px) => String(t).length * (px || 11) * 0.58 + 2;

// ---------- filtering another model (as the heat table does) ----------
// Date conditions use Skuid's "gte" and "lt" operators with the value not in quotes (as the
// quadrant does); text values are quoted.
function conditionFor(model, field, name, op, quote) {
  let cond = null;
  try { cond = model.getConditionByName(name); } catch (e) { }
  if (!cond) {
    model.addCondition({ type: "fieldvalue", field, operator: op, value: "", name, encloseValueInQuotes: quote !== false, inactive: true });
    try { cond = model.getConditionByName(name); } catch (e) { }
    try { model.deactivateCondition(cond); } catch (e) { }
  }
  return cond;
}

let uid = 0; // makes DOM ids unique when a page has several trend charts
["nxkit__trend", "trend"].forEach(CID => {
  skuid.componentType.register(CID, {
    ...styles,
    schema,

    init(c) {
      // sel: { key, t } selected series key (or null for the whole period) and period start time.
      // hidden: series keys switched off in the legend. focus: id of the mark that holds the tab stop.
      // ring: id of the mark showing the focus ring. snap: rows seen before a selection filtered the chart's own model.
      // applied: conditions currently on the filtered model. colours: series name -> colour index (fixed by name).
      c._uid = ++uid;
      c._st = { sel: null, hidden: Object.create(null), focus: null, ring: null, busy: false, err: null, snap: null, applied: [], colours: new Map(), w: 0 };
      c._sub = nx.subscribe("models.loaded", () => nx.redraw(c));
      c._sub2 = nx.subscribe("nxkit.filter.changed", () => setTimeout(() => nx.redraw(c), 50));
    },
    destroy(c) {
      nx.clearApplied(c._st); // switch off any filter this component left on another model
      nx.unsubscribe(c._sub); nx.unsubscribe(c._sub2);
      try { if (c._ro) c._ro.disconnect(); } catch (e) { }
    },

    // Every element carries a key (see nxcommon redraw note).
    render(c, s, cpi, h) {
      const st = c._st || (c._st = { sel: null, hidden: Object.create(null), focus: null, ring: null, busy: false, err: null, snap: null, applied: [], colours: new Map(), w: 0 });
      const fit = P.prop(s, "sizing") === "fit";
      // Fit: measure the container so text keeps its size (and redraw when it resizes).
      const measureEl = el => {
        if (!fit || !el) return;
        const w = Math.round(el.clientWidth || 0) - padX(el);
        if (w > 0 && Math.abs(w - st.w) > 2) { st.w = w; setTimeout(() => nx.redraw(c), 0); }
        if (!c._ro && typeof ResizeObserver === "function") { try { c._ro = new ResizeObserver(() => measureEl(el)); c._ro.observe(el); } catch (e) { } }
      };
      const rootProps = { key: "nx-tr-root", class: "nx-tr" };
      if (fit) { rootProps.afterCreate = measureEl; rootProps.afterUpdate = measureEl; }
      const wrap = kids => h("div", rootProps, kids);
      const f = nx.findModel(s.model);
      if (!s.model || !f) return wrap([h("div", { key: "err", class: "nx-tr-err" }, [P.txt(s, "textNoModel")])]);
      if (!P.prop(s, "dateField")) return wrap([h("div", { key: "err", class: "nx-tr-err" }, [P.txt(s, "textNoDate")])]);

      const TYPES = ["line", "bar", "stacked", "stacked100", "area", "stackedArea", "combo"];
      const type = TYPES.indexOf(P.prop(s, "chartType")) >= 0 ? P.prop(s, "chartType") : "line";
      const combo = type === "combo";
      const stacked = type === "stacked" || type === "stacked100" || type === "stackedArea" || (combo && P.prop(s, "comboBars") === "stacked");
      const pct = type === "stacked100";
      const barsKind = type === "bar" || type === "stacked" || pct || combo;
      const horiz = P.bool(s, "horizontal") && (type === "bar" || type === "stacked" || pct);

      const target = nx.findModel(P.prop(s, "targetModel"));
      const listRows = P.bool(s, "listRows");
      const interactive = !!target || listRows || !!P.prop(s, "clickEvent");
      // While the chart's own model is filtered by a selection, keep drawing the rows seen before it.
      let data = nx.rows(f);
      const sameModel = !!target && target.model === f.model;
      if (!st.sel && !st.busy) st.snap = sameModel && data.length ? data.slice() : null;
      else if (sameModel && st.snap) data = st.snap;

      const bucket = P.prop(s, "bucket");
      const order = []; for (let n = 1; n <= 10; n++) { const v = s["order" + n + "Value"]; if (v != null && String(v).trim() !== "") order.push(String(v).trim()); }
      const cfg = {
        bucket, periods: Math.max(2, Math.min(60, P.num(s, "periods") || 12)), asOf: nx.asOf(P.prop(s, "asOfDate")),
        weekStart: Number(P.prop(s, "weekStartsOn")) || 0, valueField: P.prop(s, "valueField"), agg: P.prop(s, "valueAggregate"),
        date1: P.prop(s, "dateField"), date2: P.prop(s, "series2DateField"), label1: P.prop(s, "series1Label"), label2: P.prop(s, "series2Label"),
        splitField: P.prop(s, "splitField"), maxSplits: Math.max(2, Math.min(10, P.num(s, "maxSplits") || 5)), other: P.prop(s, "textOther"), blank: P.prop(s, "textBlank"),
        order, keepRows: listRows
      };
      const r = compute(data, cfg);
      // Combo: the line is a series of its own (its own date, number field and way of combining).
      let line = null;
      if (combo) {
        const lv = P.prop(s, "lineValueField");
        const lr = compute(data, Object.assign({}, cfg, { splitField: "", date2: "", valueField: lv, agg: P.prop(s, "lineAggregate"), date1: P.prop(s, "lineDateField") || cfg.date1, label1: P.prop(s, "lineLabel") }));
        line = lr.series[0]; line.key = "line:"; line.isLine = true; line.which = 3; line.agg = lr.agg;
      }
      const countMeasure = r.agg === "count";

      // ---------- colours ----------
      const colourMode = P.prop(s, "seriesColours");
      const fixedColour = Object.create(null); for (let n = 1; n <= 10; n++) { const v = s["order" + n + "Value"], cc = s["order" + n + "Colour"]; if (v != null && String(v).trim() !== "" && cc) fixedColour[String(v).trim()] = String(cc); }
      if (colourMode === "name" && cfg.splitField && !st.coloursSeeded) {
        // Seed the colour map from the field's picklist (stable order), else from the order slots and the names seen, alphabetically.
        let names = [];
        try { const fd = f.model.getField(cfg.splitField); const pe = fd && (fd.picklistEntries || fd.picklistValues); if (Array.isArray(pe)) names = pe.map(x => String(x && typeof x === "object" ? (x.value != null ? x.value : x.label) : x)); } catch (e) { }
        if (!names.length) names = order.concat(r.series.filter(x => !x.other && !x.blank).map(x => x.name).sort((a, b) => a.localeCompare(b)));
        names.forEach(n => { if (!st.colours.has(n)) st.colours.set(n, st.colours.size % 10); });
        st.coloursSeeded = true;
      }
      const colourKey = (ser, si) => {
        if (fixedColour[ser.name]) return fixedColour[ser.name];
        if (colourMode === "name" && cfg.splitField) {
          if (ser.other) return "other";
          if (!st.colours.has(ser.name)) st.colours.set(ser.name, st.colours.size % 10);
          return String(st.colours.get(ser.name));
        }
        return String(si % (cfg.maxSplits > 6 ? 10 : 6));
      };
      r.series.forEach((ser, si) => { ser.ck = colourKey(ser, si); });
      if (line) line.ck = fixedColour[line.name] || String(r.series.length % 10);

      const title = P.prop(s, "title");
      const head = title ? h("p", { key: "title", class: "nx-tr-title" }, [title]) : null;
      const allSeries = line ? r.series.concat([line]) : r.series;
      const dataMax = Math.max(0, ...allSeries.map(x => Math.max(...x.values)));
      if (!dataMax) return wrap([head, h("div", { key: "msg", class: "nx-tr-msg" }, [P.txt(s, "textEmpty")])]);

      // ---------- formats and words ----------
      const F = makeFmt(P.prop(s, "valuePrefix"), P.prop(s, "valueSuffix"), P.prop(s, "decimals"), P.bool(s, "compact"));
      const LF = line ? makeFmt(P.prop(s, "linePrefix"), P.prop(s, "lineSuffix"), P.prop(s, "lineDecimals"), P.bool(s, "compact")) : F;
      const pctF = v => P.txt(s, "textPercent", { n: fmt(Math.round(v * 10) / 10) });
      const noun = n => P.txt(s, n === 1 ? "textSingular" : "textPlural");
      const valueText = (ser, v) => {
        if (ser.isLine) return line.agg === "count" ? P.txt(s, "textCount", { n: fmt(v), noun: noun(v) }) : LF(v);
        return countMeasure ? P.txt(s, "textCount", { n: F(v), noun: noun(v) }) : F(v);
      };

      // ---------- visible series and the values drawn ----------
      const hidden = st.hidden;
      const vis = r.series.filter(x => !hidden[x.key]);
      const lineVis = line && !hidden[line.key] ? line : null;
      const n = r.starts.length;
      const totals = r.starts.map((_, i) => vis.reduce((a, x) => a + x.values[i], 0));
      const shown = (ser, i) => pct ? (totals[i] ? ser.values[i] / totals[i] * 100 : 0) : ser.values[i];
      // The number the decorators measure: the stack total on stacked charts, else the first visible series.
      const measureSer = stacked ? null : (vis[0] || lineVis);
      const measure = i => stacked ? totals[i] : (measureSer ? measureSer.values[i] : 0);
      const lineOwnAxis = !!line && P.prop(s, "lineAxis") !== "left";

      // Target line value: a number, or the first row of a model.
      let ref = null;
      { const t = String(P.prop(s, "refValue") || "").trim(); if (t !== "" && isFinite(Number(t))) ref = Number(t); }
      if (ref == null && P.prop(s, "refModel") && P.prop(s, "refField")) {
        const rm = nx.findModel(P.prop(s, "refModel")), row = rm && nx.rows(rm)[0];
        const v = row ? Number(row[P.prop(s, "refField")]) : NaN; if (row && row[P.prop(s, "refField")] !== "" && isFinite(v)) ref = v;
      }
      const showAvg = P.bool(s, "showAverage") && !pct && (vis.length || lineVis);
      const avg = showAvg ? r.starts.reduce((a, _, i) => a + measure(i), 0) / n : null;

      // Value axis tops.
      let leftMax;
      if (pct) leftMax = 100;
      else if (stacked) leftMax = Math.max(0, ...totals);
      else leftMax = Math.max(0, ...vis.map(x => Math.max(...x.values)));
      if (line && !lineOwnAxis && lineVis) leftMax = Math.max(leftMax, ...lineVis.values);
      if (ref != null && ref > 0) leftMax = Math.max(leftMax, ref);
      // Line and bar charts in Scale mode keep the original axis (top from niceMax, four steps);
      // everything else gets round steps.
      const legacyAxis = !fit && (type === "line" || type === "bar");
      const whole = vs => vs.every(v => Math.abs(v - Math.round(v)) < 1e-9);
      const ax = pct ? { top: 100, n: 4 } : legacyAxis ? { top: niceMax(leftMax), n: 4 } : niceAxis(leftMax, whole(vis.reduce((a, x) => a.concat(x.values), []).concat(ref != null ? [ref] : [])));
      const top = ax.top, nTicks = ax.n;
      const rAx = lineOwnAxis ? niceAxis(Math.max(0, ...line.values), whole(line.values)) : null;
      const rTop = rAx ? rAx.top : top;
      const axisF = pct ? (v => pctF(v)) : F;

      // ---------- decorators wanted (worked out before the layout, which leaves room for them) ----------
      const gMode = ["cagr", "period", "total"].indexOf(P.prop(s, "growthArrow")) >= 0 ? P.prop(s, "growthArrow") : null;
      const arrowsOk = !horiz && !pct && (vis.length || lineVis);
      let grow = null, diff = null;
      if (gMode && arrowsOk) {
        const i0 = periodIndex(P.prop(s, "growthFrom"), n, 0), i1 = periodIndex(P.prop(s, "growthTo"), n, n - 1);
        if (i1 > i0) {
          const g = growth(measure(i0), measure(i1), i1 - i0, gMode, periodsPerYear(bucket));
          if (g != null) {
            const rate = sign(pctF(g * 100), g);
            grow = { i0, i1, text: P.txt(s, gMode === "cagr" ? "textGrowthCagr" : gMode === "period" ? "textGrowthPeriod" : "textGrowthTotal", { rate }) };
          }
        }
      }
      if (P.bool(s, "diffArrow") && arrowsOk) {
        const j1 = periodIndex(P.prop(s, "diffTo"), n, n - 1), j0 = periodIndex(P.prop(s, "diffFrom"), n, j1 - 1);
        if (j0 >= 0 && j0 !== j1) {
          const a = measure(j0), b = measure(j1), d = b - a;
          const dt = sign(measureSer && measureSer.isLine ? LF(d) : F(d), d);
          diff = { j0, j1, d, text: a ? P.txt(s, "textDiff", { diff: dt, pct: sign(pctF(d / a * 100), d) }) : P.txt(s, "textDiffNoBase", { diff: dt }) };
        }
      }
      const vlMode = ["all", "last", "maxmin"].indexOf(P.prop(s, "valueLabels")) >= 0 ? P.prop(s, "valueLabels") : null;
      const totalLabels = P.bool(s, "totalLabels") && stacked && barsKind && !pct;
      const axisTitle = P.prop(s, "axisTitle"), rAxisTitle = combo ? P.prop(s, "lineAxisTitle") : "";

      // ---------- layout ----------
      // Scale: a fixed 640 wide drawing that scales to the container (the original look).
      // Fit: drawn at the container's own width, so 11px text stays 11px.
      const W = fit && st.w > 0 ? Math.max(240, st.w) : 640, H = Math.max(120, P.num(s, "height") || 240);
      const valTicks = []; for (let g = 0; g <= nTicks; g++) valTicks.push(g);
      const tickVals = valTicks.map(g => top * g / nTicks);
      const leftLabelW = Math.max(...tickVals.map(v => textW(axisF(v))));
      // Room for the value axis labels: Scale keeps the original 40 unless the labels would clip.
      let L = horiz || leftLabelW <= (fit ? 36 : 44) ? 40 : leftLabelW + 8, R = 12, T = 10, B = 26;
      if (lineOwnAxis) R = Math.max(R, Math.max(...valTicks.map(g => textW(LF(rTop * g / nTicks)))) + 10);
      if (axisTitle || rAxisTitle) T += 16;
      if (vlMode || totalLabels) { if (horiz) R = Math.max(R, textW(F(top)) + 8); else T += 14; }
      if (horiz && (ref != null || avg != null)) T += 14;
      if (grow) T += 30;
      let diffW = 0;
      if (diff) { diffW = textW(diff.text) + 14; if (Math.max(diff.j0, diff.j1) === n - 1) R = Math.max(R, diffW + 22); }
      // Category (period) labels.
      const labels = r.starts.map(d => label(s, d, bucket));
      let every = Math.ceil(n / 12), rotate = false;
      if (horiz) {
        L = Math.max(40, Math.max(...labels.map(t => textW(t))) + 10);
        B = 22;
      } else if (fit) {
        const cwEst = (W - L - R) / n, lw = Math.max(...labels.map(t => textW(t))) + 6;
        every = 1;
        if (lw > cwEst) {
          // Tilt the labels; when even tilted labels would touch, show every second (third...) one.
          // Tilted 45 degrees, labels dx apart sit dx * 0.71 apart across the text: 17px keeps 12px between them.
          rotate = true; B = Math.min(70, Math.round(lw * 0.71) + 16);
          if (cwEst < 17) every = Math.ceil(17 / cwEst);
        }
      }
      const plotL = L, plotR = W - R, plotT = T, plotB = H - B;
      const catStart = horiz ? plotT : plotL, catLen = horiz ? plotB - plotT : plotR - plotL, cw = catLen / n;
      const valLen = horiz ? plotR - plotL : plotB - plotT;
      const ca = i => catStart + cw * i + cw / 2;           // centre of period i along the category axis
      const vb = (v, t) => valLen * (v / (t || top));        // distance of a value from the baseline
      const xy = (a, b) => horiz ? { x: plotL + b, y: a } : { x: a, y: plotB - b };
      const rect = (a0, a1, b0, b1, extra) => {
        const p0 = xy(a0, b0), p1 = xy(a1, b1);
        return Object.assign({ x: Math.min(p0.x, p1.x), y: Math.min(p0.y, p1.y), width: Math.max(horiz ? 0 : 1, Math.abs(p1.x - p0.x)), height: Math.max(0, Math.abs(p1.y - p0.y)) }, extra || {});
      };

      const parts = [];
      // Grid and value axis.
      const tickEvery = horiz && (nTicks + 1) * (leftLabelW + 8) > valLen ? 2 : 1;
      valTicks.forEach(g => {
        const v = top * g / nTicks, b = vb(v);
        if (horiz) {
          const x = plotL + b;
          parts.push(h("line", { key: "g" + g, class: "nx-tr-gridline", x1: x, x2: x, y1: plotT, y2: plotB }));
          if (g % tickEvery === 0) parts.push(h("text", { key: "gl" + g, class: "nx-tr-axis", x: x, y: H - 6, "text-anchor": g === 0 ? "start" : g === nTicks ? "end" : "middle" }, [axisF(v)]));
        } else {
          const yy = plotB - b;
          parts.push(h("line", { key: "g" + g, class: "nx-tr-gridline", x1: L, x2: W - R, y1: yy, y2: yy }));
          parts.push(h("text", { key: "gl" + g, class: "nx-tr-axis", x: L - 6, y: yy + 4, "text-anchor": "end" }, [axisF(v)]));
          if (lineOwnAxis) parts.push(h("text", { key: "gr" + g, class: "nx-tr-axis", x: W - R + 6, y: yy + 4, "text-anchor": "start" }, [LF(rTop * g / nTicks)]));
        }
      });
      if (axisTitle) parts.push(h("text", { key: "at", class: "nx-tr-axistitle", x: horiz ? plotL : 2, y: 11, "text-anchor": "start" }, [axisTitle]));
      if (rAxisTitle && lineOwnAxis) parts.push(h("text", { key: "rat", class: "nx-tr-axistitle", x: W - 2, y: 11, "text-anchor": "end" }, [rAxisTitle]));
      // Period labels.
      r.starts.forEach((d, i) => {
        if (horiz) {
          const step = cw >= 13 ? 1 : Math.ceil(13 / cw);
          if (i % step === 0 || i === n - 1) parts.push(h("text", { key: "xl" + i, class: "nx-tr-axis", x: plotL - 6, y: ca(i) + 4, "text-anchor": "end" }, [labels[i]]));
        } else if (rotate) {
          if (i % every === 0) { const x = ca(i), y = plotB + 12; parts.push(h("text", { key: "xl" + i, class: "nx-tr-axis", x, y, "text-anchor": "end", transform: "rotate(-45 " + x.toFixed(1) + " " + y + ")" }, [labels[i]])); }
        } else if (i % every === 0 || i === n - 1) {
          // Drop a last label that would touch the one before it.
          if (i === n - 1 && i % every !== 0 && (n - 1) % every < every / 2 + 0.01) return;
          parts.push(h("text", { key: "xl" + i, class: "nx-tr-axis", x: ca(i), y: H - 8, "text-anchor": "middle" }, [labels[i]]));
        }
      });

      // ---------- marks ----------
      // Each mark: { id, ser, si, i, v, shape } for selection, focus and keyboard moves.
      const marks = [], propsById = {};
      const sel = st.sel;
      const selT = sel ? sel.t : null;
      const isSel = (ser, i) => !!sel && r.starts[i].getTime() === selT && (sel.key == null || sel.key === ser.key);
      const dimmed = (ser, i) => !!sel && !isSel(ser, i);
      const domId = (si, i) => "nxtr" + c._uid + "-" + si + "-" + i;
      const tipText = (ser, i) => ser.name + ", " + label(s, r.starts[i], bucket) + ": " + (ser.isLine ? LF(ser.values[i]) : F(ser.values[i])) + (pct && !ser.isLine ? " (" + pctF(shown(ser, i)) + ")" : "");
      const ariaFor = (ser, i) => {
        let value = valueText(ser, ser.values[i]);
        if (pct && !ser.isLine) value = P.txt(s, "textShare", { value, pct: pctF(shown(ser, i)) });
        return P.txt(s, "textPoint", { period: fullLabel(s, r.starts[i], bucket), series: ser.name, value });
      };
      // Legend values follow the period under the pointer (else the focused or selected one, else
      // the latest period with any data, so a current part-period of zeros isn't what it shows).
      const legendVals = P.bool(s, "showLegend") && P.bool(s, "showValues");
      const markProps = (ser, si, i, cls, geo) => {
        const id = domId(si, i);
        const p = Object.assign({ key: "m|" + ser.key + "|" + i, class: cls + (dimmed(ser, i) ? " nx-tr-dim" : "") + (interactive ? " nx-tr-hit" : "") }, geo);
        p["aria-label"] = ariaFor(ser, i);
        if (legendVals) {
          const t = r.starts[i].getTime();
          p.onmouseenter = () => { if (st.hoverT !== t) { st.hoverT = t; nx.redraw(c); } };
          p.onmouseleave = () => { if (st.hoverT === t) { st.hoverT = null; nx.redraw(c); } };
        }
        if (interactive) {
          p.id = id; p.role = "button"; p.tabindex = "-1"; p["aria-pressed"] = isSel(ser, i) ? "true" : "false";
          p.onclick = () => choose(ser, i);
          p.onkeydown = e => keyNav(e, id);
          p.onfocus = () => { st.focus = id; if (st.ring !== id) { st.ring = id; nx.redraw(c); } };
          p.onblur = () => { if (st.ring === id) { st.ring = null; nx.redraw(c); } };
        } else p.role = "img";
        marks.push({ id, ser, si, i, v: ser.values[i], geo });
        propsById[id] = p;
        return p;
      };
      const title_ = (ser, i) => [h("title", { key: "t" }, [tipText(ser, i)])];

      // Bars.
      const barSeries = barsKind ? vis : [];
      const labelsToPlace = []; // { x, y, text, anchor, cls, pri }
      const wantLabel = (ser, i) => {
        if (!vlMode) return false;
        if (vlMode === "all") return true;
        if (vlMode === "last") return i === n - 1;
        // Highest and lowest: one label each (the latest when values tie).
        const vals = ser.values, hi = vals.lastIndexOf(Math.max(...vals)), lo = vals.lastIndexOf(Math.min(...vals));
        return i === hi || (i === lo && lo !== hi && vals[lo] !== vals[hi]);
      };
      if (barSeries.length) {
        const k = barSeries.length;
        if (!stacked) {
          // Side by side (the original bars: same geometry as before in the vertical layout).
          const bw = Math.min(28, (cw * 0.75) / k);
          barSeries.forEach((ser, si) => {
            const sIdx = r.series.indexOf(ser);
            ser.values.forEach((v, i) => {
              const a0 = ca(i) - (bw * k) / 2 + bw * si, b1 = vb(shown(ser, i));
              parts.push(h("rect", markProps(ser, sIdx, i, "nx-tr-f" + ser.ck, rect(a0, a0 + Math.max(1, bw - 2), 0, b1, { rx: 2 })), title_(ser, i)));
              if (wantLabel(ser, i) && v) {
                const p = xy(a0 + (bw - 2) / 2, b1);
                labelsToPlace.push(horiz ? { x: p.x + 4, y: p.y + 4, text: F(v), anchor: "start", pri: i === n - 1 ? 2 : 1 } : { x: p.x, y: p.y - 4, text: F(v), anchor: "middle", pri: i === n - 1 ? 2 : 1 });
              }
            });
          });
        } else {
          // Stacked: one bar per period, the series on top of each other.
          const bw = Math.min(horiz ? 30 : 44, cw * 0.68);
          r.starts.forEach((_, i) => {
            let acc = 0;
            barSeries.forEach(ser => {
              const sIdx = r.series.indexOf(ser), v = shown(ser, i);
              if (!v) return;
              const b0 = vb(acc), b1 = vb(acc + v); acc += v;
              const a0 = ca(i) - bw / 2;
              parts.push(h("rect", markProps(ser, sIdx, i, "nx-tr-f" + ser.ck + " nx-tr-seg", rect(a0, a0 + bw, b0, b1)), title_(ser, i)));
              if (wantLabel(ser, i)) {
                const txt = pct ? pctF(v) : F(ser.values[i]), len = b1 - b0, need = horiz ? textW(txt, 10) + 6 : 13;
                const across = horiz ? 13 : textW(txt, 10) + 4;
                if (len >= need && bw >= across) {
                  const p = xy(ca(i), (b0 + b1) / 2);
                  parts.push(h("text", { key: "sl|" + ser.key + "|" + i, class: "nx-tr-t" + ser.ck, x: p.x, y: p.y + 3.5, "text-anchor": "middle", "aria-hidden": "true" }, [txt]));
                }
              }
            });
            if (totalLabels && totals[i]) {
              const p = xy(ca(i), vb(totals[i]));
              labelsToPlace.push(horiz ? { x: p.x + 4, y: p.y + 4, text: F(totals[i]), anchor: "start", pri: 3 } : { x: p.x, y: p.y - 4, text: F(totals[i]), anchor: "middle", pri: 3 });
            }
          });
        }
      }

      // Lines and areas (and the combo line).
      const lineSeries = combo ? (lineVis ? [lineVis] : []) : (barsKind ? [] : vis);
      if (type === "stackedArea") {
        const base = r.starts.map(() => 0);
        lineSeries.forEach(ser => {
          const lo = base.slice(), hi = base.map((b, i) => b + ser.values[i]);
          hi.forEach((v, i) => { base[i] = v; });
          const pts = hi.map((v, i) => xy(ca(i), vb(v))), low = lo.map((v, i) => xy(ca(i), vb(v)));
          const d = pts.map((p, i) => (i ? "L" : "M") + p.x.toFixed(1) + " " + p.y.toFixed(1)).join(" ") + " " + low.reverse().map(p => "L" + p.x.toFixed(1) + " " + p.y.toFixed(1)).join(" ") + " Z";
          parts.push(h("path", { key: "sa|" + ser.key, class: "nx-tr-s" + ser.ck + (sel && sel.key && sel.key !== ser.key ? " nx-tr-dim" : ""), d, "aria-hidden": "true" }));
          parts.push(h("path", { key: "p|" + ser.key, class: "nx-tr-l" + ser.ck, d: pts.map((p, i) => (i ? "L" : "M") + p.x.toFixed(1) + " " + p.y.toFixed(1)).join(" "), "aria-hidden": "true" }));
        });
        lineSeries.forEach(ser => {
          const sIdx = r.series.indexOf(ser);
          const cum = r.starts.map((_, i) => { let a = 0; for (const x of lineSeries) { a += x.values[i]; if (x === ser) break; } return a; });
          ser.values.forEach((v, i) => {
            const p = xy(ca(i), vb(cum[i]));
            parts.push(h("circle", markProps(ser, sIdx, i, "nx-tr-f" + ser.ck, { cx: p.x, cy: p.y, r: 3 }), title_(ser, i)));
            if (wantLabel(ser, i)) labelsToPlace.push({ x: p.x, y: p.y - 7, text: F(v), anchor: "middle", pri: i === n - 1 ? 2 : 1 });
          });
        });
      } else {
        lineSeries.forEach(ser => {
          const own = ser.isLine && lineOwnAxis;
          const pv = i => vb(ser.values[i], own ? rTop : top);
          const pts = ser.values.map((v, i) => xy(ca(i), pv(i)));
          const sIdx = ser.isLine ? r.series.length : r.series.indexOf(ser);
          if (type === "area") {
            const d = pts.map((p, i) => (i ? "L" : "M") + p.x.toFixed(1) + " " + p.y.toFixed(1)).join(" ") + " L" + pts[n - 1].x.toFixed(1) + " " + plotB + " L" + pts[0].x.toFixed(1) + " " + plotB + " Z";
            parts.push(h("path", { key: "a|" + ser.key, class: "nx-tr-a" + ser.ck, d, "aria-hidden": "true" }));
          }
          // The original line: same path and points as before.
          const d = ser.values.map((v, i) => (i ? "L" : "M") + pts[i].x.toFixed(1) + " " + pts[i].y.toFixed(1)).join(" ");
          parts.push(h("path", { key: (combo ? "p|" : "p") + (combo ? ser.key : r.series.indexOf(ser)), class: "nx-tr-l" + ser.ck + (sel && sel.key && sel.key !== ser.key ? " nx-tr-dim" : ""), d, "aria-hidden": "true" }));
          ser.values.forEach((v, i) => {
            parts.push(h("circle", markProps(ser, sIdx, i, "nx-tr-f" + ser.ck, { cx: pts[i].x, cy: pts[i].y, r: 3 }), title_(ser, i)));
            if (wantLabel(ser, i)) labelsToPlace.push({ x: pts[i].x, y: pts[i].y - 7, text: ser.isLine ? LF(v) : F(v), anchor: "middle", pri: i === n - 1 ? 2 : 1 });
          });
        });
      }

      // ---------- reference lines ----------
      const refLine = (key, v, cls, text, labelCls) => {
        const b = vb(v);
        if (b < 0 || b > valLen + 0.5) return;
        const p0 = xy(catStart, b), p1 = xy(catStart + catLen, b);
        parts.push(h("line", { key: key, class: cls, x1: p0.x, y1: p0.y, x2: p1.x, y2: p1.y, "aria-hidden": "true" }));
        // Vertical charts: at the right end, above the line (or below it when that is taken).
        // Horizontal bars: above the plot, centred on the line.
        const lp = horiz ? { x: p0.x, y: plotT - 4, anchor: "middle", alt: 0 } : { x: p1.x - 2, y: p1.y - 4, anchor: "end", alt: 16 };
        labelsToPlace.push({ x: lp.x, y: lp.y, text, anchor: lp.anchor, pri: 9, cls: labelCls, key: key + "l", alt: lp.alt || 0 });
      };
      if (ref != null) refLine("ref", ref, "nx-tr-ref" + (P.prop(s, "refColour") || "error"), P.txt(s, "textRef", { value: pct ? pctF(ref) : F(ref) }), "nx-tr-reflabel");
      if (avg != null) refLine("avg", avg, "nx-tr-avg", P.txt(s, "textAverage", { value: measureSer && measureSer.isLine ? LF(avg) : F(avg) }), "nx-tr-reflabel");

      // ---------- arrows ----------
      // Where the top of period i is drawn (the tallest mark there), as a distance from the baseline.
      const topAt = i => {
        let m = 0;
        if (stacked) m = vb(totals[i]);
        else vis.forEach(x => { m = Math.max(m, vb(x.values[i])); });
        if (lineVis) m = Math.max(m, vb(lineVis.values[i], lineOwnAxis ? rTop : top));
        return m;
      };
      const groupHalf = barSeries.length ? (stacked ? Math.min(44, cw * 0.68) / 2 : Math.min(28, (cw * 0.75) / barSeries.length) * barSeries.length / 2) : 4;
      const head_ = (key, x, y, dir) => { // a small filled triangle pointing up (-1) or down (+1)
        const d = "M" + (x - 4).toFixed(1) + " " + (y - 6 * dir).toFixed(1) + " L" + (x + 4).toFixed(1) + " " + (y - 6 * dir).toFixed(1) + " L" + x.toFixed(1) + " " + y.toFixed(1) + " Z";
        return h("path", { key, class: "nx-tr-arrowhead", d, "aria-hidden": "true" });
      };
      const boxes = [];
      const pill = (key, cx, cy, text, anchor) => {
        const w = textW(text) + 12, x = anchor === "start" ? cx : cx - w / 2;
        boxes.push([x, cy - 9, x + w, cy + 9]);
        return h("g", { key, "aria-hidden": "true" }, [
          h("rect", { key: "r", class: "nx-tr-pill", x: x, y: cy - 9, width: w, height: 18, rx: 9 }),
          h("text", { key: "t", class: "nx-tr-pilltext", x: x + w / 2, y: cy + 4, "text-anchor": "middle" }, [text])
        ]);
      };
      const decorText = [];
      if (grow) {
        let hi = 0; for (let i = grow.i0; i <= grow.i1; i++) hi = Math.max(hi, topAt(i));
        const yLine = Math.max(10, plotB - hi - (vlMode || totalLabels ? 22 : 10) - 14);
        const x0 = ca(grow.i0), x1 = ca(grow.i1), y0 = plotB - topAt(grow.i0) - (vlMode || totalLabels ? 18 : 4), y1 = plotB - topAt(grow.i1) - (vlMode || totalLabels ? 18 : 4);
        parts.push(h("path", { key: "gr-line", class: "nx-tr-arrow", d: "M" + x0.toFixed(1) + " " + y0.toFixed(1) + " L" + x0.toFixed(1) + " " + yLine.toFixed(1) + " L" + x1.toFixed(1) + " " + yLine.toFixed(1) + " L" + x1.toFixed(1) + " " + (y1 - 1).toFixed(1), "aria-hidden": "true" }));
        parts.push(head_("gr-head", x1, y1, 1));
        parts.push(pill("gr-pill", (x0 + x1) / 2, yLine, grow.text));
        decorText.push(grow.text);
      }
      if (diff) {
        const ta = plotB - vb(measure(diff.j0)), tb = plotB - vb(measure(diff.j1));
        const right = Math.max(diff.j0, diff.j1), xa = ca(right) + groupHalf + 8;
        parts.push(h("line", { key: "df-l0", class: "nx-tr-level", x1: ca(diff.j0) + groupHalf, x2: xa + 4, y1: ta, y2: ta, "aria-hidden": "true" }));
        parts.push(h("line", { key: "df-l1", class: "nx-tr-level", x1: ca(diff.j1) + groupHalf, x2: xa + 4, y1: tb, y2: tb, "aria-hidden": "true" }));
        if (Math.abs(tb - ta) > 7) {
          const dir = tb > ta ? 1 : -1;
          parts.push(h("line", { key: "df-a", class: "nx-tr-arrow", x1: xa, x2: xa, y1: ta, y2: tb - 6 * dir, "aria-hidden": "true" }));
          parts.push(head_("df-h", xa, tb, dir));
        }
        parts.push(pill("df-pill", xa + 8, (ta + tb) / 2, diff.text, "start"));
        decorText.push(diff.text);
      }

      // ---------- value labels (greedy: higher priority first, any that would overlap are left out) ----------
      // The arrow pills were placed first, so labels never cover them. A label may offer a second
      // position (alt: dy) to try when the first is taken.
      labelsToPlace.sort((a, b) => b.pri - a.pri).forEach((lb, k) => {
        const w = textW(lb.text), x0 = lb.anchor === "end" ? lb.x - w : lb.anchor === "middle" ? lb.x - w / 2 : lb.x;
        const tries = [0].concat(lb.alt ? [lb.alt] : []);
        for (const dy of tries) {
          const y0 = lb.y + dy - 10, box = [x0, y0, x0 + w, y0 + 12];
          if (box[0] < -1 || box[2] > W + 1 || box[1] < 0 || box[3] > H) continue;
          if (boxes.some(o => box[0] < o[2] && box[2] > o[0] && box[1] < o[3] && box[3] > o[1])) continue;
          boxes.push(box);
          parts.push(h("text", { key: lb.key || "vl" + k + "|" + Math.round(lb.x) + "|" + Math.round(lb.y), class: lb.cls || "nx-tr-vlabel", x: lb.x, y: lb.y + dy, "text-anchor": lb.anchor, "aria-hidden": "true" }, [lb.text]));
          return;
        }
      });

      // ---------- focus ring and tab stop ----------
      if (interactive && marks.length) {
        const ids = marks.map(m => m.id);
        if (!st.focus || ids.indexOf(st.focus) < 0) {
          const sm = sel ? marks.find(m => isSel(m.ser, m.i)) : null;
          st.focus = sm ? sm.id : ids[0];
        }
        // One tab stop: the props objects are shared with the vnodes until the render is applied.
        if (propsById[st.focus]) propsById[st.focus].tabindex = "0";
        const rm = st.ring ? marks.find(m => m.id === st.ring) : null;
        if (rm) {
          const g = rm.geo;
          parts.push(g.r != null ? h("circle", { key: "ring", class: "nx-tr-ring", cx: g.cx, cy: g.cy, r: 6, "aria-hidden": "true" })
            : h("rect", { key: "ring", class: "nx-tr-ring", x: g.x - 2, y: g.y - 2, width: g.width + 4, height: g.height + 4, rx: 3, "aria-hidden": "true" }));
        }
      }

      // ---------- legend ----------
      const toggle = P.bool(s, "legendToggle");
      const legendSeries = allSeries;
      const nP = r.starts.length;
      let li = -1;
      if (legendVals) {
        const at = t => t == null ? -1 : r.starts.findIndex(d => d.getTime() === t);
        const focusMark = st.ring ? marks.find(m => m.id === st.ring) : null;
        li = at(st.hoverT);
        if (li < 0 && focusMark) li = focusMark.i;
        if (li < 0 && st.sel) li = at(st.sel.t);
        if (li < 0) for (let i = nP - 1; i >= 0; i--) { if (allSeries.some(x => x.cells && x.cells[i] && x.cells[i].c > 0)) { li = i; break; } }
        if (li < 0) li = nP - 1;
      }
      // When the values are for a period other than the last, the legend starts with that period's name.
      const legendPeriod = legendVals && li >= 0 && li !== nP - 1 ? [h("span", { key: "lp", class: "nx-tr-key nx-tr-last" }, [label(s, r.starts[li], bucket)])] : [];
      const legend = P.bool(s, "showLegend") ? h("div", { key: "legend", class: "nx-tr-legend" }, legendPeriod.concat(legendSeries.map((ser, si) => {
        const off = !!hidden[ser.key];
        const kids = [
          h("span", { key: "sw", class: (ser.isLine && combo ? "nx-tr-lineswatch" : "nx-tr-swatch") + " nx-tr-b" + ser.ck, "aria-hidden": "true" }, []),
          h("span", { key: "nm" }, [ser.name]),
          legendVals && li >= 0 ? h("span", { key: "lv", class: "nx-tr-last" }, [ser.isLine ? LF(ser.values[li]) : F(ser.values[li])]) : null
        ];
        if (!toggle) return h("span", { key: "k" + si, class: "nx-tr-key" }, kids);
        return h("button", {
          key: "k|" + ser.key, type: "button", class: "nx-tr-key nx-tr-keybtn" + (off ? " nx-tr-keyoff" : ""), "aria-pressed": off ? "false" : "true",
          title: P.txt(s, "textLegendHint", { series: ser.name }), onclick: () => { if (hidden[ser.key]) delete hidden[ser.key]; else hidden[ser.key] = true; nx.redraw(c); }
        }, kids);
      }))) : null;

      // ---------- the selection ----------
      const out = [head,
        h("svg", { key: "svg", class: "nx-tr-svg", viewBox: "0 0 " + W + " " + H, role: "group", "aria-label": [title || P.prop(s, "series1Label")].concat(decorText).join(". ") }, parts),
        legend];
      if (sel && !r.starts.some(d => d.getTime() === sel.t) && !st.busy) setTimeout(() => clear(true), 0);
      if (sel) {
        const i = r.starts.findIndex(d => d.getTime() === sel.t);
        const ser = sel.key ? allSeries.find(x => x.key === sel.key) : null;
        if (i >= 0 && (ser || !sel.key)) {
          const v = ser ? ser.values[i] : totals[i];
          const vars = { period: fullLabel(s, r.starts[i], bucket), series: ser ? ser.name : P.txt(s, "textTotal"), value: ser ? valueText(ser, v) : (countMeasure ? P.txt(s, "textCount", { n: F(v), noun: noun(v) }) : F(v)) };
          const conds = wantConds(ser, i);
          out.push(h("div", { key: "selbar", class: "nx-tr-bar" }, [
            h("span", { key: "t", role: "status" }, [P.txt(s, target ? "textFiltered" : "textSelected", vars)]),
            h("button", { key: "clear", type: "button", class: "nx-tr-clear", onclick: () => clear(true) }, [P.txt(s, "textClear")])
          ]));
          if (target && ser && (ser.other || ser.blank) && conds) out.push(h("div", { key: "nofilter", class: "nx-tr-note" }, [P.txt(s, "textNoFilter")]));
          if (listRows) {
            // A record can be in several series (opened and closed in the same period): list it once.
            const rows = ser ? (ser.cells[i].rows || []) : [...new Set([].concat(...vis.map(x => x.cells[i].rows || [])))];
            const max = Math.max(1, Math.round(P.num(s, "listMax")) || 25), tf = P.prop(s, "titleField"), df = P.prop(s, "detailField");
            if (!rows.length) out.push(h("div", { key: "none", class: "nx-tr-note" }, [P.txt(s, "textNone")]));
            else {
              const keys = new Set();
              const items = rows.slice(0, max).map((row, k) => {
                const t = tf ? row[tf] : null, d = df ? row[df] : null;
                const rid = row._id != null ? row._id : row.id != null ? row.id : row.Id;
                let key = rid != null ? "r" + rid : "k" + k; if (keys.has(key)) key += "~" + k; keys.add(key);
                return h("li", { key, class: "nx-tr-item" }, [
                  h("span", { key: "t" }, [t == null || t === "" ? P.txt(s, "textUntitled") : String(t)]),
                  d == null || d === "" ? null : h("span", { key: "d", class: "nx-tr-itemdetail" }, [String(d)])
                ]);
              });
              if (rows.length > max) items.push(h("li", { key: "more", class: "nx-tr-note" }, [P.txt(s, "textMore", { n: rows.length - max })]));
              out.push(h("ul", { key: "list", class: "nx-tr-list" }, items));
            }
          }
        }
      }
      if (st.err) out.push(h("div", { key: "ferr", class: "nx-tr-err" }, [st.err]));
      return wrap(out);

      // ---------- helpers that need the render's values ----------
      function padX(el) {
        try { const cs = getComputedStyle(el); return (parseFloat(cs.paddingLeft) || 0) + (parseFloat(cs.paddingRight) || 0) + (parseFloat(cs.borderLeftWidth) || 0) + (parseFloat(cs.borderRightWidth) || 0); } catch (e) { return 0; }
      }
      // Arrow keys move along the periods (Left/Right, or Up/Down on horizontal bars) and between
      // series in a period (the other pair); Home and End go to the ends. Enter or Space selects, Escape clears.
      function keyNav(e, id) {
        const k = e.key;
        if (k === "Enter" || k === " " || k === "Spacebar") { if (e.preventDefault) e.preventDefault(); const m = marks.find(x => x.id === id); if (m) choose(m.ser, m.i); return; }
        if (k === "Escape") { if (st.sel) { if (e.preventDefault) e.preventDefault(); clear(true); } return; }
        const m = marks.find(x => x.id === id); if (!m) return;
        const along = horiz ? { ArrowDown: 1, ArrowUp: -1 } : { ArrowRight: 1, ArrowLeft: -1 };
        const across = horiz ? { ArrowRight: 1, ArrowLeft: -1 } : { ArrowUp: 1, ArrowDown: -1 };
        let to = null;
        if (along[k]) { for (let i = m.i + along[k]; i >= 0 && i < n && !to; i += along[k]) to = marks.find(x => x.ser === m.ser && x.i === i) || null; }
        else if (across[k]) { const inP = marks.filter(x => x.i === m.i); const j = inP.indexOf(m) + across[k]; to = inP[j] || null; }
        else if (k === "Home" || k === "End") { const same = marks.filter(x => x.ser === m.ser); to = k === "Home" ? same[0] : same[same.length - 1]; }
        else return;
        if (e.preventDefault) e.preventDefault();
        if (!to) return;
        st.focus = to.id; st.ring = to.id;
        nx.redraw(c);
        setTimeout(() => { const el = document.getElementById(to.id); if (el && el.focus) el.focus(); }, 0);
      }
      function choose(ser, i) {
        if (st.busy) return;
        const key = P.prop(s, "clickSelects") === "period" ? null : ser.key;
        const t = r.starts[i].getTime();
        if (st.sel && st.sel.t === t && st.sel.key === key) return clear(true);
        st.sel = { key, t }; st.err = null;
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
        const ev = P.prop(s, "clickEvent"); if (!ev) return;
        const x = st.sel, i = x ? r.starts.findIndex(d => d.getTime() === x.t) : -1, ser = x && x.key ? allSeries.find(y => y.key === x.key) : null;
        nx.publish(ev, { component: "trend", period: i >= 0 ? iso(r.starts[i]) : null, periodEnd: i >= 0 ? iso(periodEnd(r.starts[i], bucket)) : null, series: ser ? ser.name : null, value: ser && i >= 0 ? ser.values[i] : null });
      }
      // The conditions for a selection: the period on its date field, and the split value (when it is one value).
      function wantConds(ser, i) {
        if (i < 0) return null;
        const start = r.starts[i], end = periodEnd(start, bucket);
        const which = ser ? ser.which : 1;
        const srcDate = ser ? ser.date : cfg.date1;
        const tf = which === 2 ? (P.prop(s, "targetDate2Field") || srcDate) : which === 1 ? (P.prop(s, "targetDateField") || srcDate) : srcDate;
        const out = [
          { field: tf, op: "gte", value: iso(start), name: "nxkit_trend_" + tf + "_from", quote: false },
          { field: tf, op: "lt", value: iso(end), name: "nxkit_trend_" + tf + "_to", quote: false }
        ];
        if (ser && cfg.splitField && !cfg.date2 && !ser.isLine && !ser.other && !ser.blank) {
          const sf = P.prop(s, "targetSplitField") || cfg.splitField;
          out.push({ field: sf, op: "=", value: String(ser.raw), name: "nxkit_trend_" + sf });
        }
        return out;
      }
      // Put the selection's period (and series) onto the model to filter, or take it off.
      function filterTarget() {
        const t = nx.findModel(P.prop(s, "targetModel"));
        if (!t) return;
        const m = t.model, x = st.sel;
        const i = x ? r.starts.findIndex(d => d.getTime() === x.t) : -1;
        const ser = x && x.key ? allSeries.find(y => y.key === x.key) : null;
        const want = x ? wantConds(ser, i) : null;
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
    }
  });
});

skuidModule.exports = { compute, growth, periodIndex, makeFmt, niceMax };
