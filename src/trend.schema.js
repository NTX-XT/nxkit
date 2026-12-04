// NX Kit: trend chart, attribute schema.
//
// Buckets the rows of any page model by week, month or quarter in the browser
// (Tables can't group by calendar month), and draws one or two date series
// (e.g. opened vs closed) or one series split by a field. Respects the model's
// active conditions, so filters change the chart.
// Chart types: line, bars side by side, stacked bars, 100% stacked bars, area,
// stacked area, and combo (bars plus a line with an optional second axis). Bars
// can run horizontally. Decorators: a growth (CAGR) arrow, a difference arrow, a
// target line, an average line, value labels and stack totals. Select a bar or
// point to filter another model or list its rows. Select a legend item to hide
// or show a series.
// Placeholders: {q} quarter number, {yyyy} year, {yy} short year, {mon} month
// name, {month} full month name, {d} day of month.

const DATA = "Data", SERIES = "Series", COMBO = "Combo line", DISPLAY = "Display", NUMBERS = "Numbers",
  DECOR = "Decorators", BEHAVIOUR = "Behaviour", TEXT = "Text";

// Numbered slots (NX Kit property standard): a list is entered one row at a time.
// The next row appears in the composer once the row before it is filled in.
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

// Colour roles from the design system.
const ROLES = [
  { value: "primary", label: "Primary" }, { value: "success", label: "Success (green)" }, { value: "warning", label: "Warning (amber)" },
  { value: "error", label: "Error (red)" }, { value: "orange", label: "Orange" }, { value: "neutral", label: "Neutral (grey)" }
];
const AGGS = [{ value: "sum", label: "Sum" }, { value: "average", label: "Average" }, { value: "min", label: "Minimum" }, { value: "max", label: "Maximum" }];
const isType = (x, list) => list.indexOf(x.attr("chartType") || "line") >= 0;

