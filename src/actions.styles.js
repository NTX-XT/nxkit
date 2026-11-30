// NX Kit: action bar, styles from the page's design system.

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
      bigSize: tok(t, "fontSize", "medium", "16px"),
      bold: tok(t, "fontWeight", "bold", 600),
      radius: tok(t, "borderRadius", "primary", "8px"),
      gap: tok(t, "spacing", "s1", "8px"),
      pad: tok(t, "spacing", "s2", "16px"),
      primary: col(p, "primary", null, "#1F4E79"),
      primaryTint: col(p, "primary", 6, "#E8EEF5"),
      text: col(p, "neutral", 0, "#2B2F33"),
      muted: col(p, "neutral", 3, "#6B7280"),
      border: col(p, "neutral", 6, "#E5E7EB"),
      surface: col(p, "white", null, "#FFFFFF"),
      tint: col(p, "neutral", 7, "#F7F8F9"),
      success: col(p, "success", null, "#2E7D32"),
      error: col(p, "error", null, "#C62828")
    };
    return {
      default: base,
      pill: Object.assign({}, base, { radius: "999px" }),
      square: Object.assign({}, base, { radius: "2px" })
    };
  },

  getStyles(s) {
    const btn = { fontFamily: s.fontFamily, fontWeight: s.bold, cursor: "pointer", borderRadius: s.radius, border: "1px solid transparent", display: "inline-flex", alignItems: "center", justifyContent: "center", gap: "6px", lineHeight: "1.2", whiteSpace: "nowrap", boxSizing: "border-box" };
    return {
      "nx-ab": { fontFamily: s.fontFamily, color: s.text, display: "flex", flexDirection: "column", gap: s.gap, boxSizing: "border-box" },
      "nx-ab-framed": { background: s.tint, border: `1px solid ${s.border}`, borderRadius: s.radius, padding: `${s.gap} ${s.pad}` },
      "nx-ab-row": { display: "flex", flexWrap: "wrap", alignItems: "center", gap: s.gap },
      "nx-ab-start": { justifyContent: "flex-start" },
      "nx-ab-end": { justifyContent: "flex-end" },
      "nx-ab-center": { justifyContent: "center" },
      "nx-ab-stretch": { justifyContent: "stretch" },
      "nx-ab-grow": { flex: "1 1 0" },
      "nx-ab-title": { fontSize: s.smallSize, fontWeight: s.bold, color: s.muted, textTransform: "uppercase", letterSpacing: "0.04em", marginRight: s.gap },
      "nx-ab-btn": btn,
      "nx-ab-small": { fontSize: s.smallSize, padding: "4px 10px" },
      "nx-ab-medium": { fontSize: s.bodySize, padding: "7px 16px" },
      "nx-ab-large": { fontSize: s.bigSize, padding: "10px 22px" },
      "nx-ab-primary": { background: s.primary, color: "#FFFFFF", borderColor: s.primary },
      "nx-ab-secondary": { background: s.surface, color: s.primary, borderColor: s.primary },
      "nx-ab-danger": { background: s.surface, color: s.error, borderColor: s.error },
      "nx-ab-link": { background: "transparent", color: s.primary, borderColor: "transparent", textDecoration: "underline", paddingLeft: "4px", paddingRight: "4px" },
      "nx-ab-off": { opacity: 0.45, cursor: "not-allowed" },
      "nx-ab-confirm": { display: "flex", flexWrap: "wrap", alignItems: "center", gap: s.gap, background: s.primaryTint, borderRadius: s.radius, padding: `6px ${s.gap}`, fontSize: s.bodySize },
      "nx-ab-note": { fontSize: s.smallSize, color: s.muted },
      "nx-ab-ok": { fontSize: s.smallSize, color: s.success, fontWeight: s.bold },
      "nx-ab-err": { fontSize: s.smallSize, color: s.error },
      "nx-ab-ro": { fontSize: s.bodySize, color: s.muted, background: s.tint, border: `1px solid ${s.border}`, borderLeft: `4px solid ${s.muted}`, borderRadius: s.radius, padding: `8px ${s.pad}` }
    };
  }
};

skuidModule.exports = styles;
