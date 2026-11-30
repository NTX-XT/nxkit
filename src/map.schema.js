// NX Kit: map, attribute schema.
//
// Sites, assets, incidents or customers as points on an interactive map, with
// popups, status colours, an optional list and clustering.

const DATA = "Data", DISPLAY = "Display", BEHAVIOUR = "Behaviour", TEXT = "Text";

// Numbered slots (NX Kit property standard): a list or a value map is entered one row at a
// time. The next row appears in the composer once the row before it is filled in, so no
// property needs a typed format. The component turns the rows into what its code reads.
const NX_COLOURS = [{ value: "", label: "Default" }, { value: "primary", label: "Primary" }, { value: "success", label: "Success (green)" }, { value: "warning", label: "Warning (amber)" }, { value: "error", label: "Error (red)" }, { value: "neutral", label: "Neutral (grey)" }];
const NX_COLUMNS = [1, 2, 3, 4, 5, 6, 7, 8].map(n => ({ value: String(n), label: "Column " + n }));
function slots(prefix, max, category, defs) {
  const out = {};
  for (let n = 1; n <= max; n++) defs.forEach((d, i) => {
    const a = Object.assign({ default: "" }, d[1], { category: category, label: d[1].label.split("{n}").join(String(n)) });
    if (i === 0) a.rebuildBuilderPropsOnChange = true;
    if (n > 1) a.showInBuilderFunc = x => !!x.attr(prefix + (n - 1) + defs[0][0]);
    out[prefix + n + d[0]] = a;
  });
  return out;
}

let schema = {
  attributes: {
    // ---- Data ----
    model: { type: "model", category: DATA, label: "Model", required: true },
    latField: { type: "field", category: DATA, label: "Latitude field", default: "" },
    lngField: { type: "field", category: DATA, label: "Longitude field", default: "" },
    titleField: { type: "field", category: DATA, label: "Title field", default: "" },
    subtitleField: { type: "field", category: DATA, label: "Subtitle field (optional)", default: "" },
    statusField: { type: "field", category: DATA, label: "Colour by field (optional)", default: "" },
    ...slots("colour", 8, "Data", [["Value", { type: "string", label: "Colour rule {n}: value" }], ["Colour", { type: "picklist", label: "Colour rule {n}: colour", options: NX_COLOURS }]]),
    colours: { showInBuilder: false, type: "string", category: DATA, label: "Colours (Value=primary|success|warning|error|neutral, ...)", default: "" },
    ...slots("popup", 4, "Data", [["Field", { type: "field", label: "Popup detail field {n}" }]]),
    popupFields: { showInBuilder: false, type: "string", category: DATA, label: "More fields in the popup (comma list, optional)", default: "" },
    linkUrl: { type: "template", category: DATA, label: "Popup link ({field} merges, optional)", default: "" },

    // ---- Display ----
    title: { type: "string", category: DISPLAY, label: "Heading (optional)", default: "" },
    height: { type: "number", category: DISPLAY, label: "Height (px)", default: "420" },
    showList: { type: "boolean", category: DISPLAY, label: "List beside the map", default: true },
    showLegend: { type: "boolean", category: DISPLAY, label: "Legend under the map", default: true },
    cluster: { type: "boolean", category: DISPLAY, label: "Group nearby points", default: false },
    pointSize: { type: "number", category: DISPLAY, label: "Point size (px)", default: "8" },
    centerLat: { type: "number", category: "Display", label: "Fixed centre: latitude (blank = fit all points)", default: "" },
    centerLng: { type: "number", category: "Display", label: "Fixed centre: longitude", default: "" },
    center: { showInBuilder: false, type: "string", category: DISPLAY, label: "Fixed centre (lat, lng; blank = fit all points)", default: "" },
    zoom: { type: "number", category: DISPLAY, label: "Zoom with a fixed centre", default: "5" },
    focusZoom: { type: "number", category: DISPLAY, label: "Zoom when flying to a point", default: "12" },
    refit: { type: "boolean", category: DISPLAY, label: "Refit when the data changes (e.g. a filter)", default: true },

    // ---- Behaviour ----
    styleUrl: { type: "string", category: BEHAVIOUR, label: "Map style URL (blank = OpenStreetMap tiles)", default: "" },
    cooperative: { type: "boolean", category: BEHAVIOUR, label: "Ctrl/two fingers to zoom (page scrolls past the map)", default: true },
    libraryUrl: { type: "string", category: BEHAVIOUR, label: "MapLibre script URL", default: "https://unpkg.com/maplibre-gl@4.3.2/dist/maplibre-gl.js" },
    libraryCss: { type: "string", category: BEHAVIOUR, label: "MapLibre stylesheet URL", default: "https://unpkg.com/maplibre-gl@4.3.2/dist/maplibre-gl.css" },

    // ---- Text ----
    textOpen: { type: "string", category: TEXT, label: "Popup link", default: "Open" },
    textEmpty: { type: "string", category: TEXT, label: "No points", default: "No locations to show." },
    textMapError: { type: "string", category: TEXT, label: "Map error ({error})", default: "The map couldn't load: {error}" },
    textNoModel: { type: "string", category: TEXT, label: "Setup message", default: "Map: choose a model and the latitude and longitude fields in the component's properties." }
  },
  nodes: {},
  properties: { context: true, renderConditions: true, styles: true, styleVariantConditions: true }
};

skuidModule.exports = schema;