let schema = {
  attributes: {
    // ---- Data ----
    model: { type: "model", category: DATA, label: "Model", required: true },
    dateField: { type: "field", category: DATA, label: "Date field for the first series", default: "" },
    valueField: { type: "field", category: DATA, label: "Sum this number field instead of counting rows (optional)", default: "", rebuildBuilderPropsOnChange: true },
    valueAggregate: {
      type: "picklist", category: DATA, label: "With a number field: combine the values in a period by", default: "sum", options: AGGS,
      showInBuilderFunc: x => !!x.attr("valueField")
    },
    bucket: {
      type: "picklist", category: DATA, label: "Group by", default: "month",
      options: [{ value: "week", label: "Week" }, { value: "month", label: "Month" }, { value: "quarter", label: "Quarter" }]
    },
    periods: { type: "number", category: DATA, label: "How many periods to show", default: "12" },
    asOfDate: { type: "date", category: DATA, label: "Last period contains this date (YYYY-MM-DD, blank = today)", default: "" },
    weekStartsOn: {
      type: "picklist", category: DATA, label: "Weeks start on", default: "1",
      options: [{ value: "1", label: "Monday" }, { value: "0", label: "Sunday" }]
    },

    // ---- Series ----
    series1Label: { type: "string", category: SERIES, label: "First series name", default: "Records" },
    series2DateField: { type: "field", category: SERIES, label: "Second series date field (optional, e.g. closed date)", default: "" },
    series2Label: { type: "string", category: SERIES, label: "Second series name", default: "Second series" },
    splitField: { type: "field", category: SERIES, label: "Or split the first series by this field (optional)", default: "", rebuildBuilderPropsOnChange: true },
    maxSplits: { type: "number", category: SERIES, label: "Most split values to show (the rest are grouped; up to 10)", default: "5" },
    seriesColours: {
      type: "picklist", category: SERIES, label: "Series colours", default: "order",
      options: [{ value: "order", label: "In the order the series are drawn" }, { value: "name", label: "Fixed by series name (a value keeps its colour when filters change)" }]
    },
    ...slots("order", 10, SERIES, [
      ["Value", { type: "string", label: "Fixed order: series {n} (a split value; listed series come first, in this order)" }],
      ["Colour", { type: "picklist", label: "Fixed order: series {n} colour (blank = automatic)", options: [{ value: "", label: "Automatic" }].concat(ROLES) }]
    ]),

    // ---- Combo line ----
    lineLabel: { type: "string", category: COMBO, label: "Combo: line series name", default: "Line", showInBuilderFunc: x => isType(x, ["combo"]) },
    lineValueField: { type: "field", category: COMBO, label: "Combo: line number field (blank = count rows)", default: "", showInBuilderFunc: x => isType(x, ["combo"]) },
    lineAggregate: { type: "picklist", category: COMBO, label: "Combo: combine the line's values in a period by", default: "average", options: AGGS, showInBuilderFunc: x => isType(x, ["combo"]) },
    lineDateField: { type: "field", category: COMBO, label: "Combo: line date field (blank = the first series date field)", default: "", showInBuilderFunc: x => isType(x, ["combo"]) },
    lineAxis: {
      type: "picklist", category: COMBO, label: "Combo: line axis", default: "right", showInBuilderFunc: x => isType(x, ["combo"]),
      options: [{ value: "right", label: "Its own axis on the right" }, { value: "left", label: "The same axis as the bars" }]
    },
    comboBars: {
      type: "picklist", category: COMBO, label: "Combo: several bar series are drawn", default: "side", showInBuilderFunc: x => isType(x, ["combo"]),
      options: [{ value: "side", label: "Side by side" }, { value: "stacked", label: "Stacked" }]
    },
    linePrefix: { type: "string", category: COMBO, label: "Combo: line value prefix (for example $)", default: "", showInBuilderFunc: x => isType(x, ["combo"]) },
    lineSuffix: { type: "string", category: COMBO, label: "Combo: line value suffix", default: "", showInBuilderFunc: x => isType(x, ["combo"]) },
    lineDecimals: { type: "string", category: COMBO, label: "Combo: line decimal places (blank = automatic)", default: "", showInBuilderFunc: x => isType(x, ["combo"]) },
    lineAxisTitle: { type: "string", category: COMBO, label: "Combo: right axis title (optional)", default: "", showInBuilderFunc: x => isType(x, ["combo"]) },

    // ---- Display ----
    title: { type: "string", category: DISPLAY, label: "Heading (blank to hide)", default: "" },
    chartType: {
      type: "picklist", category: DISPLAY, label: "Chart type", default: "line", rebuildBuilderPropsOnChange: true,
      options: [
        { value: "line", label: "Line" }, { value: "bar", label: "Bars" }, { value: "stacked", label: "Stacked bars" },
        { value: "stacked100", label: "100% stacked bars" }, { value: "area", label: "Area" }, { value: "stackedArea", label: "Stacked area" },
        { value: "combo", label: "Combo (bars and a line)" }
      ]
    },
    horizontal: { type: "boolean", category: DISPLAY, label: "Horizontal bars (periods down the side)", default: false, showInBuilderFunc: x => isType(x, ["bar", "stacked", "stacked100"]) },
    height: { type: "number", category: DISPLAY, label: "Chart height (px)", default: "240" },
    sizing: {
      type: "picklist", category: DISPLAY, label: "Drawing size", default: "scale",
      options: [{ value: "scale", label: "Scale the drawing to the width (text grows and shrinks with it)" }, { value: "fit", label: "Fit the width (text keeps its size; labels thin out or tilt when narrow)" }]
    },
    axisTitle: { type: "string", category: DISPLAY, label: "Value axis title (optional)", default: "" },
    showLegend: { type: "boolean", category: DISPLAY, label: "Show legend", default: true },
    legendToggle: { type: "boolean", category: DISPLAY, label: "Legend items show and hide their series when selected", default: true },
    showValues: { type: "boolean", category: DISPLAY, label: "Show the last value of each series", default: true },

    // ---- Numbers ----
    valuePrefix: { type: "string", category: NUMBERS, label: "Value prefix (for example $)", default: "" },
    valueSuffix: { type: "string", category: NUMBERS, label: "Value suffix (for example h)", default: "" },
    decimals: { type: "string", category: NUMBERS, label: "Decimal places (blank = automatic)", default: "" },
    compact: { type: "boolean", category: NUMBERS, label: "Compact numbers (1.2K, 3.4M)", default: false },

    // ---- Decorators ----
    valueLabels: {
      type: "picklist", category: DECOR, label: "Value labels on bars and points", default: "none",
      options: [{ value: "none", label: "None" }, { value: "all", label: "All (labels that would overlap are left out)" }, { value: "last", label: "Last period only" }, { value: "maxmin", label: "Highest and lowest only" }]
    },
    totalLabels: { type: "boolean", category: DECOR, label: "Total above each stack (stacked bars)", default: false, showInBuilderFunc: x => isType(x, ["stacked", "combo"]) },
    growthArrow: {
      type: "picklist", category: DECOR, label: "Growth arrow between two periods", default: "none", rebuildBuilderPropsOnChange: true,
      options: [{ value: "none", label: "None" }, { value: "cagr", label: "Compound annual growth rate (CAGR)" }, { value: "period", label: "Compound growth per period" }, { value: "total", label: "Total change in percent" }]
    },
    growthFrom: { type: "string", category: DECOR, label: "Growth arrow: from period number (1 = the first shown; blank = first)", default: "", showInBuilderFunc: x => !!x.attr("growthArrow") && x.attr("growthArrow") !== "none" },
    growthTo: { type: "string", category: DECOR, label: "Growth arrow: to period number (blank = the last)", default: "", showInBuilderFunc: x => !!x.attr("growthArrow") && x.attr("growthArrow") !== "none" },
    diffArrow: { type: "boolean", category: DECOR, label: "Difference arrow between two periods", default: false, rebuildBuilderPropsOnChange: true },
    diffFrom: { type: "string", category: DECOR, label: "Difference arrow: from period number (blank = the one before the last)", default: "", showInBuilderFunc: x => x.attr("diffArrow") === true || x.attr("diffArrow") === "true" },
    diffTo: { type: "string", category: DECOR, label: "Difference arrow: to period number (blank = the last)", default: "", showInBuilderFunc: x => x.attr("diffArrow") === true || x.attr("diffArrow") === "true" },
    refValue: { type: "string", category: DECOR, label: "Target line at this number (optional)", default: "" },
    refModel: { type: "model", category: DECOR, label: "Or take the target from a model (optional; its first row)", default: "", rebuildBuilderPropsOnChange: true },
    refField: { type: "string", category: DECOR, label: "Target model: field with the target number", default: "", showInBuilderFunc: x => !!x.attr("refModel") },
    refColour: { type: "picklist", category: DECOR, label: "Target line colour", default: "error", options: ROLES },
    showAverage: { type: "boolean", category: DECOR, label: "Average line", default: false },

    // ---- Behaviour ----
    targetModel: { type: "model", category: BEHAVIOUR, label: "Filter this model when a bar or point is selected (optional)", default: "", rebuildBuilderPropsOnChange: true },
    targetDateField: { type: "string", category: BEHAVIOUR, label: "Filtered model: its field for the first series date (blank = same name)", default: "", showInBuilderFunc: x => !!x.attr("targetModel") },
    targetDate2Field: { type: "string", category: BEHAVIOUR, label: "Filtered model: its field for the second series date (blank = same name)", default: "", showInBuilderFunc: x => !!x.attr("targetModel") },
    targetSplitField: { type: "string", category: BEHAVIOUR, label: "Filtered model: its field for the split values (blank = same name)", default: "", showInBuilderFunc: x => !!x.attr("targetModel") },
    clickSelects: {
      type: "picklist", category: BEHAVIOUR, label: "Selecting a bar or point picks", default: "segment",
      options: [{ value: "segment", label: "That period and series" }, { value: "period", label: "The whole period" }]
    },
    listRows: { type: "boolean", category: BEHAVIOUR, label: "List the selected rows underneath", default: false, rebuildBuilderPropsOnChange: true },
    titleField: { type: "field", category: BEHAVIOUR, label: "List: title field", default: "", showInBuilderFunc: x => x.attr("listRows") === true || x.attr("listRows") === "true" },
    detailField: { type: "field", category: BEHAVIOUR, label: "List: detail field (optional)", default: "", showInBuilderFunc: x => x.attr("listRows") === true || x.attr("listRows") === "true" },
    listMax: { type: "number", category: BEHAVIOUR, label: "List: most rows to show", default: "25", showInBuilderFunc: x => x.attr("listRows") === true || x.attr("listRows") === "true" },
    clickEvent: { type: "string", category: BEHAVIOUR, label: "Publish this event when a selection is made or cleared (optional)", default: "" },

    // ---- Text ----
    textWeek: { type: "string", category: TEXT, label: "Week label", default: "{d} {mon}" },
    textMonth: { type: "string", category: TEXT, label: "Month label", default: "{mon} {yy}" },
    textQuarter: { type: "string", category: TEXT, label: "Quarter label", default: "Q{q} {yy}" },
    textWeekFull: { type: "string", category: TEXT, label: "Week in full (accessible names and selection)", default: "Week of {d} {month} {yyyy}" },
    textMonthFull: { type: "string", category: TEXT, label: "Month in full", default: "{month} {yyyy}" },
    textQuarterFull: { type: "string", category: TEXT, label: "Quarter in full", default: "Q{q} {yyyy}" },
    textOther: { type: "string", category: TEXT, label: "Name for grouped split values", default: "Other" },
    textBlank: { type: "string", category: TEXT, label: "Name for blank split values", default: "(blank)" },
    textSingular: { type: "string", category: TEXT, label: "One row is called", default: "record" },
    textPlural: { type: "string", category: TEXT, label: "Several rows are called", default: "records" },
    textCount: { type: "string", category: TEXT, label: "A counted value ({n}, {noun})", default: "{n} {noun}" },
    textPoint: { type: "string", category: TEXT, label: "Bar or point accessible name ({period}, {series}, {value})", default: "{period}, {series}, {value}" },
    textPercent: { type: "string", category: TEXT, label: "Percent ({n})", default: "{n}%" },
    textShare: { type: "string", category: TEXT, label: "Value with its share on 100% bars ({value}, {pct})", default: "{value} ({pct})" },
    textGrowthCagr: { type: "string", category: TEXT, label: "Growth arrow: CAGR ({rate})", default: "CAGR {rate}" },
    textGrowthPeriod: { type: "string", category: TEXT, label: "Growth arrow: per period ({rate})", default: "{rate} per period" },
    textGrowthTotal: { type: "string", category: TEXT, label: "Growth arrow: total change ({rate})", default: "{rate}" },
    textDiff: { type: "string", category: TEXT, label: "Difference arrow ({diff}, {pct})", default: "{diff} ({pct})" },
    textDiffNoBase: { type: "string", category: TEXT, label: "Difference arrow from zero ({diff})", default: "{diff}" },
    textRef: { type: "string", category: TEXT, label: "Target line label ({value})", default: "Target {value}" },
    textAverage: { type: "string", category: TEXT, label: "Average line label ({value})", default: "Average {value}" },
    textTotal: { type: "string", category: TEXT, label: "Total (stack totals and whole-period selections)", default: "Total" },
    textLegendHint: { type: "string", category: TEXT, label: "Legend item hint ({series})", default: "Show or hide {series}" },
    textSelected: { type: "string", category: TEXT, label: "Selection heading ({period}, {series}, {value})", default: "{period}, {series}: {value}" },
    textFiltered: { type: "string", category: TEXT, label: "Heading when another model is filtered (same placeholders)", default: "Showing {period}, {series}" },
    textClear: { type: "string", category: TEXT, label: "Clear link", default: "Clear" },
    textNone: { type: "string", category: TEXT, label: "Nothing in the selection", default: "Nothing in this selection." },
    textMore: { type: "string", category: TEXT, label: "More rows than the list shows ({n})", default: "and {n} more" },
    textUntitled: { type: "string", category: TEXT, label: "Row without a title", default: "(untitled)" },
    textNoFilter: { type: "string", category: TEXT, label: "A grouped or blank series cannot filter another model", default: "This series groups several values, so only the period is filtered." },
    textError: { type: "string", category: TEXT, label: "Filter failed", default: "Couldn't filter the table." },
    textEmpty: { type: "string", category: TEXT, label: "No data", default: "Nothing to show for this period." },
    textNoModel: { type: "string", category: TEXT, label: "Setup message: no model chosen", default: "Trend chart: choose a model in the component's properties." },
    textNoDate: { type: "string", category: TEXT, label: "Setup message: no date field", default: "Trend chart: set the date field in the component's properties." }
  },
  nodes: {},
  properties: { context: true, renderConditions: true, styles: true, styleVariantConditions: true }
};

skuidModule.exports = schema;
