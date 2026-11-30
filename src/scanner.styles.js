// NX Kit: scanner, styles from the page's design system.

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
      primary: col(p, "primary", null, "#1F4E79"),
      success: col(p, "success", null, "#2E7D32"),
      error: col(p, "error", null, "#C62828")
    };
    return { default: base };
  },

  getStyles(s) {
    return {
      "nx-sc": { fontFamily: s.fontFamily, color: s.text, boxSizing: "border-box", display: "flex", flexDirection: "column", gap: s.gap, maxWidth: "520px" },
      "nx-sc-title": { fontSize: s.titleSize, fontWeight: s.bold, margin: 0 },
      "nx-sc-bar": { display: "flex", gap: s.gap, flexWrap: "wrap" },
      "nx-sc-btn": { position: "relative", overflow: "hidden", display: "inline-flex", alignItems: "center", fontFamily: s.fontFamily, fontSize: s.bodySize, fontWeight: s.bold, padding: "8px 16px", borderRadius: s.radius, border: `1px solid ${s.border}`, background: s.surface, color: s.text, cursor: "pointer" },
      "nx-sc-primary": { background: s.primary, borderColor: s.primary, color: "#FFFFFF" },
      "nx-sc-file": { position: "absolute", inset: 0, opacity: 0, cursor: "pointer", width: "100%", height: "100%" },
      "nx-sc-cam": { position: "relative", borderRadius: s.radius, overflow: "hidden", background: "#000000", aspectRatio: "4 / 3" },
      "nx-sc-video": { width: "100%", height: "100%", objectFit: "cover", display: "block" },
      "nx-sc-aim": { position: "absolute", left: "15%", right: "15%", top: "25%", bottom: "25%", border: "3px solid rgba(255,255,255,0.85)", borderRadius: "12px", boxShadow: "0 0 0 2000px rgba(0,0,0,0.25)" },
      "nx-sc-hint": { position: "absolute", left: 0, right: 0, bottom: "10px", textAlign: "center", color: "#FFFFFF", fontSize: s.smallSize, textShadow: "0 1px 2px rgba(0,0,0,0.8)" },
      "nx-sc-manual": { display: "flex", gap: s.gap },
      "nx-sc-input": { flex: "1 1 auto", minWidth: 0, fontFamily: s.fontFamily, fontSize: s.bodySize, color: s.text, padding: "8px 10px", border: `1px solid ${s.border}`, borderRadius: s.radius, background: s.surface },
      "nx-sc-last": { fontSize: s.smallSize, color: s.muted },
      "nx-sc-link": { alignSelf: "flex-start", border: "none", background: "transparent", color: s.primary, fontFamily: s.fontFamily, fontSize: s.smallSize, fontWeight: s.bold, cursor: "pointer", padding: 0 },
      "nx-sc-ok": { fontSize: s.bodySize, color: s.success, fontWeight: s.bold },
      "nx-sc-note": { fontSize: s.smallSize, color: s.muted },
      "nx-sc-err": { fontSize: s.smallSize, color: s.error }
    };
  }
};

skuidModule.exports = styles;
