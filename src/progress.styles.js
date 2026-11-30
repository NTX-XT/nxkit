// NX Kit: progress, styles from the page's design system.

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
    const st = k => ({ stroke: s[k] }), bg = k => ({ background: s[k] });
    return {
      "nx-pg": { fontFamily: s.fontFamily, color: s.text, display: "inline-flex", flexDirection: "column", alignItems: "center", gap: "4px", textAlign: "center" },
      "nx-pg-bar": { display: "flex", alignItems: "stretch", textAlign: "left", width: "100%" },
      "nx-pg-svg": { display: "block", overflow: "visible" },
      "nx-pg-bgarc": { stroke: s.tint },
      "nx-pg-arc": { transition: "stroke-dashoffset 0.6s ease" },
      "nx-pg-st-primary": st("primary"), "nx-pg-st-success": st("success"), "nx-pg-st-warning": st("warning"), "nx-pg-st-error": st("error"), "nx-pg-st-neutral": st("neutral"),
      "nx-pg-centre": { fontSize: "18px", fontWeight: s.bold, fill: s.text, fontFamily: s.fontFamily },
      "nx-pg-title": { fontSize: s.bodySize, fontWeight: s.bold },
      "nx-pg-caption": { fontSize: s.smallSize, color: s.muted },
      "nx-pg-barhead": { display: "flex", justifyContent: "space-between", gap: s.gap },
      "nx-pg-barval": { fontSize: s.bodySize, fontWeight: s.bold },
      "nx-pg-track": { height: "10px", background: s.tint, borderRadius: "5px", overflow: "hidden" },
      "nx-pg-fill": { height: "100%", borderRadius: "5px", transition: "width 0.6s ease" },
      "nx-pg-bg-primary": bg("primary"), "nx-pg-bg-success": bg("success"), "nx-pg-bg-warning": bg("warning"), "nx-pg-bg-error": bg("error"), "nx-pg-bg-neutral": bg("neutral"),
      "nx-pg-err": { fontSize: s.smallSize, color: s.error }
    };
  }
};

skuidModule.exports = styles;
