// NX Kit: trend chart, styles. Series colours come from the design system's
// standard palette (primary, then success, warning, error, neutral), so the
// chart matches whatever theme the page uses.

// Palette colour by step. Design systems store a colour as a string, an array,
// or { color, _tints: [lighter...], _shades: [darker...] } (Aurora, Ink).
// step: null/0 = the base colour, +n = n-th tint (lighter), -n = n-th shade
// (darker, counted from the base). Steps past the theme's range are clamped.
function col(p, name, step, fallback) {
  try {
    let v = p && p[name];
    if (v && v.value != null) v = v.value;
    if (v == null) return fallback;
    const pick = x => x == null ? null : (typeof x === "string" ? x : (x.color || null));
    if (typeof v === "string") return v;
    // At runtime getPalette() gives [base, tint1, tint2, ...]: no shades.
    if (Array.isArray(v)) { if (!step || step < 0) return pick(v[0]) || fallback; return pick(v[Math.min(v.length - 1, step)]) || pick(v[0]) || fallback; }
    const base = v.color || fallback;
    if (!step) return base;
    const list = step > 0 ? (v._tints || []) : (v._shades || []);
    if (!list.length) return base;
    const i = step > 0 ? Math.min(list.length, step) - 1 : Math.max(0, list.length + Math.max(step, -list.length));
    return pick(list[i]) || base;
  } catch (e) { return fallback; }
}
// Text colour that reads on a filled mark: white or near-black by contrast.
function rgb(c) {
  let m; c = String(c || "").trim();
  if ((m = /^#([0-9a-f]{3})$/i.exec(c))) return [parseInt(m[1][0] + m[1][0], 16), parseInt(m[1][1] + m[1][1], 16), parseInt(m[1][2] + m[1][2], 16)];
  if ((m = /^#([0-9a-f]{6})/i.exec(c))) return [parseInt(m[1].slice(0, 2), 16), parseInt(m[1].slice(2, 4), 16), parseInt(m[1].slice(4, 6), 16)];
  if ((m = /^rgba?\(\s*(\d+)[ ,]+(\d+)[ ,]+(\d+)/i.exec(c))) return [+m[1], +m[2], +m[3]];
  return null;
}
function readable(bg) {
  const a = rgb(bg); if (!a) return "#FFFFFF";
  const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
  const L = 0.2126 * f(a[0]) + 0.7152 * f(a[1]) + 0.0722 * f(a[2]);
  return 1.05 / (L + 0.05) >= (L + 0.05) / 0.06 ? "#FFFFFF" : "#1A1A1A";
}
function tok(t, group, key, fallback) {
  try { const v = t[group][key]; return v == null ? fallback : (v.value != null ? v.value : v); } catch (e) { return fallback; }
}

let styles = {
  getStyleSettingsVariants(themeSettings) {
    const t = themeSettings.getTokens ? themeSettings.getTokens() : {};
    const p = themeSettings.getPalette ? themeSettings.getPalette() : {};
    const base = {
      fontFamily: tok(t, "fontFamily", "primary", "inherit"),
      smallSize: tok(t, "fontSize", "small", "12px"),
      titleSize: tok(t, "fontSize", "medium", "16px"),
      bold: tok(t, "fontWeight", "bold", 600),
      radius: tok(t, "borderRadius", "primary", "8px"),
      gap: tok(t, "spacing", "s1", "8px"),
      pad: tok(t, "spacing", "s2", "16px"),
      text: col(p, "neutral", 0, "#2B2F33"),
      muted: col(p, "neutral", 3, "#6B7280"),
      grid: col(p, "neutral", 6, "#EEF0F2"),
      border: col(p, "neutral", 6, "#E5E7EB"),
      surface: col(p, "white", null, "#FFFFFF"),
      surfaceSolid: col(p, "white", null, "#FFFFFF"),
      link: col(p, "primary", null, "#1F4E79"),
      c0: col(p, "primary", null, "#1F4E79"),
      c1: col(p, "success", null, "#2E7D32"),
      c2: col(p, "warning", null, "#B26A00"),
      c3: col(p, "error", null, "#C62828"),
      c4: col(p, "neutral", null, "#6B7280"),
      c5: col(p, "primary", 3, "#7FA7C9"),
      // More series colours (up to ten series), then the colour roles for fixed choices.
      c6: col(p, "orange", null, "#E8710A"),
      c7: col(p, "success", 3, "#81C784"),
      c8: col(p, "error", 3, "#E57373"),
      c9: col(p, "neutral", 5, "#B5BAC2"),
      rprimary: col(p, "primary", null, "#1F4E79"),
      rsuccess: col(p, "success", null, "#2E7D32"),
      rwarning: col(p, "warning", null, "#B26A00"),
      rerror: col(p, "error", null, "#C62828"),
      rorange: col(p, "orange", null, col(p, "warning", null, "#E8710A")),
      rneutral: col(p, "neutral", 3, "#6B7280"),
      rother: col(p, "neutral", 5, "#B5BAC2"),
      error: col(p, "error", null, "#C62828")
    };
    return {
      default: base,
      flat: Object.assign({}, base, { border: "transparent", surface: "transparent" })
    };
  },

  getStyles(s) {
    const out = {
      "nx-tr": { fontFamily: s.fontFamily, color: s.text, background: s.surface, border: `1px solid ${s.border}`, borderRadius: s.radius, padding: s.pad, boxSizing: "border-box" },
      "nx-tr-title": { fontSize: s.titleSize, fontWeight: s.bold, margin: `0 0 ${s.gap}` },
      "nx-tr-legend": { display: "flex", flexWrap: "wrap", gap: s.pad, fontSize: s.smallSize, color: s.muted, marginTop: s.gap },
      "nx-tr-key": { display: "inline-flex", alignItems: "center", gap: "6px" },
      "nx-tr-swatch": { width: "10px", height: "10px", borderRadius: "2px", display: "inline-block" },
      "nx-tr-last": { color: s.text, fontWeight: s.bold },
      "nx-tr-msg": { fontSize: s.smallSize, color: s.muted, padding: s.pad, textAlign: "center" },
      "nx-tr-err": { fontSize: s.smallSize, color: s.error },
      // Legend items as buttons (show and hide a series).
      "nx-tr-keybtn": { font: "inherit", color: "inherit", background: "transparent", border: "0", padding: "2px 4px", margin: "-2px -4px", borderRadius: "4px", cursor: "pointer" },
      "nx-tr-keyoff": { opacity: 0.45, textDecoration: "line-through" },
      "nx-tr-lineswatch": { width: "14px", height: "3px", borderRadius: "2px", display: "inline-block" },
      // Labels and decorators drawn on the chart. The halo keeps text readable over marks.
      "nx-tr-vlabel": { fill: s.text, fontSize: "11px", fontFamily: s.fontFamily, fontWeight: s.bold, stroke: s.surfaceSolid, strokeWidth: 3, strokeLinejoin: "round", paintOrder: "stroke" },
      "nx-tr-reflabel": { fill: s.text, fontSize: "11px", fontFamily: s.fontFamily, stroke: s.surfaceSolid, strokeWidth: 3, strokeLinejoin: "round", paintOrder: "stroke" },
      "nx-tr-avg": { stroke: s.muted, strokeWidth: 1.5, strokeDasharray: "2 3", fill: "none" },
      "nx-tr-level": { stroke: s.muted, strokeWidth: 1, strokeDasharray: "3 3", fill: "none" },
      "nx-tr-arrow": { stroke: s.text, strokeWidth: 1.5, fill: "none" },
      "nx-tr-arrowhead": { fill: s.text },
      "nx-tr-pill": { fill: s.surfaceSolid, stroke: s.text, strokeWidth: 1 },
      "nx-tr-pilltext": { fill: s.text, fontSize: "11px", fontFamily: s.fontFamily, fontWeight: s.bold },
      "nx-tr-axistitle": { fill: s.muted, fontSize: "11px", fontFamily: s.fontFamily, fontWeight: s.bold },
      // Selection and focus.
      "nx-tr-hit": { cursor: "pointer" },
      "nx-tr-seg": { stroke: s.surfaceSolid, strokeWidth: 1 },
      "nx-tr-dim": { opacity: 0.3 },
      "nx-tr-ring": { fill: "none", stroke: s.text, strokeWidth: 2, pointerEvents: "none" },
      "nx-tr-bar": { display: "flex", flexWrap: "wrap", alignItems: "baseline", justifyContent: "space-between", gap: s.gap, marginTop: s.gap, paddingTop: s.gap, borderTop: `1px solid ${s.border}`, fontSize: s.smallSize, fontWeight: s.bold },
      "nx-tr-clear": { font: "inherit", fontWeight: "normal", color: s.link, background: "transparent", border: "0", padding: "2px 4px", cursor: "pointer", textDecoration: "underline" },
      "nx-tr-note": { fontSize: s.smallSize, color: s.muted, marginTop: "4px" },
      "nx-tr-list": { listStyle: "none", margin: `${s.gap} 0 0`, padding: "0", fontSize: s.smallSize },
      "nx-tr-item": { display: "flex", gap: s.gap, justifyContent: "space-between", padding: "4px 0", borderBottom: `1px solid ${s.border}` },
      "nx-tr-itemdetail": { color: s.muted },
      // SVG parts (CSS-in-JS classes work on SVG elements too).
      "nx-tr-svg": { display: "block", width: "100%", overflow: "visible" },
      "nx-tr-gridline": { stroke: s.grid, strokeWidth: 1 },
      "nx-tr-axis": { fill: s.muted, fontSize: "11px", fontFamily: s.fontFamily }
    };
    // Series colour classes: stroke for lines, fill for bars/points/swatches.
    // Keys 0 to 9 are the series colours in order; the r keys are colour roles.
    const keys = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9", "primary", "success", "warning", "error", "orange", "neutral", "other"];
    keys.forEach(k => {
      const c = /^\d$/.test(k) ? s["c" + k] : s["r" + k];
      out["nx-tr-l" + k] = { stroke: c, strokeWidth: 2.5, fill: "none" };
      out["nx-tr-f" + k] = { fill: c };
      out["nx-tr-b" + k] = { background: c };
      out["nx-tr-a" + k] = { fill: c, fillOpacity: 0.18, stroke: "none" };
      out["nx-tr-s" + k] = { fill: c, fillOpacity: 0.6, stroke: "none" };
      out["nx-tr-t" + k] = { fill: readable(c), fontSize: "10px", fontFamily: s.fontFamily, fontWeight: s.bold, pointerEvents: "none" };
      out["nx-tr-ref" + k] = { stroke: c, strokeWidth: 1.5, strokeDasharray: "6 4", fill: "none" };
    });
    return out;
  }
};

skuidModule.exports = styles;
