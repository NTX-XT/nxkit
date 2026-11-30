// NX Kit: Workflow task panel, styles.
// Colours, radius, font and spacing come from the page's design system, so the
// component looks native in Aurora, Ink, Forge_Manufacturing or any other theme.
// Only the standard keys every design system has are used (palette primary,
// neutral, success, warning, error, white; tokens fontFamily, fontSize, spacing,
// borderRadius), never brand-specific GUID keys.

// Read a palette colour defensively. The runtime palette can hand back a string,
// an array of shades, or an object with the base colour, depending on release.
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
// Read a token like t.spacing.s2 defensively.
function tok(t, group, key, fallback) {
  try { const v = t[group][key]; return v == null ? fallback : (v.value != null ? v.value : v); } catch (e) { return fallback; }
}

let styles = {
  getStyleSettingsVariants(themeSettings) {
    const t = themeSettings.getTokens ? themeSettings.getTokens() : {};
    const p = themeSettings.getPalette ? themeSettings.getPalette() : {};
    const base = {
      fontFamily: tok(t, "fontFamily", "primary", "inherit"),
      fontSize: tok(t, "fontSize", "body", "14px"),
      smallSize: tok(t, "fontSize", "small", "12px"),
      titleSize: tok(t, "fontSize", "medium", "16px"),
      bold: tok(t, "fontWeight", "bold", 600),
      radius: tok(t, "borderRadius", "primary", "8px"),
      pill: tok(t, "borderRadius", "rounded", "999px"),
      gap: tok(t, "spacing", "s1", "8px"),
      pad: tok(t, "spacing", "s2", "16px"),
      primary: col(p, "primary", null, "#1F4E79"),
      text: col(p, "neutral", 0, "#2B2F33"),
      muted: col(p, "neutral", 3, "#6B7280"),
      border: col(p, "neutral", 6, "#E5E7EB"),
      surface: col(p, "white", null, "#FFFFFF"),
      tint: col(p, "neutral", 7, "#F7F8F9"),
      success: col(p, "success", null, "#2E7D32"),
      warning: col(p, "warning", null, "#B26A00"),
      error: col(p, "error", null, "#C62828")
    };
    return {
      default: base,
      // Flat variant: no card border, for use inside an existing wrapper/card.
      flat: Object.assign({}, base, { border: "transparent" })
    };
  },

  getStyles(s) {
    const card = { border: `1px solid ${s.border}`, borderRadius: s.radius, background: s.surface };
    const btn = {
      fontFamily: s.fontFamily, fontSize: s.fontSize, fontWeight: s.bold, cursor: "pointer",
      borderRadius: s.radius, padding: `6px ${s.pad}`, border: `1px solid ${s.primary}`
    };
    return {
      "nx-tp": { fontFamily: s.fontFamily, fontSize: s.fontSize, color: s.text, width: "100%" },
      "nx-tp-head": { display: "flex", alignItems: "center", justifyContent: "space-between", gap: s.gap, marginBottom: s.gap },
      "nx-tp-title": { fontSize: s.titleSize, fontWeight: s.bold, margin: 0 },
      "nx-tp-count": { fontSize: s.smallSize, color: s.surface, background: s.primary, borderRadius: s.pill, padding: "1px 8px", marginLeft: "6px" },
      "nx-tp-refresh": { background: "transparent", border: "none", color: s.primary, cursor: "pointer", fontSize: s.smallSize, fontFamily: s.fontFamily },
      "nx-tp-list": Object.assign({ display: "flex", flexDirection: "column", overflowY: "auto" }, card),
      "nx-tp-item": { padding: `${s.gap} ${s.pad}`, borderBottom: `1px solid ${s.border}`, cursor: "pointer" },
      "nx-tp-item-open": { background: s.tint },
      "nx-tp-row": { display: "flex", justifyContent: "space-between", gap: s.gap, alignItems: "baseline" },
      "nx-tp-name": { fontWeight: s.bold },
      "nx-tp-meta": { fontSize: s.smallSize, color: s.muted, marginTop: "2px" },
      "nx-tp-due": { fontSize: s.smallSize, whiteSpace: "nowrap", color: s.muted },
      "nx-tp-due-over": { color: s.error, fontWeight: s.bold },
      "nx-tp-due-soon": { color: s.warning, fontWeight: s.bold },
      "nx-tp-rec": { fontSize: s.smallSize, color: s.primary, fontWeight: s.bold },
      "nx-tp-body": { marginTop: s.gap, paddingTop: s.gap, borderTop: `1px dashed ${s.border}`, cursor: "default" },
      "nx-tp-desc": { whiteSpace: "pre-wrap", lineHeight: 1.45, marginBottom: s.gap },
      "nx-tp-actions": { display: "flex", flexWrap: "wrap", gap: s.gap, alignItems: "center" },
      "nx-tp-btn": Object.assign({}, btn, { background: s.primary, color: s.surface }),
      "nx-tp-btn2": Object.assign({}, btn, { background: s.surface, color: s.primary }),
      "nx-tp-select": { fontFamily: s.fontFamily, fontSize: s.fontSize, padding: "6px", borderRadius: s.radius, border: `1px solid ${s.border}` },
      "nx-tp-link": { color: s.primary, fontSize: s.smallSize },
      "nx-tp-empty": { padding: s.pad, color: s.muted, textAlign: "center" },
      "nx-tp-note": { padding: `${s.gap} ${s.pad}`, fontSize: s.smallSize, color: s.muted, background: s.tint, borderBottom: `1px solid ${s.border}` },
      "nx-tp-err": { padding: `${s.gap} ${s.pad}`, fontSize: s.smallSize, color: s.error, background: s.tint, borderBottom: `1px solid ${s.border}` }
    };
  }
};

skuidModule.exports = styles;
