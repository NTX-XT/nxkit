// NX Kit: roadmap, styles from the page's design system.
//
// Three layers of classes, combined in render:
// - base classes (nx-rm-*) for layout that never changes;
// - theme classes (nx-rm-rt-<theme>-*, nx-rm-ht-<theme>-*) for shape, size and
//   borders, with no colours;
// - colour role classes (nx-rm-<role>-<palette>-<status>) that only set colours,
//   emitted last so they win. Roles: fill (solid), tint (light background,
//   coloured border), line (white background, coloured border), ring (white
//   background, coloured border and text), bg (background only), ink (text
//   only), top (top border only).
// Palette "ds" is the page's design system; the others are fixed sets.
// Variants (default, subtle, bold, flat) set density and the outer frame.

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

// Mix a hex colour with white (amt 0..1 = how much white).
function lighten(hex, amt) {
  const m = /^#?([0-9a-f]{6})$/i.exec(String(hex || "").trim()); if (!m) return hex;
  const n = parseInt(m[1], 16), mix = v => Math.round(v + (255 - v) * amt);
  return "#" + [mix((n >> 16) & 255), mix((n >> 8) & 255), mix(n & 255)].map(v => v.toString(16).padStart(2, "0")).join("");
}

// A hex colour at some opacity (anything else is returned as it is).
function alpha(hex, a) {
  const m = /^#?([0-9a-f]{6})$/i.exec(String(hex || "").trim()); if (!m) return hex;
  const n = parseInt(m[1], 16);
  return "rgba(" + ((n >> 16) & 255) + "," + ((n >> 8) & 255) + "," + (n & 255) + "," + a + ")";
}

const PALETTES = {
  ocean: { primary: "#0B6E99", success: "#0F9D8A", warning: "#F2A541", error: "#D1495B", neutral: "#8D99AE" },
  sunset: { primary: "#E4572E", success: "#6A994E", warning: "#F4B400", error: "#9B2335", neutral: "#A1887F" },
  forest: { primary: "#2D6A4F", success: "#52B788", warning: "#E9C46A", error: "#BC4749", neutral: "#8A9A8F" },
  vivid: { primary: "#6366F1", success: "#10B981", warning: "#F59E0B", error: "#EF4444", neutral: "#94A3B8" },
  pastel: { primary: "#93C5FD", success: "#86EFAC", warning: "#FDE68A", error: "#FCA5A5", neutral: "#CBD5E1" },
  mono: { primary: "#1F2937", success: "#374151", warning: "#6B7280", error: "#111827", neutral: "#9CA3AF" }
};
const KINDS = ["primary", "success", "warning", "error", "neutral"];
const DARK = { bg: "#0F172A", band: "#1E293B", line: "#334155", text: "#E2E8F0", muted: "#94A3B8" };

