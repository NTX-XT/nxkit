// NX Kit: rating, styles from the page's design system.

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
      titleSize: tok(t, "fontSize", "medium", "16px"),
      bold: tok(t, "fontWeight", "bold", 600),
      radius: tok(t, "borderRadius", "primary", "8px"),
      gap: tok(t, "spacing", "s1", "8px"),
      text: col(p, "neutral", 0, "#2B2F33"),
      muted: col(p, "neutral", 3, "#6B7280"),
      border: col(p, "neutral", 6, "#E5E7EB"),
      surface: col(p, "white", null, "#FFFFFF"),
      tint: col(p, "neutral", 7, "#F1F2F4"),
      primary: col(p, "primary", null, "#1F4E79"),
      success: col(p, "success", null, "#2E7D32"),
      warning: col(p, "warning", null, "#E0A800"),
      error: col(p, "error", null, "#C62828"),
      neutral: col(p, "neutral", 3, "#6B7280")
    };
    return { default: base };
  },

  getStyles(s) {
    return {
      "nx-rt": { fontFamily: s.fontFamily, color: s.text, display: "flex", flexDirection: "column", gap: s.gap },
      "nx-rt-title": { fontSize: s.titleSize, fontWeight: s.bold, margin: 0 },
      "nx-rt-stars": { display: "inline-flex", alignItems: "center", gap: "2px", alignSelf: "flex-start", borderRadius: "4px" },
      "nx-rt-edit": { cursor: "pointer" },
      "nx-rt-star": { display: "inline-flex", padding: "2px" },
      "nx-rt-icon": { display: "block" },
      "nx-rt-full": { fill: s.warning, stroke: s.warning, strokeWidth: 1 },
      "nx-rt-empty": { fill: "transparent", stroke: s.muted, strokeWidth: 1.2 },
      "nx-rt-label": { marginLeft: s.gap, fontSize: s.smallSize, color: s.muted },
      "nx-rt-summary": { display: "flex", alignItems: "center", gap: s.gap, flexWrap: "wrap" },
      "nx-rt-big": { fontSize: "28px", fontWeight: s.bold, lineHeight: 1 },
      "nx-rt-icons": { display: "inline-flex", gap: "2px" },
      "nx-rt-bars": { display: "flex", flexDirection: "column", gap: "4px", maxWidth: "320px" },
      "nx-rt-barrow": { display: "flex", alignItems: "center", gap: s.gap, fontSize: s.smallSize, color: s.muted },
      "nx-rt-barlbl": { width: "14px", textAlign: "right" },
      "nx-rt-track": { flex: "1 1 auto", height: "8px", background: s.tint, borderRadius: "4px", overflow: "hidden" },
      "nx-rt-fill": { display: "block", height: "100%", background: s.warning, borderRadius: "4px" },
      "nx-rt-barn": { width: "28px" },
      "nx-rt-ok": { fontSize: s.smallSize, color: s.success },
      "nx-rt-note": { fontSize: s.smallSize, color: s.muted },
      "nx-rt-err": { fontSize: s.smallSize, color: s.error }
    };
  }
};

skuidModule.exports = styles;
