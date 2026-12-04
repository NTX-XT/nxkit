// NX Kit: waterfall chart (nxkit__waterfall)
//
// A waterfall (bridge) chart computed in the browser from the loaded rows of any
// page model: how a start value moves to an end value through increases and
// decreases, or how parts build up to a total. The steps come from one row each
// (rows mode, with an optional row type field marking totals and subtotals), from
// the model's rows grouped by a field (roll up: sum, count or average, ordered by
// size, label or a fixed order, the smallest groups combined as Other), or from a
// difference per group (field A minus field B; the chart runs from the total of A
// to the total of B, for example inherent to residual risk).
// Build-up (from the start step by step to the total) or build-down (the total
// first, then each step taken away from it); vertical columns or horizontal bars.
// Increases and decreases in their own colours (swap them when a decrease is good),
// start, end and totals in a total colour, dashed connectors between bars, value
// labels that never overlap (they turn upright or hide when bars are too narrow),
// category labels that wrap, then rotate, then thin out as space runs short.
// Click a step (or Enter/Space on it) to list its rows underneath and/or filter
// another model (conditions nxkit_waterfall_<field>), Escape or Clear to undo.
// Arrow keys move between bars. Every element carries a key (see nxcommon redraw note).

const styles = skuidRequire("waterfall.styles.js");
const schema = skuidRequire("waterfall.schema.js");
const nx = skuidRequire("nxcommon.js");
const P = nx.forSchema(schema);

const SEP = "\u001f";
const ROLES = ["success", "error", "primary", "neutral", "orange", "warning"];
const role = (v, d) => ROLES.indexOf(v) >= 0 ? v : d;
const EPS = 1e-9;

// ---------- numbers ----------
function num(v) {
  if (v == null || v === "") return null;
  const n = typeof v === "number" ? v : Number(String(v).replace(/,/g, ""));
  return isFinite(n) ? n : null;
}
function clean(v) { return Math.abs(v) < EPS ? 0 : Math.round(v * 1e9) / 1e9; }
// 1234.5 -> "1,234.5"; compact: 12400 -> "12.4k" (suffixes from properties).
function fmtNum(v, o) {
  if (v == null || !isFinite(v)) return "";
  const a = Math.abs(v);
  let body;
  if (o.compact && a >= 1000) {
    const unit = a >= 1e9 ? [1e9, o.b] : a >= 1e6 ? [1e6, o.m] : [1e3, o.k];
    const x = a / unit[0], d = x >= 100 ? 0 : 1;
    body = groups(x.toFixed(d).replace(/\.0$/, "")) + unit[1];
  } else body = groups(a.toFixed(Math.max(0, Math.min(6, o.decimals || 0))));
  const neg = v < 0 && Number(body.replace(/[^0-9.]/g, "")) !== 0;
  return (neg ? "−" : (o.plus && v > 0 ? "+" : "")) + (o.prefix || "") + body + (o.suffix || "");
}
function groups(fixed) { const p = String(fixed).split("."); p[0] = p[0].replace(/\B(?=(\d{3})+(?!\d))/g, ","); return p.join("."); }
// Round step for about `count` ticks over a span.
function niceStep(span, count) {
  if (!(span > 0)) return 1;
  const raw = span / Math.max(1, count), p = Math.pow(10, Math.floor(Math.log10(raw))), n = raw / p;
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * p;
}

