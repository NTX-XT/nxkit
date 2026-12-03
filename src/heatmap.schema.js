// NX Kit: risk heat map, attribute schema.
//
// A likelihood by impact matrix (5 by 5 unless you change it) that counts the
// rows of any page model in each cell, for risk registers and any other scored
// records (CAPA, safety observations, audit findings). Each cell is coloured by
// its rating band, from score = likelihood x impact. Select a cell to list its
// rows underneath, or to filter another model on the page (a table of the same
// records) to just those rows. An optional second pair of fields adds an
// Inherent / Residual style toggle.
// Every word shown is a property. Placeholders are listed on each text property.

const DATA = "Data", RATING = "Rating bands", BEHAVIOUR = "Behaviour", DISPLAY = "Display", TEXT = "Text";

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
    listMax: { type: "number", category: BEHAVIOUR, label: "Most rows to list under the matrix", default: "25" },
    clickEvent: { type: "string", category: BEHAVIOUR, label: "Publish this event when a cell is selected or cleared (optional)", default: "" },

    // ---- Display ----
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
