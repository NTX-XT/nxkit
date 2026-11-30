// NX Kit: signature pad, styles from the page's design system.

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
      error: col(p, "error", null, "#C62828")
    };
    return { default: base };
  },

  getStyles(s) {
    return {
      "nx-sg": { fontFamily: s.fontFamily, color: s.text, boxSizing: "border-box", display: "flex", flexDirection: "column", gap: s.gap, maxWidth: "640px" },
      "nx-sg-title": { fontSize: s.titleSize, fontWeight: s.bold, margin: 0 },
      "nx-sg-statement": { fontSize: s.bodySize, margin: 0, lineHeight: 1.45 },
      "nx-sg-padwrap": { position: "relative", background: s.surface, border: `1px dashed ${s.border}`, borderRadius: s.radius },
      "nx-sg-pad": { display: "block", width: "100%", touchAction: "none", cursor: "crosshair", color: s.ink },
      "nx-sg-line": { position: "absolute", left: "24px", right: "24px", bottom: "28px", borderTop: `1px solid ${s.border}`, paddingTop: "4px", fontSize: s.smallSize, color: s.muted, pointerEvents: "none" },
      "nx-sg-view": { background: s.surface, border: `1px solid ${s.border}`, borderRadius: s.radius, padding: "8px" },
      "nx-sg-svg": { display: "block", width: "100%", height: "auto", maxHeight: "200px" },
      "nx-sg-img": { display: "block", maxWidth: "100%", maxHeight: "200px", margin: "0 auto", objectFit: "contain" },
      "nx-sg-ink": { stroke: s.ink },
      "nx-sg-caption": { fontSize: s.smallSize, color: s.muted },
      "nx-sg-field": { display: "flex", flexDirection: "column", gap: "4px", fontSize: s.smallSize, color: s.muted },
      "nx-sg-input": { fontFamily: s.fontFamily, fontSize: s.bodySize, color: s.text, padding: "8px 10px", border: `1px solid ${s.border}`, borderRadius: s.radius, background: s.surface },
      "nx-sg-agree": { display: "flex", alignItems: "center", gap: s.gap, fontSize: s.bodySize },
      "nx-sg-actions": { display: "flex", gap: s.gap, flexWrap: "wrap" },
      "nx-sg-btn": { fontFamily: s.fontFamily, fontSize: s.bodySize, fontWeight: s.bold, padding: "8px 16px", borderRadius: s.radius, border: `1px solid ${s.border}`, background: s.surface, color: s.text, cursor: "pointer" },
      "nx-sg-primary": { background: s.primary, borderColor: s.primary, color: "#FFFFFF" },
      "nx-sg-off": { opacity: "0.45", cursor: "not-allowed" },
      "nx-sg-link": { border: "none", background: "transparent", color: s.primary },
      "nx-sg-ok": { fontSize: s.smallSize, color: s.success },
      "nx-sg-note": { fontSize: s.smallSize, color: s.muted },
      "nx-sg-err": { fontSize: s.smallSize, color: s.error }
    };
  }
};

skuidModule.exports = styles;