// ---------- the steps (pure, testable outside Apps) ----------
// cfg: { mode, label, value, group, agg, a, b, type, typeMap {value: kind}, totalFrom, sortField, sortDir,
//        orderBy, fixed [{ value, subtotal }], topN, startMode, startValue, startField, showEnd, variant,
//        text: { start, end, other, blank } }
// Returns { items, excluded, base, final }. Every item:
//   { id, kind: "start" | "step" | "subtotal" | "total" | "end", label, value (the step, or a total's height),
//     from, to (the levels the bar spans, in the order they are reached), rows, raw, other, blank }
function rowId(r, idx) { const id = r._id != null ? r._id : r.Id != null ? r.Id : r.id != null ? r.id : null; return id != null ? "r#" + String(id) : "r@" + idx; }
// Lookups keyed by data or property values are made with no prototype, so a value such as
// "constructor" or "__proto__" is an ordinary key, not a built-in.
const own = (o, k) => o != null && Object.prototype.hasOwnProperty.call(o, k);
function compute(data, cfg) {
  data = data || [];
  const seq = []; // steps and totals in order (before the start and end are added)
  let excluded = 0, startVal = null, endFromData = null;
  const text = v => v == null || v === "" ? null : String(v);

  if (cfg.mode === "rows") {
    let rows = data.map((r, i) => ({ r, i }));
    if (cfg.sortField) {
      const dir = cfg.sortDir === "desc" ? -1 : 1, f = cfg.sortField;
      rows.sort((x, y) => {
        const a = x.r[f], b = y.r[f];
        const an = num(a), bn = num(b);
        let c;
        if (a == null || a === "") c = b == null || b === "" ? 0 : 1;
        else if (b == null || b === "") c = -1;
        else if (an != null && bn != null) c = (an - bn) * dir;
        else c = String(a).localeCompare(String(b)) * dir;
        return c || x.i - y.i;
      });
    }
    rows.forEach(({ r, i }) => {
      const tk = cfg.type ? String(r[cfg.type] == null ? "" : r[cfg.type]) : null;
      const t = tk != null && own(cfg.typeMap, tk) ? cfg.typeMap[tk] : null;
      const lv = text(r[cfg.label]);
      const it = { id: rowId(r, i), label: lv == null ? cfg.text.blank : lv, rows: [r], raw: lv, rawVal: r[cfg.label], blank: lv == null, other: false };
      const v = num(r[cfg.value]);
      if (t === "total" || t === "subtotal") { it.kind = t; it.rowValue = v; seq.push(it); }
      else if (v == null) excluded++;
      else { it.kind = "step"; it.value = v; seq.push(it); }
    });
  } else {
    const diff = cfg.mode === "difference";
    const groupsM = new Map();
    data.forEach(r => {
      const gv = text(r[cfg.group]), key = gv == null ? SEP + "blank" : gv;
      let g = groupsM.get(key);
      if (!g) { g = { key, raw: gv, rawVal: r[cfg.group], blank: gv == null, rows: [], n: 0, sa: 0, na: 0, sb: 0, nb: 0 }; groupsM.set(key, g); }
      g.rows.push(r); g.n++;
      if (diff) {
        const a = num(r[cfg.a]), b = num(r[cfg.b]);
        if (cfg.agg !== "count" && (a == null || b == null)) excluded++;
        if (a != null) { g.sa += a; g.na++; } if (b != null) { g.sb += b; g.nb++; }
      } else if (cfg.agg !== "count") {
        const v = num(r[cfg.value]);
        if (v == null) excluded++; else { g.sa += v; g.na++; }
      }
    });
    const aggOf = (s, n, count) => cfg.agg === "count" ? count : cfg.agg === "average" ? (n ? s / n : 0) : s;
    const finish = g => {
      g.A = aggOf(g.sa, g.na, g.n);
      g.B = diff ? aggOf(g.sb, g.nb, g.n) : 0;
      g.value = clean(diff ? g.B - g.A : g.A);
      return g;
    };
    let list = [...groupsM.values()].map(finish);
    const byLabel = (x, y) => (x.blank ? 1 : 0) - (y.blank ? 1 : 0) || String(x.raw || "").localeCompare(String(y.raw || ""));
    const bySize = (x, y) => Math.abs(y.value) - Math.abs(x.value) || byLabel(x, y);
    const subAfter = Object.create(null);
    if (cfg.orderBy === "label") list.sort(byLabel);
    else if (cfg.orderBy === "valueAsc") list.sort((x, y) => -bySize(x, y));
    else if (cfg.orderBy === "fixed") {
      const pos = Object.create(null); (cfg.fixed || []).forEach((f, i) => { if (pos[f.value] == null) { pos[f.value] = i; if (f.subtotal) subAfter[f.value] = f.subtotal; } });
      list.sort((x, y) => {
        const px = x.raw != null && pos[x.raw] != null ? pos[x.raw] : Infinity, py = y.raw != null && pos[y.raw] != null ? pos[y.raw] : Infinity;
        return px !== py ? (px < py ? -1 : 1) : bySize(x, y);
      });
    } else if (cfg.orderBy !== "data") list.sort(bySize);
    // Top n: the rest join Other (always last).
    const top = Math.max(0, Math.round(cfg.topN || 0));
    if (top > 0 && list.length > top) {
      const rest = list.slice(top);
      const o = { key: SEP + "other", raw: null, blank: false, other: true, rows: [], n: 0, sa: 0, na: 0, sb: 0, nb: 0 };
      rest.forEach(g => { o.rows = o.rows.concat(g.rows); o.n += g.n; o.sa += g.sa; o.na += g.na; o.sb += g.sb; o.nb += g.nb; });
      // Other is the sum of its groups (an average of averages would not add up), except for average itself.
      if (cfg.agg === "average") finish(o);
      else { o.A = rest.reduce((t, g) => t + g.A, 0); o.B = rest.reduce((t, g) => t + g.B, 0); o.value = clean(diff ? o.B - o.A : o.A); }
      list = list.slice(0, top).concat([o]);
    }
    list.forEach(g => {
      seq.push({ id: g.other ? "g~other" : "g#" + g.key, kind: "step", label: g.other ? cfg.text.other : g.blank ? cfg.text.blank : g.raw, value: g.value, rows: g.rows, raw: g.raw, rawVal: g.rawVal, blank: g.blank, other: !!g.other, A: g.A, B: g.B });
      if (!g.other && g.raw != null && own(subAfter, g.raw) && subAfter[g.raw]) seq.push({ id: "s#" + g.key, kind: "subtotal", label: subAfter[g.raw], rows: [], raw: null, blank: false, other: false });
    });
    if (diff) { startVal = clean(list.reduce((t, g) => t + g.A, 0)); endFromData = clean(list.reduce((t, g) => t + g.B, 0)); }
  }

  if (cfg.mode !== "difference") {
    if (cfg.startMode === "fixed") startVal = num(cfg.startValue) || 0;
    else if (cfg.startMode === "field" && cfg.startField) startVal = clean(data.reduce((t, r) => t + (num(r[cfg.startField]) || 0), 0));
  }

  // An opening balance: a typed total (with its own value) before any step, when no start is set
  // up, is the start bar. Build-down then puts it last at its own value, and percentages use it.
  let openRow = null;
  if (startVal == null && seq.length > 1 && seq[0].kind === "total" && seq[0].rowValue != null) {
    openRow = seq.shift();
    startVal = openRow.rowValue;
  }

  // ---- build-up levels ----
  let running = startVal || 0, any = startVal != null;
  seq.forEach(it => {
    if (it.kind === "step") { it.from = running; running = clean(running + it.value); it.to = running; any = true; return; }
    const own = it.rowValue != null && (cfg.totalFrom === "row" || !any);
    it.value = own ? it.rowValue : running;
    running = it.value; it.from = 0; it.to = it.value; any = true;
  });
  const final = cfg.mode === "difference" && endFromData != null ? endFromData : running;
  // A typed total as the very last row is the end bar.
  const lastTyped = seq.length && seq[seq.length - 1].kind === "total" ? seq[seq.length - 1] : null;
  const start = openRow ? Object.assign(openRow, { kind: "start", value: startVal, from: 0, to: startVal })
    : startVal != null ? { id: "start", kind: "start", label: cfg.text.start, value: startVal, from: 0, to: startVal, rows: [], raw: null } : null;
  const end = lastTyped ? Object.assign(lastTyped, { kind: "end" }) : cfg.showEnd ? { id: "end", kind: "end", label: cfg.text.end, value: final, from: 0, to: final, rows: [], raw: null } : null;
  const middle = lastTyped ? seq.slice(0, -1) : seq;
  let items;
  if (cfg.variant === "down") {
    // The total first, then each step taken away from it in turn, back down to the start (or zero).
    items = [];
    const top = lastTyped ? lastTyped.value : final;
    if (end) items.push(Object.assign(end, { value: top, from: 0, to: top }));
    let run = top;
    middle.forEach(it => {
      if (it.kind === "step") { it.from = run; run = clean(run - it.value); it.to = run; }
      else { it.value = run; it.from = 0; it.to = run; }
      items.push(it);
    });
    if (start) items.push(start);
  } else items = (start ? [start] : []).concat(middle).concat(end ? [end] : []);
  const base = startVal != null && startVal !== 0 ? startVal : (final !== 0 ? final : null);
  return { items, excluded, base, final, start: startVal };
}

