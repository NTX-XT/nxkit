// NX Kit: share access, styles from the page's design system.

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
      tint: col(p, "neutral", 7, "#F7F8F9"),
      ink: col(p, "primary", null, "#1F4E79"),
      primary: col(p, "primary", null, "#1F4E79"),
      success: col(p, "success", null, "#2E7D32"),
      error: col(p, "error", null, "#C62828"),
      warning: col(p, "warning", null, "#B26A00"),
      neutral: col(p, "neutral", 4, "#9198A3")
    };
    return { default: base };
  },

  getStyles(s) {
    return {
      "nx-sh": { fontFamily: s.fontFamily, color: s.text, boxSizing: "border-box", display: "flex", flexDirection: "column", gap: s.gap, maxWidth: "560px" },
      "nx-sh-title": { fontSize: s.titleSize, fontWeight: s.bold, margin: 0 },
      "nx-sh-intro": { fontSize: s.bodySize, margin: 0, lineHeight: 1.45, color: s.muted },
      "nx-sh-form": { display: "flex", flexDirection: "column", gap: s.gap, background: s.surface, border: `1px solid ${s.border}`, borderRadius: s.radius, padding: "16px" },
      "nx-sh-row": { display: "grid", gap: s.gap, gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))" },
      "nx-sh-field": { display: "flex", flexDirection: "column", gap: "4px", minWidth: 0 },
      "nx-sh-label": { fontSize: s.smallSize, color: s.muted },
      "nx-sh-input": { fontFamily: s.fontFamily, fontSize: s.bodySize, color: s.text, padding: "8px 10px", border: `1px solid ${s.border}`, borderRadius: s.radius, background: s.surface, boxSizing: "border-box", width: "100%" },
      "nx-sh-area": { resize: "vertical", minHeight: "56px" },
      "nx-sh-actions": { display: "flex", gap: s.gap, flexWrap: "wrap" },
      "nx-sh-btn": { fontFamily: s.fontFamily, fontSize: s.bodySize, fontWeight: s.bold, padding: "8px 16px", borderRadius: s.radius, border: `1px solid ${s.border}`, background: s.surface, color: s.text, cursor: "pointer" },
      "nx-sh-primary": { background: s.primary, borderColor: s.primary, color: "#FFFFFF" },
      "nx-sh-small": { padding: "4px 10px", fontSize: s.smallSize },
      "nx-sh-off": { opacity: "0.45", cursor: "not-allowed" },
      "nx-sh-ok": { fontSize: s.bodySize, color: s.success },
      "nx-sh-err": { fontSize: s.bodySize, color: s.error },
      "nx-sh-note": { fontSize: s.smallSize, color: s.muted },
      "nx-sh-linkrow": { display: "flex", alignItems: "center", gap: s.gap, background: s.tint, borderRadius: s.radius, padding: "6px 10px", minWidth: 0 },
      "nx-sh-url": { flex: "1 1 auto", minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", fontSize: s.smallSize, color: s.text },
      "nx-sh-list": { display: "flex", flexDirection: "column", gap: "2px" },
      "nx-sh-listtitle": { fontSize: s.smallSize, fontWeight: s.bold, color: s.muted, margin: "4px 0", textTransform: "uppercase", letterSpacing: "0.04em" },
      "nx-sh-item": { display: "flex", alignItems: "center", justifyContent: "space-between", gap: s.gap, padding: "8px 0", borderTop: `1px solid ${s.border}` },
      "nx-sh-itemtext": { display: "flex", flexDirection: "column", minWidth: 0 },
      "nx-sh-who": { fontSize: s.bodySize, fontWeight: s.bold, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" },
      "nx-sh-sub": { fontSize: s.smallSize, color: s.muted, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" },
      "nx-sh-chip": { flex: "0 0 auto", fontSize: s.smallSize, fontWeight: s.bold, padding: "2px 10px", borderRadius: "999px", border: "1px solid currentColor", whiteSpace: "nowrap" },
      "nx-sh-c-primary": { color: s.primary },
      "nx-sh-c-success": { color: s.success },
      "nx-sh-c-warning": { color: s.text, borderColor: s.warning, background: s.warning },
      "nx-sh-c-error": { color: s.error },
      "nx-sh-c-neutral": { color: s.muted }
    };
  }
};

skuidModule.exports = styles;
