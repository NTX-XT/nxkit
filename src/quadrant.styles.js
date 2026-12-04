// NX Kit: 2x2 matrix (bubble chart), styles. Everything comes from the page's
// design system (standard palette and token keys only). Bubbles are the palette's
// roles, filled semi-transparent with a solid edge, so overlaps stay visible on a
// light or a dark theme. Quadrant tints are mixed from the page surface, so they
// stay subtle on either.

// Palette colour by step. Design systems store a colour as a string, an array,
// or { color, _tints: [lighter...], _shades: [darker...] } (Aurora, Ink).
// step: null/0 = the base colour, +n = n-th tint (lighter), -n = n-th shade.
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
  const x = rgb(c); if (!x) return null;
  const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
  return 0.2126 * f(x[0]) + 0.7152 * f(x[1]) + 0.0722 * f(x[2]);
}
function readable(bg) {
  const L = lum(bg); if (L == null) return "#FFFFFF";
  return 1.05 / (L + 0.05) >= (L + 0.05) / 0.06 ? "#FFFFFF" : "#1A1A1A";
}
function mix(a, b, t) {
  const x = rgb(a), y = rgb(b); if (!x || !y) return b;
  const h = i => ("0" + Math.round(x[i] + (y[i] - x[i]) * t).toString(16)).slice(-2);
  return "#" + h(0) + h(1) + h(2);
}

const ROLES = ["error", "orange", "warning", "success", "primary", "neutral"];
const STEPS = 10;

