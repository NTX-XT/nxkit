// NX Kit: kanban board, styles from the page's design system.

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
    return { default: base, flat: Object.assign({}, base, { border: "transparent" }) };
  },

  getStyles(s) {
    const tag = k => ({ background: s[k + "Tint"], color: k === "warning" ? s.text : s[k] });
    const top = k => ({ borderTopColor: s[k] });
    return {
      "nx-kb": { fontFamily: s.fontFamily, color: s.text, boxSizing: "border-box", display: "flex", flexDirection: "column", gap: s.gap },
      "nx-kb-title": { fontSize: s.titleSize, fontWeight: s.bold, margin: 0 },
      "nx-kb-board": { display: "flex", gap: s.pad, overflowX: "auto", alignItems: "flex-start", paddingBottom: "4px" },
      "nx-kb-col": { background: s.tint, border: `1px solid ${s.border}`, borderTop: `4px solid ${s.marker}`, borderRadius: s.radius, padding: s.gap, boxSizing: "border-box", display: "flex", flexDirection: "column", gap: s.gap, flex: "0 0 auto", maxHeight: "100%", overflowY: "auto" },
      "nx-kb-col-over": { outline: `2px dashed ${s.primary}`, outlineOffset: "-2px" },
      "nx-kb-top-primary": top("primary"), "nx-kb-top-success": top("success"), "nx-kb-top-warning": top("warning"), "nx-kb-top-error": top("error"), "nx-kb-top-neutral": top("neutral"),
      "nx-kb-head": { display: "flex", alignItems: "center", justifyContent: "space-between", gap: s.gap, padding: "2px 4px" },
      "nx-kb-name": { fontWeight: s.bold, fontSize: s.bodySize },
      "nx-kb-count": { fontSize: s.smallSize, fontWeight: s.bold, color: s.muted, background: s.surface, borderRadius: "999px", padding: "1px 8px", border: `1px solid ${s.border}` },
      "nx-kb-count-over": { color: s.error, borderColor: s.error },
      "nx-kb-card": { background: s.surface, border: `1px solid ${s.border}`, borderLeft: `4px solid transparent`, borderRadius: s.radius, padding: `${s.gap} 10px`, display: "flex", flexDirection: "column", gap: "4px", boxShadow: "0 1px 2px rgba(0,0,0,0.05)" },
      "nx-kb-card-drag": { cursor: "grab" },
      "nx-kb-card-late": { borderLeftColor: s.error },
      "nx-kb-card-moving": { opacity: 0.5 },
      "nx-kb-ctitle": { fontWeight: s.bold, fontSize: s.bodySize, color: s.text, textDecoration: "none", overflowWrap: "anywhere" },
      "nx-kb-sub": { fontSize: s.smallSize, color: s.muted },
      "nx-kb-meta": { display: "flex", flexWrap: "wrap", gap: "4px 10px", fontSize: s.smallSize, color: s.muted },
      "nx-kb-foot": { display: "flex", alignItems: "center", justifyContent: "space-between", gap: s.gap, marginTop: "2px" },
      "nx-kb-badge": { fontSize: s.smallSize, fontWeight: s.bold, borderRadius: "999px", padding: "1px 8px", background: s.neutralTint, color: s.muted },
      "nx-kb-b-primary": tag("primary"), "nx-kb-b-success": tag("success"), "nx-kb-b-warning": tag("warning"), "nx-kb-b-error": tag("error"), "nx-kb-b-neutral": tag("neutral"),
      "nx-kb-select": { fontFamily: s.fontFamily, fontSize: s.smallSize, color: s.muted, border: `1px solid ${s.border}`, borderRadius: "6px", background: s.surface, padding: "2px 4px", maxWidth: "60%" },
      "nx-kb-more": { fontFamily: s.fontFamily, fontSize: s.smallSize, fontWeight: s.bold, color: s.primary, background: "transparent", border: "none", cursor: "pointer", padding: "4px", textAlign: "left" },
      "nx-kb-empty": { fontSize: s.smallSize, color: s.muted, padding: "8px 4px", textAlign: "center" },
      "nx-kb-note": { fontSize: s.smallSize, color: s.muted },
      "nx-kb-ok": { fontSize: s.smallSize, color: s.success, fontWeight: s.bold },
      "nx-kb-err": { fontSize: s.smallSize, color: s.error }
    };
  }
};

skuidModule.exports = styles;
