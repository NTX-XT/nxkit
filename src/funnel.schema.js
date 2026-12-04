// NX Kit: funnel, attribute schema.
//
// A funnel computed in the browser from the loaded rows of any page model. The stages
// are values of one status (or stage) field in a fixed order, entered one per row.
// Each stage shows a count of rows, or the sum or average of a value field, either
//   at     the records currently at that stage, or
//   reached the records at that stage or any later one (the conversion funnel).
// Statuses that leave the funnel (for example Rejected) can be listed as lost and are
// shown as a side note; each can count as having reached a stage first.
// Shapes: a classic tapered funnel, horizontal bars centred, or a strip of stages.
// Between stages it shows the conversion from the previous stage and the drop-off,
// and can highlight the biggest drop-off. Click a stage to list its rows underneath
// or to filter another model on the page. Every word shown is a property.

const DATA = "Data", STAGES = "Stages", LOST = "Lost statuses", DISPLAY = "Display", BEHAVIOUR = "Behaviour", TEXT = "Text";

// Numbered slots (NX Kit property standard): a list or a value map is entered one row at a
// time. The next row appears in the composer once the row before it is filled in.
// defs: [name, attribute]. An attribute's own showInBuilderFunc is kept as well.
function slots(prefix, max, category, defs) {
  const out = {};
  for (let n = 1; n <= max; n++) defs.forEach((d, i) => {
    const a = Object.assign({ default: "" }, d[1], { category: category, label: d[1].label.split("{n}").join(String(n)) });
    if (i === 0) a.rebuildBuilderPropsOnChange = true;
    const only = d[1].showInBuilderFunc;
    if (n > 1 || only) a.showInBuilderFunc = x => (!only || only(x)) && (n === 1 || !!x.attr(prefix + (n - 1) + defs[0][0]));
    out[prefix + n + d[0]] = a;
  });
  return out;
}

const ROLES = [
  { value: "primary", label: "Primary" }, { value: "success", label: "Success (green)" }, { value: "warning", label: "Warning (amber)" },
  { value: "error", label: "Error (red)" }, { value: "orange", label: "Orange" }, { value: "neutral", label: "Neutral (grey)" }
];
const REACHED = [{ value: "0", label: "No stage (left out of the stage counts)" }];
for (let n = 1; n <= 10; n++) REACHED.push({ value: String(n), label: "Stage " + n + " (counts as reaching stages 1 to " + n + ")" });

