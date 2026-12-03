// NX Kit: heat treemap, attribute schema.
//
// Rectangles sized by one measure and coloured by another, grouped by up to two
// levels (for example risks by category then site, sized by residual score and
// coloured by rating band). Each row of any page model is a tile, or the tiles
// are the groups themselves (aggregate mode). Colour by rating bands, a
// sequential or diverging scale, or by category. Click a group header to zoom in,
// click a tile to select it: that either lists the rows underneath or filters
// another model on the page. Tiles can be reached and used from the keyboard.
// Every word shown is a property. Placeholders are listed on each text property.

const DATA = "Data", SIZE = "Size and colour", BANDS = "Rating bands", BEHAVIOUR = "Behaviour", DISPLAY = "Display", TEXT = "Text";

// Colour roles. Orange is not a standard role, so it comes from the design
// system's orange where there is one.
const ROLES = [
  { value: "error", label: "Error (red)" }, { value: "orange", label: "Orange" }, { value: "warning", label: "Warning (amber)" },
  { value: "success", label: "Success (green)" }, { value: "primary", label: "Primary" }, { value: "neutral", label: "Neutral (grey)" }
];

// Numbered slots (NX Kit property standard): the next row appears in the composer
// once the row before it is filled in. defs: [name, attribute, default].
function slots(prefix, max, category, defs, defaults) {
  const out = {};
  for (let n = 1; n <= max; n++) defs.forEach((d, i) => {
    const a = Object.assign({ default: "" }, d[1], { category: category, label: d[1].label.split("{n}").join(String(n)) });
    const dv = defaults && defaults[n - 1] && defaults[n - 1][d[0]];
    if (dv !== undefined) a.default = dv;
    if (i === 0) a.rebuildBuilderPropsOnChange = true;
    if (n > 1) a.showInBuilderFunc = x => !!x.attr(prefix + (n - 1) + defs[0][0]);
    out[prefix + n + d[0]] = a;
  });
  return out;
}

