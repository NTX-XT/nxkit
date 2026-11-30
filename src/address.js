// NX Kit: address finder (nxkit__address)
//
// Type an address and pick from suggestions; the address, latitude and
// longitude (and optionally suburb, state, postcode and country) are written to
// the model's first row, which saves straight away by default. Pairs with the
// map component.
//
// Suggestions come from a geocoding service chosen in the properties:
//   photon     - Photon (photon.komoot.io), free, OpenStreetMap data, fair use;
//   locationiq - LocationIQ autocomplete, needs a key (it is visible in the page,
//                so restrict it to your Apps domain in LocationIQ);
// Results can be limited to countries (ISO codes, e.g. "au, nz").
//
// Publishes nxkit.address.picked { address, lat, lng }.
// Every element carries a key (see nxcommon redraw note).

const styles = skuidRequire("address.styles.js");
const schema = skuidRequire("address.schema.js");
const nx = skuidRequire("nxcommon.js");
const P = nx.forSchema(schema);
// Numbered slot properties and the text property each one fills (see nxcommon withSlots).
const SLOT_RULES = [{"to":"biasPoint","join":["biasLat","biasLng"]}];

// Normalise each provider's answer to { label, lat, lng, suburb, state, postcode, country, countryCode }.
function fromPhoton(j) {
  return ((j && j.features) || []).map(ft => {
    const p = ft.properties || {}, c = (ft.geometry && ft.geometry.coordinates) || [];
    const street = [p.housenumber, p.street].filter(Boolean).join(" ");
    // Keep a place name only when there is no street address, so a business at the address does not end up in the saved address.
    const first = p.name && !street ? p.name : "";
    const suburb = p.city || p.district || p.locality || "";
    const label = [first, street, suburb, [p.state, p.postcode].filter(Boolean).join(" "), p.country].filter(Boolean).join(", ");
    return { label, lat: c[1], lng: c[0], suburb, state: p.state || "", postcode: p.postcode || "", country: p.country || "", countryCode: String(p.countrycode || "").toLowerCase() };
  });
}
function fromLocationIq(j) {
  return (Array.isArray(j) ? j : []).map(x => {
    const a = x.address || {};
    return { label: x.display_name || x.display_place || "", lat: Number(x.lat), lng: Number(x.lon), suburb: a.suburb || a.city || a.town || a.village || "", state: a.state || "", postcode: a.postcode || "", country: a.country || "", countryCode: String(a.country_code || "").toLowerCase() };
  });
}

