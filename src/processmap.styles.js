// NX Kit: Process map viewer, styles. Everything comes from the page's design
// system (standard palette and token keys only), so the map matches any theme.
// Lanes cycle through six role colours drawn from the palette.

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
// Pick readable text (dark or white) for a background colour.
function onColour(bg, dark) {
  const m = String(bg || "").match(/^#?([0-9a-f]{6})$/i);
  if (!m) return "#FFFFFF";
  const n = parseInt(m[1], 16), ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
  const L = 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2];
  // Whichever gives the higher WCAG contrast ratio (dark text assumed near-black).
  return (1.05 / (L + 0.05)) >= ((L + 0.05) / 0.066) ? "#FFFFFF" : (dark || "#1F2328");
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
      fontSize: tok(t, "fontSize", "body", "14px"),
      smallSize: tok(t, "fontSize", "small", "12px"),
      titleSize: tok(t, "fontSize", "increased", "20px"),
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
      // Six lane colours from the palette, cycled by role.
      r0: col(p, "primary", null, "#1F4E79"),
      r1: col(p, "success", null, "#2E7D32"),
      r2: col(p, "warning", -1, col(p, "warning", null, "#B26A00")),
      r3: col(p, "error", null, "#C62828"),
      r4: col(p, "neutral", 2, "#4B5563"),
      r5: col(p, "primary", 1, "#6D7C8C")
    };
    return { default: base, flat: Object.assign({}, base, { border: "transparent" }) };
  },

  getStyles(s) {
    const btn = { fontFamily: s.fontFamily, fontSize: s.fontSize, fontWeight: s.bold, cursor: "pointer", borderRadius: s.radius, padding: `6px ${s.pad}` };
    const out = {
      "nx-pm": { fontFamily: s.fontFamily, fontSize: s.fontSize, color: s.text, width: "100%" },
      "nx-pm-card": { border: `1px solid ${s.border}`, borderRadius: s.radius, background: s.surface, padding: s.pad },
      "nx-pm-tabs": { display: "flex", flexWrap: "wrap", gap: "6px", marginBottom: s.gap },
      "nx-pm-tab": Object.assign({}, btn, { background: s.surface, color: s.text, border: `1px solid ${s.border}`, padding: "4px 12px", fontSize: s.smallSize }),
      "nx-pm-tab-on": { background: s.primary, color: s.surface, border: `1px solid ${s.primary}` },
      "nx-pm-select": { fontFamily: s.fontFamily, fontSize: s.fontSize, padding: "6px", borderRadius: s.radius, border: `1px solid ${s.border}`, marginBottom: s.gap },
      "nx-pm-head": { display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: s.pad, flexWrap: "wrap", marginBottom: s.gap },
      "nx-pm-title": { fontSize: s.titleSize, fontWeight: s.bold, margin: "0 0 4px" },
      "nx-pm-owner": { fontSize: s.smallSize, color: s.muted },
      "nx-pm-objective": { lineHeight: 1.5, margin: `0 0 ${s.gap}` },
      "nx-pm-h": { fontSize: s.smallSize, textTransform: "uppercase", letterSpacing: ".04em", color: s.muted, fontWeight: s.bold, margin: `${s.gap} 0 4px` },
      "nx-pm-meta": { display: "flex", flexWrap: "wrap", gap: s.pad, fontSize: s.smallSize, color: s.muted, marginBottom: s.gap },
      "nx-pm-chip": { background: s.tint, border: `1px solid ${s.border}`, borderRadius: s.pill, padding: "2px 10px", fontSize: s.smallSize },
      "nx-pm-toolbar": { display: "flex", gap: "6px", alignItems: "center", flexWrap: "wrap" },
      "nx-pm-btn": Object.assign({}, btn, { background: s.primary, color: s.surface, border: `1px solid ${s.primary}` }),
      "nx-pm-btn2": Object.assign({}, btn, { background: s.surface, color: s.primary, border: `1px solid ${s.primary}`, padding: "4px 12px", fontSize: s.smallSize }),
      "nx-pm-link": { color: s.primary, fontSize: s.smallSize, fontWeight: s.bold, textDecoration: "none" },
      "nx-pm-scroll": { overflowX: "auto", border: `1px solid ${s.border}`, borderRadius: s.radius, background: s.surface },
      "nx-pm-hint": { fontSize: s.smallSize, color: s.muted, margin: "6px 0" },
      // SVG parts
      "nx-pm-lane": { fill: s.surface, stroke: s.border },
      "nx-pm-lane-alt": { fill: s.tint, stroke: s.border },
      "nx-pm-lanelabel": { fill: s.text, fontSize: s.smallSize, fontWeight: s.bold, fontFamily: s.fontFamily },
      "nx-pm-boxtext": { fontSize: s.smallSize, fontFamily: s.fontFamily, fontWeight: s.bold },
      "nx-pm-boxnum": { fontSize: "10px", fontFamily: s.fontFamily, opacity: 0.85 },
      "nx-pm-edge": { stroke: s.muted, strokeWidth: 1.5, fill: "none" },
      "nx-pm-loop": { stroke: s.r3, strokeWidth: 1.5, fill: "none", strokeDasharray: "5 4" },
      "nx-pm-looptext": { fill: s.r3, fontSize: s.smallSize, fontFamily: s.fontFamily },
      "nx-pm-arrow": { fill: s.muted },
      "nx-pm-arrow-loop": { fill: s.r3 },
      "nx-pm-terminal": { fill: s.surface, stroke: s.muted, strokeWidth: 1.5 },
      "nx-pm-terminaltext": { fill: s.muted, fontSize: "10px", fontFamily: s.fontFamily, fontWeight: s.bold },
      "nx-pm-sel": { stroke: s.text, strokeWidth: 3 },
      // Detail and step cards
      "nx-pm-detail": { marginTop: s.gap, borderLeft: `4px solid ${s.primary}`, background: s.tint, borderRadius: s.radius, padding: s.pad },
      "nx-pm-steps": { display: "flex", flexDirection: "column", gap: s.gap },
      "nx-pm-step": { border: `1px solid ${s.border}`, borderRadius: s.radius, background: s.surface, padding: s.pad, display: "grid", gridTemplateColumns: "36px 1fr", gap: s.gap },
      "nx-pm-num": { width: "28px", height: "28px", borderRadius: s.pill, color: s.surface, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: s.bold, fontSize: s.smallSize },
      "nx-pm-steptitle": { fontWeight: s.bold, marginBottom: "2px" },
      "nx-pm-role": { fontSize: s.smallSize, fontWeight: s.bold },
      "nx-pm-desc": { lineHeight: 1.5, margin: "6px 0" },
      "nx-pm-list": { margin: "4px 0 0", paddingLeft: "18px", lineHeight: 1.5 },
      "nx-pm-note": { background: s.surface, border: `1px solid ${s.border}`, borderRadius: s.radius, padding: "6px 10px", marginTop: "6px", fontSize: s.smallSize, lineHeight: 1.45 },
      "nx-pm-legend": { display: "flex", flexWrap: "wrap", gap: s.gap, fontSize: s.smallSize, margin: "6px 0" },
      "nx-pm-dot": { display: "inline-block", width: "10px", height: "10px", borderRadius: s.pill, marginRight: "4px", verticalAlign: "middle" },
      // Side panel
      "nx-pm-overlay": { position: "fixed", inset: 0, background: "rgba(0,0,0,.28)", zIndex: 9000 },
      "nx-pm-panel": { position: "fixed", top: 0, right: 0, bottom: 0, maxWidth: "100%", boxSizing: "border-box", background: s.surface, zIndex: 9001, boxShadow: "-8px 0 24px rgba(0,0,0,.18)", display: "flex", flexDirection: "column" },
      "nx-pm-panelhead": { display: "flex", justifyContent: "flex-end", padding: `${s.gap} ${s.pad}`, borderBottom: `1px solid ${s.border}` },
      "nx-pm-panelbody": { overflowY: "auto", padding: s.pad, flex: 1 },
      "nx-pm-msg": { padding: s.pad, color: s.muted, fontSize: s.smallSize },
      "nx-pm-err": { padding: s.pad, color: s.r3, fontSize: s.smallSize, background: s.tint, borderRadius: s.radius }
    };
    // Role colours: lane fill for boxes (r0..r5) and as background (rb0..rb5).
    for (let i = 0; i < 6; i++) {
      const fg = onColour(s["r" + i], s.text);
      out["nx-pm-r" + i] = { fill: s["r" + i] };              // box fill
      out["nx-pm-rt" + i] = { fill: fg };                      // box text, readable on that fill
      out["nx-pm-rb" + i] = { background: s["r" + i], color: fg }; // step number badge
      out["nx-pm-rc" + i] = { color: s["r" + i] };             // role label text
    }
    return out;
  }
};

skuidModule.exports = styles;
