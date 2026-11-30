// NX Kit: comments thread, styles from the page's design system.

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
      marker: col(p, "neutral", 4, "#9AA0A8"),
      border: col(p, "neutral", 6, "#E5E7EB"),
      surface: col(p, "white", null, "#FFFFFF"),
      tint: col(p, "neutral", 7, "#F7F8F9"),
      primary: col(p, "primary", null, "#1F4E79"), primaryTint: col(p, "primary", 6, "#E8EEF5"),
      success: col(p, "success", null, "#2E7D32"), successTint: col(p, "success", 6, "#E8F5E9"),
      warning: col(p, "warning", null, "#B26A00"), warningTint: col(p, "warning", 6, "#FFF4E0"),
      error: col(p, "error", null, "#C62828"), errorTint: col(p, "error", 6, "#FDECEA"),
      neutral: col(p, "neutral", 3, "#6B7280"), neutralTint: col(p, "neutral", 7, "#F1F2F4")
    };
    return { default: base, flat: Object.assign({}, base, { border: "transparent", surface: "transparent" }) };
  },

  getStyles(s) {
    const btn = { fontFamily: s.fontFamily, fontSize: s.bodySize, fontWeight: s.bold, cursor: "pointer", borderRadius: s.radius, padding: "6px 14px", border: `1px solid ${s.primary}` };
    const link = { fontFamily: s.fontFamily, fontSize: s.smallSize, fontWeight: s.bold, color: s.muted, background: "transparent", border: "none", padding: 0, cursor: "pointer" };
    return {
      "nx-cm": { fontFamily: s.fontFamily, color: s.text, background: s.surface, border: `1px solid ${s.border}`, borderRadius: s.radius, padding: s.pad, boxSizing: "border-box", display: "flex", flexDirection: "column", gap: s.pad },
      "nx-cm-title": { fontSize: s.titleSize, fontWeight: s.bold, margin: 0 },
      "nx-cm-count": { color: s.muted, fontWeight: "normal", marginLeft: "6px" },
      "nx-cm-compose": { display: "flex", flexDirection: "column", gap: s.gap },
      "nx-cm-input": { fontFamily: s.fontFamily, fontSize: s.bodySize, color: s.text, border: `1px solid ${s.border}`, borderRadius: s.radius, padding: "8px 10px", minHeight: "64px", resize: "vertical", boxSizing: "border-box", width: "100%" },
      "nx-cm-row": { display: "flex", alignItems: "center", gap: s.gap, flexWrap: "wrap" },
      "nx-cm-btn": Object.assign({}, btn, { background: s.primary, color: "#FFFFFF" }),
      "nx-cm-btn2": Object.assign({}, btn, { background: s.surface, color: s.primary }),
      "nx-cm-danger": Object.assign({}, btn, { background: s.surface, color: s.error, borderColor: s.error }),
      "nx-cm-off": { opacity: 0.45, cursor: "not-allowed" },
      "nx-cm-thread": { display: "flex", flexDirection: "column", gap: s.pad, overflowY: "auto" },
      "nx-cm-item": { display: "flex", gap: s.gap },
      "nx-cm-avatar": { width: "32px", height: "32px", flex: "0 0 32px", borderRadius: "50%", background: s.primaryTint, color: s.primary, display: "flex", alignItems: "center", justifyContent: "center", fontSize: s.smallSize, fontWeight: s.bold },
      "nx-cm-avatar-me": { background: s.primary, color: "#FFFFFF" },
      "nx-cm-main": { flex: "1 1 auto", minWidth: 0, display: "flex", flexDirection: "column", gap: "4px" },
      "nx-cm-head": { display: "flex", alignItems: "baseline", gap: s.gap, flexWrap: "wrap" },
      "nx-cm-author": { fontWeight: s.bold, fontSize: s.bodySize },
      "nx-cm-you": { fontSize: s.smallSize, color: s.primary, fontWeight: s.bold },
      "nx-cm-date": { fontSize: s.smallSize, color: s.muted },
      "nx-cm-body": { fontSize: s.bodySize, lineHeight: "1.45", whiteSpace: "pre-wrap", overflowWrap: "anywhere" },
      "nx-cm-mention": { color: s.primary, fontWeight: s.bold, background: s.primaryTint, borderRadius: "4px", padding: "0 3px" },
      "nx-cm-acts": { display: "flex", gap: s.pad },
      "nx-cm-link": link,
      "nx-cm-replies": { display: "flex", flexDirection: "column", gap: s.gap, marginTop: "6px", paddingLeft: s.gap, borderLeft: `2px solid ${s.border}` },
      "nx-cm-confirm": { display: "flex", flexWrap: "wrap", alignItems: "center", gap: s.gap, background: s.errorTint, borderRadius: s.radius, padding: `6px ${s.gap}`, fontSize: s.bodySize },
      "nx-cm-note": { fontSize: s.smallSize, color: s.muted },
      "nx-cm-err": { fontSize: s.smallSize, color: s.error }
    };
  }
};

skuidModule.exports = styles;
