// NX Kit: progress ring and gauge (nxkit__progress)
//
// One number against a target, drawn as a ring, a half-circle gauge or a bar.
// Where the number comes from:
//   field  - a value field on the first row (and optionally a target field);
//   share  - the share of rows whose status field is one of the "done" values
//            (checklist completion, actions closed, tasks done);
//   count  - how many rows the model has, against a fixed target.
// Colour by thresholds (below warn = error, below good = warning, else success),
// or one colour; "lower is better" flips it.
// Every element carries a key (see nxcommon redraw note).

const styles = skuidRequire("progress.styles.js");
const schema = skuidRequire("progress.schema.js");
const nx = skuidRequire("nxcommon.js");
const P = nx.forSchema(schema);

["nxkit__progress", "progress"].forEach(CID => {
  skuid.componentType.register(CID, {
    ...styles,
    schema,

    init(c) { c._sub = nx.subscribe("models.loaded", () => nx.redraw(c)); },
    destroy(c) { nx.unsubscribe(c._sub); },

    render(c, s, cpi, h) {
      const wrap = kids => h("div", { key: "nx-pg-root", class: "nx-pg nx-pg-" + (P.prop(s, "layout") || "ring") }, kids);
      const f = nx.findModel(s.model);
      const mode = P.prop(s, "source") || "field";
      if (!f || (mode !== "count" && !P.prop(s, mode === "share" ? "statusField" : "valueField")))
        return wrap([h("div", { key: "err", class: "nx-pg-err" }, [P.txt(s, "textNoModel")])]);
      const rows = nx.rows(f);
      let value = 0, target = P.num(s, "target") || 100, unit = P.prop(s, "unit") || "";
      if (mode === "share") {
        const sf = P.prop(s, "statusField"), done = P.list(s, "doneValues").map(x => x.toLowerCase());
        value = rows.filter(r => done.indexOf(String(r[sf] == null ? "" : r[sf]).toLowerCase()) >= 0).length;
        target = rows.length; unit = "";
      } else if (mode === "count") {
        value = rows.length;
      } else {
        const r = rows[0] || {};
        value = Number(r[P.prop(s, "valueField")]) || 0;
        const tf = P.prop(s, "targetField"); if (tf && isFinite(Number(r[tf])) && Number(r[tf]) > 0) target = Number(r[tf]);
      }
      const pct = target > 0 ? Math.max(0, value / target * 100) : 0;
      const shown = Math.min(100, pct);
      // Colour.
      let kind = P.prop(s, "colour") || "auto";
      if (kind === "auto") {
        const warn = P.num(s, "warnBelow"), good = P.num(s, "goodAt");
        const lowBetter = P.bool(s, "lowerIsBetter");
        const x = pct;
        if (!lowBetter) kind = x < warn ? "error" : x < good ? "warning" : "success";
        else kind = x > good ? "error" : x > warn ? "warning" : "success";
      }
      const fmtN = n => { try { return Number(n).toLocaleString(undefined, { maximumFractionDigits: P.num(s, "decimals") }); } catch (e) { return String(n); } };
      const centre = (P.prop(s, "display") || "percent") === "value"
        ? fmtN(value) + unit
        : (P.prop(s, "display") === "fraction" ? fmtN(value) + " / " + fmtN(target) : Math.round(pct) + "%");
      const caption = P.txt(s, mode === "share" ? "textShare" : "textCaption", { value: fmtN(value), target: fmtN(target), unit, pct: Math.round(pct) });

      const kids = [];
      const title = P.prop(s, "title");
      const layout = P.prop(s, "layout") || "ring";
      const size = Math.max(60, P.num(s, "size") || 140);
      const aria = (title ? title + ": " : "") + caption;
      if (layout === "bar") {
        if (title) kids.push(h("div", { key: "head", class: "nx-pg-barhead" }, [h("span", { key: "t", class: "nx-pg-title" }, [title]), h("span", { key: "v", class: "nx-pg-barval" }, [centre])]));
        kids.push(h("div", { key: "track", class: "nx-pg-track", role: "progressbar", "aria-valuemin": "0", "aria-valuemax": "100", "aria-valuenow": String(Math.round(shown)), "aria-label": aria }, [h("div", { key: "fill", class: "nx-pg-fill nx-pg-bg-" + kind, styles: { width: shown + "%" } }, [])]));
        if (P.bool(s, "showCaption")) kids.push(h("div", { key: "cap", class: "nx-pg-caption" }, [caption]));
        return wrap(kids);
      }
      const sw = Math.max(4, P.num(s, "thickness") || 12);
      const r = 50 - sw / 2;
      let svgKids;
      if (layout === "gauge") {
        // Half circle from left to right.
        const arc = (fr) => { const a = Math.PI * (1 - fr); return [50 + r * Math.cos(a), 50 - r * Math.sin(a)]; };
        const [ex, ey] = arc(shown / 100);
        const large = 0;
        svgKids = [
          h("path", { key: "bg", d: "M " + (50 - r) + " 50 A " + r + " " + r + " 0 0 1 " + (50 + r) + " 50", class: "nx-pg-bgarc", "stroke-width": String(sw), fill: "none", "stroke-linecap": "round" }, []),
          shown > 0 ? h("path", { key: "fg", d: "M " + (50 - r) + " 50 A " + r + " " + r + " 0 " + large + " 1 " + ex.toFixed(2) + " " + ey.toFixed(2), class: "nx-pg-arc nx-pg-st-" + kind, "stroke-width": String(sw), fill: "none", "stroke-linecap": "round" }, []) : h("g", { key: "fg" }, []),
          h("text", { key: "v", x: "50", y: "44", "text-anchor": "middle", class: "nx-pg-centre" }, [centre])
        ];
        kids.push(h("svg", { key: "svg", class: "nx-pg-svg", viewBox: "0 0 100 56", width: String(size), height: String(Math.round(size * 0.56)), role: "img", "aria-label": aria }, svgKids));
      } else {
        const circ = 2 * Math.PI * r;
        svgKids = [
          h("circle", { key: "bg", cx: "50", cy: "50", r: String(r), class: "nx-pg-bgarc", "stroke-width": String(sw), fill: "none" }, []),
          h("circle", { key: "fg", cx: "50", cy: "50", r: String(r), class: "nx-pg-arc nx-pg-st-" + kind, "stroke-width": String(sw), fill: "none", "stroke-linecap": "round", "stroke-dasharray": circ.toFixed(2), "stroke-dashoffset": (circ * (1 - shown / 100)).toFixed(2), transform: "rotate(-90 50 50)" }, []),
          h("text", { key: "v", x: "50", y: "55", "text-anchor": "middle", class: "nx-pg-centre" }, [centre])
        ];
        kids.push(h("svg", { key: "svg", class: "nx-pg-svg", viewBox: "0 0 100 100", width: String(size), height: String(size), role: "img", "aria-label": aria }, svgKids));
      }
      if (title) kids.push(h("div", { key: "t", class: "nx-pg-title" }, [title]));
      if (P.bool(s, "showCaption")) kids.push(h("div", { key: "cap", class: "nx-pg-caption" }, [caption]));
      return wrap(kids);
    }
  });
});
