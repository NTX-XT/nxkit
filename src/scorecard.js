// NX Kit: scoring table (nxkit__scorecard)
//
// A decision matrix with Harvey balls: the options (rows of a page model) are scored
// against criteria (numbered slots, each a field). A score on the scale (scaleMin to
// scaleMax) becomes a Harvey ball with 0 to 4 quarters filled (or empty, half, full on
// 3 levels), drawn in SVG; a criterion can instead show its value as a number, a tick
// or cross, or text. The weighted total is the weighted average of the scored criteria,
// each normalised to 0..1 (reversed when lower is better), shown as a percent or as a
// score on the scale. Rows can be sorted by the model's order, the total or the name,
// and by clicking a heading. The top option, or every option a recommended field marks,
// gets a band and a tag. A legend says what each fill means (a Harvey ball can't be read
// on its own). Transposed layout puts the criteria down the side.
// The table is a real <table> with header cells. Each ball is an image with a full
// accessible name ("Vendor A, Cost: 3 of 5, Good"). Each option's name is a button:
// Enter or Space selects it, arrow keys move between options, Escape clears. Selecting
// an option can filter another model on the page (conditions nxkit_scorecard_<field>,
// removed again on Clear), as the heat table does.
// Every element carries a key (see nxcommon redraw note).

const styles = skuidRequire("scorecard.styles.js");
const schema = skuidRequire("scorecard.schema.js");
const nx = skuidRequire("nxcommon.js");
const P = nx.forSchema(schema);
const MAX_CRIT = 10, MAX_FILTER = 3, SHOWS = ["ball", "number", "tick", "text"];

// ---------- small helpers (pure) ----------
const fill = (t, vars) => { let x = String(t == null ? "" : t); Object.keys(vars || {}).forEach(k => { x = x.split("{" + k + "}").join(String(vars[k])); }); return x; };
// A slot value: a field picker may hand over an object.
const sv = v => { if (v && typeof v === "object") v = v.id || v.name || (v.getId && v.getId()) || ""; return v === undefined || v === null ? "" : String(v).trim(); };
function toNum(v) {
  if (v == null || v === "") return null;
  if (typeof v === "number") return isFinite(v) ? v : null;
  const n = Number(String(v).replace(/[,$\s]/g, ""));
  return isFinite(n) ? n : null;
}
const blank = v => v == null || String(v).trim() === "";
const truthy = v => v === true || v === 1 || /^(true|yes|y|1)$/i.test(String(v == null ? "" : v).trim());
function fmtNum(v, decimals) {
  if (v == null || !isFinite(v)) return "";
  const d = decimals == null ? (Number.isInteger(v) ? 0 : (Math.abs(v) < 10 ? 1 : 0)) : decimals;
  const fixed = Math.abs(v).toFixed(d), parts = fixed.split(".");
  parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return (v < 0 && Number(fixed) !== 0 ? "-" : "") + parts.join(".");
}
const decOf = t => { t = String(t == null ? "" : t).trim(); return t !== "" && isFinite(Number(t)) ? Math.max(0, Math.min(6, Math.round(Number(t)))) : null; };
const rowId = (r, i) => String(r && (r.Id != null ? r.Id : r.id != null ? r.id : r._id != null ? r._id : r.__id != null ? r.__id : "") || "") || "row" + i;

