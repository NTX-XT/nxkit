// NX Kit: heat treemap, styles. Everything comes from the page's design system
// (standard palette and token keys only). Tile colours are the palette's roles
// and ramps between the palette's neutral tint and a role, so the map reads on a
// light or a dark theme; the text on each tile is picked for contrast.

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
  const x = rgb(c); if (!x) return null;
  const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
  return 0.2126 * f(x[0]) + 0.7152 * f(x[1]) + 0.0722 * f(x[2]);
}
// White or near-black, whichever reads better on the background.
function readable(bg) {
  const L = lum(bg); if (L == null) return "#FFFFFF";
  return 1.05 / (L + 0.05) >= (L + 0.05) / 0.06 ? "#FFFFFF" : "#1A1A1A";
}
// t of the way from colour a to colour b (hex out). Unreadable colours give b.
function mix(a, b, t) {
  const x = rgb(a), y = rgb(b); if (!x || !y) return b;
  const h = i => ("0" + Math.round(x[i] + (y[i] - x[i]) * t).toString(16)).slice(-2);
  return "#" + h(0) + h(1) + h(2);
}

const ROLES = ["error", "orange", "warning", "success", "primary", "neutral"];
const STEPS = 10; // scale steps from the pale end (0) to the full colour (10)

let styles = {
  getStyleSettingsVariants(themeSettings) {
    const t = themeSettings.getTokens ? themeSettings.getTokens() : {};
    const p = themeSettings.getPalette ? themeSettings.getPalette() : {};
    const base = {
      fontFamily: tok(t, "fontFamily", "primary", "inherit"),
      smallSize: tok(t, "fontSize", "small", "12px"),
      bodySize: tok(t, "fontSize", "body", "14px"),
      titleSize: tok(t, "fontSize", "medium", "16px"),
      tileSize: "13px",
      tileSmall: "12px",
      bold: tok(t, "fontWeight", "bold", 600),
      radius: tok(t, "borderRadius", "primary", "8px"),
      tileRadius: "3px",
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
    // Compact: smaller type.
    return { default: base, compact: Object.assign({}, base, { tileSize: "11px", tileSmall: "10px", smallSize: "11px" }) };
  },

  getStyles(s) {
    const out = {
      "nx-tm": { fontFamily: s.fontFamily, color: s.text, fontSize: s.bodySize, display: "block", width: "100%", maxWidth: "100%", boxSizing: "border-box" },
      "nx-tm-head": { display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: s.gap, marginBottom: s.gap, minHeight: "26px" },
      "nx-tm-title": { fontSize: s.titleSize, fontWeight: s.bold },
      "nx-tm-crumbs": { display: "flex", flexWrap: "wrap", alignItems: "center", gap: "2px", fontSize: s.smallSize },
      "nx-tm-crumb": { font: "inherit", fontSize: s.smallSize, color: s.primary, background: "none", border: "0", padding: "2px 4px", cursor: "pointer", textDecoration: "underline" },
      "nx-tm-crumbon": { fontSize: s.smallSize, fontWeight: s.bold, padding: "2px 4px" },
      "nx-tm-sep": { color: s.muted, fontSize: s.smallSize },
      "nx-tm-btn": { font: "inherit", fontSize: s.smallSize, color: s.text, background: s.surface, border: `1px solid ${s.border}`, borderRadius: "999px", padding: "3px 12px", cursor: "pointer" },
      "nx-tm-map": { position: "relative", width: "100%", boxSizing: "border-box", overflow: "hidden", background: s.surface },
      "nx-tm-gf": { position: "absolute", boxSizing: "border-box", border: `1px solid ${s.border}`, borderRadius: s.tileRadius, background: s.surface },
      "nx-tm-gh": { position: "absolute", boxSizing: "border-box", margin: "0", font: "inherit", fontSize: s.smallSize, fontWeight: s.bold, color: s.text, textAlign: "left", background: s.tint, border: "0", borderRadius: `${s.tileRadius} ${s.tileRadius} 0 0`, padding: "0 6px", display: "flex", alignItems: "center", gap: "6px", overflow: "hidden", cursor: "pointer", lineHeight: 1.2 },
      "nx-tm-gh2": { fontWeight: "normal", borderRadius: "0" },
      "nx-tm-gd": { flex: "none", width: "9px", height: "9px", borderRadius: "50%", boxSizing: "border-box", border: `1px solid ${s.surface}` },
      "nx-tm-gl": { flex: "1 1 auto", minWidth: "0", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" },
      "nx-tm-gt": { flex: "none", color: s.muted, fontWeight: "normal" },
      "nx-tm-leaf": { position: "absolute", boxSizing: "border-box", margin: "0", padding: "4px 6px", font: "inherit", fontSize: s.tileSize, textAlign: "left", border: "0", borderRadius: "0", cursor: "pointer", overflow: "hidden", display: "flex", flexDirection: "column", alignItems: "flex-start", justifyContent: "flex-start", lineHeight: 1.2, boxShadow: `inset 0 0 0 1px ${s.surface}` },
      "nx-tm-lsm": { padding: "2px 4px", fontSize: s.tileSmall },
      "nx-tm-anim": { transition: "left .28s ease, top .28s ease, width .28s ease, height .28s ease, opacity .2s" },
      "nx-tm-ll": { fontWeight: s.bold, maxWidth: "100%", overflow: "hidden", textOverflow: "ellipsis", display: "-webkit-box", WebkitBoxOrient: "vertical", overflowWrap: "normal", wordBreak: "normal", hyphens: "manual" },
      "nx-tm-lt": { display: "block", maxWidth: "100%", overflowWrap: "normal", wordBreak: "normal" },
      "nx-tm-lw": { display: "inline-block", maxWidth: "100%", verticalAlign: "top", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" },
      "nx-tm-lv": { flex: "none", fontSize: s.tileSmall, opacity: 0.88, maxWidth: "100%", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", display: "block" },
      "nx-tm-focus": { boxShadow: `inset 0 0 0 2px ${s.surface}, inset 0 0 0 4px ${s.text}` },
      "nx-tm-sel": { boxShadow: `inset 0 0 0 2px ${s.surface}, inset 0 0 0 4px ${s.text}`, opacity: 1 },
      "nx-tm-dim": { opacity: 0.45 },
      "nx-tm-none": { background: s.tint, color: s.muted },
      "nx-tm-tip": { position: "absolute", zIndex: 30, width: "max-content", maxWidth: "250px", boxSizing: "border-box", pointerEvents: "none", background: s.text, color: s.surface, borderRadius: s.tileRadius, padding: "6px 10px", fontSize: s.smallSize, fontWeight: "normal", lineHeight: 1.4, textAlign: "left", boxShadow: "0 2px 8px rgba(0,0,0,0.3)" },
      "nx-tm-tip1": { fontWeight: s.bold },
      "nx-tm-legend": { display: "flex", flexWrap: "wrap", alignItems: "center", gap: "4px 16px", marginTop: s.gap, fontSize: s.smallSize, color: s.muted },
      "nx-tm-lg": { display: "inline-flex", alignItems: "center", gap: "6px" },
      "nx-tm-lgcap": { fontWeight: s.bold, color: s.text },
      "nx-tm-sw": { display: "inline-block", width: "12px", height: "12px", borderRadius: "3px", flex: "none" },
      "nx-tm-ramp": { display: "inline-flex", height: "10px", width: "160px", borderRadius: "3px", overflow: "hidden", flex: "none" },
      "nx-tm-rs": { flex: "1 1 0", height: "100%" },
      "nx-tm-note": { marginTop: s.gap, fontSize: s.smallSize, color: s.muted },
      "nx-tm-bar": { display: "flex", flexWrap: "wrap", alignItems: "baseline", justifyContent: "space-between", gap: s.gap, marginTop: s.pad, paddingTop: s.gap, borderTop: `1px solid ${s.border}`, fontWeight: s.bold },
      "nx-tm-clear": { font: "inherit", fontSize: s.smallSize, fontWeight: "normal", color: s.primary, background: "none", border: "0", padding: "2px 4px", cursor: "pointer", textDecoration: "underline" },
      "nx-tm-list": { listStyle: "none", margin: `${s.gap} 0 0`, padding: "0" },
      "nx-tm-item": { display: "flex", alignItems: "center", justifyContent: "space-between", gap: s.gap, padding: "6px 0", borderBottom: `1px solid ${s.border}` },
      "nx-tm-itemtitle": { overflow: "hidden", textOverflow: "ellipsis" },
      "nx-tm-badge": { flex: "none", minWidth: "26px", textAlign: "center", borderRadius: "999px", padding: "1px 8px", fontSize: s.smallSize, fontWeight: s.bold },
      "nx-tm-more": { padding: "6px 0", fontSize: s.smallSize, color: s.muted },
      "nx-tm-empty": { padding: s.gap, color: s.muted, border: `1px dashed ${s.border}`, borderRadius: s.radius },
      "nx-tm-err": { fontSize: s.smallSize, color: s.error }
    };
    // Role colours (rating bands, categories) and their text.
    ROLES.forEach(k => { out["nx-tm-c-" + k] = { background: s[k], color: readable(s[k]) }; });
    // Extra colours for categories beyond the six roles, mixed from the palette.
    const extra = [
      mix(s.primary, s.error, 0.5), mix(s.primary, s.success, 0.5), mix(s.success, s.warning, 0.5),
      mix(s.primary, s.tint, 0.55), mix(s.error, s.tint, 0.5), mix(s.neutral, s.primary, 0.4)
    ];
    extra.forEach((c, i) => { out["nx-tm-x" + (i + 6)] = { background: c, color: readable(c) }; });
    // Scales: from the pale tint (step 0) to the role's full colour (step 10).
    out["nx-tm-r0"] = { background: s.tint, color: readable(s.tint) };
    ROLES.forEach(k => {
      for (let i = 1; i <= STEPS; i++) { const c = mix(s.tint, s[k], i / STEPS); out["nx-tm-r-" + k + "-" + i] = { background: c, color: readable(c) }; }
    });
    return out;
  }
};

skuidModule.exports = styles;
