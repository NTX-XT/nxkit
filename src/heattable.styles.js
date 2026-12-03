// NX Kit: heat table, styles. Everything comes from the page's design system
// (standard palette and token keys only). A cell's colour is its colour role mixed
// with the page's own background in 21 steps (nx-ht-s-<role>-<step>, step 20 = the
// full colour), so a continuous scale needs no fixed hex values and follows a light
// or a dark theme. The text on each step is picked for contrast.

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
// Relative luminance of a colour string, or null.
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
const STEPS = 20;
// How much of the colour a step carries: step 0 still shows against the page.
const ratio = k => 0.1 + 0.9 * k / STEPS;

let styles = {
  getStyleSettingsVariants(themeSettings) {
    const t = themeSettings.getTokens ? themeSettings.getTokens() : {};
    const p = themeSettings.getPalette ? themeSettings.getPalette() : {};
    const text = col(p, "neutral", 0, "#2B2F33");
    let surface = col(p, "white", null, "#FFFFFF");
    // The colour cells fade towards. If the theme's text and surface do not contrast
    // (a dark theme that keeps a white "white"), fade towards the opposite of the text.
    let ground = surface;
    if (contrast(text, surface) < 3) ground = (lum(text) || 0) > 0.4 ? "#1B1F27" : "#FFFFFF";
    const base = {
      fontFamily: tok(t, "fontFamily", "primary", "inherit"),
      smallSize: tok(t, "fontSize", "small", "12px"),
      bodySize: tok(t, "fontSize", "body", "14px"),
      titleSize: tok(t, "fontSize", "medium", "16px"),
      cellSize: "13px",
      bold: tok(t, "fontWeight", "bold", 600),
      radius: tok(t, "borderRadius", "primary", "8px"),
      cellRadius: "3px",
      gap: tok(t, "spacing", "s1", "8px"),
      pad: tok(t, "spacing", "s2", "16px"),
      cellGap: "2px",
      text: text,
      muted: col(p, "neutral", 3, "#6B7280"),
      border: col(p, "neutral", 6, "#E5E7EB"),
      surface: ground,
      tint: col(p, "neutral", 7, "#F1F2F4"),
      primary: col(p, "primary", null, "#1F4E79"),
      neutral: col(p, "neutral", 3, "#6B7280"),
      error: col(p, "error", null, "#C62828"),
      orange: col(p, "orange", null, "#E8710A"),
      warning: col(p, "warning", null, "#E0A800"),
      success: col(p, "success", null, "#2E7D32")
    };
    // Compact: smaller type and tighter cells.
    return { default: base, compact: Object.assign({}, base, { cellSize: "11px", bodySize: base.smallSize, cellGap: "1px" }) };
  },

  getStyles(s) {
    const roles = ["primary", "error", "orange", "warning", "success", "neutral"];
    const sticky = { position: "sticky", background: s.surface };
    const out = {
      "nx-ht": { fontFamily: s.fontFamily, color: s.text, fontSize: s.bodySize, display: "inline-block", maxWidth: "100%", boxSizing: "border-box" },
      "nx-ht-head": { display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: s.gap, marginBottom: s.gap },
      "nx-ht-title": { fontSize: s.titleSize, fontWeight: s.bold },
      "nx-ht-export": { font: "inherit", fontSize: s.smallSize, padding: "3px 12px", border: `1px solid ${s.border}`, borderRadius: "999px", background: s.surface, color: s.text, cursor: "pointer" },
      "nx-ht-scroll": { overflow: "auto", maxWidth: "100%", paddingBottom: "2px" },
      "nx-ht-grid": { display: "grid", width: "max-content", columnGap: s.cellGap, rowGap: s.cellGap, alignItems: "stretch" },
      "nx-ht-caption": { textAlign: "center", fontSize: s.smallSize, fontWeight: s.bold, color: s.muted, letterSpacing: "0.04em", textTransform: "uppercase", paddingBottom: "2px" },
      "nx-ht-corner": Object.assign({}, sticky, { left: "0", top: "0", zIndex: 4, display: "flex", alignItems: "flex-end", fontSize: s.smallSize, fontWeight: s.bold, color: s.muted, letterSpacing: "0.04em", textTransform: "uppercase", paddingRight: "8px" }),
      "nx-ht-colh": Object.assign({}, sticky, { top: "0", zIndex: 2, display: "flex", alignItems: "flex-end", justifyContent: "center", textAlign: "center", fontSize: s.smallSize, color: s.muted, lineHeight: 1.15, paddingBottom: "3px", overflowWrap: "break-word", minWidth: "0" }),
      "nx-ht-month": Object.assign({}, sticky, { top: "0", zIndex: 2, display: "flex", alignItems: "flex-end", fontSize: s.smallSize, color: s.muted, lineHeight: 1.15, paddingBottom: "3px", whiteSpace: "nowrap", overflow: "visible" }),
      "nx-ht-rowh": Object.assign({}, sticky, { left: "0", zIndex: 1, display: "flex", alignItems: "center", justifyContent: "flex-end", textAlign: "right", fontSize: s.smallSize, color: s.text, lineHeight: 1.15, paddingRight: "8px", whiteSpace: "nowrap" }),
      "nx-ht-rowt": { overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: "220px" },
      "nx-ht-colt": { display: "flex", alignItems: "flex-end", justifyContent: "center", fontSize: s.smallSize, fontWeight: s.bold, color: s.muted, paddingBottom: "3px" },
      "nx-ht-cellwrap": { position: "relative", display: "flex", minWidth: "0" },
      "nx-ht-cell": { font: "inherit", fontSize: s.cellSize, width: "100%", height: "100%", padding: "0", border: "0", borderRadius: s.cellRadius, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", boxSizing: "border-box", overflow: "hidden" },
      "nx-ht-hot": { outline: `2px solid ${s.text}`, outlineOffset: "1px" },
      "nx-ht-sel": { boxShadow: `0 0 0 2px ${s.surface}, 0 0 0 4px ${s.text}` },
      "nx-ht-blank": { width: "100%", height: "100%", borderRadius: s.cellRadius, background: s.tint, opacity: 0.55, boxSizing: "border-box" },
      "nx-ht-total": { font: "inherit", fontSize: s.cellSize, fontWeight: s.bold, width: "100%", height: "100%", padding: "0", border: "0", borderRadius: s.cellRadius, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", boxSizing: "border-box", background: s.tint, color: s.text },
      "nx-ht-grand": { fontSize: s.cellSize, fontWeight: s.bold, width: "100%", height: "100%", borderRadius: s.cellRadius, display: "flex", alignItems: "center", justifyContent: "center", boxSizing: "border-box", background: s.tint, color: s.text },
      "nx-ht-tip": { position: "fixed", zIndex: 1000, whiteSpace: "nowrap", pointerEvents: "none", background: s.text, color: s.surface, borderRadius: "4px", padding: "6px 10px", fontSize: s.smallSize, fontWeight: "normal", lineHeight: 1.35, textAlign: "left", boxShadow: "0 2px 8px rgba(0,0,0,0.3)" },
      "nx-ht-tip1": { fontWeight: s.bold },
      "nx-ht-legend": { display: "flex", flexWrap: "wrap", alignItems: "center", gap: "4px 16px", marginTop: s.gap, fontSize: s.smallSize, color: s.muted },
      "nx-ht-ramp": { display: "inline-flex", alignItems: "center", gap: "6px" },
      "nx-ht-rampbar": { display: "inline-flex", height: "10px", borderRadius: "3px", overflow: "hidden" },
      "nx-ht-step": { display: "inline-block", width: "6px", height: "10px" },
      "nx-ht-lg": { display: "inline-flex", alignItems: "center", gap: "6px" },
      "nx-ht-sw": { display: "inline-block", width: "12px", height: "12px", borderRadius: "3px" },
      "nx-ht-note": { marginTop: s.gap, fontSize: s.smallSize, color: s.muted },
      "nx-ht-bar": { display: "flex", flexWrap: "wrap", alignItems: "baseline", justifyContent: "space-between", gap: s.gap, marginTop: s.pad, paddingTop: s.gap, borderTop: `1px solid ${s.border}`, fontWeight: s.bold },
      "nx-ht-clear": { font: "inherit", fontSize: s.smallSize, fontWeight: "normal", color: s.primary, background: "none", border: "0", padding: "2px 4px", cursor: "pointer", textDecoration: "underline" },
      "nx-ht-list": { listStyle: "none", margin: `${s.gap} 0 0`, padding: "0" },
      "nx-ht-item": { display: "flex", alignItems: "center", justifyContent: "space-between", gap: s.gap, padding: "6px 0", borderBottom: `1px solid ${s.border}` },
      "nx-ht-itemtitle": { overflow: "hidden", textOverflow: "ellipsis" },
      "nx-ht-itemdetail": { flex: "none", fontSize: s.smallSize, color: s.muted },
      "nx-ht-more": { padding: "6px 0", fontSize: s.smallSize, color: s.muted },
      "nx-ht-empty": { padding: s.gap, color: s.muted, border: `1px dashed ${s.border}`, borderRadius: s.radius },
      "nx-ht-err": { fontSize: s.smallSize, color: s.error }
    };
    roles.forEach(k => {
      for (let n = 0; n <= STEPS; n++) { const bg = mix(s[k], s.surface, ratio(n)); out["nx-ht-s-" + k + "-" + n] = { background: bg, color: readable(bg) }; }
    });
    return out;
  }
};

skuidModule.exports = styles;
