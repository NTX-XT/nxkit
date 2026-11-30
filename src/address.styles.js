// NX Kit: address finder, styles from the page's design system.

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
      bold: tok(t, "fontWeight", "bold", 600),
      radius: tok(t, "borderRadius", "primary", "8px"),
      gap: tok(t, "spacing", "s1", "8px"),
      text: col(p, "neutral", 0, "#2B2F33"),
      muted: col(p, "neutral", 3, "#6B7280"),
      border: col(p, "neutral", 6, "#E5E7EB"),
      surface: col(p, "white", null, "#FFFFFF"),
      primary: col(p, "primary", null, "#1F4E79"), primaryTint: col(p, "primary", 6, "#E8EEF5"),
      success: col(p, "success", null, "#2E7D32"),
      error: col(p, "error", null, "#C62828")
    };
    return { default: base };
  },

  getStyles(s) {
    return {
      "nx-ad": { fontFamily: s.fontFamily, color: s.text, boxSizing: "border-box", display: "flex", flexDirection: "column", gap: "6px", maxWidth: "560px" },
      "nx-ad-label": { fontSize: s.smallSize, fontWeight: s.bold, color: s.muted },
      "nx-ad-box": { position: "relative" },
      "nx-ad-input": { width: "100%", boxSizing: "border-box", fontFamily: s.fontFamily, fontSize: s.bodySize, color: s.text, padding: "9px 12px", border: `1px solid ${s.border}`, borderRadius: s.radius, background: s.surface },
      "nx-ad-list": { position: "absolute", left: 0, right: 0, top: "calc(100% + 4px)", zIndex: 20, background: s.surface, border: `1px solid ${s.border}`, borderRadius: s.radius, boxShadow: "0 6px 18px rgba(0,0,0,0.12)", overflow: "hidden" },
      "nx-ad-opt": { padding: "8px 12px", fontSize: s.bodySize, cursor: "pointer", borderBottom: `1px solid ${s.border}` },
      "nx-ad-opt-on": { background: s.primaryTint },
      "nx-ad-value": { fontSize: s.bodySize },
      "nx-ad-note": { fontSize: s.smallSize, color: s.muted },
      "nx-ad-attr": { fontSize: "11px", color: s.muted },
      "nx-ad-ok": { fontSize: s.smallSize, color: s.success },
      "nx-ad-err": { fontSize: s.smallSize, color: s.error }
    };
  }
};

skuidModule.exports = styles;
