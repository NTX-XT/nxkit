// NX Kit: chip filter bar (nxkit__chips)
//
// One chip per value of a field; clicking filters one or more page models on
// the server and re-queries them, so every component bound to those models
// (tables, NX Kit KPI tiles and trends, the stock components) updates.
// It adds its own condition to each model (name nxkit_chips_<field>), or uses
// a condition the builder already defined. After each change it publishes
// nxkit.filter.changed { field, value } for anything else that wants to react.

const styles = skuidRequire("chips.styles.js");
const schema = skuidRequire("chips.schema.js");
const nx = skuidRequire("nxcommon.js");
const P = nx.forSchema(schema);
// Numbered slot properties and the text property each one fills (see nxcommon withSlots).
const SLOT_RULES = [{"p":"chip","m":10,"k":["Value"],"o":[["values","list"]]},{"p":"also","m":4,"k":["Model","Field"],"o":[["alsoModels","list"],["alsoFields","listAll:Field,field"]]}];

// Get (or create) the filter condition on one model.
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

["nxkit__chips", "chips"].forEach(CID => {
  skuid.componentType.register(CID, {
    ...styles,
    schema,

    init(c, s) {

      s = nx.withSlots(s, SLOT_RULES);
      c._st = { value: null, busy: false, err: null, counts: null };
      c._sub = nx.subscribe("models.loaded", () => nx.redraw(c));
      // Every model to filter, each with the field name it uses.
      c._targets = () => {
        const out = [], main = nx.findModel(s.model), field = P.prop(s, "field");
        if (main) out.push({ model: main.model, field });
        const ids = P.list(s, "alsoModels"), fields = P.list(s, "alsoFields");
        ids.forEach((id, i) => { const f = nx.findModel(id); if (f && f.model !== (main && main.model)) out.push({ model: f.model, field: fields[i] || field }); });
        return out;
      };
      c._apply = value => {
        const st = c._st; if (st.busy) return;
        st.busy = true; st.err = null; st.value = value; nx.redraw(c);
        const custom = P.prop(s, "conditionName");
        const jobs = c._targets().map(t => {
          const cond = conditionFor(t.model, t.field, custom || ("nxkit_chips_" + t.field));
          if (!cond) return Promise.reject(new Error("condition"));
          if (value == null) t.model.deactivateCondition(cond);
          else { t.model.setCondition(cond, value === "" ? "" : value); t.model.activateCondition(cond); }
          return Promise.resolve(t.model.updateData());
        });
        Promise.all(jobs).then(() => {
          st.busy = false; nx.redraw(c);
          nx.publish("nxkit.filter.changed", { field: P.prop(s, "field"), value });
        }).catch(() => { st.busy = false; st.err = P.txt(s, "textError"); nx.redraw(c); });
      };
      const start = P.prop(s, "initialValue");
      if (start) setTimeout(() => c._apply(start), 0);
    },
    destroy(c) { nx.unsubscribe(c._sub); },

    // Every element carries a key (see nxcommon redraw note).
    render(c, s, cpi, h) {
      s = nx.withSlots(s, SLOT_RULES);
      const st = c._st;
      const wrap = kids => h("div", { key: "nx-ch-root", class: "nx-ch" }, kids);
      const f = nx.findModel(s.model), field = P.prop(s, "field");
      if (!s.model || !f) return wrap([h("span", { key: "err", class: "nx-ch-err" }, [P.txt(s, "textNoModel")])]);
      if (!field) return wrap([h("span", { key: "err", class: "nx-ch-err" }, [P.txt(s, "textNoField")])]);

      // Counts come from the unfiltered rows, captured while no chip is active,
      // so chips keep their full counts after one is picked.
      const data = nx.rows(f);
      if (st.value == null && !st.busy && data.length) {
        const m = new Map(); data.forEach(r => { const k = r[field] == null ? "" : String(r[field]); m.set(k, (m.get(k) || 0) + 1); });
        st.counts = m; st.total = data.length;
      }
      const counts = st.counts || new Map();
      let values = P.list(s, "values");
      if (!values.length) {
        values = [...counts.keys()];
        if (P.prop(s, "sortValues") === "alpha") values.sort((a, b) => a.localeCompare(b)); else values.sort((a, b) => counts.get(b) - counts.get(a));
      }
      values = values.slice(0, Math.max(1, P.num(s, "maxChips") || 12));

      const showCounts = P.bool(s, "showCounts");
      const chip = (key, text, v, n) => h("button", {
        key: "c-" + key, type: "button", disabled: st.busy,
        class: (st.value === v ? "nx-ch-on" : "nx-ch-chip") + (st.busy ? " nx-ch-busy" : ""),
        "aria-pressed": st.value === v ? "true" : "false",
        onclick: () => { if (st.value !== v) c._apply(v); }
      }, [h("span", { key: "t" }, [text]), showCounts && n != null ? h("span", { key: "n", class: "nx-ch-count" }, [String(n)]) : null]);

      const kids = [];
      const label = P.prop(s, "label");
      if (label) kids.push(h("span", { key: "label", class: "nx-ch-label" }, [label]));
      if (P.bool(s, "showAll")) kids.push(chip("__all", P.txt(s, "textAll"), null, st.total));
      values.forEach(v => kids.push(chip(v, v === "" ? P.txt(s, "textBlank") : v, v, counts.has(v) ? counts.get(v) : null)));
      if (st.err) kids.push(h("span", { key: "err", class: "nx-ch-err" }, [st.err]));
      return wrap(kids);
    },

    cpi: {
      // Set the filter from code: cpi.setValue("Perth"), or null to clear.
      setValue(c, v) { c._apply(v == null || v === "" ? null : String(v)); }
    }
  });
});
