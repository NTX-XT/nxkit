// NX Kit: fill from a document, styles from the page's design system.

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
      pad: tok(t, "spacing", "s2", "16px"),
      text: col(p, "neutral", 0, "#2B2F33"),
      muted: col(p, "neutral", 3, "#6B7280"),
      border: col(p, "neutral", 6, "#E5E7EB"),
      surface: col(p, "white", null, "#FFFFFF"),
      tint: col(p, "neutral", 7, "#F7F8F9"),
      primary: col(p, "primary", null, "#1F4E79"), primaryTint: col(p, "primary", 6, "#E8EEF5"),
      success: col(p, "success", null, "#2E7D32"), successTint: col(p, "success", 6, "#E8F5E9"),
      error: col(p, "error", null, "#C62828")
    };
    return { default: base };
  },

  getStyles(s) {
    return {
      "nx-df": { fontFamily: s.fontFamily, color: s.text, boxSizing: "border-box", display: "flex", flexDirection: "column", gap: s.gap, background: s.surface, border: `1px solid ${s.border}`, borderRadius: s.radius, padding: s.pad },
      "nx-df-title": { fontSize: s.titleSize, fontWeight: s.bold, margin: 0 },
      "nx-df-intro": { fontSize: s.bodySize, color: s.muted, margin: 0, lineHeight: 1.45 },
      "nx-df-bar": { display: "flex", gap: s.gap, flexWrap: "wrap", alignItems: "center" },
      "nx-df-btn": { position: "relative", overflow: "hidden", display: "inline-flex", alignItems: "center", fontFamily: s.fontFamily, fontSize: s.bodySize, fontWeight: s.bold, padding: "8px 16px", borderRadius: s.radius, border: `1px solid ${s.border}`, background: s.surface, color: s.text, cursor: "pointer" },
      "nx-df-primary": { background: s.primary, borderColor: s.primary, color: "#FFFFFF" },
      "nx-df-small": { padding: "4px 12px", fontSize: s.smallSize },
      "nx-df-disabled": { opacity: 0.5, pointerEvents: "none" },
      "nx-df-file": { position: "absolute", inset: 0, opacity: 0, cursor: "pointer", width: "100%", height: "100%" },
      "nx-df-text": { width: "100%", boxSizing: "border-box", fontFamily: s.fontFamily, fontSize: s.bodySize, padding: "8px 10px", border: `1px solid ${s.border}`, borderRadius: s.radius, resize: "vertical" },
      "nx-df-progress": { display: "flex", alignItems: "center", gap: s.gap, fontSize: s.bodySize, color: s.muted },
      "nx-df-spin": { flex: "0 0 16px" },
      "nx-df-spintrack": { stroke: s.border },
      "nx-df-spinarc": { stroke: s.primary },
      "nx-df-ready": { display: "flex", justifyContent: "space-between", alignItems: "center", gap: s.gap, flexWrap: "wrap", background: s.primaryTint, borderRadius: s.radius, padding: "8px 12px", fontSize: s.bodySize },
      "nx-df-details": { fontSize: s.smallSize, color: s.muted },
      "nx-df-pre": { whiteSpace: "pre-wrap", maxHeight: "200px", overflow: "auto", background: s.tint, padding: "8px", borderRadius: s.radius, fontSize: "11px" },
      "nx-df-review": { display: "flex", flexDirection: "column", gap: s.gap },
      "nx-df-revhead": { display: "flex", justifyContent: "space-between", gap: s.gap, flexWrap: "wrap" },
      "nx-df-revtitle": { fontSize: s.bodySize, fontWeight: s.bold },
      "nx-df-conf": { fontSize: s.smallSize, color: s.muted },
      "nx-df-rows": { display: "flex", flexDirection: "column", border: `1px solid ${s.border}`, borderRadius: s.radius, overflow: "hidden" },
      "nx-df-row": { display: "grid", gridTemplateColumns: "minmax(90px, 1fr) minmax(120px, 2fr) minmax(90px, 1.2fr) auto", alignItems: "center", gap: s.gap, padding: "8px 10px", borderBottom: `1px solid ${s.border}`, fontSize: s.bodySize },
      "nx-df-lbl": { fontWeight: s.bold, color: s.muted, fontSize: s.smallSize },
      "nx-df-val": { fontWeight: s.bold, overflowWrap: "anywhere" },
      "nx-df-cur": { fontSize: s.smallSize, color: s.muted, overflowWrap: "anywhere" },
      "nx-df-used": { fontSize: s.smallSize, fontWeight: s.bold, color: s.success, background: s.successTint, borderRadius: "999px", padding: "2px 10px", justifySelf: "start" },
      "nx-df-ok": { fontSize: s.smallSize, color: s.success },
      "nx-df-note": { fontSize: s.smallSize, color: s.muted, padding: "8px 10px" },
      "nx-df-recdocs": { display: "flex", flexDirection: "column", gap: "6px" },
      "nx-df-rechead": { fontSize: s.smallSize, fontWeight: s.bold, color: s.muted, textTransform: "uppercase", letterSpacing: "0.04em" },
      "nx-df-reclist": { listStyle: "none", margin: 0, padding: 0, border: `1px solid ${s.border}`, borderRadius: s.radius, overflow: "hidden" },
      "nx-df-recitem": { display: "flex", alignItems: "center", gap: s.gap, padding: "6px 10px", borderBottom: `1px solid ${s.border}`, fontSize: s.bodySize },
      "nx-df-recname": { flex: "1 1 auto", overflowWrap: "anywhere", fontWeight: s.bold },
      "nx-df-recsize": { fontSize: s.smallSize, color: s.muted, flex: "0 0 auto" },
      "nx-df-err": { fontSize: s.smallSize, color: s.error }
    };
  }
};

skuidModule.exports = styles;
