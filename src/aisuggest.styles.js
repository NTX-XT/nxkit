// NX Kit: AI suggestion card, styles from the page's design system.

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
      bigSize: tok(t, "fontSize", "increased", "20px"),
      bold: tok(t, "fontWeight", "bold", 600),
      radius: tok(t, "borderRadius", "primary", "8px"),
      pill: tok(t, "borderRadius", "rounded", "999px"),
      gap: tok(t, "spacing", "s1", "8px"),
      pad: tok(t, "spacing", "s2", "16px"),
      primary: col(p, "primary", null, "#1F4E79"),
      text: col(p, "neutral", 0, "#2B2F33"),
      muted: col(p, "neutral", 3, "#6B7280"),
      border: col(p, "neutral", 6, "#E5E7EB"),
      track: col(p, "neutral", 6, "#EEF0F2"),
      surface: col(p, "white", null, "#FFFFFF"),
      tint: col(p, "neutral", 7, "#F7F8F9"),
      success: col(p, "success", null, "#2E7D32"),
      warning: col(p, "warning", null, "#B26A00"),
      error: col(p, "error", null, "#C62828")
    };
    return { default: base, flat: Object.assign({}, base, { border: "transparent", surface: "transparent" }) };
  },

  getStyles(s) {
    const btn = { fontFamily: s.fontFamily, fontSize: s.bodySize, fontWeight: s.bold, cursor: "pointer", borderRadius: s.radius, padding: `6px ${s.pad}`, border: `1px solid ${s.primary}` };
    return {
      "nx-ai": { fontFamily: s.fontFamily, color: s.text, background: s.surface, border: `1px solid ${s.border}`, borderRadius: s.radius, padding: s.pad, boxSizing: "border-box" },
      "nx-ai-title": { fontSize: s.smallSize, fontWeight: s.bold, color: s.muted, textTransform: "uppercase", letterSpacing: "0.04em", margin: 0 },
      "nx-ai-value": { fontSize: s.bigSize, fontWeight: s.bold, margin: `${s.gap} 0` },
      "nx-ai-meter": { height: "6px", borderRadius: s.pill, background: s.track, overflow: "hidden" },
      "nx-ai-fill-hi": { height: "100%", background: s.success },
      "nx-ai-fill-mid": { height: "100%", background: s.warning },
      "nx-ai-fill-lo": { height: "100%", background: s.error },
      "nx-ai-conf": { display: "flex", justifyContent: "space-between", fontSize: s.smallSize, color: s.muted, marginTop: "4px" },
      "nx-ai-sec": { marginTop: s.pad },
      "nx-ai-h": { fontSize: s.smallSize, fontWeight: s.bold, color: s.muted, marginBottom: "2px" },
      "nx-ai-text": { lineHeight: 1.45 },
      "nx-ai-chips": { display: "flex", flexWrap: "wrap", gap: "6px" },
      "nx-ai-chip": { fontSize: s.smallSize, border: `1px solid ${s.border}`, borderRadius: s.pill, padding: "2px 10px", color: s.text, background: s.tint, textDecoration: "none" },
      "nx-ai-actions": { display: "flex", flexWrap: "wrap", gap: s.gap, marginTop: s.pad, alignItems: "center" },
      "nx-ai-btn": Object.assign({}, btn, { background: s.primary, color: s.surface }),
      "nx-ai-btn2": Object.assign({}, btn, { background: s.surface, color: s.primary }),
      "nx-ai-note": { fontSize: s.smallSize, color: s.muted },
      "nx-ai-ok": { fontSize: s.smallSize, color: s.success, fontWeight: s.bold },
      "nx-ai-err": { fontSize: s.smallSize, color: s.error }
    };
  }
};

skuidModule.exports = styles;
