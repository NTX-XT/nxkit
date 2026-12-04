// NX Kit: map (nxkit__map)
//
// Records with a latitude and longitude as points on an interactive map
// (MapLibre GL, loaded from the URL in the properties; self-host it if the page
// can't reach unpkg). Points are coloured by a status field using the page's
// design-system colours. Click a point for a popup with its title, details and
// link. Optional list beside the map: click a row to fly to it. Optional
// clustering for many points. The map fits all points unless a centre is set.
//
// Map tiles: blank "Map style URL" uses OpenStreetMap's public raster tiles,
// fine for demos and light use with the attribution shown. For production use
// a tile provider's style URL (MapTiler, Stadia, LocationIQ, Azure Maps, ...).
//
// Display modes (property "display"): points (default, as above), heat (a density
// layer that fades into the individual records as you zoom in), graduated (circles
// sized by a number and coloured by value or band) and both. Heat and graduated can
// roll rows up by a field such as site ("aggregateBy"): one feature per site with the
// sum, count, average or highest of the weight or size field. Clicking a rolled-up
// feature can filter another model on the page (conditions named nxkit_map_<field>,
// the same approach as the risk heat map and chips). Clustering applies in points
// display only. An optional switch on the map flips between Points and Heat.
//
// Publishes nxkit.map.selected { id }.
// Every element carries a key (see nxcommon redraw note).

const styles = skuidRequire("map.styles.js");
const schema = skuidRequire("map.schema.js");
const nx = skuidRequire("nxcommon.js");
const P = nx.forSchema(schema);
// Numbered slot properties and the text property each one fills (see nxcommon withSlots).
const SLOT_RULES = [{"p":"colour","m":8,"k":["Value","Colour"],"o":[["colours","map:Colour"]]},{"p":"popup","m":4,"k":["Field"],"o":[["popupFields","list"]]},{"to":"center","join":["centerLat","centerLng"]}];
const KINDS = ["primary", "success", "warning", "error", "neutral"];
const ROLE_FALLBACK = { primary: "#1F4E79", success: "#2E7D32", warning: "#B26A00", error: "#C62828", neutral: "#6B7280", orange: "#E8710A" };
const BAND_KEYS = ["Low", "Medium", "High", "Critical"], BAND_DEFAULT = ["success", "warning", "orange", "error"];

