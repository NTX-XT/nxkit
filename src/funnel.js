// NX Kit: funnel (nxkit__funnel)
//
// A funnel computed in the browser from the loaded rows of any page model. The stages
// are values of one status (or stage) field in a fixed order (numbered slots: value,
// optional label and colour, up to 10). Each stage is a count of rows, or the sum or
// average of a value field, over either
//   at       the records currently at that stage, or
//   reached  the records at that stage or any later one, which is the conversion funnel.
// Lost statuses (for example Rejected) are not stages: they are shown as a side note,
// and each can count as having got as far as a stage, so in reached mode a rejected
// record still counts at the stages before it was rejected.
// Shapes: a tapered funnel (SVG trapezoids), horizontal bars centred, or a strip of
// stage boxes. Between stages: the conversion from the previous stage and the
// drop-off, with the biggest drop-off highlighted (optional).
// Click a stage (or a lost status) to select it: its rows are listed underneath and/or,
// if a model to filter is set, that model gets a condition on the stage field
// (nxkit_funnel_<field>, or nxkit_funnel_<field>_in for several values: a stage in
// reached mode covers its own status and every later one) and is re-queried. Clear (or
// Escape) takes the condition off again. Keyboard: Tab to the funnel, arrow keys move
// between stages, Enter or Space selects. It redraws when the model loads or saves,
// and when its width changes. Every element carries a key (see nxcommon redraw note).

const styles = skuidRequire("funnel.styles.js");
const schema = skuidRequire("funnel.schema.js");
const nx = skuidRequire("nxcommon.js");
const P = nx.forSchema(schema);

const ROLES = ["primary", "success", "warning", "error", "orange", "neutral"];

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

// ---------- the funnel's numbers (pure, testable outside Apps) ----------
// cfg: { field, agg ("count" | "sum" | "average"), valueField, mode ("at" | "reached"),
//        stages: [{ value }], lost: [{ value, reached (0 = none, else the stage number it got to) }] }
// Status values match without regard to case or spaces at either end.
// Returns { stages: [{ value, n, rows, values, conv, drop }], lost: [{ value, n, rows, values }], first, biggest, unmatched, skipped }.
// values: the status values a filter on that stage needs (the ones seen in the data, plus the configured ones).
function computeFunnel(data, cfg) {
  const norm = v => v == null ? "" : String(v).trim().toLowerCase();
  const sIdx = new Map(), lIdx = new Map();
  cfg.stages.forEach((x, i) => { const k = norm(x.value); if (k && !sIdx.has(k)) sIdx.set(k, i); });
  cfg.lost.forEach((x, i) => { const k = norm(x.value); if (k && !sIdx.has(k) && !lIdx.has(k)) lIdx.set(k, i); });
  const at = cfg.stages.map(() => []), lostAt = cfg.lost.map(() => []);
  const seen = cfg.stages.map(x => [String(x.value)]), seenLost = cfg.lost.map(x => [String(x.value)]);
  let unmatched = 0, skipped = 0;
  (data || []).forEach(r => {
    const raw = r[cfg.field], k = norm(raw);
    const si = sIdx.has(k) ? sIdx.get(k) : -1, li = si < 0 && lIdx.has(k) ? lIdx.get(k) : -1;
    if (si < 0 && li < 0) { unmatched++; return; }
    let w = 1;
    if (cfg.agg !== "count") {
      const v = r[cfg.valueField];
      const x = typeof v === "number" ? v : (v == null || v === "" || typeof v === "boolean" ? NaN : Number(v));
      if (!isFinite(x)) { skipped++; return; }
      w = x;
    }
    const list = si >= 0 ? seen[si] : seenLost[li];
    if (list.indexOf(String(raw)) < 0) list.push(String(raw));
    (si >= 0 ? at[si] : lostAt[li]).push({ r, w });
  });
  const valueOf = l => !l.length ? 0 : cfg.agg === "count" ? l.length : cfg.agg === "average" ? l.reduce((a, e) => a + e.w, 0) / l.length : l.reduce((a, e) => a + e.w, 0);
  const n = cfg.stages.length;
  const stages = cfg.stages.map((x, i) => {
    let list = at[i], values = seen[i].slice();
    if (cfg.mode === "reached") {
      list = []; values = [];
      for (let j = i; j < n; j++) { list = list.concat(at[j]); seen[j].forEach(v => { if (values.indexOf(v) < 0) values.push(v); }); }
      cfg.lost.forEach((l, j) => { if (Number(l.reached) >= i + 1) { list = list.concat(lostAt[j]); seenLost[j].forEach(v => { if (values.indexOf(v) < 0) values.push(v); }); } });
    }
    return { value: valueOf(list), n: list.length, rows: list.map(e => e.r), values, conv: null, drop: null };
  });
  let biggest = -1, worst = 0.0005;
  stages.forEach((x, i) => {
    if (!i) return;
    const prev = stages[i - 1].value;
    if (prev > 0) { x.conv = x.value / prev; x.drop = 1 - x.conv; if (x.drop > worst) { worst = x.drop; biggest = i; } }
  });
  const lost = cfg.lost.map((x, j) => ({ value: valueOf(lostAt[j]), n: lostAt[j].length, rows: lostAt[j].map(e => e.r), values: seenLost[j].slice() }));
  return { stages, lost, first: stages.length ? stages[0].value : 0, biggest, unmatched, skipped };
}

