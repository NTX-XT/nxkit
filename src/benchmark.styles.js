// NX Kit: benchmark bars, styles. Everything comes from the page's design
// system (standard palette and token keys only): highlighted bars in the
// primary colour, the rest neutral, band colours from the palette's roles. Value
// labels sit outside the bars in the text colour, so they read on a light or a
// dark theme whatever the bar colour.

// Palette colour by step (see treemap.styles.js for the formats design systems use).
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
function mix(a, b, t) {
  const x = rgb(a), y = rgb(b); if (!x || !y) return b;
  const h = i => ("0" + Math.round(x[i] + (y[i] - x[i]) * t).toString(16)).slice(-2);
  return "#" + h(0) + h(1) + h(2);
}

const ROLES = ["error", "orange", "warning", "success", "primary", "neutral"];

let styles = {
  getStyleSettingsVariants(themeSettings) {
    const t = themeSettings.getTokens ? themeSettings.getTokens() : {};
    const p = themeSettings.getPalette ? themeSettings.getPalette() : {};
    const base = {
      fontFamily: tok(t, "fontFamily", "primary", "inherit"),
      smallSize: tok(t, "fontSize", "small", "12px"),
      bodySize: tok(t, "fontSize", "body", "14px"),
      titleSize: tok(t, "fontSize", "medium", "16px"),
      labelSize: "13px",
      bold: tok(t, "fontWeight", "bold", 600),
      radius: tok(t, "borderRadius", "primary", "8px"),
      gap: tok(t, "spacing", "s1", "8px"),
      pad: tok(t, "spacing", "s2", "16px"),
      rowH: "30px",
      barH: "18px",
      text: col(p, "neutral", 0, "#2B2F33"),
      muted: col(p, "neutral", 3, "#6B7280"),
      quiet: col(p, "neutral", 5, "#B5BAC2"),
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
    return { default: base, compact: Object.assign({}, base, { labelSize: "12px", smallSize: "11px", rowH: "22px", barH: "12px" }) };
  },

  getStyles(s) {
    const out = {
      "nx-bm": { fontFamily: s.fontFamily, color: s.text, fontSize: s.bodySize, display: "block", width: "100%", maxWidth: "100%", boxSizing: "border-box" },
      "nx-bm-head": { display: "flex", flexWrap: "wrap", alignItems: "flex-start", justifyContent: "space-between", gap: s.gap, marginBottom: s.gap },
      "nx-bm-titles": { minWidth: "0", flex: "1 1 200px" },
      "nx-bm-title": { fontSize: s.titleSize, fontWeight: s.bold, lineHeight: 1.3 },
      "nx-bm-sub": { fontSize: s.smallSize, color: s.muted, marginTop: "2px", lineHeight: 1.4 },
      "nx-bm-btn": { font: "inherit", fontSize: s.smallSize, color: s.text, background: s.surface, border: `1px solid ${s.border}`, borderRadius: "999px", padding: "3px 12px", cursor: "pointer" },
      "nx-bm-chart": { position: "relative", width: "100%" },
      "nx-bm-row": { position: "relative", display: "block", width: "100%" },
      // A bar row: the name column and the track. Rows touch, so reference line segments join up.
      "nx-bm-bar": { display: "flex", alignItems: "stretch", width: "100%", minHeight: s.rowH, margin: "0", padding: "0", border: "0", background: "none", font: "inherit", color: "inherit", textAlign: "left", cursor: "pointer", boxSizing: "border-box", borderRadius: "4px", outline: "none" },
      "nx-bm-static": { cursor: "default" },
      "nx-bm-focus": { boxShadow: `0 0 0 2px ${s.primary}` },
      "nx-bm-name": { flex: "none", boxSizing: "border-box", paddingRight: s.gap, display: "flex", alignItems: "center", justifyContent: "flex-end", textAlign: "right", fontSize: s.labelSize, lineHeight: 1.25, minWidth: "0" },
      "nx-bm-nt": { overflow: "hidden", display: "-webkit-box", WebkitBoxOrient: "vertical", WebkitLineClamp: "2", overflowWrap: "break-word", wordBreak: "normal" },
      "nx-bm-hlname": { fontWeight: s.bold },
      "nx-bm-rank": { color: s.muted, fontWeight: "normal", marginRight: "4px" },
      "nx-bm-track": { position: "relative", flex: "1 1 auto", minWidth: "0", display: "block" },
      "nx-bm-fill": { position: "absolute", top: "50%", height: s.barH, transform: "translateY(-50%)", borderRadius: "0 3px 3px 0", background: s.quiet },
      "nx-bm-neg": { borderRadius: "3px 0 0 3px" },
      "nx-bm-hl": { background: s.primary },
      "nx-bm-hlring": { outline: `2px solid ${s.text}`, outlineOffset: "1px" },
      "nx-bm-sel": { boxShadow: `0 0 0 2px ${s.surface}, 0 0 0 4px ${s.text}` },
      "nx-bm-dim": { opacity: 0.4 },
      "nx-bm-val": { position: "absolute", top: "50%", transform: "translateY(-50%)", paddingLeft: "6px", paddingRight: "3px", background: s.surface, borderRadius: "2px", boxSizing: "border-box", whiteSpace: "normal", fontSize: s.smallSize, color: s.text, lineHeight: 1.2, fontVariantNumeric: "tabular-nums" },
      "nx-bm-valhl": { fontWeight: s.bold },
      "nx-bm-gap": { color: s.muted, fontWeight: "normal", marginLeft: "6px", whiteSpace: "nowrap", display: "inline-block" },
      "nx-bm-zero": { position: "absolute", top: "0", bottom: "0", width: "0", borderLeft: `1px solid ${s.muted}` },
      "nx-bm-ref": { position: "absolute", top: "0", bottom: "0", width: "0", pointerEvents: "none" },
      "nx-bm-ref-avg": { borderLeft: `2px dashed ${s.text}` },
      "nx-bm-ref-med": { borderLeft: `2px dotted ${s.muted}` },
      "nx-bm-ref-tgt": { borderLeft: `2px solid ${s.error}` },
      // The strip above the bars with the line labels.
      "nx-bm-strip": { display: "flex", width: "100%" },
      "nx-bm-striptrack": { position: "relative", flex: "1 1 auto", minWidth: "0" },
      "nx-bm-rl": { position: "absolute", zIndex: 1, background: s.surface, padding: "0 3px", boxSizing: "border-box", whiteSpace: "nowrap", fontSize: s.smallSize, color: s.muted, lineHeight: "16px", height: "16px" },
      "nx-bm-rl-tgt": { color: s.text, fontWeight: s.bold },
      "nx-bm-sep": { display: "flex", width: "100%", minHeight: "18px" },
      "nx-bm-septext": { flex: "1 1 auto", fontSize: s.smallSize, color: s.muted, borderTop: `1px dashed ${s.border}`, marginTop: "8px", paddingTop: "2px" },
      "nx-bm-tip": { position: "absolute", zIndex: 30, top: "100%", marginTop: "2px", width: "max-content", maxWidth: "260px", boxSizing: "border-box", pointerEvents: "none", background: s.text, color: s.surface, borderRadius: "4px", padding: "6px 10px", fontSize: s.smallSize, fontWeight: "normal", lineHeight: 1.4, textAlign: "left", boxShadow: "0 2px 8px rgba(0,0,0,0.3)", whiteSpace: "normal" },
      "nx-bm-tipup": { top: "auto", bottom: "100%", marginTop: "0", marginBottom: "2px" },
      "nx-bm-tipl": { display: "block" },
      "nx-bm-tip1": { display: "block", fontWeight: s.bold },
      "nx-bm-legend": { display: "flex", flexWrap: "wrap", alignItems: "center", gap: "4px 16px", marginTop: s.gap, fontSize: s.smallSize, color: s.muted },
      "nx-bm-lg": { display: "inline-flex", alignItems: "center", gap: "6px" },
      "nx-bm-sw": { display: "inline-block", width: "12px", height: "12px", borderRadius: "3px", flex: "none" },
      "nx-bm-lline": { display: "inline-block", width: "0", height: "14px", flex: "none" },
      "nx-bm-note": { marginTop: s.gap, fontSize: s.smallSize, color: s.muted },
      "nx-bm-selbar": { display: "flex", flexWrap: "wrap", alignItems: "baseline", justifyContent: "space-between", gap: s.gap, marginTop: s.pad, paddingTop: s.gap, borderTop: `1px solid ${s.border}`, fontWeight: s.bold },
      "nx-bm-clear": { font: "inherit", fontSize: s.smallSize, fontWeight: "normal", color: s.primary, background: "none", border: "0", padding: "2px 4px", cursor: "pointer", textDecoration: "underline" },
      "nx-bm-list": { listStyle: "none", margin: `${s.gap} 0 0`, padding: "0" },
      "nx-bm-item": { padding: "6px 0", borderBottom: `1px solid ${s.border}`, overflow: "hidden", textOverflow: "ellipsis" },
      "nx-bm-more": { padding: "6px 0", fontSize: s.smallSize, color: s.muted },
      "nx-bm-empty": { padding: s.gap, color: s.muted, border: `1px dashed ${s.border}`, borderRadius: s.radius },
      "nx-bm-err": { fontSize: s.smallSize, color: s.error }
    };
    // Band colours (fills and legend swatches).
    ROLES.forEach(k => { out["nx-bm-c-" + k] = { background: k === "neutral" ? s.quiet : s[k] }; });
    out["nx-bm-c-hlsw"] = { background: s.primary };
    out["nx-bm-c-othsw"] = { background: s.quiet };
    // Line keys in the legend.
    out["nx-bm-lk-avg"] = { borderLeft: `2px dashed ${s.text}` };
    out["nx-bm-lk-med"] = { borderLeft: `2px dotted ${s.muted}` };
    out["nx-bm-lk-tgt"] = { borderLeft: `2px solid ${s.error}` };
    // The selected bar's row gets a faint wash of the primary colour.
    out["nx-bm-rowsel"] = { background: mix(s.surface, s.primary, 0.08) };
    return out;
  }
};

skuidModule.exports = styles;
