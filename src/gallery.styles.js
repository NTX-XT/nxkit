// NX Kit: file gallery, styles from the page's design system.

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
      pill: tok(t, "borderRadius", "rounded", "999px"),
      gap: tok(t, "spacing", "s1", "8px"),
      pad: tok(t, "spacing", "s2", "16px"),
      text: col(p, "neutral", 0, "#2B2F33"),
      muted: col(p, "neutral", 3, "#6B7280"),
      border: col(p, "neutral", 6, "#E5E7EB"),
      surface: col(p, "white", null, "#FFFFFF"),
      tint: col(p, "neutral", 7, "#F7F8F9"),
      primary: col(p, "primary", null, "#1F4E79"), primaryTint: col(p, "primary", 6, "#E8EEF5"),
      success: col(p, "success", null, "#2E7D32"),
      warning: col(p, "warning", null, "#B26A00"),
      error: col(p, "error", null, "#C62828")
    };
    return { default: base, flat: Object.assign({}, base, { border: "transparent" }) };
  },

  getStyles(s) {
    return {
      "nx-fg": { fontFamily: s.fontFamily, color: s.text, boxSizing: "border-box", display: "flex", flexDirection: "column", gap: s.gap, background: s.surface, border: `1px solid ${s.border}`, borderRadius: s.radius, padding: s.pad },
      "nx-fg-head": { display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: s.gap, flexWrap: "wrap" },
      "nx-fg-title": { fontSize: s.titleSize, fontWeight: s.bold, margin: 0 },
      "nx-fg-count": { fontSize: s.smallSize, color: s.muted },
      "nx-fg-tools": { display: "flex", gap: s.gap, flexWrap: "wrap", alignItems: "center" },
      "nx-fg-search": { flex: "1 1 200px", fontFamily: s.fontFamily, fontSize: s.bodySize, padding: "7px 10px", border: `1px solid ${s.border}`, borderRadius: s.radius, boxSizing: "border-box" },
      "nx-fg-chip": { fontFamily: s.fontFamily, fontSize: s.smallSize, fontWeight: s.bold, padding: "4px 12px", borderRadius: s.pill, border: `1px solid ${s.border}`, background: s.surface, color: s.text, cursor: "pointer" },
      "nx-fg-chip-on": { background: s.primary, borderColor: s.primary, color: "#FFFFFF" },
      "nx-fg-tiles": { display: "grid", gap: s.gap },
      "nx-fg-tile": { position: "relative", display: "flex", flexDirection: "column", border: `1px solid ${s.border}`, borderRadius: s.radius, overflow: "hidden", background: s.surface, minWidth: 0 },
      "nx-fg-thumb": { display: "flex", alignItems: "center", justifyContent: "center", aspectRatio: "4 / 3", background: s.tint, border: 0, padding: 0, margin: 0, width: "100%", cursor: "pointer", overflow: "hidden" },
      "nx-fg-img": { width: "100%", height: "100%", objectFit: "cover", display: "block" },
      "nx-fg-meta": { display: "flex", flexDirection: "column", gap: "2px", padding: "8px 10px", minWidth: 0 },
      "nx-fg-name": { fontSize: s.smallSize, fontWeight: s.bold, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", background: "none", border: 0, padding: 0, textAlign: "left", color: s.text, cursor: "pointer", fontFamily: s.fontFamily },
      "nx-fg-size": { fontSize: "11px", color: s.muted },
      "nx-fg-x": { position: "absolute", top: "6px", right: "6px", fontFamily: s.fontFamily, fontSize: "11px", fontWeight: s.bold, padding: "2px 8px", borderRadius: s.pill, border: `1px solid ${s.border}`, background: s.surface, color: s.error, cursor: "pointer" },
      "nx-fg-list": { display: "flex", flexDirection: "column", border: `1px solid ${s.border}`, borderRadius: s.radius, overflow: "hidden" },
      "nx-fg-row": { display: "flex", alignItems: "center", gap: s.gap, padding: "8px 10px", borderBottom: `1px solid ${s.border}`, fontSize: s.bodySize, minWidth: 0 },
      "nx-fg-rowname": { flex: "1 1 auto", minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", background: "none", border: 0, padding: 0, textAlign: "left", color: s.primary, cursor: "pointer", fontFamily: s.fontFamily, fontSize: s.bodySize, fontWeight: s.bold },
      "nx-fg-rowbtn": { fontFamily: s.fontFamily, fontSize: s.smallSize, padding: "3px 10px", borderRadius: s.radius, border: `1px solid ${s.border}`, background: s.surface, color: s.text, cursor: "pointer" },
      "nx-fg-icon": { flex: "0 0 auto" },
      "nx-fg-cards": { display: "grid", gap: s.gap },
      "nx-fg-card": { display: "flex", flexDirection: "column", gap: "6px", border: `1px solid ${s.border}`, borderRadius: s.radius, padding: "12px", background: s.surface, minWidth: 0 },
      "nx-fg-cardtop": { display: "flex", gap: "10px", alignItems: "flex-start" },
      "nx-fg-cardtitle": { fontSize: s.bodySize, fontWeight: s.bold, margin: 0, background: "none", border: 0, padding: 0, textAlign: "left", color: s.text, cursor: "pointer", fontFamily: s.fontFamily },
      "nx-fg-cat": { alignSelf: "flex-start", fontSize: "11px", fontWeight: s.bold, color: s.primary, background: s.primaryTint, borderRadius: s.pill, padding: "2px 8px" },
      "nx-fg-desc": { fontSize: s.smallSize, color: s.muted, margin: 0, lineHeight: 1.45 },
      "nx-fg-files": { display: "flex", flexWrap: "wrap", gap: "6px" },
      "nx-fg-filechip": { display: "inline-flex", alignItems: "center", gap: "4px", fontFamily: s.fontFamily, fontSize: "11px", padding: "2px 8px", borderRadius: s.pill, border: `1px solid ${s.border}`, background: s.tint, color: s.text, cursor: "pointer", maxWidth: "100%", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" },
      "nx-fg-drop": { display: "flex", alignItems: "center", justifyContent: "center", gap: "6px", flexWrap: "wrap", padding: "14px", border: `2px dashed ${s.border}`, borderRadius: s.radius, fontSize: s.bodySize, color: s.muted, background: s.tint, textAlign: "center" },
      "nx-fg-drop-on": { borderColor: s.primary, background: s.primaryTint, color: s.primary },
      "nx-fg-pick": { position: "relative", overflow: "hidden", color: s.primary, fontWeight: s.bold, cursor: "pointer", textDecoration: "underline" },
      "nx-fg-file": { position: "absolute", inset: 0, opacity: 0, cursor: "pointer", width: "100%", height: "100%" },
      "nx-fg-confirm": { display: "flex", alignItems: "center", gap: s.gap, flexWrap: "wrap", padding: "8px 10px", background: s.tint, borderRadius: s.radius, fontSize: s.bodySize },
      "nx-fg-btn": { fontFamily: s.fontFamily, fontSize: s.smallSize, fontWeight: s.bold, padding: "5px 12px", borderRadius: s.radius, border: `1px solid ${s.border}`, background: s.surface, color: s.text, cursor: "pointer", textDecoration: "none", display: "inline-flex", alignItems: "center" },
      "nx-fg-danger": { background: s.error, borderColor: s.error, color: "#FFFFFF" },
      "nx-fg-note": { fontSize: s.smallSize, color: s.muted, padding: "6px 2px" },
      "nx-fg-ok": { fontSize: s.smallSize, color: s.success },
      "nx-fg-err": { fontSize: s.smallSize, color: s.error },
      "nx-fg-overlay": { position: "fixed", inset: 0, zIndex: 100000, background: "rgba(15, 20, 30, 0.72)", display: "flex", alignItems: "center", justifyContent: "center", padding: "24px", boxSizing: "border-box" },
      "nx-fg-modal": { display: "flex", flexDirection: "column", width: "min(1100px, 100%)", height: "min(860px, 100%)", background: s.surface, borderRadius: s.radius, overflow: "hidden", fontFamily: s.fontFamily, color: s.text },
      "nx-fg-mhead": { display: "flex", alignItems: "center", gap: s.gap, padding: "10px 14px", borderBottom: `1px solid ${s.border}`, flexWrap: "wrap" },
      "nx-fg-mtitle": { flex: "1 1 auto", minWidth: 0, fontWeight: s.bold, fontSize: s.bodySize, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" },
      "nx-fg-mbody": { flex: "1 1 auto", minHeight: 0, display: "flex", alignItems: "center", justifyContent: "center", background: s.tint, overflow: "auto" },
      "nx-fg-mimg": { maxWidth: "100%", maxHeight: "100%", objectFit: "contain", display: "block" },
      "nx-fg-mframe": { width: "100%", height: "100%", border: 0, background: "#FFFFFF" },
      "nx-fg-mtext": { alignSelf: "stretch", width: "100%", margin: 0, padding: "16px", whiteSpace: "pre-wrap", fontSize: "13px", lineHeight: 1.5, overflow: "auto", boxSizing: "border-box", background: "#FFFFFF" },
      "nx-fg-mnote": { fontSize: s.bodySize, color: s.muted, padding: "24px", textAlign: "center" }
    };
  }
};

skuidModule.exports = styles;
