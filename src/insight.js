// NX Kit: insight card (nxkit__insight)
//
// The consulting "action title" on a live dashboard: one sentence, written by
// the builder as a template, with {names} where computed figures go, for example
// "{top} raised the most requests this year: {top.value}, {top.vsAverage}
// {top.direction} the average site." Figures are computed in the browser from the
// loaded rows of page models (so each model's own conditions decide which rows
// count) and the card redraws whenever a model loads, saves or is filtered.
// Up to four figures, each one of:
//   - a number from rows: count, sum, average, lowest, highest, or the percent of
//     rows matching a condition, over the rows that pass an optional condition;
//   - the top or bottom group by a group field (its name, its number, the
//     average group, its gap to the average and its share);
//   - the difference or percent difference between two other figures.
// Optional: one figure shown large with a label, a Green / Amber / Red status chip
// from one figure against two limits (the chip always carries words), a trend
// line comparing one figure with the previous period, and a source line with an
// as-of date. Layouts: card, banner (a full width bar) and an inline sentence.
// The sentence is split into text and figure pieces and drawn with h(), never
// built as HTML. Every element carries a key (see nxcommon redraw note).

const styles = skuidRequire("insight.styles.js");
const schema = skuidRequire("insight.schema.js");
const nx = skuidRequire("nxcommon.js");
const P = nx.forSchema(schema);

const MAX = 4;
const ROW_KINDS = ["aggregate", "top", "bottom"];
const NEEDS_NUMBER = ["sum", "average", "min", "max"];

// ---------- pure helpers (exported for tests) ----------
function truthy(v) { return v === true || v === 1 || /^(true|1|yes|y)$/i.test(String(v == null ? "" : v).trim()); }
function numOf(v) { if (v == null || v === "" || typeof v === "boolean") return null; const n = Number(v); return isFinite(n) ? n : null; }
const lower = v => String(v == null ? "" : v).trim().toLowerCase();
function monthsBack(d, k) { return new Date(d.getFullYear(), d.getMonth() - k, 1); }
function lastDayOf(y, m) { return new Date(y, m + 1, 0); }

