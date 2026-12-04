// NX Kit: scoring table, attribute schema.
//
// A decision matrix, the consulting way of comparing options against criteria.
// Each row of a page model is an option (a vendor, a solution, a partner); the
// criteria are numbered slots, each a field holding the option's score on a scale
// (1 to 5 by default). Each score is drawn as a Harvey ball (empty, quarter, half,
// three quarters, full; or empty, half, full), with a legend that says what each fill
// means. Criteria can carry a weight, a direction (higher or lower is better) and a
// group heading; a criterion can also show its value as a number, a tick or cross, or
// text. A weighted total column (as a percent or a score) can sort the rows, and the
// top option, or the one a field marks as recommended, is highlighted with a tag.
// Transposed layout puts the criteria down the side and the options across the top.
// Select an option to filter another model on the page. Every word shown is a
// property. Placeholders are listed on each text property.

const DATA = "Data", CRITERIA = "Criteria", SCALE = "Scale and balls", TOTAL = "Weighted total", DISPLAY = "Display", BEHAVIOUR = "Behaviour", TEXT = "Text";

// Numbered slots (NX Kit property standard): a list is entered one row at a time.
// The next row appears in the composer once the row before it is filled in, so no
// property needs a typed format.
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

const SHOW = [
  { value: "ball", label: "Harvey ball (the score on the scale)" },
  { value: "number", label: "Number (the value as it is)" },
  { value: "tick", label: "Tick or cross (yes or no)" },
  { value: "text", label: "Text (the value as it is)" }
];
const DIRECTION = [{ value: "higher", label: "Higher is better" }, { value: "lower", label: "Lower is better" }];

