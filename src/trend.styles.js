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
      c0: col(p, "primary", null, "#1F4E79"),
      c1: col(p, "success", null, "#2E7D32"),
      c2: col(p, "warning", null, "#B26A00"),
      c3: col(p, "error", null, "#C62828"),
      c4: col(p, "neutral", null, "#6B7280"),
      c5: col(p, "primary", 3, "#7FA7C9")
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
      // SVG parts (CSS-in-JS classes work on SVG elements too).
      "nx-tr-svg": { display: "block", width: "100%", overflow: "visible" },
      "nx-tr-gridline": { stroke: s.grid, strokeWidth: 1 },
      "nx-tr-axis": { fill: s.muted, fontSize: "11px", fontFamily: s.fontFamily }
    };
    // Series colour classes: stroke for lines, fill for bars/points/swatches.
    for (let i = 0; i < 6; i++) {
      const c = s["c" + i];
      out["nx-tr-l" + i] = { stroke: c, strokeWidth: 2.5, fill: "none" };
      out["nx-tr-f" + i] = { fill: c };
      out["nx-tr-b" + i] = { background: c };
    }
    return out;
  }
};

skuidModule.exports = styles;
