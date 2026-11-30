// NX Kit: trend chart (nxkit__trend)
//
// Groups any page model's rows into weeks, months or quarters in the browser
// and draws a line or bar chart as plain SVG (no chart library), coloured from
// the page's design system. Typical use: opened vs closed per month.
// Works from row models or from per-day aggregate models (set "Sum this number
// field" to the aggregate's count), which keeps big tables under the model row
// limit. Redraws whenever the model reloads, so filters change the chart.

const styles = skuidRequire("trend.styles.js");
const schema = skuidRequire("trend.schema.js");
const nx = skuidRequire("nxcommon.js");
const P = nx.forSchema(schema);

// ---------- bucketing (pure, testable) ----------
function bucketStart(d, bucket, weekStart) {
  if (bucket === "week") { const x = new Date(d); const back = (x.getDay() - weekStart + 7) % 7; x.setDate(x.getDate() - back); return x; }
  if (bucket === "quarter") return new Date(d.getFullYear(), Math.floor(d.getMonth() / 3) * 3, 1);
  return new Date(d.getFullYear(), d.getMonth(), 1);
}
function stepBack(d, bucket, k) {
  if (bucket === "week") return nx.addDays(d, -7 * k);
  if (bucket === "quarter") return new Date(d.getFullYear(), d.getMonth() - 3 * k, 1);
  return new Date(d.getFullYear(), d.getMonth() - k, 1);
}
// Returns { starts: Date[], series: [{name, values:number[]}] }
function compute(data, cfg) {
  const last = bucketStart(cfg.asOf, cfg.bucket, cfg.weekStart);
  const starts = []; for (let k = cfg.periods - 1; k >= 0; k--) starts.push(stepBack(last, cfg.bucket, k));
  const keyOf = d => d.getTime();
  const index = new Map(starts.map((d, i) => [keyOf(d), i]));
  const val = r => cfg.valueField ? (Number(r[cfg.valueField]) || 0) : 1;
  const place = (arr, r, field) => {
    const d = nx.toDay(r[field]); if (!d) return;
    const i = index.get(keyOf(bucketStart(d, cfg.bucket, cfg.weekStart)));
    if (i != null) arr[i] += val(r);
  };
  const zeros = () => starts.map(() => 0);
  let series = [];
  if (cfg.splitField && !cfg.date2) {
    const by = new Map();
    data.forEach(r => { const k = r[cfg.splitField] == null || r[cfg.splitField] === "" ? cfg.blank : String(r[cfg.splitField]); if (!by.has(k)) by.set(k, zeros()); place(by.get(k), r, cfg.date1); });
    let all = [...by.entries()].map(([name, values]) => ({ name, values, total: values.reduce((a, b) => a + b, 0) })).sort((a, b) => b.total - a.total);
    if (all.length > cfg.maxSplits) {
      const keep = all.slice(0, cfg.maxSplits - 1), rest = all.slice(cfg.maxSplits - 1);
      keep.push({ name: cfg.other, values: starts.map((_, i) => rest.reduce((a, s) => a + s.values[i], 0)) });
      all = keep;
    }
    series = all.map(x => ({ name: x.name, values: x.values }));
  } else {
    const a = zeros(); data.forEach(r => place(a, r, cfg.date1)); series.push({ name: cfg.label1, values: a });
    if (cfg.date2) { const b = zeros(); data.forEach(r => place(b, r, cfg.date2)); series.push({ name: cfg.label2, values: b }); }
  }
  return { starts, series };
}

function label(s, d, bucket) {
  let mon = ""; try { mon = new Intl.DateTimeFormat(undefined, { month: "short" }).format(d); } catch (e) { mon = String(d.getMonth() + 1); }
  const key = bucket === "week" ? "textWeek" : bucket === "quarter" ? "textQuarter" : "textMonth";
  return P.txt(s, key, { q: Math.floor(d.getMonth() / 3) + 1, yyyy: d.getFullYear(), yy: String(d.getFullYear()).slice(-2), mon, d: d.getDate() });
}
function niceMax(v) {
  if (v <= 0) return 1;
  const p = Math.pow(10, Math.floor(Math.log10(v))), n = v / p;
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * p;
}
function fmt(v) { try { return new Intl.NumberFormat(undefined, { maximumFractionDigits: 1 }).format(v); } catch (e) { return String(v); } }

