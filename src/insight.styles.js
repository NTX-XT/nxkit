// NX Kit: insight card, styles. Everything comes from the page's design system
// (standard palette and token keys only). The status chip carries its words on a
// neutral tint with a coloured dot and border, so it reads on a light or a dark
// theme and never relies on colour alone; warning amber is never used as text.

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

let styles = {
  getStyleSettingsVariants(themeSettings) {
    const t = themeSettings.getTokens ? themeSettings.getTokens() : {};
    const p = themeSettings.getPalette ? themeSettings.getPalette() : {};
    const base = {
      fontFamily: tok(t, "fontFamily", "primary", "inherit"),
      smallSize: tok(t, "fontSize", "small", "12px"),
      bodySize: tok(t, "fontSize", "body", "14px"),
      headSize: "20px",
      bigSize: "34px",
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
      error: col(p, "error", null, "#C62828"),
      warning: col(p, "warning", null, "#E0A800"),
      success: col(p, "success", null, "#2E7D32")
    };
    return { default: base };
  },

  getStyles(s) {
    const chip = { display: "inline-flex", alignItems: "center", gap: "6px", flex: "none", whiteSpace: "nowrap", fontSize: s.smallSize, fontWeight: s.bold, lineHeight: 1.3, color: s.text, background: s.tint, borderRadius: "999px", padding: "3px 10px 3px 8px", border: `1px solid ${s.border}`, verticalAlign: "middle" };
    return {
      "nx-in": { fontFamily: s.fontFamily, color: s.text, fontSize: s.bodySize, display: "block", width: "100%", maxWidth: "100%", boxSizing: "border-box" },
      "nx-in-card": { background: s.surface, border: `1px solid ${s.border}`, borderRadius: s.radius, padding: s.pad },
      "nx-in-banner": { background: mix(s.surface, s.primary, 0.08), borderLeft: `4px solid ${s.primary}`, borderRadius: s.radius, padding: `12px ${s.pad}` },
      "nx-in-inline": { display: "block" },
      "nx-in-top": { display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: s.gap, flexWrap: "wrap" },
      "nx-in-main": { flex: "1 1 240px", minWidth: "0" },
      "nx-in-brow": { display: "flex", alignItems: "center", gap: `${s.gap} ${s.pad}`, flexWrap: "wrap" },
      "nx-in-kicker": { fontSize: s.smallSize, fontWeight: s.bold, color: s.muted, textTransform: "uppercase", letterSpacing: "0.04em", marginBottom: "4px" },
      "nx-in-head": { margin: "0", fontSize: s.headSize, fontWeight: s.bold, lineHeight: 1.35, color: s.text, overflowWrap: "break-word" },
      "nx-in-headb": { fontSize: "17px" },
      "nx-in-headi": { display: "inline", margin: "0", fontSize: "inherit", fontWeight: "normal", lineHeight: 1.5, color: s.text },
      "nx-in-fig": { fontWeight: s.bold },
      "nx-in-figc": { color: s.primary },
      "nx-in-plain": { fontWeight: "inherit" },
      "nx-in-meta": { display: "flex", alignItems: "flex-end", gap: `${s.gap} 24px`, flexWrap: "wrap", marginTop: "12px" },
      "nx-in-bigwrap": { display: "flex", flexDirection: "column", minWidth: "0" },
      "nx-in-big": { fontSize: s.bigSize, fontWeight: s.bold, lineHeight: 1.1, color: s.text, fontVariantNumeric: "tabular-nums", overflowWrap: "anywhere" },
      "nx-in-bigb": { fontSize: "28px" },
      "nx-in-biglabel": { fontSize: s.smallSize, color: s.muted, marginTop: "2px" },
      "nx-in-btrend": { marginTop: "4px" },
      "nx-in-trend": { display: "inline-flex", alignItems: "baseline", gap: "6px", fontSize: s.smallSize, color: s.muted },
      "nx-in-arrow": { fontSize: "11px" },
      "nx-in-good": { color: s.success },
      "nx-in-bad": { color: s.error },
      "nx-in-flat": { color: s.muted },
      "nx-in-chip": chip,
      "nx-in-chipi": Object.assign({}, chip, { marginLeft: "8px", padding: "1px 8px 1px 6px" }),
      "nx-in-dot": { display: "inline-block", width: "9px", height: "9px", borderRadius: "50%", flex: "none" },
      "nx-in-rag-green": { borderColor: s.success },
      "nx-in-rag-amber": { borderColor: s.warning },
      "nx-in-rag-red": { borderColor: s.error },
      "nx-in-dot-green": { background: s.success },
      "nx-in-dot-amber": { background: s.warning },
      "nx-in-dot-red": { background: s.error },
      "nx-in-source": { marginTop: "12px", fontSize: s.smallSize, color: s.muted },
      "nx-in-sourcei": { marginLeft: "8px", fontSize: s.smallSize, color: s.muted },
      "nx-in-sep": { margin: "0 6px" },
      "nx-in-empty": { color: s.muted },
      "nx-in-err": { fontSize: s.smallSize, color: s.error }
    };
  }
};

skuidModule.exports = styles;
