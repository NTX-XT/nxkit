// NX Kit: scoring table, styles. Everything comes from the page's design system
// (standard palette and token keys only), so the table follows a light or a dark
// theme. Harvey balls are SVG: a ring and a pie, coloured by class
// (nx-sc-ring-<key> / nx-sc-pie-<key>), where the key is primary, neutral (the text
// colour) or l0 to l4 (by level, red to green from the error, orange, warning and
// success roles). Bands and tints are the role mixed with the page background.

// Palette colour by step. Design systems store a colour as a string, an array,
// or { color, _tints: [lighter...], _shades: [darker...] } (Aurora, Ink).
function col(p, name, step, fallback) {
  try {
    let v = p && p[name];
    if (v && v.value != null) v = v.value;
    if (v == null) return fallback;
    const pick = x => x == null ? null : (typeof x === "string" ? x : (x.color || null));
    if (typeof v === "string") return v;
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
function rgb(c) {
  let m;
  c = String(c || "").trim();
  if ((m = /^#([0-9a-f]{3})$/i.exec(c))) return [parseInt(m[1][0] + m[1][0], 16), parseInt(m[1][1] + m[1][1], 16), parseInt(m[1][2] + m[1][2], 16)];
  if ((m = /^#([0-9a-f]{6})/i.exec(c))) return [parseInt(m[1].slice(0, 2), 16), parseInt(m[1].slice(2, 4), 16), parseInt(m[1].slice(4, 6), 16)];
  if ((m = /^rgba?\(\s*(\d+)[ ,]+(\d+)[ ,]+(\d+)/i.exec(c))) return [+m[1], +m[2], +m[3]];
  return null;
}
function lum(c) {
  const a = rgb(c); if (!a) return null;
  const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
  return 0.2126 * f(a[0]) + 0.7152 * f(a[1]) + 0.0722 * f(a[2]);
}
function contrast(a, b) {
  const x = lum(a), y = lum(b); if (x == null || y == null) return 21;
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}
// fg mixed over bg: ratio 1 = all fg, 0 = all bg.
function mix(fg, bg, ratio) {
  const a = rgb(fg), b = rgb(bg); if (!a || !b) return fg;
  const h = i => ("0" + Math.round(b[i] + (a[i] - b[i]) * ratio).toString(16)).slice(-2);
  return "#" + h(0) + h(1) + h(2);
}

let styles = {
  getStyleSettingsVariants(themeSettings) {
    const t = themeSettings.getTokens ? themeSettings.getTokens() : {};
    const p = themeSettings.getPalette ? themeSettings.getPalette() : {};
    const text = col(p, "neutral", 0, "#2B2F33");
    let surface = col(p, "white", null, "#FFFFFF");
    // A dark theme that keeps a white "white": use the opposite of the text instead.
    if (contrast(text, surface) < 3) surface = (lum(text) || 0) > 0.4 ? "#1B1F27" : "#FFFFFF";
    const base = {
      fontFamily: tok(t, "fontFamily", "primary", "inherit"),
      smallSize: tok(t, "fontSize", "small", "12px"),
      bodySize: tok(t, "fontSize", "body", "14px"),
      titleSize: tok(t, "fontSize", "medium", "16px"),
      bold: tok(t, "fontWeight", "bold", 600),
      radius: tok(t, "borderRadius", "primary", "8px"),
      gap: tok(t, "spacing", "s1", "8px"),
      pad: tok(t, "spacing", "s2", "16px"),
      text: text,
      muted: col(p, "neutral", 3, "#6B7280"),
      border: col(p, "neutral", 6, "#E5E7EB"),
      surface: surface,
      tint: col(p, "neutral", 7, "#F1F2F4"),
      primary: col(p, "primary", null, "#1F4E79"),
      error: col(p, "error", null, "#C62828"),
      orange: col(p, "orange", null, "#E8710A"),
      warning: col(p, "warning", null, "#E0A800"),
      success: col(p, "success", null, "#2E7D32")
    };
    return { default: base, compact: Object.assign({}, base, { bodySize: base.smallSize }) };
  },

  getStyles(s) {
    const band = mix(s.primary, s.surface, 0.07), sel = mix(s.primary, s.surface, 0.16), hover = mix(s.text, s.surface, 0.04);
    const lv = [s.error, s.orange, s.warning, mix(s.success, s.warning, 0.6), s.success];
    const cell = { borderBottom: `1px solid ${s.border}`, textAlign: "center", verticalAlign: "middle" };
    const out = {
      "nx-sc": { fontFamily: s.fontFamily, color: s.text, fontSize: s.bodySize, maxWidth: "100%", boxSizing: "border-box" },
      "nx-sc-head": { display: "flex", flexWrap: "wrap", alignItems: "flex-start", justifyContent: "space-between", gap: s.gap, marginBottom: s.gap },
      "nx-sc-titles": { display: "flex", flexDirection: "column", gap: "2px", minWidth: "0" },
      "nx-sc-title": { fontSize: s.titleSize, fontWeight: s.bold },
      "nx-sc-subtitle": { fontSize: s.smallSize, color: s.muted },
      "nx-sc-export": { font: "inherit", fontSize: s.smallSize, padding: "3px 12px", border: `1px solid ${s.border}`, borderRadius: "999px", background: s.surface, color: s.text, cursor: "pointer" },
      "nx-sc-scroll": { overflowX: "auto", maxWidth: "100%" },
      "nx-sc-table": { borderCollapse: "separate", borderSpacing: "0", fontSize: "inherit", color: s.text, minWidth: "100%" },
      "nx-sc-th": Object.assign({}, cell, { fontSize: s.smallSize, fontWeight: s.bold, color: s.muted, verticalAlign: "bottom", lineHeight: 1.25, borderBottom: `2px solid ${s.border}` }),
      "nx-sc-thl": { textAlign: "left", position: "sticky", left: "0", zIndex: 2 },
      "nx-sc-group": { padding: "6px 12px 2px", fontSize: s.smallSize, fontWeight: s.bold, color: s.muted, textTransform: "uppercase", letterSpacing: "0.04em", textAlign: "center", borderBottom: `1px solid ${s.border}`, background: s.surface },
      "nx-sc-groupgap": { padding: "0", background: s.surface },
      "nx-sc-grouprow": { padding: "10px 12px 4px", fontSize: s.smallSize, fontWeight: s.bold, color: s.muted, textTransform: "uppercase", letterSpacing: "0.04em", textAlign: "left", borderBottom: `1px solid ${s.border}`, background: s.surface, position: "sticky", left: "0" },
      "nx-sc-sort": { font: "inherit", fontWeight: "inherit", color: "inherit", background: "none", border: "0", padding: "0", margin: "0", cursor: "pointer", textAlign: "inherit", lineHeight: "inherit", display: "inline-flex", alignItems: "flex-end", gap: "4px" },
      "nx-sc-arrow": { fontSize: "10px", color: s.primary, minWidth: "8px", display: "inline-block" },
      "nx-sc-hsub": { display: "block", fontWeight: "normal", fontSize: "11px", color: s.muted, marginTop: "2px", whiteSpace: "nowrap" },
      "nx-sc-hlabel": { display: "block" },
      "nx-sc-td": Object.assign({}, cell),
      "nx-sc-rowh": Object.assign({}, cell, { textAlign: "left", fontWeight: "normal", position: "sticky", left: "0", zIndex: 1, minWidth: "150px", maxWidth: "260px" }),
      "nx-sc-colh": { minWidth: "84px", maxWidth: "180px" },
      "nx-sc-colhc": { minWidth: "64px", maxWidth: "150px" },
      "nx-sc-opt": { font: "inherit", color: s.text, background: "none", border: "0", padding: "0", margin: "0", textAlign: "inherit", cursor: "pointer", display: "flex", flexDirection: "column", alignItems: "flex-start", gap: "2px", maxWidth: "100%" },
      "nx-sc-optc": { alignItems: "center", textAlign: "center", margin: "0 auto" },
      "nx-sc-optstatic": { cursor: "default" },
      "nx-sc-name": { fontWeight: s.bold, overflowWrap: "anywhere" },
      "nx-sc-sub": { fontSize: s.smallSize, color: s.muted, fontWeight: "normal", overflowWrap: "anywhere" },
      "nx-sc-tag": { display: "inline-block", marginTop: "3px", padding: "1px 8px", borderRadius: "999px", border: `1px solid ${s.primary}`, color: s.primary, fontSize: "11px", fontWeight: s.bold, whiteSpace: "nowrap", lineHeight: 1.5 },
      "nx-sc-row": { cursor: "pointer" },
      "nx-sc-rowstatic": { cursor: "default" },
      "nx-sc-crit": { fontWeight: s.bold },
      // Recommended band, selected and hover rows (cells carry the colour so sticky cells match).
      "nx-sc-pad": { padding: "8px 12px" },
      "nx-sc-padc": { padding: "4px 8px" },
      "nx-sc-bg": { background: s.surface },
      "nx-sc-rec": { background: band },
      "nx-sc-recedge": { boxShadow: `inset 3px 0 0 ${s.primary}` },
      "nx-sc-rectop": { boxShadow: `inset 0 3px 0 ${s.primary}` },
      "nx-sc-selc": { background: sel },
      "nx-sc-hov": { background: hover },
      "nx-sc-focus": { outline: `2px solid ${s.primary}`, outlineOffset: "2px", borderRadius: "3px" },
      "nx-sc-ball": { display: "inline-flex", alignItems: "center", justifyContent: "center", gap: "6px", verticalAlign: "middle" },
      "nx-sc-svg": { display: "block", flex: "none", overflow: "visible" },
      "nx-sc-num": { fontVariantNumeric: "tabular-nums", fontSize: s.smallSize, color: s.muted, minWidth: "1.5em", textAlign: "left" },
      "nx-sc-val": { fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap" },
      "nx-sc-text": { fontSize: s.smallSize, textAlign: "left", display: "inline-block", maxWidth: "220px" },
      "nx-sc-miss": { color: s.muted },
      "nx-sc-tick": { fill: "none", stroke: s.success, strokeWidth: "2.4", strokeLinecap: "round", strokeLinejoin: "round" },
      "nx-sc-cross": { fill: "none", stroke: s.muted, strokeWidth: "2.2", strokeLinecap: "round" },
      "nx-sc-total": { display: "inline-flex", flexDirection: "column", alignItems: "stretch", gap: "4px", minWidth: "64px" },
      "nx-sc-totalv": { fontWeight: s.bold, fontVariantNumeric: "tabular-nums", textAlign: "center" },
      "nx-sc-track": { display: "block", height: "4px", borderRadius: "2px", background: s.tint, overflow: "hidden" },
      "nx-sc-bar": { display: "block", height: "100%", borderRadius: "2px", background: s.primary },
      "nx-sc-totalcell": { borderLeft: `1px solid ${s.border}` },
      "nx-sc-totalrow": { borderTop: `2px solid ${s.border}` },
      "nx-sc-legend": { display: "flex", flexWrap: "wrap", alignItems: "center", gap: "6px 16px", marginTop: s.gap, fontSize: s.smallSize, color: s.muted },
      "nx-sc-lgtitle": { fontWeight: s.bold, color: s.text },
      "nx-sc-lg": { display: "inline-flex", alignItems: "center", gap: "6px" },
      "nx-sc-lgnote": { flexBasis: "100%", fontSize: s.smallSize, color: s.muted },
      "nx-sc-bar2": { display: "flex", flexWrap: "wrap", alignItems: "baseline", justifyContent: "space-between", gap: s.gap, marginTop: s.pad, paddingTop: s.gap, borderTop: `1px solid ${s.border}`, fontWeight: s.bold },
      "nx-sc-detail": { marginTop: "4px", fontSize: s.smallSize, color: s.muted, fontWeight: "normal" },
      "nx-sc-clear": { font: "inherit", fontSize: s.smallSize, fontWeight: "normal", color: s.primary, background: "none", border: "0", padding: "2px 4px", cursor: "pointer", textDecoration: "underline" },
      "nx-sc-empty": { padding: s.gap, color: s.muted, border: `1px dashed ${s.border}`, borderRadius: s.radius },
      "nx-sc-err": { fontSize: s.smallSize, color: s.error },
      // Compact: tighter cells.
      "nx-sc-compact": { fontSize: s.smallSize }
    };
    const keys = { primary: s.primary, neutral: s.text };
    lv.forEach((c, i) => { keys["l" + i] = c; });
    Object.keys(keys).forEach(k => {
      out["nx-sc-ring-" + k] = { fill: "none", stroke: keys[k], strokeWidth: "1.5" };
      out["nx-sc-pie-" + k] = { fill: keys[k], stroke: "none" };
    });
    return out;
  }
};

skuidModule.exports = styles;