["nxkit__trend", "trend"].forEach(CID => {
  skuid.componentType.register(CID, {
    ...styles,
    schema,

    init(c) {
      c._sub = nx.subscribe("models.loaded", () => nx.redraw(c));
      c._sub2 = nx.subscribe("nxkit.filter.changed", () => setTimeout(() => nx.redraw(c), 50));
    },
    destroy(c) { nx.unsubscribe(c._sub); nx.unsubscribe(c._sub2); },

    // Every element carries a key (see nxcommon redraw note).
    render(c, s, cpi, h) {
      const wrap = kids => h("div", { key: "nx-tr-root", class: "nx-tr" }, kids);
      const f = nx.findModel(s.model);
      if (!s.model || !f) return wrap([h("div", { key: "err", class: "nx-tr-err" }, [P.txt(s, "textNoModel")])]);
      if (!P.prop(s, "dateField")) return wrap([h("div", { key: "err", class: "nx-tr-err" }, [P.txt(s, "textNoDate")])]);

      const bucket = P.prop(s, "bucket");
      const r = compute(nx.rows(f), {
        bucket, periods: Math.max(2, Math.min(60, P.num(s, "periods") || 12)), asOf: nx.asOf(P.prop(s, "asOfDate")),
        weekStart: Number(P.prop(s, "weekStartsOn")) || 0, valueField: P.prop(s, "valueField"),
        date1: P.prop(s, "dateField"), date2: P.prop(s, "series2DateField"), label1: P.prop(s, "series1Label"), label2: P.prop(s, "series2Label"),
        splitField: P.prop(s, "splitField"), maxSplits: Math.max(2, Math.min(6, P.num(s, "maxSplits") || 5)), other: P.prop(s, "textOther"), blank: P.prop(s, "textBlank")
      });

      const title = P.prop(s, "title");
      const head = title ? h("p", { key: "title", class: "nx-tr-title" }, [title]) : null;
      const max = Math.max(0, ...r.series.map(x => Math.max(...x.values)));
      if (!max) return wrap([head, h("div", { key: "msg", class: "nx-tr-msg" }, [P.txt(s, "textEmpty")])]);

      // Geometry in a fixed viewBox; the SVG scales to the container width.
      const W = 640, H = Math.max(120, P.num(s, "height") || 240), L = 40, R = 12, T = 10, B = 26;
      const top = niceMax(max), n = r.starts.length, cw = (W - L - R) / n;
      const x = i => L + cw * i + cw / 2, y = v => T + (H - T - B) * (1 - v / top);
      const parts = [];
      for (let g = 0; g <= 4; g++) {
        const v = top * g / 4, yy = y(v);
        parts.push(h("line", { key: "g" + g, class: "nx-tr-gridline", x1: L, x2: W - R, y1: yy, y2: yy }));
        parts.push(h("text", { key: "gl" + g, class: "nx-tr-axis", x: L - 6, y: yy + 4, "text-anchor": "end" }, [fmt(v)]));
      }
      const every = Math.ceil(n / 12);
      r.starts.forEach((d, i) => { if (i % every === 0 || i === n - 1) parts.push(h("text", { key: "xl" + i, class: "nx-tr-axis", x: x(i), y: H - 8, "text-anchor": "middle" }, [label(s, d, bucket)])); });

      const bar = P.prop(s, "chartType") === "bar", k = r.series.length, bw = Math.min(28, (cw * 0.75) / k);
      r.series.forEach((ser, si) => {
        const ci = si % 6;
        if (bar) {
          ser.values.forEach((v, i) => {
            const bx = x(i) - (bw * k) / 2 + bw * si, by = y(v);
            parts.push(h("rect", { key: "b" + si + "-" + i, class: "nx-tr-f" + ci, x: bx, y: by, width: Math.max(1, bw - 2), height: Math.max(0, y(0) - by), rx: 2 },
              [h("title", { key: "t" }, [ser.name + ", " + label(s, r.starts[i], bucket) + ": " + fmt(v)])]));
          });
        } else {
          const d = ser.values.map((v, i) => (i ? "L" : "M") + x(i).toFixed(1) + " " + y(v).toFixed(1)).join(" ");
          parts.push(h("path", { key: "p" + si, class: "nx-tr-l" + ci, d }));
          ser.values.forEach((v, i) => parts.push(h("circle", { key: "c" + si + "-" + i, class: "nx-tr-f" + ci, cx: x(i), cy: y(v), r: 3 },
            [h("title", { key: "t" }, [ser.name + ", " + label(s, r.starts[i], bucket) + ": " + fmt(v)])])));
        }
      });

      const legend = P.bool(s, "showLegend") ? h("div", { key: "legend", class: "nx-tr-legend" }, r.series.map((ser, si) =>
        h("span", { key: "k" + si, class: "nx-tr-key" }, [
          h("span", { key: "sw", class: "nx-tr-swatch nx-tr-b" + (si % 6) }, []),
          h("span", { key: "nm" }, [ser.name]),
          P.bool(s, "showValues") ? h("span", { key: "lv", class: "nx-tr-last" }, [fmt(ser.values[ser.values.length - 1])]) : null
        ]))) : null;

      return wrap([head,
        h("svg", { key: "svg", class: "nx-tr-svg", viewBox: "0 0 " + W + " " + H, role: "img", "aria-label": title || P.prop(s, "series1Label") }, parts),
        legend]);
    }
  });
});

skuidModule.exports = { compute };
