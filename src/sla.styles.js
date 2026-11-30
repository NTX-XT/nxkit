// NX Kit: SLA countdown, styles from the page's design system.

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
    const b = k => ({ background: s[k + "Tint"], color: k === "warning" ? s.text : s[k], borderColor: s[k] });
    return {
      "nx-sl": { fontFamily: s.fontFamily, color: s.text, boxSizing: "border-box", display: "flex", flexDirection: "column", gap: s.gap },
      "nx-sl-boxed": { background: s.surface, border: `1px solid ${s.border}`, borderRadius: s.radius, padding: s.pad },
      "nx-sl-title": { fontSize: s.titleSize, fontWeight: s.bold, margin: 0 },
      "nx-sl-badge": { display: "inline-flex", alignItems: "center", gap: "6px", alignSelf: "flex-start", fontSize: s.smallSize, fontWeight: s.bold, borderRadius: "999px", padding: "3px 10px", border: "1px solid", whiteSpace: "nowrap" },
      "nx-sl-dot": { width: "8px", height: "8px", borderRadius: "50%", background: "currentColor" },
      "nx-sl-ok": b("success"), "nx-sl-soon": b("warning"), "nx-sl-late": b("error"), "nx-sl-met": b("success"), "nx-sl-breached": b("error"), "nx-sl-none": b("neutral"),
      "nx-sl-track": { position: "relative", height: "10px", borderRadius: "5px", background: s.tint, border: `1px solid ${s.border}`, overflow: "hidden" },
      "nx-sl-fill": { position: "absolute", left: 0, top: 0, bottom: 0, borderRadius: "5px", background: s.success },
      "nx-sl-fill-soon": { background: s.warning }, "nx-sl-fill-late": { background: s.error }, "nx-sl-fill-met": { background: s.success }, "nx-sl-fill-breached": { background: s.error },
      "nx-sl-caption": { display: "flex", justifyContent: "space-between", gap: s.gap, fontSize: s.smallSize, color: s.muted, flexWrap: "wrap" },
      "nx-sl-list": { display: "flex", flexDirection: "column" },
      "nx-sl-row": { display: "flex", alignItems: "center", justifyContent: "space-between", gap: s.gap, padding: `${s.gap} 0`, borderBottom: `1px solid ${s.border}` },
      "nx-sl-rtext": { display: "flex", flexDirection: "column", minWidth: 0 },
      "nx-sl-rtitle": { fontWeight: s.bold, fontSize: s.bodySize, color: s.text, textDecoration: "none", overflowWrap: "anywhere" },
      "nx-sl-rsub": { fontSize: s.smallSize, color: s.muted },
      "nx-sl-summary": { fontSize: s.smallSize, color: s.muted },
      "nx-sl-note": { fontSize: s.smallSize, color: s.muted },
      "nx-sl-err": { fontSize: s.smallSize, color: s.error }
    };
  }
};

skuidModule.exports = styles;
