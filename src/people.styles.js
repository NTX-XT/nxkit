// NX Kit: people, styles from the page's design system.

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
      titleSize: tok(t, "fontSize", "medium", "16px"),
      bold: tok(t, "fontWeight", "bold", 600),
      gap: tok(t, "spacing", "s1", "8px"),
      text: col(p, "neutral", 0, "#2B2F33"),
      muted: col(p, "neutral", 3, "#6B7280"),
      border: col(p, "neutral", 6, "#E5E7EB"),
      surface: col(p, "white", null, "#FFFFFF"),
      tint: col(p, "neutral", 7, "#F7F8F9"),
      primary: col(p, "primary", null, "#1F4E79"), primaryTint: col(p, "primary", 5, "#DCE6F0"),
      success: col(p, "success", null, "#2E7D32"), successTint: col(p, "success", 5, "#DDEFDF"),
      warning: col(p, "warning", null, "#B26A00"), warningTint: col(p, "warning", 5, "#FFF0CC"),
      error: col(p, "error", null, "#C62828"), errorTint: col(p, "error", 5, "#F9DEDB"),
      neutral: col(p, "neutral", 2, "#4B5563"), neutralTint: col(p, "neutral", 6, "#E5E7EB")
    };
    return { default: base };
  },

  getStyles(s) {
    const tone = k => ({ background: s[k + "Tint"], color: k === "warning" ? s.text : s[k] });
    return {
      "nx-pp": { fontFamily: s.fontFamily, color: s.text, boxSizing: "border-box", display: "flex", flexDirection: "column", gap: s.gap },
      "nx-pp-title": { fontSize: s.titleSize, fontWeight: s.bold, margin: 0 },
      "nx-pp-av": { borderRadius: "50%", display: "inline-flex", alignItems: "center", justifyContent: "center", fontWeight: s.bold, overflow: "hidden", boxSizing: "border-box", border: `2px solid ${s.surface}`, lineHeight: 1 },
      "nx-pp-sz-small": { width: "24px", height: "24px", flex: "0 0 24px", fontSize: "10px" },
      "nx-pp-sz-medium": { width: "32px", height: "32px", flex: "0 0 32px", fontSize: "12px" },
      "nx-pp-sz-large": { width: "44px", height: "44px", flex: "0 0 44px", fontSize: "16px" },
      "nx-pp-ov": { marginLeft: "-8px" },
      "nx-pp-img": { width: "100%", height: "100%", objectFit: "cover" },
      "nx-pp-tone-primary": tone("primary"), "nx-pp-tone-success": tone("success"), "nx-pp-tone-warning": tone("warning"), "nx-pp-tone-error": tone("error"), "nx-pp-tone-neutral": tone("neutral"),
      "nx-pp-more": { background: s.tint, color: s.muted, border: `2px solid ${s.surface}` },
      "nx-pp-stack": { display: "flex", alignItems: "center" },
      "nx-pp-caption": { fontSize: s.smallSize, color: s.muted },
      "nx-pp-list": { display: "flex", flexDirection: "column", gap: s.gap },
      "nx-pp-row": { display: "flex", alignItems: "center", gap: s.gap },
      "nx-pp-text": { display: "flex", flexDirection: "column", minWidth: 0 },
      "nx-pp-name": { fontSize: s.bodySize, fontWeight: s.bold, color: s.text, textDecoration: "none", overflowWrap: "anywhere" },
      "nx-pp-role": { fontSize: s.smallSize, color: s.muted },
      "nx-pp-chips": { display: "flex", flexWrap: "wrap", gap: s.gap },
      "nx-pp-chip": { display: "inline-flex", alignItems: "center", gap: "6px", padding: "2px 10px 2px 2px", borderRadius: "999px", border: `1px solid ${s.border}`, background: s.surface },
      "nx-pp-note": { fontSize: s.smallSize, color: s.muted },
      "nx-pp-err": { fontSize: s.smallSize, color: s.error }
    };
  }
};

skuidModule.exports = styles;
