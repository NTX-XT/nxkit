// NX Kit: trend chart, attribute schema.
//
// Buckets the rows of any page model by week, month or quarter in the browser
// (Tables can't group by calendar month), and draws one or two date series
// (e.g. opened vs closed) or one series split by a field. Respects the model's
// active conditions, so filters change the chart.
// Placeholders: {q} quarter number, {yyyy} year, {yy} short year, {mon} month
// name, {d} day of month.

const DATA = "Data", SERIES = "Series", DISPLAY = "Display", TEXT = "Text";

let schema = {
  attributes: {
    // ---- Data ----
    model: { type: "model", category: DATA, label: "Model", required: true },
    dateField: { type: "field", category: DATA, label: "Date field for the first series", default: "" },
    valueField: { type: "field", category: DATA, label: "Sum this number field instead of counting rows (optional)", default: "" },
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
    splitField: { type: "field", category: SERIES, label: "Or split the first series by this field (optional)", default: "" },
    maxSplits: { type: "number", category: SERIES, label: "Most split values to show (the rest are grouped)", default: "5" },

    // ---- Display ----
    title: { type: "string", category: DISPLAY, label: "Heading (blank to hide)", default: "" },
    chartType: {
      type: "picklist", category: DISPLAY, label: "Chart type", default: "line",
      options: [{ value: "line", label: "Line" }, { value: "bar", label: "Bars" }]
    },
    height: { type: "number", category: DISPLAY, label: "Chart height (px)", default: "240" },
    showLegend: { type: "boolean", category: DISPLAY, label: "Show legend", default: true },
    showValues: { type: "boolean", category: DISPLAY, label: "Show the last value of each series", default: true },

    // ---- Text ----
    textWeek: { type: "string", category: TEXT, label: "Week label", default: "{d} {mon}" },
    textMonth: { type: "string", category: TEXT, label: "Month label", default: "{mon} {yy}" },
    textQuarter: { type: "string", category: TEXT, label: "Quarter label", default: "Q{q} {yy}" },
    textOther: { type: "string", category: TEXT, label: "Name for grouped split values", default: "Other" },
    textBlank: { type: "string", category: TEXT, label: "Name for blank split values", default: "(blank)" },
    textEmpty: { type: "string", category: TEXT, label: "No data", default: "Nothing to show for this period." },
    textNoModel: { type: "string", category: TEXT, label: "Setup message: no model chosen", default: "Trend chart: choose a model in the component's properties." },
    textNoDate: { type: "string", category: TEXT, label: "Setup message: no date field", default: "Trend chart: set the date field in the component's properties." }
  },
  nodes: {},
  properties: { context: true, renderConditions: true, styles: true, styleVariantConditions: true }
};

skuidModule.exports = schema;
