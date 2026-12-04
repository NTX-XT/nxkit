// NX Kit: map, attribute schema.
//
// Sites, assets, incidents or customers as points on an interactive map, with
// popups, status colours, an optional list and clustering. The Display mode adds
// geographic heat maps: a density heat layer (optionally weighted, for example by
// a residual risk score), proportional circles scaled and coloured by value, or both,
// optionally rolled up by a field such as site.

const DATA = "Data", DISPLAY = "Display", BEHAVIOUR = "Behaviour", TEXT = "Text", HEAT = "Heat and sized circles";

// Colour roles for a band or a ramp step. Orange is not a standard role, so it comes
// from the design system's orange where there is one.
const BAND_COLOURS = [
  { value: "error", label: "Error (red)" }, { value: "orange", label: "Orange" }, { value: "warning", label: "Warning (amber)" },
  { value: "success", label: "Success (green)" }, { value: "primary", label: "Primary" }, { value: "neutral", label: "Neutral (grey)" }
];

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

    // ---- Heat and sized circles (display = heat, graduated or both) ----
    display: { type: "picklist", category: HEAT, label: "Display", default: "points", options: [
      { value: "points", label: "Points (default)" }, { value: "heat", label: "Heat (density, zoom in to see the records)" },
      { value: "graduated", label: "Graduated (circles sized and coloured by value)" }, { value: "both", label: "Both (heat underneath, points on top)" }] },
    showModeToggle: { type: "boolean", category: HEAT, label: "Show a Points / Heat switch on the map", default: false },
    weightField: { type: "field", category: HEAT, label: "Heat weight field (number, blank = each record counts 1)", default: "" },
    aggregateBy: { type: "field", category: HEAT, label: "Roll up by field, for example site (heat and graduated)", default: "" },
    aggregateFn: { type: "picklist", category: HEAT, label: "Roll up as", default: "sum", options: [
      { value: "sum", label: "Sum" }, { value: "count", label: "Count of records" }, { value: "avg", label: "Average" }, { value: "max", label: "Highest" }] },
    heatRadius: { type: "number", category: HEAT, label: "Heat radius (px)", default: "28" },
    heatIntensity: { type: "number", category: HEAT, label: "Heat intensity", default: "1" },
    heatOpacity: { type: "number", category: HEAT, label: "Heat opacity (0 to 1)", default: "0.85" },
    heatColours: { type: "string", category: HEAT, label: "Heat colours, low to high (roles or #hex, comma list; blank = success, warning, error)", default: "" },
    heatMaxZoom: { type: "number", category: HEAT, label: "Zoom at which heat has faded to individual points", default: "9" },
    sizeField: { type: "field", category: HEAT, label: "Circle size field (number, blank = record count)", default: "" },
    minRadius: { type: "number", category: HEAT, label: "Smallest circle radius (px)", default: "8" },
    maxRadius: { type: "number", category: HEAT, label: "Largest circle radius (px)", default: "34" },
    colourField: { type: "field", category: HEAT, label: "Circle colour field (blank = the size value)", default: "" },
    bandThresholds: { type: "string", category: HEAT, label: "Colour bands: up to three thresholds, low to high (for example 5,10,16; blank = colour rules above)", default: "" },
    bandLowColour: { type: "picklist", category: HEAT, label: "Band colour: low", default: "success", options: BAND_COLOURS },
    bandMediumColour: { type: "picklist", category: HEAT, label: "Band colour: medium", default: "warning", options: BAND_COLOURS },
    bandHighColour: { type: "picklist", category: HEAT, label: "Band colour: high", default: "orange", options: BAND_COLOURS },
    bandCriticalColour: { type: "picklist", category: HEAT, label: "Band colour: critical", default: "error", options: BAND_COLOURS },
    legendCollapsed: { type: "boolean", category: HEAT, label: "Start with the heat / size legend collapsed", default: false },
    targetModel: { type: "model", category: HEAT, label: "Filter this model when a rolled-up feature is clicked (optional)", default: "" },
    targetField: { type: "string", category: HEAT, label: "Filtered model: its field name (blank = same as the roll-up field)", default: "" },

    // ---- Behaviour ----
    styleUrl: { type: "string", category: BEHAVIOUR, label: "Map style URL (blank = OpenStreetMap tiles)", default: "" },
    cooperative: { type: "boolean", category: BEHAVIOUR, label: "Ctrl/two fingers to zoom (page scrolls past the map)", default: true },
    libraryUrl: { type: "string", category: BEHAVIOUR, label: "MapLibre script URL", default: "https://unpkg.com/maplibre-gl@4.3.2/dist/maplibre-gl.js" },
    libraryCss: { type: "string", category: BEHAVIOUR, label: "MapLibre stylesheet URL", default: "https://unpkg.com/maplibre-gl@4.3.2/dist/maplibre-gl.css" },

    // ---- Text ----
    textOpen: { type: "string", category: TEXT, label: "Popup link", default: "Open" },
    textEmpty: { type: "string", category: TEXT, label: "No points", default: "No locations to show." },
    textMapError: { type: "string", category: TEXT, label: "Map error ({error})", default: "The map couldn't load: {error}" },
    textHeatLow: { type: "string", category: TEXT, label: "Heat legend: low end", default: "Lower" },
    textHeatHigh: { type: "string", category: TEXT, label: "Heat legend: high end", default: "Higher" },
    textLegendHeat: { type: "string", category: TEXT, label: "Heat legend: accessible description ({low}, {high})", default: "Heat map: colour runs from {low} to {high}." },
    textLegendHeatTitle: { type: "string", category: TEXT, label: "Heat legend: heading ({field})", default: "Heat: {field}" },
    textLegend: { type: "string", category: TEXT, label: "Legend: button name", default: "Legend" },
    textLegendScale: { type: "string", category: TEXT, label: "Size legend: scale note", default: "Samples drawn smaller than on the map" },
    textLegendSize: { type: "string", category: TEXT, label: "Size legend: heading ({field})", default: "Circle size: {field}" },
    textLegendColour: { type: "string", category: TEXT, label: "Colour legend: heading ({field})", default: "Colour: {field}" },
    textLegendCount: { type: "string", category: TEXT, label: "Name used for the count of records in legends", default: "Records" },
    textBandLow: { type: "string", category: TEXT, label: "Band name: low", default: "Low" },
    textBandMedium: { type: "string", category: TEXT, label: "Band name: medium", default: "Medium" },
    textBandHigh: { type: "string", category: TEXT, label: "Band name: high", default: "High" },
    textBandCritical: { type: "string", category: TEXT, label: "Band name: critical", default: "Critical" },
    textRangeUnder: { type: "string", category: TEXT, label: "Band range: lowest ({n})", default: "under {n}" },
    textRangeBetween: { type: "string", category: TEXT, label: "Band range: middle ({a}, {b})", default: "{a} to under {b}" },
    textRangeFrom: { type: "string", category: TEXT, label: "Band range: highest ({n})", default: "{n} or more" },
    textFnSum: { type: "string", category: TEXT, label: "Roll-up name: sum", default: "Total" },
    textFnCount: { type: "string", category: TEXT, label: "Roll-up name: count", default: "Records" },
    textFnAvg: { type: "string", category: TEXT, label: "Roll-up name: average", default: "Average" },
    textFnMax: { type: "string", category: TEXT, label: "Roll-up name: highest", default: "Highest" },
    textGroupCount: { type: "string", category: TEXT, label: "Roll-up popup: count line ({count}, {noun})", default: "{count} {noun}" },
    textGroupValue: { type: "string", category: TEXT, label: "Roll-up popup: value line ({fn}, {value})", default: "{fn}: {value}" },
    textGroupMore: { type: "string", category: TEXT, label: "Roll-up popup: more rows than listed ({n})", default: "and {n} more" },
    textSingular: { type: "string", category: TEXT, label: "One record is called", default: "record" },
    textPlural: { type: "string", category: TEXT, label: "Several records are called", default: "records" },
    textModeGroup: { type: "string", category: TEXT, label: "Switch: accessible name", default: "Map view" },
    textModePoints: { type: "string", category: TEXT, label: "Switch: points", default: "Points" },
    textModeHeat: { type: "string", category: TEXT, label: "Switch: heat", default: "Heat" },
    textFiltered: { type: "string", category: TEXT, label: "Filtering bar ({value}, {count}, {noun})", default: "Showing {value} ({count} {noun}) in the table" },
    textClear: { type: "string", category: TEXT, label: "Filtering bar: clear link", default: "Clear" },
    textFilterError: { type: "string", category: TEXT, label: "Filtering error", default: "Couldn't filter the table." },
    textNoModel: { type: "string", category: TEXT, label: "Setup message", default: "Map: choose a model and the latitude and longitude fields in the component's properties." }
  },
  nodes: {},
  properties: { context: true, renderConditions: true, styles: true, styleVariantConditions: true }
};

skuidModule.exports = schema;
