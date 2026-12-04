// NX Kit: waterfall chart, attribute schema.
//
// A waterfall (bridge) chart: how a start value moves to an end value through
// increases and decreases, or how parts build up to a total. Three ways to get the steps:
//   rows        one row of the model per step (a label and a value), with an optional
//               row type field whose values mark a row as a total or a subtotal.
//   roll up     the model's rows grouped by a field, one step per group (sum, count or
//               average of a value field), ordered by value, by label or in a fixed order,
//               with the smallest groups combined into Other.
//   difference  a roll up where each group's step is field A minus field B (for example
//               inherent minus residual score), so the chart runs from the total of A to
//               the total of B.
// Columns or horizontal bars, build-up or build-down, connectors, value labels,
// legend and tooltips. Click a step to list its rows or filter another model.
// Every word shown is a property. Placeholders are listed on each text property.

const DATA = "Data", ORDER = "Order and limits", ENDS = "Start and end", DISPLAY = "Display", COLOUR = "Colours", BEHAVIOUR = "Behaviour", TEXT = "Text";

// Numbered slots (NX Kit property standard): the next row appears in the composer
// once the row before it is filled in. defs: [name, attribute]. when: an optional
// test that hides every row (for example when another data mode is chosen).
function slots(prefix, max, category, defs, when) {
  const out = {};
  for (let n = 1; n <= max; n++) defs.forEach((d, i) => {
    const a = Object.assign({ default: "" }, d[1], { category: category, label: d[1].label.split("{n}").join(String(n)) });
    if (i === 0) a.rebuildBuilderPropsOnChange = true;
    const prev = n > 1 ? (x => !!x.attr(prefix + (n - 1) + defs[0][0])) : null;
    if (prev || when) a.showInBuilderFunc = x => (!when || when(x)) && (!prev || prev(x));
    out[prefix + n + d[0]] = a;
  });
  return out;
}

// Colour roles from the design system. Orange is not a standard role, so it comes from
// the design system's orange where there is one.
const ROLES = [
  { value: "success", label: "Success (green)" }, { value: "error", label: "Error (red)" }, { value: "primary", label: "Primary" },
  { value: "neutral", label: "Neutral (grey)" }, { value: "orange", label: "Orange" }, { value: "warning", label: "Warning (amber)" }
];
const isMode = (...m) => x => m.indexOf(x.attr("dataMode") || "rows") >= 0;

