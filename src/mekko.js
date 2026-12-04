// NX Kit: Mekko chart (nxkit__mekko)
//
// A Marimekko chart computed in the browser from the loaded rows of any page model.
// The column field gives the columns and each column's width is its share of the
// grand total; the segment field gives the segments stacked inside each column.
//   share  (100% Mekko) every column is full height and a segment's height is its
//          share of the column.
//   bar    (bar Mekko) a column's height is its total and the segments stack in values.
// The value is a count of rows, or the sum or average of a value field. With an
// average, a column's width and height come from the sum of its segments' averages,
// so the segments still fill it; the total shown is the column's own average.
// Columns and segments are sorted by size, by label or in a fixed order, and can be
// limited to the top n with the rest grouped as Other (or left out). A segment keeps
// its colour in every column. Columns touch, with thin dividers only (no gaps).
// Hover or focus a segment for a tooltip; click a segment or a column label to select
// it, and either its rows are listed underneath and/or, if a model to filter is set,
// that model gets conditions on the column and segment values (nxkit_mekko_<field>)
// and is re-queried, as the heat table does. Clear (or Escape) takes them off again.
// Keyboard: Tab into the chart, arrow keys move between segments and column labels,
// Enter or Space selects, Escape clears. It redraws when the model loads or saves,
// and when its width changes. Every element carries a key (see nxcommon redraw note).

const styles = skuidRequire("mekko.styles.js");
const schema = skuidRequire("mekko.schema.js");
const nx = skuidRequire("nxcommon.js");
const P = nx.forSchema(schema);

const SEP = "\u0001", OTHER = "\u0002other", BLANK = "\u0003blank";
const ROLES = ["primary", "success", "warning", "error", "orange", "neutral"];
const MIXED = ["c-primary", "c-success", "c-warning", "c-error", "c-orange", "c-neutral", "x6", "x7", "x8", "x9", "x10", "x11"];
const SIN = Math.sin(40 * Math.PI / 180), COS = Math.cos(40 * Math.PI / 180); // rotated column labels