let schema = {
  attributes: {
    // ---- Data ----
    model: { type: "model", category: DATA, label: "Model to show (one row per item)", required: true },
    groupField: { type: "field", category: DATA, label: "Group by (level 1)", default: "" },
    subgroupField: { type: "field", category: DATA, label: "Then group by (level 2, optional)", default: "" },
    labelField: { type: "field", category: DATA, label: "Tile label field (one tile per row)", default: "" },
    leafMode: {
      type: "picklist", category: DATA, label: "Tiles are", default: "rows",
      options: [{ value: "rows", label: "Rows (one tile per row, grouped)" }, { value: "aggregate", label: "Groups (one tile per deepest group, rows combined)" }]
    },
    titleField: { type: "field", category: DATA, label: "Title field for the list of rows (optional, defaults to the tile label)", default: "" },

    // ---- Size and colour ----
    sizeField: { type: "field", category: SIZE, label: "Size field (number; blank, zero and negative rows are left out)", default: "" },
    sizeAggregate: {
      type: "picklist", category: SIZE, label: "Combine sizes by (groups mode; a tile per row only needs sum or count)", default: "sum",
      options: [{ value: "sum", label: "Sum" }, { value: "count", label: "Count of rows (no size field needed)" }, { value: "average", label: "Average" }]
    },
    sizeLabel: { type: "string", category: SIZE, label: "Name of the size measure", default: "Size" },
    colourField: { type: "field", category: SIZE, label: "Colour field (number, or text for category colours)", default: "" },
    colourMode: {
      type: "picklist", category: SIZE, label: "Colour by", default: "bands",
      options: [{ value: "bands", label: "Rating bands" }, { value: "sequential", label: "Sequential scale" }, { value: "diverging", label: "Diverging scale (around a midpoint)" }, { value: "category", label: "Category (one colour per value)" }]
    },
    colourAggregate: {
      type: "picklist", category: SIZE, label: "Colour of a group or combined tile", default: "weighted",
      options: [{ value: "weighted", label: "Average, weighted by size" }, { value: "worst", label: "Worst (highest value; furthest from the midpoint on a diverging scale)" }]
    },
    colourLabel: { type: "string", category: SIZE, label: "Name of the colour measure", default: "Colour" },
    colourMin: { type: "number", category: SIZE, label: "Sequential and diverging: lowest value (blank = lowest in the data)", default: "" },
    colourMax: { type: "number", category: SIZE, label: "Sequential and diverging: highest value (blank = highest in the data)", default: "" },
    sequentialColour: { type: "picklist", category: SIZE, label: "Sequential: colour at the high end (the low end is pale)", default: "primary", options: ROLES },
    midpoint: { type: "number", category: SIZE, label: "Diverging: midpoint value", default: "0" },
    negativeColour: { type: "picklist", category: SIZE, label: "Diverging: colour below the midpoint", default: "error", options: ROLES },
    positiveColour: { type: "picklist", category: SIZE, label: "Diverging: colour above the midpoint", default: "success", options: ROLES },
    ...slots("cat", 12, SIZE, [["Value", { type: "string", label: "Category colour {n}: value" }], ["Colour", { type: "picklist", label: "Category colour {n}: colour (or a #hex colour in the text form)", options: [{ value: "", label: "Automatic" }].concat(ROLES) }]]),
    categoryColours: { showInBuilder: false, type: "string", category: SIZE, label: "Category colours as value=colour pairs, comma separated, for example Open=warning,Closed=success (other values get automatic colours)", default: "" },

    // ---- Rating bands (colour by bands) ----
    ...slots("band", 6, BANDS, [
      ["Label", { type: "string", label: "Band {n}: name (rows run from the lowest band up)" }],
      ["From", { type: "number", label: "Band {n}: starts at this value (not needed for band 1)" }],
      ["Colour", { type: "picklist", label: "Band {n}: colour", options: ROLES }]
    ], [
      { Label: "Low", Colour: "success" }, { Label: "Medium", From: "5", Colour: "warning" },
      { Label: "High", From: "10", Colour: "orange" }, { Label: "Critical", From: "16", Colour: "error" }
    ]),
    bandThresholds: { showInBuilder: false, type: "string", category: BANDS, label: "Band thresholds, comma separated, for example 5,10,16 (used with the band names and colours below instead of the rows above)", default: "" },
    bandLabels: { showInBuilder: false, type: "string", category: BANDS, label: "Band names, comma separated, lowest first, for example Low,Medium,High,Critical", default: "" },
    bandColours: { showInBuilder: false, type: "string", category: BANDS, label: "Band colours, comma separated, lowest first, for example success,warning,orange,error", default: "" },

    // ---- Behaviour ----
    targetModel: { type: "model", category: BEHAVIOUR, label: "Filter this model when a tile is selected (optional, instead of the list underneath)", default: "" },
    targetGroupField: { type: "string", category: BEHAVIOUR, label: "Filtered model: its group field name (blank = same name)", default: "" },
    targetSubgroupField: { type: "string", category: BEHAVIOUR, label: "Filtered model: its sub-group field name (blank = same name)", default: "" },
    targetLabelField: { type: "string", category: BEHAVIOUR, label: "Filtered model: its tile label field name (blank = same name)", default: "" },
    filterLeaf: { type: "boolean", category: BEHAVIOUR, label: "Tile per row: also filter on the tile label, so only that row stays", default: true },
    listMax: { type: "number", category: BEHAVIOUR, label: "Most rows to list under the map", default: "25" },
    clickEvent: { type: "string", category: BEHAVIOUR, label: "Publish this event when a tile is selected or cleared (optional)", default: "" },
    showExport: { type: "boolean", category: BEHAVIOUR, label: "Show a Download CSV button", default: false },
    exportName: { type: "string", category: BEHAVIOUR, label: "Download file name (without .csv)", default: "treemap" },

    // ---- Display ----
    title: { type: "string", category: DISPLAY, label: "Heading (optional)", default: "" },
    height: { type: "number", category: DISPLAY, label: "Map height (px)", default: "420" },
    compact: { type: "boolean", category: DISPLAY, label: "Compact tiles (smaller type and headers)", default: false },
    showLegend: { type: "boolean", category: DISPLAY, label: "Show the colour legend", default: true },
    showTotals: { type: "boolean", category: DISPLAY, label: "Show each group's total in its header", default: true },
    showGroupColour: { type: "boolean", category: DISPLAY, label: "Show each group's colour as a dot in its header", default: true },
    animate: { type: "boolean", category: DISPLAY, label: "Animate zooming", default: true },
    sizeDecimals: { type: "number", category: DISPLAY, label: "Size: decimal places", default: "0" },
    sizePrefix: { type: "string", category: DISPLAY, label: "Size: before the number (for example $)", default: "" },
    sizeSuffix: { type: "string", category: DISPLAY, label: "Size: after the number (for example k)", default: "" },
    colourDecimals: { type: "number", category: DISPLAY, label: "Colour value: decimal places", default: "1" },
    colourPrefix: { type: "string", category: DISPLAY, label: "Colour value: before the number", default: "" },
    colourSuffix: { type: "string", category: DISPLAY, label: "Colour value: after the number (for example %)", default: "" },

    // ---- Text ----
    textSingular: { type: "string", category: TEXT, label: "One row is called", default: "item" },
    textPlural: { type: "string", category: TEXT, label: "Several rows are called", default: "items" },
    textMap: { type: "string", category: TEXT, label: "Map accessible name (when there is no heading)", default: "Treemap" },
    textBreadcrumb: { type: "string", category: TEXT, label: "Zoom path accessible name", default: "Treemap path" },
    textAll: { type: "string", category: TEXT, label: "Zoom path: the top level", default: "All" },
    textBlank: { type: "string", category: TEXT, label: "Name for blank group values", default: "(blank)" },
    textUntitled: { type: "string", category: TEXT, label: "Tile without a label", default: "(untitled)" },
    textOther: { type: "string", category: TEXT, label: "Legend: more categories than fit", default: "Other" },
    textNoColour: { type: "string", category: TEXT, label: "Legend and tooltip: no colour value", default: "No value" },
    textRangeUnder: { type: "string", category: TEXT, label: "Band range: lowest band ({to})", default: "under {to}" },
    textRangeBetween: { type: "string", category: TEXT, label: "Band range: middle bands ({from}, {to})", default: "{from} to under {to}" },
    textRangeOver: { type: "string", category: TEXT, label: "Band range: highest band ({from})", default: "{from} and over" },
    textTipSize: { type: "string", category: TEXT, label: "Tooltip: size line ({label}, {value}, {share})", default: "{label}: {value} ({share} of total)" },
    textTipColour: { type: "string", category: TEXT, label: "Tooltip: colour line ({label}, {value}, {band})", default: "{label}: {value}{band}" },
    textTipCount: { type: "string", category: TEXT, label: "Tooltip: rows combined ({count}, {noun})", default: "{count} {noun}" },
    textTileLabel: { type: "string", category: TEXT, label: "Tile accessible name ({path}, {size}, {colour})", default: "{path}. {size}. {colour}" },
    textGroupLabel: { type: "string", category: TEXT, label: "Group header accessible name ({path}, {size}, {colour})", default: "{path}. {size}. {colour}. Zoom in" },
    textSelected: { type: "string", category: TEXT, label: "Selected tile heading ({path}, {size}, {count}, {noun})", default: "{path}: {size}" },
    textFiltered: { type: "string", category: TEXT, label: "Heading when another model is filtered (same placeholders)", default: "Showing {path} in the table" },
    textClear: { type: "string", category: TEXT, label: "Clear link", default: "Clear" },
    textMore: { type: "string", category: TEXT, label: "More rows than the list shows ({n})", default: "and {n} more" },
    textExport: { type: "string", category: TEXT, label: "Download CSV button", default: "Download CSV" },
    textCsvRating: { type: "string", category: TEXT, label: "CSV: rating column heading", default: "Rating" },
    textExcluded: { type: "string", category: TEXT, label: "Rows left out of the map ({count}, {noun})", default: "{count} not shown (size is blank, zero or negative)" },
    textEmpty: { type: "string", category: TEXT, label: "No rows in the model", default: "Nothing to show yet." },
    textNothing: { type: "string", category: TEXT, label: "Rows exist but none has a size", default: "No rows have a size to show." },
    textLoading: { type: "string", category: TEXT, label: "Loading", default: "Loading…" },
    textError: { type: "string", category: TEXT, label: "Filter failed", default: "Couldn't filter the table." },
    textNoModel: { type: "string", category: TEXT, label: "Setup message: no model chosen", default: "Treemap: choose a model in the component's properties." },
    textNeedGroup: { type: "string", category: TEXT, label: "Setup message: no group field", default: "Treemap: choose the field to group by." },
    textNeedSize: { type: "string", category: TEXT, label: "Setup message: no size field", default: "Treemap: choose the size field, or set Combine sizes by to Count." }
  },
  nodes: {},
  properties: { context: true, renderConditions: true, styles: true, styleVariantConditions: true }
};

skuidModule.exports = schema;
