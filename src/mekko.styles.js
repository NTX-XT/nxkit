// NX Kit: Mekko chart, styles. Everything comes from the page's design system
// (standard palette and token keys only). Segment colours are the palette's roles,
// or shades of one role mixed with the page's own background, so the chart reads on
// a light or a dark theme; the text on each colour is picked for contrast.
// Columns touch: the only space between them is a thin divider in the page colour.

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
// A colour string (#rgb, #rrggbb or rgb()) as [r, g, b], or null.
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
// White or near-black, whichever reads better on the background.
function readable(bg) {
  const L = lum(bg); if (L == null) return "#FFFFFF";
  return 1.05 / (L + 0.05) >= (L + 0.05) / 0.06 ? "#FFFFFF" : "#1A1A1A";
}
// fg mixed over bg: ratio 1 = all fg, 0 = all bg.
function mix(fg, bg, ratio) {
  const a = rgb(fg), b = rgb(bg); if (!a || !b) return fg;
  const h = i => ("0" + Math.round(b[i] + (a[i] - b[i]) * ratio).toString(16)).slice(-2);
  return "#" + h(0) + h(1) + h(2);
}

const ROLES = ["primary", "success", "warning", "error", "orange", "neutral"];
const SHADES = 12; // related colours: shade 0 is the full colour, shade 11 the palest

