// NX Kit: 2x2 matrix (bubble chart), attribute schema.
//
// One bubble per row of any page model (or per group of rows), placed by two
// number fields, optionally sized by a third and coloured by a category or a
// number. Dividers split the plot into four named quadrants: impact against
// effort, growth against share, potential against performance and so on.
// Click a bubble (or, optionally, a quadrant) to list its rows underneath or to
// filter another model on the page. Bubbles can be reached and used from the
// keyboard. Every word shown is a property. Placeholders are listed on each
// text property.

const DATA = "Data", AXES = "Axes", QUAD = "Quadrants", SIZE = "Size and colour", BANDS = "Rating bands", BEHAVIOUR = "Behaviour", DISPLAY = "Display", TEXT = "Text";

// Colour roles. Orange is not a standard role, so it comes from the design
// system's orange where there is one.
const ROLES = [
  { value: "error", label: "Error (red)" }, { value: "orange", label: "Orange" }, { value: "warning", label: "Warning (amber)" },
  { value: "success", label: "Success (green)" }, { value: "primary", label: "Primary" }, { value: "neutral", label: "Neutral (grey)" }
];
const AGGS = [
  { value: "sum", label: "Sum" }, { value: "average", label: "Average" }, { value: "count", label: "Count of rows (no field needed)" },
  { value: "min", label: "Lowest" }, { value: "max", label: "Highest" }
];
const DIVIDERS = [
  { value: "none", label: "No divider" }, { value: "value", label: "At a fixed value" }, { value: "midpoint", label: "Halfway along the axis" },
  { value: "median", label: "Median of the bubbles" }, { value: "mean", label: "Average of the bubbles" }
];
const CORNERS = [
  { value: "", label: "None" }, { value: "tl", label: "Top left" }, { value: "tr", label: "Top right" },
  { value: "bl", label: "Bottom left" }, { value: "br", label: "Bottom right" }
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
const grouped = x => !!x.attr("groupField");
const sized = x => !!x.attr("sizeField") || (grouped(x) && x.attr("sizeAggregate") === "count");
const coloured = x => !!x.attr("colourField");
const divider = axis => x => x.attr(axis + "Divider") === "value";

let schema = {
  attributes: {
    // ---- Data ----
    model: { type: "model", category: DATA, label: "Model to show (one row per item)", required: true },
    xField: { type: "field", category: DATA, label: "X field (number, across)", default: "" },
    yField: { type: "field", category: DATA, label: "Y field (number, up)", default: "" },
    labelField: { type: "field", category: DATA, label: "Label field (shown beside bubbles and in the tooltip)", default: "" },
    groupField: { type: "field", category: DATA, label: "Roll rows up into one bubble per value of (optional)", default: "", rebuildBuilderPropsOnChange: true },
    xAggregate: { type: "picklist", category: DATA, label: "Rolled up: X is the", default: "sum", options: AGGS, showInBuilderFunc: grouped },
    yAggregate: { type: "picklist", category: DATA, label: "Rolled up: Y is the", default: "average", options: AGGS, showInBuilderFunc: grouped },
    titleField: { type: "field", category: DATA, label: "Title field for the list of rows (optional; blank = the label field, or one line per bubble when rolled up)", default: "" },

    // ---- Axes ----
    xLabel: { type: "string", category: AXES, label: "X axis title (also names the X value in the tooltip)", default: "X" },
    yLabel: { type: "string", category: AXES, label: "Y axis title (also names the Y value in the tooltip)", default: "Y" },
    xMin: { type: "number", category: AXES, label: "X axis: lowest value (blank = automatic)", default: "" },
    xMax: { type: "number", category: AXES, label: "X axis: highest value (blank = automatic)", default: "" },
    yMin: { type: "number", category: AXES, label: "Y axis: lowest value (blank = automatic)", default: "" },
    yMax: { type: "number", category: AXES, label: "Y axis: highest value (blank = automatic)", default: "" },
    xLog: { type: "boolean", category: AXES, label: "X axis: log scale (bubbles at zero or below are left out)", default: false },
    xReverse: { type: "boolean", category: AXES, label: "X axis: reverse (high values on the left)", default: false },
    yReverse: { type: "boolean", category: AXES, label: "Y axis: reverse (high values at the bottom)", default: false },
    xDecimals: { type: "number", category: AXES, label: "X: decimal places", default: "0" },
    xPrefix: { type: "string", category: AXES, label: "X: before the number (for example $)", default: "" },
    xSuffix: { type: "string", category: AXES, label: "X: after the number (for example %)", default: "" },
    xCompact: { type: "boolean", category: AXES, label: "X: short numbers (12.5K, 3.4M)", default: false },
    yDecimals: { type: "number", category: AXES, label: "Y: decimal places", default: "0" },
    yPrefix: { type: "string", category: AXES, label: "Y: before the number (for example $)", default: "" },
    ySuffix: { type: "string", category: AXES, label: "Y: after the number (for example %)", default: "" },
    yCompact: { type: "boolean", category: AXES, label: "Y: short numbers (12.5K, 3.4M)", default: false },
    showGrid: { type: "boolean", category: AXES, label: "Show grid lines", default: true },

    // ---- Quadrants ----
    xDivider: { type: "picklist", category: QUAD, label: "Vertical divider (splits X)", default: "midpoint", options: DIVIDERS, rebuildBuilderPropsOnChange: true },
    xDividerValue: { type: "number", category: QUAD, label: "Vertical divider: at this X value", default: "", showInBuilderFunc: divider("x") },
    yDivider: { type: "picklist", category: QUAD, label: "Horizontal divider (splits Y)", default: "midpoint", options: DIVIDERS, rebuildBuilderPropsOnChange: true },
    yDividerValue: { type: "number", category: QUAD, label: "Horizontal divider: at this Y value", default: "", showInBuilderFunc: divider("y") },
    showDividerValues: { type: "boolean", category: QUAD, label: "Show where each divider sits", default: true },
    quadTopLeft: { type: "string", category: QUAD, label: "Top left quadrant name (for example Major projects)", default: "" },
    quadTopRight: { type: "string", category: QUAD, label: "Top right quadrant name (for example Quick wins)", default: "" },
    quadBottomLeft: { type: "string", category: QUAD, label: "Bottom left quadrant name (for example Thankless tasks)", default: "" },
    quadBottomRight: { type: "string", category: QUAD, label: "Bottom right quadrant name (for example Fill-ins)", default: "" },
    quadTint: { type: "boolean", category: QUAD, label: "Tint alternate quadrants (subtle)", default: false },
    highlightQuadrant: { type: "picklist", category: QUAD, label: "Highlight one quadrant", default: "", options: CORNERS, rebuildBuilderPropsOnChange: true },
    highlightColour: { type: "picklist", category: QUAD, label: "Highlight colour", default: "success", options: ROLES, showInBuilderFunc: x => !!x.attr("highlightQuadrant") },
    quadrantClick: { type: "boolean", category: QUAD, label: "Click a quadrant to select every bubble in it", default: false },

    // ---- Size and colour ----
    sizeField: { type: "field", category: SIZE, label: "Size field (number; bubble area follows it; optional)", default: "", rebuildBuilderPropsOnChange: true },
    sizeAggregate: { type: "picklist", category: SIZE, label: "Rolled up: size is the", default: "sum", options: AGGS, showInBuilderFunc: grouped, rebuildBuilderPropsOnChange: true },
    sizeLabel: { type: "string", category: SIZE, label: "Name of the size measure", default: "Size", showInBuilderFunc: sized },
    sizeMin: { type: "number", category: SIZE, label: "Smallest bubble radius (px)", default: "5", showInBuilderFunc: sized },
    sizeMax: { type: "number", category: SIZE, label: "Largest bubble radius (px)", default: "30", showInBuilderFunc: sized },
    pointRadius: { type: "number", category: SIZE, label: "Bubble radius when there is no size field (px)", default: "8" },
    sizeDecimals: { type: "number", category: SIZE, label: "Size: decimal places", default: "0", showInBuilderFunc: sized },
    sizePrefix: { type: "string", category: SIZE, label: "Size: before the number (for example $)", default: "", showInBuilderFunc: sized },
    sizeSuffix: { type: "string", category: SIZE, label: "Size: after the number", default: "", showInBuilderFunc: sized },
    sizeCompact: { type: "boolean", category: SIZE, label: "Size: short numbers (12.5K, 3.4M)", default: false, showInBuilderFunc: sized },
    colourField: { type: "field", category: SIZE, label: "Colour field (text for category colours, or a number; optional)", default: "", rebuildBuilderPropsOnChange: true },
    colourMode: {
      type: "picklist", category: SIZE, label: "Colour by", default: "category", showInBuilderFunc: coloured, rebuildBuilderPropsOnChange: true,
      options: [{ value: "category", label: "Category (one colour per value)" }, { value: "bands", label: "Rating bands (number)" }, { value: "sequential", label: "Sequential scale (number)" }]
    },
    colourLabel: { type: "string", category: SIZE, label: "Name of the colour measure", default: "Colour", showInBuilderFunc: coloured },
    colourDecimals: { type: "number", category: SIZE, label: "Colour value: decimal places", default: "1", showInBuilderFunc: coloured },
    colourPrefix: { type: "string", category: SIZE, label: "Colour value: before the number", default: "", showInBuilderFunc: coloured },
    colourSuffix: { type: "string", category: SIZE, label: "Colour value: after the number", default: "", showInBuilderFunc: coloured },
    colourMin: { type: "number", category: SIZE, label: "Sequential: lowest value (blank = lowest in the data)", default: "", showInBuilderFunc: x => coloured(x) && x.attr("colourMode") === "sequential" },
    colourMax: { type: "number", category: SIZE, label: "Sequential: highest value (blank = highest in the data)", default: "", showInBuilderFunc: x => coloured(x) && x.attr("colourMode") === "sequential" },
    sequentialColour: { type: "picklist", category: SIZE, label: "Sequential: colour at the high end (the low end is pale)", default: "primary", options: ROLES, showInBuilderFunc: x => coloured(x) && x.attr("colourMode") === "sequential" },
    pointColour: { type: "picklist", category: SIZE, label: "Bubble colour when there is no colour field", default: "primary", options: ROLES },
    ...slots("cat", 12, SIZE, [["Value", { type: "string", label: "Category colour {n}: value" }], ["Colour", { type: "picklist", label: "Category colour {n}: colour", options: [{ value: "", label: "Automatic" }].concat(ROLES) }]]),

    // ---- Rating bands (colour by bands) ----
    ...slots("band", 6, BANDS, [
      ["Label", { type: "string", label: "Band {n}: name (rows run from the lowest band up)" }],
      ["From", { type: "number", label: "Band {n}: starts at this value (not needed for band 1)" }],
      ["Colour", { type: "picklist", label: "Band {n}: colour", options: ROLES }]
    ], [
      { Label: "Low", Colour: "success" }, { Label: "Medium", From: "5", Colour: "warning" },
      { Label: "High", From: "10", Colour: "orange" }, { Label: "Critical", From: "16", Colour: "error" }
    ]),

    // ---- Behaviour ----
    showList: { type: "boolean", category: BEHAVIOUR, label: "List the selected rows under the chart", default: true },
    listMax: { type: "number", category: BEHAVIOUR, label: "Most rows to list under the chart", default: "25" },
    targetModel: { type: "model", category: BEHAVIOUR, label: "Filter this model when a bubble or quadrant is selected (optional)", default: "", rebuildBuilderPropsOnChange: true },
    matchField: { type: "field", category: BEHAVIOUR, label: "One bubble per row: field that identifies the row (blank = the label field)", default: "", showInBuilderFunc: x => !!x.attr("targetModel") && !grouped(x) },
    targetMatchField: { type: "string", category: BEHAVIOUR, label: "Filtered model: its field for that value (blank = same name)", default: "", showInBuilderFunc: x => !!x.attr("targetModel") && !grouped(x) },
    targetGroupField: { type: "string", category: BEHAVIOUR, label: "Filtered model: its field for the roll-up value (blank = same name)", default: "", showInBuilderFunc: x => !!x.attr("targetModel") && grouped(x) },
    targetXField: { type: "string", category: BEHAVIOUR, label: "Quadrant filter: the filtered model's X field (blank = same name)", default: "", showInBuilderFunc: x => !!x.attr("targetModel") && !grouped(x) },
    targetYField: { type: "string", category: BEHAVIOUR, label: "Quadrant filter: the filtered model's Y field (blank = same name)", default: "", showInBuilderFunc: x => !!x.attr("targetModel") && !grouped(x) },
    clickEvent: { type: "string", category: BEHAVIOUR, label: "Publish this event when the selection changes (optional)", default: "" },
    showExport: { type: "boolean", category: BEHAVIOUR, label: "Show a Download CSV button", default: false },
    exportName: { type: "string", category: BEHAVIOUR, label: "Download file name (without .csv)", default: "matrix" },

    // ---- Display ----
    title: { type: "string", category: DISPLAY, label: "Heading (optional)", default: "" },
    subtitle: { type: "string", category: DISPLAY, label: "Subheading (optional)", default: "" },
    height: { type: "number", category: DISPLAY, label: "Chart height (px; shorter on narrow screens)", default: "460" },
    compact: { type: "boolean", category: DISPLAY, label: "Compact (smaller type and margins)", default: false },
    labels: {
      type: "picklist", category: DISPLAY, label: "Bubble labels", default: "room",
      options: [{ value: "room", label: "Where there is room (shortened or hidden otherwise)" }, { value: "selected", label: "Only for the selected bubbles" }, { value: "none", label: "None (tooltip only)" }]
    },
    showLegend: { type: "boolean", category: DISPLAY, label: "Show the colour and size legend", default: true },

    // ---- Text ----
    textSingular: { type: "string", category: TEXT, label: "One row is called", default: "item" },
    textPlural: { type: "string", category: TEXT, label: "Several rows are called", default: "items" },
    textChart: { type: "string", category: TEXT, label: "Chart accessible name (when there is no heading)", default: "Matrix" },
    textBlank: { type: "string", category: TEXT, label: "Name for blank roll-up values", default: "(blank)" },
    textUntitled: { type: "string", category: TEXT, label: "Bubble without a label", default: "(untitled)" },
    textOther: { type: "string", category: TEXT, label: "Legend: more categories than fit", default: "Other" },
    textNoColour: { type: "string", category: TEXT, label: "Legend and tooltip: no colour value", default: "No value" },
    textRangeUnder: { type: "string", category: TEXT, label: "Band range: lowest band ({to})", default: "under {to}" },
    textRangeBetween: { type: "string", category: TEXT, label: "Band range: middle bands ({from}, {to})", default: "{from} to under {to}" },
    textRangeOver: { type: "string", category: TEXT, label: "Band range: highest band ({from})", default: "{from} and over" },
    textTopLeft: { type: "string", category: TEXT, label: "Unnamed quadrant: top left", default: "Top left" },
    textTopRight: { type: "string", category: TEXT, label: "Unnamed quadrant: top right", default: "Top right" },
    textBottomLeft: { type: "string", category: TEXT, label: "Unnamed quadrant: bottom left", default: "Bottom left" },
    textBottomRight: { type: "string", category: TEXT, label: "Unnamed quadrant: bottom right", default: "Bottom right" },
    textMedian: { type: "string", category: TEXT, label: "Divider kind: median", default: "Median" },
    textMean: { type: "string", category: TEXT, label: "Divider kind: average", default: "Average" },
    textMidpoint: { type: "string", category: TEXT, label: "Divider kind: halfway", default: "Midpoint" },
    textFixed: { type: "string", category: TEXT, label: "Divider kind: fixed value", default: "Divider" },
    textDividerValue: { type: "string", category: TEXT, label: "Divider value ({kind}, {value})", default: "{kind} {value}" },
    textTipValue: { type: "string", category: TEXT, label: "Tooltip: one value line ({label}, {value})", default: "{label}: {value}" },
    textTipColour: { type: "string", category: TEXT, label: "Tooltip: colour line ({label}, {value}, {band})", default: "{label}: {value}{band}" },
    textTipCount: { type: "string", category: TEXT, label: "Tooltip: rows rolled up ({count}, {noun})", default: "{count} {noun}" },
    textTipQuadrant: { type: "string", category: TEXT, label: "Tooltip: quadrant line ({name})", default: "{name}" },
    textPointLabel: { type: "string", category: TEXT, label: "Bubble accessible name ({label}, {x}, {y}, {size}, {colour}, {quadrant})", default: "{label}. {x}. {y}. {size}. {colour}. {quadrant}" },
    textQuadLabel: { type: "string", category: TEXT, label: "Quadrant accessible name ({name}, {count}, {noun})", default: "{name}: {count} {noun}. Select all" },
    textSelected: { type: "string", category: TEXT, label: "Selected bubble heading ({label}, {count}, {noun})", default: "{label}" },
    textSelectedQuad: { type: "string", category: TEXT, label: "Selected quadrant heading ({name}, {count}, {noun})", default: "{name}: {count} {noun}" },
    textFiltered: { type: "string", category: TEXT, label: "Heading when another model is filtered ({label}, {count}, {noun})", default: "Showing {label} in the table" },
    textClear: { type: "string", category: TEXT, label: "Clear link", default: "Clear" },
    textMore: { type: "string", category: TEXT, label: "More rows than the list shows ({n})", default: "and {n} more" },
    textExport: { type: "string", category: TEXT, label: "Download CSV button", default: "Download CSV" },
    textCsvLabel: { type: "string", category: TEXT, label: "CSV: label column heading", default: "Label" },
    textCsvQuadrant: { type: "string", category: TEXT, label: "CSV: quadrant column heading", default: "Quadrant" },
    textCsvCount: { type: "string", category: TEXT, label: "CSV: rows column heading", default: "Rows" },
    textCsvRating: { type: "string", category: TEXT, label: "CSV: rating column heading", default: "Rating" },
    textExcluded: { type: "string", category: TEXT, label: "Rows left out of the chart ({count}, {noun})", default: "{count} {noun} not shown (a value is blank, or not above zero on a log scale)" },
    textEmpty: { type: "string", category: TEXT, label: "No rows in the model", default: "Nothing to show yet." },
    textNothing: { type: "string", category: TEXT, label: "Rows exist but none can be placed", default: "No rows have both values to place." },
    textLoading: { type: "string", category: TEXT, label: "Loading", default: "Loading…" },
    textError: { type: "string", category: TEXT, label: "Filter failed", default: "Couldn't filter the table." },
    textNoModel: { type: "string", category: TEXT, label: "Setup message: no model chosen", default: "Matrix: choose a model in the component's properties." },
    textNeedX: { type: "string", category: TEXT, label: "Setup message: no X field", default: "Matrix: choose the X field (or roll up and count rows)." },
    textNeedY: { type: "string", category: TEXT, label: "Setup message: no Y field", default: "Matrix: choose the Y field (or roll up and count rows)." }
  },
  nodes: {},
  properties: { context: true, renderConditions: true, styles: true, styleVariantConditions: true }
};

skuidModule.exports = schema;