let styles = {
  getStyleSettingsVariants(themeSettings) {
    const t = themeSettings.getTokens ? themeSettings.getTokens() : {};
    const p = themeSettings.getPalette ? themeSettings.getPalette() : {};
    const base = {
      fontFamily: tok(t, "fontFamily", "primary", "inherit"),
      smallSize: tok(t, "fontSize", "small", "12px"),
      bodySize: tok(t, "fontSize", "body", "14px"),
      titleSize: tok(t, "fontSize", "medium", "16px"),
      bigSize: tok(t, "fontSize", "xlarge", "28px"),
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
      rail: 2, marker: 22, frame: true
    };
    return {
      default: base,
      subtle: Object.assign({}, base, { rail: 1, marker: 16 }),
      bold: Object.assign({}, base, { rail: 3, marker: 28 }),
      flat: Object.assign({}, base, { frame: false })
    };
  },

  getStyles(s) {
    const m = s.marker, R = s.radius;
    const out = {
      // ---- base layout ----
      "nx-rm": Object.assign({ fontFamily: s.fontFamily, fontSize: s.bodySize, color: s.text, boxSizing: "border-box" },
        s.frame ? { background: s.surface, border: `1px solid ${s.border}`, borderRadius: R, padding: s.pad } : {}),
      "nx-rm-title": { fontSize: s.titleSize, fontWeight: s.bold, margin: `0 0 ${s.pad}` },
      "nx-rm-name": { fontWeight: s.bold },
      "nx-rm-link": { fontWeight: s.bold, color: "inherit", textDecoration: "underline" },
      "nx-rm-meta": { fontSize: s.smallSize, color: s.muted, marginTop: "2px" },
      "nx-rm-detail": { marginTop: "4px", lineHeight: 1.45, whiteSpace: "pre-wrap", fontSize: s.smallSize },
      "nx-rm-empty": { color: s.muted, fontSize: s.smallSize },
      "nx-rm-err": { color: s.error, fontSize: s.smallSize },

      "nx-rm-r": { overflowX: "auto", paddingBottom: s.gap },
      "nx-rm-r-grid": { display: "grid", columnGap: s.gap, rowGap: s.gap, alignItems: "stretch", position: "relative", minWidth: "min-content" },
      "nx-rm-r-head": { fontSize: s.smallSize, fontWeight: s.bold, color: s.muted, textTransform: "uppercase", letterSpacing: "0.04em", padding: `0 0 ${s.gap}`, borderBottom: `${s.rail}px solid ${s.border}`, position: "relative", zIndex: 2 },
      "nx-rm-r-headnow": { borderBottomColor: "currentColor" },
      "nx-rm-r-badge": { display: "inline-block", marginLeft: "6px", padding: "0 6px", borderRadius: "999px", fontSize: "10px", letterSpacing: 0, textTransform: "none", verticalAlign: "middle" },
      "nx-rm-r-band": { borderRadius: R, zIndex: 0 },
      "nx-rm-r-band0": { background: s.tint },
      "nx-rm-r-band1": { background: "transparent" },
      "nx-rm-r-now": { zIndex: 1, borderRadius: R, opacity: 0.45, pointerEvents: "none" },
      "nx-rm-r-lane": { fontWeight: s.bold, fontSize: s.smallSize, padding: s.gap, display: "flex", alignItems: "center", zIndex: 2 },
      "nx-rm-r-item": { zIndex: 2, fontSize: s.smallSize, lineHeight: 1.35, minWidth: 0, overflow: "hidden", boxSizing: "border-box", borderStyle: "none" },
      "nx-rm-r-title": { fontWeight: s.bold, fontSize: s.bodySize, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" },
      "nx-rm-r-sub": { opacity: 0.85, marginTop: "2px" },
      "nx-rm-r-bar": { height: "8px", borderRadius: "999px", marginTop: "4px" },

      "nx-rm-y": { overflowX: "auto", paddingBottom: s.gap },
      "nx-rm-y-track": { display: "flex", position: "relative", minWidth: "min-content" },
      "nx-rm-y-col": { display: "grid", gridTemplateRows: "1fr auto 1fr", flex: "0 0 auto", padding: `0 ${s.gap}`, boxSizing: "border-box", position: "relative" },
      "nx-rm-y-top": { display: "flex", flexDirection: "column", justifyContent: "flex-end", paddingBottom: s.gap },
      "nx-rm-y-bot": { display: "flex", flexDirection: "column", justifyContent: "flex-start", paddingTop: s.gap },
      "nx-rm-y-mid": { position: "relative", display: "flex", justifyContent: "center", alignItems: "center", height: (m + 8) + "px" },
      "nx-rm-y-line": { position: "absolute", left: "-" + s.gap, right: "-" + s.gap, top: "50%", transform: "translateY(-50%)", height: (s.rail + 1) + "px", background: s.border },
      "nx-rm-y-big": { fontSize: s.bigSize, fontWeight: s.bold, lineHeight: 1.1, margin: "4px 0" },
      "nx-rm-y-card": { boxSizing: "border-box" },
      "nx-rm-y-img": { width: "100%", height: "110px", objectFit: "cover", borderRadius: R, display: "block", marginBottom: s.gap },
      "nx-rm-y-head": { fontWeight: s.bold, fontSize: s.titleSize, padding: `6px ${s.pad}` },
      "nx-rm-y-body": { padding: `${s.gap} ${s.pad}` },
      "nx-rm-mk": { width: m + "px", height: m + "px", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: Math.max(10, m - 10) + "px", fontWeight: s.bold, lineHeight: 1, boxSizing: "border-box", flex: "0 0 auto", borderWidth: "2px", borderStyle: "solid", position: "relative", zIndex: 1 },

      // ---- roadmap themes (shape only) ----
      "nx-rm-rt-standard": { borderRadius: R, padding: `6px ${s.gap}`, borderLeftWidth: "4px", borderLeftStyle: "solid" },
      "nx-rm-rt-blocks": { borderRadius: R, padding: `8px ${s.pad}`, boxShadow: "0 1px 3px rgba(0,0,0,0.18)" },
      "nx-rm-rt-chevron": { borderRadius: 0, padding: "8px 26px 8px 22px", clipPath: "polygon(0 0, calc(100% - 14px) 0, 100% 50%, calc(100% - 14px) 100%, 0 100%, 14px 50%)" },
      "nx-rm-rt-pill": { borderRadius: "999px", padding: "4px 14px", borderWidth: "1.5px", borderStyle: "solid", alignSelf: "center" },
      "nx-rm-rt-outline": { borderRadius: R, padding: `6px ${s.gap}`, borderWidth: "2px", borderStyle: "solid" },
      "nx-rm-rt-bars": { padding: "2px 2px 4px", background: "transparent" },
      "nx-rm-rt-midnight": { borderRadius: R, padding: `8px ${s.pad}`, boxShadow: "0 0 0 1px rgba(255,255,255,0.06), 0 4px 14px rgba(0,0,0,0.35)" },

      // ---- history themes (shape only) ----
      "nx-rm-ht-standard-card": { background: s.surface, border: `1px solid ${s.border}`, borderTopWidth: "3px", borderRadius: R, padding: `${s.gap} ${s.pad}` },
      "nx-rm-ht-metro-line": { height: "8px", borderRadius: "999px" },
      "nx-rm-ht-metro-mk": { width: "28px", height: "28px", borderWidth: "5px", fontSize: "0px" },
      "nx-rm-ht-metro-big": { fontSize: s.smallSize, textTransform: "uppercase", letterSpacing: "0.08em", margin: "2px 0" },
      "nx-rm-ht-metro-card": { padding: "2px 0" },
      "nx-rm-ht-badges-mid": { height: "88px" },
      "nx-rm-ht-badges-mk": { width: "76px", height: "76px", fontSize: "20px", borderWidth: "4px", boxShadow: "0 2px 6px rgba(0,0,0,0.18)" },
      "nx-rm-ht-badges-card": { textAlign: "center", padding: "2px 4px" },
      "nx-rm-ht-cards-mk": { width: "14px", height: "14px", fontSize: "0px", borderWidth: 0 },
      "nx-rm-ht-cards-card": { background: s.surface, border: `1px solid ${s.border}`, borderRadius: R, overflow: "hidden", boxShadow: "0 1px 3px rgba(0,0,0,0.08)" },
      "nx-rm-ht-minimal-mk": { width: "12px", height: "12px", fontSize: "0px", borderWidth: 0 },
      "nx-rm-ht-minimal-card": { padding: 0 },
      "nx-rm-ht-midnight-card": { borderRadius: R, padding: `${s.gap} ${s.pad}`, borderTopWidth: "3px", borderTopStyle: "solid" },
      "nx-rm-ht-midnight-mk": { boxShadow: "0 0 0 5px rgba(255,255,255,0.08)" },

      // ---- Gantt layout ----
      // Bars, milestones and summary bars take their colour from an ink role class (color) and
      // paint with currentColor, so every palette and status colour works without more classes.
      "nx-rm-g": { position: "relative" },
      "nx-rm-g-scroll": { overflow: "auto", position: "relative", border: `1px solid ${s.border}`, borderRadius: R, background: s.surface },
      "nx-rm-g-inner": { display: "flex", alignItems: "flex-start", width: "max-content", minWidth: "100%" },
      "nx-rm-g-list": { position: "sticky", left: 0, zIndex: 3, flex: "none", maxWidth: "58vw", overflow: "hidden", background: s.surface, borderRight: `1px solid ${s.border}`, boxSizing: "border-box" },
      "nx-rm-g-lhead": { position: "sticky", top: 0, zIndex: 4, display: "flex", alignItems: "flex-end", background: s.surface, borderBottom: `1px solid ${s.border}`, boxSizing: "border-box", paddingBottom: "4px" },
      "nx-rm-g-lh": { flex: "none", boxSizing: "border-box", padding: "0 8px", fontSize: s.smallSize, fontWeight: s.bold, color: s.muted, textTransform: "uppercase", letterSpacing: "0.04em", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" },
      "nx-rm-g-lhname": { maxWidth: "40vw" },
      "nx-rm-g-lbody": { position: "relative" },
      "nx-rm-g-lrow": { display: "flex", alignItems: "center", boxSizing: "border-box", minWidth: 0 },
      "nx-rm-g-odd": { background: s.tint },
      "nx-rm-g-selrow": { background: alpha(s.primary, 0.14), boxShadow: `inset 3px 0 0 ${s.primary}` },
      "nx-rm-g-hotrow": { background: alpha(s.primary, 0.08) },
      "nx-rm-g-namebox": { flex: "none", maxWidth: "40vw", height: "100%", display: "flex", alignItems: "center", minWidth: 0 },
      "nx-rm-g-name": { font: "inherit", fontSize: s.bodySize, color: "inherit", background: "none", border: 0, textAlign: "left", flex: "1 1 auto", minWidth: 0, height: "100%", display: "flex", alignItems: "center", gap: "6px", padding: "0 8px", cursor: "pointer", overflow: "hidden", boxSizing: "border-box", borderRadius: "4px" },
      "nx-rm-g-grp": { fontWeight: s.bold },
      "nx-rm-g-nametext": { overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", minWidth: 0 },
      "nx-rm-g-chev": { flex: "none", width: "14px", textAlign: "center", fontSize: "11px", color: s.muted },
      "nx-rm-g-count": { flex: "none", fontSize: s.smallSize, fontWeight: "normal", color: s.muted, padding: "0 6px", borderRadius: "999px", border: `1px solid ${s.border}` },
      "nx-rm-g-cell": { flex: "none", boxSizing: "border-box", padding: "0 8px", fontSize: s.smallSize, color: s.muted, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" },
      "nx-rm-g-num": { textAlign: "right", fontVariantNumeric: "tabular-nums" },
      "nx-rm-g-link": { flex: "none", padding: "0 6px", color: s.primary, textDecoration: "none", fontWeight: s.bold },
      "nx-rm-g-chart": { position: "relative", flex: "none" },
      "nx-rm-g-chead": { position: "sticky", top: 0, zIndex: 2, background: s.surface, borderBottom: `1px solid ${s.border}`, boxSizing: "border-box" },
      "nx-rm-g-top": { position: "absolute", top: 0, height: "22px", lineHeight: "22px", boxSizing: "border-box", padding: "0 6px", borderLeft: `1px solid ${s.border}`, fontSize: s.smallSize, fontWeight: s.bold, whiteSpace: "nowrap", overflow: "hidden" },
      "nx-rm-g-bot": { position: "absolute", top: "22px", height: "21px", lineHeight: "21px", boxSizing: "border-box", borderLeft: `1px solid ${s.border}`, fontSize: "11px", color: s.muted, textAlign: "center", whiteSpace: "nowrap", overflow: "hidden" },
      "nx-rm-g-body": { position: "relative" },
      "nx-rm-g-grid": { position: "absolute", left: 0, top: 0, right: 0, bottom: 0, backgroundImage: `linear-gradient(to right, ${s.border} 1px, transparent 1px)`, pointerEvents: "none" },
      "nx-rm-g-stripe": { position: "absolute", left: 0, right: 0, pointerEvents: "none" },
      "nx-rm-g-weekend": { position: "absolute", top: 0, bottom: 0, background: s.tint, opacity: 0.7, pointerEvents: "none" },
      "nx-rm-g-today": { position: "absolute", top: 0, bottom: 0, width: "2px", marginLeft: "-1px", zIndex: 1, pointerEvents: "none" },
      "nx-rm-g-svg": { position: "absolute", left: 0, top: 0, zIndex: 1, pointerEvents: "none", overflow: "visible" },
      "nx-rm-g-dep": { fill: "none", stroke: s.muted, strokeWidth: "1.3", strokeLinejoin: "round" },
      "nx-rm-g-arrow": { fill: s.muted, stroke: "none" },
      "nx-rm-g-deplate": { stroke: s.error, strokeDasharray: "4 3" },
      "nx-rm-g-dephot": { strokeWidth: "2.2" },
      "nx-rm-g-bar": { position: "absolute", zIndex: 2, boxSizing: "border-box", border: "1px solid currentColor", borderRadius: "4px", overflow: "hidden", cursor: "pointer" },
      "nx-rm-g-rest": { position: "absolute", left: 0, top: 0, right: 0, bottom: 0, background: "currentColor", opacity: 0.32 },
      "nx-rm-g-solid": { opacity: 0.85 },
      "nx-rm-g-done": { position: "absolute", left: 0, top: 0, bottom: 0, background: "currentColor" },
      "nx-rm-gbt-pill": { borderRadius: "999px" },
      "nx-rm-gbt-chevron": { borderRadius: 0, clipPath: "polygon(0 0, calc(100% - 6px) 0, 100% 50%, calc(100% - 6px) 100%, 0 100%)" },
      "nx-rm-gbt-blocks": { borderRadius: "2px" },
      "nx-rm-gbt-bars": { borderRadius: "999px" },
      "nx-rm-g-ms": { position: "absolute", zIndex: 2, boxSizing: "border-box", background: "currentColor", transform: "rotate(45deg)", border: `2px solid ${s.surface}`, cursor: "pointer" },
      "nx-rm-g-hot": { boxShadow: `0 0 0 2px ${s.surface}, 0 0 0 4px ${s.text}` },
      "nx-rm-g-late": { outline: `2px dashed ${s.error}`, outlineOffset: "2px" },
      "nx-rm-g-base": { position: "absolute", zIndex: 2, height: "4px", borderRadius: "2px", background: s.muted, opacity: 0.75, pointerEvents: "none" },
      "nx-rm-g-sum": { position: "absolute", zIndex: 2, height: "6px", borderRadius: "1px", background: "currentColor", opacity: 0.6, pointerEvents: "none" },
      "nx-rm-g-lab": { position: "absolute", zIndex: 2, fontSize: s.smallSize, lineHeight: "18px", color: s.muted, whiteSpace: "nowrap", pointerEvents: "none" },
      "nx-rm-g-legend": { display: "flex", flexWrap: "wrap", gap: `4px ${s.pad}`, marginTop: s.gap, fontSize: s.smallSize, color: s.muted },
      "nx-rm-g-lg": { display: "inline-flex", alignItems: "center", gap: "6px" },
      "nx-rm-g-sw": { display: "inline-block", flex: "none", width: "14px", height: "8px", borderRadius: "2px", background: "currentColor" },
      "nx-rm-g-swms": { display: "inline-block", width: "8px", height: "8px", background: s.muted, transform: "rotate(45deg)", margin: "0 3px" },
      "nx-rm-g-swbase": { display: "inline-block", width: "16px", height: "4px", borderRadius: "2px", background: s.muted },
      "nx-rm-g-swtoday": { display: "inline-block", width: "2px", height: "12px", margin: "0 6px" },
      "nx-rm-g-swlate": { display: "inline-block", width: "18px", height: 0, borderTop: `2px dashed ${s.error}` },
      "nx-rm-g-note": { marginTop: "4px", fontSize: s.smallSize, color: s.muted },
      "nx-rm-g-sel": { marginTop: s.pad, paddingTop: s.gap, borderTop: `1px solid ${s.border}` },
      "nx-rm-g-selhead": { display: "flex", flexWrap: "wrap", alignItems: "baseline", justifyContent: "space-between", gap: s.gap, fontWeight: s.bold, marginBottom: "4px" },
      "nx-rm-g-clear": { font: "inherit", fontSize: s.smallSize, fontWeight: "normal", color: s.primary, background: "none", border: 0, padding: "2px 4px", cursor: "pointer", textDecoration: "underline" },
      "nx-rm-g-line": { fontSize: s.smallSize, color: s.muted, marginTop: "2px" },
      "nx-rm-g-warn": { fontSize: s.smallSize, color: s.error, fontWeight: s.bold, marginTop: "4px" },
      "nx-rm-g-tip": { position: "fixed", zIndex: 1000, whiteSpace: "nowrap", pointerEvents: "none", background: s.text, color: s.surface, borderRadius: "4px", padding: "6px 10px", fontSize: s.smallSize, lineHeight: 1.4, textAlign: "left", boxShadow: "0 2px 8px rgba(0,0,0,0.3)" },
      "nx-rm-g-tip1": { fontWeight: s.bold },
      "nx-rm-g-tiplate": { fontWeight: s.bold, textDecoration: "underline" },

      // ---- dark slide (Midnight) ----
      "nx-rm-dark": { background: DARK.bg, color: DARK.text, borderColor: DARK.bg },
      "nx-rm-dark-band": { background: DARK.band },
      "nx-rm-dark-head": { color: DARK.muted, borderBottomColor: DARK.line, borderLeftColor: DARK.line },
      "nx-rm-dark-meta": { color: DARK.muted },
      "nx-rm-dark-line": { background: DARK.line },
      "nx-rm-dark-card": { background: DARK.band, color: DARK.text },
      "nx-rm-dark-now": { background: "rgba(255,255,255,0.07)", opacity: 1 },
      "nx-rm-dark-surf": { background: DARK.bg, borderColor: DARK.line },
      "nx-rm-dark-odd": { background: DARK.band },
      "nx-rm-dark-frame": { background: DARK.bg, borderColor: DARK.line },
      "nx-rm-dark-grid": { backgroundImage: `linear-gradient(to right, ${DARK.line} 1px, transparent 1px)` }
    };

    // ---- colour roles, per palette and status (last, so they win) ----
    const sets = Object.assign({ ds: { primary: s.primary, success: s.success, warning: s.warning, error: s.error, neutral: s.neutral } }, PALETTES);
    Object.keys(sets).forEach(pal => KINDS.forEach(k => {
      const c = sets[pal][k], lt = lighten(c, 0.82), on = onColour(c, "#FFFFFF", s.text);
      const n = role => "nx-rm-" + role + "-" + pal + "-" + k;
      out[n("fill")] = { background: c, color: on, borderColor: c };
      out[n("tint")] = { background: lt, color: s.text, borderColor: c };
      out[n("line")] = { background: s.surface, color: s.text, borderColor: c };
      out[n("ring")] = { background: s.surface, color: c, borderColor: c };
      out[n("bg")] = { background: c, borderColor: c };
      out[n("ink")] = { color: c };
      out[n("top")] = { borderTopColor: c };
    }));
    return out;
  }
};

skuidModule.exports = styles;