// ---------- criteria and scores ----------
// The criterion slots in use: [{ n, key, field, label, show, weight, scored, lower, group, prefix, suffix }].
// Weight: blank = 1 for a Harvey ball; a number or tick counts only with a weight; text never counts.
function readCriteria(s) {
  const out = [];
  for (let n = 1; n <= MAX_CRIT; n++) {
    const field = sv(s["crit" + n + "Field"]); if (!field) continue;
    const g = k => sv(s["crit" + n + k]);
    const show = SHOWS.indexOf(g("Show")) >= 0 ? g("Show") : "ball";
    const wRaw = g("Weight"), wNum = Number(wRaw);
    let weight = wRaw === "" || !isFinite(wNum) ? (show === "ball" ? 1 : 0) : Math.max(0, wNum);
    if (show === "text") weight = 0;
    out.push({ n, key: "c" + n, field, label: g("Label") || field, show, weight, scored: weight > 0, lower: g("Direction") === "lower", group: g("Group"), prefix: g("Prefix"), suffix: g("Suffix") });
  }
  return out;
}
// A value as 0..1 where 1 is best, or null when there is no usable value.
function normalise(v, crit, min, max) {
  let t;
  if (crit.show === "tick") { if (blank(v)) return null; t = truthy(v) ? 1 : 0; }
  else {
    const x = toNum(v); if (x == null) return null;
    t = max > min ? (x - min) / (max - min) : 0;
    t = Math.max(0, Math.min(1, t));
  }
  return crit.lower ? 1 - t : t;
}
// Ball level for 0..1: 0..4 on five levels, 0..2 on three.
const levelOf = (t, levels) => Math.round(t * (levels - 1));
// Filled quarters (0..4) for a level.
const quartersOf = (level, levels) => levels === 3 ? level * 2 : level;
// Weighted total (0..1) of one row, or null when nothing counts.
function totalOf(row, crits, cfg) {
  let acc = 0, sw = 0;
  crits.forEach(c => {
    if (!c.scored) return;
    let t = normalise(row[c.field], c, cfg.min, cfg.max);
    if (t == null) { if (cfg.missing === "skip") return; t = 0; }
    acc += c.weight * t; sw += c.weight;
  });
  return sw > 0 ? acc / sw : null;
}

// ---------- SVG marks ----------
const f2 = v => String(Math.round(v * 100) / 100);
// The filled part of a Harvey ball: q quarters (1..3) clockwise from 12 o'clock.
function piePath(q, c, r) {
  const a = q * Math.PI / 2, x = c + r * Math.sin(a), y = c - r * Math.cos(a);
  return "M" + f2(c) + " " + f2(c) + "L" + f2(c) + " " + f2(c - r) + "A" + f2(r) + " " + f2(r) + " 0 " + (q > 2 ? 1 : 0) + " 1 " + f2(x) + " " + f2(y) + "Z";
}
function ballSvg(h, q, colourKey, size) {
  const c = size / 2, r = c - 1;
  const kids = [h("circle", { key: "ring", cx: f2(c), cy: f2(c), r: f2(r), class: "nx-sc-ring-" + colourKey }, [])];
  if (q >= 4) kids.push(h("circle", { key: "full", cx: f2(c), cy: f2(c), r: f2(r), class: "nx-sc-pie-" + colourKey }, []));
  else if (q > 0) kids.push(h("path", { key: "pie", d: piePath(q, c, r), class: "nx-sc-pie-" + colourKey }, []));
  return h("svg", { key: "svg", class: "nx-sc-svg", width: String(size), height: String(size), viewBox: "0 0 " + size + " " + size, "aria-hidden": "true", focusable: "false" }, kids);
}
function tickSvg(h, yes, size) {
  return h("svg", { key: "svg", class: "nx-sc-svg", width: String(size), height: String(size), viewBox: "0 0 20 20", "aria-hidden": "true", focusable: "false" }, [
    yes ? h("path", { key: "tick", d: "M4.5 10.5L8.5 14.5L15.5 6", class: "nx-sc-tick" }, []) : h("path", { key: "cross", d: "M6 6L14 14M14 6L6 14", class: "nx-sc-cross" }, [])
  ]);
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
    const a = document.createElement("a"); a.href = url; a.download = name || "scoring-table.csv"; a.style.display = "none";
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    setTimeout(() => { try { URL.revokeObjectURL(url); } catch (e) { } }, 1000);
  } catch (e) { }
}

// ---------- filtering another model ----------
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