let styles = {
  getStyleSettingsVariants(themeSettings) {
    const t = themeSettings.getTokens ? themeSettings.getTokens() : {};
    const p = themeSettings.getPalette ? themeSettings.getPalette() : {};
    const base = {
      fontFamily: tok(t, "fontFamily", "primary", "inherit"),
      smallSize: tok(t, "fontSize", "small", "12px"),
      bodySize: tok(t, "fontSize", "body", "14px"),
      titleSize: tok(t, "fontSize", "medium", "16px"),
      axisSize: "11px",
      labelSize: "12px",
      quadSize: "12px",
      bold: tok(t, "fontWeight", "bold", 600),
      radius: tok(t, "borderRadius", "primary", "8px"),
      gap: tok(t, "spacing", "s1", "8px"),
      pad: tok(t, "spacing", "s2", "16px"),
      text: col(p, "neutral", 0, "#2B2F33"),
      muted: col(p, "neutral", 3, "#6B7280"),
      border: col(p, "neutral", 6, "#E5E7EB"),
      surface: col(p, "white", null, "#FFFFFF"),
      tint: col(p, "neutral", 7, "#F1F2F4"),
      primary: col(p, "primary", null, "#1F4E79"),
      neutral: col(p, "neutral", 3, "#6B7280"),
      error: col(p, "error", null, "#C62828"),
      orange: col(p, "orange", null, "#E8710A"),
      warning: col(p, "warning", null, "#E0A800"),
      success: col(p, "success", null, "#2E7D32")
    };
    return { default: base, compact: Object.assign({}, base, { axisSize: "10px", labelSize: "11px", quadSize: "11px", smallSize: "11px" }) };
  },

  getStyles(s) {
    const out = {
      "nx-qd": { fontFamily: s.fontFamily, color: s.text, fontSize: s.bodySize, display: "block", width: "100%", maxWidth: "100%", boxSizing: "border-box" },
      "nx-qd-head": { display: "flex", flexWrap: "wrap", alignItems: "flex-start", justifyContent: "space-between", gap: s.gap, marginBottom: s.gap },
      "nx-qd-titles": { display: "flex", flexDirection: "column", gap: "2px", minWidth: "0" },
      "nx-qd-title": { fontSize: s.titleSize, fontWeight: s.bold },
      "nx-qd-sub": { fontSize: s.smallSize, color: s.muted },
      "nx-qd-btn": { font: "inherit", fontSize: s.smallSize, color: s.text, background: s.surface, border: `1px solid ${s.border}`, borderRadius: "999px", padding: "3px 12px", cursor: "pointer" },
      "nx-qd-plot": { position: "relative", width: "100%", boxSizing: "border-box", overflow: "visible", background: s.surface },
      "nx-qd-svg": { display: "block", overflow: "visible", fontFamily: s.fontFamily },
      // plot furniture
      "nx-qd-frame": { fill: "none", stroke: s.border, strokeWidth: 1 },
      "nx-qd-grid": { stroke: s.border, strokeWidth: 1, opacity: 0.7 },
      "nx-qd-tick": { fill: s.muted, fontSize: s.axisSize },
      "nx-qd-atitle": { fill: s.text, fontSize: s.smallSize, fontWeight: s.bold },
      "nx-qd-div": { stroke: s.muted, strokeWidth: 1.25, strokeDasharray: "5 4" },
      "nx-qd-divlbl": { fill: s.muted, fontSize: s.axisSize, paintOrder: "stroke", stroke: s.surface, strokeWidth: 3, strokeLinejoin: "round" },
      "nx-qd-qname": { fill: s.muted, fontSize: s.quadSize, fontWeight: s.bold, letterSpacing: "0.02em", paintOrder: "stroke", stroke: s.surface, strokeWidth: 3, strokeLinejoin: "round", pointerEvents: "none" },
      "nx-qd-qnameon": { fill: s.text },
      "nx-qd-q": { fill: "transparent", stroke: "none" },
      "nx-qd-qt": { fill: s.tint, fillOpacity: 0.55 },
      "nx-qd-qclick": { cursor: "pointer", outline: "none" },
      "nx-qd-qsel": { fill: s.text, fillOpacity: 0.06 },
      "nx-qd-qring": { fill: "none", stroke: s.text, strokeWidth: 2, strokeDasharray: "2 3", pointerEvents: "none" },
      // bubbles
      "nx-qd-pt": { cursor: "pointer", outline: "none" },
      "nx-qd-b": { fillOpacity: 0.5, strokeWidth: 1.5 },
      "nx-qd-dim": { opacity: 0.3 },
      "nx-qd-ring": { fill: "none", stroke: s.text, strokeWidth: 2, pointerEvents: "none" },
      "nx-qd-ring2": { fill: "none", stroke: s.surface, strokeWidth: 5, pointerEvents: "none" },
      "nx-qd-lbl": { fill: s.text, fontSize: s.labelSize, paintOrder: "stroke", stroke: s.surface, strokeWidth: 3, strokeLinejoin: "round", pointerEvents: "none" },
      "nx-qd-lblsel": { fontWeight: s.bold },
      "nx-qd-lbldim": { opacity: 0.55 },
      // tooltip
      "nx-qd-tip": { position: "absolute", zIndex: 30, width: "max-content", maxWidth: "260px", boxSizing: "border-box", pointerEvents: "none", background: s.text, color: s.surface, borderRadius: "4px", padding: "6px 10px", fontSize: s.smallSize, fontWeight: "normal", lineHeight: 1.4, textAlign: "left", boxShadow: "0 2px 8px rgba(0,0,0,0.3)" },
      "nx-qd-tip1": { fontWeight: s.bold },
      // legend
      "nx-qd-legend": { display: "flex", flexWrap: "wrap", alignItems: "center", gap: "6px 24px", marginTop: s.gap, fontSize: s.smallSize, color: s.muted },
      "nx-qd-lgset": { display: "flex", flexWrap: "wrap", alignItems: "center", gap: "4px 14px" },
      "nx-qd-lg": { display: "inline-flex", alignItems: "center", gap: "6px" },
      "nx-qd-lgcap": { fontWeight: s.bold, color: s.text },
      "nx-qd-sw": { display: "inline-block", width: "12px", height: "12px", borderRadius: "50%", flex: "none", boxSizing: "border-box", borderWidth: "1.5px", borderStyle: "solid" },
      "nx-qd-ramp": { display: "inline-flex", height: "10px", width: "140px", borderRadius: "3px", overflow: "hidden", flex: "none" },
      "nx-qd-rs": { flex: "1 1 0", height: "100%" },
      "nx-qd-szsvg": { display: "block", overflow: "visible" },
      "nx-qd-szc": { fill: "none", stroke: s.muted, strokeWidth: 1 },
      "nx-qd-szt": { fill: s.muted, fontSize: s.axisSize },
      "nx-qd-note": { marginTop: s.gap, fontSize: s.smallSize, color: s.muted },
      // selection
      "nx-qd-bar": { display: "flex", flexWrap: "wrap", alignItems: "baseline", justifyContent: "space-between", gap: s.gap, marginTop: s.pad, paddingTop: s.gap, borderTop: `1px solid ${s.border}`, fontWeight: s.bold },
      "nx-qd-clear": { font: "inherit", fontSize: s.smallSize, fontWeight: "normal", color: s.primary, background: "none", border: "0", padding: "2px 4px", cursor: "pointer", textDecoration: "underline" },
      "nx-qd-list": { listStyle: "none", margin: `${s.gap} 0 0`, padding: "0" },
      "nx-qd-item": { display: "flex", alignItems: "center", justifyContent: "space-between", gap: s.gap, padding: "6px 0", borderBottom: `1px solid ${s.border}` },
      "nx-qd-itemtitle": { display: "inline-flex", alignItems: "center", gap: "8px", minWidth: "0", overflow: "hidden", textOverflow: "ellipsis" },
      "nx-qd-itemvals": { flex: "none", fontSize: s.smallSize, color: s.muted, whiteSpace: "nowrap" },
      "nx-qd-more": { padding: "6px 0", fontSize: s.smallSize, color: s.muted },
      "nx-qd-empty": { padding: s.gap, color: s.muted, border: `1px dashed ${s.border}`, borderRadius: s.radius },
      "nx-qd-err": { fontSize: s.smallSize, color: s.error }
    };
    // Bubble colours: a role fill (made translucent by nx-qd-b) and a solid edge. The swatch
    // in the legend gets the same pair as a background and border.
    const pair = (name, c) => {
      out["nx-qd-c-" + name] = { fill: c, stroke: c };
      out["nx-qd-s-" + name] = { background: mix(s.surface, c, 0.5), borderColor: c };
      out["nx-qd-bg-" + name] = { background: c, color: readable(c) };
    };
    ROLES.forEach(k => pair(k, s[k]));
    // Extra colours for categories beyond the six roles, mixed from the palette.
    [mix(s.primary, s.error, 0.5), mix(s.primary, s.success, 0.5), mix(s.success, s.warning, 0.5),
      mix(s.primary, s.surface, 0.4), mix(s.error, s.warning, 0.5), mix(s.neutral, s.primary, 0.45)].forEach((c, i) => pair("x" + (i + 6), c));
    pair("none", s.neutral);
    // Sequential ramp: from a pale step to the role's full colour.
    ROLES.forEach(k => { for (let i = 0; i <= STEPS; i++) { const c = mix(mix(s.surface, s[k], 0.45), s[k], i / STEPS); pair("r-" + k + "-" + i, c); } });
    // Highlighted quadrant: a faint wash of the role over the page surface.
    ROLES.forEach(k => { out["nx-qd-qh-" + k] = { fill: mix(s.surface, s[k], 0.12) }; });
    return out;
  }
};

skuidModule.exports = styles;
