// NX Kit: timeline, styles from the page's design system.
// Variants: default, subtle (lighter markers and no card borders), bold
// (filled markers and stronger rail), flat (no outer frame).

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
// WCAG relative luminance, to pick white or dark text on a filled marker.
function lum(hex) {
  const m = /^#?([0-9a-f]{6})$/i.exec(String(hex || "").trim()); if (!m) return 0.2;
  const n = parseInt(m[1], 16), c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}
function onColour(bg, light, dark) { const L = lum(bg); return (1.05 / (L + 0.05)) >= ((L + 0.05) / (lum(dark) + 0.05)) ? light : dark; }

let styles = {
  getStyleSettingsVariants(themeSettings) {
    const t = themeSettings.getTokens ? themeSettings.getTokens() : {};
    const p = themeSettings.getPalette ? themeSettings.getPalette() : {};
    const base = {
      fontFamily: tok(t, "fontFamily", "primary", "inherit"),
      smallSize: tok(t, "fontSize", "small", "12px"),
      bodySize: tok(t, "fontSize", "body", "14px"),
      titleSize: tok(t, "fontSize", "medium", "16px"),
      bold: tok(t, "fontWeight", "bold", 600),
      radius: tok(t, "borderRadius", "primary", "8px"),
      gap: tok(t, "spacing", "s1", "8px"),
      pad: tok(t, "spacing", "s2", "16px"),
      text: col(p, "neutral", 0, "#2B2F33"),
      muted: col(p, "neutral", 3, "#6B7280"),
      border: col(p, "neutral", 6, "#E5E7EB"),
      surface: col(p, "white", null, "#FFFFFF"),
      tint: col(p, "neutral", 7, "#F7F8F9"),
      primary: col(p, "primary", null, "#1F4E79"),
      success: col(p, "success", null, "#2E7D32"),
      warning: col(p, "warning", null, "#B26A00"),
      error: col(p, "error", null, "#C62828"),
      neutral: col(p, "neutral", 4, "#8B8E94"),
      rail: 2, marker: 22, filled: true, cardBorder: true, frame: true
    };
    return {
      default: base,
      subtle: Object.assign({}, base, { filled: false, cardBorder: false, rail: 1, marker: 14 }),
      bold: Object.assign({}, base, { rail: 3, marker: 28 }),
      flat: Object.assign({}, base, { frame: false })
    };
  },

  getStyles(s) {
    const m = s.marker, half = Math.round(m / 2);
    const out = {
      "nx-tl": Object.assign({ fontFamily: s.fontFamily, fontSize: s.bodySize, color: s.text, boxSizing: "border-box" },
        s.frame ? { background: s.surface, border: `1px solid ${s.border}`, borderRadius: s.radius, padding: s.pad } : {}),
      "nx-tl-title": { fontSize: s.titleSize, fontWeight: s.bold, margin: `0 0 ${s.pad}` },
      "nx-tl-scroll": { overflowY: "auto" },
      "nx-tl-day": { fontSize: s.smallSize, fontWeight: s.bold, color: s.muted, textTransform: "uppercase", letterSpacing: "0.04em", margin: `${s.gap} 0` },
      "nx-tl-name": { fontWeight: s.bold },
      "nx-tl-link": { fontWeight: s.bold, color: s.primary, textDecoration: "none" },
      "nx-tl-meta": { fontSize: s.smallSize, color: s.muted, marginTop: "2px" },
      "nx-tl-detail": { marginTop: "4px", lineHeight: 1.45, whiteSpace: "pre-wrap" },
      "nx-tl-more": { background: "none", border: "none", color: s.primary, cursor: "pointer", fontFamily: s.fontFamily, fontSize: s.smallSize, padding: `${s.gap} 0 0` },
      "nx-tl-empty": { color: s.muted, fontSize: s.smallSize },
      "nx-tl-err": { color: s.error, fontSize: s.smallSize },
      // Marker (dot or icon in a circle).
      "nx-tl-mk": { width: m + "px", height: m + "px", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: Math.max(10, m - 10) + "px", fontWeight: s.bold, lineHeight: 1, boxSizing: "border-box", flex: "0 0 auto", background: s.surface },

      // Vertical rail: marker column + content.
      "nx-tl-v": { position: "relative" },
      "nx-tl-v-item": { display: "flex", gap: s.pad, position: "relative", paddingBottom: s.pad },
      "nx-tl-v-line": { position: "absolute", left: (half - Math.floor(s.rail / 2)) + "px", top: m + "px", bottom: 0, width: s.rail + "px", background: s.border },
      "nx-tl-v-body": { flex: 1, minWidth: 0, paddingTop: Math.max(0, half - 10) + "px" },

      // Alternating: centre line, items left and right.
      "nx-tl-a": { position: "relative" },
      "nx-tl-a-line": { position: "absolute", left: "50%", top: 0, bottom: 0, width: s.rail + "px", marginLeft: -Math.floor(s.rail / 2) + "px", background: s.border },
      "nx-tl-a-item": { display: "grid", gridTemplateColumns: `1fr ${m}px 1fr`, columnGap: s.pad, alignItems: "start", paddingBottom: s.pad, position: "relative" },
      "nx-tl-a-left": { textAlign: "right" },
      "nx-tl-a-right": { textAlign: "left" },
      "nx-tl-a-mk": { position: "relative", zIndex: 1 },

      // Cards: stacked cards with a coloured left edge.
      "nx-tl-c-item": { borderRadius: s.radius, padding: `${s.gap} ${s.pad}`, marginBottom: s.gap, background: s.cardBorder ? s.surface : s.tint, border: s.cardBorder ? `1px solid ${s.border}` : "none", borderLeftWidth: "4px", borderLeftStyle: "solid" },
      "nx-tl-c-head": { display: "flex", justifyContent: "space-between", gap: s.gap, alignItems: "baseline" },

      // Compact: one line per event.
      "nx-tl-k-item": { display: "grid", gridTemplateColumns: "auto 1fr auto", gap: s.gap, alignItems: "center", padding: "4px 0", borderBottom: `1px solid ${s.border}` },
      "nx-tl-k-dot": { width: "10px", height: "10px", borderRadius: "50%" },
      "nx-tl-k-when": { fontSize: s.smallSize, color: s.muted, whiteSpace: "nowrap" },

      // Horizontal strip.
      "nx-tl-h": { overflowX: "auto", paddingBottom: s.gap },
      "nx-tl-h-track": { display: "flex", position: "relative", minWidth: "min-content" },
      "nx-tl-h-line": { position: "absolute", left: 0, right: 0, top: half + "px", height: s.rail + "px", background: s.border },
      "nx-tl-h-item": { width: "180px", flex: "0 0 180px", paddingRight: s.pad, position: "relative" },
      "nx-tl-h-body": { marginTop: s.gap, fontSize: s.smallSize }
    };
    // Per-colour classes: marker (filled or outlined), card edge, compact dot.
    ["primary", "success", "warning", "error", "neutral"].forEach(k => {
      const c = s[k];
      out["nx-tl-mk-" + k] = s.filled ? { background: c, color: onColour(c, "#FFFFFF", s.text), border: `2px solid ${c}` } : { background: s.surface, color: c, border: `2px solid ${c}` };
      out["nx-tl-edge-" + k] = { borderLeftColor: c };
      out["nx-tl-dot-" + k] = { background: c };
    });
    return out;
  }
};

skuidModule.exports = styles;