let schema = {
  attributes: {
    // ---- Data ----
    model: { type: "model", category: DATA, label: "Model of options (one row per option, for example a vendor)", required: true },
    labelField: { type: "field", category: DATA, label: "Option name field", default: "" },
    subtitleField: { type: "field", category: DATA, label: "Option subtitle field (optional, shown under the name)", default: "" },
    recommendedField: { type: "field", category: DATA, label: "Recommended field (optional, yes or no; used when the highlight is set to this field)", default: "" },
    detailField: { type: "field", category: DATA, label: "Detail field (optional, shown when an option is selected)", default: "" },

    // ---- Criteria (numbered slots) ----
    ...slots("crit", 10, CRITERIA, [
      ["Field", { type: "field", label: "Criterion {n}: field" }],
      ["Label", { type: "string", label: "Criterion {n}: column heading (blank = the field name)" }],
      ["Show", { type: "picklist", label: "Criterion {n}: show as", default: "ball", options: SHOW }],
      ["Weight", { type: "string", label: "Criterion {n}: weight (a number; blank = 1 for a Harvey ball; a number or tick counts in the total only with a weight; 0 = shown but not counted)" }],
      ["Direction", { type: "picklist", label: "Criterion {n}: direction", default: "higher", options: DIRECTION }],
      ["Group", { type: "string", label: "Criterion {n}: group heading (optional; next criteria with the same heading share it)" }],
      ["Prefix", { type: "string", label: "Criterion {n}: prefix for a number (optional, for example $)" }],
      ["Suffix", { type: "string", label: "Criterion {n}: suffix for a number (optional, for example d)" }]
    ]),

    // ---- Scale and balls ----
    scaleMin: { type: "number", category: SCALE, label: "Scale minimum (an empty ball)", default: "1" },
    scaleMax: { type: "number", category: SCALE, label: "Scale maximum (a full ball)", default: "5" },
    levels: {
      type: "picklist", category: SCALE, label: "Ball levels", default: "5",
      options: [{ value: "5", label: "5 levels (empty, quarter, half, three quarters, full)" }, { value: "3", label: "3 levels (empty, half, full)" }]
    },
    ballColour: {
      type: "picklist", category: SCALE, label: "Ball colour", default: "primary",
      options: [{ value: "primary", label: "Primary" }, { value: "neutral", label: "Text colour" }, { value: "level", label: "By level (red to green)" }]
    },
    showNumbers: { type: "boolean", category: SCALE, label: "Show the score beside each ball", default: false },
    ballSize: { type: "number", category: SCALE, label: "Ball size in px (0 = automatic)", default: "0" },
    missingAs: {
      type: "picklist", category: SCALE, label: "A missing score", default: "zero",
      options: [{ value: "zero", label: "Counts as the lowest score in the total" }, { value: "skip", label: "Is left out of that option's total" }]
    },

    // ---- Weighted total ----
    showTotal: { type: "boolean", category: TOTAL, label: "Show the weighted total", default: true },
    totalFormat: {
      type: "picklist", category: TOTAL, label: "Show the total as", default: "percent",
      options: [{ value: "percent", label: "A percent (100% = the best score on every criterion)" }, { value: "score", label: "A score on the scale (weighted average)" }]
    },
    totalDecimals: { type: "string", category: TOTAL, label: "Decimal places in the total (blank = automatic: none for a percent, one for a score)", default: "" },
    showTotalBar: { type: "boolean", category: TOTAL, label: "Show a bar under the total", default: true },
    showWeights: { type: "boolean", category: TOTAL, label: "Show each criterion's share of the weight under its heading", default: true },
    sortBy: {
      type: "picklist", category: TOTAL, label: "Order the options by", default: "model",
      options: [{ value: "model", label: "The model's order" }, { value: "total", label: "Weighted total, highest first" }, { value: "label", label: "Name" }]
    },
    sortable: { type: "boolean", category: TOTAL, label: "Viewers can sort by clicking a column heading", default: true },
    highlight: {
      type: "picklist", category: TOTAL, label: "Highlight", default: "top",
      options: [{ value: "none", label: "Nothing" }, { value: "top", label: "The option with the highest total" }, { value: "field", label: "Options the recommended field marks yes" }]
    },

    // ---- Display ----
    title: { type: "string", category: DISPLAY, label: "Heading (optional)", default: "" },
    subtitle: { type: "string", category: DISPLAY, label: "Subheading (optional)", default: "" },
    layout: {
      type: "picklist", category: DISPLAY, label: "Layout", default: "rows",
      options: [{ value: "rows", label: "Options down the side, criteria across" }, { value: "columns", label: "Transposed: criteria down the side, options across (few options, many criteria)" }]
    },
    showLegend: { type: "boolean", category: DISPLAY, label: "Show the legend (needed: a Harvey ball can't be read without it)", default: true },
    decimals: { type: "string", category: DISPLAY, label: "Decimal places for numbers (blank = automatic)", default: "" },
    compact: { type: "boolean", category: DISPLAY, label: "Compact (smaller type, balls and padding)", default: false },
    showExport: { type: "boolean", category: DISPLAY, label: "Show a Download CSV button", default: false },
    exportName: { type: "string", category: DISPLAY, label: "Download file name", default: "scoring-table.csv" },

    // ---- Behaviour ----
    selectable: { type: "boolean", category: BEHAVIOUR, label: "Viewers can select an option (click a row, or Enter on its name)", default: true },
    targetModel: { type: "model", category: BEHAVIOUR, label: "Filter this model when an option is selected (optional)", default: "" },
    ...slots("filter", 3, BEHAVIOUR, [
      ["Field", { type: "field", label: "Filter {n}: option field to match (blank on filter 1 = the option name field)" }],
      ["Target", { type: "string", label: "Filter {n}: the filtered model's field (blank = same name)" }]
    ]),
    clickEvent: { type: "string", category: BEHAVIOUR, label: "Publish this event when an option is selected or cleared (optional)", default: "" },

    // ---- Text ----
    textOption: { type: "string", category: TEXT, label: "Heading of the option column", default: "Option" },
    textSubtitleColumn: { type: "string", category: TEXT, label: "Download: heading of the subtitle column", default: "Details" },
    textCriterion: { type: "string", category: TEXT, label: "Heading of the criterion column (transposed layout)", default: "Criterion" },
    textTotal: { type: "string", category: TEXT, label: "Heading of the weighted total", default: "Weighted score" },
    textRecommended: { type: "string", category: TEXT, label: "Recommended tag", default: "Recommended" },
    textWeightShare: { type: "string", category: TEXT, label: "Weight under a heading ({pct})", default: "{pct}% weight" },
    textLowerBetter: { type: "string", category: TEXT, label: "Under a heading when lower is better", default: "lower is better" },
    textLevel1: { type: "string", category: TEXT, label: "5 levels: empty ball", default: "Poor" },
    textLevel2: { type: "string", category: TEXT, label: "5 levels: quarter ball", default: "Fair" },
    textLevel3: { type: "string", category: TEXT, label: "5 levels: half ball", default: "Good" },
    textLevel4: { type: "string", category: TEXT, label: "5 levels: three quarter ball", default: "Very good" },
    textLevel5: { type: "string", category: TEXT, label: "5 levels: full ball", default: "Excellent" },
    textLevel3Low: { type: "string", category: TEXT, label: "3 levels: empty ball", default: "Not met" },
    textLevel3Mid: { type: "string", category: TEXT, label: "3 levels: half ball", default: "Partly met" },
    textLevel3High: { type: "string", category: TEXT, label: "3 levels: full ball", default: "Fully met" },
    textLegendItem: { type: "string", category: TEXT, label: "Legend entry ({label}, {value} = the score it stands for)", default: "{label} ({value})" },
    textLegendTitle: { type: "string", category: TEXT, label: "Legend heading", default: "Key" },
    textLegendPercent: { type: "string", category: TEXT, label: "Legend note on a percent total ({min}, {max})", default: "Weighted score: the weighted average of the scored criteria, where {max} on every one is 100%." },
    textLegendScore: { type: "string", category: TEXT, label: "Legend note on a score total ({min}, {max})", default: "Weighted score: the weighted average of the scored criteria, on the {min} to {max} scale." },
    textCellLabel: { type: "string", category: TEXT, label: "Ball accessible name and tooltip ({option}, {criterion}, {value}, {min}, {max}, {level})", default: "{option}, {criterion}: {value} of {max}, {level}" },
    textValueLabel: { type: "string", category: TEXT, label: "Number, tick or text accessible name ({option}, {criterion}, {value})", default: "{option}, {criterion}: {value}" },
    textNoValue: { type: "string", category: TEXT, label: "Accessible name of a missing value ({option}, {criterion})", default: "{option}, {criterion}: no score" },
    textTotalLabel: { type: "string", category: TEXT, label: "Total accessible name ({option}, {total}, {value})", default: "{option}, {total}: {value}" },
    textMissing: { type: "string", category: TEXT, label: "Shown for a missing value", default: "–" },
    textYes: { type: "string", category: TEXT, label: "Yes (tick)", default: "Yes" },
    textNo: { type: "string", category: TEXT, label: "No (cross)", default: "No" },
    textPercent: { type: "string", category: TEXT, label: "Percent ({n})", default: "{n}%" },
    textSortBy: { type: "string", category: TEXT, label: "Sort button accessible name ({column})", default: "Sort by {column}" },
    textSelect: { type: "string", category: TEXT, label: "Option button accessible name ({option})", default: "Select {option}" },
    textTable: { type: "string", category: TEXT, label: "Table accessible name (when there is no heading)", default: "Scoring table" },
    textSelected: { type: "string", category: TEXT, label: "Selected option heading ({option}, {total})", default: "Selected: {option}" },
    textFiltered: { type: "string", category: TEXT, label: "Heading when another model is filtered ({option}, {total})", default: "Showing records for {option}" },
    textClear: { type: "string", category: TEXT, label: "Clear link", default: "Clear" },
    textExport: { type: "string", category: TEXT, label: "Download button", default: "Download CSV" },
    textEmpty: { type: "string", category: TEXT, label: "No rows in the model", default: "No options to compare yet." },
    textLoading: { type: "string", category: TEXT, label: "Loading", default: "Loading…" },
    textError: { type: "string", category: TEXT, label: "Filter failed", default: "Couldn't filter the table." },
    textNoModel: { type: "string", category: TEXT, label: "Setup message: no model chosen", default: "Scoring table: choose a model in the component's properties." },
    textNeedFields: { type: "string", category: TEXT, label: "Setup message: name field or criteria missing", default: "Scoring table: choose the option name field and at least one criterion." }
  },
  nodes: {},
  properties: { context: true, renderConditions: true, styles: true, styleVariantConditions: true }
};

skuidModule.exports = schema;
