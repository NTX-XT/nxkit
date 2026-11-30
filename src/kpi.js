// NX Kit: KPI tile (nxkit__kpi)
//
// One number from any page model, computed in the browser so it can use date
// rules that Tables model conditions can't express (Tables ignores date
// literals in conditions): overdue, due within N days, opened or closed in the
// last N days, optionally compared with the previous N days.
// It reads the model's loaded rows, so the model's own conditions (and any
// filter such as NX Kit chips) decide which rows count. It redraws whenever the
// model reloads. Models load up to their row limit (5,000 max), so for bigger
// tables point it at a filtered or aggregate model.

const styles = skuidRequire("kpi.styles.js");
const schema = skuidRequire("kpi.schema.js");
const nx = skuidRequire("nxcommon.js");
const P = nx.forSchema(schema);
// Numbered slot properties and the text property each one fills (see nxcommon withSlots).
const SLOT_RULES = [{"p":"open","m":6,"k":["Value"],"o":[["openValues","list"]]},{"p":"closed","m":6,"k":["Value"],"o":[["closedValues","list"]]}];

// Pure calculation, kept separate so it can be tested outside Apps.
// cfg: { mode, days, asOf (Date), statusField, open[], closed[], openedField, dueField, closedField, valueField }
function compute(data, cfg) {
  const today = cfg.asOf, n = cfg.days;
  const isOpen = r => !cfg.statusField ? !(cfg.closedField && r[cfg.closedField])
    : cfg.open.length ? cfg.open.includes(String(r[cfg.statusField])) : !cfg.closed.includes(String(r[cfg.statusField]));
  const isClosed = r => cfg.statusField && cfg.closed.length ? cfg.closed.includes(String(r[cfg.statusField])) : !!(cfg.closedField && r[cfg.closedField]);
  const within = (v, from, to) => { const d = nx.toDay(v); return !!d && d >= from && d <= to; };
  const val = r => cfg.valueField ? (Number(r[cfg.valueField]) || 0) : 1;

  // Window for "in the last N days": today and the N-1 days before it.
  const winFrom = nx.addDays(today, -(n - 1)), prevFrom = nx.addDays(today, -(2 * n - 1)), prevTo = nx.addDays(today, -n);
  const pick = {
    count: () => data,
    open: () => data.filter(isOpen),
    overdue: () => data.filter(r => isOpen(r) && nx.toDay(r[cfg.dueField]) && nx.toDay(r[cfg.dueField]) < today),
    dueWithin: () => data.filter(r => isOpen(r) && within(r[cfg.dueField], today, nx.addDays(today, n))),
    openedWithin: (from, to) => data.filter(r => within(r[cfg.openedField], from, to)),
    closedWithin: (from, to) => data.filter(r => (!cfg.statusField || !cfg.closed.length || isClosed(r)) && within(r[cfg.closedField], from, to))
  };
  const sum = rs => rs.reduce((a, r) => a + val(r), 0);
  const mode = pick[cfg.mode] ? cfg.mode : "count";
  const now = sum(pick[mode](winFrom, today));
  let prev = null;
  if (cfg.delta && (mode === "openedWithin" || mode === "closedWithin")) prev = sum(pick[mode](prevFrom, prevTo));
  return { value: now, prev, total: sum(data) };
}

// Which fields each rule needs (for a friendly setup message).
const NEEDS = { overdue: ["dueDateField"], dueWithin: ["dueDateField"], openedWithin: ["openedDateField"], closedWithin: ["closedDateField"] };

function fmt(s, v, total) {
  const dec = Math.max(0, Math.min(6, P.num(s, "decimals")));
  const f = P.prop(s, "format");
  try {
    if (f === "currency") return new Intl.NumberFormat(undefined, { style: "currency", currency: P.prop(s, "currency") || "USD", minimumFractionDigits: dec, maximumFractionDigits: dec }).format(v);
    if (f === "percent") return new Intl.NumberFormat(undefined, { style: "percent", minimumFractionDigits: dec, maximumFractionDigits: dec }).format(total ? v / total : 0);
    return new Intl.NumberFormat(undefined, { minimumFractionDigits: dec, maximumFractionDigits: dec }).format(v);
  } catch (e) { return String(v); }
}

