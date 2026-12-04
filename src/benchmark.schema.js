// NX Kit: benchmark bars, attribute schema.
//
// Ranked horizontal bars that compare one thing with its peers on one measure
// (the consulting "you against your peers" chart): one bar per row, or rows
// rolled up by a group field (count, sum, average, lowest or highest). The bars
// you care about are highlighted (by a fixed name, by a true/false field on the
// row, or by a field on another model's first row, for example the signed-in
// person's site), with reference lines for the peer average, the median and a
// target, and an optional "gap to average" note on the highlighted bar.
// Click a bar to list its rows and/or filter another model on the page.
// Every word shown is a property. Placeholders are listed on each text property.

const DATA = "Data", HIGHLIGHT = "Highlight", LINES = "Reference lines", COLOUR = "Colour", BEHAVIOUR = "Behaviour", DISPLAY = "Display", TEXT = "Text";

const ROLES = [
  { value: "error", label: "Error (red)" }, { value: "orange", label: "Orange" }, { value: "warning", label: "Warning (amber)" },
  { value: "success", label: "Success (green)" }, { value: "primary", label: "Primary" }, { value: "neutral", label: "Neutral (grey)" }
];
const attr = (x, k, d) => { let v; try { v = x.attr(k); } catch (e) { v = undefined; } return v === undefined || v === null || v === "" ? d : v; };

// Numbered slots (NX Kit property standard): the next row appears in the composer
// once the row before it is filled in. defs: [name, attribute, default].
function slots(prefix, max, category, defs, defaults, when) {
  const out = {};
  for (let n = 1; n <= max; n++) defs.forEach((d, i) => {
    const a = Object.assign({ default: "" }, d[1], { category: category, label: d[1].label.split("{n}").join(String(n)) });
    const dv = defaults && defaults[n - 1] && defaults[n - 1][d[0]];
    if (dv !== undefined) a.default = dv;
    if (i === 0) a.rebuildBuilderPropsOnChange = true;
    const prev = n > 1 ? prefix + (n - 1) + defs[0][0] : null;
    if (prev || when) a.showInBuilderFunc = x => (!when || when(x)) && (!prev || !!x.attr(prev));
    out[prefix + n + d[0]] = a;
  });
  return out;
}

