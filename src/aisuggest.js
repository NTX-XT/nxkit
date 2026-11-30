// NX Kit: AI suggestion card (nxkit__aisuggest)
//
// Shows an AI result stored on a record, with a confidence meter, reasoning,
// an alternative and similar records, and lets the user accept it: "Use this"
// writes the value into a field on the same row (and optionally saves).
// The person stays in charge: nothing is written until they click.
// Publishes nxkit.ai.applied { field, value } after a value is used.

const styles = skuidRequire("aisuggest.styles.js");
const schema = skuidRequire("aisuggest.schema.js");
const nx = skuidRequire("nxcommon.js");
const P = nx.forSchema(schema);

// Confidence as 0..1 whether the field stores 0.82 or 82.
function conf01(v) { const n = Number(v); if (isNaN(n)) return null; return n > 1 ? Math.min(1, n / 100) : Math.max(0, n); }

["nxkit__aisuggest", "aisuggest"].forEach(CID => {
  skuid.componentType.register(CID, {
    ...styles,
    schema,

    init(c) {
      c._st = { msg: null, ok: false, busy: false };
      c._sub = nx.subscribe("models.loaded", () => nx.redraw(c));
    },
    destroy(c) { nx.unsubscribe(c._sub); },

    // Every element carries a key (see nxcommon redraw note).
    render(c, s, cpi, h) {
      const st = c._st;
      const wrap = kids => h("div", { key: "nx-ai-root", class: "nx-ai" }, kids);
      const f = nx.findModel(s.model);
      if (!s.model || !f) return wrap([h("div", { key: "err", class: "nx-ai-err" }, [P.txt(s, "textNoModel")])]);
      const sf = P.prop(s, "suggestionField");
      if (!sf) return wrap([h("div", { key: "err", class: "nx-ai-err" }, [P.txt(s, "textNoField")])]);

      const row = nx.rows(f)[0];
      const value = row ? row[sf] : null;
      const title = h("p", { key: "title", class: "nx-ai-title" }, [P.prop(s, "title") || ""]);
      if (value == null || value === "") {
        if (P.bool(s, "hideWhenEmpty")) return h("div", { key: "nx-ai-root" }, []);
        return wrap([title, h("div", { key: "empty", class: "nx-ai-note" }, [P.txt(s, "textEmpty")])]);
      }

      const kids = [title, h("div", { key: "value", class: "nx-ai-value" }, [String(value)])];

      // Confidence meter, coloured by the thresholds.
      const cf = P.prop(s, "confidenceField");
      const c01 = cf ? conf01(row[cf]) : null;
      if (c01 != null) {
        const hi = P.num(s, "highThreshold") || 0.75, lo = P.num(s, "lowThreshold") || 0.4;
        const band = c01 >= hi ? "hi" : c01 < lo ? "lo" : "mid";
        const note = band === "hi" ? "textHigh" : band === "lo" ? "textLow" : "textMedium";
        kids.push(h("div", { key: "meter", class: "nx-ai-meter", role: "meter", "aria-valuemin": "0", "aria-valuemax": "100", "aria-valuenow": String(Math.round(c01 * 100)) }, [
          h("div", { key: "fill", class: "nx-ai-fill-" + band, styles: { width: Math.round(c01 * 100) + "%" } }, [])
        ]));
        kids.push(h("div", { key: "conf", class: "nx-ai-conf" }, [
          h("span", { key: "pct" }, [P.txt(s, "textConfidence", { pct: Math.round(c01 * 100) })]),
          h("span", { key: "band" }, [P.txt(s, note)])
        ]));
      }

      const rf = P.prop(s, "rationaleField");
      if (rf && P.bool(s, "showRationale") && row[rf]) kids.push(h("div", { key: "why", class: "nx-ai-sec" }, [
        h("div", { key: "h", class: "nx-ai-h" }, [P.txt(s, "textRationale")]),
        h("div", { key: "t", class: "nx-ai-text" }, [String(row[rf])])
      ]));

      const af = P.prop(s, "alternativeField");
      const alt = af ? row[af] : null;
      if (alt && P.bool(s, "showAlternative")) kids.push(h("div", { key: "alt", class: "nx-ai-sec" }, [
        h("div", { key: "h", class: "nx-ai-h" }, [P.txt(s, "textAlternative")]),
        h("div", { key: "t", class: "nx-ai-text" }, [String(alt)])
      ]));

      const simf = P.prop(s, "similarField");
      const sims = simf && row[simf] ? String(row[simf]).split(",").map(x => x.trim()).filter(Boolean) : [];
      if (sims.length && P.bool(s, "showSimilar")) {
        const link = P.prop(s, "similarLink");
        kids.push(h("div", { key: "sim", class: "nx-ai-sec" }, [
          h("div", { key: "h", class: "nx-ai-h" }, [P.txt(s, "textSimilar")]),
          h("div", { key: "c", class: "nx-ai-chips" }, sims.map(id => link
            ? h("a", { key: id, class: "nx-ai-chip", href: link.split("{value}").join(encodeURIComponent(id)) }, [id])
            : h("span", { key: id, class: "nx-ai-chip" }, [id])))
        ]));
      }

      // Use buttons write to the target field on this row.
      const tf = P.prop(s, "targetField");
      if (tf && P.bool(s, "allowUse")) {
        const current = row[tf];
        const use = v => {
          if (st.busy) return;
          st.busy = true; st.msg = null; nx.redraw(c);
          try {
            const upd = {}; upd[tf] = v; f.model.updateRow(row, upd);
            const done = saved => { st.busy = false; st.ok = true; st.msg = P.txt(s, saved ? "textSaved" : "textApplied"); nx.publish("nxkit.ai.applied", { field: tf, value: v }); nx.redraw(c); };
            if (P.bool(s, "saveOnUse")) Promise.resolve(f.model.save()).then(() => done(true)).catch(() => { st.busy = false; st.ok = false; st.msg = P.txt(s, "textError"); nx.redraw(c); });
            else done(false);
          } catch (e) { st.busy = false; st.ok = false; st.msg = P.txt(s, "textError"); nx.redraw(c); }
        };
        const acts = [];
        if (String(current) === String(value)) acts.push(h("span", { key: "inuse", class: "nx-ai-ok" }, [P.txt(s, "textInUse", { value })]));
        else acts.push(h("button", { key: "use", type: "button", class: "nx-ai-btn", disabled: st.busy, onclick: () => use(value) }, [P.txt(s, "textUse")]));
        if (alt && String(current) === String(alt)) acts.push(h("span", { key: "inusealt", class: "nx-ai-ok" }, [P.txt(s, "textInUse", { value: alt })]));
        else if (alt) acts.push(h("button", { key: "usealt", type: "button", class: "nx-ai-btn2", disabled: st.busy, onclick: () => use(alt) }, [P.txt(s, "textUseAlt", { value: alt })]));
        if (st.msg) acts.push(h("span", { key: "msg", class: st.ok ? "nx-ai-note" : "nx-ai-err" }, [st.msg]));
        kids.push(h("div", { key: "acts", class: "nx-ai-actions" }, acts));
      }
      return wrap(kids);
    }
  });
});