// ---------- text measuring (canvas when there is one, else an estimate) ----------
let ctx = null, ctxTried = false;
const widths = new Map();
function measure(str, font, px) {
  str = String(str == null ? "" : str);
  const key = font + SEP + str;
  if (widths.has(key)) return widths.get(key);
  if (!ctxTried) { ctxTried = true; try { const cv = document.createElement("canvas"); ctx = (cv.getContext && cv.getContext("2d")) || null; } catch (e) { ctx = null; } }
  let w = str.length * px * 0.56;
  if (ctx) { try { ctx.font = font; const m = ctx.measureText(str).width; if (m > 0 || !str) w = m; } catch (e) { } }
  if (widths.size > 4000) widths.clear();
  widths.set(key, w);
  return w;
}
// Greedy wrap into lines no wider than w. Returns the number of lines and whether a word is too wide.
function wrapLines(str, w, mw) {
  const words = String(str).split(/\s+/).filter(Boolean);
  let lines = 0, cur = 0, tooWide = false;
  const sp = mw(" ");
  words.forEach(word => {
    const ww = mw(word);
    if (ww > w) tooWide = true;
    if (!lines || cur + sp + ww > w) { lines++; cur = ww; } else cur += sp + ww;
  });
  return { lines: Math.max(1, lines), tooWide };
}

