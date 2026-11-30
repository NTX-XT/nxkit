// NX Kit: connect card, styles from the page's design system.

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
      warning: col(p, "warning", null, "#B26A00"), warningTint: col(p, "warning", 6, "#FFF4E0"),
      error: col(p, "error", null, "#C62828")
    };
    return { default: base, flat: Object.assign({}, base, { border: "transparent", surface: "transparent" }) };
  },

  getStyles(s) {
    const btn = { fontFamily: s.fontFamily, fontSize: s.bodySize, fontWeight: s.bold, cursor: "pointer", borderRadius: s.radius, padding: "7px 18px", border: `1px solid ${s.primary}` };
    return {
      "nx-cn": { fontFamily: s.fontFamily, color: s.text, background: s.surface, border: `1px solid ${s.border}`, borderRadius: s.radius, padding: s.pad, boxSizing: "border-box", display: "flex", flexDirection: "column", gap: s.gap },
      "nx-cn-compact": { flexDirection: "row", flexWrap: "wrap", alignItems: "center", padding: `${s.gap} ${s.pad}` },
      "nx-cn-head": { display: "flex", alignItems: "center", gap: s.pad, flexWrap: "wrap" },
      "nx-cn-icon": { width: "44px", height: "44px", borderRadius: s.radius, background: s.primaryTint, color: s.primary, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "22px", fontWeight: s.bold, flex: "0 0 auto", overflow: "hidden" },
      "nx-cn-img": { width: "100%", height: "100%", objectFit: "contain" },
      "nx-cn-names": { display: "flex", flexDirection: "column", gap: "2px", flex: "1 1 200px", minWidth: 0 },
      "nx-cn-title": { fontSize: s.titleSize, fontWeight: s.bold, margin: 0 },
      "nx-cn-sum": { fontSize: s.smallSize, color: s.muted },
      "nx-cn-chip": { display: "inline-flex", alignItems: "center", gap: "6px", fontSize: s.smallSize, fontWeight: s.bold, borderRadius: "999px", padding: "3px 10px", border: "1px solid", whiteSpace: "nowrap" },
      "nx-cn-dot": { width: "8px", height: "8px", borderRadius: "50%", background: "currentColor" },
      "nx-cn-on": { background: s.successTint, color: s.success, borderColor: s.success },
      "nx-cn-wait": { background: s.warningTint, color: s.text, borderColor: s.warning },
      "nx-cn-off": { background: s.tint, color: s.muted, borderColor: s.border },
      "nx-cn-perms": { background: s.tint, borderRadius: s.radius, padding: `${s.gap} ${s.pad}`, fontSize: s.bodySize },
      "nx-cn-ph": { fontWeight: s.bold, marginBottom: "4px" },
      "nx-cn-ul": { margin: 0, paddingLeft: "20px", display: "flex", flexDirection: "column", gap: "2px" },
      "nx-cn-meta": { display: "flex", flexWrap: "wrap", gap: s.pad, fontSize: s.smallSize, color: s.muted },
      "nx-cn-agree": { display: "flex", alignItems: "center", gap: s.gap, fontSize: s.bodySize, cursor: "pointer" },
      "nx-cn-acts": { display: "flex", flexWrap: "wrap", alignItems: "center", gap: s.gap },
      "nx-cn-btn": Object.assign({}, btn, { background: s.primary, color: "#FFFFFF" }),
      "nx-cn-btn2": Object.assign({}, btn, { background: s.surface, color: s.primary }),
      "nx-cn-danger": Object.assign({}, btn, { background: s.surface, color: s.error, borderColor: s.error }),
      "nx-cn-disabled": { opacity: 0.45, cursor: "not-allowed" },
      "nx-cn-confirm": { display: "flex", flexWrap: "wrap", alignItems: "center", gap: s.gap, background: s.primaryTint, borderRadius: s.radius, padding: `6px ${s.gap}`, fontSize: s.bodySize },
      "nx-cn-note": { fontSize: s.smallSize, color: s.muted },
      "nx-cn-ok": { fontSize: s.smallSize, color: s.success, fontWeight: s.bold },
      "nx-cn-err": { fontSize: s.smallSize, color: s.error },
      "nx-cn-link": { fontSize: s.smallSize, color: s.primary, fontWeight: s.bold },
      "nx-cn-spin": { display: "inline-block", width: "10px", height: "10px", borderRadius: "50%", border: `2px solid ${s.border}`, borderTopColor: s.primary, marginRight: "6px", verticalAlign: "middle" }
    };
  }
};

skuidModule.exports = styles;
