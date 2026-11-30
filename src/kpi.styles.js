// NX Kit: KPI tile, styles. Everything comes from the page's design system
// (standard palette and token keys only), so the tile looks native in any theme.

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
      bodySize: tok(t, "fontSize", "body", "14px"),
      bigSize: "32px",
      bold: tok(t, "fontWeight", "bold", 600),
      radius: tok(t, "borderRadius", "primary", "8px"),
      gap: tok(t, "spacing", "s1", "8px"),
      pad: tok(t, "spacing", "s2", "16px"),
      primary: col(p, "primary", null, "#1F4E79"),
      text: col(p, "neutral", 0, "#2B2F33"),
      muted: col(p, "neutral", 3, "#6B7280"),
      border: col(p, "neutral", 6, "#E5E7EB"),
      surface: col(p, "white", null, "#FFFFFF"),
      success: col(p, "success", null, "#2E7D32"),
      error: col(p, "error", null, "#C62828"),
      accent: "transparent"
    };
    return {
      default: base,
      // Accent: a coloured bar down the left edge, in the primary colour.
      accent: Object.assign({}, base, { accent: base.primary }),
      // Flat: no card, for tiles inside an existing card or a table cell.
      flat: Object.assign({}, base, { border: "transparent", surface: "transparent" })
    };
  },

  getStyles(s) {
    return {
      "nx-kpi": {
        fontFamily: s.fontFamily, color: s.text, background: s.surface, border: `1px solid ${s.border}`,
        borderLeft: `4px solid ${s.accent === "transparent" ? s.border : s.accent}`, borderRadius: s.radius,
        padding: s.pad, boxSizing: "border-box", height: "100%", minWidth: "140px"
      },
      "nx-kpi-click": { cursor: "pointer" },
      "nx-kpi-label": { fontSize: s.smallSize, color: s.muted, fontWeight: s.bold, textTransform: "uppercase", letterSpacing: "0.04em" },
      "nx-kpi-value": { fontSize: s.bigSize, fontWeight: s.bold, lineHeight: 1.15, margin: `${s.gap} 0 2px` },
      "nx-kpi-good": { color: s.success },
      "nx-kpi-bad": { color: s.error },
      "nx-kpi-caption": { fontSize: s.smallSize, color: s.muted },
      "nx-kpi-delta": { fontSize: s.smallSize, color: s.muted, marginTop: "2px" },
      "nx-kpi-err": { fontSize: s.smallSize, color: s.error }
    };
  }
};

skuidModule.exports = styles;