let schema = {
  attributes: {
    // ---- Data ----
    model: { type: "model", category: DATA, label: "Model to show", required: true },
    mode: {
      type: "picklist", category: DATA, label: "Bars are", default: "group", rebuildBuilderPropsOnChange: true,
      options: [{ value: "group", label: "Groups (rows rolled up by a group field)" }, { value: "rows", label: "Rows (one bar per row)" }]
    },
    groupField: { type: "field", category: DATA, label: "Group by (one bar per value, for example site)", default: "", showInBuilderFunc: x => attr(x, "mode", "group") === "group" },
    aggregate: {
      type: "picklist", category: DATA, label: "Combine each group's rows by", default: "count", rebuildBuilderPropsOnChange: true,
      showInBuilderFunc: x => attr(x, "mode", "group") === "group",
      options: [{ value: "count", label: "Count of rows" }, { value: "sum", label: "Sum" }, { value: "average", label: "Average" }, { value: "min", label: "Lowest" }, { value: "max", label: "Highest" }]
    },
    labelField: { type: "field", category: DATA, label: "Bar label field", default: "", showInBuilderFunc: x => attr(x, "mode", "group") === "rows" },
    valueField: {
      type: "field", category: DATA, label: "Value field (number)", default: "",
      showInBuilderFunc: x => attr(x, "mode", "group") === "rows" || attr(x, "aggregate", "count") !== "count"
    },
    valueLabel: { type: "string", category: DATA, label: "Name of the measure (tooltip, CSV and screen readers)", default: "Value" },
    sortOrder: {
      type: "picklist", category: DATA, label: "Sort bars", default: "desc",
      options: [{ value: "desc", label: "Highest first" }, { value: "asc", label: "Lowest first" }, { value: "label", label: "By name, A to Z" }, { value: "none", label: "As the model orders them" }]
    },
    topN: { type: "number", category: DATA, label: "Most bars to show (0 = all)", default: "20" },
    includeHighlighted: { type: "boolean", category: DATA, label: "Always show the highlighted bars, even outside that number", default: true },

    // ---- Highlight ----
    highlightMode: {
      type: "picklist", category: HIGHLIGHT, label: "Highlight", default: "value", rebuildBuilderPropsOnChange: true,
      options: [
        { value: "none", label: "Nothing" },
        { value: "value", label: "Bars with these names" },
        { value: "field", label: "Bars whose rows have a true/false field set" },
        { value: "model", label: "The bar named by a field on another model's first row" }
      ]
    },
    ...slots("hl", 4, HIGHLIGHT, [["Value", { type: "string", label: "Highlight name {n}" }]], null, x => attr(x, "highlightMode", "value") === "value"),
    highlightField: { type: "field", category: HIGHLIGHT, label: "True/false field (a group is highlighted when any of its rows has it set)", default: "", showInBuilderFunc: x => attr(x, "highlightMode", "value") === "field" },
    highlightModel: { type: "model", category: HIGHLIGHT, label: "Model whose first row names the bar (for example the current user's record)", default: "", showInBuilderFunc: x => attr(x, "highlightMode", "value") === "model" },
    highlightModelField: { type: "field", category: HIGHLIGHT, label: "Field on that model holding the bar's name", default: "", showInBuilderFunc: x => attr(x, "highlightMode", "value") === "model" },
    showGap: { type: "boolean", category: HIGHLIGHT, label: "Show the gap to the average next to highlighted bars", default: true },

    // ---- Reference lines ----
    averageLine: {
      type: "picklist", category: LINES, label: "Average line", default: "peers",
      options: [{ value: "none", label: "None" }, { value: "peers", label: "Peer average (the bars that aren't highlighted)" }, { value: "all", label: "Average of all bars" }]
    },
    medianLine: { type: "boolean", category: LINES, label: "Median line (of all bars)", default: false },
    targetMode: {
      type: "picklist", category: LINES, label: "Target line", default: "none", rebuildBuilderPropsOnChange: true,
      options: [{ value: "none", label: "None" }, { value: "value", label: "A fixed number" }, { value: "field", label: "A field on a model's first row" }]
    },
    targetValue: { type: "number", category: LINES, label: "Target", default: "", showInBuilderFunc: x => attr(x, "targetMode", "none") === "value" },
    targetModel: { type: "model", category: LINES, label: "Model holding the target (its first row is used)", default: "", showInBuilderFunc: x => attr(x, "targetMode", "none") === "field" },
    targetField: { type: "field", category: LINES, label: "Field on that model with the target", default: "", showInBuilderFunc: x => attr(x, "targetMode", "none") === "field" },
    lineLabels: { type: "boolean", category: LINES, label: "Label the lines above the bars", default: true },

    // ---- Colour ----
    colourMode: {
      type: "picklist", category: COLOUR, label: "Colour bars by", default: "highlight", rebuildBuilderPropsOnChange: true,
      options: [{ value: "highlight", label: "Highlight (highlighted in the primary colour, the rest neutral)" }, { value: "bands", label: "Bands (thresholds on the value)" }]
    },
    ...slots("band", 5, COLOUR, [
      ["Label", { type: "string", label: "Band {n}: name (bands run from the lowest value up)" }],
      ["From", { type: "number", label: "Band {n}: starts at this value (not needed for band 1)" }],
      ["Colour", { type: "picklist", label: "Band {n}: colour", options: ROLES }]
    ], [
      { Label: "Low", Colour: "success" }, { Label: "Medium", From: "10", Colour: "warning" }, { Label: "High", From: "20", Colour: "error" }
    ], x => attr(x, "colourMode", "highlight") === "bands"),

    // ---- Behaviour ----
    clickAction: {
      type: "picklist", category: BEHAVIOUR, label: "Clicking a bar", default: "list", rebuildBuilderPropsOnChange: true,
      options: [{ value: "none", label: "Does nothing" }, { value: "list", label: "Lists its rows underneath" }, { value: "filter", label: "Filters another model" }, { value: "both", label: "Lists its rows and filters another model" }]
    },
    titleField: { type: "field", category: BEHAVIOUR, label: "Title field for the list of rows", default: "", showInBuilderFunc: x => ["list", "both"].indexOf(attr(x, "clickAction", "list")) >= 0 },
    listMax: { type: "number", category: BEHAVIOUR, label: "Most rows to list", default: "25", showInBuilderFunc: x => ["list", "both"].indexOf(attr(x, "clickAction", "list")) >= 0 },
    filterModel: { type: "model", category: BEHAVIOUR, label: "Model to filter", default: "", showInBuilderFunc: x => ["filter", "both"].indexOf(attr(x, "clickAction", "list")) >= 0 },
    filterField: { type: "string", category: BEHAVIOUR, label: "Field on the filtered model to match the bar's name (blank = the group or label field's name)", default: "", showInBuilderFunc: x => ["filter", "both"].indexOf(attr(x, "clickAction", "list")) >= 0 },
    clickEvent: { type: "string", category: BEHAVIOUR, label: "Publish this event when a bar is selected or cleared (optional)", default: "" },
    showExport: { type: "boolean", category: BEHAVIOUR, label: "Show a Download CSV button", default: false },
    exportName: { type: "string", category: BEHAVIOUR, label: "Download file name (without .csv)", default: "benchmark" },

    // ---- Display ----
    title: { type: "string", category: DISPLAY, label: "Heading (optional)", default: "" },
    subtitle: { type: "string", category: DISPLAY, label: "Subheading (optional)", default: "" },
    labelWidth: {
      type: "picklist", category: DISPLAY, label: "Width of the name column", default: "33",
      options: [{ value: "25", label: "A quarter" }, { value: "33", label: "A third" }, { value: "40", label: "Two fifths" }, { value: "50", label: "Half" }]
    },
    compact: { type: "boolean", category: DISPLAY, label: "Compact (thinner bars, smaller type)", default: false },
    showRank: { type: "boolean", category: DISPLAY, label: "Show each bar's rank before its name", default: false },
    showValues: { type: "boolean", category: DISPLAY, label: "Show the value at the end of each bar", default: true },
    showLegend: { type: "boolean", category: DISPLAY, label: "Show the legend (lines and bands)", default: true },
    decimals: { type: "number", category: DISPLAY, label: "Values: decimal places", default: "0" },
    prefix: { type: "string", category: DISPLAY, label: "Values: before the number (for example $)", default: "" },
    suffix: { type: "string", category: DISPLAY, label: "Values: after the number (for example %)", default: "" },
    compactNumbers: { type: "boolean", category: DISPLAY, label: "Values: short form (12.5K, 3.2M)", default: false },
    gapDecimals: { type: "number", category: DISPLAY, label: "Gap to average: decimal places", default: "0" },

    // ---- Text ----
    textAveragePeers: { type: "string", category: TEXT, label: "Peer average line ({value})", default: "Peer average {value}" },
    textAverageAll: { type: "string", category: TEXT, label: "Average line ({value})", default: "Average {value}" },
    textMedian: { type: "string", category: TEXT, label: "Median line ({value})", default: "Median {value}" },
    textTarget: { type: "string", category: TEXT, label: "Target line ({value})", default: "Target {value}" },
    textGap: { type: "string", category: TEXT, label: "Gap to average next to a highlighted bar ({gap}, {difference})", default: "{gap} vs average" },
    textBarLabel: { type: "string", category: TEXT, label: "Bar accessible name ({label}, {measure}, {value}, {rank}, {total}, {gap}, {band}, {highlighted})", default: "{label}, {measure} {value}, rank {rank} of {total}{gap}{band}{highlighted}" },
    textHighlighted: { type: "string", category: TEXT, label: "Accessible name: added for a highlighted bar", default: ", highlighted" },
    textTipValue: { type: "string", category: TEXT, label: "Tooltip: value line ({measure}, {value})", default: "{measure}: {value}" },
    textTipRank: { type: "string", category: TEXT, label: "Tooltip: rank line ({rank}, {total})", default: "Rank {rank} of {total}" },
    textTipGap: { type: "string", category: TEXT, label: "Tooltip: gap line ({gap}, {difference}, {average})", default: "{gap} ({difference}) vs average {average}" },
    textTipCount: { type: "string", category: TEXT, label: "Tooltip: rows in a group ({count}, {noun})", default: "{count} {noun}" },
    textSingular: { type: "string", category: TEXT, label: "One row is called", default: "item" },
    textPlural: { type: "string", category: TEXT, label: "Several rows are called", default: "items" },
    textChart: { type: "string", category: TEXT, label: "Chart accessible name (when there is no heading)", default: "Benchmark" },
    textBlank: { type: "string", category: TEXT, label: "Name for blank values", default: "(blank)" },
    textMore: { type: "string", category: TEXT, label: "Gap before highlighted bars outside the top ({n} bars not shown)", default: "{n} more" },
    textSelected: { type: "string", category: TEXT, label: "Selected bar heading ({label}, {value}, {count}, {noun})", default: "{label}: {count} {noun}" },
    textFiltered: { type: "string", category: TEXT, label: "Heading when another model is filtered (same placeholders)", default: "Showing {label} in the table" },
    textClear: { type: "string", category: TEXT, label: "Clear link", default: "Clear" },
    textListMore: { type: "string", category: TEXT, label: "More rows than the list shows ({n})", default: "and {n} more" },
    textUntitled: { type: "string", category: TEXT, label: "Row without a title", default: "(untitled)" },
    textExport: { type: "string", category: TEXT, label: "Download CSV button", default: "Download CSV" },
    textCsvRank: { type: "string", category: TEXT, label: "CSV: rank column", default: "Rank" },
    textCsvName: { type: "string", category: TEXT, label: "CSV: name column", default: "Name" },
    textCsvHighlighted: { type: "string", category: TEXT, label: "CSV: highlighted column", default: "Highlighted" },
    textCsvBand: { type: "string", category: TEXT, label: "CSV: band column", default: "Band" },
    textCsvGap: { type: "string", category: TEXT, label: "CSV: gap to average column", default: "Gap to average (%)" },
    textYes: { type: "string", category: TEXT, label: "CSV: yes", default: "Yes" },
    textNo: { type: "string", category: TEXT, label: "CSV: no", default: "No" },
    textExcluded: { type: "string", category: TEXT, label: "Rows left out ({count}, {noun})", default: "{count} {noun} left out (no number in the value field)" },
    textEmpty: { type: "string", category: TEXT, label: "No rows in the model", default: "Nothing to compare yet." },
    textLoading: { type: "string", category: TEXT, label: "Loading", default: "Loading…" },
    textError: { type: "string", category: TEXT, label: "Filter failed", default: "Couldn't filter the table." },
    textNoModel: { type: "string", category: TEXT, label: "Setup message: no model chosen", default: "Benchmark bars: choose a model in the component's properties." },
    textNeedGroup: { type: "string", category: TEXT, label: "Setup message: no group field", default: "Benchmark bars: choose the field to group by." },
    textNeedLabel: { type: "string", category: TEXT, label: "Setup message: no label field", default: "Benchmark bars: choose the bar label field." },
    textNeedValue: { type: "string", category: TEXT, label: "Setup message: no value field", default: "Benchmark bars: choose the value field, or combine groups by Count." }
  },
  nodes: {},
  properties: { context: true, renderConditions: true, styles: true, styleVariantConditions: true }
};

skuidModule.exports = schema;
