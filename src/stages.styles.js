// NX Kit: stage tracker, styles from the page's design system.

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
    const st = k => ({ background: s[k], borderColor: s[k], color: "#FFFFFF" });
    return {
      "nx-st": { fontFamily: s.fontFamily, color: s.text, background: s.surface, border: `1px solid ${s.border}`, borderRadius: s.radius, padding: s.pad, boxSizing: "border-box" },
      "nx-st-title": { fontSize: s.titleSize, fontWeight: s.bold, margin: `0 0 ${s.gap} 0` },
      // Steps across
      "nx-st-row": { display: "flex", alignItems: "flex-start", width: "100%" },
      "nx-st-step": { flex: "1 1 0", minWidth: 0, display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", position: "relative" },
      "nx-st-line": { position: "absolute", top: "13px", left: "calc(-50% + 16px)", right: "calc(50% + 16px)", height: "3px", background: s.border, borderRadius: "2px" },
      "nx-st-line-done": { background: s.primary },
      "nx-st-dot": { width: "28px", height: "28px", borderRadius: "50%", border: `2px solid ${s.border}`, background: s.surface, color: s.muted, display: "flex", alignItems: "center", justifyContent: "center", fontSize: s.smallSize, fontWeight: s.bold, boxSizing: "border-box", position: "relative", zIndex: 1 },
      "nx-st-dot-done": st("primary"),
      "nx-st-dot-current": { background: s.surface, borderColor: s.primary, color: s.primary, borderWidth: "3px" },
      "nx-st-dot-success": st("success"), "nx-st-dot-error": st("error"), "nx-st-dot-neutral": st("neutral"),
      "nx-st-dot-warning": { borderColor: s.warning, color: s.text, borderWidth: "3px", background: s.warningTint },
      "nx-st-dot-late": { borderColor: s.error, color: s.error, borderWidth: "3px", background: s.errorTint },
      "nx-st-label": { marginTop: "6px", fontSize: s.bodySize, fontWeight: s.bold, padding: "0 4px", overflowWrap: "anywhere" },
      "nx-st-label-todo": { color: s.muted, fontWeight: "normal" },
      "nx-st-meta": { fontSize: s.smallSize, color: s.muted, marginTop: "2px", padding: "0 4px" },
      "nx-st-sla": { display: "inline-block", marginTop: "4px", fontSize: s.smallSize, fontWeight: s.bold, borderRadius: "999px", padding: "1px 8px" },
      "nx-st-sla-ok": { background: s.successTint, color: s.success },
      "nx-st-sla-warning": { background: s.warningTint, color: s.text },
      "nx-st-sla-late": { background: s.errorTint, color: s.error },
      // Vertical
      "nx-st-v": { display: "flex", flexDirection: "column" },
      "nx-st-vrow": { display: "flex", gap: s.pad, position: "relative", paddingBottom: s.pad },
      "nx-st-vline": { position: "absolute", left: "13px", top: "30px", bottom: "0", width: "3px", background: s.border, borderRadius: "2px" },
      "nx-st-vbody": { display: "flex", flexDirection: "column", paddingTop: "3px", minWidth: 0 },
      // Compact
      "nx-st-compact": { display: "flex", alignItems: "center", gap: s.gap, flexWrap: "wrap" },
      "nx-st-bar": { display: "flex", gap: "3px", flex: "1 1 120px", minWidth: "120px" },
      "nx-st-seg": { flex: "1 1 0", height: "6px", borderRadius: "3px", background: s.border },
      "nx-st-seg-done": { background: s.primary }, "nx-st-seg-current": { background: s.primary, opacity: 0.45 },
      "nx-st-seg-success": { background: s.success }, "nx-st-seg-error": { background: s.error }, "nx-st-seg-neutral": { background: s.neutral },
      "nx-st-ctext": { fontSize: s.bodySize, fontWeight: s.bold },
      "nx-st-note": { fontSize: s.smallSize, color: s.muted },
      "nx-st-err": { fontSize: s.smallSize, color: s.error }
    };
  }
};

skuidModule.exports = styles;