let styles = {
  getStyleSettingsVariants(themeSettings) {
    const t = themeSettings.getTokens ? themeSettings.getTokens() : {};
    const p = themeSettings.getPalette ? themeSettings.getPalette() : {};
    const text = col(p, "neutral", 0, "#2B2F33");
    const surface = col(p, "white", null, "#FFFFFF");
    // The colour the shades fade towards. If the theme's text and surface do not contrast
    // (a dark theme that keeps a white "white"), fade towards the opposite of the text.
    let ground = surface;
    if (contrast(text, surface) < 3) ground = (lum(text) || 0) > 0.4 ? "#1B1F27" : "#FFFFFF";
    const base = {
      fontFamily: tok(t, "fontFamily", "primary", "inherit"),
      smallSize: tok(t, "fontSize", "small", "12px"),
      bodySize: tok(t, "fontSize", "body", "14px"),
      titleSize: tok(t, "fontSize", "medium", "16px"),
      segSize: "12px",
      bold: tok(t, "fontWeight", "bold", 600),
      radius: tok(t, "borderRadius", "primary", "8px"),
      gap: tok(t, "spacing", "s1", "8px"),
      pad: tok(t, "spacing", "s2", "16px"),
      text, surface, ground,
      muted: col(p, "neutral", 3, "#6B7280"),
      border: col(p, "neutral", 6, "#E5E7EB"),
      tint: col(p, "neutral", 7, "#F1F2F4"),
      primary: col(p, "primary", null, "#1F4E79"),
      neutral: col(p, "neutral", 3, "#6B7280"),
      error: col(p, "error", null, "#C62828"),
      orange: col(p, "orange", null, "#E8710A"),
      warning: col(p, "warning", null, "#E0A800"),
      success: col(p, "success", null, "#2E7D32")
    };
    return { default: base, compact: Object.assign({}, base, { segSize: "11px", smallSize: "11px" }) };
  },

  getStyles(s) {
    const div = `inset -1px 0 0 ${s.ground}, inset 0 1px 0 ${s.ground}`; // the thin dividers between columns and segments
    const ring = `inset 0 0 0 2px ${s.ground}, inset 0 0 0 4px ${s.text}`;
    const out = {
      "nx-mk": { fontFamily: s.fontFamily, color: s.text, fontSize: s.bodySize, display: "block", width: "100%", maxWidth: "100%", boxSizing: "border-box", position: "relative" },
      "nx-mk-head": { display: "flex", flexWrap: "wrap", alignItems: "flex-start", justifyContent: "space-between", gap: s.gap, marginBottom: s.gap },
      "nx-mk-titles": { display: "flex", flexDirection: "column", gap: "2px", minWidth: "0" },
      "nx-mk-title": { fontSize: s.titleSize, fontWeight: s.bold },
      "nx-mk-sub": { fontSize: s.smallSize, color: s.muted },
      "nx-mk-btn": { font: "inherit", fontSize: s.smallSize, color: s.text, background: s.surface, border: `1px solid ${s.border}`, borderRadius: "999px", padding: "3px 12px", cursor: "pointer" },
      "nx-mk-chart": { position: "relative", width: "100%", boxSizing: "border-box" },
      "nx-mk-seg": { position: "absolute", boxSizing: "border-box", margin: "0", padding: "3px 5px", font: "inherit", fontSize: s.segSize, lineHeight: 1.25, textAlign: "left", border: "0", borderRadius: "0", cursor: "pointer", overflow: "hidden", display: "flex", flexDirection: "column", alignItems: "flex-start", justifyContent: "flex-start", boxShadow: div, outline: "none" },
      "nx-mk-sl": { display: "block", maxWidth: "100%", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", fontWeight: s.bold },
      "nx-mk-sl2": { display: "block", maxWidth: "100%", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", opacity: 0.9 },
      "nx-mk-focus": { boxShadow: ring, zIndex: 2 },
      "nx-mk-sel": { boxShadow: ring, zIndex: 2 },
      "nx-mk-dim": { opacity: 0.4 },
      "nx-mk-tot": { position: "absolute", boxSizing: "border-box", textAlign: "center", fontSize: s.smallSize, fontWeight: s.bold, color: s.text, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", lineHeight: "16px", pointerEvents: "none" },
      "nx-mk-cl": { position: "absolute", boxSizing: "border-box", margin: "0", padding: "0 2px", font: "inherit", fontSize: s.smallSize, color: s.text, background: "none", border: "0", borderRadius: "3px", cursor: "pointer", textAlign: "center", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", lineHeight: "18px", outline: "none" },
      "nx-mk-clr": { textAlign: "right", transformOrigin: "100% 50%", padding: "0 3px" },
      "nx-mk-clon": { fontWeight: s.bold, textDecoration: "underline" },
      "nx-mk-clfocus": { boxShadow: `0 0 0 2px ${s.text}` },
      "nx-mk-axis": { position: "absolute", boxSizing: "border-box", textAlign: "right", fontSize: "11px", color: s.muted, lineHeight: "12px", whiteSpace: "nowrap", pointerEvents: "none" },
      "nx-mk-tick": { position: "absolute", height: "1px", background: s.border, pointerEvents: "none" },
      "nx-mk-base": { position: "absolute", height: "1px", background: s.muted, pointerEvents: "none" },
      "nx-mk-tip": { position: "absolute", zIndex: 30, width: "max-content", maxWidth: "260px", boxSizing: "border-box", pointerEvents: "none", background: s.text, color: s.surface, borderRadius: "4px", padding: "6px 10px", fontSize: s.smallSize, fontWeight: "normal", lineHeight: 1.4, textAlign: "left", boxShadow: "0 2px 8px rgba(0,0,0,0.3)" },
      "nx-mk-legend": { display: "flex", flexWrap: "wrap", alignItems: "center", gap: "4px 14px", marginTop: s.gap, fontSize: s.smallSize, color: s.muted },
      "nx-mk-lgcap": { fontWeight: s.bold, color: s.text },
      "nx-mk-lg": { display: "inline-flex", alignItems: "center", gap: "6px" },
      "nx-mk-sw": { display: "inline-block", width: "12px", height: "12px", borderRadius: "3px", flex: "none" },
      "nx-mk-note": { marginTop: s.gap, fontSize: s.smallSize, color: s.muted },
      "nx-mk-bar": { display: "flex", flexWrap: "wrap", alignItems: "baseline", justifyContent: "space-between", gap: s.gap, marginTop: s.pad, paddingTop: s.gap, borderTop: `1px solid ${s.border}`, fontWeight: s.bold },
      "nx-mk-clear": { font: "inherit", fontSize: s.smallSize, fontWeight: "normal", color: s.primary, background: "none", border: "0", padding: "2px 4px", cursor: "pointer", textDecoration: "underline" },
      "nx-mk-list": { listStyle: "none", margin: `${s.gap} 0 0`, padding: "0" },
      "nx-mk-item": { display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: s.gap, padding: "6px 0", borderBottom: `1px solid ${s.border}` },
      "nx-mk-itemtitle": { overflow: "hidden", textOverflow: "ellipsis", minWidth: "0" },
      "nx-mk-itemdetail": { flex: "none", color: s.muted, fontSize: s.smallSize },
      "nx-mk-more": { padding: "6px 0", fontSize: s.smallSize, color: s.muted },
      "nx-mk-empty": { padding: s.gap, color: s.muted, border: `1px dashed ${s.border}`, borderRadius: s.radius },
      "nx-mk-err": { fontSize: s.smallSize, color: s.error },
      "nx-mk-other": { background: mix(s.neutral, s.ground, 0.45), color: readable(mix(s.neutral, s.ground, 0.45)) }
    };
    // Mixed colours: the roles, then colours mixed from them.
    ROLES.forEach(k => { out["nx-mk-c-" + k] = { background: s[k], color: readable(s[k]) }; });
    const extra = [
      mix(s.primary, s.error, 0.5), mix(s.primary, s.success, 0.5), mix(s.success, s.warning, 0.5),
      mix(s.primary, s.ground, 0.55), mix(s.error, s.ground, 0.55), mix(s.neutral, s.primary, 0.4)
    ];
    extra.forEach((c, i) => { out["nx-mk-x" + (i + 6)] = { background: c, color: readable(c) }; });
    // Related colours: each role in shades from the full colour to a pale one.
    ROLES.forEach(k => {
      for (let i = 0; i < SHADES; i++) { const c = mix(s[k], s.ground, 1 - i * 0.068); out["nx-mk-r-" + k + "-" + i] = { background: c, color: readable(c) }; }
    });
    return out;
  }
};

skuidModule.exports = styles;
