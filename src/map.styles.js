// NX Kit: map, styles from the page's design system.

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
      primary: col(p, "primary", null, "#1F4E79"), primaryTint: col(p, "primary", 6, "#E8EEF5"),
      success: col(p, "success", null, "#2E7D32"),
      warning: col(p, "warning", null, "#B26A00"),
      error: col(p, "error", null, "#C62828"),
      neutral: col(p, "neutral", 3, "#6B7280"),
      orange: col(p, "orange", null, "#E8710A"),
      on: col(p, "primary", null, "#1F4E79")
    };
    return { default: base };
  },

  getStyles(s) {
    return {
      "nx-mp": { fontFamily: s.fontFamily, color: s.text, boxSizing: "border-box", display: "flex", flexDirection: "column", gap: s.gap },
      "nx-mp-title": { fontSize: s.titleSize, fontWeight: s.bold, margin: 0 },
      "nx-mp-split": { display: "grid", gridTemplateColumns: "minmax(200px, 280px) minmax(0, 1fr)", gap: s.gap },
      "nx-mp-single": { display: "block" },
      "nx-mp-box": { position: "relative", borderRadius: s.radius, overflow: "hidden", border: `1px solid ${s.border}`, background: s.tint },
      "nx-mp-map": { position: "absolute", inset: 0, width: "100%", height: "100%" },
      "nx-mp-empty": { position: "absolute", left: "50%", top: "50%", transform: "translate(-50%, -50%)", background: s.surface, padding: "8px 14px", borderRadius: s.radius, fontSize: s.smallSize, color: s.muted, boxShadow: "0 1px 4px rgba(0,0,0,0.15)" },
      "nx-mp-list": { display: "flex", flexDirection: "column", overflowY: "auto", border: `1px solid ${s.border}`, borderRadius: s.radius, background: s.surface },
      "nx-mp-row": { display: "flex", alignItems: "center", gap: s.gap, textAlign: "left", padding: "8px 10px", border: "none", borderBottom: `1px solid ${s.border}`, background: "transparent", cursor: "pointer", fontFamily: s.fontFamily, color: s.text },
      "nx-mp-row-on": { background: s.primaryTint },
      "nx-mp-rtext": { display: "flex", flexDirection: "column", minWidth: 0 },
      "nx-mp-rtitle": { fontSize: s.bodySize, fontWeight: s.bold, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" },
      "nx-mp-rsub": { fontSize: s.smallSize, color: s.muted },
      "nx-mp-dot": { width: "10px", height: "10px", flex: "0 0 10px", borderRadius: "50%", border: "2px solid #FFFFFF", boxShadow: "0 0 0 1px rgba(0,0,0,0.15)" },
      "nx-mp-swatches": { display: "none" },
      "nx-mp-sw-primary": { background: s.primary }, "nx-mp-sw-success": { background: s.success }, "nx-mp-sw-warning": { background: s.warning }, "nx-mp-sw-error": { background: s.error }, "nx-mp-sw-neutral": { background: s.neutral }, "nx-mp-sw-orange": { background: s.orange },
      "nx-mp-legend": { display: "flex", gap: "14px", flexWrap: "wrap", fontSize: s.smallSize, color: s.muted },
      "nx-mp-li": { display: "inline-flex", alignItems: "center", gap: "6px" },
      "nx-mp-err": { fontSize: s.smallSize, color: s.error },
      // Heat and graduated modes: switch and legend float over the map; the filter bar sits under it.
      "nx-mp-seg": { position: "absolute", left: "8px", top: "8px", zIndex: 2, display: "inline-flex", border: `1px solid ${s.border}`, borderRadius: s.radius, overflow: "hidden", background: s.surface, boxShadow: "0 1px 4px rgba(0,0,0,0.2)" },
      "nx-mp-segbtn": { border: "none", background: "transparent", color: s.text, padding: "5px 12px", fontFamily: s.fontFamily, fontSize: s.smallSize, cursor: "pointer" },
      "nx-mp-segon": { border: "none", background: s.on, color: s.surface, padding: "5px 12px", fontFamily: s.fontFamily, fontSize: s.smallSize, fontWeight: s.bold, cursor: "pointer" },
      "nx-mp-ov": { position: "absolute", left: "8px", bottom: "26px", zIndex: 2, width: "max-content", maxWidth: "200px", maxHeight: "calc(100% - 52px)", overflowY: "auto", boxSizing: "border-box", background: s.surface, color: s.text, border: `1px solid ${s.border}`, borderRadius: s.radius, fontSize: "11px", lineHeight: 1.3, boxShadow: "0 1px 4px rgba(0,0,0,0.2)" },
      "nx-mp-ovh": { display: "block", width: "100%", textAlign: "left", border: "none", background: "transparent", color: s.text, fontFamily: s.fontFamily, fontSize: "11px", fontWeight: s.bold, padding: "4px 8px", cursor: "pointer" },
      "nx-mp-ovb": { display: "flex", flexDirection: "column", gap: "4px", padding: "0 8px 6px" },
      "nx-mp-ovt": { fontWeight: s.bold },
      "nx-mp-ovnote": { color: s.muted, fontSize: "10px" },
      "nx-mp-ramp": { height: "8px", width: "100%", borderRadius: "4px", border: `1px solid ${s.border}`, boxSizing: "border-box" },
      "nx-mp-ramplbl": { display: "flex", justifyContent: "space-between", gap: "12px", color: s.muted },
      "nx-mp-ovrow": { display: "flex", alignItems: "center", gap: "6px" },
      "nx-mp-sizes": { display: "flex", alignItems: "flex-end", gap: "10px" },
      "nx-mp-size": { display: "inline-flex", flexDirection: "column", alignItems: "center", gap: "2px", color: s.muted },
      "nx-mp-circle": { borderRadius: "50%", background: s.neutral, opacity: 0.55, border: "1px solid #FFFFFF", boxShadow: "0 0 0 1px rgba(0,0,0,0.25)", boxSizing: "border-box" },
      "nx-mp-chip": { width: "10px", height: "10px", flex: "0 0 10px", borderRadius: "50%", border: "1px solid #FFFFFF", boxShadow: "0 0 0 1px rgba(0,0,0,0.25)" },
      "nx-mp-bar": { display: "flex", alignItems: "center", gap: "12px", fontSize: s.smallSize, color: s.muted },
      "nx-mp-clear": { border: "none", background: "transparent", color: s.primary, fontFamily: s.fontFamily, fontSize: s.smallSize, fontWeight: s.bold, cursor: "pointer", textDecoration: "underline", padding: 0 }
    };
  }
};

skuidModule.exports = styles;
