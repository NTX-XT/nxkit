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

// ---------- filtering another model (as the chip filter does) ----------
function conditionFor(model, field, name) {
  let cond = null;
  try { cond = model.getConditionByName(name); } catch (e) { }
  if (!cond) {
    model.addCondition({ type: "fieldvalue", field, operator: "=", value: "", name, encloseValueInQuotes: false, inactive: true });
    try { cond = model.getConditionByName(name); } catch (e) { }
    try { model.deactivateCondition(cond); } catch (e) { }
  }
  return cond;
}

let uid = 0; // makes tooltip ids unique when a page has several heat maps
["nxkit__heatmap", "heatmap"].forEach(CID => {
  skuid.componentType.register(CID, {
    ...styles,
    schema,

    init(c) {
      // view: 0 first pair of fields, 1 second pair. sel: { l, i } or null. tip: { l, i } or null.
      // snap: the rows seen while nothing was selected, so counts survive filtering the model
      // the matrix itself reads. applied: the conditions currently on the filtered model.
      c._uid = ++uid;
      c._st = { view: 0, sel: null, tip: null, busy: false, err: null, snap: null, applied: [] };
      c._sub = nx.subscribe("models.loaded", () => nx.redraw(c));
    },
    destroy(c) { nx.unsubscribe(c._sub); },

    render(c, s, cpi, h) {
      const st = c._st;
      const wrap = kids => h("div", { key: "nx-hm-root", class: "nx-hm" }, kids);
      const msg = (key, cls) => wrap([h("div", { key: "err", class: cls || "nx-hm-err" }, [P.txt(s, key)])]);

      const f = nx.findModel(s.model);
      if (!s.model || !f) return msg("textNoModel");
      const hasSecond = !!(P.prop(s, "likelihood2Field") && P.prop(s, "impact2Field"));
      if (!hasSecond && st.view) st.view = 0;
      const fields = st.view ? { l: P.prop(s, "likelihood2Field"), i: P.prop(s, "impact2Field") } : { l: P.prop(s, "likelihoodField"), i: P.prop(s, "impactField") };
      if (!fields.l || !fields.i) return msg("textNeedField");

      const n = Math.max(2, Math.min(10, Math.round(P.num(s, "size")) || 5));
      const cfg = { n, lField: fields.l, iField: fields.i, critical: P.num(s, "criticalFrom"), high: P.num(s, "highFrom"), medium: P.num(s, "mediumFrom") };
      const target = nx.findModel(P.prop(s, "targetModel"));
      const sameModel = !!target && target.model === f.model;
      if (st.sel && (st.sel.l > n || st.sel.i > n)) st.sel = null;

      // Rows: while another model is filtered (and it is the one the matrix reads), keep the
      // unfiltered rows so the counts do not shrink to the selected cell.
      let data = nx.rows(f);
      if (!st.sel && !st.busy) st.snap = data.length ? data.slice() : null;
      else if (sameModel && st.snap) data = st.snap;

      const loading = f.model.isLoading === true || (typeof f.model.isLoading === "function" && f.model.isLoading());
      const head = [];
      const title = P.prop(s, "title");
      if (title) head.push(h("span", { key: "title", class: "nx-hm-title" }, [title]));
      if (hasSecond) {
        const views = [P.txt(s, "textView1"), P.txt(s, "textView2")];
        head.push(h("div", { key: "seg", class: "nx-hm-seg", role: "group", "aria-label": P.txt(s, "textViewGroup") }, views.map((t, k) => h("button", {
          key: "v" + k, type: "button", class: st.view === k ? "nx-hm-segon" : "nx-hm-segbtn", "aria-pressed": st.view === k ? "true" : "false",
          onclick: () => { if (st.view === k) return; clear(false); st.view = k; st.tip = null; nx.redraw(c); }
        }, [t]))));
      }
      const header = head.length ? h("div", { key: "head", class: "nx-hm-head" }, head) : null;

      if (!data.length) return wrap([header, h("div", { key: "empty", class: "nx-hm-empty" }, [P.txt(s, loading ? "textLoading" : "textEmpty")])]);

      const calc = compute(data, cfg);
      const lNames = P.list(s, "likelihoodLabels"), iNames = P.list(s, "impactLabels");
      const axisL = P.prop(s, "likelihoodTitle") || "", axisI = P.prop(s, "impactTitle") || "";
      const bandName = b => P.txt(s, "text" + b.charAt(0).toUpperCase() + b.slice(1));
      const bandColour = b => P.prop(s, b + "Colour") || { critical: "error", high: "orange", medium: "warning", low: "success" }[b];
      const noun = k => P.txt(s, k === 1 ? "textSingular" : "textPlural");
      const vars = (l, i, count, rating) => ({ likelihood: axisL, impact: axisI, l, i, count, noun: noun(count), rating: rating || "" });

      // ---- the grid: column 1 axis title, column 2 level numbers, then the cells ----
      // Named impact levels need room to wrap on word boundaries.
      const cell = Math.max(32, Math.round(P.num(s, "cellSize")) || 60, iNames.length ? 76 : 0);
      const hasNames = lNames.length > 0;
      const kids = [];
      kids.push(h("div", { key: "yt", class: "nx-hm-ytitle", "aria-hidden": "true", styles: { gridColumn: "1", gridRow: "1 / span " + n } }, [axisL]));
      for (let l = n; l >= 1; l--) {
        const row = n - l + 1;
        kids.push(h("div", { key: "ly" + l, class: "nx-hm-lvl", "aria-hidden": "true", styles: { gridColumn: "2", gridRow: String(row) } },
          [h("span", { key: "n", class: "nx-hm-lvlnum" }, [String(l)]), lNames[l - 1] ? h("span", { key: "t" }, [lNames[l - 1]]) : null]));
        for (let i = 1; i <= n; i++) {
          const list = calc.cells[l][i], count = list.length, score = l * i, band = bandOf(score, cfg);
          const sel = !!st.sel && st.sel.l === l && st.sel.i === i, tipOn = !!st.tip && st.tip.l === l && st.tip.i === i;
          const tipId = "nx-hm-tip-" + c._uid + "-" + l + "-" + i;
          const names = [lNames[l - 1], iNames[i - 1]].filter(Boolean).join(", ");
          const btn = {
            key: "b", type: "button", class: "nx-hm-cell nx-hm-c-" + bandColour(band) + (count ? "" : " nx-hm-zero") + (sel ? " nx-hm-sel" : ""),
            "aria-label": P.txt(s, "textCellLabel", vars(l, i, count, bandName(band))), "aria-pressed": sel ? "true" : "false",
            onclick: () => choose(l, i),
            onmouseenter: () => showTip(l, i), onmouseleave: () => hideTip(l, i), onfocus: () => showTip(l, i), onblur: () => hideTip(l, i)
          };
          if (tipOn) btn["aria-describedby"] = tipId;
          kids.push(h("div", { key: "w" + l + "_" + i, class: "nx-hm-wrap", styles: { gridColumn: String(2 + i), gridRow: String(row) } }, [
            h("button", btn, [count ? String(count) : ""]),
            tipOn ? h("div", { key: "tip", id: tipId, role: "tooltip", class: "nx-hm-tip" + (row <= 2 ? " nx-hm-tipbelow" : "") }, [
              h("div", { key: "t1", class: "nx-hm-tip1" }, [P.txt(s, "textTipScore", { score, rating: bandName(band) })]),
              h("div", { key: "t2" }, [P.txt(s, "textTipCount", { count, noun: noun(count) })]),
              names ? h("div", { key: "t3" }, [names]) : null
            ]) : null
          ]));
        }
      }
      for (let i = 1; i <= n; i++) {
        kids.push(h("div", { key: "ix" + i, class: "nx-hm-lvlx", "aria-hidden": "true", styles: { gridColumn: String(2 + i), gridRow: String(n + 1) } },
          [h("span", { key: "n", class: "nx-hm-lvlnum" }, [String(i)]), iNames[i - 1] ? h("span", { key: "t" }, [iNames[i - 1]]) : null]));
      }
      kids.push(h("div", { key: "xt", class: "nx-hm-xtitle", "aria-hidden": "true", styles: { gridColumn: "3 / span " + n, gridRow: String(n + 2) } }, [axisI]));
      const grid = h("div", {
        key: "grid", class: "nx-hm-grid", role: "group", "aria-label": title || P.txt(s, "textMatrix"),
        styles: { gridTemplateColumns: "auto " + (hasNames ? "minmax(56px, auto)" : "auto") + " repeat(" + n + ", " + cell + "px)", gridTemplateRows: "repeat(" + n + ", " + Math.round(cell * 0.8) + "px) auto auto" }
      }, kids);

      const out = [header, grid];

      // ---- legend and notes ----
      if (P.bool(s, "showLegend")) {
        const rng = { critical: cfg.critical + "+", high: cfg.high + "-" + (cfg.critical - 1), medium: cfg.medium + "-" + (cfg.high - 1), low: "1-" + (cfg.medium - 1) };
        out.push(h("div", { key: "legend", class: "nx-hm-legend" }, ["critical", "high", "medium", "low"].map(b => h("span", { key: "lg" + b, class: "nx-hm-lg" }, [
          h("span", { key: "sw", class: "nx-hm-sw nx-hm-c-" + bandColour(b), "aria-hidden": "true" }, []),
          h("span", { key: "t" }, [bandName(b) + " " + rng[b]])
        ]))));
      }
      if (calc.unscored) out.push(h("div", { key: "unscored", class: "nx-hm-note" }, [P.txt(s, "textUnscored", { count: calc.unscored, noun: noun(calc.unscored) })]));
      if (st.err) out.push(h("div", { key: "ferr", class: "nx-hm-err" }, [st.err]));

      // ---- the selected cell ----
      if (st.sel) {
        const list = calc.cells[st.sel.l][st.sel.i], score = st.sel.l * st.sel.i, band = bandOf(score, cfg);
        const tf = P.prop(s, "titleField"), max = Math.max(1, Math.round(P.num(s, "listMax")) || 25);
        out.push(h("div", { key: "bar", class: "nx-hm-bar" }, [
          h("span", { key: "t" }, [P.txt(s, target ? "textFiltered" : "textSelected", vars(st.sel.l, st.sel.i, list.length))]),
          h("button", { key: "clear", type: "button", class: "nx-hm-clear", onclick: () => clear(true) }, [P.txt(s, "textClear")])
        ]));
        if (!target) {
          if (!list.length) out.push(h("div", { key: "none", class: "nx-hm-more" }, [P.txt(s, "textNone")]));
          else {
            const items = list.slice(0, max).map((r, k) => {
              const t = tf ? r[tf] : null;
              return h("li", { key: "r" + k, class: "nx-hm-item" }, [
                h("span", { key: "t", class: "nx-hm-itemtitle" }, [t == null || t === "" ? P.txt(s, "textUntitled") : String(t)]),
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
      function showTip(l, i) { if (st.tip && st.tip.l === l && st.tip.i === i) return; st.tip = { l, i }; nx.redraw(c); }
      function hideTip(l, i) { if (!st.tip || st.tip.l !== l || st.tip.i !== i) return; st.tip = null; nx.redraw(c); }
      function choose(l, i) {
        if (st.busy) return;
        if (st.sel && st.sel.l === l && st.sel.i === i) return clear(true);
        st.sel = { l, i }; st.err = null;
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
        const ev = P.prop(s, "clickEvent");
        if (ev) nx.publish(ev, { component: "heatmap", likelihood: st.sel ? st.sel.l : null, impact: st.sel ? st.sel.i : null });
      }
      // Put the selected cell's likelihood and impact on the model to filter, or take them off.
      function filterTarget() {
        const t = nx.findModel(P.prop(s, "targetModel"));
        if (!t) return;
        const m = t.model, second = st.view === 1;
        const tl = P.prop(s, second ? "targetLikelihood2Field" : "targetLikelihoodField") || fields.l;
        const ti = P.prop(s, second ? "targetImpact2Field" : "targetImpactField") || fields.i;
        const touched = [];
        try {
          if (st.sel) {
            [[tl, st.sel.l], [ti, st.sel.i]].forEach(p => {
              const cond = conditionFor(m, p[0], "nxkit_heatmap_" + p[0]);
              if (!cond) throw new Error("condition");
              m.setCondition(cond, String(p[1])); m.activateCondition(cond); touched.push(cond);
            });
          }
          // Anything applied earlier and not used now is switched off.
          st.applied.forEach(cond => { if (touched.indexOf(cond) < 0) { try { m.deactivateCondition(cond); } catch (e) { } } });
          st.applied = touched;
        } catch (e) { st.err = P.txt(s, "textError"); return; }
        st.busy = true;
        Promise.resolve(m.updateData()).then(() => {
          st.busy = false; nx.redraw(c);
          nx.publish("nxkit.filter.changed", { field: tl, value: st.sel ? st.sel.l : null });
        }, () => { st.busy = false; st.err = P.txt(s, "textError"); nx.redraw(c); });
      }
    }
  });
});

skuidModule.exports = { compute, level, bandOf };