// Does row r pass the condition (field, op, value) on day `today`?
function matches(r, field, op, value, today) {
  if (!field || !op) return true;
  const v = r[field];
  const day = () => nx.toDay(v);
  switch (op) {
    case "eq": return lower(v) === lower(value);
    case "ne": return lower(v) !== lower(value);
    case "gt": case "ge": case "lt": case "le": {
      let a = numOf(v), b = numOf(value);
      if (a == null || b == null) { const da = nx.toDay(v), db = nx.toDay(value); if (!da || !db || typeof v === "number") return false; a = da.getTime(); b = db.getTime(); }
      return op === "gt" ? a > b : op === "ge" ? a >= b : op === "lt" ? a < b : a <= b;
    }
    case "contains": return lower(v).indexOf(lower(value)) >= 0;
    case "blank": return v == null || String(v).trim() === "";
    case "notBlank": return !(v == null || String(v).trim() === "");
    case "isTrue": return truthy(v);
    case "isFalse": return !truthy(v);
    case "beforeToday": { const d = day(); return !!d && d < today; }
    case "todayOrLater": { const d = day(); return !!d && d >= today; }
    case "lastDays": { const d = day(), n = Math.max(1, Math.round(numOf(value) || 30)); return !!d && d >= nx.addDays(today, -(n - 1)) && d <= today; }
    case "thisMonth": { const d = day(); return !!d && d.getFullYear() === today.getFullYear() && d.getMonth() === today.getMonth(); }
    case "thisQuarter": { const d = day(); return !!d && d.getFullYear() === today.getFullYear() && Math.floor(d.getMonth() / 3) === Math.floor(today.getMonth() / 3); }
    case "thisYear": { const d = day(); return !!d && d.getFullYear() === today.getFullYear(); }
    case "lastYear": { const d = day(); return !!d && d.getFullYear() === today.getFullYear() - 1; }
    default: return true;
  }
}
// One number from rows. spec: { agg, vf, filter: [f, op, v], match: [f, op, v] }. Returns { value, count }.
function aggregate(rows, spec, today) {
  const rs = (rows || []).filter(r => matches(r, spec.filter[0], spec.filter[1], spec.filter[2], today));
  const agg = spec.agg;
  if (agg === "count") return { value: rs.length, count: rs.length };
  if (agg === "percent") return { value: rs.length ? rs.filter(r => matches(r, spec.match[0], spec.match[1] || "eq", spec.match[2], today)).length / rs.length : null, count: rs.length };
  const nums = rs.map(r => numOf(r[spec.vf])).filter(v => v != null);
  if (agg === "sum") return { value: nums.reduce((a, b) => a + b, 0), count: rs.length };
  if (!nums.length) return { value: null, count: rs.length };
  if (agg === "average") return { value: nums.reduce((a, b) => a + b, 0) / nums.length, count: rs.length };
  if (agg === "min") return { value: Math.min.apply(null, nums), count: rs.length };
  return { value: Math.max.apply(null, nums), count: rs.length };
}
// The top (or bottom) group. Returns { label, value, average, vs, share, groups, count } or null.
function topGroup(rows, spec, today, bottom, blank) {
  const by = new Map();
  (rows || []).forEach(r => {
    const raw = r[spec.gf]; const k = raw == null || String(raw).trim() === "" ? blank : String(raw);
    if (!by.has(k)) by.set(k, []); by.get(k).push(r);
  });
  const groups = [];
  by.forEach((rs, label) => { const a = aggregate(rs, spec, today); if (a.value != null) groups.push({ label, value: a.value, count: a.count }); });
  if (!groups.length) return null;
  groups.sort((a, b) => (bottom ? a.value - b.value : b.value - a.value) || (a.label < b.label ? -1 : a.label > b.label ? 1 : 0));
  const best = groups[0];
  const pool = spec.compare === "others" ? groups.slice(1) : groups;
  const average = pool.length ? pool.reduce((a, g) => a + g.value, 0) / pool.length : null;
  const sum = groups.reduce((a, g) => a + g.value, 0);
  return {
    label: best.label, value: best.value, count: best.count, groups: groups.length, average,
    vs: average != null && average !== 0 ? (best.value - average) / Math.abs(average) : null,
    share: (spec.agg === "count" || spec.agg === "sum") && sum > 0 ? best.value / sum : null
  };
}
// Every figure: { n, name, kind, value, pct (value is a fraction), label?, average?, vs?, share?, groups?, count? }.
// ctx: { rowsOf(spec) -> rows, today, blank }.
function computeFigures(specs, ctx) {
  const out = {};
  const get = (n, depth) => {
    if (out[n] !== undefined) return out[n];
    const sp = specs.find(x => x.n === n);
    if (!sp || depth > MAX) return null;
    let r = null;
    if (sp.kind === "aggregate") { const a = aggregate(ctx.rowsOf(sp), sp, ctx.today); r = { value: a.value, count: a.count, pct: sp.agg === "percent" }; }
    else if (sp.kind === "top" || sp.kind === "bottom") { const t = topGroup(ctx.rowsOf(sp), sp, ctx.today, sp.kind === "bottom", ctx.blank); r = t ? Object.assign(t, { pct: sp.agg === "percent" }) : { value: null, pct: sp.agg === "percent" }; }
    else {
      const A = sp.a ? get(sp.a, depth + 1) : null, B = sp.b ? get(sp.b, depth + 1) : null;
      const a = A ? A.value : null, b = B ? B.value : null;
      if (sp.kind === "difference") r = { value: a != null && b != null ? a - b : null, pct: !!(A && A.pct && B && B.pct) };
      else r = { value: a != null && b != null && b !== 0 ? (a - b) / Math.abs(b) : null, pct: true };
    }
    r = Object.assign({ n, name: sp.name, kind: sp.kind }, r);
    out[n] = r;
    return r;
  };
  specs.forEach(sp => get(sp.n, 0));
  return out;
}
// The current and previous windows for a trend, as of `today`.
function windows(period, today) {
  const n = Number(period);
  if (n > 0) return { cur: [nx.addDays(today, -(n - 1)), today], prev: [nx.addDays(today, -(2 * n - 1)), nx.addDays(today, -n)] };
  const span = period === "year" ? 12 : period === "quarter" ? 3 : 1;
  const start = period === "year" ? new Date(today.getFullYear(), 0, 1) : period === "quarter" ? new Date(today.getFullYear(), Math.floor(today.getMonth() / 3) * 3, 1) : new Date(today.getFullYear(), today.getMonth(), 1);
  const pStart = monthsBack(start, span);
  const offset = nx.dayDiff(today, start);
  const pEndCap = nx.addDays(start, -1);
  let pEnd = nx.addDays(pStart, offset);
  if (pEnd > pEndCap) pEnd = pEndCap;
  return { cur: [start, today], prev: [pStart, pEnd] };
}
// Split a template into text and {placeholder} pieces: [{ text } | { name, part }].
function parseTemplate(t) {
  const out = [], re = /\{([A-Za-z][A-Za-z0-9_]*)(?:\.([A-Za-z]+))?\}/g;
  let last = 0, m;
  t = String(t == null ? "" : t);
  while ((m = re.exec(t))) {
    if (m.index > last) out.push({ text: t.slice(last, m.index) });
    out.push({ name: m[1], part: m[2] || "", raw: m[0] });
    last = re.lastIndex;
  }
  if (last < t.length) out.push({ text: t.slice(last) });
  return out;
}
function fmtNumber(v, o) {
  if (v == null || !isFinite(v)) return null;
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
function fmtPct(f, dec, signed) {
  if (f == null || !isFinite(f)) return null;
  const d = Math.max(0, Math.min(4, Math.round(dec || 0)));
  const x = Number((f * 100).toFixed(d));
  let t; try { t = new Intl.NumberFormat(undefined, { minimumFractionDigits: d, maximumFractionDigits: d }).format(Math.abs(x)); } catch (e) { t = Math.abs(x).toFixed(d); }
  return (signed ? (x > 0 ? "+" : x < 0 ? "-" : "") : (x < 0 ? "-" : "")) + t + "%";
}
// RAG status of value v: "green" | "amber" | "red".
function ragOf(v, dir, green, amber) {
  if (dir === "higher") return v >= green ? "green" : v >= amber ? "amber" : "red";
  return v <= green ? "green" : v <= amber ? "amber" : "red";
}

["nxkit__insight", "insight"].forEach(CID => {
  skuid.componentType.register(CID, {
    ...styles,
    schema,

    init(c) {
      c._sub = nx.subscribe("models.loaded", () => nx.redraw(c));
      c._sub2 = nx.subscribe("nxkit.filter.changed", () => setTimeout(() => nx.redraw(c), 50));
    },
    destroy(c) { nx.unsubscribe(c._sub); nx.unsubscribe(c._sub2); },

    render(c, s, cpi, h) {
      const layout = ["card", "banner", "inline"].indexOf(P.prop(s, "layout")) >= 0 ? P.prop(s, "layout") : "card";
      const rootCls = "nx-in nx-in-" + layout;
      const wrap = kids => h("div", { key: "nx-in-root", class: rootCls }, kids);
      const msg = (text, cls) => wrap([h("div", { key: "msg", class: cls || "nx-in-err" }, [text])]);

      const f = nx.findModel(s.model);
      if (!s.model || !f) return msg(P.txt(s, "textNoModel"));
      const today = nx.asOf(P.prop(s, "asOfDate"));
      const blank = P.txt(s, "textBlank");

      // ---- the figure specifications ----
      const specs = [];
      for (let n = 1; n <= MAX; n++) {
        const k = p => P.prop(s, "fig" + n + p);
        const name = String(k("Name") == null ? "" : k("Name")).trim().replace(/[^A-Za-z0-9_]/g, "");
        if (!name || !/^[A-Za-z]/.test(name)) { if (n === 1) continue; break; }
        const kind = ["aggregate", "top", "bottom", "difference", "percentDifference"].indexOf(k("Kind")) >= 0 ? k("Kind") : "aggregate";
        const agg = ["count", "sum", "average", "min", "max", "percent"].indexOf(k("Aggregate")) >= 0 ? k("Aggregate") : "count";
        const sp = {
          n, name, kind, agg, model: k("Model"), vf: k("ValueField"), gf: k("GroupField"), compare: k("Compare") === "others" ? "others" : "all",
          filter: [k("FilterField"), k("FilterField") ? k("FilterOp") : "", k("FilterValue")],
          match: [k("MatchField"), k("MatchOp") || "eq", k("MatchValue")],
          a: Number(k("A")) || 0, b: Number(k("B")) || 0,
          fmt: { dec: Number(k("Decimals")) || 0, prefix: k("Prefix") || "", suffix: k("Suffix") || "", compact: k("Compact") === true || k("Compact") === "true" }
        };
        let what = "";
        if (ROW_KINDS.indexOf(kind) >= 0 && NEEDS_NUMBER.indexOf(agg) >= 0 && !sp.vf) what = P.txt(s, "textNeedField");
        else if (ROW_KINDS.indexOf(kind) >= 0 && agg === "percent" && !sp.match[0]) what = P.txt(s, "textNeedMatch");
        else if ((kind === "top" || kind === "bottom") && !sp.gf) what = P.txt(s, "textNeedGroup");
        else if ((kind === "difference" || kind === "percentDifference") && (!sp.a || !sp.b)) what = P.txt(s, "textNeedPair");
        if (what) return msg(P.txt(s, "textSetup", { n, what }));
        specs.push(sp);
      }
      const modelOf = sp => (sp.model ? nx.findModel(sp.model) : null) || f;
      const used = specs.filter(sp => ROW_KINDS.indexOf(sp.kind) >= 0).map(modelOf).concat([f]);
      const isLoading = m => m.model.isLoading === true || (typeof m.model.isLoading === "function" && m.model.isLoading());
      if (used.some(m => isLoading(m) && !nx.rows(m).length)) return msg(P.txt(s, "textLoading"), "nx-in-empty");

      const figs = computeFigures(specs, { rowsOf: sp => nx.rows(modelOf(sp)), today, blank: blank });
      const pDec = P.num(s, "percentDecimals");

      // ---- the words each figure gives the sentence: vars["name"], vars["name.part"]; null = no value ----
      const vars = {};
      const dirWord = x => x == null ? null : x > 0 ? P.txt(s, "textAbove") : x < 0 ? P.txt(s, "textBelow") : P.txt(s, "textSame");
      const roundPct = x => x == null ? null : Number((x * 100).toFixed(Math.max(0, Math.min(4, pDec))));
      specs.forEach(sp => {
        const fg = figs[sp.n], nm = sp.name, set = (part, v) => { vars[part ? nm + "." + part : nm] = v == null ? null : String(v); };
        const fv = v => fg.pct ? fmtPct(v, pDec) : fmtNumber(v, sp.fmt);
        set("count", fg.count != null ? fmtNumber(fg.count, { dec: 0 }) : null);
        if (sp.kind === "aggregate") { set("", fv(fg.value)); set("value", fv(fg.value)); }
        else if (sp.kind === "top" || sp.kind === "bottom") {
          set("", fg.value == null ? null : fg.label); set("value", fv(fg.value)); set("average", fg.average == null ? null : fv(fg.average));
          set("vsAverage", fmtPct(fg.vs == null ? null : Math.abs(fg.vs), pDec)); set("signed", fmtPct(fg.vs, pDec, true));
          set("direction", dirWord(roundPct(fg.vs))); set("share", fmtPct(fg.share, pDec)); set("groups", fg.groups != null ? String(fg.groups) : null);
        } else if (sp.kind === "difference") {
          const r = fg.value == null ? null : (fg.pct ? roundPct(fg.value) : Number(fg.value.toFixed(Math.max(0, Math.min(6, sp.fmt.dec)))));
          set("", fg.value == null ? null : fv(Math.abs(fg.value))); set("value", fg.value == null ? null : fv(Math.abs(fg.value)));
          set("signed", fg.value == null ? null : (r > 0 ? "+" : "") + fv(fg.value)); set("direction", dirWord(r));
        } else {
          set("", fmtPct(fg.value == null ? null : Math.abs(fg.value), pDec)); set("value", fmtPct(fg.value == null ? null : Math.abs(fg.value), pDec));
          set("signed", fmtPct(fg.value, pDec, true)); set("direction", dirWord(roundPct(fg.value)));
        }
      });
      const known = name => specs.some(sp => sp.name === name);
      const flat = {}; Object.keys(vars).forEach(k => { flat[k] = vars[k] == null ? "" : vars[k]; });

      // ---- the sentence: text pieces and figure pieces ----
      const pieces = parseTemplate(P.prop(s, "template"));
      let missing = false;
      const figCls = "nx-in-fig" + (P.bool(s, "boldFigures") ? "" : " nx-in-plain") + (P.bool(s, "colourFigures") ? " nx-in-figc" : "");
      const sentence = pieces.map((p, i) => {
        if (p.text != null) return p.text;
        if (!known(p.name)) return p.raw; // a name no figure has: left as written, so the builder sees it
        const v = vars[p.part ? p.name + "." + p.part : p.name];
        if (v === undefined) return p.raw;
        if (v === null) { missing = true; return ""; }
        return h("span", { key: "p" + i, class: figCls }, [v]);
      });
      const lvl = String(P.prop(s, "headingLevel"));
      const tag = ["2", "3", "4", "5", "6"].indexOf(lvl) >= 0 ? "h" + lvl : "p";
      const headCls = layout === "inline" ? "nx-in-headi" : "nx-in-head" + (layout === "banner" ? " nx-in-headb" : "");
      const headline = missing || !pieces.length
        ? h(tag, { key: "head-empty", class: headCls + " nx-in-empty" }, [P.txt(s, "textNoData")])
        : h(tag, { key: "head", class: headCls }, sentence);

      // ---- big figure ----
      let big = null;
      const bigN = Number(P.prop(s, "bigFigure")) || 0, bigSp = specs.find(sp => sp.n === bigN);
      if (bigSp && !missing) {
        const bv = vars[bigSp.name + ".value"] != null ? vars[bigSp.name + ".value"] : vars[bigSp.name];
        if (bv != null) {
          const label = P.txt(s, "bigLabel", flat);
          big = h("div", { key: "big", class: "nx-in-bigwrap" }, [
            h("span", { key: "v", class: "nx-in-big" + (layout === "banner" ? " nx-in-bigb" : "") }, [bv]),
            label ? h("span", { key: "l", class: "nx-in-biglabel" }, [label]) : null
          ]);
        }
      }

      // ---- status chip ----
      let chip = null;
      const ragN = Number(P.prop(s, "ragFigure")) || 0, ragSp = specs.find(sp => sp.n === ragN);
      if (ragSp && figs[ragN] && figs[ragN].value != null) {
        const fg = figs[ragN], v = fg.pct ? fg.value * 100 : fg.value;
        const g = numOf(P.prop(s, "ragGreen")), a = numOf(P.prop(s, "ragAmber"));
        if (g != null && a != null) {
          const st = ragOf(v, P.prop(s, "ragDirection") === "higher" ? "higher" : "lower", g, a);
          const status = P.txt(s, st === "green" ? "textRagGreen" : st === "amber" ? "textRagAmber" : "textRagRed");
          const value = vars[ragSp.name + ".value"] != null ? vars[ragSp.name + ".value"] : (vars[ragSp.name] || "");
          const cv = Object.assign({}, flat, { status, value });
          chip = h("span", { key: "chip-" + st, class: (layout === "inline" ? "nx-in-chipi" : "nx-in-chip") + " nx-in-rag-" + st, role: "img", "aria-label": P.txt(s, "textRagAria", cv) }, [
            h("span", { key: "d", class: "nx-in-dot nx-in-dot-" + st, "aria-hidden": "true" }, []),
            h("span", { key: "t" }, [P.txt(s, "textRagChip", cv)])
          ]);
        }
      }

      // ---- trend against the previous period ----
      let trend = null;
      const trN = Number(P.prop(s, "trendFigure")) || 0, trSp = specs.find(sp => sp.n === trN), dF = P.prop(s, "trendDateField");
      if (trSp && trSp.kind === "aggregate" && dF) {
        const period = ["7", "30", "90", "365", "month", "quarter", "year"].indexOf(String(P.prop(s, "trendPeriod"))) >= 0 ? String(P.prop(s, "trendPeriod")) : "month";
        const w = windows(period, today), rows = nx.rows(modelOf(trSp));
        const inWin = (r, win) => { const d = nx.toDay(r[dF]); return !!d && d >= win[0] && d <= win[1]; };
        const cur = aggregate(rows.filter(r => inWin(r, w.cur)), trSp, today).value, prev = aggregate(rows.filter(r => inWin(r, w.prev)), trSp, today).value;
        if (cur != null && prev != null) {
          const pct = trSp.agg === "percent";
          const fv = v => pct ? fmtPct(v, pDec) : fmtNumber(v, trSp.fmt);
          const d = cur - prev;
          const asPct = P.prop(s, "trendShow") !== "value" && !pct && prev !== 0;
          const shown = asPct ? Number((Math.abs(d / prev) * 100).toFixed(Math.max(0, Math.min(4, pDec)))) : Math.abs(d);
          const change = asPct ? fmtPct(Math.abs(d / prev), pDec) : fv(Math.abs(d));
          const dir = (asPct ? shown === 0 : fv(Math.abs(d)) === fv(0)) ? 0 : d > 0 ? 1 : -1;
          const periodName = Number(period) > 0 ? P.txt(s, "textPeriodDays", { n: period }) : P.txt(s, period === "year" ? "textPeriodYear" : period === "quarter" ? "textPeriodQuarter" : "textPeriodMonth");
          const tv = { change, current: fv(cur), previous: fv(prev), period: periodName };
          const good = P.prop(s, "trendGood");
          const tone = dir === 0 || good === "neutral" ? "flat" : (dir > 0) === (good !== "bad") ? "good" : "bad";
          trend = h("span", { key: "trend", class: "nx-in-trend" + (layout === "inline" ? " nx-in-sourcei" : "") }, [
            dir !== 0 ? h("span", { key: "a", class: "nx-in-arrow nx-in-" + tone, "aria-hidden": "true" }, [dir > 0 ? "▲" : "▼"]) : null,
            h("span", { key: "t" }, [P.txt(s, dir > 0 ? "textTrendUp" : dir < 0 ? "textTrendDown" : "textTrendSame", tv)])
          ]);
        }
      }

      // ---- source and as-of date ----
      let sourceEl = null;
      const src = P.prop(s, "source"), parts = [];
      if (src) parts.push(P.txt(s, "textSource", { source: src }));
      if (P.bool(s, "showAsOf")) {
        let ds; try { ds = new Intl.DateTimeFormat(undefined, { day: "numeric", month: "short", year: "numeric" }).format(today); } catch (e) { ds = today.toDateString(); }
        parts.push(P.txt(s, "textAsOf", { date: ds }));
      }
      if (parts.length) {
        const k2 = [];
        parts.forEach((t, i) => { if (i) k2.push(h("span", { key: "sep" + i, class: "nx-in-sep", "aria-hidden": "true" }, ["·"])); k2.push(h("span", { key: "s" + i }, [t])); });
        sourceEl = h(layout === "inline" ? "span" : "div", { key: "source", class: layout === "inline" ? "nx-in-sourcei" : "nx-in-source" }, k2);
      }

      // ---- layouts ----
      const kicker = P.prop(s, "kicker") ? h("div", { key: "kicker", class: "nx-in-kicker" }, [P.prop(s, "kicker")]) : null;
      if (layout === "inline") return wrap([headline, chip, trend, sourceEl]);
      if (layout === "banner") {
        return wrap([
          h("div", { key: "row", class: "nx-in-brow" }, [
            big,
            h("div", { key: "main", class: "nx-in-main" }, [kicker, headline, trend ? h("div", { key: "tr", class: "nx-in-btrend" }, [trend]) : null]),
            chip
          ]),
          sourceEl
        ]);
      }
      return wrap([
        h("div", { key: "top", class: "nx-in-top" }, [h("div", { key: "main", class: "nx-in-main" }, [kicker, headline]), chip]),
        big || trend ? h("div", { key: "meta", class: "nx-in-meta" }, [big, trend]) : null,
        sourceEl
      ]);
    }
  });
});

skuidModule.exports = { matches, aggregate, topGroup, computeFigures, windows, parseTemplate, fmtNumber, fmtPct, ragOf };
