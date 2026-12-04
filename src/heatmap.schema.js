// NX Kit: risk heat map, attribute schema.
//
// A likelihood by impact matrix (5 by 5 unless you change it) that counts the
// rows of any page model in each cell, for risk registers and any other scored
// records (CAPA, safety observations, audit findings). Each cell is coloured by
// its rating band, from score = likelihood x impact. Select a cell to list its
// rows underneath, or to filter another model on the page (a table of the same
// records) to just those rows. An optional second pair of fields adds an
// Inherent / Residual style toggle.
// Three styles: count (cells coloured by band, each showing how many rows are in it),
// score (the classic risk matrix: each cell shows its score, with a count badge) and
// plot (a smooth gradient with each row drawn as a numbered marker; with a second pair
// of fields, hollow markers at the first pair join filled markers at the second by an
// arrow, so the effect of treatment shows). Also: axis swap and origin corner, a risk
// appetite line (a fixed score, or read from a model: its first row, or one row per group with
// the line following the chosen group chip), percent or no values, proportional circles, group
// chips, PNG and CSV export, and a compact mode for dashboard tiles.
// Plot markers carry their label only when they are big enough to read (9px radius or more); in a
// crowded cell they become plain dots, with the label in the tooltip and the accessible name.
// Movement: the first pair of fields (the first view, for example Inherent) is where a row starts,
// drawn as a hollow marker; the second pair (the second view, for example Residual) is where it ends,
// a filled marker joined to the first by an arrow (movementMode rows; the arrows are faint until a marker is hovered,
// focused or selected), or, with movementMode flows, one arrow per pair of cells with a count and a bubble per cell.
// Left on its default (auto), rows switches to flows when more than 30 rows moved (movementAutoFlows).
// A row whose two positions are the same shows one
// filled marker. With movement on, the view toggle is hidden.
// Every word shown is a property. Placeholders are listed on each text property.

const DATA = "Data", APPETITE = "Appetite", RATING = "Rating bands", BEHAVIOUR = "Behaviour", DISPLAY = "Display", TEXT = "Text";

// Colour roles for a band. Orange is not a standard role, so it comes from the
// design system's orange where there is one.
const BAND_COLOURS = [
  { value: "error", label: "Error (red)" }, { value: "orange", label: "Orange" }, { value: "warning", label: "Warning (amber)" },
  { value: "success", label: "Success (green)" }, { value: "primary", label: "Primary" }, { value: "neutral", label: "Neutral (grey)" }
];