// ---------- CSV ----------
function csvCell(v) {
  if (v == null) return "";
  let t = String(v);
  if (typeof v === "string" && /^[=+\-@\t\r]/.test(t)) t = "'" + t; // text that a spreadsheet would run as a formula
  return /[",\n\r]/.test(t) ? '"' + t.replace(/"/g, '""') + '"' : t;
}
function toCsv(rows) { return rows.map(r => r.map(csvCell).join(",")).join("\r\n"); }

function conditionFor(model, field, name, quote) {
  let cond = null;
  try { cond = model.getConditionByName(name); } catch (e) { }
  if (!cond) {
    model.addCondition({ type: "fieldvalue", field, operator: "=", value: "", name, encloseValueInQuotes: quote, inactive: true });
    try { cond = model.getConditionByName(name); } catch (e) { }
    try { model.deactivateCondition(cond); } catch (e) { }
  }
  return cond;
}

let uid = 0; // makes tooltip ids unique when a page has several waterfalls
["nxkit__waterfall", "waterfall"].forEach(CID => {
  skuid.componentType.register(CID, {
    ...styles,
    schema,

    init(c) {
      // active: the bar that can be tabbed to. ring: the bar showing a keyboard focus ring.
      // tip: the id of the bar with the tooltip. sel: the selected step. snap: rows seen while
      // nothing was selected (so the chart survives filtering the model it reads).
      // applied: the conditions currently on the filtered model.
      c._uid = ++uid;
      c._st = { w: 0, ff: "", active: null, ring: null, tip: null, sel: null, selRaw: null, busy: false, err: null, snap: null, applied: [], el: null };
      c._sub = nx.subscribe("models.loaded", () => nx.redraw(c));
    },
    destroy(c) {
      nx.clearApplied(c._st); // switch off any filter this component left on another model
      nx.unsubscribe(c._sub);
      try { if (c._st.ro) c._st.ro.disconnect(); } catch (e) { }
      try { if (c._st.onResize) window.removeEventListener("resize", c._st.onResize); } catch (e) { }
    },

    render(c, s, cpi, h) {
      const st = c._st;
      const wrap = kids => h("div", { key: "nx-wf-root", class: "nx-wf" }, kids);
      const msg = key => wrap([h("div", { key: "setup", class: "nx-wf-empty" }, [P.txt(s, key)])]);

      const f = nx.findModel(s.model);
      if (!s.model || !f) return msg("textNoModel");
      const mode = ["rows", "rollup", "difference"].indexOf(P.prop(s, "dataMode")) >= 0 ? P.prop(s, "dataMode") : "rows";
      const agg = ["sum", "count", "average"].indexOf(P.prop(s, "aggregate")) >= 0 ? P.prop(s, "aggregate") : "sum";
      const F = k => { const v = P.prop(s, k); return v && typeof v === "object" ? (v.id || "") : (v || ""); };
      const labelF = F("labelField"), valueF = F("valueField"), groupF = F("groupField"), aF = F("fieldA"), bF = F("fieldB");
      if (mode === "rows" && (!labelF || !valueF)) return msg("textNeedRows");
      if (mode === "rollup" && (!groupF || (!valueF && agg !== "count"))) return msg("textNeedRollup");
      if (mode === "difference" && (!groupF || ((!aF || !bF) && agg !== "count"))) return msg("textNeedDifference");
      const stepField = mode === "rows" ? labelF : groupF;

      const target = nx.findModel(P.prop(s, "targetModel"));
      const sameModel = !!target && target.model === f.model;
      let data = nx.rows(f);
      if (!st.sel && !st.busy) st.snap = data.length ? data.slice() : null;
      else if (sameModel && st.snap) data = st.snap;

      const title = P.prop(s, "title"), subtitle = P.prop(s, "subtitle");
      const compact = P.bool(s, "compact");
      const loading = f.model.isLoading === true || (typeof f.model.isLoading === "function" && f.model.isLoading());
      const headLeft = [];
      if (title) headLeft.push(h("div", { key: "title", class: "nx-wf-title" }, [title]));
      if (subtitle) headLeft.push(h("div", { key: "sub", class: "nx-wf-sub" }, [subtitle]));
      const showExport = P.bool(s, "showExport");
      const head = (withExport) => (headLeft.length || withExport) ? h("div", { key: "head", class: "nx-wf-head" }, [
        h("div", { key: "hl", class: "nx-wf-heads" }, headLeft),
        withExport ? h("button", { key: "export", type: "button", class: "nx-wf-btn", onclick: () => download() }, [P.txt(s, "textExport")]) : null
      ]) : null;
      if (!data.length) return wrap([head(false), h("div", { key: "empty", class: "nx-wf-empty" }, [P.txt(s, loading ? "textLoading" : "textEmpty")])]);

      // ---- the steps ----
      const typeMap = Object.create(null);
      for (let n = 1; n <= 4; n++) {
        const v = String(P.prop(s, "type" + n + "Value") || "").trim();
        if (v && typeMap[v] == null) typeMap[v] = ["total", "subtotal", "step"].indexOf(P.prop(s, "type" + n + "Kind")) >= 0 ? P.prop(s, "type" + n + "Kind") : "total";
      }
      const fixed = [];
      for (let n = 1; n <= 12; n++) {
        const v = String(P.prop(s, "order" + n + "Value") || "").trim(); if (!v) break;
        fixed.push({ value: v, subtotal: String(P.prop(s, "order" + n + "Subtotal") || "").trim() });
      }
      const variant = P.prop(s, "variant") === "down" ? "down" : "up";
      const R = compute(data, {
        mode, label: labelF, value: valueF, group: groupF, agg, a: aF, b: bF, type: F("typeField"), typeMap,
        totalFrom: P.prop(s, "totalValueFrom") === "row" ? "row" : "computed", sortField: F("sortField"), sortDir: P.prop(s, "sortDirection"),
        orderBy: P.prop(s, "orderBy"), fixed, topN: P.num(s, "topN"),
        startMode: P.prop(s, "startMode"), startValue: P.prop(s, "startValue"), startField: F("startField"),
        showEnd: P.bool(s, "showEnd"), variant,
        text: { start: P.txt(s, "startLabel"), end: P.txt(s, "endLabel"), other: P.txt(s, "textOther"), blank: P.txt(s, "textBlank") }
      });
      const items = R.items;
      if (!items.length) return wrap([head(false), h("div", { key: "empty", class: "nx-wf-empty" }, [P.txt(s, "textEmpty")]),
        R.excluded ? h("div", { key: "excluded", class: "nx-wf-note" }, [P.txt(s, "textExcluded", { n: R.excluded, noun: noun(R.excluded) })]) : null]);
      const byId = {}; items.forEach(it => { byId[it.id] = it; });
      if (!st.active || !byId[st.active]) st.active = items[0].id;
      if (st.sel && !byId[st.sel]) { st.sel = null; if (st.applied.length && !st.busy) setTimeout(() => clear(true), 0); }

      // ---- formats and colours ----
      const fo = { decimals: Math.round(P.num(s, "decimals")), prefix: P.prop(s, "valuePrefix") || "", suffix: P.prop(s, "valueSuffix") || "", compact: P.bool(s, "compactNumbers"), k: P.txt(s, "textThousands"), m: P.txt(s, "textMillions"), b: P.txt(s, "textBillions") };
      const fmt = (v, plus) => fmtNum(v, Object.assign({ plus: plus && P.bool(s, "showSign") }, fo));
      const fmtPlain = v => fmtNum(v, Object.assign({}, fo, { plus: false }));
      const pct = v => R.base ? P.txt(s, "textPercent", { n: fmtNum(100 * v / Math.abs(R.base), { decimals: Math.abs(100 * v / R.base) < 10 ? 1 : 0, plus: P.bool(s, "showSign") }).replace(/\.0(?=$|[^0-9])/, "") }) : "";
      const isStep = it => it.kind === "step";
      const good = P.bool(s, "decreaseIsGood");
      let incRole = role(P.prop(s, "increaseColour"), "success"), decRole = role(P.prop(s, "decreaseColour"), "error");
      if (good) { const t = incRole; incRole = decRole; decRole = t; }
      const totRole = role(P.prop(s, "totalColour"), "primary"), subRole = role(P.prop(s, "subtotalColour"), "primary");
      // In build-down a positive step is still an increase: its colour keeps its meaning.
      const dirOf = it => it.value >= 0 ? "inc" : "dec";
      const colourCls = it => isStep(it) ? "nx-wf-c-" + (dirOf(it) === "inc" ? incRole : decRole) : it.kind === "subtotal" ? "nx-wf-s-" + subRole : "nx-wf-c-" + totRole;
      const kindText = it => isStep(it) ? P.txt(s, dirOf(it) === "inc" ? "textIncrease" : "textDecrease") : it.kind === "subtotal" ? P.txt(s, "textSubtotal") : P.txt(s, "textTotal");
      const showPct = P.bool(s, "showPercent") && R.base != null;
      const valText = it => {
        const v = isStep(it) ? fmt(it.value, true) : fmtPlain(it.value);
        return showPct && isStep(it) ? P.txt(s, "textValuePercent", { value: v, percent: pct(it.value) }) : v;
      };

      // ---- geometry ----
      const tipId = "nx-wf-tip-" + c._uid;
      const horiz = P.prop(s, "orientation") === "horizontal";
      const W = Math.max(160, Math.round(st.w || 640));
      const px = compact ? 11 : 12, lh = Math.round(px * 1.3);
      const ff = st.ff || "system-ui, sans-serif";
      const mw = t => measure(t, px + "px " + ff, px), mwb = t => measure(t, "600 " + px + "px " + ff, px);
      const showValues = P.bool(s, "showValues");
      const vals = items.map(it => valText(it));
      const valW = items.map((it, i) => (isStep(it) ? mw(vals[i]) : mwb(vals[i])) + 2);
      const maxValW = showValues ? Math.max.apply(null, valW) : 0;
      // The same value with its percentage on a second line (for columns too narrow for one line).
      const stack = items.map(it => isStep(it) && showPct ? [fmt(it.value, true), pct(it.value)] : [isStep(it) ? fmt(it.value, true) : fmtPlain(it.value)]);
      const stackW = showValues ? Math.max.apply(null, items.map((it, i) => Math.max.apply(null, stack[i].map(t => (isStep(it) ? mw(t) : mwb(t)) + 2)))) : 0;
      let lo = 0, hi = 0;
      items.forEach(it => { lo = Math.min(lo, it.from, it.to); hi = Math.max(hi, it.from, it.to); });
      if (hi - lo < EPS) hi = lo + 1;
      const showAxis = P.bool(s, "showAxis"), showGrid = P.bool(s, "showGridlines");
      const n = items.length;
      const kids = [];
      const pos = {}; // id -> bar rectangle, for the tooltip and keyboard
      const p2 = v => (Math.round(v * 100) / 100) + "px";
      const connectors = P.bool(s, "showConnectors");
      let chartH;
      const tickList = (len) => {
        const step = niceStep(hi - lo, Math.max(2, Math.min(8, Math.floor(len / (horiz ? 90 : 48)))));
        const a = Math.floor(lo / step + EPS) * step, b = Math.ceil(hi / step - EPS) * step;
        const t = []; for (let k = 0, v = a; v <= b + step * 1e-6 && k < 50; k++, v = a + k * step) t.push(clean(v));
        // Tick labels carry only the decimals the step needs.
        const dec = step >= 1 ? 0 : Math.min(6, Math.ceil(-Math.log10(step) - EPS));
        const txt = t.map(v => fmtNum(v, Object.assign({}, fo, { plus: false, decimals: fo.compact && Math.abs(v) >= 1000 ? fo.decimals : dec })));
        return { a, b, t, txt };
      };

      if (!horiz) {
        // ---- vertical columns ----
        const plotH = Math.max(80, Math.round(P.num(s, "height")) || 300);
        const tk = tickList(plotH);
        if (showAxis || showGrid) { lo = Math.min(lo, tk.a); hi = Math.max(hi, tk.b); }
        const tickTxt = tk.txt;
        const axisW = showAxis ? Math.ceil(Math.max.apply(null, tickTxt.map(mw))) + 8 : 0;
        const maxRot = compact ? 96 : 124;
        const labW = items.map(it => Math.min(maxRot, (isStep(it) ? mw(it.label) : mwb(it.label)) + 2));
        // Slots, bar width and how values and labels are drawn, for a plot starting at x0.
        const lay = (x0, forceUp) => {
          const plotW = Math.max(40, W - x0 - 2), slot = plotW / n;
          const barW = Math.max(2, Math.min(compact ? 40 : 64, slot * (compact ? 0.7 : 0.64)));
          // Value labels: across when they fit the slot, upright when they don't, hidden when even that is too tight.
          const valMode = !showValues ? "none" : maxValW <= slot - 2 ? "across" : showPct && stackW <= slot - 2 ? "stack" : slot >= lh + 2 ? "up" : "none";
          // Category labels: wrap to two lines when every one fits, else rotate 45 degrees, else upright, else every k-th.
          const lw = Math.max(8, slot - 6);
          const wraps = items.map(it => wrapLines(it.label, lw, isStep(it) ? mw : mwb));
          let labMode, every = 1;
          if (!forceUp && wraps.every(r => !r.tooWide && r.lines <= 2)) labMode = "wrap";
          else if (!forceUp && slot >= lh * 1.5) labMode = "diag";
          else { labMode = "up"; every = Math.max(1, Math.ceil((lh + 2) / slot)); }
          return { x0, plotW, slot, barW, valMode, lw, wraps, labMode, every };
        };
        let L = lay(axisW + 2);
        // Labels at 45 degrees hang to the left of their bar: leave room so the first ones aren't cut off.
        if (L.labMode === "diag") {
          const need = Math.max.apply(null, items.map((it, i) => 0.71 * labW[i] + 0.4 * lh - L.slot * (i + 0.5)));
          // No room for that: labels go upright under their bars instead.
          if (need > L.x0) { L = lay(Math.ceil(need)); if (L.labMode !== "diag") L = lay(axisW + 2, true); }
        }
        const x0 = L.x0, plotW = L.plotW, slot = L.slot, barW = L.barW, valMode = L.valMode, lw = L.lw, labMode = L.labMode, every = L.every;
        const head2 = valMode === "across" ? lh + 6 : valMode === "stack" ? 2 * lh + 6 : valMode === "up" ? Math.ceil(maxValW) + 8 : (showAxis ? Math.ceil(lh / 2) + 2 : 6);
        const maxLab = Math.max.apply(null, labW);
        const labH = labMode === "wrap" ? (L.wraps.some(r => r.lines > 1) ? 2 : 1) * lh + 8
          : labMode === "diag" ? Math.ceil(maxLab * 0.71 + lh * 0.71) + 10 : Math.ceil(maxLab) + 10;
        const y = v => head2 + (hi - v) / (hi - lo) * plotH;
        chartH = head2 + plotH + labH;
        if (showGrid || showAxis) tk.t.forEach((v, i) => {
          if (v < lo - EPS || v > hi + EPS) return;
          if (showGrid && Math.abs(v) > EPS) kids.push(h("div", { key: "g" + v, class: "nx-wf-grid", "aria-hidden": "true", styles: { left: p2(x0), top: p2(y(v)), width: p2(plotW), height: "0", borderTopWidth: "1px" } }, []));
          if (showAxis) kids.push(h("div", { key: "t" + v, class: "nx-wf-tick", "aria-hidden": "true", styles: { fontSize: p2(px), lineHeight: p2(lh), left: "0", width: p2(axisW - 6), textAlign: "right", top: p2(y(v) - lh / 2) } }, [tickTxt[i]]));
        });
        kids.push(h("div", { key: "zero", class: "nx-wf-zero", "aria-hidden": "true", styles: { left: p2(x0), top: p2(Math.round(y(0)) - 0.5), width: p2(plotW), height: "1px" } }, []));
        items.forEach((it, i) => {
          const cx = x0 + slot * (i + 0.5), bx = cx - barW / 2;
          const top = y(Math.max(it.from, it.to)), bot = y(Math.min(it.from, it.to));
          pos[it.id] = { x: bx, y: top, w: barW, h: Math.max(1, bot - top), cx, cy: top };
          kids.push(bar(it, { left: p2(bx), top: p2(top), width: p2(barW), height: p2(Math.max(1, bot - top)) }));
          if (connectors && i < n - 1) {
            const lvl = it.to, nxt = x0 + slot * (i + 1.5) - barW / 2;
            kids.push(h("div", { key: "c" + it.id, class: "nx-wf-conn", "aria-hidden": "true", styles: { left: p2(bx + barW), top: p2(Math.round(y(lvl)) - 0.5), width: p2(Math.max(0, nxt - bx - barW)), height: "0", borderTopWidth: "1px" } }, []));
          }
          if (valMode === "stack") kids.push(h("div", { key: "vs" + it.id, class: "nx-wf-val" + (isStep(it) ? "" : " nx-wf-valt"), "aria-hidden": "true", styles: { fontSize: p2(px), lineHeight: p2(lh), left: p2(cx - stackW / 2), top: p2(top - lh * stack[i].length - 3), width: p2(stackW), textAlign: "center" } }, stack[i].map((t, k) => h("div", { key: "s" + k, styles: { fontSize: p2(px), lineHeight: p2(lh) } }, [t]))));
          else if (valMode === "across") kids.push(h("div", { key: "va" + it.id, class: "nx-wf-val" + (isStep(it) ? "" : " nx-wf-valt"), "aria-hidden": "true", styles: { fontSize: p2(px), lineHeight: p2(lh), left: p2(cx - valW[i] / 2), top: p2(top - lh - 3), width: p2(valW[i]), textAlign: "center" } }, [vals[i]]));
          else if (valMode === "up") kids.push(h("div", { key: "vu" + it.id, class: "nx-wf-val" + (isStep(it) ? "" : " nx-wf-valt"), "aria-hidden": "true", styles: { fontSize: p2(px), lineHeight: p2(lh), left: p2(cx - lh / 2), top: p2(top - 4), width: p2(valW[i]), height: p2(lh), transformOrigin: "0 0", transform: "rotate(-90deg)" } }, [vals[i]]));
          // category label. Each label and value mode has its own key: maquette only sets the style
          // keys a new render passes, so one element reused across modes would keep an old rotation or height.
          const ly = head2 + plotH + 6, cls = "nx-wf-lbl" + (isStep(it) ? "" : " nx-wf-lbltot");
          if (labMode === "wrap") kids.push(h("div", { key: "lw" + it.id, class: cls + " nx-wf-lblw", "aria-hidden": "true", styles: { fontSize: p2(px), lineHeight: p2(lh), left: p2(cx - lw / 2), top: p2(ly), width: p2(lw), maxHeight: p2(lh * 2) } }, [it.label]));
          else if (labMode === "diag") kids.push(h("div", { key: "ld" + it.id, class: cls + " nx-wf-lblr", "aria-hidden": "true", styles: { fontSize: p2(px), lineHeight: p2(lh), left: p2(cx - labW[i] - lh * 0.35), top: p2(ly), width: p2(labW[i]), height: p2(lh), transformOrigin: "100% 0", transform: "rotate(-45deg)" } }, [it.label]));
          else if (i % every === 0) kids.push(h("div", { key: "lu" + it.id, class: cls + " nx-wf-lblr", "aria-hidden": "true", styles: { fontSize: p2(px), lineHeight: p2(lh), left: p2(cx - labW[i] - lh / 2), top: p2(ly), width: p2(labW[i]), height: p2(lh), transformOrigin: "100% 0", transform: "rotate(-90deg) translateX(0)" } }, [it.label]));
        });
      } else {
        // ---- horizontal bars ----
        const rowH = compact ? 22 : 30, barH = Math.round(rowH * (compact ? 0.68 : 0.62));
        const labMax = Math.min(compact ? 150 : 200, Math.max(48, W * 0.36));
        const labColW0 = Math.min(labMax, Math.ceil(Math.max.apply(null, items.map(it => isStep(it) ? mw(it.label) : mwb(it.label)))) + 8);
        const rightPad = showValues ? Math.ceil(maxValW) + 8 : 6;
        // Keep at least a third of the width for the bars: long labels give way first (they truncate).
        const labColW = Math.max(40, Math.min(labColW0, W - rightPad - 6 - Math.round(W / 3)));
        const x0 = labColW + 6, plotW = Math.max(40, W - x0 - rightPad);
        const tk = tickList(plotW);
        if (showAxis || showGrid) { lo = Math.min(lo, tk.a); hi = Math.max(hi, tk.b); }
        const x = v => x0 + (v - lo) / (hi - lo) * plotW;
        const plotH = n * rowH, axisH = showAxis ? lh + 6 : 0;
        chartH = plotH + axisH + 2;
        // Axis ticks across the bottom: thin them so their labels never touch.
        if (showGrid || showAxis) {
          const tickTxt = tk.txt;
          const room = tk.t.length > 1 ? Math.abs(x(tk.t[1]) - x(tk.t[0])) : plotW;
          const widest = Math.max.apply(null, tickTxt.map(mw)) + 8, skip = Math.max(1, Math.ceil(widest / Math.max(1, room)));
          tk.t.forEach((v, i) => {
            if (v < lo - EPS || v > hi + EPS) return;
            if (showGrid && Math.abs(v) > EPS) kids.push(h("div", { key: "g" + v, class: "nx-wf-grid", "aria-hidden": "true", styles: { left: p2(x(v)), top: "0", width: "0", height: p2(plotH), borderLeftWidth: "1px" } }, []));
            if (showAxis && i % skip === 0) kids.push(h("div", { key: "t" + v, class: "nx-wf-tick", "aria-hidden": "true", styles: { fontSize: p2(px), lineHeight: p2(lh), left: p2(x(v) - 40), width: "80px", textAlign: "center", top: p2(plotH + 4) } }, [tickTxt[i]]));
          });
        }
        kids.push(h("div", { key: "zero", class: "nx-wf-zero", "aria-hidden": "true", styles: { left: p2(Math.round(x(0)) - 0.5), top: "0", width: "1px", height: p2(plotH) } }, []));
        items.forEach((it, i) => {
          const cy = rowH * (i + 0.5), by = cy - barH / 2;
          const l = x(Math.min(it.from, it.to)), r = x(Math.max(it.from, it.to));
          pos[it.id] = { x: l, y: by, w: Math.max(1, r - l), h: barH, cx: (l + r) / 2, cy: by };
          kids.push(bar(it, { left: p2(l), top: p2(by), width: p2(Math.max(1, r - l)), height: p2(barH) }));
          if (connectors && i < n - 1) kids.push(h("div", { key: "c" + it.id, class: "nx-wf-conn", "aria-hidden": "true", styles: { left: p2(Math.round(x(it.to)) - 0.5), top: p2(by + barH), width: "0", height: p2(rowH - barH), borderLeftWidth: "1px" } }, []));
          if (showValues) kids.push(h("div", { key: "vh" + it.id, class: "nx-wf-val" + (isStep(it) ? "" : " nx-wf-valt"), "aria-hidden": "true", styles: { fontSize: p2(px), lineHeight: p2(lh), left: p2(r + 5), top: p2(cy - lh / 2) } }, [vals[i]]));
          kids.push(h("div", { key: "lh" + it.id, class: "nx-wf-lbl nx-wf-lblh" + (isStep(it) ? "" : " nx-wf-lbltot"), "aria-hidden": "true", styles: { fontSize: p2(px), lineHeight: p2(lh), left: "0", width: p2(labColW), top: p2(cy - lh / 2), height: p2(lh) } }, [it.label]));
        });
      }

      // ---- tooltip ----
      const tipIt = st.tip ? byId[st.tip] : null;
      if (tipIt && pos[tipIt.id]) {
        const b = pos[tipIt.id];
        const lines = [h("div", { key: "t1", class: "nx-wf-tip1" }, [tipIt.label]), h("div", { key: "t2" }, [P.txt(s, "textTipValue", { value: isStep(tipIt) ? fmt(tipIt.value, true) : fmtPlain(tipIt.value), kind: kindText(tipIt) })])];
        if (isStep(tipIt)) lines.push(h("div", { key: "t3" }, [P.txt(s, "textTipRange", { from: fmtPlain(tipIt.from), to: fmtPlain(tipIt.to) })]));
        if (isStep(tipIt) && R.base != null) lines.push(h("div", { key: "t4" }, [P.txt(s, "textTipPercent", { percent: pct(tipIt.value), base: fmtPlain(R.base) })]));
        if (tipIt.rows && tipIt.rows.length) lines.push(h("div", { key: "t5" }, [P.txt(s, "textTipRows", { n: tipIt.rows.length, noun: noun(tipIt.rows.length) })]));
        const tw = 240, left = Math.max(0, Math.min(W - tw, b.cx - tw / 2));
        const above = b.cy > 96;
        const style = horiz ? { left: p2(Math.max(0, Math.min(W - tw, b.x + b.w + 10))), top: p2(b.y + b.h + 4) } : (above ? { left: p2(left), bottom: p2(chartH - b.cy + 8) } : { left: p2(left), top: p2(b.y + b.h + 8) });
        kids.push(h("div", { key: "tip", id: tipId, role: "tooltip", class: "nx-wf-tip", styles: style }, lines));
      }

      const out = [head(showExport)];
      const axisLabel = P.prop(s, "axisLabel");
      if (axisLabel && !horiz) out.push(h("div", { key: "axl", class: "nx-wf-axlabel" }, [axisLabel]));
      out.push(h("div", {
        key: "chart", class: "nx-wf-chart", role: "group", "aria-label": title || P.txt(s, "textChart"), styles: { height: Math.ceil(chartH) + "px", fontSize: px + "px" }, // the size the layout was measured at (a page theme can't change it)
        onkeydown: keydown, afterCreate: track, afterUpdate: track
      }, kids));
      if (axisLabel && horiz) out.push(h("div", { key: "axl", class: "nx-wf-axlabel", styles: { textAlign: "center", marginTop: "2px" } }, [axisLabel]));

      // ---- legend and notes ----
      if (P.bool(s, "showLegend")) {
        const lg = [], sw = (key, cls, label) => h("span", { key, class: "nx-wf-lg" }, [h("span", { key: "sw", class: "nx-wf-sw " + cls, "aria-hidden": "true" }, []), h("span", { key: "t" }, [label])]);
        if (items.some(it => isStep(it) && dirOf(it) === "inc")) lg.push(sw("inc", "nx-wf-c-" + incRole, P.txt(s, "textIncrease")));
        if (items.some(it => isStep(it) && dirOf(it) === "dec")) lg.push(sw("dec", "nx-wf-c-" + decRole, P.txt(s, "textDecrease")));
        if (items.some(it => it.kind === "start" || it.kind === "end" || it.kind === "total")) lg.push(sw("tot", "nx-wf-c-" + totRole, P.txt(s, "textTotal")));
        if (items.some(it => it.kind === "subtotal")) lg.push(sw("sub", "nx-wf-s-" + subRole, P.txt(s, "textSubtotal")));
        if (lg.length) out.push(h("div", { key: "legend", class: "nx-wf-legend" }, lg));
      }
      if (R.excluded) out.push(h("div", { key: "excluded", class: "nx-wf-note" }, [P.txt(s, "textExcluded", { n: R.excluded, noun: noun(R.excluded) })]));
      if (st.err) out.push(h("div", { key: "ferr", class: "nx-wf-err" }, [st.err]));

      // ---- the selected step ----
      const selIt = st.sel ? byId[st.sel] : null;
      if (selIt) {
        const list = selIt.rows || [], max = Math.max(1, Math.round(P.num(s, "listMax")) || 25);
        const vars = { label: selIt.label, value: valText(selIt), n: list.length, noun: noun(list.length) };
        const canFilter = !!target && filterable(selIt);
        out.push(h("div", { key: "selbar", class: "nx-wf-bar2" }, [
          h("span", { key: "t" }, [P.txt(s, canFilter ? "textFiltered" : "textSelected", vars)]),
          h("button", { key: "clear", type: "button", class: "nx-wf-clear", onclick: () => clear(true) }, [P.txt(s, "textClear")])
        ]));
        if (target && !canFilter) out.push(h("div", { key: "nofilter", class: "nx-wf-more" }, [P.txt(s, "textOtherNoFilter")]));
        if (P.bool(s, "listRows")) {
          const tf = F("titleField"), df = F("detailField");
          if (!list.length) out.push(h("div", { key: "none", class: "nx-wf-more" }, [P.txt(s, "textNone")]));
          else {
            const li = list.slice(0, max).map((r, k) => {
              const t = tf ? r[tf] : null, d = df ? r[df] : null;
              return h("li", { key: rowId(r, k), class: "nx-wf-item" }, [
                h("span", { key: "t", class: "nx-wf-itemtitle" }, [t == null || t === "" ? P.txt(s, "textUntitled") : String(t)]),
                d == null || d === "" ? null : h("span", { key: "d", class: "nx-wf-itemdetail" }, [String(d)])
              ]);
            });
            if (list.length > max) li.push(h("li", { key: "more", class: "nx-wf-more" }, [P.txt(s, "textMore", { n: list.length - max })]));
            out.push(h("ul", { key: "list", class: "nx-wf-list" }, li));
          }
        }
      }
      st.clear = clear;
      return wrap(out);

      // ---------- helpers that need the render's values ----------
      function noun(k) { return P.txt(s, k === 1 ? "textSingular" : "textPlural"); }
      function bar(it, box) {
        const step = isStep(it), sel = st.sel === it.id;
        const cls = "nx-wf-bar " + colourCls(it) + (step ? "" : " nx-wf-tot") + (sel ? " nx-wf-sel" : st.ring === it.id ? " nx-wf-focus" : "") + (st.sel && step && !sel ? " nx-wf-dim" : "");
        const vars = { label: it.label, value: step ? fmt(it.value, true) : fmtPlain(it.value), kind: kindText(it), from: fmtPlain(it.from), to: fmtPlain(it.to), percent: step && R.base != null ? pct(it.value) : "" };
        const a = {
          key: "b" + it.id, class: cls, "data-nxwf": it.id, tabindex: st.active === it.id ? "0" : "-1",
          "aria-label": P.txt(s, step ? "textStepLabel" : "textTotalLabel", vars), styles: box,
          onmouseenter: () => showTip(it.id), onmouseleave: () => hideTip(it.id),
          onfocus: e => { st.active = it.id; st.ring = focusVisible(e) ? it.id : null; showTip(it.id); }, onblur: () => { if (st.ring === it.id) st.ring = null; hideTip(it.id); }
        };
        if (st.tip === it.id) a["aria-describedby"] = tipId;
        if (step) { a.type = "button"; a["aria-pressed"] = sel ? "true" : "false"; a.onclick = () => choose(it.id); return h("button", a, []); }
        a.role = "img";
        return h("div", a, []);
      }
      function focusVisible(e) { try { return !!(e && e.target && e.target.matches(":focus-visible")); } catch (x) { return false; } }
      function showTip(id) { if (st.tip === id) return; st.tip = id; nx.redraw(c); }
      function hideTip(id) { if (st.tip !== id) return; st.tip = null; nx.redraw(c); }
      function track(el) {
        if (!el) return;
        st.el = el;
        if (!st.ff) { try { st.ff = getComputedStyle(el).fontFamily || ""; } catch (x) { } if (st.ff) nx.redraw(c); } // re-measure in the page's font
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
        const el = Array.from(st.el.querySelectorAll("[data-nxwf]")).find(x => x.getAttribute("data-nxwf") === id);
        if (el) { st.active = id; try { el.focus(); } catch (x) { } }
      }
      function keydown(e) {
        const k = e.key;
        if (k === "Escape") { if (st.sel) { clear(true); e.preventDefault(); } return; }
        const back = k === "ArrowLeft" || k === "ArrowUp", fwd = k === "ArrowRight" || k === "ArrowDown";
        if (!back && !fwd && k !== "Home" && k !== "End") return;
        e.preventDefault();
        let i = items.findIndex(it => it.id === st.active); if (i < 0) i = 0;
        const j = k === "Home" ? 0 : k === "End" ? n - 1 : Math.max(0, Math.min(n - 1, i + (fwd ? 1 : -1)));
        st.ring = items[j].id; focusId(items[j].id); nx.redraw(c);
      }
      function filterable(it) { return !!it && isStep(it) && !it.other && !it.blank && it.raw != null; }
      function choose(id) {
        if (st.busy) return; // a requery is running: read live state, not this render's copy
        if (st.sel === id) return clear(true);
        st.sel = id; st.err = null; st.active = id;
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
        const it = st.sel ? byId[st.sel] : null;
        nx.publish(ev, it ? { component: "waterfall", field: stepField, label: it.label, value: it.raw, step: it.value, from: it.from, to: it.to, count: (it.rows || []).length } : { component: "waterfall", field: stepField, label: null, value: null });
      }
      // Put the selected step's value on the model to filter, or take it off.
      function filterTarget() {
        const t = nx.findModel(P.prop(s, "targetModel"));
        if (!t) return;
        const m = t.model, it = st.sel ? byId[st.sel] : null;
        const field = String(P.prop(s, "targetField") || "").trim() || stepField;
        const want = it && filterable(it) ? [{ field, value: String(it.raw), quote: typeof it.rawVal !== "number" }] : [];
        const touched = [];
        try {
          want.forEach(w => {
            const cond = conditionFor(m, w.field, "nxkit_waterfall_" + w.field, w.quote);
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
          nx.publish("nxkit.filter.changed", { field, value: want.length ? want[0].value : null });
        }, () => { st.busy = false; st.err = P.txt(s, "textError"); nx.redraw(c); });
      }
      // The steps as a CSV file (text cells that start like a formula are neutralised).
      function download() {
        const rowsOut = [[P.txt(s, "textCsvStep"), P.txt(s, "textCsvType"), P.txt(s, "textCsvValue"), P.txt(s, "textCsvFrom"), P.txt(s, "textCsvTo")].concat(R.base != null ? [P.txt(s, "textCsvPercent")] : []).concat([P.txt(s, "textCsvRows")])];
        items.forEach(it => {
          const step = isStep(it), r6 = v => Math.round(v * 1e6) / 1e6;
          rowsOut.push([String(it.label), kindText(it), r6(it.value), step ? r6(it.from) : "", r6(it.to)].concat(R.base != null ? [step ? Math.round(10000 * it.value / Math.abs(R.base)) / 100 : ""] : []).concat([(it.rows || []).length]));
        });
        try {
          const url = URL.createObjectURL(new Blob(["﻿" + toCsv(rowsOut)], { type: "text/csv;charset=utf-8" }));
          const a = document.createElement("a"); a.href = url; a.style.display = "none";
          a.download = (String(P.prop(s, "exportName") || "waterfall").replace(/[\\/:*?"<>|]+/g, "-") || "waterfall") + ".csv";
          document.body.appendChild(a); a.click(); a.remove();
          setTimeout(() => { try { URL.revokeObjectURL(url); } catch (x) { } }, 4000);
        } catch (e) { st.err = P.txt(s, "textError"); nx.redraw(c); }
      }
    },

    cpi: {
      // Clear the selected step from code: cpi.clear().
      clear(c) { const st = c._st; st.tip = null; if (st.clear) st.clear(true); else { st.sel = null; nx.redraw(c); } }
    }
  });
});

skuidModule.exports = { compute, fmtNum, niceStep, toCsv, csvCell, wrapLines };
