// NX Kit: rating (nxkit__rating)
//
// Two modes:
//   record  - star rating on the model's first row; click a star to rate (saves
//             straight away by default), keyboard arrows work too;
//   summary - average of a rating field across all rows, with the count and a
//             bar per score.
// Read-only when the user can't edit the field, or with ?nxRO=1.
// Publishes nxkit.rating.rated { id, value }.
// Every element carries a key (see nxcommon redraw note).

const styles = skuidRequire("rating.styles.js");
const schema = skuidRequire("rating.schema.js");
const nx = skuidRequire("nxcommon.js");
const P = nx.forSchema(schema);
// Numbered slot properties and the text property each one fills (see nxcommon withSlots).
const SLOT_RULES = [{"p":"word","m":10,"k":["Text"],"o":[["labels","list"]]}];
const SHAPES = { star: "M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6L2.5 9.4l6.6-.8z", heart: "M12 21s-7.5-4.6-9.6-9.2C.9 8.3 3 4.5 6.6 4.5c2.1 0 3.6 1.2 5.4 3.2 1.8-2 3.3-3.2 5.4-3.2 3.6 0 5.7 3.8 4.2 7.3C19.5 16.4 12 21 12 21z", circle: "M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18z" };

["nxkit__rating", "rating"].forEach(CID => {
  skuid.componentType.register(CID, {
    ...styles,
    schema,

    init(c) { c._st = { hover: 0, busy: false, msg: null, ok: false }; c._sub = nx.subscribe("models.loaded", () => nx.redraw(c)); },
    destroy(c) { nx.unsubscribe(c._sub); },

    render(c, s, cpi, h) {

      s = nx.withSlots(s, SLOT_RULES);
      const st = c._st;
      const wrap = kids => h("div", { key: "nx-rt-root", class: "nx-rt" }, kids);
      const f = nx.findModel(s.model), fld = P.prop(s, "field");
      if (!f || !fld) return wrap([h("div", { key: "err", class: "nx-rt-err" }, [P.txt(s, "textNoModel")])]);
      const max = Math.max(2, Math.min(10, P.num(s, "max") || 5));
      const shape = SHAPES[P.prop(s, "shape")] || SHAPES.star;
      const size = Math.max(12, P.num(s, "size") || 24);
      const icon = (filled, k, frac) => h("svg", { key: k, class: "nx-rt-icon", width: String(size), height: String(size), viewBox: "0 0 24 24", "aria-hidden": "true" },
        frac != null && frac > 0 && frac < 1
          ? [h("defs", { key: "d" }, [h("clipPath", { key: "c", id: "nxrtc" + k + (c.id || "") }, [h("rect", { key: "r", x: "0", y: "0", width: String(24 * frac), height: "24" }, [])])]),
             h("path", { key: "b", d: shape, class: "nx-rt-empty" }, []),
             h("path", { key: "f", d: shape, class: "nx-rt-full", "clip-path": "url(#nxrtc" + k + (c.id || "") + ")" }, [])]
          : [h("path", { key: "p", d: shape, class: filled ? "nx-rt-full" : "nx-rt-empty" }, [])]);
      const kids = [];
      const title = P.prop(s, "title");
      if (title) kids.push(h("p", { key: "t", class: "nx-rt-title" }, [title]));
      const rows = nx.rows(f);

      if ((P.prop(s, "mode") || "record") === "summary") {
        const vals = rows.map(r => Number(r[fld])).filter(v => isFinite(v) && v > 0);
        if (!vals.length) return wrap(kids.concat([h("div", { key: "e", class: "nx-rt-note" }, [P.txt(s, "textNoRatings")])]));
        const avg = vals.reduce((a, b) => a + b, 0) / vals.length;
        kids.push(h("div", { key: "avg", class: "nx-rt-summary" }, [
          h("span", { key: "n", class: "nx-rt-big" }, [avg.toFixed(1)]),
          h("span", { key: "i", class: "nx-rt-icons", role: "img", "aria-label": P.txt(s, "textAverage", { avg: avg.toFixed(1), max, n: vals.length }) }, Array.from({ length: max }, (x, i) => icon(avg >= i + 1, "a" + i, Math.max(0, Math.min(1, avg - i))))),
          h("span", { key: "c", class: "nx-rt-note" }, [P.txt(s, "textCount", { n: vals.length })])
        ]));
        if (P.bool(s, "showBars")) {
          const counts = Array.from({ length: max }, (x, i) => vals.filter(v => Math.round(v) === max - i).length);
          const top = Math.max(1, ...counts);
          kids.push(h("div", { key: "bars", class: "nx-rt-bars" }, counts.map((n, i) => h("div", { key: "b" + i, class: "nx-rt-barrow" }, [
            h("span", { key: "l", class: "nx-rt-barlbl" }, [String(max - i)]),
            h("span", { key: "t", class: "nx-rt-track" }, [h("span", { key: "f", class: "nx-rt-fill", styles: { width: Math.round(n / top * 100) + "%" } }, [])]),
            h("span", { key: "n", class: "nx-rt-barn" }, [String(n)])
          ]))));
        }
        return wrap(kids);
      }

      const row = rows[0];
      if (!row) return wrap(kids.concat([h("div", { key: "e", class: "nx-rt-note" }, [P.txt(s, "textNoRecord")])]));
      const value = Math.max(0, Math.min(max, Math.round(Number(row[fld]) || 0)));
      const flag = String(P.prop(s, "roParam") || "").replace(/[^A-Za-z0-9_]/g, "");
      let ro = !P.bool(s, "allowEdit") || !!(flag && new RegExp("[?&]" + flag + "=1(&|$)").test(location.search));
      if (!ro) { try { const fd = f.model.getField(fld); if (fd && fd.editable === false) ro = true; } catch (e) { } }

      const rate = v => {
        if (ro || st.busy) return;
        if (v === value && P.bool(s, "allowClear")) v = 0;
        const upd = {}; upd[fld] = v;
        try { f.model.updateRow(row, upd); } catch (e) { st.ok = false; st.msg = P.txt(s, "textError", { error: e.message }); nx.redraw(c); return; }
        nx.publish("nxkit.rating.rated", { id: row._id || row.Id || row.id, value: v });
        if (!P.bool(s, "saveOnRate")) { nx.redraw(c); return; }
        st.busy = true; st.msg = null; nx.redraw(c);
        Promise.resolve(f.model.save()).then(r => { if (r && r.totalsuccess === false) throw new Error("save failed"); st.busy = false; st.ok = true; st.msg = P.txt(s, "textSaved"); nx.redraw(c); setTimeout(() => { if (st.msg === P.txt(s, "textSaved")) { st.msg = null; nx.redraw(c); } }, 2500); })
          .catch(e => { st.busy = false; st.ok = false; st.msg = P.txt(s, "textError", { error: nx.toError(e).message }); nx.redraw(c); });
      };
      const shown = st.hover || value;
      const labels = P.list(s, "labels");
      kids.push(h("div", {
        key: "stars", class: "nx-rt-stars" + (ro ? "" : " nx-rt-edit"), role: ro ? "img" : "slider",
        tabindex: ro ? "-1" : "0", "aria-valuemin": "0", "aria-valuemax": String(max), "aria-valuenow": String(value),
        "aria-label": P.txt(s, "textAria", { value, max }),
        onkeydown: e => { if (ro) return; if (e.key === "ArrowRight" || e.key === "ArrowUp") { e.preventDefault(); rate(Math.min(max, value + 1)); } else if (e.key === "ArrowLeft" || e.key === "ArrowDown") { e.preventDefault(); rate(Math.max(0, value - 1)); } },
        onmouseleave: () => { if (ro || !st.hover) return; st.hover = 0; nx.redraw(c); }
      }, Array.from({ length: max }, (x, i) => h("span", {
        key: "s" + i, class: "nx-rt-star", title: labels[i] || String(i + 1),
        onmouseenter: () => { if (ro || st.hover === i + 1) return; st.hover = i + 1; nx.redraw(c); }, onclick: () => rate(i + 1)
      }, [icon(i < shown, "i" + i)])).concat(labels.length && shown ? [h("span", { key: "lbl", class: "nx-rt-label" }, [labels[shown - 1] || ""])] : [])));
      if (st.msg) kids.push(h("div", { key: "m", class: st.ok ? "nx-rt-ok" : "nx-rt-err" }, [st.msg]));
      return wrap(kids);
    }
  });
});