const loads = {};
function loadOnce(url, kind) {
  if (loads[url]) return loads[url];
  loads[url] = new Promise((res, rej) => {
    const el = document.createElement(kind === "css" ? "link" : "script");
    nx.withSri(el, url); // integrity before src/href, or the browser fetches without it
    if (kind === "css") { el.rel = "stylesheet"; el.href = url; } else { el.src = url; el.async = true; }
    el.onload = () => res(); el.onerror = () => { delete loads[url]; rej(new Error("Couldn't load " + url)); };
    document.head.appendChild(el);
  });
  return loads[url];
}
function pairs(text) {
  const m = {};
  String(text || "").split(",").forEach(p => { const i = p.indexOf("="); if (i > 0) m[p.slice(0, i).trim().toLowerCase()] = p.slice(i + 1).trim().toLowerCase(); });
  return m;
}
const keyOf = (r, i) => String(r._id != null ? r._id : r.Id != null ? r.Id : r.id != null ? r.id : "i" + i);
// Popups are plain HTML owned by MapLibre, so they get one small page stylesheet.
function popupCss() {
  if (document.getElementById("nxkit-map-popup-css")) return;
  const el = document.createElement("style"); el.id = "nxkit-map-popup-css";
  el.textContent = ".nxmp-pop{font:inherit;font-size:13px;line-height:1.4;color:#1F2532;display:flex;flex-direction:column;gap:2px}.nxmp-pop-t{font-weight:700;font-size:14px}.nxmp-pop-s{color:#5B6070}.nxmp-pop-f{color:#3A3F4B}.nxmp-pop-a{margin-top:6px;font-weight:700;text-decoration:none}.nxmp-pop-l{margin:4px 0 0;padding:0 0 0 16px}.nxmp-pop-l li{margin:0}";
  document.head.appendChild(el);
}
const numOf = (r, f) => { if (!f) return null; const x = r[f]; if (x === null || x === undefined || x === "") return null; const n = Number(x); return isFinite(n) ? n : null; };
const fmtN = n => { const x = Math.round(Number(n) * 100) / 100; if (!isFinite(x)) return ""; try { return x.toLocaleString(undefined, { maximumFractionDigits: 2 }); } catch (e) { return String(x); } };
// Largest 1-2-5 step at or below v (30.25 -> 20, 121 -> 100, 0.34 -> 0.2), with the decimals it needs.
function nice(v) {
  if (!(v > 0) || !isFinite(v)) return { v: 0, d: 0 };
  const p = Math.pow(10, Math.floor(Math.log10(v))); let m = 1;
  [2, 5, 10].forEach(k => { if (k * p <= v * 1.0000001) m = k; });
  const x = m * p; return { v: x, d: Math.max(0, -Math.floor(Math.log10(x))) };
}
const fmtNice = n => { try { return n.v.toLocaleString(undefined, { maximumFractionDigits: n.d, minimumFractionDigits: n.d }); } catch (e) { return String(n.v); } };
// The same colour fully transparent, so a heat ramp can start from nothing without a dark fringe.
function clear0(css, a) {
  a = a === undefined ? 0 : a;
  const c = String(css || "").trim(); let m;
  if ((m = /^#([0-9a-f]{6})$/i.exec(c))) return "rgba(" + parseInt(m[1].slice(0, 2), 16) + "," + parseInt(m[1].slice(2, 4), 16) + "," + parseInt(m[1].slice(4), 16) + "," + a + ")";
  if ((m = /^#([0-9a-f]{3})$/i.exec(c))) return "rgba(" + parseInt(m[1][0] + m[1][0], 16) + "," + parseInt(m[1][1] + m[1][1], 16) + "," + parseInt(m[1][2] + m[1][2], 16) + "," + a + ")";
  if ((m = /^rgba?\(([^)]+)\)/i.exec(c))) { const q = m[1].split(/[,\s/]+/).filter(Boolean); if (q.length >= 3) return "rgba(" + q[0] + "," + q[1] + "," + q[2] + "," + a + ")"; }
  return "rgba(0,0,0,0)";
}
// Filtering another model, as the chip filter and risk heat map do.
function conditionFor(model, field, name) {
  let cond = null;
  try { cond = model.getConditionByName(name); } catch (e) { }
  if (!cond) {
    model.addCondition({ type: "fieldvalue", field, operator: "=", value: "", name, encloseValueInQuotes: false, inactive: true });
    try { cond = model.getConditionByName(name); } catch (e) { }
    try { model.deactivateCondition(cond); } catch (e) { }
  }
  return cond;
}
const OSM = {
  version: 8,
  sources: { osm: { type: "raster", tiles: ["https://tile.openstreetmap.org/{z}/{x}/{y}.png"], tileSize: 256, maxzoom: 19, attribution: "© OpenStreetMap contributors" } },
  layers: [{ id: "osm", type: "raster", source: "osm" }]
};

["nxkit__map", "map"].forEach(CID => {
  skuid.componentType.register(CID, {
    ...styles,
    schema,

    init(c) {
      c._st = { map: null, el: null, ready: false, err: null, sel: null, popup: null, sig: "", colours: null, mode: null, legendOpen: null, modeFor: "", psig: "", filt: null, applied: [], busy: false, ferr: null, snap: null };
      c._sub = nx.subscribe("models.loaded", () => nx.redraw(c));
    },
    destroy(c) { nx.clearApplied(c._st); nx.unsubscribe(c._sub); try { c._st.map && c._st.map.remove(); } catch (e) { } },

    render(c, s, cpi, h) {

      s = nx.withSlots(s, SLOT_RULES);
      const st = c._st;
      const wrap = kids => h("div", { key: "nx-mp-root", class: "nx-mp" }, kids);
      const f = nx.findModel(s.model);
      const latF = P.prop(s, "latField"), lngF = P.prop(s, "lngField"), tf = P.prop(s, "titleField");
      if (!f || !latF || !lngF) return wrap([h("div", { key: "err", class: "nx-mp-err" }, [P.txt(s, "textNoModel")])]);
      const subF = P.prop(s, "subtitleField"), stF = P.prop(s, "statusField"), link = P.prop(s, "linkUrl");
      const colours = pairs(P.prop(s, "colours"));
      const detail = P.list(s, "popupFields");

      // Display mode. points = the original map; the rest add heat / graduated layers.
      const display0 = ["heat", "graduated", "both"].indexOf(P.prop(s, "display")) >= 0 ? P.prop(s, "display") : "points";
      const toggle = P.bool(s, "showModeToggle");
      const alt = display0 === "points" ? "heat" : display0; // what the switch's second button shows
      if (st.modeFor !== display0 + "|" + toggle) { st.modeFor = display0 + "|" + toggle; st.mode = null; }
      const mode = toggle && st.mode ? st.mode : display0;
      const extras = display0 !== "points" || toggle;
      const aggBy = extras ? P.prop(s, "aggregateBy") : "";
      const target = extras && aggBy ? nx.findModel(P.prop(s, "targetModel")) : null;
      // While another model is filtered (and it is the one this map reads), keep the unfiltered rows
      // so the map does not shrink to the clicked site.
      let data = nx.rows(f);
      if (target) {
        if (!st.filt && !st.busy) st.snap = data.length ? data.slice() : null;
        else if (target.model === f.model && st.snap) data = st.snap;
      }

      const pts = [];
      data.forEach((r, i) => {
        const lat = Number(r[latF]), lng = Number(r[lngF]);
        if (!isFinite(lat) || !isFinite(lng) || (lat === 0 && lng === 0) || Math.abs(lat) > 90 || Math.abs(lng) > 180) return;
        const v = stF ? String(r[stF] == null ? "" : r[stF]).toLowerCase() : "";
        const kind = colours[v] && KINDS.indexOf(colours[v]) >= 0 ? colours[v] : "primary";
        pts.push({ r, key: keyOf(r, i), lat, lng, kind, title: tf ? String(r[tf] == null ? "" : r[tf]) : "", sub: subF ? String(r[subF] == null ? "" : r[subF]) : "", status: stF ? String(r[stF] == null ? "" : r[stF]) : "" });
      });
      const hrefOf = p => link ? link.replace(/\{\{?([A-Za-z0-9_.]+)\}?\}/g, (x, k) => encodeURIComponent(p.r[k] == null ? "" : p.r[k])) : "";
      const esc = v => String(v == null ? "" : v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
      const popupHtml = p => {
        let html = '<div class="nxmp-pop"><div class="nxmp-pop-t">' + esc(p.title) + "</div>";
        if (p.sub) html += '<div class="nxmp-pop-s">' + esc(p.sub) + "</div>";
        detail.forEach(fn => { if (p.r[fn] != null && p.r[fn] !== "") html += '<div class="nxmp-pop-f">' + esc(p.r[fn]) + "</div>"; });
        const href = hrefOf(p);
        if (href) html += '<a class="nxmp-pop-a" href="' + esc(href) + '">' + esc(P.txt(s, "textOpen")) + "</a>";
        return html + "</div>";
      };
      const geo = () => ({ type: "FeatureCollection", features: pts.map(p => ({ type: "Feature", id: undefined, properties: { key: p.key, kind: p.kind, colour: (st.colours && st.colours[p.kind]) || "#1F4E79", title: p.title }, geometry: { type: "Point", coordinates: [p.lng, p.lat] } })) });

      // ---- heat and graduated: one unit per row, or per rolled-up group ----
      const fn = ["count", "avg", "max"].indexOf(P.prop(s, "aggregateFn")) >= 0 ? P.prop(s, "aggregateFn") : "sum";
      const wF = P.prop(s, "weightField"), sF = P.prop(s, "sizeField"), cF = P.prop(s, "colourField");
      const units = [], groups = {};
      const palette = () => st.colours || {};
      const roleCss = role => palette()[role] || ROLE_FALLBACK[role] || ROLE_FALLBACK.primary;
      const thresholds = String(P.prop(s, "bandThresholds") || "").split(",").map(x => x.trim()).filter(x => x !== "").map(Number).filter(isFinite).sort((a, b) => a - b).slice(0, 3);
      const bandRole = i => P.prop(s, "band" + BAND_KEYS[i] + "Colour") || BAND_DEFAULT[i];
      const minR = Math.max(1, P.num(s, "minRadius") || 8), maxR = Math.max(minR, P.num(s, "maxRadius") || 34);
      let vmax = 0, wmax = 0;
      if (extras) {
        const by = {};
        pts.forEach(p => {
          const gv = aggBy ? String(p.r[aggBy] == null ? "" : p.r[aggBy]) : "";
          if (aggBy && gv !== "") {
            let u = by[gv];
            if (!u) { u = by[gv] = { id: "g" + units.length, value: gv, group: true, rows: [] }; units.push(u); }
            u.rows.push(p);
          } else units.push({ id: "k" + p.key, key: p.key, value: gv, group: false, rows: [p] });
        });
        const agg = (u, field) => {
          if (!u.group) return numOf(u.rows[0].r, field);
          if (fn === "count") return u.rows.length;
          const v = u.rows.map(p => numOf(p.r, field)).filter(x => x !== null);
          if (!v.length) return null;
          const sum = v.reduce((a, b) => a + b, 0);
          return fn === "avg" ? sum / v.length : fn === "max" ? Math.max.apply(null, v) : sum;
        };
        units.forEach(u => {
          u.lat = u.rows.reduce((a, p) => a + p.lat, 0) / u.rows.length; u.lng = u.rows.reduce((a, p) => a + p.lng, 0) / u.rows.length;
          groups[u.id] = u;
          const wv = wF ? agg(u, wF) : (u.group ? u.rows.length : 1);
          u.wv = wv === null ? 0 : Math.max(0, wv);
          const sv = sF ? agg(u, sF) : (u.group ? u.rows.length : null);
          u.sv = sv === null && sF ? 0 : sv;
          u.cn = cF ? agg(u, cF) : null;
          if (u.wv > wmax) wmax = u.wv; if (u.sv !== null && u.sv > vmax) vmax = u.sv;
        });
        units.forEach(u => {
          u.w = wmax > 0 ? u.wv / wmax : 0;
          u.r = u.sv === null ? (minR + maxR) / 2 : (vmax > 0 ? minR + (maxR - minR) * Math.sqrt(Math.max(0, u.sv) / vmax) : minR);
          // Colour: bands when thresholds are set and the value is a number, else the colour rules on the colour field, else primary.
          const bv = u.cn !== null ? u.cn : (!cF ? (u.sv !== null ? u.sv : u.wv) : null);
          if (thresholds.length && bv !== null) { u.band = thresholds.filter(t => bv >= t).length; u.kind = bandRole(u.band); }
          else if (cF) {
            const cnt = {}; u.rows.forEach(p => { const v = String(p.r[cF] == null ? "" : p.r[cF]); cnt[v] = (cnt[v] || 0) + 1; });
            const top = Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a])[0] || "";
            u.cv = top; u.kind = colours[top.toLowerCase()] && KINDS.indexOf(colours[top.toLowerCase()]) >= 0 ? colours[top.toLowerCase()] : "primary";
          } else u.kind = "primary";
        });
      }
      const groupProps = u => u.group ? { g: u.id } : { key: u.key };
      const heatGeo = () => ({ type: "FeatureCollection", features: units.map(u => ({ type: "Feature", properties: Object.assign({ w: u.w }, groupProps(u)), geometry: { type: "Point", coordinates: [u.lng, u.lat] } })) });
      const gradGeo = () => ({ type: "FeatureCollection", features: units.map(u => ({ type: "Feature", properties: Object.assign({ r: u.r, colour: roleCss(u.kind) }, groupProps(u)), geometry: { type: "Point", coordinates: [u.lng, u.lat] } })) });
      const noun = k => P.txt(s, k === 1 ? "textSingular" : "textPlural");
      const fnName = P.txt(s, "textFn" + fn.charAt(0).toUpperCase() + fn.slice(1));
      const groupHtml = u => {
        let html = '<div class="nxmp-pop"><div class="nxmp-pop-t">' + esc(u.value) + '</div><div class="nxmp-pop-s">' + esc(P.txt(s, "textGroupCount", { count: u.rows.length, noun: noun(u.rows.length) })) + "</div>";
        const vf = sF || wF; const val = sF ? u.sv : wF ? u.wv : null;
        if (vf && val !== null && fn !== "count") html += '<div class="nxmp-pop-f">' + esc(P.txt(s, "textGroupValue", { fn: fnName, value: fmtN(val) })) + "</div>";
        const shown = u.rows.slice(0, 5);
        html += '<ul class="nxmp-pop-l">' + shown.map(p => "<li>" + esc(p.title || p.sub || p.key) + "</li>").join("") + "</ul>";
        if (u.rows.length > 5) html += '<div class="nxmp-pop-s">' + esc(P.txt(s, "textGroupMore", { n: u.rows.length - 5 })) + "</div>";
        return html + "</div>";
      };
      // Ramp stops [position, colour]. Default: nothing, then translucent amber early (so a lone record reads amber), amber, orange, red.
      // Custom colours (heatColours) are spread evenly from a transparent start.
      const heatStops = () => {
        const out = []; P.list(s, "heatColours").forEach(t => { const lc = t.toLowerCase(); if (ROLE_FALLBACK[lc]) out.push(roleCss(lc)); else if (/^(#|rgb|hsl)/i.test(t)) out.push(t); });
        if (!out.length) { const w = roleCss("warning"); return [[0, clear0(w)], [0.08, clear0(w, 0.5)], [0.3, w], [0.65, roleCss("orange")], [1, roleCss("error")]]; }
        const r = [[0, clear0(out[0])]];
        if (out.length === 1) r.push([1, out[0]]); else out.forEach((cl, i) => r.push([0.1 + 0.9 * i / (out.length - 1), cl]));
        return r;
      };

      const select = (p, fly) => {
        if (!st.map || !p) return;
        st.sel = p.key; nx.publish("nxkit.map.selected", { id: p.key });
        try { st.popup && st.popup.remove(); } catch (e) { }
        st.popup = new window.maplibregl.Popup({ closeButton: true, maxWidth: "280px", offset: 10 }).setLngLat([p.lng, p.lat]).setHTML(popupHtml(p)).addTo(st.map);
        if (fly) st.map.flyTo({ center: [p.lng, p.lat], zoom: Math.max(st.map.getZoom(), P.num(s, "focusZoom") || 12) });
        nx.redraw(c);
      };
      c._select = select;
      // A rolled-up group: popup with the group, its count and total and a short list of its rows.
      const selectGroup = u => {
        if (!st.map || !u) return;
        st.sel = null; nx.publish("nxkit.map.selected", { id: u.value, group: u.value, count: u.rows.length });
        try { st.popup && st.popup.remove(); } catch (e) { }
        st.popup = new window.maplibregl.Popup({ closeButton: true, maxWidth: "280px", offset: 10 }).setLngLat([u.lng, u.lat]).setHTML(groupHtml(u)).addTo(st.map);
        filterTarget(u.value, u.rows.length);
        nx.redraw(c);
      };
      c._selectGroup = selectGroup;
      // Filter the target model on the clicked group's value (conditions named nxkit_map_<field>).
      function filterTarget(value, count) {
        const t = nx.findModel(P.prop(s, "targetModel")); if (!t || !aggBy) return;
        if (value !== null && st.filt && st.filt.value === value) return;
        const m = t.model, field = P.prop(s, "targetField") || aggBy, touched = [];
        st.ferr = null;
        try {
          if (value !== null) {
            const cond = conditionFor(m, field, "nxkit_map_" + field);
            if (!cond) throw new Error("condition");
            m.setCondition(cond, String(value)); m.activateCondition(cond); touched.push(cond);
          }
          st.applied.forEach(cond => { if (touched.indexOf(cond) < 0) { try { m.deactivateCondition(cond); } catch (e) { } } });
          st.applied = touched; st.appliedModel = m;
        } catch (e) { st.ferr = P.txt(s, "textFilterError"); return; }
        st.filt = value === null ? null : { value, count };
        st.busy = true;
        Promise.resolve(m.updateData()).then(() => {
          st.busy = false; nx.redraw(c);
          nx.publish("nxkit.filter.changed", { field, value });
        }, () => { st.busy = false; st.ferr = P.txt(s, "textFilterError"); nx.redraw(c); });
        nx.redraw(c);
      }
      c._clearFilter = () => filterTarget(null);
      const fit = () => {
        if (!st.map || !pts.length) return;
        const centre = String(P.prop(s, "center") || "").split(",").map(Number);
        if (centre.length === 2 && centre.every(isFinite)) { st.map.jumpTo({ center: [centre[1], centre[0]], zoom: P.num(s, "zoom") || 5 }); return; }
        if (pts.length === 1) { st.map.jumpTo({ center: [pts[0].lng, pts[0].lat], zoom: P.num(s, "focusZoom") || 12 }); return; }
        const b = new window.maplibregl.LngLatBounds();
        pts.forEach(p => b.extend([p.lng, p.lat]));
        st.map.fitBounds(b, { padding: mode === "graduated" ? Math.max(48, Math.round(maxR) + 16) : 48, maxZoom: 13, duration: 0 });
      };

      // ---- sources and layers (idempotent: adds only what is missing) ----
      const hz = Math.max(2, P.num(s, "heatMaxZoom") || 9);
      const pointsNeeded = display0 === "points" || toggle || display0 === "heat" || display0 === "both";
      const heatNeeded = display0 === "heat" || display0 === "both" || (toggle && alt !== "graduated");
      const gradNeeded = display0 === "graduated";
      const clusterOn = P.bool(s, "cluster") && display0 === "points";
      const rawNeeded = clusterOn && toggle; // heat view of a clustered map shows the records unclustered
      const hasLayer = id => { try { return !!(st.map && st.map.getLayer(id)); } catch (e) { return false; } };
      const hover = l => { st.map.on("mouseenter", l, () => { st.map.getCanvas().style.cursor = "pointer"; }); st.map.on("mouseleave", l, () => { st.map.getCanvas().style.cursor = ""; }); };
      const onRowFeature = e => { const ft = e.features && e.features[0]; const p = ft && c._pts.find(x => x.key === ft.properties.key); if (p) { c._select(p, false); if (c._rowFilter) c._rowFilter(p); } };
      const onUnit = layerToHide => e => {
        const ft = e.features && e.features[0]; if (!ft) return;
        if (layerToHide && hasLayer(layerToHide) && st.map.getLayoutProperty(layerToHide, "visibility") !== "none" && st.map.queryRenderedFeatures(e.point, { layers: [layerToHide] }).length) return; // a record on top wins
        const pr = ft.properties || {};
        if (pr.g) c._selectGroup(c._groups[pr.g]);
        else { const p = c._pts.find(x => x.key === pr.key); if (p) { c._select(p, false); if (c._rowFilter) c._rowFilter(p); } }
      };
      const heatPaint = () => {
        const stops = ["interpolate", ["linear"], ["heatmap-density"]]; heatStops().forEach(x => { stops.push(x[0], x[1]); });
        const r = Math.max(2, P.num(s, "heatRadius") || 28) * (mode === "both" ? 1.6 : 1), it = P.num(s, "heatIntensity") || 1;
        return { "heatmap-weight": ["get", "w"], "heatmap-intensity": ["interpolate", ["linear"], ["zoom"], 0, it, hz, it * 3], "heatmap-radius": ["interpolate", ["linear"], ["zoom"], 0, r * 0.6, hz, r * 1.6], "heatmap-color": stops, "heatmap-opacity": 0.85 };
      };
      const ensure = () => {
        const map = st.map; if (!map) return;
        const cluster = clusterOn;
        if (pointsNeeded && !map.getSource("nxpts")) {
          map.addSource("nxpts", Object.assign({ type: "geojson", data: geo() }, cluster ? { cluster: true, clusterRadius: 40, clusterMaxZoom: 11 } : {}));
        }
        if (extras) {
          if (heatNeeded && !map.getSource("nxheatsrc")) map.addSource("nxheatsrc", { type: "geojson", data: heatGeo() });
          if (gradNeeded && !map.getSource("nxgradsrc")) map.addSource("nxgradsrc", { type: "geojson", data: gradGeo() });
          if (rawNeeded && !map.getSource("nxraw")) map.addSource("nxraw", { type: "geojson", data: geo() });
          const before = ["nxclusters", "nxpoints"].find(hasLayer);
          if (heatNeeded && !hasLayer("nxheat")) map.addLayer({ id: "nxheat", type: "heatmap", source: "nxheatsrc", paint: heatPaint() }, before);
          if (heatNeeded && aggBy && !hasLayer("nxheathit")) {
            map.addLayer({ id: "nxheathit", type: "circle", source: "nxheatsrc", paint: { "circle-color": "#000000", "circle-opacity": 0, "circle-radius": Math.max(6, (P.num(s, "heatRadius") || 28) * 0.55) } }, before);
            map.on("click", "nxheathit", onUnit(rawNeeded ? "nxrawpts" : "nxpoints")); hover("nxheathit");
          }
          if (gradNeeded && !hasLayer("nxgrad")) {
            map.addLayer({ id: "nxgrad", type: "circle", source: "nxgradsrc", layout: { "circle-sort-key": ["*", -1, ["get", "r"]] }, paint: { "circle-color": ["get", "colour"], "circle-radius": ["get", "r"], "circle-opacity": 0.8, "circle-stroke-width": 1.5, "circle-stroke-color": "#FFFFFF" } }, before);
            map.on("click", "nxgrad", onUnit(null)); hover("nxgrad");
          }
        }
        if (pointsNeeded && !hasLayer("nxpoints")) {
          const sw = st.colours || {};
          if (cluster && !hasLayer("nxclusters")) map.addLayer({ id: "nxclusters", type: "circle", source: "nxpts", filter: ["has", "point_count"], paint: { "circle-color": sw.primary, "circle-opacity": 0.85, "circle-radius": ["step", ["get", "point_count"], 14, 10, 18, 50, 24], "circle-stroke-width": 3, "circle-stroke-color": "#FFFFFF" } });
          map.addLayer({ id: "nxpoints", type: "circle", source: "nxpts", filter: cluster ? ["!", ["has", "point_count"]] : ["all"], paint: { "circle-color": ["get", "colour"], "circle-radius": P.num(s, "pointSize") || 8, "circle-stroke-width": 2, "circle-stroke-color": "#FFFFFF" } });
          map.on("click", "nxpoints", extras ? onRowFeature : (e => { const ft = e.features && e.features[0]; const p = ft && c._pts.find(x => x.key === ft.properties.key); if (p) c._select(p, false); }));
          if (cluster) map.on("click", "nxclusters", e => { map.easeTo({ center: e.features[0].geometry.coordinates, zoom: map.getZoom() + 2 }); });
        }
        if (rawNeeded && !hasLayer("nxrawpts")) {
          map.addLayer({ id: "nxrawpts", type: "circle", source: "nxraw", paint: { "circle-color": ["get", "colour"], "circle-radius": P.num(s, "pointSize") || 8, "circle-stroke-width": 2, "circle-stroke-color": "#FFFFFF" } });
          map.on("click", "nxrawpts", onRowFeature); hover("nxrawpts");
        }
        if (extras) applyMode();
      };
      // Show the layers for the current mode and set the zoom fade between heat and points.
      const applyMode = () => {
        const map = st.map; if (!map) return;
        const vis = (id, on) => { if (hasLayer(id)) map.setLayoutProperty(id, "visibility", on ? "visible" : "none"); };
        const heatOn = mode === "heat" || mode === "both", pointsOn = mode !== "graduated";
        const ptsId = rawNeeded && mode !== "points" ? "nxrawpts" : "nxpoints";
        vis("nxheat", heatOn); vis("nxheathit", heatOn); vis("nxgrad", mode === "graduated");
        vis("nxpoints", pointsOn && ptsId === "nxpoints"); vis("nxclusters", mode === "points" && clusterOn); vis("nxrawpts", pointsOn && ptsId === "nxrawpts");
        const ho = Math.max(0, Math.min(1, isNaN(Number(P.prop(s, "heatOpacity"))) || P.prop(s, "heatOpacity") === "" ? 0.85 : Number(P.prop(s, "heatOpacity"))));
        const fade = [["interpolate", ["linear"], ["zoom"], hz - 1, 0, hz, 1], ["interpolate", ["linear"], ["zoom"], hz - 2, ho, hz, 0]];
        try {
          if (hasLayer("nxheat")) {
            const hp = heatPaint(); Object.keys(hp).forEach(k => { if (k !== "heatmap-opacity") map.setPaintProperty("nxheat", k, hp[k]); });
            map.setPaintProperty("nxheat", "heatmap-opacity", mode === "heat" ? fade[1] : ho);
            map.setLayerZoomRange("nxheat", 0, 24);
          }
          if (hasLayer("nxheathit")) { map.setLayerZoomRange("nxheathit", 0, mode === "heat" ? hz : 24); map.setPaintProperty("nxheathit", "circle-radius", Math.max(6, (P.num(s, "heatRadius") || 28) * 0.55)); }
          ["nxpoints", "nxrawpts"].forEach(id => {
            if (!hasLayer(id)) return;
            const fading = mode === "heat";
            map.setPaintProperty(id, "circle-radius", (P.num(s, "pointSize") || 8) * (mode === "both" ? 0.6 : 1)); // smaller points let the glow read
            map.setPaintProperty(id, "circle-opacity", fading ? fade[0] : 1);
            map.setPaintProperty(id, "circle-stroke-opacity", fading ? fade[0] : 1);
            map.setLayerZoomRange(id, fading ? hz - 1 : 0, 24); // invisible points are not clickable either
          });
        } catch (e) { }
      };
      c._ensure = ensure;

      // Build the map once the container exists; afterwards only update the data.
      const build = el => {
        if (!el || st.el === el) return;
        st.el = el;
        // Read design-system colours from the hidden swatches.
        const sw = {};
        let root = el.parentNode; let hops = 0;
        while (root && hops < 6 && !(root.querySelector && root.querySelector("[data-nxmp-sw]"))) { root = root.parentNode; hops++; }
        KINDS.forEach(k => { const x = root && root.querySelector ? root.querySelector('[data-nxmp-sw="' + k + '"]') : null; sw[k] = x ? getComputedStyle(x).backgroundColor : "#1F4E79"; });
        if (extras) { const ox = root && root.querySelector ? root.querySelector('[data-nxmp-sw="orange"]') : null; sw.orange = ox ? getComputedStyle(ox).backgroundColor : "#E8710A"; }
        st.colours = sw;
        popupCss();
        Promise.all([loadOnce(P.prop(s, "libraryCss"), "css"), loadOnce(P.prop(s, "libraryUrl"), "js")]).then(() => {
          const gl = window.maplibregl; if (!gl) throw new Error("MapLibre did not load");
          const styleUrl = P.prop(s, "styleUrl");
          const map = new gl.Map({ container: el, style: styleUrl || OSM, center: [134, -26], zoom: 3, attributionControl: true, cooperativeGestures: P.bool(s, "cooperative") });
          st.map = map;
          map.addControl(new gl.NavigationControl({ showCompass: false }), "top-right");
          map.on("load", () => {
            c._ensure(); // adds the sources and layers the current properties need
            ["nxpoints", "nxclusters"].forEach(l => { map.on("mouseenter", l, () => { map.getCanvas().style.cursor = "pointer"; }); map.on("mouseleave", l, () => { map.getCanvas().style.cursor = ""; }); });
            st.ready = true; st.sig = ""; c._fit = fit; fit(); nx.redraw(c);
          });
          map.on("error", ev => { if (ev && ev.error && /style|Unauthorized|403|401/i.test(String(ev.error.message || ""))) { st.err = ev.error.message; nx.redraw(c); } });
        }).catch(e => { st.err = nx.toError(e).message; nx.redraw(c); });
      };
      c._pts = pts;
      // Push new data when the rows change.
      const sig = pts.map(p => p.key + ":" + p.lat + "," + p.lng + ":" + p.kind).join("|");
      c._groups = groups;
      c._rowFilter = target ? (p => { const v = p.r[aggBy]; if (v != null && v !== "") filterTarget(String(v), pts.filter(x => String(x.r[aggBy]) === String(v)).length); }) : null;
      const xsig = extras ? "#" + JSON.stringify([heatGeo(), gradGeo()]) : "";
      if (st.ready && st.map && sig + xsig !== st.sig) {
        st.sig = sig + xsig;
        try {
          if (extras) { ensure(); [["nxheatsrc", heatGeo], ["nxgradsrc", gradGeo], ["nxraw", geo]].forEach(x => { const src = st.map.getSource(x[0]); if (src) src.setData(x[1]()); }); }
          const src = st.map.getSource("nxpts"); if (src) src.setData(geo());
          if (P.bool(s, "refit")) fit();
        } catch (e) { }
      }
      // Properties or the switch changed: update the layers.
      if (st.ready && st.map && extras) {
        const psig = [mode, hz, P.prop(s, "heatRadius"), P.prop(s, "heatIntensity"), P.prop(s, "heatOpacity"), P.prop(s, "heatColours"), P.prop(s, "pointSize")].join("|");
        if (psig !== st.psig) { st.psig = psig; ensure(); }
      }

      const kids = [];
      const title = P.prop(s, "title");
      if (title) kids.push(h("p", { key: "t", class: "nx-mp-title" }, [title]));
      if (st.err) kids.push(h("div", { key: "e", class: "nx-mp-err" }, [P.txt(s, "textMapError", { error: st.err })]));
      const height = (P.num(s, "height") || 420) + "px";
      const mapKids = [
        h("div", { key: "map", class: "nx-mp-map", afterCreate: build, afterUpdate: build }, []),
        pts.length ? h("span", { key: "none" }, []) : h("div", { key: "none", class: "nx-mp-empty" }, [P.txt(s, "textEmpty")])
      ];
      if (extras && toggle) {
        const modes = [["points", "textModePoints"], [alt, "textModeHeat"]];
        mapKids.push(h("div", { key: "seg", class: "nx-mp-seg", role: "group", "aria-label": P.txt(s, "textModeGroup") }, modes.map((m, k) => h("button", {
          key: "m" + k, type: "button", class: (k === 0 ? mode === "points" : mode !== "points") ? "nx-mp-segon" : "nx-mp-segbtn", "aria-pressed": (k === 0 ? mode === "points" : mode !== "points") ? "true" : "false",
          onclick: () => { if (st.mode === m[0] || (!st.mode && mode === m[0])) return; st.mode = m[0]; st.psig = ""; try { st.popup && st.popup.remove(); } catch (e) { } nx.redraw(c); }
        }, [P.txt(s, m[1])]))));
      }
      // Legend overlay (bottom left, collapsible) for the heat ramp or the circle sizes and colours. Text carries the same information.
      if (extras && P.bool(s, "showLegend") && pts.length && mode !== "points") {
        const ov = [];
        if (mode === "heat" || mode === "both") {
          const lo = P.txt(s, "textHeatLow"), hi = P.txt(s, "textHeatHigh");
          const grad = heatStops().slice(1).map(x => x[1] + " " + Math.round(x[0] * 100) + "%").join(", ");
          ov.push(h("span", { key: "t", class: "nx-mp-ovt" }, [P.txt(s, "textLegendHeatTitle", { field: wF || P.txt(s, "textLegendCount") })]));
          ov.push(h("span", { key: "ramp", class: "nx-mp-ramp", "aria-hidden": "true", styles: { background: "linear-gradient(to right, " + grad + ")" } }, []));
          ov.push(h("span", { key: "rl", class: "nx-mp-ramplbl" }, [h("span", { key: "lo" }, [lo]), h("span", { key: "hi" }, [hi])]));
        }
        if (mode === "graduated") {
          if (vmax > 0 || !sF) {
            ov.push(h("span", { key: "st", class: "nx-mp-ovt" }, [P.txt(s, "textLegendSize", { field: sF || P.txt(s, "textLegendCount") })]));
            const rOf = v => vmax > 0 ? minR + (maxR - minR) * Math.sqrt(Math.max(0, v) / vmax) : (minR + maxR) / 2;
            // Samples are round 1-2-5 values, drawn to scale with each other but shrunk so the largest is about 24px across.
            const top = nice(vmax), low = nice(top.v / 4), samples = [top].concat(low.v > 0 && low.v < top.v ? [low] : []);
            const k = Math.min(1, 12 / Math.max(1, rOf(top.v)));
            ov.push(h("span", { key: "sz", class: "nx-mp-sizes" }, samples.map((n, i) => h("span", { key: "z" + i, class: "nx-mp-size" }, [h("span", { key: "c", class: "nx-mp-circle", "aria-hidden": "true", styles: { width: Math.max(4, Math.round(rOf(n.v) * k * 2)) + "px", height: Math.max(4, Math.round(rOf(n.v) * k * 2)) + "px" } }, []), h("span", { key: "v" }, [fmtNice(n)])]))));
            if (k < 1) ov.push(h("span", { key: "sn", class: "nx-mp-ovnote" }, [P.txt(s, "textLegendScale")]));
          }
          if (thresholds.length || cF) {
            ov.push(h("span", { key: "ct", class: "nx-mp-ovt" }, [P.txt(s, "textLegendColour", { field: cF || sF || P.txt(s, "textLegendCount") })]));
            if (thresholds.length) {
              const nb = thresholds.length + 1;
              for (let b = 0; b < nb; b++) {
                const rng = b === 0 ? P.txt(s, "textRangeUnder", { n: fmtN(thresholds[0]) }) : b === nb - 1 ? P.txt(s, "textRangeFrom", { n: fmtN(thresholds[b - 1]) }) : P.txt(s, "textRangeBetween", { a: fmtN(thresholds[b - 1]), b: fmtN(thresholds[b]) });
                ov.push(h("span", { key: "b" + b, class: "nx-mp-ovrow" }, [h("span", { key: "d", class: "nx-mp-chip nx-mp-sw-" + bandRole(b), "aria-hidden": "true" }, []), h("span", { key: "x" }, [P.txt(s, "textBand" + BAND_KEYS[b]) + " " + rng])]));
              }
            } else {
              const seen = {}; units.forEach(u => { const k2 = u.cv || ""; if (!seen[k2]) seen[k2] = { kind: u.kind, n: 0 }; seen[k2].n++; });
              Object.keys(seen).forEach(k2 => ov.push(h("span", { key: "s" + k2, class: "nx-mp-ovrow" }, [h("span", { key: "d", class: "nx-mp-chip nx-mp-sw-" + seen[k2].kind, "aria-hidden": "true" }, []), h("span", { key: "x" }, [k2 + " (" + seen[k2].n + ")"])])));
            }
          }
        }
        if (ov.length) {
          const open = st.legendOpen === null || st.legendOpen === undefined ? !P.bool(s, "legendCollapsed") : st.legendOpen;
          const label = mode === "graduated" ? P.txt(s, "textLegendSize", { field: sF || P.txt(s, "textLegendCount") }) : P.txt(s, "textLegendHeat", { low: P.txt(s, "textHeatLow"), high: P.txt(s, "textHeatHigh") });
          mapKids.push(h("div", { key: "ov", class: "nx-mp-ov", role: "group", "aria-label": label }, [
            h("button", { key: "lh", type: "button", class: "nx-mp-ovh", "aria-expanded": open ? "true" : "false", onclick: () => { st.legendOpen = !open; nx.redraw(c); } }, [h("span", { key: "a", "aria-hidden": "true" }, [open ? "\u25BE " : "\u25B8 "]), P.txt(s, "textLegend")]),
            open ? h("div", { key: "lb", class: "nx-mp-ovb" }, ov) : null
          ]));
        }
      }
      const mapEl = h("div", { key: "mapbox", class: "nx-mp-box", styles: { height } }, mapKids);
      const swatches = h("div", { key: "sw", class: "nx-mp-swatches", "aria-hidden": "true" }, (extras ? KINDS.concat(["orange"]) : KINDS).map(k => h("span", { key: k, "data-nxmp-sw": k, class: "nx-mp-sw-" + k }, [])));
      if (P.bool(s, "showList") && pts.length) {
        const list = h("div", { key: "list", class: "nx-mp-list", styles: { maxHeight: height } }, pts.map(p => h("button", {
          key: "r" + p.key, type: "button", class: "nx-mp-row" + (st.sel === p.key ? " nx-mp-row-on" : ""), onclick: () => { select(p, true); if (c._rowFilter) c._rowFilter(p); }
        }, [
          h("span", { key: "d", class: "nx-mp-dot nx-mp-sw-" + p.kind }, []),
          h("span", { key: "tx", class: "nx-mp-rtext" }, [h("span", { key: "t", class: "nx-mp-rtitle" }, [p.title]), p.sub || p.status ? h("span", { key: "s", class: "nx-mp-rsub" }, [[p.sub, p.status].filter(Boolean).join(" · ")]) : h("span", { key: "s" }, [])])
        ])));
        kids.push(h("div", { key: "split", class: "nx-mp-split" }, [list, mapEl, swatches]));
      } else kids.push(h("div", { key: "single", class: "nx-mp-single" }, [mapEl, swatches]));

      // Filtering bar: which rolled-up feature the target model is filtered to.
      if (st.filt || st.ferr) {
        const fk = [];
        if (st.filt) fk.push(h("span", { key: "t" }, [P.txt(s, "textFiltered", { value: st.filt.value, count: st.filt.count, noun: noun(st.filt.count) })]), h("button", { key: "clear", type: "button", class: "nx-mp-clear", onclick: () => c._clearFilter() }, [P.txt(s, "textClear")]));
        if (st.ferr) fk.push(h("span", { key: "e", class: "nx-mp-err" }, [st.ferr]));
        kids.push(h("div", { key: "fbar", class: "nx-mp-bar" }, fk));
      }

      // Legend.
      if (stF && P.bool(s, "showLegend") && mode !== "heat" && mode !== "graduated") {
        const seen = {}; pts.forEach(p => { if (p.status && !seen[p.status.toLowerCase()]) seen[p.status.toLowerCase()] = p; });
        kids.push(h("div", { key: "legend", class: "nx-mp-legend" }, Object.keys(seen).map(k => h("span", { key: k, class: "nx-mp-li" }, [h("span", { key: "d", class: "nx-mp-dot nx-mp-sw-" + seen[k].kind }, []), h("span", { key: "t" }, [seen[k].status + " (" + pts.filter(p => p.status.toLowerCase() === k).length + ")"])]))));
      }
      return wrap(kids);
    }
  });
});