// ---------- small helpers (pure) ----------
function fmtNum(v, decimals) {
  if (v == null || !isFinite(v)) return "";
  const d = decimals == null ? 0 : decimals;
  const fixed = Math.abs(v).toFixed(d), parts = fixed.split(".");
  parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return (v < 0 && Number(fixed) !== 0 ? "-" : "") + parts.join(".");
}
function csvCell(v) {
  if (v == null) return "";
  let t = String(v);
  if (typeof v === "string" && /^[=+\-@\t\r]/.test(t)) t = "'" + t; // text that a spreadsheet would run as a formula
  return /[",\n\r]/.test(t) ? '"' + t.replace(/"/g, '""') + '"' : t;
}
function toCsv(rows) { return rows.map(r => r.map(csvCell).join(",")).join("\r\n"); }
// A round step for an axis that runs from 0 to about max in roughly n steps.
function niceStep(max, n) {
  if (!(max > 0)) return 1;
  const raw = max / (n || 4), p = Math.pow(10, Math.floor(Math.log10(raw))), f = raw / p;
  return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * p;
}

// Keys in display order. size(k) gives a key's size; fixed is a list of values to put first.
function orderKeys(keys, size, sort, fixed) {
  const lab = (a, b) => a === b ? 0 : a === BLANK ? 1 : b === BLANK ? -1 : String(a).localeCompare(String(b), undefined, { numeric: true, sensitivity: "base" });
  const bySize = (a, b) => size(b) - size(a) || lab(a, b);
  if (sort === "label") return keys.slice().sort(lab);
  if (sort === "totalAsc") return keys.slice().sort((a, b) => size(a) - size(b) || lab(a, b));
  if (sort === "fixed") {
    const first = [];
    (fixed || []).forEach(v => {
      const want = String(v).trim().toLowerCase();
      const k = keys.find(x => x !== BLANK && String(x).trim().toLowerCase() === want);
      if (k != null && first.indexOf(k) < 0) first.push(k);
    });
    return first.concat(keys.filter(k => first.indexOf(k) < 0).sort(bySize));
  }
  return keys.slice().sort(bySize);
}

// ---------- the chart's numbers (pure, testable outside Apps) ----------
// cfg: { colField, segField, agg ("count" | "sum" | "average"), valueField, colSort, colOrder [], maxCols, otherCols,
//        segSort, segOrder [], maxSegs, otherSegs }
// Returns { cols, segs, grand, maxStack, skipped, hidden }.
//   segs: [{ key, raw, other, blank, value }] in order (the first sits at the bottom of each column).
//   cols: [{ key, raw, other, blank, n, value (shown total), stack (what width and height use), rows, cells: { segKey: { value, n, rows } } }].
function computeMekko(data, cfg) {
  const keyOf = v => v == null || String(v).trim() === "" ? BLANK : String(v);
  const valueOf = a => !a || !a.n ? 0 : cfg.agg === "count" ? a.n : cfg.agg === "average" ? a.sum / a.n : a.sum;
  const add = (map, k, w) => { let a = map.get(k); if (!a) { a = { n: 0, sum: 0 }; map.set(k, a); } a.n++; a.sum += w; };
  let skipped = 0, hidden = 0;
  const items = [], segAcc = new Map(), rawCol = new Map(), rawSeg = new Map();
  (data || []).forEach(r => {
    let w = 1;
    if (cfg.agg !== "count") {
      const raw = r[cfg.valueField];
      const x = typeof raw === "number" ? raw : (raw == null || raw === "" || typeof raw === "boolean" ? NaN : Number(raw));
      if (!isFinite(x) || x < 0) { skipped++; return; }
      w = x;
    }
    const ck = keyOf(r[cfg.colField]), sk = keyOf(r[cfg.segField]);
    if (!rawCol.has(ck)) rawCol.set(ck, ck === BLANK ? null : r[cfg.colField]);
    if (!rawSeg.has(sk)) rawSeg.set(sk, sk === BLANK ? null : r[cfg.segField]);
    items.push({ r, ck, sk, w });
    add(segAcc, sk, w);
  });
  // Segments first (their order and limit decide which rows stay), then columns.
  const limit = (keys, max, other) => {
    const map = new Map();
    if (!(max > 0) || keys.length <= max) { keys.forEach(k => map.set(k, k)); return { keys, map }; }
    const keep = keys.slice(0, max);
    keys.forEach((k, i) => map.set(k, i < max ? k : (other ? OTHER : null)));
    return { keys: other ? keep.concat([OTHER]) : keep, map };
  };
  const segL = limit(orderKeys([...segAcc.keys()], k => valueOf(segAcc.get(k)), cfg.segSort, cfg.segOrder), cfg.maxSegs, cfg.otherSegs);
  const colAcc = new Map(), kept = [];
  items.forEach(it => {
    const sk = segL.map.get(it.sk);
    if (sk == null) { hidden++; return; }
    kept.push({ r: it.r, ck: it.ck, sk, w: it.w });
    add(colAcc, it.ck, it.w);
  });
  const colL = limit(orderKeys([...colAcc.keys()], k => valueOf(colAcc.get(k)), cfg.colSort, cfg.colOrder), cfg.maxCols, cfg.otherCols);
  const cols = colL.keys.map(k => ({ key: k, raw: k === OTHER ? null : rawCol.get(k), other: k === OTHER, blank: k === BLANK, n: 0, sum: 0, rows: [], cells: Object.create(null), value: 0, stack: 0 }));
  const colBy = new Map(cols.map(c => [c.key, c]));
  const segTot = new Map();
  kept.forEach(it => {
    const ck = colL.map.get(it.ck);
    if (ck == null) { hidden++; return; }
    const c = colBy.get(ck);
    c.n++; c.sum += it.w; c.rows.push(it.r);
    const cell = c.cells[it.sk] || (c.cells[it.sk] = { n: 0, sum: 0, rows: [], value: 0 });
    cell.n++; cell.sum += it.w; cell.rows.push(it.r);
    add(segTot, it.sk, it.w);
  });
  let grand = 0, maxStack = 0;
  cols.forEach(c => {
    Object.keys(c.cells).forEach(k => { const cell = c.cells[k]; cell.value = valueOf(cell); c.stack += cell.value; });
    c.value = valueOf(c);
    grand += c.stack; if (c.stack > maxStack) maxStack = c.stack;
  });
  const segs = segL.keys.filter(k => segTot.has(k)).map(k => ({ key: k, raw: k === OTHER ? null : rawSeg.get(k), other: k === OTHER, blank: k === BLANK, value: valueOf(segTot.get(k)) }));
  return { cols: cols.filter(c => c.n > 0), segs, grand, maxStack, skipped, hidden };
}

let uid = 0; // makes ids unique when a page has several Mekko charts
["nxkit__mekko", "mekko"].forEach(CID => {
  skuid.componentType.register(CID, {
    ...styles,
    schema,

    init(c) {
      // w: measured width. sel: id of the selected segment or column. active: the id that holds the tab stop.
      // ring: the id showing a keyboard focus ring. tip: { id, x, y }. snap: the rows seen while nothing was
      // selected, so the chart survives filtering the model it reads. applied: conditions on the filtered model.
      c._uid = ++uid;
      c._st = { w: 0, sel: null, active: null, ring: null, tip: null, busy: false, err: null, snap: null, applied: [], el: null, pend: null };
      c._sub = nx.subscribe("models.loaded", () => nx.redraw(c));
    },
    destroy(c) { nx.clearApplied(c._st); nx.unsubscribe(c._sub); try { if (c._st.ro) c._st.ro.disconnect(); } catch (e) { } try { if (c._st.onResize) window.removeEventListener("resize", c._st.onResize); } catch (e) { } },

    render(c, s, cpi, h) {
      const st = c._st;
      const compact = P.bool(s, "compact");
      const wrap = kids => h("div", { key: "nx-mk-root", class: "nx-mk" + (compact ? " nx-mk-compact" : "") }, kids);
      const msg = key => wrap([h("div", { key: "err", class: "nx-mk-err" }, [P.txt(s, key)])]);
      const F = k => { const v = P.prop(s, k); return v == null ? "" : v; };

      const f = nx.findModel(s.model);
      if (!s.model || !f) return msg("textNoModel");
      const colF = F("columnField"), segF = F("segmentField");
      if (!colF || !segF) return msg("textNeedFields");
      const agg = ["sum", "average"].indexOf(F("aggregate")) >= 0 ? F("aggregate") : "count";
      const valF = F("valueField");
      if (agg !== "count" && !valF) return msg("textNeedValue");
      const variant = F("variant") === "bar" ? "bar" : "share";
      const target = nx.findModel(F("targetModel"));
      const sameModel = !!target && target.model === f.model;

      let data = nx.rows(f);
      if (!st.sel && !st.busy) st.snap = data.length ? data.slice() : null;
      else if (sameModel && st.snap) data = st.snap;

      const loading = f.model.isLoading === true || (typeof f.model.isLoading === "function" && f.model.isLoading());
      const title = F("title"), subtitle = F("subtitle");
      const head = [];
      if (title || subtitle) head.push(h("div", { key: "titles", class: "nx-mk-titles" }, [
        title ? h("span", { key: "t", class: "nx-mk-title" }, [title]) : null,
        subtitle ? h("span", { key: "s", class: "nx-mk-sub" }, [subtitle]) : null
      ]));
      if (P.bool(s, "showExport") && data.length) head.push(h("button", { key: "export", type: "button", class: "nx-mk-btn", onclick: () => doExport() }, [P.txt(s, "textExport")]));
      const header = head.length ? h("div", { key: "head", class: "nx-mk-head" }, head) : null;
      if (!data.length) return wrap([header, h("div", { key: "empty", class: "nx-mk-empty" }, [P.txt(s, loading ? "textLoading" : "textEmpty")])]);

      const slotList = (prefix, max) => { const out = []; for (let n = 1; n <= max; n++) { const v = String(F(prefix + n + "Value")).trim(); if (v) out.push(v); } return out; };
      const M = computeMekko(data, {
        colField: colF, segField: segF, agg, valueField: valF,
        colSort: F("columnSort") || "total", colOrder: slotList("colOrder", 12), maxCols: Math.round(P.num(s, "maxColumns")), otherCols: P.bool(s, "otherColumns"),
        segSort: F("segmentSort") || "total", segOrder: slotList("segOrder", 12), maxSegs: Math.round(P.num(s, "maxSegments")), otherSegs: P.bool(s, "otherSegments")
      });
      const noun = k => P.txt(s, k === 1 ? "textSingular" : "textPlural");
      const notes = [];
      if (M.skipped) notes.push(h("div", { key: "skipped", class: "nx-mk-note" }, [P.txt(s, "textSkipped", { n: M.skipped, noun: noun(M.skipped) })]));
      if (M.hidden) notes.push(h("div", { key: "hidden", class: "nx-mk-note" }, [P.txt(s, "textHidden", { n: M.hidden, noun: noun(M.hidden) })]));
      if (!(M.grand > 0)) return wrap([header, h("div", { key: "empty", class: "nx-mk-empty" }, [P.txt(s, "textNothing")])].concat(notes));

      // ---------- formats and names ----------
      const dec = Math.max(0, Math.min(6, Math.round(P.num(s, "decimals")))), pdec = Math.max(0, Math.min(4, Math.round(P.num(s, "percentDecimals"))));
      const pfx = agg === "count" ? "" : F("valuePrefix"), sfx = agg === "count" ? "" : F("valueSuffix");
      const money = v => { const t = fmtNum(v, agg === "count" ? 0 : dec); return t.charAt(0) === "-" ? "-" + pfx + t.slice(1) + sfx : pfx + t + sfx; };
      const pct = fr => P.txt(s, "textPercent", { n: fmtNum((fr || 0) * 100, pdec) });
      const nameOf = x => x.other ? P.txt(s, "textOther") : x.blank ? P.txt(s, "textBlank") : String(x.raw);
      const segBy = Object.create(null); M.segs.forEach(x => { segBy[x.key] = x; });
      const colBy = Object.create(null); M.cols.forEach(x => { colBy[x.key] = x; });

      // ---------- colours: a segment keeps its colour in every column ----------
      const explicit = Object.create(null); // keyed by data values: no prototype
      for (let n = 1; n <= 8; n++) {
        const v = String(F("colour" + n + "Value")).trim().toLowerCase(), cl = F("colour" + n + "Colour");
        if (v && ROLES.indexOf(cl) >= 0) explicit[v] = cl;
      }
      const real = M.segs.filter(x => !x.other), pal = F("palette") === "mixed" ? "mixed" : "related";
      const baseRole = ROLES.indexOf(F("baseColour")) >= 0 ? F("baseColour") : "primary";
      const segClass = Object.create(null);
      M.segs.forEach(x => {
        const i = real.indexOf(x), ex = x.other || x.blank ? null : explicit[String(x.raw).trim().toLowerCase()];
        if (x.other) segClass[x.key] = "nx-mk-other";
        else if (ex) segClass[x.key] = "nx-mk-c-" + ex;
        else if (pal === "mixed") segClass[x.key] = "nx-mk-" + MIXED[i % MIXED.length];
        else { const n = real.length, span = Math.min(11, (n - 1) * 3); segClass[x.key] = "nx-mk-r-" + baseRole + "-" + (n > 1 ? Math.round(i * span / (n - 1)) : 0); }
      });

      // ---------- geometry ----------
      const W = Math.max(200, Math.round(st.w || 640));
      const plotH = Math.max(80, Math.round(P.num(s, "height")) || 340);
      const cw = compact ? 5.9 : 6.5, segCw = compact ? 6.6 : 7.3; // average character width of the small type and the (bold) segment type
      const estW = t => String(t == null ? "" : t).length * cw;
      const showTotals = P.bool(s, "showTotals"), totBelow = showTotals && F("totalsPosition") === "below", totAbove = showTotals && !totBelow;
      const showAxis = P.bool(s, "showAxis");
      let ticks = [];
      if (showAxis) {
        if (variant === "share") ticks = [0, 0.25, 0.5, 0.75, 1].map(t => ({ t, label: pct(t) }));
        else { const step = niceStep(M.maxStack, 4); for (let v = 0; v <= M.maxStack + step * 1e-9; v += step) ticks.push({ t: v / M.maxStack, label: money(v) }); }
      }
      const axisW = showAxis ? Math.ceil(Math.max(24, Math.max.apply(null, ticks.map(x => estW(x.label)))) + 10) : 0;
      const topH = totAbove ? 20 : 4;
      const y0 = topH, base = y0 + plotH;
      const totalText = col => P.txt(s, "textColumnTotal", { total: money(col.value), share: pct(col.stack / M.grand) });
      const vis = M.cols.filter(x => x.stack > 0);
      const place = padL => { let x = axisW + padL; const pw = W - x; return vis.map(col => { const w = pw * col.stack / M.grand; const o = { col, x, w }; x += w; return o; }); };
      let placed = place(0);
      const rot = placed.some(p => estW(nameOf(p.col)) + 8 > p.w);
      const maxRot = compact ? 112 : 140;
      const rotLen = Math.min(maxRot, Math.max.apply(null, vis.map(x => estW(nameOf(x)))) + 10);
      if (rot && placed.length) {
        const need = rotLen * COS - axisW - placed[0].w / 2;
        if (need > 0) placed = place(Math.ceil(need));
      }
      const totY = base + 3, lblY = base + (totBelow ? 22 : 4);
      const lblH = rot ? Math.ceil(rotLen * SIN) + 14 : 20;
      const chartH = lblY + lblH;
      const px = v => (Math.round(v * 100) / 100) + "px";

      // ---------- the marks ----------
      const kids = [], nav = []; // nav: per column, focusable ids bottom to top with the label first: [{ id, y }]
      const items = Object.create(null); // id -> { kind, col, seg, cell, x, y, w, h }
      const lineH = compact ? 13.5 : 15, padV = 6;
      const lblMode = ["both", "percent", "value", "name", "none"].indexOf(F("segmentLabels")) >= 0 ? F("segmentLabels") : "both";
      const sel = st.sel, selItem = () => sel ? items[sel] : null;
      const vars = (col, seg, cell) => ({
        column: nameOf(col), segment: seg ? nameOf(seg) : "", value: money(cell ? cell.value : col.value),
        colShare: cell ? pct(col.stack ? cell.value / col.stack : 0) : pct(1), totalShare: pct((cell ? cell.value : col.stack) / M.grand),
        n: cell ? cell.n : col.n, noun: noun(cell ? cell.n : col.n)
      });
      placed.forEach(p => {
        const col = p.col, colH = variant === "share" ? plotH : plotH * col.stack / M.maxStack;
        const lid = "c" + SEP + col.key;
        const ids = [{ id: lid, y: lblY + 9 }];
        let yc = base;
        M.segs.forEach(seg => {
          const cell = col.cells[seg.key]; if (!cell || !(cell.value > 0)) return;
          const hgt = variant === "share" ? plotH * cell.value / col.stack : plotH * cell.value / M.maxStack;
          const y = yc - hgt; yc = y;
          const id = "s" + SEP + col.key + SEP + seg.key;
          items[id] = { kind: "seg", col, seg, cell, x: p.x, y, w: p.w, h: hgt };
          ids.push({ id, y: y + hgt / 2 });
        });
        items[lid] = { kind: "col", col, x: p.x, y: lblY, w: p.w, h: 18, top: base - colH };
        nav.push(ids);
      });
      if (sel && !items[sel] && !st.busy) setTimeout(() => clear(true), 0);
      const navIds = []; nav.forEach(l => l.forEach(x => navIds.push(x.id)));
      if (!st.active || !items[st.active]) st.active = nav.length ? (nav[0][1] || nav[0][0]).id : null;
      const tipId = "nx-mk-tip-" + c._uid;
      const selCol = sel && items[sel] ? items[sel].col.key : null, selKind = sel && items[sel] ? items[sel].kind : null;

      // Segments
      Object.keys(items).forEach(id => {
        const it = items[id]; if (it.kind !== "seg") return;
        const { col, seg, cell } = it;
        const v = vars(col, seg, cell);
        const on = sel === id || (selKind === "col" && selCol === col.key);
        const cls = "nx-mk-seg " + segClass[seg.key] + (on && sel === id ? " nx-mk-sel" : st.ring === id ? " nx-mk-focus" : "") + (sel && !on ? " nx-mk-dim" : "");
        // What fits inside: two lines (name, then percent or value), one line, or nothing.
        const fitsW = t => String(t).length * segCw + 12 <= it.w;
        const share = pct(col.stack ? cell.value / col.stack : 0), name = nameOf(seg), val = money(cell.value);
        const one = it.h >= lineH + padV, two = it.h >= 2 * lineH + padV;
        let lines = [];
        if (lblMode === "both") {
          if (two && it.w >= 34 && fitsW(share)) lines = [name, share];
          else if (one && fitsW(name + " " + share)) lines = [name + " " + share];
          else if (one && fitsW(share)) lines = [share];
        } else if (lblMode === "percent") { if (one && fitsW(share)) lines = [share]; }
        else if (lblMode === "value") { if (one && fitsW(val)) lines = [val]; }
        else if (lblMode === "name") { if (one && it.w >= 34) lines = [name]; }
        const btn = {
          key: "g" + id, type: "button", class: cls, "data-nxmk": id, tabindex: st.active === id ? "0" : "-1",
          "aria-label": P.txt(s, "textSegmentLabel", v), "aria-pressed": sel === id ? "true" : "false",
          styles: { left: px(it.x), top: px(it.y), width: px(it.w), height: px(it.h) },
          onclick: () => choose(id), onkeydown: e => keyNav(e, id),
          onmouseenter: e => showTip(id, e), onmousemove: e => moveTip(id, e), onmouseleave: () => hideTip(id),
          onfocus: e => { st.active = id; st.ring = focusVisible(e) ? id : null; showTip(id, null); }, onblur: () => { if (st.ring === id) st.ring = null; hideTip(id); }
        };
        if (st.tip && st.tip.id === id) btn["aria-describedby"] = tipId;
        kids.push(h("button", btn, lines.map((t, k) => h("span", { key: "l" + k, class: k ? "nx-mk-sl2" : "nx-mk-sl" }, [t]))));
      });
      // Column totals and labels. Rotated labels closer together than a line of text are left blank
      // (the button, its tooltip and its accessible name stay).
      let lastCx = -Infinity;
      const gapRot = compact ? 19 : 22;
      placed.forEach(p => {
        const col = p.col, lid = "c" + SEP + col.key, it = items[lid];
        if (showTotals) {
          const t = totalText(col);
          if (estW(t) + 4 <= p.w) kids.push(h("div", { key: "t" + lid, class: "nx-mk-tot", "aria-hidden": "true", styles: { left: px(p.x), width: px(p.w), top: px(totBelow ? totY : it.top - 18) } }, [t]));
        }
        const v = vars(col, null, null), on = sel === lid;
        const cls = "nx-mk-cl" + (rot ? " nx-mk-clr" : "") + (on || (selKind === "seg" && selCol === col.key) ? " nx-mk-clon" : "") + (st.ring === lid ? " nx-mk-clfocus" : "");
        const name = nameOf(col);
        const sty = rot
          ? { left: px(p.x + p.w / 2 - rotLen), top: px(lblY), width: px(rotLen), height: "18px", transform: "rotate(-40deg)" }
          : { left: px(p.x), top: px(lblY), width: px(p.w), height: "18px" };
        const btn = {
          key: "b" + lid, type: "button", class: cls, "data-nxmk": lid, tabindex: st.active === lid ? "0" : "-1",
          "aria-label": P.txt(s, "textColumnLabel", v), "aria-pressed": on ? "true" : "false", styles: sty,
          onclick: () => choose(lid), onkeydown: e => keyNav(e, lid),
          onmouseenter: e => showTip(lid, e), onmousemove: e => moveTip(lid, e), onmouseleave: () => hideTip(lid),
          onfocus: e => { st.active = lid; st.ring = focusVisible(e) ? lid : null; showTip(lid, null); }, onblur: () => { if (st.ring === lid) st.ring = null; hideTip(lid); }
        };
        if (st.tip && st.tip.id === lid) btn["aria-describedby"] = tipId;
        const cx = p.x + p.w / 2, roomy = rot ? cx - lastCx >= gapRot : p.w >= 28 || estW(name) <= p.w + 2;
        if (roomy && rot) lastCx = cx;
        kids.push(h("button", btn, [roomy ? name : ""]));
      });
      // Axis and base line
      if (showAxis) ticks.forEach((tk, k) => {
        const y = base - tk.t * plotH;
        kids.push(h("div", { key: "ax" + k, class: "nx-mk-axis", "aria-hidden": "true", styles: { left: "0px", width: px(axisW - 8), top: px(y - 6) } }, [tk.label]));
        kids.push(h("div", { key: "tk" + k, class: "nx-mk-tick", "aria-hidden": "true", styles: { left: px(axisW - 5), width: "5px", top: px(y) } }, []));
      });
      if (placed.length) kids.push(h("div", { key: "base", class: "nx-mk-base", "aria-hidden": "true", styles: { left: px(placed[0].x), width: px(W - placed[0].x), top: px(base) } }, []));
      // Tooltip
      if (st.tip && items[st.tip.id]) {
        const it = items[st.tip.id];
        const text = it.kind === "seg" ? P.txt(s, "textTip", vars(it.col, it.seg, it.cell)) : P.txt(s, "textTipColumn", vars(it.col, null, null));
        const tw = 260, left = st.tip.x + 14 + tw > W ? Math.max(0, st.tip.x - 14 - tw) : st.tip.x + 14;
        const pos = st.tip.y + 70 < chartH ? { top: px(st.tip.y + 16) } : { bottom: px(Math.max(0, chartH - st.tip.y + 10)) };
        kids.push(h("div", { key: "tip", id: tipId, role: "tooltip", class: "nx-mk-tip", styles: Object.assign({ left: px(left) }, pos) }, [text]));
      }
      const chart = h("div", {
        key: "chart", class: "nx-mk-chart", role: "group", "aria-label": title || P.txt(s, "textChart"),
        styles: { height: chartH + "px" }, afterCreate: track, afterUpdate: track
      }, kids);

      const out = [header, chart];
      if (P.bool(s, "showLegend")) {
        const lg = [];
        const cap = P.txt(s, "textSegmentName");
        if (cap) lg.push(h("span", { key: "cap", class: "nx-mk-lgcap" }, [cap]));
        M.segs.forEach(seg => lg.push(h("span", { key: "k" + seg.key, class: "nx-mk-lg" }, [
          h("span", { key: "sw", class: "nx-mk-sw " + segClass[seg.key], "aria-hidden": "true" }, []),
          h("span", { key: "t" }, [nameOf(seg)])
        ])));
        out.push(h("div", { key: "legend", class: "nx-mk-legend" }, lg));
      }
      notes.forEach(n => out.push(n));
      if (st.err) out.push(h("div", { key: "ferr", class: "nx-mk-err" }, [st.err]));

      // ---------- the selection ----------
      const si = selItem();
      if (si) {
        const list = si.kind === "seg" ? si.cell.rows : si.col.rows;
        const label = si.kind === "seg" ? nameOf(si.col) + ", " + nameOf(si.seg) : nameOf(si.col);
        const v = { label, value: money(si.kind === "seg" ? si.cell.value : si.col.value), n: list.length, noun: noun(list.length) };
        const can = canFilter(si);
        out.push(h("div", { key: "bar", class: "nx-mk-bar" }, [
          h("span", { key: "t" }, [P.txt(s, target && can ? "textFiltered" : "textSelected", v)]),
          h("button", { key: "clear", type: "button", class: "nx-mk-clear", onclick: () => clear(true) }, [P.txt(s, "textClear")])
        ]));
        if (target && !can) out.push(h("div", { key: "nofilter", class: "nx-mk-more" }, [P.txt(s, "textOtherNoFilter")]));
        if (P.bool(s, "listRows")) {
          const tf = F("titleField"), df = F("detailField"), max = Math.max(1, Math.round(P.num(s, "listMax")) || 25);
          if (!list.length) out.push(h("div", { key: "none", class: "nx-mk-more" }, [P.txt(s, "textNone")]));
          else {
            const li = list.slice(0, max).map((r, k) => {
              const t = tf ? r[tf] : null, d = df ? r[df] : null;
              const rid = r._id != null ? r._id : r.Id != null ? r.Id : r.id != null ? r.id : "i" + k;
              return h("li", { key: "r" + rid, class: "nx-mk-item" }, [
                h("span", { key: "t", class: "nx-mk-itemtitle" }, [t == null || t === "" ? P.txt(s, "textUntitled") : String(t)]),
                d == null || d === "" ? null : h("span", { key: "d", class: "nx-mk-itemdetail" }, [String(d)])
              ]);
            });
            if (list.length > max) li.push(h("li", { key: "more", class: "nx-mk-more" }, [P.txt(s, "textMore", { n: list.length - max })]));
            out.push(h("ul", { key: "list", class: "nx-mk-list" }, li));
          }
        }
      }
      st.clearFn = () => clear(true);
      return wrap(out);

      // ---------- interaction ----------
      function focusVisible(e) { try { return !!(e && e.target && e.target.matches(":focus-visible")); } catch (x) { return false; } }
      function point(e) { try { const r = st.el.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; } catch (x) { return null; } }
      function showTip(id, e) {
        const it = items[id]; if (!it) return;
        const p = e ? point(e) : null;
        if (st.tip && st.tip.id === id && !p) return;
        const pos = p || { x: it.x + Math.min(it.w, 60) / 2, y: it.kind === "seg" ? it.y + Math.min(it.h, 40) / 2 : it.y };
        st.tip = { id, x: pos.x, y: pos.y }; nx.redraw(c);
      }
      function moveTip(id, e) { if (!st.tip || st.tip.id !== id) return; const p = point(e); if (!p || (Math.abs(p.x - st.tip.x) < 12 && Math.abs(p.y - st.tip.y) < 12)) return; st.tip = { id, x: p.x, y: p.y }; nx.redraw(c); }
      function hideTip(id) { if (!st.tip || st.tip.id !== id) return; st.tip = null; nx.redraw(c); }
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
        if (st.pend) { const id = st.pend; st.pend = null; setTimeout(() => focusId(id), 0); }
      }
      function focusId(id) {
        if (!st.el) return;
        const el = Array.from(st.el.querySelectorAll("[data-nxmk]")).find(x => x.getAttribute("data-nxmk") === id);
        if (el) { st.active = id; try { el.focus(); } catch (x) { } }
      }
      // Arrows: up and down move within a column (the label sits below the bottom segment), left and right
      // go to the nearest mark at the same height in the next column. Home and End go to the first and last column.
      function keyNav(e, id) {
        const k = e.key;
        if (k === "Escape") { if (st.sel) { clear(true); e.preventDefault(); } return; }
        if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End"].indexOf(k) < 0) return;
        let ci = -1, pi = -1;
        nav.forEach((l, i) => l.forEach((x, j) => { if (x.id === id) { ci = i; pi = j; } }));
        if (ci < 0) return;
        e.preventDefault();
        let to = null;
        if (k === "ArrowUp") to = nav[ci][pi + 1] || null;
        else if (k === "ArrowDown") to = nav[ci][pi - 1] || null;
        else {
          const cj = k === "ArrowLeft" ? ci - 1 : k === "ArrowRight" ? ci + 1 : k === "Home" ? 0 : nav.length - 1;
          if (nav[cj]) { const y = nav[ci][pi].y; to = nav[cj].reduce((b, x) => !b || Math.abs(x.y - y) < Math.abs(b.y - y) ? x : b, null); }
        }
        if (to) { st.ring = to.id; st.active = to.id; focusId(to.id); nx.redraw(c); }
      }
      function canFilter(it) {
        if (!it) return false;
        if (it.col.other || it.col.blank) return false;
        return it.kind === "col" || !(it.seg.other || it.seg.blank);
      }
      function choose(id) {
        if (st.busy) return;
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
        const ev = F("clickEvent"); if (!ev) return;
        const it = st.sel ? items[st.sel] : null;
        nx.publish(ev, it ? { component: "mekko", column: it.col.other ? null : it.col.raw, segment: it.kind === "seg" && !it.seg.other ? it.seg.raw : null, value: it.kind === "seg" ? it.cell.value : it.col.value, n: it.kind === "seg" ? it.cell.n : it.col.n } : { component: "mekko", column: null, segment: null });
      }
      // Put the selected column (and segment) value on the model to filter, or take them off.
      function filterTarget() {
        const t = nx.findModel(F("targetModel"));
        if (!t) return;
        const m = t.model, it = st.sel ? items[st.sel] : null;
        const want = [];
        if (it && canFilter(it)) {
          want.push([F("targetColumnField") || colF, it.col.raw]);
          if (it.kind === "seg") want.push([F("targetSegmentField") || segF, it.seg.raw]);
        }
        if (!want.length && !st.applied.length) return;
        const touched = [];
        try {
          want.forEach(w => {
            const cond = conditionFor(m, w[0], "nxkit_mekko_" + w[0], typeof w[1] !== "number");
            if (!cond) throw new Error("condition");
            m.setCondition(cond, String(w[1])); m.activateCondition(cond); touched.push(cond);
          });
          // Anything applied earlier and not used now is switched off.
          st.applied.forEach(cond => { if (touched.indexOf(cond) < 0) { try { m.deactivateCondition(cond); } catch (e) { } } });
          st.applied = touched; st.appliedModel = m;
        } catch (e) { st.err = P.txt(s, "textError"); return; }
        st.busy = true;
        Promise.resolve(m.updateData()).then(() => {
          st.busy = false; nx.redraw(c);
          nx.publish("nxkit.filter.changed", { field: want.length ? want[0][0] : colF, value: want.length ? want[0][1] : null });
        }, () => { st.busy = false; st.err = P.txt(s, "textError"); nx.redraw(c); });
      }
      function doExport() {
        const r1 = x => Math.round(x * 10) / 10, r6 = x => Math.round(x * 1e6) / 1e6;
        const rows = [[P.txt(s, "textColumnName"), P.txt(s, "textSegmentName"), P.txt(s, "textMeasure"), P.txt(s, "textShareOfColumn"), P.txt(s, "textShareOfTotal")]];
        M.cols.forEach(col => M.segs.forEach(seg => {
          const cell = col.cells[seg.key]; if (!cell) return;
          rows.push([nameOf(col), nameOf(seg), r6(cell.value), r1(col.stack ? 100 * cell.value / col.stack : 0), r1(100 * cell.value / M.grand)]);
        }));
        try {
          const url = URL.createObjectURL(new Blob(["﻿" + toCsv(rows)], { type: "text/csv;charset=utf-8" }));
          const a = document.createElement("a"); a.href = url; a.style.display = "none";
          a.download = (String(F("exportName") || "mekko").replace(/[\\/:*?"<>|]+/g, "-") || "mekko") + ".csv";
          document.body.appendChild(a); a.click(); document.body.removeChild(a);
          setTimeout(() => { try { URL.revokeObjectURL(url); } catch (x) { } }, 4000);
        } catch (e) { st.err = P.txt(s, "textError"); nx.redraw(c); }
      }
    },

    cpi: {
      // Clear the selection (and any filter it set) from code: cpi.clear().
      clear(c) { const st = c._st; st.tip = null; if (st.clearFn) st.clearFn(); else { st.sel = null; nx.redraw(c); } }
    }
  });
});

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

skuidModule.exports = { computeMekko, orderKeys, niceStep, fmtNum, toCsv, csvCell };
