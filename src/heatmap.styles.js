// NX Kit: risk heat map, styles. Everything comes from the page's design system
// (standard palette and token keys only). Band colours are the palette's error,
// orange, warning and success; the text on each is picked for contrast, so the
// matrix reads on a light or a dark theme.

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

// Relative luminance of a colour string (#rgb, #rrggbb or rgb()), or null.
function lum(c) {
  let r, g, b, m;
  c = String(c || "").trim();
  if ((m = /^#([0-9a-f]{3})$/i.exec(c))) { r = parseInt(m[1][0] + m[1][0], 16); g = parseInt(m[1][1] + m[1][1], 16); b = parseInt(m[1][2] + m[1][2], 16); }
  else if ((m = /^#([0-9a-f]{6})/i.exec(c))) { r = parseInt(m[1].slice(0, 2), 16); g = parseInt(m[1].slice(2, 4), 16); b = parseInt(m[1].slice(4, 6), 16); }
  else if ((m = /^rgba?\(\s*(\d+)[ ,]+(\d+)[ ,]+(\d+)/i.exec(c))) { r = +m[1]; g = +m[2]; b = +m[3]; }
  else return null;
  const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}
// White or near-black, whichever reads better on the background.
function readable(bg) {
  const L = lum(bg); if (L == null) return "#FFFFFF";
  return 1.05 / (L + 0.05) >= (L + 0.05) / 0.06 ? "#FFFFFF" : "#1A1A1A";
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
      cellSize: "16px",
      bold: tok(t, "fontWeight", "bold", 600),
      radius: tok(t, "borderRadius", "primary", "8px"),
      cellRadius: "4px",
      gap: tok(t, "spacing", "s1", "8px"),
      pad: tok(t, "spacing", "s2", "16px"),
      cellGap: "3px",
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
    // Compact: smaller type and tighter cells.
    return { default: base, compact: Object.assign({}, base, { cellSize: "13px", bodySize: base.smallSize, cellGap: "2px" }) };
  },

  getStyles(s) {
    const roles = ["error", "orange", "warning", "success", "primary", "neutral"];
    const out = {
      "nx-hm": { fontFamily: s.fontFamily, color: s.text, fontSize: s.bodySize, display: "inline-block", maxWidth: "100%", boxSizing: "border-box" },
      "nx-hm-head": { display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: s.gap, marginBottom: s.gap },
      "nx-hm-title": { fontSize: s.titleSize, fontWeight: s.bold },
      "nx-hm-seg": { display: "inline-flex", border: `1px solid ${s.border}`, borderRadius: "999px", overflow: "hidden" },
      "nx-hm-segbtn": { font: "inherit", fontSize: s.smallSize, padding: "3px 12px", border: "0", background: s.surface, color: s.text, cursor: "pointer" },
      "nx-hm-segon": { font: "inherit", fontSize: s.smallSize, padding: "3px 12px", border: "0", background: s.primary, color: readable(s.primary), fontWeight: s.bold, cursor: "pointer" },
      "nx-hm-grid": { display: "grid", columnGap: s.cellGap, rowGap: s.cellGap, alignItems: "stretch" },
      "nx-hm-ytitle": { writingMode: "vertical-rl", transform: "rotate(180deg)", textAlign: "center", alignSelf: "center", justifySelf: "center", fontSize: s.smallSize, fontWeight: s.bold, color: s.muted, letterSpacing: "0.04em", textTransform: "uppercase" },
      "nx-hm-xtitle": { textAlign: "center", fontSize: s.smallSize, fontWeight: s.bold, color: s.muted, letterSpacing: "0.04em", textTransform: "uppercase", paddingTop: "2px" },
      "nx-hm-lvl": { display: "flex", flexDirection: "column", alignItems: "flex-end", justifyContent: "center", textAlign: "right", paddingRight: "6px", minWidth: "24px", color: s.muted, fontSize: s.smallSize, lineHeight: 1.15 },
      "nx-hm-lvlx": { display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "flex-start", textAlign: "center", color: s.muted, fontSize: s.smallSize, lineHeight: 1.15, paddingTop: "4px", overflowWrap: "break-word" },
      "nx-hm-lvlnum": { fontWeight: s.bold, color: s.text },
      "nx-hm-wrap": { position: "relative", display: "flex" },
      "nx-hm-cell": { font: "inherit", fontSize: s.cellSize, fontWeight: s.bold, width: "100%", height: "100%", minHeight: "40px", padding: "0", border: "0", borderRadius: s.cellRadius, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", boxSizing: "border-box" },
      "nx-hm-zero": { opacity: 0.45 },
      "nx-hm-sel": { boxShadow: `0 0 0 2px ${s.surface}, 0 0 0 4px ${s.text}`, opacity: 1 },
      "nx-hm-tip": { position: "absolute", bottom: "calc(100% + 6px)", left: "50%", transform: "translateX(-50%)", zIndex: 20, whiteSpace: "nowrap", pointerEvents: "none", background: s.text, color: s.surface, borderRadius: s.cellRadius, padding: "6px 10px", fontSize: s.smallSize, fontWeight: "normal", lineHeight: 1.35, textAlign: "left", boxShadow: "0 2px 8px rgba(0,0,0,0.3)" },
      "nx-hm-tipbelow": { bottom: "auto", top: "calc(100% + 6px)" },
      "nx-hm-tip1": { fontWeight: s.bold },
      "nx-hm-legend": { display: "flex", flexWrap: "wrap", gap: "4px 16px", marginTop: s.gap, fontSize: s.smallSize, color: s.muted },
      "nx-hm-lg": { display: "inline-flex", alignItems: "center", gap: "6px" },
      "nx-hm-sw": { display: "inline-block", width: "12px", height: "12px", borderRadius: "3px" },
      "nx-hm-note": { marginTop: s.gap, fontSize: s.smallSize, color: s.muted },
      "nx-hm-bar": { display: "flex", flexWrap: "wrap", alignItems: "baseline", justifyContent: "space-between", gap: s.gap, marginTop: s.pad, paddingTop: s.gap, borderTop: `1px solid ${s.border}`, fontWeight: s.bold },
      "nx-hm-clear": { font: "inherit", fontSize: s.smallSize, fontWeight: "normal", color: s.primary, background: "none", border: "0", padding: "2px 4px", cursor: "pointer", textDecoration: "underline" },
      "nx-hm-list": { listStyle: "none", margin: `${s.gap} 0 0`, padding: "0" },
      "nx-hm-item": { display: "flex", alignItems: "center", justifyContent: "space-between", gap: s.gap, padding: "6px 0", borderBottom: `1px solid ${s.border}` },
      "nx-hm-itemtitle": { overflow: "hidden", textOverflow: "ellipsis" },
      "nx-hm-badge": { flex: "none", minWidth: "26px", textAlign: "center", borderRadius: "999px", padding: "1px 8px", fontSize: s.smallSize, fontWeight: s.bold },
      "nx-hm-more": { padding: "6px 0", fontSize: s.smallSize, color: s.muted },
      "nx-hm-empty": { padding: s.gap, color: s.muted, border: `1px dashed ${s.border}`, borderRadius: s.radius },
      "nx-hm-err": { fontSize: s.smallSize, color: s.error }
    };
    roles.forEach(k => { out["nx-hm-c-" + k] = { background: s[k], color: readable(s[k]) }; });
    return out;
  }
};

skuidModule.exports = styles;