let uid = 0; // makes DOM ids unique when a page has several scoring tables
["nxkit__scorecard", "scorecard"].forEach(CID => {
  skuid.componentType.register(CID, {
    ...styles,
    schema,

    init(c) {
      // sel: id of the selected option or null. sort: { by, dir } (by: model, total, label or a criterion key).
      // focus: id of the option button with focus. snap: rows seen while nothing was selected, so the table
      // keeps every option when it filters the model it reads. applied: conditions on the filtered model.
      c._uid = ++uid;
      c._st = { sel: null, sort: null, sortProp: null, focus: null, busy: false, err: null, snap: null, applied: [] };
      c._sub = nx.subscribe("models.loaded", () => nx.redraw(c));
    },
    destroy(c) { nx.clearApplied(c._st); nx.unsubscribe(c._sub); },

    render(c, s, cpi, h) {
      const st = c._st;
      const compact = P.bool(s, "compact");
      const wrap = kids => h("div", { key: "nx-sc-root", class: "nx-sc" + (compact ? " nx-sc-compact" : "") }, kids);
      const msg = key => wrap([h("div", { key: "err", class: "nx-sc-err" }, [P.txt(s, key)])]);

      const f = nx.findModel(s.model);
      if (!s.model || !f) return msg("textNoModel");
      const labelF = sv(P.prop(s, "labelField"));
      const crits = readCriteria(s);
      if (!labelF || !crits.length) return msg("textNeedFields");

      const target = nx.findModel(P.prop(s, "targetModel"));
      const sameModel = !!target && target.model === f.model;
      let data = nx.rows(f);
      if (!st.sel && !st.busy) st.snap = data.length ? data.slice() : null;
      else if (sameModel && st.snap) data = st.snap;
      const loading = f.model.isLoading === true || (typeof f.model.isLoading === "function" && f.model.isLoading());

      // ---------- settings ----------
      let min = Number(P.prop(s, "scaleMin")), max = Number(P.prop(s, "scaleMax"));
      if (!isFinite(min)) min = 1; if (!isFinite(max)) max = 5;
      if (max < min) { const x = min; min = max; max = x; }
      const levels = String(P.prop(s, "levels")) === "3" ? 3 : 5;
      const colourMode = ["primary", "neutral", "level"].indexOf(P.prop(s, "ballColour")) >= 0 ? P.prop(s, "ballColour") : "primary";
      const userBall = Math.round(P.num(s, "ballSize"));
      const ballPx = userBall > 0 ? Math.max(10, Math.min(48, userBall)) : (compact ? 15 : 20);
      const showNumbers = P.bool(s, "showNumbers");
      const cfg = { min, max, missing: P.prop(s, "missingAs") === "skip" ? "skip" : "zero" };
      const anyScored = crits.some(x => x.scored);
      const showTotal = P.bool(s, "showTotal") && anyScored;
      const totalFmt = P.prop(s, "totalFormat") === "score" ? "score" : "percent";
      const totDec = decOf(P.prop(s, "totalDecimals"));
      const decimals = decOf(P.prop(s, "decimals"));
      const transposed = P.prop(s, "layout") === "columns";
      const selectable = P.bool(s, "selectable");
      const sortable = P.bool(s, "sortable");
      const subF = sv(P.prop(s, "subtitleField")), recF = sv(P.prop(s, "recommendedField")), detailF = sv(P.prop(s, "detailField"));
      const highlight = P.prop(s, "highlight");
      const pad = compact ? "nx-sc-padc" : "nx-sc-pad";
      const title = P.prop(s, "title") || "", subtitle = P.prop(s, "subtitle") || "";
      const T = (k, v) => P.txt(s, k, v);
      const levelName = l => levels === 3 ? T(["textLevel3Low", "textLevel3Mid", "textLevel3High"][l]) : T("textLevel" + (l + 1));
      const colourKey = l => colourMode === "level" ? "l" + (levels === 3 ? [0, 2, 4][l] : l) : colourMode;
      const totalText = t => t == null ? T("textMissing") : totalFmt === "percent" ? T("textPercent", { n: fmtNum(t * 100, totDec == null ? 0 : totDec) }) : fmtNum(min + t * (max - min), totDec == null ? 1 : totDec);
      const totalCsv = t => t == null ? "" : totalFmt === "percent" ? Number((t * 100).toFixed(totDec == null ? 0 : totDec)) : Number((min + t * (max - min)).toFixed(totDec == null ? 1 : totDec));
      const numText = (v, crit) => { const x = toNum(v); if (x == null) return String(v); const t = fmtNum(x, decimals); return t.charAt(0) === "-" ? "-" + (crit ? crit.prefix : "") + t.slice(1) + (crit ? crit.suffix : "") : (crit ? crit.prefix : "") + t + (crit ? crit.suffix : ""); };

      // ---------- header ----------
      const head = [];
      if (title || subtitle) head.push(h("div", { key: "titles", class: "nx-sc-titles" }, [
        title ? h("span", { key: "title", class: "nx-sc-title" }, [title]) : null,
        subtitle ? h("span", { key: "subtitle", class: "nx-sc-subtitle" }, [subtitle]) : null
      ]));
      if (P.bool(s, "showExport") && data.length) head.push(h("button", { key: "export", type: "button", class: "nx-sc-export", onclick: () => doExport() }, [T("textExport")]));
      const header = head.length ? h("div", { key: "head", class: "nx-sc-head" }, head) : null;
      if (!data.length) return wrap([header, h("div", { key: "empty", class: "nx-sc-empty" }, [T(loading ? "textLoading" : "textEmpty")])]);

      // ---------- options ----------
      const seen = Object.create(null);
      let opts = data.map((r, i) => {
        let id = rowId(r, i); if (seen[id]) id = id + "~" + i; seen[id] = 1;
        const name = blank(r[labelF]) ? "" : String(r[labelF]);
        return { id, r, i, name, sub: subF && !blank(r[subF]) ? String(r[subF]) : "", total: showTotal || highlight === "top" ? totalOf(r, crits, cfg) : null };
      });
      const rec = Object.create(null);
      if (highlight === "top" && anyScored) {
        let best = null; opts.forEach(o => { if (o.total != null && (!best || o.total > best.total)) best = o; });
        if (best) rec[best.id] = true;
      } else if (highlight === "field" && recF) opts.forEach(o => { if (truthy(o.r[recF])) rec[o.id] = true; });
      const byId = Object.create(null); opts.forEach(o => { byId[o.id] = o; });

      // ---------- sorting ----------
      const propSort = P.prop(s, "sortBy");
      const defaultSort = propSort === "total" && showTotal ? { by: "total", dir: -1 } : propSort === "label" ? { by: "label", dir: 1 } : { by: "model", dir: 1 };
      if (!st.sort || st.sortProp !== propSort) { st.sort = defaultSort; st.sortProp = propSort; }
      if (st.sort.by === "total" && !showTotal) st.sort = defaultSort;
      const critBy = Object.create(null); crits.forEach(x => { critBy[x.key] = x; });
      if (st.sort.by.charAt(0) === "c" && !critBy[st.sort.by]) st.sort = defaultSort;
      const sortVal = o => {
        const by = st.sort.by;
        if (by === "total") return o.total;
        if (by === "label") return o.name.toLowerCase();
        const x = critBy[by]; if (!x) return null;
        const v = o.r[x.field];
        if (x.show === "ball" || x.show === "tick") return normalise(v, x, min, max);
        if (x.show === "number") { const n = toNum(v); return n == null ? null : (x.lower ? -n : n); }
        return blank(v) ? null : String(v).toLowerCase();
      };
      if (st.sort.by !== "model") {
        const dir = st.sort.dir;
        opts = opts.slice().sort((a, b) => {
          const x = sortVal(a), y = sortVal(b);
          if (x == null || y == null) return x == null && y == null ? a.i - b.i : x == null ? 1 : -1;
          if (typeof x === "string") { const k = x.localeCompare(y, undefined, { numeric: true }); return k ? k * dir : a.i - b.i; }
          return x !== y ? (x < y ? -dir : dir) : a.i - b.i;
        });
      }

      // ---------- cells ----------
      const domId = id => "nx-sc-" + c._uid + "-" + String(id).replace(/[^A-Za-z0-9_-]/g, "_");
      function cellBody(o, x) {
        const v = o.r[x.field], vars = { option: o.name, criterion: x.label };
        if (x.show === "text") return blank(v) ? missing(vars) : h("span", { key: "tx", class: "nx-sc-text" }, [String(v)]);
        if (x.show === "number") return toNum(v) == null && blank(v) ? missing(vars) : h("span", { key: "nm", class: "nx-sc-val" }, [numText(v, x)]);
        if (x.show === "tick") {
          if (blank(v)) return missing(vars);
          const yes = truthy(v), label = T("textValueLabel", Object.assign(vars, { value: T(yes ? "textYes" : "textNo") }));
          return h("span", { key: "tk", class: "nx-sc-ball", role: "img", "aria-label": label, title: label }, [tickSvg(h, yes, ballPx)]);
        }
        const t = normalise(v, x, min, max);
        if (t == null) return missing(vars);
        const lvl = levelOf(t, levels), raw = toNum(v);
        const label = T("textCellLabel", Object.assign(vars, { value: fmtNum(raw, decimals), min: fmtNum(min), max: fmtNum(max), level: levelName(lvl) }));
        return h("span", { key: "bl", class: "nx-sc-ball", role: "img", "aria-label": label, title: label }, [
          ballSvg(h, quartersOf(lvl, levels), colourKey(lvl), ballPx),
          showNumbers ? h("span", { key: "n", class: "nx-sc-num", "aria-hidden": "true" }, [fmtNum(raw, decimals)]) : null
        ]);
      }
      function missing(vars) { const label = T("textNoValue", vars); return h("span", { key: "ms", class: "nx-sc-miss", role: "img", "aria-label": label, title: label }, [T("textMissing")]); }
      function totalBody(o) {
        const text = totalText(o.total);
        const kids = [h("span", { key: "v", class: "nx-sc-totalv" }, [text])];
        if (P.bool(s, "showTotalBar")) kids.push(h("span", { key: "tr", class: "nx-sc-track", "aria-hidden": "true" }, [h("span", { key: "b", class: "nx-sc-bar", styles: { width: (o.total == null ? 0 : Math.round(o.total * 1000) / 10) + "%" } }, [])]));
        return h("span", { key: "tot", class: "nx-sc-total", title: T("textTotalLabel", { option: o.name, total: T("textTotal"), value: text }) }, kids);
      }
      function optionHead(o, centred) {
        const inner = [
          h("span", { key: "n", class: "nx-sc-name" }, [o.name || T("textMissing")]),
          o.sub ? h("span", { key: "s", class: "nx-sc-sub" }, [o.sub]) : null,
          rec[o.id] ? h("span", { key: "tag", class: "nx-sc-tag" }, [T("textRecommended")]) : null
        ];
        const cls = "nx-sc-opt" + (centred ? " nx-sc-optc" : "");
        if (!selectable) return h("div", { key: "opt", class: cls + " nx-sc-optstatic" }, inner);
        return h("button", {
          key: "opt", id: domId(o.id), type: "button", class: cls + (st.focus === o.id ? " nx-sc-focus" : ""),
          "aria-pressed": st.sel === o.id ? "true" : "false", "aria-label": T("textSelect", { option: o.name }) + (rec[o.id] ? ", " + T("textRecommended") : ""),
          onclick: e => { if (e && e.stopPropagation) e.stopPropagation(); choose(o.id); },
          onkeydown: e => keyNav(e, o.id),
          onfocus: () => { if (st.focus !== o.id) { st.focus = o.id; nx.redraw(c); } },
          onblur: () => { if (st.focus === o.id) { st.focus = null; nx.redraw(c); } }
        }, inner);
      }
      // Background of an option's cells: selected, recommended, or the page.
      const bgOf = o => st.sel === o.id ? "nx-sc-selc" : rec[o.id] ? "nx-sc-rec" : "nx-sc-bg";
      const weightSum = crits.reduce((a, x) => a + (x.scored ? x.weight : 0), 0);
      const critSubs = x => {
        const out = [];
        if (P.bool(s, "showWeights") && showTotal && x.scored) out.push(h("span", { key: "w", class: "nx-sc-hsub" }, [T("textWeightShare", { pct: fmtNum(x.weight / weightSum * 100, 0) })]));
        if (x.lower && x.show !== "text") out.push(h("span", { key: "lb", class: "nx-sc-hsub" }, [T("textLowerBetter")]));
        return out;
      };
      const arrowFor = key => st.sort.by === key ? (st.sort.dir > 0 ? "▲" : "▼") : "";
      const ariaSort = key => st.sort.by === key ? (st.sort.dir > 0 ? "ascending" : "descending") : "none";
      const sortBtn = (key, label, subs) => {
        const lab = h("span", { key: "l", class: "nx-sc-hlabel" }, [label]);
        if (!sortable) return [lab].concat(subs || []);
        return [h("button", { key: "sb", type: "button", class: "nx-sc-sort", "aria-label": T("textSortBy", { column: label }), onclick: () => sortOn(key) }, [
          lab, h("span", { key: "a", class: "nx-sc-arrow", "aria-hidden": "true" }, [arrowFor(key)])
        ])].concat(subs || []);
      };

      // ---------- table ----------
      const anyGroup = crits.some(x => x.group);
      let thead, tbody;
      if (!transposed) {
        const hrows = [];
        if (anyGroup) {
          const g = [h("th", { key: "gc", class: "nx-sc-groupgap", "aria-hidden": "true" }, [])];
          for (let i = 0; i < crits.length;) {
            let j = i; while (j + 1 < crits.length && crits[j + 1].group === crits[i].group) j++;
            const span = j - i + 1, name = crits[i].group;
            g.push(name ? h("th", { key: "g" + crits[i].key, scope: "colgroup", colspan: String(span), class: "nx-sc-group" }, [name])
              : h("td", { key: "e" + crits[i].key, colspan: String(span), class: "nx-sc-groupgap" }, []));
            i = j + 1;
          }
          if (showTotal) g.push(h("th", { key: "gt", class: "nx-sc-groupgap", "aria-hidden": "true" }, []));
          hrows.push(h("tr", { key: "grow" }, g));
        }
        const hc = [h("th", { key: "h0", scope: "col", class: "nx-sc-th nx-sc-thl nx-sc-bg " + pad, "aria-sort": sortable ? ariaSort("label") : "none" }, sortBtn("label", T("textOption")))];
        crits.forEach(x => hc.push(h("th", { key: "h" + x.key, scope: "col", class: "nx-sc-th " + (compact ? "nx-sc-colhc " : "nx-sc-colh ") + pad, "aria-sort": sortable ? ariaSort(x.key) : "none" }, sortBtn(x.key, x.label, critSubs(x)))));
        if (showTotal) hc.push(h("th", { key: "ht", scope: "col", class: "nx-sc-th nx-sc-totalcell " + pad, "aria-sort": sortable ? ariaSort("total") : "none" }, sortBtn("total", T("textTotal"))));
        hrows.push(h("tr", { key: "hrow" }, hc));
        thead = h("thead", { key: "thead" }, hrows);
        tbody = h("tbody", { key: "tbody" }, opts.map(o => {
          const bg = bgOf(o);
          const cells = [h("th", { key: "rh", scope: "row", class: "nx-sc-rowh " + bg + " " + pad + (rec[o.id] ? " nx-sc-recedge" : "") }, [optionHead(o, false)])];
          crits.forEach(x => cells.push(h("td", { key: x.key, class: "nx-sc-td " + bg + " " + pad }, [cellBody(o, x)])));
          if (showTotal) cells.push(h("td", { key: "tot", class: "nx-sc-td nx-sc-totalcell " + bg + " " + pad }, [totalBody(o)]));
          return h("tr", { key: "r" + o.id, class: selectable ? "nx-sc-row" : "nx-sc-rowstatic", onclick: () => { if (selectable) choose(o.id); } }, cells);
        }));
      } else {
        const hc = [h("th", { key: "h0", scope: "col", class: "nx-sc-th nx-sc-thl nx-sc-bg " + pad }, [T("textCriterion")])];
        opts.forEach(o => hc.push(h("th", { key: "o" + o.id, scope: "col", class: "nx-sc-th " + (compact ? "nx-sc-colhc " : "nx-sc-colh ") + bgOf(o) + " " + pad + (rec[o.id] ? " nx-sc-rectop" : "") }, [optionHead(o, true)])));
        thead = h("thead", { key: "thead" }, [h("tr", { key: "hrow" }, hc)]);
        const body = [];
        let lastGroup = null;
        crits.forEach(x => {
          if (anyGroup && x.group !== lastGroup) {
            // A group heading row; criteria after a group with no heading of their own get an empty one, so they don't read as part of it.
            if (x.group || lastGroup) body.push(h("tr", { key: "grp" + x.key }, [h("th", { key: "g", scope: "colgroup", colspan: String(opts.length + 1), class: "nx-sc-grouprow" }, [x.group])]));
            lastGroup = x.group;
          }
          const cells = [h("th", { key: "rh", scope: "row", class: "nx-sc-rowh nx-sc-bg " + pad }, [h("span", { key: "l", class: "nx-sc-crit" }, [x.label])].concat(critSubs(x)))];
          opts.forEach(o => cells.push(h("td", { key: "o" + o.id, class: "nx-sc-td " + bgOf(o) + " " + pad + (selectable ? " nx-sc-row" : ""), onclick: () => { if (selectable) choose(o.id); } }, [cellBody(o, x)])));
          body.push(h("tr", { key: "k" + x.key }, cells));
        });
        if (showTotal) {
          const cells = [h("th", { key: "rh", scope: "row", class: "nx-sc-rowh nx-sc-bg nx-sc-totalrow " + pad, "aria-sort": sortable ? ariaSort("total") : "none" }, sortBtn("total", T("textTotal")))];
          opts.forEach(o => cells.push(h("td", { key: "o" + o.id, class: "nx-sc-td nx-sc-totalrow " + bgOf(o) + " " + pad }, [totalBody(o)])));
          body.push(h("tr", { key: "ktot" }, cells));
        }
        tbody = h("tbody", { key: "tbody" }, body);
      }
      const table = h("table", { key: "table", class: "nx-sc-table", "aria-label": title || T("textTable") }, [thead, tbody]);
      const out = [header, h("div", { key: "scroll", class: "nx-sc-scroll" }, [table])];

      // ---------- legend ----------
      const anyBall = crits.some(x => x.show === "ball");
      if (P.bool(s, "showLegend") && (anyBall || showTotal)) {
        const lg = [h("span", { key: "lt", class: "nx-sc-lgtitle" }, [T("textLegendTitle")])];
        if (anyBall) for (let l = 0; l < levels; l++) {
          const value = fmtNum(min + (max - min) * l / (levels - 1), decimals);
          lg.push(h("span", { key: "lg" + l, class: "nx-sc-lg" }, [ballSvg(h, quartersOf(l, levels), colourKey(l), Math.min(ballPx, 16)), h("span", { key: "t" }, [T("textLegendItem", { label: levelName(l), value })])]));
        }
        if (showTotal) lg.push(h("span", { key: "note", class: "nx-sc-lgnote" }, [T(totalFmt === "percent" ? "textLegendPercent" : "textLegendScore", { min: fmtNum(min, decimals), max: fmtNum(max, decimals) })]));
        out.push(h("div", { key: "legend", class: "nx-sc-legend" }, lg));
      }
      if (st.err) out.push(h("div", { key: "ferr", class: "nx-sc-err" }, [st.err]));

      // ---------- the selected option ----------
      if (st.sel && !byId[st.sel] && !st.busy) setTimeout(() => clear(true), 0);
      const selO = st.sel ? byId[st.sel] : null;
      if (selO) {
        const vars = { option: selO.name, total: totalText(selO.total) };
        const detail = detailF && !blank(selO.r[detailF]) ? String(selO.r[detailF]) : "";
        out.push(h("div", { key: "selbar", class: "nx-sc-bar2" }, [
          h("div", { key: "t" }, [
            h("span", { key: "h" }, [T(target ? "textFiltered" : "textSelected", vars)]),
            detail ? h("div", { key: "d", class: "nx-sc-detail" }, [detail]) : null
          ]),
          h("button", { key: "clear", type: "button", class: "nx-sc-clear", onclick: () => clear(true) }, [T("textClear")])
        ]));
      }
      return wrap(out);

      // ---------- helpers that need the render's values ----------
      function sortOn(key) {
        const first = key === "label" ? 1 : -1, cur = st.sort;
        if (cur.by !== key) st.sort = { by: key, dir: first };
        else if (cur.dir === first) st.sort = { by: key, dir: -first };
        else st.sort = defaultSort.by === key ? { by: "model", dir: 1 } : defaultSort;
        nx.redraw(c);
      }
      // Arrow keys move between the option buttons (down and up, or right and left when transposed).
      function keyNav(e, id) {
        const k = e.key;
        if (k === "Escape") { if (st.sel) { if (e.preventDefault) e.preventDefault(); clear(true); } return; }
        const next = transposed ? ["ArrowRight", "ArrowDown"] : ["ArrowDown", "ArrowRight"], prev = transposed ? ["ArrowLeft", "ArrowUp"] : ["ArrowUp", "ArrowLeft"];
        const i = opts.findIndex(o => o.id === id); if (i < 0) return;
        let j = null;
        if (next.indexOf(k) >= 0) j = Math.min(opts.length - 1, i + 1);
        else if (prev.indexOf(k) >= 0) j = Math.max(0, i - 1);
        else if (k === "Home") j = 0;
        else if (k === "End") j = opts.length - 1;
        else return;
        if (e.preventDefault) e.preventDefault();
        const el = document.getElementById(domId(opts[j].id)); if (el) el.focus();
      }
      function choose(id) {
        if (st.busy) return;
        if (st.sel === id) return clear(true);
        st.sel = id; st.err = null;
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
        const ev = P.prop(s, "clickEvent"), o = st.sel ? byId[st.sel] : null;
        if (ev) nx.publish(ev, { component: "scorecard", id: o ? o.id : null, option: o ? o.name : null, total: o && o.total != null ? totalCsv(o.total) : null, recommended: o ? !!rec[o.id] : null });
      }
      // The (option field, filtered model field) pairs: the filter slots, or the name field.
      function mappings() {
        const out = [];
        for (let n = 1; n <= MAX_FILTER; n++) { const src = sv(s["filter" + n + "Field"]); if (src) out.push([src, sv(s["filter" + n + "Target"]) || src]); }
        if (!out.length) out.push([labelF, sv(s.filter1Target) || labelF]);
        return out;
      }
      // Put the selected option's values on the model to filter, or take them off.
      function filterTarget() {
        const t = nx.findModel(P.prop(s, "targetModel"));
        if (!t) return;
        const m = t.model, o = st.sel ? byId[st.sel] : null, touched = [];
        const pairs = o ? mappings().map(p => [p[1], o.r[p[0]]]) : [];
        try {
          pairs.forEach(p => {
            const cond = conditionFor(m, p[0], "nxkit_scorecard_" + p[0], typeof p[1] !== "number");
            if (!cond) throw new Error("condition");
            m.setCondition(cond, p[1] == null ? "" : String(p[1])); m.activateCondition(cond); touched.push(cond);
          });
          // Anything applied earlier and not used now is switched off.
          st.applied.forEach(cond => { if (touched.indexOf(cond) < 0) { try { m.deactivateCondition(cond); } catch (e) { } } });
          st.applied = touched; st.appliedModel = m;
        } catch (e) { st.err = T("textError"); return; }
        st.busy = true;
        Promise.resolve(m.updateData()).then(() => {
          st.busy = false; nx.redraw(c);
          nx.publish("nxkit.filter.changed", { field: pairs.length ? pairs[0][0] : mappings()[0][1], value: pairs.length ? pairs[0][1] : null });
        }, () => { st.busy = false; st.err = T("textError"); nx.redraw(c); });
      }
      function doExport() {
        const showRec = highlight === "top" || highlight === "field";
        const rows = [[T("textOption")].concat(subF ? [T("textSubtitleColumn")] : [], crits.map(x => x.label), showTotal ? [T("textTotal")] : [], showRec ? [T("textRecommended")] : [])];
        opts.forEach(o => rows.push([o.name].concat(subF ? [o.sub] : [], crits.map(x => {
          const v = o.r[x.field];
          if (blank(v)) return "";
          if (x.show === "tick") return T(truthy(v) ? "textYes" : "textNo");
          if (x.show === "text") return String(v);
          const n = toNum(v); return n == null ? String(v) : n;
        }), showTotal ? [totalCsv(o.total)] : [], showRec ? [rec[o.id] ? T("textYes") : ""] : [])));
        download(P.prop(s, "exportName") || "scoring-table.csv", toCsv(rows));
      }
    }
  });
});

skuidModule.exports = { readCriteria, normalise, levelOf, quartersOf, totalOf, piePath, fmtNum, toCsv, csvCell, truthy };
