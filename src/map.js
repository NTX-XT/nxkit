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
// Publishes nxkit.map.selected { id }.
// Every element carries a key (see nxcommon redraw note).

const styles = skuidRequire("map.styles.js");
const schema = skuidRequire("map.schema.js");
const nx = skuidRequire("nxcommon.js");
const P = nx.forSchema(schema);
// Numbered slot properties and the text property each one fills (see nxcommon withSlots).
const SLOT_RULES = [{"p":"colour","m":8,"k":["Value","Colour"],"o":[["colours","map:Colour"]]},{"p":"popup","m":4,"k":["Field"],"o":[["popupFields","list"]]},{"to":"center","join":["centerLat","centerLng"]}];
const KINDS = ["primary", "success", "warning", "error", "neutral"];

const loads = {};
function loadOnce(url, kind) {
  if (loads[url]) return loads[url];
  loads[url] = new Promise((res, rej) => {
    const el = document.createElement(kind === "css" ? "link" : "script");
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
  el.textContent = ".nxmp-pop{font:inherit;font-size:13px;line-height:1.4;color:#1F2532;display:flex;flex-direction:column;gap:2px}.nxmp-pop-t{font-weight:700;font-size:14px}.nxmp-pop-s{color:#5B6070}.nxmp-pop-f{color:#3A3F4B}.nxmp-pop-a{margin-top:6px;font-weight:700;text-decoration:none}";
  document.head.appendChild(el);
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
      c._st = { map: null, el: null, ready: false, err: null, sel: null, popup: null, sig: "", colours: null };
      c._sub = nx.subscribe("models.loaded", () => nx.redraw(c));
    },
    destroy(c) { nx.unsubscribe(c._sub); try { c._st.map && c._st.map.remove(); } catch (e) { } },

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

      const pts = [];
      nx.rows(f).forEach((r, i) => {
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

      const select = (p, fly) => {
        if (!st.map || !p) return;
        st.sel = p.key; nx.publish("nxkit.map.selected", { id: p.key });
        try { st.popup && st.popup.remove(); } catch (e) { }
        st.popup = new window.maplibregl.Popup({ closeButton: true, maxWidth: "280px", offset: 10 }).setLngLat([p.lng, p.lat]).setHTML(popupHtml(p)).addTo(st.map);
        if (fly) st.map.flyTo({ center: [p.lng, p.lat], zoom: Math.max(st.map.getZoom(), P.num(s, "focusZoom") || 12) });
        nx.redraw(c);
      };
      c._select = select;
      const fit = () => {
        if (!st.map || !pts.length) return;
        const centre = String(P.prop(s, "center") || "").split(",").map(Number);
        if (centre.length === 2 && centre.every(isFinite)) { st.map.jumpTo({ center: [centre[1], centre[0]], zoom: P.num(s, "zoom") || 5 }); return; }
        if (pts.length === 1) { st.map.jumpTo({ center: [pts[0].lng, pts[0].lat], zoom: P.num(s, "focusZoom") || 12 }); return; }
        const b = new window.maplibregl.LngLatBounds();
        pts.forEach(p => b.extend([p.lng, p.lat]));
        st.map.fitBounds(b, { padding: 48, maxZoom: 13, duration: 0 });
      };

      // Build the map once the container exists; afterwards only update the data.
      const build = el => {
        if (!el || st.el === el) return;
        st.el = el;
        // Read design-system colours from the hidden swatches.
        const sw = {};
        let root = el.parentNode; let hops = 0;
        while (root && hops < 6 && !(root.querySelector && root.querySelector("[data-nxmp-sw]"))) { root = root.parentNode; hops++; }
        KINDS.forEach(k => { const x = root && root.querySelector ? root.querySelector('[data-nxmp-sw="' + k + '"]') : null; sw[k] = x ? getComputedStyle(x).backgroundColor : "#1F4E79"; });
        st.colours = sw;
        popupCss();
        Promise.all([loadOnce(P.prop(s, "libraryCss"), "css"), loadOnce(P.prop(s, "libraryUrl"), "js")]).then(() => {
          const gl = window.maplibregl; if (!gl) throw new Error("MapLibre did not load");
          const styleUrl = P.prop(s, "styleUrl");
          const map = new gl.Map({ container: el, style: styleUrl || OSM, center: [134, -26], zoom: 3, attributionControl: true, cooperativeGestures: P.bool(s, "cooperative") });
          st.map = map;
          map.addControl(new gl.NavigationControl({ showCompass: false }), "top-right");
          map.on("load", () => {
            const cluster = P.bool(s, "cluster");
            map.addSource("nxpts", Object.assign({ type: "geojson", data: geo() }, cluster ? { cluster: true, clusterRadius: 40, clusterMaxZoom: 11 } : {}));
            if (cluster) map.addLayer({ id: "nxclusters", type: "circle", source: "nxpts", filter: ["has", "point_count"], paint: { "circle-color": sw.primary, "circle-opacity": 0.85, "circle-radius": ["step", ["get", "point_count"], 14, 10, 18, 50, 24], "circle-stroke-width": 3, "circle-stroke-color": "#FFFFFF" } });
            map.addLayer({ id: "nxpoints", type: "circle", source: "nxpts", filter: cluster ? ["!", ["has", "point_count"]] : ["all"], paint: { "circle-color": ["get", "colour"], "circle-radius": P.num(s, "pointSize") || 8, "circle-stroke-width": 2, "circle-stroke-color": "#FFFFFF" } });
            map.on("click", "nxpoints", e => { const ft = e.features && e.features[0]; const p = ft && c._pts.find(x => x.key === ft.properties.key); if (p) c._select(p, false); });
            if (cluster) map.on("click", "nxclusters", e => { map.easeTo({ center: e.features[0].geometry.coordinates, zoom: map.getZoom() + 2 }); });
            ["nxpoints", "nxclusters"].forEach(l => { map.on("mouseenter", l, () => { map.getCanvas().style.cursor = "pointer"; }); map.on("mouseleave", l, () => { map.getCanvas().style.cursor = ""; }); });
            st.ready = true; st.sig = ""; c._fit = fit; fit(); nx.redraw(c);
          });
          map.on("error", ev => { if (ev && ev.error && /style|Unauthorized|403|401/i.test(String(ev.error.message || ""))) { st.err = ev.error.message; nx.redraw(c); } });
        }).catch(e => { st.err = nx.toError(e).message; nx.redraw(c); });
      };
      c._pts = pts;
      // Push new data when the rows change.
      const sig = pts.map(p => p.key + ":" + p.lat + "," + p.lng + ":" + p.kind).join("|");
      if (st.ready && st.map && sig !== st.sig) {
        st.sig = sig;
        try { st.map.getSource("nxpts").setData(geo()); if (P.bool(s, "refit")) fit(); } catch (e) { }
      }

      const kids = [];
      const title = P.prop(s, "title");
      if (title) kids.push(h("p", { key: "t", class: "nx-mp-title" }, [title]));
      if (st.err) kids.push(h("div", { key: "e", class: "nx-mp-err" }, [P.txt(s, "textMapError", { error: st.err })]));
      const height = (P.num(s, "height") || 420) + "px";
      const mapEl = h("div", { key: "mapbox", class: "nx-mp-box", styles: { height } }, [
        h("div", { key: "map", class: "nx-mp-map", afterCreate: build, afterUpdate: build }, []),
        pts.length ? h("span", { key: "none" }, []) : h("div", { key: "none", class: "nx-mp-empty" }, [P.txt(s, "textEmpty")])
      ]);
      const swatches = h("div", { key: "sw", class: "nx-mp-swatches", "aria-hidden": "true" }, KINDS.map(k => h("span", { key: k, "data-nxmp-sw": k, class: "nx-mp-sw-" + k }, [])));
      if (P.bool(s, "showList") && pts.length) {
        const list = h("div", { key: "list", class: "nx-mp-list", styles: { maxHeight: height } }, pts.map(p => h("button", {
          key: "r" + p.key, type: "button", class: "nx-mp-row" + (st.sel === p.key ? " nx-mp-row-on" : ""), onclick: () => select(p, true)
        }, [
          h("span", { key: "d", class: "nx-mp-dot nx-mp-sw-" + p.kind }, []),
          h("span", { key: "tx", class: "nx-mp-rtext" }, [h("span", { key: "t", class: "nx-mp-rtitle" }, [p.title]), p.sub || p.status ? h("span", { key: "s", class: "nx-mp-rsub" }, [[p.sub, p.status].filter(Boolean).join(" · ")]) : h("span", { key: "s" }, [])])
        ])));
        kids.push(h("div", { key: "split", class: "nx-mp-split" }, [list, mapEl, swatches]));
      } else kids.push(h("div", { key: "single", class: "nx-mp-single" }, [mapEl, swatches]));

      // Legend.
      if (stF && P.bool(s, "showLegend")) {
        const seen = {}; pts.forEach(p => { if (p.status && !seen[p.status.toLowerCase()]) seen[p.status.toLowerCase()] = p; });
        kids.push(h("div", { key: "legend", class: "nx-mp-legend" }, Object.keys(seen).map(k => h("span", { key: k, class: "nx-mp-li" }, [h("span", { key: "d", class: "nx-mp-dot nx-mp-sw-" + seen[k].kind }, []), h("span", { key: "t" }, [seen[k].status + " (" + pts.filter(p => p.status.toLowerCase() === k).length + ")"])]))));
      }
      return wrap(kids);
    }
  });
});