let schema = {
  attributes: {
    // ---- Data ----
    model: { type: "model", category: DATA, label: "Model to chart", required: true },
    dataMode: {
      type: "picklist", category: DATA, label: "Steps come from", default: "rows", rebuildBuilderPropsOnChange: true,
      options: [
        { value: "rows", label: "Rows (one row per step)" },
        { value: "rollup", label: "Roll up (group the rows by a field, one step per group)" },
        { value: "difference", label: "Difference (group the rows; each step is field A minus field B)" }
      ]
    },
    labelField: { type: "field", category: DATA, label: "Rows: step label field", default: "", showInBuilderFunc: isMode("rows") },
    groupField: { type: "field", category: DATA, label: "Roll up and difference: group by", default: "", showInBuilderFunc: isMode("rollup", "difference") },
    aggregate: {
      type: "picklist", category: DATA, label: "Roll up and difference: combine each group's rows by", default: "sum", showInBuilderFunc: isMode("rollup", "difference"),
      options: [{ value: "sum", label: "Sum" }, { value: "count", label: "Count of rows (no value field needed)" }, { value: "average", label: "Average" }]
    },
    valueField: { type: "field", category: DATA, label: "Value field (a number: the step in rows mode, the value to combine in roll up)", default: "", showInBuilderFunc: isMode("rows", "rollup") },
    fieldA: { type: "field", category: DATA, label: "Difference: field A (the start bar is its total)", default: "", showInBuilderFunc: isMode("difference") },
    fieldB: { type: "field", category: DATA, label: "Difference: field B (the end bar is its total; each step is A minus B)", default: "", showInBuilderFunc: isMode("difference") },
    typeField: { type: "field", category: DATA, label: "Rows: row type field (optional; marks total and subtotal rows)", default: "", showInBuilderFunc: isMode("rows") },
    ...slots("type", 4, DATA, [
      ["Value", { type: "string", label: "Rows: row type value {n}" }],
      ["Kind", { type: "picklist", label: "Rows: rows with type value {n} are", default: "total", options: [{ value: "total", label: "A total" }, { value: "subtotal", label: "A subtotal" }, { value: "step", label: "A step" }] }]
    ], isMode("rows")),
    totalValueFrom: {
      type: "picklist", category: DATA, label: "Rows: a total or subtotal row's height", default: "computed", showInBuilderFunc: isMode("rows"),
      options: [{ value: "computed", label: "The running total so far (its value field is ignored)" }, { value: "row", label: "Its own value (the running total restarts from it)" }]
    },
    sortField: { type: "field", category: DATA, label: "Rows: sort steps by (optional; blank = the model's order)", default: "", showInBuilderFunc: isMode("rows") },
    sortDirection: { type: "picklist", category: DATA, label: "Rows: sort direction", default: "asc", showInBuilderFunc: isMode("rows"), options: [{ value: "asc", label: "Ascending" }, { value: "desc", label: "Descending" }] },
    titleField: { type: "field", category: DATA, label: "Title field for the list of a step's rows (optional)", default: "" },
    detailField: { type: "field", category: DATA, label: "Detail field for the list of a step's rows (optional, shown beside the title)", default: "" },

    // ---- Order and limits (roll up and difference) ----
    orderBy: {
      type: "picklist", category: ORDER, label: "Roll up: order the steps by", default: "valueDesc", rebuildBuilderPropsOnChange: true,
      options: [
        { value: "valueDesc", label: "Size, largest first" }, { value: "valueAsc", label: "Size, largest last" },
        { value: "label", label: "Label (A to Z)" }, { value: "fixed", label: "A fixed order (listed below; the rest follow, largest first)" },
        { value: "data", label: "As the rows come (first appearance)" }
      ]
    },
    ...slots("order", 12, ORDER, [
      ["Value", { type: "string", label: "Fixed order: step {n} (a group value)" }],
      ["Subtotal", { type: "string", label: "Fixed order: after step {n}, add a subtotal named (optional)" }]
    ], x => (x.attr("dataMode") === "rollup" || x.attr("dataMode") === "difference") && x.attr("orderBy") === "fixed"),
    topN: { type: "number", category: ORDER, label: "Roll up: show at most this many steps, the rest combined as Other (0 = all)", default: "0" },

    // ---- Start and end ----
    startMode: {
      type: "picklist", category: ENDS, label: "Start bar (difference mode always starts at the total of field A)", default: "none", rebuildBuilderPropsOnChange: true,
      options: [{ value: "none", label: "None (steps build up from zero)" }, { value: "fixed", label: "A fixed number" }, { value: "field", label: "The total of a field" }]
    },
    startValue: { type: "number", category: ENDS, label: "Start bar: fixed number", default: "0", showInBuilderFunc: x => x.attr("startMode") === "fixed" },
    startField: { type: "field", category: ENDS, label: "Start bar: total of this field (summed over the model's rows)", default: "", showInBuilderFunc: x => x.attr("startMode") === "field" },
    startLabel: { type: "string", category: ENDS, label: "Start bar label", default: "Start" },
    showEnd: { type: "boolean", category: ENDS, label: "Show the end bar (the computed total)", default: true },
    endLabel: { type: "string", category: ENDS, label: "End bar label", default: "Total" },

    // ---- Display ----
    title: { type: "string", category: DISPLAY, label: "Heading (optional)", default: "" },
    subtitle: { type: "string", category: DISPLAY, label: "Subheading (optional)", default: "" },
    orientation: { type: "picklist", category: DISPLAY, label: "Bars", default: "vertical", options: [{ value: "vertical", label: "Vertical columns" }, { value: "horizontal", label: "Horizontal bars" }] },
    variant: {
      type: "picklist", category: DISPLAY, label: "Style", default: "up",
      options: [{ value: "up", label: "Build-up (from the start, step by step to the total)" }, { value: "down", label: "Build-down (the total first, then each step taken away from it)" }]
    },
    height: { type: "number", category: DISPLAY, label: "Vertical: plot height (px; horizontal bars size to the number of steps)", default: "300" },
    compact: { type: "boolean", category: DISPLAY, label: "Compact (smaller type, thinner bars)", default: false },
    showConnectors: { type: "boolean", category: DISPLAY, label: "Show connector lines between bars", default: true },
    showValues: { type: "boolean", category: DISPLAY, label: "Show values on the bars", default: true },
    showSign: { type: "boolean", category: DISPLAY, label: "Show + and − on step values", default: true },
    showPercent: { type: "boolean", category: DISPLAY, label: "Also show each step as a percentage of the start (of the end total when there is no start)", default: false },
    decimals: { type: "number", category: DISPLAY, label: "Decimal places", default: "0" },
    valuePrefix: { type: "string", category: DISPLAY, label: "Before each value (for example $)", default: "" },
    valueSuffix: { type: "string", category: DISPLAY, label: "After each value (for example %)", default: "" },
    compactNumbers: { type: "boolean", category: DISPLAY, label: "Shorten large numbers (12.4k, 3.1m)", default: false },
    showAxis: { type: "boolean", category: DISPLAY, label: "Show the value axis", default: false },
    showGridlines: { type: "boolean", category: DISPLAY, label: "Show gridlines", default: false },
    axisLabel: { type: "string", category: DISPLAY, label: "Value axis label (optional, for example the unit)", default: "" },
    showLegend: { type: "boolean", category: DISPLAY, label: "Show the legend", default: true },

    // ---- Colours ----
    increaseColour: { type: "picklist", category: COLOUR, label: "Increase colour", default: "success", options: ROLES },
    decreaseColour: { type: "picklist", category: COLOUR, label: "Decrease colour", default: "error", options: ROLES },
    decreaseIsGood: { type: "boolean", category: COLOUR, label: "A decrease is good (swap the two colours, for example savings or risk reduction)", default: false },
    totalColour: { type: "picklist", category: COLOUR, label: "Start, end and total colour", default: "primary", options: ROLES },
    subtotalColour: { type: "picklist", category: COLOUR, label: "Subtotal colour (shown lighter)", default: "primary", options: ROLES },

    // ---- Behaviour ----
    targetModel: { type: "model", category: BEHAVIOUR, label: "Filter this model when a step is selected (optional)", default: "" },
    targetField: { type: "string", category: BEHAVIOUR, label: "Filtered model: its field for the step (the label or group field; blank = same name)", default: "" },
    listRows: { type: "boolean", category: BEHAVIOUR, label: "List the selected step's rows underneath", default: true },
    listMax: { type: "number", category: BEHAVIOUR, label: "Most rows to list underneath", default: "25" },
    clickEvent: { type: "string", category: BEHAVIOUR, label: "Publish this event when a step is selected or cleared (optional)", default: "" },
    showExport: { type: "boolean", category: BEHAVIOUR, label: "Show a Download CSV button", default: false },
    exportName: { type: "string", category: BEHAVIOUR, label: "Download file name (without .csv)", default: "waterfall" },

    // ---- Text ----
    textSingular: { type: "string", category: TEXT, label: "One row is called", default: "record" },
    textPlural: { type: "string", category: TEXT, label: "Several rows are called", default: "records" },
    textChart: { type: "string", category: TEXT, label: "Chart accessible name (when there is no heading)", default: "Waterfall chart" },
    textIncrease: { type: "string", category: TEXT, label: "Legend and accessible name: increase", default: "Increase" },
    textDecrease: { type: "string", category: TEXT, label: "Legend and accessible name: decrease", default: "Decrease" },
    textTotal: { type: "string", category: TEXT, label: "Legend and accessible name: total", default: "Total" },
    textSubtotal: { type: "string", category: TEXT, label: "Legend and accessible name: subtotal", default: "Subtotal" },
    textOther: { type: "string", category: TEXT, label: "Steps combined beyond the most to show", default: "Other" },
    textBlank: { type: "string", category: TEXT, label: "Group or label with no value", default: "(blank)" },
    textUntitled: { type: "string", category: TEXT, label: "Listed row without a title", default: "(untitled)" },
    textPercent: { type: "string", category: TEXT, label: "Percentage ({n})", default: "{n}%" },
    textValuePercent: { type: "string", category: TEXT, label: "Value with its percentage on a bar ({value}, {percent})", default: "{value} ({percent})" },
    textThousands: { type: "string", category: TEXT, label: "Short numbers: thousands suffix", default: "k" },
    textMillions: { type: "string", category: TEXT, label: "Short numbers: millions suffix", default: "m" },
    textBillions: { type: "string", category: TEXT, label: "Short numbers: billions suffix", default: "b" },
    textStepLabel: { type: "string", category: TEXT, label: "Step accessible name ({label}, {value}, {kind}, {from}, {to}, {percent})", default: "{label}, {value}, {kind}, from {from} to {to}" },
    textTotalLabel: { type: "string", category: TEXT, label: "Start, end and total accessible name ({label}, {value}, {kind})", default: "{label}, {value}, {kind}" },
    textTipValue: { type: "string", category: TEXT, label: "Tooltip: value line ({value}, {kind})", default: "{value} · {kind}" },
    textTipRange: { type: "string", category: TEXT, label: "Tooltip: running total line ({from}, {to})", default: "From {from} to {to}" },
    textTipPercent: { type: "string", category: TEXT, label: "Tooltip: percentage line ({percent}, {base})", default: "{percent} of {base}" },
    textTipRows: { type: "string", category: TEXT, label: "Tooltip: rows line ({n}, {noun})", default: "{n} {noun}" },
    textSelected: { type: "string", category: TEXT, label: "Selected step heading ({label}, {value}, {n}, {noun})", default: "{label}: {value}, {n} {noun}" },
    textFiltered: { type: "string", category: TEXT, label: "Heading when another model is filtered (same placeholders)", default: "Showing {label} in the table" },
    textClear: { type: "string", category: TEXT, label: "Clear link", default: "Clear" },
    textNone: { type: "string", category: TEXT, label: "Selected step has no rows", default: "No rows in this step." },
    textMore: { type: "string", category: TEXT, label: "More rows than the list shows ({n})", default: "and {n} more" },
    textOtherNoFilter: { type: "string", category: TEXT, label: "A combined or blank step cannot filter another model", default: "This step combines several values, so the table isn't filtered." },
    textCsvStep: { type: "string", category: TEXT, label: "CSV heading: step", default: "Step" },
    textCsvType: { type: "string", category: TEXT, label: "CSV heading: type", default: "Type" },
    textCsvValue: { type: "string", category: TEXT, label: "CSV heading: value", default: "Value" },
    textCsvFrom: { type: "string", category: TEXT, label: "CSV heading: running total before", default: "From" },
    textCsvTo: { type: "string", category: TEXT, label: "CSV heading: running total after", default: "To" },
    textCsvPercent: { type: "string", category: TEXT, label: "CSV heading: percentage", default: "Percent" },
    textCsvRows: { type: "string", category: TEXT, label: "CSV heading: rows", default: "Rows" },
    textExport: { type: "string", category: TEXT, label: "Download button", default: "Download CSV" },
    textExcluded: { type: "string", category: TEXT, label: "Rows left out for a missing value ({n}, {noun})", default: "{n} {noun} left out (no value)" },
    textEmpty: { type: "string", category: TEXT, label: "No rows in the model", default: "Nothing to show yet." },
    textLoading: { type: "string", category: TEXT, label: "Loading", default: "Loading…" },
    textError: { type: "string", category: TEXT, label: "Filter or download failed", default: "Couldn't filter the table." },
    textNoModel: { type: "string", category: TEXT, label: "Setup message: no model chosen", default: "Waterfall: choose a model in the component's properties." },
    textNeedRows: { type: "string", category: TEXT, label: "Setup message: rows mode fields missing", default: "Waterfall: choose the step label and value fields." },
    textNeedRollup: { type: "string", category: TEXT, label: "Setup message: roll up fields missing", default: "Waterfall: choose the field to group by and the value field (or combine by Count)." },
    textNeedDifference: { type: "string", category: TEXT, label: "Setup message: difference fields missing", default: "Waterfall: choose the field to group by, field A and field B." }
  },
  nodes: {},
  properties: { context: true, renderConditions: true, styles: true, styleVariantConditions: true }
};

skuidModule.exports = schema;