let schema = {
  attributes: {
    // ---- Data ----
    model: { type: "model", category: DATA, label: "Model to count (one row per record)", required: true },
    stageField: { type: "field", category: DATA, label: "Stage field (a status or stage)", default: "" },
    mode: {
      type: "picklist", category: DATA, label: "Each stage counts", default: "reached",
      options: [{ value: "reached", label: "Records that reached it (at this stage or any later one)" }, { value: "at", label: "Records at this stage now" }]
    },
    aggregate: {
      type: "picklist", category: DATA, label: "Value", default: "count", rebuildBuilderPropsOnChange: true,
      options: [{ value: "count", label: "Count of rows" }, { value: "sum", label: "Sum of the value field" }, { value: "average", label: "Average of the value field" }]
    },
    valueField: { type: "field", category: DATA, label: "Value field (a number; rows without one are left out)", default: "", showInBuilderFunc: x => x.attr("aggregate") === "sum" || x.attr("aggregate") === "average" },
    titleField: { type: "field", category: DATA, label: "Title field for the list of rows (optional)", default: "" },
    detailField: { type: "field", category: DATA, label: "Detail field for the list of rows (optional, shown beside the title)", default: "" },

    // ---- Stages (first to last) ----
    ...slots("stage", 10, STAGES, [
      ["Value", { type: "string", label: "Stage {n}: value of the stage field" }],
      ["Label", { type: "string", label: "Stage {n}: label (blank = the value)" }],
      ["Colour", { type: "picklist", label: "Stage {n}: colour (when colours are per stage)", options: [{ value: "", label: "Automatic" }].concat(ROLES), showInBuilderFunc: x => x.attr("colourMode") === "stages" }]
    ]),

    // ---- Lost statuses ----
    ...slots("lost", 4, LOST, [
      ["Value", { type: "string", label: "Lost status {n}: value of the stage field (for example Rejected)" }],
      ["Label", { type: "string", label: "Lost status {n}: label (blank = the value)" }],
      ["Reached", { type: "picklist", label: "Lost status {n}: records with it got as far as", default: "0", options: REACHED }]
    ]),
    showLost: { type: "boolean", category: LOST, label: "Show the lost statuses as a note beside the funnel", default: true },

    // ---- Display ----
    shape: {
      type: "picklist", category: DISPLAY, label: "Shape", default: "funnel",
      options: [{ value: "funnel", label: "Funnel (tapered)" }, { value: "bars", label: "Horizontal bars, centred" }, { value: "strip", label: "Stage strip (boxes in a row)" }]
    },
    colourMode: {
      type: "picklist", category: DISPLAY, label: "Colours", default: "gradient", rebuildBuilderPropsOnChange: true,
      options: [{ value: "gradient", label: "One colour, strongest at the first stage" }, { value: "stages", label: "Per stage (set on each stage)" }]
    },
    baseColour: { type: "picklist", category: DISPLAY, label: "The colour (one colour, and stages without their own)", default: "primary", options: ROLES },
    title: { type: "string", category: DISPLAY, label: "Heading (optional)", default: "" },
    subtitle: { type: "string", category: DISPLAY, label: "Subheading (optional)", default: "" },
    showModeNote: { type: "boolean", category: DISPLAY, label: "Say what the numbers count (at each stage, or reached it)", default: true },
    compact: { type: "boolean", category: DISPLAY, label: "Compact (smaller stages and type)", default: false },
    showValue: { type: "boolean", category: DISPLAY, label: "Show each stage's value", default: true },
    showPercent: { type: "boolean", category: DISPLAY, label: "Show each stage as a percent of the first stage", default: true },
    showConversion: { type: "boolean", category: DISPLAY, label: "Show the conversion and drop-off between stages", default: true },
    highlightDrop: { type: "boolean", category: DISPLAY, label: "Highlight the biggest drop-off", default: true },
    decimals: { type: "number", category: DISPLAY, label: "Value: decimal places", default: "0" },
    valuePrefix: { type: "string", category: DISPLAY, label: "Value: before the number (for example $)", default: "" },
    valueSuffix: { type: "string", category: DISPLAY, label: "Value: after the number (for example k)", default: "" },
    percentDecimals: { type: "number", category: DISPLAY, label: "Percentages: decimal places", default: "0" },
    showExport: { type: "boolean", category: DISPLAY, label: "Show a Download CSV button", default: false },
    exportName: { type: "string", category: DISPLAY, label: "Download file name (without .csv)", default: "funnel" },

    // ---- Behaviour ----
    listRows: { type: "boolean", category: BEHAVIOUR, label: "List the selected stage's rows underneath", default: true },
    listMax: { type: "number", category: BEHAVIOUR, label: "Most rows to list underneath", default: "25" },
    targetModel: { type: "model", category: BEHAVIOUR, label: "Filter this model when a stage is selected (optional; it shows the rows that stage counts)", default: "" },
    targetStageField: { type: "string", category: BEHAVIOUR, label: "Filtered model: its stage field name (blank = same name)", default: "" },
    clickEvent: { type: "string", category: BEHAVIOUR, label: "Publish this event when a stage is selected or cleared (optional)", default: "" },

    // ---- Text ----
    textChart: { type: "string", category: TEXT, label: "Funnel accessible name (when there is no heading)", default: "Funnel" },
    textModeAt: { type: "string", category: TEXT, label: "What the numbers count: at each stage", default: "Records at each stage now" },
    textModeReached: { type: "string", category: TEXT, label: "What the numbers count: reached each stage", default: "Records that reached each stage (at it or further on)" },
    textSingular: { type: "string", category: TEXT, label: "One row is called", default: "record" },
    textPlural: { type: "string", category: TEXT, label: "Several rows are called", default: "records" },
    textPercent: { type: "string", category: TEXT, label: "Percent ({n})", default: "{n}%" },
    textOfFirst: { type: "string", category: TEXT, label: "Percent of the first stage under the value ({pct})", default: "{pct} of first" },
    textConversion: { type: "string", category: TEXT, label: "Between stages: conversion ({pct})", default: "{pct} moved on" },
    textRatio: { type: "string", category: TEXT, label: "Between stages: more than the stage before, when counting records at each stage ({pct})", default: "{pct} of the stage before" },
    textDropOff: { type: "string", category: TEXT, label: "Between stages: drop-off ({pct})", default: "{pct} drop-off" },
    textBiggestDrop: { type: "string", category: TEXT, label: "Between stages: the biggest drop-off ({pct})", default: "Biggest drop-off: {pct}" },
    textLostCaption: { type: "string", category: TEXT, label: "Lost statuses: caption", default: "Left the funnel" },
    textLost: { type: "string", category: TEXT, label: "Lost status ({label}, {value}, {pct} = percent of the first stage)", default: "{label}: {value} ({pct} of first)" },
    textTip: { type: "string", category: TEXT, label: "Tooltip and accessible name ({stage}, {value}, {pct} of the first stage, {first} = first stage's label, {n}, {noun})", default: "{stage}: {value}, {pct} of {first}" },
    textTipConversion: { type: "string", category: TEXT, label: "Tooltip and accessible name, second part ({conv}, {drop}, {previous} = previous stage's label)", default: "{conv} of {previous} moved on, {drop} dropped off" },
    textStageName: { type: "string", category: TEXT, label: "CSV heading: stage", default: "Stage" },
    textMeasure: { type: "string", category: TEXT, label: "CSV heading: value", default: "Value" },
    textCsvPercent: { type: "string", category: TEXT, label: "CSV heading: percent of the first stage", default: "Percent of first stage" },
    textCsvConversion: { type: "string", category: TEXT, label: "CSV heading: conversion from the previous stage", default: "Conversion from previous stage (%)" },
    textSelected: { type: "string", category: TEXT, label: "Selected heading ({stage}, {value}, {n}, {noun})", default: "{stage}: {value}, {n} {noun}" },
    textFiltered: { type: "string", category: TEXT, label: "Heading when another model is filtered (same placeholders)", default: "Showing {n} {noun} in the table: {stage}" },
    textClear: { type: "string", category: TEXT, label: "Clear link", default: "Clear" },
    textNone: { type: "string", category: TEXT, label: "Nothing at the selected stage", default: "Nothing at this stage." },
    textMore: { type: "string", category: TEXT, label: "More rows than the list shows ({n})", default: "and {n} more" },
    textUntitled: { type: "string", category: TEXT, label: "Row without a title", default: "(untitled)" },
    textUnmatched: { type: "string", category: TEXT, label: "Rows in statuses that are not stages or lost ({n}, {noun})", default: "{n} {noun} in other statuses not shown" },
    textSkipped: { type: "string", category: TEXT, label: "Rows left out for a missing value ({n}, {noun})", default: "{n} {noun} left out (value is blank or not a number)" },
    textExport: { type: "string", category: TEXT, label: "Download button", default: "Download CSV" },
    textEmpty: { type: "string", category: TEXT, label: "No rows in the model", default: "Nothing to show yet." },
    textLoading: { type: "string", category: TEXT, label: "Loading", default: "Loading…" },
    textError: { type: "string", category: TEXT, label: "Filter failed", default: "Couldn't filter the table." },
    textNoModel: { type: "string", category: TEXT, label: "Setup message: no model chosen", default: "Funnel: choose a model in the component's properties." },
    textNeedField: { type: "string", category: TEXT, label: "Setup message: no stage field", default: "Funnel: choose the stage field." },
    textNeedStages: { type: "string", category: TEXT, label: "Setup message: no stages", default: "Funnel: enter the stages in order (Stage 1, Stage 2 and so on)." },
    textNeedValue: { type: "string", category: TEXT, label: "Setup message: value field missing", default: "Funnel: choose the value field, or set Value to Count of rows." }
  },
  nodes: {},
  properties: { context: true, renderConditions: true, styles: true, styleVariantConditions: true }
};

skuidModule.exports = schema;
