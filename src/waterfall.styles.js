// NX Kit: waterfall chart, styles. Everything comes from the page's design system
// (standard palette and token keys only), so the chart reads on a light or a dark
// theme. Bars carry no text: values and labels sit beside them in the text colour.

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
// t of the way from colour a to colour b (hex out). Unreadable colours give a.
function mix(a, b, t) {
  const x = rgb(a), y = rgb(b); if (!x || !y) return a;
  const h = i => ("0" + Math.round(x[i] + (y[i] - x[i]) * t).toString(16)).slice(-2);
  return "#" + h(0) + h(1) + h(2);
}

const ROLES = ["success", "error", "primary", "neutral", "orange", "warning"];

let styles = {
  getStyleSettingsVariants(themeSettings) {
    const t = themeSettings.getTokens ? themeSettings.getTokens() : {};
    const p = themeSettings.getPalette ? themeSettings.getPalette() : {};
    const base = {
      fontFamily: tok(t, "fontFamily", "primary", "inherit"),
      smallSize: tok(t, "fontSize", "small", "12px"),
      bodySize: tok(t, "fontSize", "body", "14px"),
      titleSize: tok(t, "fontSize", "medium", "16px"),
      // Chart type is fixed in px: the component measures labels at these sizes to keep them apart.
      chartSize: "12px",
      bold: tok(t, "fontWeight", "bold", 600),
      radius: tok(t, "borderRadius", "primary", "8px"),
      barRadius: "2px",
      gap: tok(t, "spacing", "s1", "8px"),
      pad: tok(t, "spacing", "s2", "16px"),
      text: col(p, "neutral", 0, "#2B2F33"),
      muted: col(p, "neutral", 3, "#6B7280"),
      line: col(p, "neutral", 4, "#8A909A"),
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
    return { default: base, compact: Object.assign({}, base, { chartSize: "11px", smallSize: "11px", titleSize: tok(t, "fontSize", "body", "14px") }) };
  },

  getStyles(s) {
    const out = {
      "nx-wf": { fontFamily: s.fontFamily, color: s.text, fontSize: s.bodySize, display: "block", width: "100%", maxWidth: "100%", boxSizing: "border-box" },
      "nx-wf-head": { display: "flex", flexWrap: "wrap", alignItems: "flex-start", justifyContent: "space-between", gap: s.gap, marginBottom: s.gap },
      "nx-wf-heads": { display: "flex", flexDirection: "column", gap: "2px", minWidth: "0" },
      "nx-wf-title": { fontSize: s.titleSize, fontWeight: s.bold },
      "nx-wf-sub": { fontSize: s.smallSize, color: s.muted },
      "nx-wf-btn": { font: "inherit", fontSize: s.smallSize, color: s.text, background: s.surface, border: `1px solid ${s.border}`, borderRadius: "999px", padding: "3px 12px", cursor: "pointer", flex: "none" },
      "nx-wf-axlabel": { fontSize: s.chartSize, color: s.muted, margin: "0 0 4px" },
      "nx-wf-chart": { position: "relative", width: "100%", boxSizing: "border-box", fontSize: s.chartSize, lineHeight: 1.25 },
      "nx-wf-grid": { position: "absolute", boxSizing: "border-box", pointerEvents: "none", borderColor: s.border, borderStyle: "solid", borderWidth: "0" },
      "nx-wf-zero": { position: "absolute", boxSizing: "border-box", pointerEvents: "none", background: s.line },
      "nx-wf-tick": { position: "absolute", color: s.muted, whiteSpace: "nowrap", pointerEvents: "none" },
      "nx-wf-conn": { position: "absolute", boxSizing: "border-box", pointerEvents: "none", borderColor: s.line, borderStyle: "dashed", borderWidth: "0" },
      "nx-wf-bar": { position: "absolute", boxSizing: "border-box", margin: "0", padding: "0", border: "0", borderRadius: s.barRadius, cursor: "pointer", font: "inherit", minWidth: "1px", minHeight: "1px", outline: "none" },
      "nx-wf-tot": { cursor: "default" },
      "nx-wf-focus": { boxShadow: `0 0 0 2px ${s.surface}, 0 0 0 4px ${s.text}` },
      "nx-wf-sel": { boxShadow: `0 0 0 2px ${s.surface}, 0 0 0 4px ${s.text}` },
      "nx-wf-dim": { opacity: 0.4 },
      "nx-wf-val": { position: "absolute", whiteSpace: "nowrap", pointerEvents: "none", color: s.text, fontVariantNumeric: "tabular-nums" },
      "nx-wf-valt": { fontWeight: s.bold },
      "nx-wf-lbl": { position: "absolute", color: s.text, pointerEvents: "none", overflow: "hidden", boxSizing: "border-box" },
      "nx-wf-lblw": { textAlign: "center", display: "-webkit-box", WebkitBoxOrient: "vertical", WebkitLineClamp: "2", overflowWrap: "normal", wordBreak: "normal", textOverflow: "ellipsis" },
      "nx-wf-lblr": { whiteSpace: "nowrap", textOverflow: "ellipsis", textAlign: "right" },
      "nx-wf-lblh": { whiteSpace: "nowrap", textOverflow: "ellipsis", textAlign: "right" },
      "nx-wf-lbltot": { fontWeight: s.bold },
      "nx-wf-tip": { position: "absolute", zIndex: 30, width: "max-content", maxWidth: "240px", boxSizing: "border-box", pointerEvents: "none", background: s.text, color: s.surface, borderRadius: "4px", padding: "6px 10px", fontSize: s.smallSize, lineHeight: 1.4, textAlign: "left", boxShadow: "0 2px 8px rgba(0,0,0,0.3)" },
      "nx-wf-tip1": { fontWeight: s.bold },
      "nx-wf-legend": { display: "flex", flexWrap: "wrap", alignItems: "center", gap: "4px 16px", marginTop: s.gap, fontSize: s.smallSize, color: s.muted },
      "nx-wf-lg": { display: "inline-flex", alignItems: "center", gap: "6px" },
      "nx-wf-sw": { display: "inline-block", width: "12px", height: "12px", borderRadius: "3px", flex: "none" },
      "nx-wf-note": { marginTop: s.gap, fontSize: s.smallSize, color: s.muted },
      "nx-wf-bar2": { display: "flex", flexWrap: "wrap", alignItems: "baseline", justifyContent: "space-between", gap: s.gap, marginTop: s.pad, paddingTop: s.gap, borderTop: `1px solid ${s.border}`, fontWeight: s.bold },
      "nx-wf-clear": { font: "inherit", fontSize: s.smallSize, fontWeight: "normal", color: s.primary, background: "none", border: "0", padding: "2px 4px", cursor: "pointer", textDecoration: "underline" },
      "nx-wf-list": { listStyle: "none", margin: `${s.gap} 0 0`, padding: "0" },
      "nx-wf-item": { display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: s.gap, padding: "6px 0", borderBottom: `1px solid ${s.border}` },
      "nx-wf-itemtitle": { overflow: "hidden", textOverflow: "ellipsis", minWidth: "0" },
      "nx-wf-itemdetail": { flex: "none", color: s.muted, fontSize: s.smallSize },
      "nx-wf-more": { padding: "6px 0", fontSize: s.smallSize, color: s.muted },
      "nx-wf-empty": { padding: s.gap, color: s.muted, border: `1px dashed ${s.border}`, borderRadius: s.radius },
      "nx-wf-err": { fontSize: s.smallSize, color: s.error, marginTop: "4px" }
    };
    // Bar colours: the role, and a lighter (on dark themes, deeper) version for subtotals.
    ROLES.forEach(k => {
      out["nx-wf-c-" + k] = { background: s[k] };
      out["nx-wf-s-" + k] = { background: mix(s[k], s.surface, 0.4), boxShadow: `inset 0 0 0 1px ${s[k]}` };
    });
    return out;
  }
};

skuidModule.exports = styles;
