// NX Kit: funnel, styles. Everything comes from the page's design system (standard
// palette and token keys only). Stage colours are a palette role in steps from the
// full colour towards the page's own background (strongest at the first stage), or a
// role per stage, so the funnel reads on a light or a dark theme. The text on a
// coloured stage box is picked for contrast.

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
const STEPS = 10; // gradient steps: 0 is the full colour, 9 the palest

let styles = {
  getStyleSettingsVariants(themeSettings) {
    const t = themeSettings.getTokens ? themeSettings.getTokens() : {};
    const p = themeSettings.getPalette ? themeSettings.getPalette() : {};
    const text = col(p, "neutral", 0, "#2B2F33");
    const surface = col(p, "white", null, "#FFFFFF");
    // The colour the steps fade towards. If the theme's text and surface do not contrast
    // (a dark theme that keeps a white "white"), fade towards the opposite of the text.
    let ground = surface;
    if (contrast(text, surface) < 3) ground = (lum(text) || 0) > 0.4 ? "#1B1F27" : "#FFFFFF";
    const base = {
      fontFamily: tok(t, "fontFamily", "primary", "inherit"),
      smallSize: tok(t, "fontSize", "small", "12px"),
      bodySize: tok(t, "fontSize", "body", "14px"),
      titleSize: tok(t, "fontSize", "medium", "16px"),
      bigSize: "18px",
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
    return { default: base, compact: Object.assign({}, base, { smallSize: "11px", bodySize: "13px", bigSize: "15px" }) };
  },

  getStyles(s) {
    const dropBg = mix(s.error, s.ground, 0.16);
    const out = {
      "nx-fn": { fontFamily: s.fontFamily, color: s.text, fontSize: s.bodySize, display: "block", width: "100%", maxWidth: "100%", boxSizing: "border-box", position: "relative" },
      "nx-fn-head": { display: "flex", flexWrap: "wrap", alignItems: "flex-start", justifyContent: "space-between", gap: s.gap, marginBottom: s.gap },
      "nx-fn-titles": { display: "flex", flexDirection: "column", gap: "2px", minWidth: "0" },
      "nx-fn-title": { fontSize: s.titleSize, fontWeight: s.bold },
      "nx-fn-sub": { fontSize: s.smallSize, color: s.muted },
      "nx-fn-btn": { font: "inherit", fontSize: s.smallSize, color: s.text, background: s.surface, border: `1px solid ${s.border}`, borderRadius: "999px", padding: "3px 12px", cursor: "pointer" },
      "nx-fn-body": { position: "relative", width: "100%", boxSizing: "border-box" },
      "nx-fn-row": { display: "grid", alignItems: "center", width: "100%", boxSizing: "border-box", margin: "0", padding: "0", font: "inherit", color: s.text, textAlign: "left", background: "none", border: "0", borderRadius: "6px", cursor: "pointer", outline: "none" },
      "nx-fn-name": { textAlign: "right", paddingRight: "10px", fontWeight: s.bold, overflow: "hidden", minWidth: "0", lineHeight: 1.2, display: "-webkit-box", WebkitBoxOrient: "vertical", WebkitLineClamp: "2", overflowWrap: "anywhere" },
      "nx-fn-shape": { position: "relative", display: "flex", justifyContent: "center", alignItems: "center", minWidth: "0" },
      "nx-fn-svg": { display: "block", overflow: "visible" },
      "nx-fn-barfill": { borderRadius: "4px", minWidth: "3px" },
      "nx-fn-met": { display: "flex", flexDirection: "column", justifyContent: "center", paddingLeft: "10px", minWidth: "0", lineHeight: 1.2 },
      "nx-fn-val": { fontWeight: s.bold, fontSize: s.bodySize, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" },
      "nx-fn-pct": { fontSize: s.smallSize, color: s.muted, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" },
      "nx-fn-focus": { boxShadow: `0 0 0 2px ${s.text}` },
      "nx-fn-sel": { background: s.tint, boxShadow: `inset 3px 0 0 ${s.text}` },
      "nx-fn-dim": { opacity: 0.45 },
      "nx-fn-conv": { display: "grid", alignItems: "center", width: "100%", boxSizing: "border-box", padding: "2px 0" },
      "nx-fn-pill": { justifySelf: "center", textAlign: "center", fontSize: s.smallSize, color: s.muted, background: s.tint, borderRadius: "999px", padding: "1px 10px", lineHeight: 1.5, maxWidth: "100%", boxSizing: "border-box" },
      "nx-fn-drop": { color: s.text, background: dropBg, fontWeight: s.bold, boxShadow: `inset 0 0 0 1px ${s.error}` },
      "nx-fn-strips": { display: "flex", flexDirection: "column", gap: s.gap },
      "nx-fn-strip": { display: "flex", alignItems: "stretch", width: "100%" },
      "nx-fn-cell": { display: "flex", alignItems: "stretch", flex: "1 1 0", minWidth: "0" },
      "nx-fn-boxfill": { flex: "1 1 0" },
      "nx-fn-pw": { whiteSpace: "nowrap", display: "inline-block" },
      "nx-fn-box": { flex: "1 1 0", minWidth: "0", boxSizing: "border-box", margin: "0", padding: "8px 10px", font: "inherit", textAlign: "left", border: "0", borderRadius: "6px", cursor: "pointer", display: "flex", flexDirection: "column", gap: "2px", outline: "none", lineHeight: 1.25, overflow: "hidden" },
      "nx-fn-boxsm": { padding: "5px 8px" },
      "nx-fn-bname": { fontWeight: s.bold, fontSize: s.smallSize, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" },
      "nx-fn-bval": { fontWeight: s.bold, fontSize: s.bigSize, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" },
      "nx-fn-bpct": { fontSize: s.smallSize, opacity: 0.9, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" },
      "nx-fn-boxfocus": { boxShadow: `0 0 0 2px ${s.ground}, 0 0 0 4px ${s.text}` },
      "nx-fn-boxsel": { boxShadow: `0 0 0 2px ${s.ground}, 0 0 0 4px ${s.text}` },
      "nx-fn-link": { flex: "0 0 auto", width: "64px", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "2px", fontSize: s.smallSize, color: s.muted, textAlign: "center", lineHeight: 1.2, padding: "0 2px", boxSizing: "border-box" },
      "nx-fn-linksm": { width: "50px" },
      "nx-fn-arrow": { fontSize: s.bigSize, lineHeight: 1, color: s.muted },
      "nx-fn-linkdrop": { color: s.text, fontWeight: s.bold, background: dropBg, borderRadius: "6px", boxShadow: `inset 0 0 0 1px ${s.error}`, padding: "2px" },
      "nx-fn-lostbox": { display: "flex", flexWrap: "wrap", alignItems: "center", gap: "6px 8px", marginTop: s.gap, fontSize: s.smallSize, color: s.muted },
      "nx-fn-lostcap": { fontWeight: s.bold, color: s.text },
      "nx-fn-lostbtn": { font: "inherit", fontSize: s.smallSize, color: s.text, background: "none", border: `1px dashed ${s.muted}`, borderRadius: "999px", padding: "2px 10px", cursor: "pointer", outline: "none" },
      "nx-fn-lostsel": { background: s.tint, borderStyle: "solid", fontWeight: s.bold },
      "nx-fn-tip": { position: "absolute", zIndex: 30, width: "max-content", maxWidth: "260px", boxSizing: "border-box", pointerEvents: "none", background: s.text, color: s.surface, borderRadius: "4px", padding: "6px 10px", fontSize: s.smallSize, fontWeight: "normal", lineHeight: 1.4, textAlign: "left", boxShadow: "0 2px 8px rgba(0,0,0,0.3)" },
      "nx-fn-note": { marginTop: s.gap, fontSize: s.smallSize, color: s.muted },
      "nx-fn-bar": { display: "flex", flexWrap: "wrap", alignItems: "baseline", justifyContent: "space-between", gap: s.gap, marginTop: s.pad, paddingTop: s.gap, borderTop: `1px solid ${s.border}`, fontWeight: s.bold },
      "nx-fn-clear": { font: "inherit", fontSize: s.smallSize, fontWeight: "normal", color: s.primary, background: "none", border: "0", padding: "2px 4px", cursor: "pointer", textDecoration: "underline" },
      "nx-fn-list": { listStyle: "none", margin: `${s.gap} 0 0`, padding: "0" },
      "nx-fn-item": { display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: s.gap, padding: "6px 0", borderBottom: `1px solid ${s.border}` },
      "nx-fn-itemtitle": { overflow: "hidden", textOverflow: "ellipsis", minWidth: "0" },
      "nx-fn-itemdetail": { flex: "none", color: s.muted, fontSize: s.smallSize },
      "nx-fn-more": { padding: "6px 0", fontSize: s.smallSize, color: s.muted },
      "nx-fn-empty": { padding: s.gap, color: s.muted, border: `1px dashed ${s.border}`, borderRadius: s.radius },
      "nx-fn-err": { fontSize: s.smallSize, color: s.error }
    };
    // A colour works as a box background, a bar and an SVG fill, with contrasting text.
    const paint = c => ({ background: c, fill: c, color: readable(c) });
    ROLES.forEach(k => {
      out["nx-fn-c-" + k] = paint(s[k]);
      for (let i = 0; i < STEPS; i++) out["nx-fn-g-" + k + "-" + i] = paint(mix(s[k], s.ground, 1 - i * 0.07));
    });
    return out;
  }
};

skuidModule.exports = styles;