let schema = {
  attributes: {
    // ---- Data ----
    model: { type: "model", category: DATA, label: "Model to count (one row per risk)", required: true },
    likelihoodField: { type: "field", category: DATA, label: "Likelihood field (whole number, 1 to the matrix size)", default: "" },
    impactField: { type: "field", category: DATA, label: "Impact field (whole number, 1 to the matrix size)", default: "" },
    likelihood2Field: { type: "field", category: DATA, label: "Second view: likelihood field (optional, for example residual)", default: "" },
    impact2Field: { type: "field", category: DATA, label: "Second view: impact field (optional, set both to show the toggle)", default: "" },
    titleField: { type: "field", category: DATA, label: "Title field for the list of rows (optional)", default: "" },
    labelField: { type: "field", category: DATA, label: "Marker label field, for example risk number (plot style; optional, falls back to the row number)", default: "" },
    groupField: { type: "field", category: DATA, label: "Group field for the chip filter above the matrix, for example category or site (optional)", default: "" },

    // ---- Appetite ----
    appetiteScore: { type: "number", category: APPETITE, label: "Risk appetite: highest score inside appetite (optional, draws a bold line)", default: "" },
    appetiteModel: { type: "model", category: APPETITE, label: "Model holding the appetite (optional; its first row is used, or one row per group when the group field below is set)", default: "" },
    appetiteField: { type: "field", category: APPETITE, label: "Field on that model with the appetite score (overrides the number above when it has a value)", default: "" },
    appetiteGroupField: { type: "field", category: APPETITE, label: "Field on that model naming the group each row is for, for example category (optional: with a group chip chosen, the row whose value equals the chip sets the line)", default: "" },
    appetiteAllMode: { type: "picklist", category: APPETITE, label: "With All chosen (and a group field set above), the appetite line is", default: "hide", options: [
      { value: "hide", label: "Hidden (each group has its own appetite)" },
      { value: "min", label: "The lowest appetite of any group (the strictest)" },
      { value: "max", label: "The highest appetite of any group" }] },

    // ---- Rating bands ----
    criticalFrom: { type: "number", category: RATING, label: "Critical from score (likelihood x impact)", default: "16" },
    criticalColour: { type: "picklist", category: RATING, label: "Critical colour", default: "error", options: BAND_COLOURS },
    highFrom: { type: "number", category: RATING, label: "High from score", default: "10" },
    highColour: { type: "picklist", category: RATING, label: "High colour", default: "orange", options: BAND_COLOURS },
    mediumFrom: { type: "number", category: RATING, label: "Medium from score (anything lower is Low)", default: "5" },
    mediumColour: { type: "picklist", category: RATING, label: "Medium colour", default: "warning", options: BAND_COLOURS },
    lowColour: { type: "picklist", category: RATING, label: "Low colour", default: "success", options: BAND_COLOURS },

    // ---- Behaviour ----
    targetModel: { type: "model", category: BEHAVIOUR, label: "Filter this model when a cell is selected (optional, instead of the list underneath)", default: "" },
    targetLikelihoodField: { type: "string", category: BEHAVIOUR, label: "Filtered model: its likelihood field name (blank = same name)", default: "" },
    targetImpactField: { type: "string", category: BEHAVIOUR, label: "Filtered model: its impact field name (blank = same name)", default: "" },
    targetLikelihood2Field: { type: "string", category: BEHAVIOUR, label: "Filtered model: its second-view likelihood field name (blank = same name)", default: "" },
    targetImpact2Field: { type: "string", category: BEHAVIOUR, label: "Filtered model: its second-view impact field name (blank = same name)", default: "" },
    targetLabelField: { type: "string", category: BEHAVIOUR, label: "Filtered model: its marker label field name, used when a plot marker is selected (blank = same name)", default: "" },
    targetGroupField: { type: "string", category: BEHAVIOUR, label: "Filtered model: its group field name, used by the chips (blank = same name)", default: "" },
    listMax: { type: "number", category: BEHAVIOUR, label: "Most rows to list under the matrix", default: "25" },
    clickEvent: { type: "string", category: BEHAVIOUR, label: "Publish this event when a cell is selected or cleared (optional)", default: "" },

    // ---- Display ----
    style: { type: "picklist", category: DISPLAY, label: "Style", default: "count", options: [
      { value: "count", label: "Count: cells coloured by rating, showing how many rows" },
      { value: "score", label: "Score: classic risk matrix, showing each cell's score" },
      { value: "plot", label: "Plot: gradient with a numbered marker per row" }] },
    showMovement: { type: "boolean", category: DISPLAY, label: "Plot: show movement from the first pair of fields (hollow) to the second (filled) with an arrow, when both are set", default: true },
    movementMode: { type: "picklist", category: DISPLAY, label: "Plot movement drawn as", default: "auto", options: [
      { value: "auto", label: "Automatic: rows, or flows when more rows moved than the number below" },
      { value: "rows", label: "Rows: an arrow for each row that moved (the arrows fade until a marker is hovered, focused or selected)" },
      { value: "flows", label: "Flows: one arrow for each pair of cells, thicker with more rows and labelled with the count" }] },
    movementAutoFlows: { type: "number", category: DISPLAY, label: "Automatic movement: switch to flows when more rows than this moved", default: "30" },
    valueMode: { type: "picklist", category: DISPLAY, label: "Count and score styles: value shown (the count)", default: "count", options: [
      { value: "count", label: "Count" }, { value: "percent", label: "Percent of rows shown" }, { value: "none", label: "None" }] },
    scaleByCount: { type: "boolean", category: DISPLAY, label: "Count style: draw a circle in each cell sized by its count", default: false },
    axisSwap: { type: "boolean", category: DISPLAY, label: "Put likelihood across the bottom and impact up the side", default: false },
    originCorner: { type: "picklist", category: DISPLAY, label: "Level 1 starts at", default: "bottom-left", options: [
      { value: "bottom-left", label: "Bottom left (levels rise upwards)" }, { value: "top-left", label: "Top left (levels rise downwards)" }] },
    compact: { type: "boolean", category: DISPLAY, label: "Compact (for dashboard tiles: no axis titles, level names or legend, tighter spacing)", default: false },
    showExport: { type: "boolean", category: DISPLAY, label: "Show an Export menu (Download PNG and Download CSV)", default: false },
    title: { type: "string", category: DISPLAY, label: "Heading (optional)", default: "" },
    size: { type: "number", category: DISPLAY, label: "Matrix size (2 to 10 levels each way)", default: "5" },
    cellSize: { type: "number", category: DISPLAY, label: "Cell width (px)", default: "60" },
    likelihoodTitle: { type: "string", category: DISPLAY, label: "Vertical axis title", default: "Likelihood" },
    impactTitle: { type: "string", category: DISPLAY, label: "Horizontal axis title", default: "Impact" },
    likelihoodLabels: { type: "string", category: DISPLAY, label: "Likelihood level names, lowest first (comma separated, optional)", default: "" },
    impactLabels: { type: "string", category: DISPLAY, label: "Impact level names, lowest first (comma separated, optional)", default: "" },
    showLegend: { type: "boolean", category: DISPLAY, label: "Show the rating legend", default: true },

    // ---- Text ----
    textView1: { type: "string", category: TEXT, label: "Toggle: first view", default: "Inherent" },
    textView2: { type: "string", category: TEXT, label: "Toggle: second view", default: "Residual" },
    textViewGroup: { type: "string", category: TEXT, label: "Toggle: accessible name", default: "Rating view" },
    textActionCritical: { type: "string", category: TEXT, label: "Score style legend: action for critical", default: "Stop" },
    textActionHigh: { type: "string", category: TEXT, label: "Score style legend: action for high", default: "Urgent action" },
    textActionMedium: { type: "string", category: TEXT, label: "Score style legend: action for medium", default: "Action" },
    textActionLow: { type: "string", category: TEXT, label: "Score style legend: action for low", default: "Monitor" },
    textAppetite: { type: "string", category: TEXT, label: "Legend: appetite line ({score})", default: "Appetite {score}" },
    textAppetiteGroup: { type: "string", category: TEXT, label: "Legend: appetite line for the chosen group ({group}, {score})", default: "{group} appetite {score}" },
    textAppetiteMin: { type: "string", category: TEXT, label: "Legend: appetite line when it is the lowest of the groups ({score})", default: "Lowest appetite {score}" },
    textAppetiteMax: { type: "string", category: TEXT, label: "Legend: appetite line when it is the highest of the groups ({score})", default: "Highest appetite {score}" },
    textAll: { type: "string", category: TEXT, label: "Group chips: all", default: "All" },
    textGroupLabel: { type: "string", category: TEXT, label: "Group chips: accessible name", default: "Filter by group" },
    textExport: { type: "string", category: TEXT, label: "Export menu button", default: "Export" },
    textExportPng: { type: "string", category: TEXT, label: "Export menu: PNG", default: "Download PNG" },
    textExportCsv: { type: "string", category: TEXT, label: "Export menu: CSV", default: "Download CSV" },
    textMarkerLabel: { type: "string", category: TEXT, label: "Plot marker accessible name ({title}, {label}, {likelihood}, {l}, {impact}, {i}, {score}, {rating})", default: "{title}, {likelihood} {l}, {impact} {i}, score {score}, {rating}" },
    textTipMove: { type: "string", category: TEXT, label: "Plot tooltip: movement line ({from}, {fromScore}, {to}, {toScore})", default: "{from} {fromScore} to {to} {toScore}" },
    textTipPosition: { type: "string", category: TEXT, label: "Tooltip: position line ({likelihood}, {l}, {impact}, {i})", default: "{likelihood} {l}, {impact} {i}" },
    textCritical: { type: "string", category: TEXT, label: "Rating name: critical", default: "Critical" },
    textHigh: { type: "string", category: TEXT, label: "Rating name: high", default: "High" },
    textMedium: { type: "string", category: TEXT, label: "Rating name: medium", default: "Medium" },
    textLow: { type: "string", category: TEXT, label: "Rating name: low", default: "Low" },
    textSingular: { type: "string", category: TEXT, label: "One row is called", default: "risk" },
    textPlural: { type: "string", category: TEXT, label: "Several rows are called", default: "risks" },
    textMatrix: { type: "string", category: TEXT, label: "Matrix accessible name (when there is no heading)", default: "Risk heat map" },
    textCellLabel: { type: "string", category: TEXT, label: "Cell accessible name ({likelihood}, {l}, {impact}, {i}, {rating}, {count}, {noun})", default: "{likelihood} {l}, {impact} {i}, {rating}, {count} {noun}" },
    textTipScore: { type: "string", category: TEXT, label: "Tooltip: score line ({score}, {rating})", default: "Score {score}: {rating}" },
    textTipCount: { type: "string", category: TEXT, label: "Tooltip: count line ({count}, {noun})", default: "{count} {noun}" },
    textSelected: { type: "string", category: TEXT, label: "Selected cell heading ({likelihood}, {l}, {impact}, {i}, {count}, {noun})", default: "{likelihood} {l}, {impact} {i}: {count} {noun}" },
    textFiltered: { type: "string", category: TEXT, label: "Heading when another model is filtered (same placeholders)", default: "Showing {count} {noun} in the table: {likelihood} {l}, {impact} {i}" },
    textClear: { type: "string", category: TEXT, label: "Clear link", default: "Clear" },
    textNone: { type: "string", category: TEXT, label: "Nothing in the selected cell", default: "Nothing in this cell." },
    textMore: { type: "string", category: TEXT, label: "More rows than the list shows ({n})", default: "and {n} more" },
    textUntitled: { type: "string", category: TEXT, label: "Row without a title", default: "(untitled)" },
    textUnscored: { type: "string", category: TEXT, label: "Rows left out of the matrix ({count}, {noun})", default: "{count} not scored" },
    textEmpty: { type: "string", category: TEXT, label: "No rows in the model", default: "No risks to show yet." },
    textLoading: { type: "string", category: TEXT, label: "Loading", default: "Loading…" },
    textError: { type: "string", category: TEXT, label: "Filter failed", default: "Couldn't filter the table." },
    textNoModel: { type: "string", category: TEXT, label: "Setup message: no model chosen", default: "Risk heat map: choose a model in the component's properties." },
    textNeedField: { type: "string", category: TEXT, label: "Setup message: fields missing", default: "Risk heat map: choose the likelihood and impact fields." }
  },
  nodes: {},
  properties: { context: true, renderConditions: true, styles: true, styleVariantConditions: true }
};

skuidModule.exports = schema;
