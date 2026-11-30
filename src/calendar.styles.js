// NX Kit: calendar, styles from the page's design system.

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
      success: col(p, "success", null, "#2E7D32"), successTint: col(p, "success", 6, "#E8F5E9"),
      warning: col(p, "warning", null, "#B26A00"), warningTint: col(p, "warning", 6, "#FFF4E0"),
      error: col(p, "error", null, "#C62828"), errorTint: col(p, "error", 6, "#FDECEA"),
      neutral: col(p, "neutral", 3, "#6B7280"), neutralTint: col(p, "neutral", 7, "#F1F2F4")
    };
    return { default: base };
  },

  getStyles(s) {
    const ev = k => ({ background: s[k + "Tint"], color: s.text, borderLeft: `3px solid ${s[k]}` });
    const dot = k => ({ background: s[k] });
    return {
      "nx-ca": { fontFamily: s.fontFamily, color: s.text, boxSizing: "border-box", display: "flex", flexDirection: "column", gap: s.gap },
      "nx-ca-bar": { display: "flex", justifyContent: "space-between", alignItems: "center", gap: s.gap, flexWrap: "wrap" },
      "nx-ca-nav": { display: "flex", alignItems: "center", gap: "6px", flexWrap: "wrap" },
      "nx-ca-btn": { fontFamily: s.fontFamily, fontSize: s.bodySize, fontWeight: s.bold, padding: "6px 12px", borderRadius: s.radius, border: `1px solid ${s.border}`, background: s.surface, color: s.text, cursor: "pointer" },
      "nx-ca-icon": { padding: "6px 10px", lineHeight: 1 },
      "nx-ca-range": { fontSize: s.titleSize, fontWeight: s.bold, marginLeft: "6px" },
      "nx-ca-views": { display: "inline-flex", border: `1px solid ${s.border}`, borderRadius: s.radius, overflow: "hidden" },
      "nx-ca-vbtn": { fontFamily: s.fontFamily, fontSize: s.smallSize, fontWeight: s.bold, padding: "6px 12px", border: "none", background: s.surface, color: s.muted, cursor: "pointer" },
      "nx-ca-von": { background: s.primary, color: "#FFFFFF" },
      "nx-ca-ok": { fontSize: s.smallSize, color: s.success },
      "nx-ca-errmsg": { fontSize: s.smallSize, color: s.error },
      "nx-ca-month": { border: `1px solid ${s.border}`, borderRadius: s.radius, overflow: "hidden", background: s.surface },
      "nx-ca-mhead": { display: "grid", background: s.tint, borderBottom: `1px solid ${s.border}` },
      "nx-ca-dname": { fontSize: s.smallSize, fontWeight: s.bold, color: s.muted, padding: "6px 8px", textTransform: "uppercase", letterSpacing: "0.04em" },
      "nx-ca-mgrid": { display: "grid" },
      "nx-ca-cell": { borderRight: `1px solid ${s.border}`, borderBottom: `1px solid ${s.border}`, padding: "4px", display: "flex", flexDirection: "column", gap: "3px", minWidth: 0, boxSizing: "border-box" },
      "nx-ca-out": { background: s.tint, color: s.muted },
      "nx-ca-click": { cursor: "pointer" },
      "nx-ca-over": { background: s.primaryTint, outline: `2px dashed ${s.primary}`, outlineOffset: "-2px" },
      "nx-ca-dnum": { fontSize: s.smallSize, fontWeight: s.bold, alignSelf: "flex-end", width: "24px", height: "24px", lineHeight: "24px", textAlign: "center", borderRadius: "50%" },
      "nx-ca-today": { background: s.primary, color: "#FFFFFF" },
      "nx-ca-today-t": { color: s.primary },
      "nx-ca-ev": { display: "flex", flexDirection: "column", fontSize: s.smallSize, lineHeight: 1.3, padding: "2px 6px", borderRadius: "4px", textDecoration: "none", overflow: "hidden", cursor: "pointer", boxSizing: "border-box", minWidth: 0 },
      "nx-ca-evt": { fontWeight: s.bold, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" },
      "nx-ca-evs": { color: s.muted, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" },
      "nx-ca-busy": { opacity: 0.5 },
      "nx-ca-primary": ev("primary"), "nx-ca-success": ev("success"), "nx-ca-warning": ev("warning"), "nx-ca-error": ev("error"), "nx-ca-neutral": ev("neutral"),
      "nx-ca-dot-primary": dot("primary"), "nx-ca-dot-success": dot("success"), "nx-ca-dot-warning": dot("warning"), "nx-ca-dot-error": dot("error"), "nx-ca-dot-neutral": dot("neutral"),
      "nx-ca-more": { alignSelf: "flex-start", border: "none", background: "transparent", color: s.primary, fontFamily: s.fontFamily, fontSize: s.smallSize, fontWeight: s.bold, cursor: "pointer", padding: "0 4px" },
      "nx-ca-time": { border: `1px solid ${s.border}`, borderRadius: s.radius, overflow: "hidden", background: s.surface },
      "nx-ca-thead": { display: "flex", background: s.tint, borderBottom: `1px solid ${s.border}` },
      "nx-ca-gut": { flex: "0 0 56px", width: "56px" },
      "nx-ca-gutlbl": { fontSize: "11px", color: s.muted, padding: "4px", textAlign: "right", boxSizing: "border-box" },
      "nx-ca-tdays": { flex: "1 1 auto", display: "grid", minWidth: 0 },
      "nx-ca-tday": { fontSize: s.smallSize, fontWeight: s.bold, padding: "6px 8px", borderLeft: `1px solid ${s.border}` },
      "nx-ca-allday": { display: "flex", borderBottom: `1px solid ${s.border}` },
      "nx-ca-adcell": { borderLeft: `1px solid ${s.border}`, padding: "3px", display: "flex", flexDirection: "column", gap: "2px", minHeight: "26px", minWidth: 0 },
      "nx-ca-tbody": { display: "flex", overflowY: "auto" },
      "nx-ca-hour": { fontSize: "11px", color: s.muted, textAlign: "right", paddingRight: "6px", boxSizing: "border-box", transform: "translateY(-6px)" },
      "nx-ca-dcol": { position: "relative", borderLeft: `1px solid ${s.border}` },
      "nx-ca-slot": { borderTop: `1px dotted ${s.border}`, boxSizing: "border-box" },
      "nx-ca-slot-h": { borderTop: `1px solid ${s.border}` },
      "nx-ca-block": { position: "absolute", zIndex: 1 },
      "nx-ca-now": { position: "absolute", left: 0, right: 0, height: "2px", background: s.error, zIndex: 2 },
      "nx-ca-agenda": { display: "flex", flexDirection: "column", gap: s.gap },
      "nx-ca-agroup": { display: "flex", flexDirection: "column", gap: "4px" },
      "nx-ca-aday": { fontSize: s.smallSize, fontWeight: s.bold, color: s.muted, textTransform: "uppercase", letterSpacing: "0.04em", borderBottom: `1px solid ${s.border}`, paddingBottom: "4px" },
      "nx-ca-alist": { display: "flex", flexDirection: "column" },
      "nx-ca-arow": { display: "flex", alignItems: "center", gap: s.gap, padding: "6px 4px", borderRadius: "4px", color: s.text, textDecoration: "none", flexWrap: "wrap" },
      "nx-ca-dot": { width: "10px", height: "10px", borderRadius: "50%", flex: "0 0 10px", border: "none" },
      "nx-ca-awhen": { fontSize: s.smallSize, color: s.muted, width: "130px", flex: "0 0 130px" },
      "nx-ca-atitle": { fontSize: s.bodySize, fontWeight: s.bold },
      "nx-ca-asub": { fontSize: s.smallSize, color: s.muted },
      "nx-ca-note": { fontSize: s.smallSize, color: s.muted, padding: s.gap },
      "nx-ca-err": { fontSize: s.smallSize, color: s.error }
    };
  }
};

skuidModule.exports = styles;
