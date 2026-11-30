// NX Kit: eSign launcher, styles from the page's design system.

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
      error: col(p, "error", null, "#C62828"), errorTint: col(p, "error", 6, "#FDECEA"),
      neutral: col(p, "neutral", 3, "#6B7280"), neutralTint: col(p, "neutral", 7, "#F1F2F4")
    };
    return { default: base, flat: Object.assign({}, base, { border: "transparent", surface: "transparent" }) };
  },

  getStyles(s) {
    const btn = { fontFamily: s.fontFamily, fontSize: s.bodySize, fontWeight: s.bold, cursor: "pointer", borderRadius: s.radius, padding: "7px 16px", border: `1px solid ${s.primary}` };
    // Chip colours: the text uses the base colour, except warning, which can be
    // a bright yellow in some design systems, so it uses the body text colour.
    const chip = (k, ink) => ({ background: s[k + "Tint"], color: ink || s[k], borderColor: s[k] });
    return {
      "nx-es": { fontFamily: s.fontFamily, color: s.text, background: s.surface, border: `1px solid ${s.border}`, borderRadius: s.radius, padding: s.pad, boxSizing: "border-box", display: "flex", flexDirection: "column", gap: s.gap },
      "nx-es-inline": { flexDirection: "row", flexWrap: "wrap", alignItems: "center", padding: `${s.gap} ${s.pad}` },
      "nx-es-head": { display: "flex", alignItems: "center", justifyContent: "space-between", gap: s.gap, flexWrap: "wrap" },
      "nx-es-title": { fontSize: s.titleSize, fontWeight: s.bold, margin: 0 },
      "nx-es-doc": { fontSize: s.smallSize, color: s.muted },
      "nx-es-chip": { display: "inline-flex", alignItems: "center", gap: "6px", fontSize: s.smallSize, fontWeight: s.bold, borderRadius: "999px", padding: "3px 10px", border: "1px solid", whiteSpace: "nowrap" },
      "nx-es-dot": { width: "8px", height: "8px", borderRadius: "50%", background: "currentColor" },
      "nx-es-c-success": chip("success"), "nx-es-c-warning": chip("warning", s.text), "nx-es-c-error": chip("error"),
      "nx-es-c-primary": chip("primary"), "nx-es-c-neutral": chip("neutral"),
      "nx-es-acts": { display: "flex", flexWrap: "wrap", alignItems: "center", gap: s.gap },
      "nx-es-btn": Object.assign({}, btn, { background: s.primary, color: "#FFFFFF" }),
      "nx-es-btn2": Object.assign({}, btn, { background: s.surface, color: s.primary }),
      "nx-es-off": { opacity: 0.5, cursor: "default" },
      "nx-es-note": { fontSize: s.smallSize, color: s.muted },
      "nx-es-ok": { fontSize: s.smallSize, color: s.success, fontWeight: s.bold },
      "nx-es-err": { fontSize: s.smallSize, color: s.error },
      "nx-es-link": { fontSize: s.smallSize, color: s.primary, fontWeight: s.bold },
      "nx-es-spin": { display: "inline-block", width: "10px", height: "10px", borderRadius: "50%", border: `2px solid ${s.border}`, borderTopColor: s.primary, marginRight: "6px", verticalAlign: "middle" }
    };
  }
};

skuidModule.exports = styles;