["nxkit__address", "address"].forEach(CID => {
  skuid.componentType.register(CID, {
    ...styles,
    schema,

    init(c) {
      c._st = { q: null, items: [], open: false, hi: -1, busy: false, msg: null, ok: false, timer: null, seq: 0 };
      c._sub = nx.subscribe("models.loaded", () => nx.redraw(c));
    },
    destroy(c) { nx.unsubscribe(c._sub); if (c._st.timer) clearTimeout(c._st.timer); },

    render(c, s, cpi, h) {

      s = nx.withSlots(s, SLOT_RULES);
      const st = c._st;
      const wrap = kids => h("div", { key: "nx-ad-root", class: "nx-ad" }, kids);
      const f = nx.findModel(s.model);
      const af = P.prop(s, "addressField");
      if (!f || !af) return wrap([h("div", { key: "err", class: "nx-ad-err" }, [P.txt(s, "textNoModel")])]);
      const m = f.model, row = nx.rows(f)[0];
      if (!row) return wrap([h("div", { key: "none", class: "nx-ad-note" }, [P.txt(s, "textNoRecord")])]);
      if (st.q === null) st.q = String(row[af] || "");
      const latF = P.prop(s, "latField"), lngF = P.prop(s, "lngField");

      // Read-only?
      const flag = String(P.prop(s, "roParam") || "").replace(/[^A-Za-z0-9_]/g, "");
      let readOnly = !!(flag && new RegExp("[?&]" + flag + "=1(&|$)").test(location.search));
      if (!readOnly) { try { const fld = m.getField(af); if (fld && fld.editable === false) readOnly = true; } catch (e) { } }

      const countries = P.list(s, "countries").map(x => x.toLowerCase());
      const search = q => {
        const my = ++st.seq;
        const provider = P.prop(s, "provider") || "photon";
        const limit = Math.max(1, Math.min(10, P.num(s, "maxResults") || 6));
        let url;
        if (provider === "locationiq") {
          const key = P.prop(s, "apiKey");
          if (!key) { st.busy = false; st.ok = false; st.msg = P.txt(s, "textNeedKey"); nx.redraw(c); return; }
          url = "https://api.locationiq.com/v1/autocomplete?key=" + encodeURIComponent(key) + "&q=" + encodeURIComponent(q) + "&limit=" + limit + "&dedupe=1&addressdetails=1" + (countries.length ? "&countrycodes=" + countries.join(",") : "");
        } else {
          // Photon has no country filter: ask for more and filter here. Bias towards a point if set.
          const bias = String(P.prop(s, "biasPoint") || "").split(",").map(Number);
          url = "https://photon.komoot.io/api/?q=" + encodeURIComponent(q) + "&limit=" + (countries.length ? 15 : limit) + "&lang=en" + (bias.length === 2 && bias.every(isFinite) ? "&lat=" + bias[0] + "&lon=" + bias[1] : "");
        }
        fetch(url).then(r => { if (!r.ok) throw new Error(r.status + " " + r.statusText); return r.json(); }).then(j => {
          if (my !== st.seq) return;
          let items = provider === "locationiq" ? fromLocationIq(j) : fromPhoton(j);
          if (countries.length) items = items.filter(x => countries.indexOf(x.countryCode) >= 0);
          st.items = items.filter(x => x.label && isFinite(x.lat) && isFinite(x.lng)).slice(0, limit);
          st.open = true; st.hi = st.items.length ? 0 : -1; st.busy = false; st.msg = st.items.length ? null : P.txt(s, "textNoResults");
          st.ok = false; nx.redraw(c);
        }).catch(e => { if (my !== st.seq) return; st.busy = false; st.ok = false; st.msg = P.txt(s, "textError", { error: nx.toError(e).message }); nx.redraw(c); });
      };
      const onInput = e => {
        st.q = e.target.value;
        if (st.timer) clearTimeout(st.timer);
        if (st.q.trim().length < Math.max(2, P.num(s, "minChars") || 3)) { st.items = []; st.open = false; st.msg = null; nx.redraw(c); return; }
        st.busy = true;
        st.timer = setTimeout(() => search(st.q.trim()), Math.max(200, P.num(s, "delayMs") || 350));
      };
      const pick = it => {
        if (!it) return;
        const upd = {}; upd[af] = it.label;
        if (latF) upd[latF] = Math.round(it.lat * 1e5) / 1e5;
        if (lngF) upd[lngF] = Math.round(it.lng * 1e5) / 1e5;
        [["suburbField", "suburb"], ["stateField", "state"], ["postcodeField", "postcode"], ["countryField", "country"]].forEach(([p, k]) => { const fn = P.prop(s, p); if (fn) upd[fn] = it[k]; });
        st.q = it.label; st.open = false; st.items = []; st.hi = -1;
        try { m.updateRow(row, upd); } catch (e) { st.ok = false; st.msg = P.txt(s, "textError", { error: e.message }); nx.redraw(c); return; }
        nx.publish("nxkit.address.picked", { address: it.label, lat: it.lat, lng: it.lng });
        if (!P.bool(s, "saveOnPick")) { st.ok = true; st.msg = P.txt(s, "textUnsaved"); nx.redraw(c); return; }
        st.busy = true; st.msg = null; nx.redraw(c);
        Promise.resolve(m.save()).then(r => { if (r && r.totalsuccess === false) throw new Error("save failed"); st.busy = false; st.ok = true; st.msg = P.txt(s, "textSaved"); nx.redraw(c); })
          .catch(e => { st.busy = false; st.ok = false; st.msg = P.txt(s, "textError", { error: nx.toError(e).message }); nx.redraw(c); });
      };
      const onKey = e => {
        if (!st.open || !st.items.length) return;
        if (e.key === "ArrowDown") { e.preventDefault(); st.hi = (st.hi + 1) % st.items.length; nx.redraw(c); }
        else if (e.key === "ArrowUp") { e.preventDefault(); st.hi = (st.hi - 1 + st.items.length) % st.items.length; nx.redraw(c); }
        else if (e.key === "Enter") { e.preventDefault(); pick(st.items[st.hi]); }
        else if (e.key === "Escape") { st.open = false; nx.redraw(c); }
      };

      const kids = [];
      const label = P.prop(s, "label");
      const listId = "nxad-" + (c.id || "x") + "-list";
      if (label) kids.push(h("label", { key: "l", class: "nx-ad-label" }, [label]));
      if (readOnly) {
        kids.push(h("div", { key: "ro", class: "nx-ad-value" }, [String(row[af] || P.txt(s, "textNone"))]));
      } else {
        kids.push(h("div", { key: "box", class: "nx-ad-box" }, [
          h("input", { key: "i", type: "text", class: "nx-ad-input", value: st.q, placeholder: P.txt(s, "textPlaceholder"), autocomplete: "off", role: "combobox", "aria-expanded": String(!!st.open), "aria-controls": listId, "aria-autocomplete": "list", oninput: onInput, onkeydown: onKey, onblur: () => setTimeout(() => { if (st.open) { st.open = false; nx.redraw(c); } }, 200) }, []),
          st.open && st.items.length ? h("div", { key: "list", id: listId, role: "listbox", class: "nx-ad-list" }, st.items.map((it, i) => h("div", {
            key: "o" + i, role: "option", "aria-selected": String(i === st.hi), class: "nx-ad-opt" + (i === st.hi ? " nx-ad-opt-on" : ""),
            onmousedown: e => { e.preventDefault(); pick(it); }
          }, [it.label]))) : h("span", { key: "list" }, [])
        ]));
      }
      const lat = latF ? row[latF] : null, lng = lngF ? row[lngF] : null;
      if (P.bool(s, "showCoords") && lat != null && lng != null && lat !== "" && lng !== "") kids.push(h("div", { key: "co", class: "nx-ad-note" }, [P.txt(s, "textCoords", { lat, lng })]));
      if (st.busy) kids.push(h("div", { key: "busy", class: "nx-ad-note" }, [P.txt(s, "textSearching")]));
      if (st.msg) kids.push(h("div", { key: "msg", class: st.ok ? "nx-ad-ok" : "nx-ad-err" }, [st.msg]));
      const attr = (P.prop(s, "provider") || "photon") === "photon" ? P.txt(s, "textAttribution") : "";
      if (attr && !readOnly) kids.push(h("div", { key: "attr", class: "nx-ad-attr" }, [attr]));
      return wrap(kids);
    }
  });
});