let uid = 0; // makes ids unique when a page has several funnels
["nxkit__funnel", "funnel"].forEach(CID => {
  skuid.componentType.register(CID, {
    ...styles,
    schema,

    init(c) {
      // w: measured width. sel: id of the selected stage ("s<n>") or lost status ("l<n>"). active: the id that
      // holds the tab stop. ring: the id showing a keyboard focus ring. tip: { id, x, y }. snap: the rows seen while
      // nothing was selected, so the funnel survives filtering the model it reads. applied: conditions on the filtered model.
      c._uid = ++uid;
      c._st = { w: 0, sel: null, active: null, ring: null, tip: null, busy: false, err: null, snap: null, applied: [], el: null };
      c._sub = nx.subscribe("models.loaded", () => nx.redraw(c));
    },
    destroy(c) { nx.clearApplied(c._st); nx.unsubscribe(c._sub); try { if (c._st.ro) c._st.ro.disconnect(); } catch (e) { } try { if (c._st.onResize) window.removeEventListener("resize", c._st.onResize); } catch (e) { } },

    render(c, s, cpi, h) {
      const st = c._st;
      const compact = P.bool(s, "compact");
      const wrap = kids => h("div", { key: "nx-fn-root", class: "nx-fn" + (compact ? " nx-fn-compact" : "") }, kids);
      const msg = key => wrap([h("div", { key: "err", class: "nx-fn-err" }, [P.txt(s, key)])]);
      const F = k => { const v = P.prop(s, k); return v == null ? "" : v; };

      const f = nx.findModel(s.model);
      if (!s.model || !f) return msg("textNoModel");
      const field = F("stageField");
      if (!field) return msg("textNeedField");
      const defs = [];
      for (let n = 1; n <= 10; n++) {
        const v = String(F("stage" + n + "Value")).trim(); if (!v) continue;
        defs.push({ n, value: v, label: String(F("stage" + n + "Label")).trim() || v, colour: F("stage" + n + "Colour") });
      }
      if (!defs.length) return msg("textNeedStages");
      const lostDefs = [];
      for (let n = 1; n <= 4; n++) {
        const v = String(F("lost" + n + "Value")).trim(); if (!v) continue;
        // "Reached" names a stage slot; count it as the filled stages up to that slot, so an empty
        // slot in the middle doesn't shift it on to the next stage.
        const slot = Math.max(0, Math.round(Number(F("lost" + n + "Reached")) || 0));
        lostDefs.push({ n, value: v, label: String(F("lost" + n + "Label")).trim() || v, reached: defs.filter(d => d.n <= slot).length });
      }
      const agg = ["sum", "average"].indexOf(F("aggregate")) >= 0 ? F("aggregate") : "count";
      const valF = F("valueField");
      if (agg !== "count" && !valF) return msg("textNeedValue");
      const mode = F("mode") === "at" ? "at" : "reached";
      const shape = ["bars", "strip"].indexOf(F("shape")) >= 0 ? F("shape") : "funnel";
      const target = nx.findModel(F("targetModel"));
      const sameModel = !!target && target.model === f.model;

      let data = nx.rows(f);
      if (!st.sel && !st.busy) st.snap = data.length ? data.slice() : null;
      else if (sameModel && st.snap) data = st.snap;

      const loading = f.model.isLoading === true || (typeof f.model.isLoading === "function" && f.model.isLoading());
      const title = F("title"), subtitle = F("subtitle"), modeNote = P.bool(s, "showModeNote") ? P.txt(s, mode === "at" ? "textModeAt" : "textModeReached") : "";
      const head = [];
      if (title || subtitle || modeNote) head.push(h("div", { key: "titles", class: "nx-fn-titles" }, [
        title ? h("span", { key: "t", class: "nx-fn-title" }, [title]) : null,
        subtitle ? h("span", { key: "s", class: "nx-fn-sub" }, [subtitle]) : null,
        modeNote ? h("span", { key: "m", class: "nx-fn-sub" }, [modeNote]) : null
      ]));
      if (P.bool(s, "showExport") && data.length) head.push(h("button", { key: "export", type: "button", class: "nx-fn-btn", onclick: () => doExport() }, [P.txt(s, "textExport")]));
      const header = head.length ? h("div", { key: "head", class: "nx-fn-head" }, head) : null;
      if (!data.length) return wrap([header, h("div", { key: "empty", class: "nx-fn-empty" }, [P.txt(s, loading ? "textLoading" : "textEmpty")])]);

      const R = computeFunnel(data, { field, agg, valueField: valF, mode, stages: defs, lost: lostDefs });

      // ---------- formats ----------
      const dec = Math.max(0, Math.min(6, Math.round(P.num(s, "decimals")))), pdec = Math.max(0, Math.min(4, Math.round(P.num(s, "percentDecimals"))));
      const pfx = agg === "count" ? "" : F("valuePrefix"), sfx = agg === "count" ? "" : F("valueSuffix");
      const money = v => { const t = fmtNum(v, agg === "count" ? 0 : dec); return t.charAt(0) === "-" ? "-" + pfx + t.slice(1) + sfx : pfx + t + sfx; };
      const pct = fr => fr == null || !isFinite(fr) ? "" : P.txt(s, "textPercent", { n: fmtNum(fr * 100, pdec) });
      const noun = k => P.txt(s, k === 1 ? "textSingular" : "textPlural");
      const ofFirst = v => R.first > 0 ? v / R.first : null;
      const showValue = P.bool(s, "showValue"), showPct = P.bool(s, "showPercent"), showConv = P.bool(s, "showConversion"), hiDrop = P.bool(s, "highlightDrop");

      // ---------- colours ----------
      const baseRole = ROLES.indexOf(F("baseColour")) >= 0 ? F("baseColour") : "primary";
      const perStage = F("colourMode") === "stages";
      const nS = defs.length, span = Math.min(9, (nS - 1) * 2);
      const colourOf = i => (perStage && ROLES.indexOf(defs[i].colour) >= 0) ? "nx-fn-c-" + defs[i].colour : "nx-fn-g-" + baseRole + "-" + (nS > 1 ? Math.round(i * span / (nS - 1)) : 0);

      // ---------- items, words ----------
      const items = Object.create(null), order = [];
      R.stages.forEach((x, i) => { const id = "s" + defs[i].n; items[id] = { kind: "stage", i, x, label: defs[i].label }; order.push(id); });
      if (P.bool(s, "showLost")) R.lost.forEach((x, j) => { const id = "l" + lostDefs[j].n; items[id] = { kind: "lost", j, x, label: lostDefs[j].label }; order.push(id); });
      if (st.sel && !items[st.sel] && !st.busy) setTimeout(() => clear(true), 0);
      if (!st.active || !items[st.active]) st.active = order[0];
      const tipId = "nx-fn-tip-" + c._uid;
      const firstLabel = defs[0].label;
      const tipText = id => {
        const it = items[id]; if (!it) return "";
        const v = { stage: it.label, value: money(it.x.value), pct: pct(ofFirst(it.x.value)), first: firstLabel, n: it.x.n, noun: noun(it.x.n) };
        let t = P.txt(s, "textTip", v);
        if (it.kind === "stage" && it.i > 0 && it.x.conv != null) t += ". " + P.txt(s, "textTipConversion", { conv: pct(it.x.conv), drop: pct(Math.max(0, it.x.drop)), previous: defs[it.i - 1].label });
        return t;
      };
      const evs = id => ({
        "data-nxfn": id, tabindex: st.active === id ? "0" : "-1", "aria-label": tipText(id), "aria-pressed": st.sel === id ? "true" : "false",
        onclick: () => choose(id), onkeydown: e => keyNav(e, id),
        onmouseenter: e => showTip(id, e), onmousemove: e => moveTip(id, e), onmouseleave: () => hideTip(id),
        onfocus: e => { st.active = id; st.ring = focusVisible(e) ? id : null; showTip(id, null, e); }, onblur: () => { if (st.ring === id) st.ring = null; hideTip(id); }
      });
      const withTip = (id, a) => { if (st.tip && st.tip.id === id) a["aria-describedby"] = tipId; return a; };

      // ---------- the shape ----------
      const W = Math.max(220, Math.round(st.w || 640));
      const kids = [];
      const maxV = Math.max.apply(null, R.stages.map(x => x.value).concat([0])) || 1;
      // Conversion words: a drop shows moved on and drop-off; more than the stage before (possible when
      // counting records at each stage) shows the ratio instead.
      const convWords = (x, big) => x.conv == null ? [] : x.conv > 1 ? [P.txt(s, "textRatio", { pct: pct(x.conv) })]
        : [P.txt(s, "textConversion", { pct: pct(x.conv) })].concat(x.drop > 0 ? [P.txt(s, big ? "textBiggestDrop" : "textDropOff", { pct: pct(x.drop) })] : []);
      if (shape === "strip") {
        // Stages run in rows of equal boxes; a box carries the link from the stage before it, so a row
        // never starts or ends with a lone arrow.
        const linkW = compact ? 50 : 64, minBox = compact ? 80 : 92, nS2 = R.stages.length;
        const fit = Math.max(1, Math.min(nS2, Math.floor((W + (showConv ? linkW : 0)) / (minBox + (showConv ? linkW : 0)))));
        const per = Math.ceil(nS2 / Math.ceil(nS2 / fit));
        const rowsOut = [];
        for (let r0 = 0; r0 < nS2; r0 += per) {
          const cells = [];
          for (let i = r0; i < r0 + per; i++) {
            const x = R.stages[i], id = x ? "s" + defs[i].n : "fill" + i;
            const lead = showConv && (i > 0 || nS2 > per) ? (i > 0 && x ? i : -1) : null; // null: no link column in this layout
            const parts = [];
            if (lead !== null) {
              const big = lead > 0 && hiDrop && R.biggest === lead;
              parts.push(h("div", { key: "k", class: "nx-fn-link" + (compact ? " nx-fn-linksm" : "") + (big ? " nx-fn-linkdrop" : ""), "aria-hidden": "true" }, lead > 0 ? [
                h("span", { key: "a", class: "nx-fn-arrow" }, ["→"]),
                x.conv != null ? h("span", { key: "c" }, [pct(x.conv)]) : null,
                x.conv != null && x.drop > 0 ? h("span", { key: "d" }, ["−" + pct(x.drop)]) : null
              ] : []));
            }
            if (!x) { parts.push(h("div", { key: "b", class: "nx-fn-boxfill" }, [])); cells.push(h("div", { key: id, class: "nx-fn-cell" }, parts)); continue; }
            const on = st.sel === id;
            const cls = "nx-fn-box " + colourOf(i) + (compact ? " nx-fn-boxsm" : "") + (on ? " nx-fn-boxsel" : st.ring === id ? " nx-fn-boxfocus" : "") + (st.sel && !on ? " nx-fn-dim" : "");
            parts.push(h("button", withTip(id, Object.assign({ key: "b", type: "button", class: cls }, evs(id))), [
              h("span", { key: "n", class: "nx-fn-bname" }, [defs[i].label]),
              showValue ? h("span", { key: "v", class: "nx-fn-bval" }, [money(x.value)]) : null,
              showPct ? h("span", { key: "p", class: "nx-fn-bpct" }, [P.txt(s, "textOfFirst", { pct: pct(ofFirst(x.value)) })]) : null
            ]));
            cells.push(h("div", { key: id, class: "nx-fn-cell" }, parts));
          }
          rowsOut.push(h("div", { key: "row" + r0, class: "nx-fn-strip" }, cells));
        }
        kids.push(h("div", { key: "strips", class: "nx-fn-strips" }, rowsOut));
      } else {
        const nameW = Math.max(64, Math.min(180, Math.round(W * 0.24)));
        const metW = showValue || showPct ? (compact ? 78 : 98) : 0;
        const shapeW = Math.max(60, W - nameW - metW);
        const grid = { gridTemplateColumns: nameW + "px " + shapeW + "px " + metW + "px" };
        const stageH = compact ? 30 : 42, minW = 6;
        const wOf = v => Math.max(minW, shapeW * Math.max(0, v) / maxV);
        R.stages.forEach((x, i) => {
          const id = "s" + defs[i].n, on = st.sel === id;
          if (i > 0 && showConv) {
            const big = hiDrop && R.biggest === i;
            const words = convWords(x, big);
            kids.push(h("div", { key: "k" + id, class: "nx-fn-conv", "aria-hidden": "true", styles: grid }, [
              h("span", { key: "a" }, []),
              words.length ? h("span", { key: "p", class: "nx-fn-pill" + (big ? " nx-fn-drop" : "") }, words.reduce((a, w, k) => a.concat(k ? [" "] : [], [h("span", { key: "w" + k, class: "nx-fn-pw" }, [(k ? "· " : "↓ ") + w])]), [])) : h("span", { key: "p" }, []),
              h("span", { key: "b" }, [])
            ]));
          }
          let mark;
          const fill = colourOf(i);
          if (shape === "funnel") {
            const wt = wOf(x.value), wb = i < R.stages.length - 1 ? wOf(R.stages[i + 1].value) : Math.max(minW, wt * 0.72);
            const cx = shapeW / 2, r2 = v => Math.round(v * 100) / 100;
            const pts = [[cx - wt / 2, 0], [cx + wt / 2, 0], [cx + wb / 2, stageH], [cx - wb / 2, stageH]].map(p => r2(p[0]) + "," + r2(p[1])).join(" ");
            mark = h("svg", { key: "svg", class: "nx-fn-svg", width: String(shapeW), height: String(stageH), viewBox: "0 0 " + shapeW + " " + stageH, "aria-hidden": "true" }, [h("polygon", { key: "p", class: fill, points: pts }, [])]);
          } else {
            mark = h("div", { key: "bar", class: "nx-fn-barfill " + fill, "aria-hidden": "true", styles: { width: (Math.round(wOf(x.value) * 100) / 100) + "px", height: (stageH - (compact ? 6 : 10)) + "px" } }, []);
          }
          const cls = "nx-fn-row" + (on ? " nx-fn-sel" : "") + (st.ring === id ? " nx-fn-focus" : "");
          kids.push(h("button", withTip(id, Object.assign({ key: "r" + id, type: "button", class: cls, styles: Object.assign({ minHeight: stageH + "px" }, grid) }, evs(id))), [
            h("span", { key: "n", class: "nx-fn-name" }, [defs[i].label]),
            h("span", { key: "s", class: "nx-fn-shape" + (st.sel && !on ? " nx-fn-dim" : ""), styles: { height: stageH + "px" } }, [mark]),
            metW ? h("span", { key: "m", class: "nx-fn-met" }, [
              showValue ? h("span", { key: "v", class: "nx-fn-val" }, [money(x.value)]) : null,
              showPct ? h("span", { key: "p", class: "nx-fn-pct" }, [P.txt(s, "textOfFirst", { pct: pct(ofFirst(x.value)) })]) : null
            ]) : null
          ]));
        });
      }
      // Lost statuses
      if (P.bool(s, "showLost") && lostDefs.length) {
        const lk = [h("span", { key: "cap", class: "nx-fn-lostcap" }, [P.txt(s, "textLostCaption")])];
        R.lost.forEach((x, j) => {
          const id = "l" + lostDefs[j].n, on = st.sel === id;
          lk.push(h("button", withTip(id, Object.assign({ key: "b" + id, type: "button", class: "nx-fn-lostbtn" + (on ? " nx-fn-lostsel" : "") + (st.ring === id ? " nx-fn-focus" : "") }, evs(id))), [
            P.txt(s, "textLost", { label: lostDefs[j].label, value: money(x.value), pct: pct(ofFirst(x.value)) })
          ]));
        });
        kids.push(h("div", { key: "lost", class: "nx-fn-lostbox" }, lk));
      }
      if (st.tip && items[st.tip.id]) {
        const tw = 260, left = st.tip.x + 14 + tw > W ? Math.max(0, st.tip.x - 14 - tw) : st.tip.x + 14;
        kids.push(h("div", { key: "tip", id: tipId, role: "tooltip", class: "nx-fn-tip", styles: { left: Math.round(left) + "px", top: Math.round(st.tip.y + 14) + "px" } }, [tipText(st.tip.id)]));
      }
      const body = h("div", { key: "body", class: "nx-fn-body", role: "group", "aria-label": title || P.txt(s, "textChart"), afterCreate: track, afterUpdate: track }, kids);

      const out = [header, body];
      if (R.unmatched) out.push(h("div", { key: "unmatched", class: "nx-fn-note" }, [P.txt(s, "textUnmatched", { n: R.unmatched, noun: noun(R.unmatched) })]));
      if (R.skipped) out.push(h("div", { key: "skipped", class: "nx-fn-note" }, [P.txt(s, "textSkipped", { n: R.skipped, noun: noun(R.skipped) })]));
      if (st.err) out.push(h("div", { key: "ferr", class: "nx-fn-err" }, [st.err]));

      // ---------- the selection ----------
      const si = st.sel ? items[st.sel] : null;
      if (si) {
        const list = si.x.rows, v = { stage: si.label, value: money(si.x.value), n: list.length, noun: noun(list.length) };
        out.push(h("div", { key: "bar", class: "nx-fn-bar" }, [
          h("span", { key: "t" }, [P.txt(s, target ? "textFiltered" : "textSelected", v)]),
          h("button", { key: "clear", type: "button", class: "nx-fn-clear", onclick: () => clear(true) }, [P.txt(s, "textClear")])
        ]));
        if (P.bool(s, "listRows")) {
          const tf = F("titleField"), df = F("detailField"), max = Math.max(1, Math.round(P.num(s, "listMax")) || 25);
          if (!list.length) out.push(h("div", { key: "none", class: "nx-fn-more" }, [P.txt(s, "textNone")]));
          else {
            const li = list.slice(0, max).map((r, k) => {
              const t = tf ? r[tf] : null, d = df ? r[df] : null;
              const rid = r._id != null ? r._id : r.Id != null ? r.Id : r.id != null ? r.id : "i" + k;
              return h("li", { key: "r" + rid, class: "nx-fn-item" }, [
                h("span", { key: "t", class: "nx-fn-itemtitle" }, [t == null || t === "" ? P.txt(s, "textUntitled") : String(t)]),
                d == null || d === "" ? null : h("span", { key: "d", class: "nx-fn-itemdetail" }, [String(d)])
              ]);
            });
            if (list.length > max) li.push(h("li", { key: "more", class: "nx-fn-more" }, [P.txt(s, "textMore", { n: list.length - max })]));
            out.push(h("ul", { key: "list", class: "nx-fn-list" }, li));
          }
        }
      }
      st.clearFn = () => clear(true);
      return wrap(out);

      // ---------- interaction ----------
      function focusVisible(e) { try { return !!(e && e.target && e.target.matches(":focus-visible")); } catch (x) { return false; } }
      function point(e) { try { const r = st.el.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; } catch (x) { return null; } }
      function showTip(id, e, fe) {
        let p = e ? point(e) : null;
        if (!p && fe && fe.target && st.el) { try { const r = fe.target.getBoundingClientRect(), b = st.el.getBoundingClientRect(); p = { x: r.left - b.left + Math.min(r.width, 160) / 2, y: r.bottom - b.top - 8 }; } catch (x) { } }
        if (st.tip && st.tip.id === id && !e) return;
        st.tip = { id, x: p ? p.x : 0, y: p ? p.y : 0 }; nx.redraw(c);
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
      }
      function focusId(id) {
        if (!st.el) return;
        const el = Array.from(st.el.querySelectorAll("[data-nxfn]")).find(x => x.getAttribute("data-nxfn") === id);
        if (el) { st.active = id; try { el.focus(); } catch (x) { } }
      }
      function keyNav(e, id) {
        const k = e.key;
        if (k === "Escape") { if (st.sel) { clear(true); e.preventDefault(); } return; }
        const i = order.indexOf(id); if (i < 0) return;
        let j = null;
        if (k === "ArrowDown" || k === "ArrowRight") j = Math.min(order.length - 1, i + 1);
        else if (k === "ArrowUp" || k === "ArrowLeft") j = Math.max(0, i - 1);
        else if (k === "Home") j = 0; else if (k === "End") j = order.length - 1;
        else return;
        e.preventDefault();
        const to = order[j]; st.ring = to; st.active = to; focusId(to); nx.redraw(c);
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
        nx.publish(ev, it ? { component: "funnel", stage: it.label, lost: it.kind === "lost", values: it.x.values.slice(), value: it.x.value, n: it.x.n, mode } : { component: "funnel", stage: null });
      }
      // Put the selected stage's status values on the model to filter, or take them off.
      function filterTarget() {
        const t = nx.findModel(F("targetModel"));
        if (!t) return;
        const m = t.model, it = st.sel ? items[st.sel] : null;
        const tField = F("targetStageField") || field;
        const vals = it ? it.x.values : [];
        if (!vals.length && !st.applied.length) return;
        const touched = [];
        try {
          if (vals.length) {
            const multi = vals.length > 1;
            const cond = conditionFor(m, tField, "nxkit_funnel_" + tField + (multi ? "_in" : ""), multi);
            if (!cond) throw new Error("condition");
            m.setCondition(cond, multi ? vals.slice() : vals[0]); m.activateCondition(cond); touched.push(cond);
          }
          // Anything applied earlier and not used now is switched off.
          st.applied.forEach(cond => { if (touched.indexOf(cond) < 0) { try { m.deactivateCondition(cond); } catch (e) { } } });
          st.applied = touched; st.appliedModel = m;
        } catch (e) { st.err = P.txt(s, "textError"); return; }
        st.busy = true;
        Promise.resolve(m.updateData()).then(() => {
          st.busy = false; nx.redraw(c);
          nx.publish("nxkit.filter.changed", { field: tField, value: vals.length ? vals.slice() : null });
        }, () => { st.busy = false; st.err = P.txt(s, "textError"); nx.redraw(c); });
      }
      function doExport() {
        const r1 = x => x == null ? "" : Math.round(x * 1000) / 10, r6 = x => Math.round(x * 1e6) / 1e6;
        const rows = [[P.txt(s, "textStageName"), P.txt(s, "textMeasure"), P.txt(s, "textCsvPercent"), P.txt(s, "textCsvConversion")]];
        R.stages.forEach((x, i) => rows.push([defs[i].label, r6(x.value), r1(ofFirst(x.value)), i ? r1(x.conv) : ""]));
        R.lost.forEach((x, j) => rows.push([lostDefs[j].label, r6(x.value), r1(ofFirst(x.value)), ""]));
        try {
          const url = URL.createObjectURL(new Blob(["﻿" + toCsv(rows)], { type: "text/csv;charset=utf-8" }));
          const a = document.createElement("a"); a.href = url; a.style.display = "none";
          a.download = (String(F("exportName") || "funnel").replace(/[\\/:*?"<>|]+/g, "-") || "funnel") + ".csv";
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

// A condition on the filtered model, made once (inactive) and reused: one value with =, several with in.
function conditionFor(model, field, name, multi) {
  let cond = null;
  try { cond = model.getConditionByName(name); } catch (e) { }
  if (!cond) {
    model.addCondition(multi
      ? { type: "multiple", field, operator: "in", values: [], name, encloseValueInQuotes: true, inactive: true }
      : { type: "fieldvalue", field, operator: "=", value: "", name, encloseValueInQuotes: true, inactive: true });
    try { cond = model.getConditionByName(name); } catch (e) { }
    try { model.deactivateCondition(cond); } catch (e) { }
  }
  return cond;
}

skuidModule.exports = { computeFunnel, fmtNum, toCsv, csvCell };
