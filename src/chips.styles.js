// NX Kit: chip filter bar, styles from the page's design system.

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

let styles = {
  getStyleSettingsVariants(themeSettings) {
    const t = themeSettings.getTokens ? themeSettings.getTokens() : {};
    const p = themeSettings.getPalette ? themeSettings.getPalette() : {};
    const base = {
      fontFamily: tok(t, "fontFamily", "primary", "inherit"),
      smallSize: tok(t, "fontSize", "small", "12px"),
      bodySize: tok(t, "fontSize", "body", "14px"),
      bold: tok(t, "fontWeight", "bold", 600),
      pill: tok(t, "borderRadius", "rounded", "999px"),
      gap: tok(t, "spacing", "s1", "8px"),
      primary: col(p, "primary", null, "#1F4E79"),
      text: col(p, "neutral", 0, "#2B2F33"),
      muted: col(p, "neutral", 3, "#6B7280"),
      border: col(p, "neutral", 6, "#E5E7EB"),
      surface: col(p, "white", null, "#FFFFFF"),
      error: col(p, "error", null, "#C62828")
    };
    return { default: base, compact: Object.assign({}, base, { bodySize: base.smallSize }) };
  },

  getStyles(s) {
    const chip = {
      fontFamily: s.fontFamily, fontSize: s.bodySize, borderRadius: s.pill, padding: "4px 12px", cursor: "pointer",
      border: `1px solid ${s.border}`, background: s.surface, color: s.text, display: "inline-flex", alignItems: "center", gap: "6px"
    };
    return {
      "nx-ch": { fontFamily: s.fontFamily, display: "flex", flexWrap: "wrap", gap: s.gap, alignItems: "center" },
      "nx-ch-label": { fontSize: s.smallSize, color: s.muted, fontWeight: s.bold, marginRight: "4px" },
      "nx-ch-chip": chip,
      "nx-ch-on": Object.assign({}, chip, { background: s.primary, borderColor: s.primary, color: s.surface, fontWeight: s.bold }),
      "nx-ch-busy": { opacity: 0.6, cursor: "progress" },
      "nx-ch-count": { fontSize: s.smallSize, opacity: 0.75 },
      "nx-ch-err": { fontSize: s.smallSize, color: s.error }
    };
  }
};

skuidModule.exports = styles;