["nxkit__kpi", "kpi"].forEach(CID => {
  skuid.componentType.register(CID, {
    ...styles,
    schema,

    init(c, s) {

      s = nx.withSlots(s, SLOT_RULES);
      c._sub = nx.subscribe("models.loaded", () => nx.redraw(c));
      c._sub2 = nx.subscribe("nxkit.filter.changed", () => setTimeout(() => nx.redraw(c), 50));
    },
    destroy(c) { nx.unsubscribe(c._sub); nx.unsubscribe(c._sub2); },

    // Every element carries a key (see nxcommon redraw note).
    render(c, s, cpi, h) {
      s = nx.withSlots(s, SLOT_RULES);
      const f = nx.findModel(s.model);
      if (!s.model || !f) return h("div", { key: "nx-kpi-root", class: "nx-kpi" }, [h("div", { key: "err", class: "nx-kpi-err" }, [P.txt(s, "textNoModel")])]);
      const mode = P.prop(s, "mode");
      const missing = (NEEDS[mode] || []).find(k => !P.prop(s, k));
      if (missing) return h("div", { key: "nx-kpi-root", class: "nx-kpi" }, [h("div", { key: "err", class: "nx-kpi-err" }, [P.txt(s, "textNeedField", { name: (schema.attributes[missing] || {}).label || missing })])]);

      const days = Math.max(1, P.num(s, "days") || 30);
      const r = compute(nx.rows(f), {
        mode, days, asOf: nx.asOf(P.prop(s, "asOfDate")), delta: P.bool(s, "showDelta"),
        statusField: P.prop(s, "statusField"), open: P.list(s, "openValues"), closed: P.list(s, "closedValues"),
        openedField: P.prop(s, "openedDateField"), dueField: P.prop(s, "dueDateField"), closedField: P.prop(s, "closedDateField"),
        valueField: P.prop(s, "valueField")
      });

      const loading = f.model.isLoading === true || (typeof f.model.isLoading === "function" && f.model.isLoading());
      const target = P.prop(s, "target"), dir = P.prop(s, "goodDirection");
      let tone = "";
      if (target !== "" && target != null && !isNaN(Number(target)) && dir !== "none") {
        const good = dir === "up" ? r.value >= Number(target) : r.value <= Number(target);
        tone = good ? " nx-kpi-good" : " nx-kpi-bad";
      }
      let delta = null;
      if (r.prev != null) {
        const d = r.value - r.prev;
        const key = d > 0 ? "textDeltaUp" : d < 0 ? "textDeltaDown" : "textDeltaSame";
        delta = P.txt(s, key, { value: fmt(s, Math.abs(d), r.total), n: days });
      }
      const ev = P.prop(s, "clickEvent");
      const caption = P.prop(s, "caption");
      const rootProps = { key: "nx-kpi-root", class: "nx-kpi" + (ev ? " nx-kpi-click" : "") };
      if (ev) rootProps.onclick = () => nx.publish(ev, { component: "kpi", label: P.prop(s, "label"), mode, value: r.value });
      return h("div", rootProps, [
        h("div", { key: "label", class: "nx-kpi-label" }, [P.prop(s, "label") || ""]),
        h("div", { key: "value", class: "nx-kpi-value" + tone }, [loading && !nx.rows(f).length ? P.txt(s, "textLoading") : fmt(s, r.value, r.total)]),
        caption ? h("div", { key: "caption", class: "nx-kpi-caption" }, [P.txt(s, "caption", { n: days })]) : null,
        delta ? h("div", { key: "delta", class: "nx-kpi-delta" }, [delta]) : null
      ]);
    }
  });
});

skuidModule.exports = { compute };
