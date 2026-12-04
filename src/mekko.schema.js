// NX Kit: Mekko chart, attribute schema.
//
// A Marimekko (Mekko) chart computed in the browser from the loaded rows of any page
// model. One field gives the columns (for example site), a second field gives the
// segments stacked inside each column (for example category), and the value is a
// count, sum or average. A column's width is its share of the grand total. In the
// 100% Mekko each segment's height is its share of the column; in the bar Mekko a
// column's height is its total and the segments stack in absolute values.
// Columns and segments can be sorted by size, by label or in a fixed order, and
// limited to the top n with the rest grouped as Other. Click a segment (or a column
// label) to list its rows underneath or to filter another model on the page.
// Every word shown is a property. Placeholders are listed on each text property.

const DATA = "Data", ORDER = "Order and limits", COLOURS = "Colours", DISPLAY = "Display", BEHAVIOUR = "Behaviour", TEXT = "Text";

// Numbered slots (NX Kit property standard): a list or a value map is entered one row at a
// time. The next row appears in the composer once the row before it is filled in.
// defs: [name, attribute].
function slots(prefix, max, category, defs) {
  const out = {};
  for (let n = 1; n <= max; n++) defs.forEach((d, i) => {
    const a = Object.assign({ default: "" }, d[1], { category: category, label: d[1].label.split("{n}").join(String(n)) });
    if (i === 0) a.rebuildBuilderPropsOnChange = true;
    const only = d[1].showInBuilderFunc; // a row can also depend on another property (for example the sort)
    if (n > 1 || only) a.showInBuilderFunc = x => (!only || only(x)) && (n === 1 || !!x.attr(prefix + (n - 1) + defs[0][0]));
    out[prefix + n + d[0]] = a;
  });
  return out;
}

// Colour roles from the design system. Orange is not a standard role, so it comes from
// the design system's orange where there is one.
const ROLES = [
  { value: "primary", label: "Primary" }, { value: "success", label: "Success (green)" }, { value: "warning", label: "Warning (amber)" },
  { value: "error", label: "Error (red)" }, { value: "orange", label: "Orange" }, { value: "neutral", label: "Neutral (grey)" }
];

let schema = {
  attributes: {
    // ---- Data ----
    model: { type: "model", category: DATA, label: "Model to chart (one row per record)", required: true },
    columnField: { type: "field", category: DATA, label: "Column field (each value is a column, for example site)", default: "" },
    segmentField: { type: "field", category: DATA, label: "Segment field (stacked inside each column, for example category)", default: "" },
    aggregate: {
      type: "picklist", category: DATA, label: "Value", default: "count",
      options: [{ value: "count", label: "Count of rows" }, { value: "sum", label: "Sum of the value field" }, { value: "average", label: "Average of the value field" }],
      rebuildBuilderPropsOnChange: true
    },
    valueField: { type: "field", category: DATA, label: "Value field (a number; blank and negative values are left out)", default: "", showInBuilderFunc: x => x.attr("aggregate") === "sum" || x.attr("aggregate") === "average" },
    variant: {
      type: "picklist", category: DATA, label: "Chart type", default: "share",
      options: [{ value: "share", label: "100% Mekko (every column is full height, segments are shares of the column)" }, { value: "bar", label: "Bar Mekko (column height is the column total, segments in values)" }]
    },
    titleField: { type: "field", category: DATA, label: "Title field for the list of rows (optional)", default: "" },
    detailField: { type: "field", category: DATA, label: "Detail field for the list of rows (optional, shown beside the title)", default: "" },

    // ---- Order and limits ----
    columnSort: {
      type: "picklist", category: ORDER, label: "Column order", default: "total", rebuildBuilderPropsOnChange: true,
      options: [{ value: "total", label: "Largest total first" }, { value: "totalAsc", label: "Smallest total first" }, { value: "label", label: "By label (A to Z)" }, { value: "fixed", label: "Fixed order (the values below first)" }]
    },
    ...slots("colOrder", 12, ORDER, [["Value", { type: "string", label: "Column {n} (a value of the column field)", showInBuilderFunc: x => x.attr("columnSort") === "fixed" }]]),
    maxColumns: { type: "number", category: ORDER, label: "Show at most this many columns (0 = all)", default: "0" },
    otherColumns: { type: "boolean", category: ORDER, label: "Group the columns beyond that limit as Other (off = leave them out)", default: true },
    segmentSort: {
      type: "picklist", category: ORDER, label: "Segment order (bottom of each column first; also the colour order)", default: "total", rebuildBuilderPropsOnChange: true,
      options: [{ value: "total", label: "Largest total first" }, { value: "label", label: "By label (A to Z)" }, { value: "fixed", label: "Fixed order (the values below first)" }]
    },
    ...slots("segOrder", 12, ORDER, [["Value", { type: "string", label: "Segment {n} (a value of the segment field)", showInBuilderFunc: x => x.attr("segmentSort") === "fixed" }]]),
    maxSegments: { type: "number", category: ORDER, label: "Show at most this many segments (0 = all)", default: "0" },
    otherSegments: { type: "boolean", category: ORDER, label: "Group the segments beyond that limit as Other (off = leave them out)", default: true },

    // ---- Colours ----
    palette: {
      type: "picklist", category: COLOURS, label: "Segment colours", default: "related",
      options: [{ value: "related", label: "Related (shades of one colour, strongest first)" }, { value: "mixed", label: "Mixed (the design system's colours in turn)" }]
    },
    baseColour: { type: "picklist", category: COLOURS, label: "Related colours: the colour to shade", default: "primary", options: ROLES },
    ...slots("colour", 8, COLOURS, [
      ["Value", { type: "string", label: "Segment colour {n}: segment value (optional)" }],
      ["Colour", { type: "picklist", label: "Segment colour {n}: colour", options: ROLES }]
    ]),

    // ---- Display ----
    title: { type: "string", category: DISPLAY, label: "Heading (optional)", default: "" },
    subtitle: { type: "string", category: DISPLAY, label: "Subheading (optional)", default: "" },
    height: { type: "number", category: DISPLAY, label: "Chart height (px, not counting labels)", default: "340" },
    compact: { type: "boolean", category: DISPLAY, label: "Compact (smaller type and labels)", default: false },
    segmentLabels: {
      type: "picklist", category: DISPLAY, label: "Inside each segment (when it fits; the tooltip always has it)", default: "both",
      options: [{ value: "both", label: "Segment name and percentage" }, { value: "percent", label: "Percentage only" }, { value: "value", label: "Value only" }, { value: "name", label: "Segment name only" }, { value: "none", label: "Nothing" }]
    },
    showTotals: { type: "boolean", category: DISPLAY, label: "Show each column's total", default: true },
    totalsPosition: {
      type: "picklist", category: DISPLAY, label: "Column totals sit", default: "above",
      options: [{ value: "above", label: "Above the column" }, { value: "below", label: "Below the column, over its label" }]
    },
    showAxis: { type: "boolean", category: DISPLAY, label: "Show an axis on the left (percent on a 100% Mekko, values on a bar Mekko)", default: false },
    showLegend: { type: "boolean", category: DISPLAY, label: "Show the legend", default: true },
    decimals: { type: "number", category: DISPLAY, label: "Value: decimal places", default: "0" },
    valuePrefix: { type: "string", category: DISPLAY, label: "Value: before the number (for example $)", default: "" },
    valueSuffix: { type: "string", category: DISPLAY, label: "Value: after the number (for example k)", default: "" },
    percentDecimals: { type: "number", category: DISPLAY, label: "Percentages: decimal places", default: "0" },
    showExport: { type: "boolean", category: DISPLAY, label: "Show a Download CSV button", default: false },
    exportName: { type: "string", category: DISPLAY, label: "Download file name (without .csv)", default: "mekko" },

    // ---- Behaviour ----
    listRows: { type: "boolean", category: BEHAVIOUR, label: "List the selected segment's rows underneath", default: true },
    listMax: { type: "number", category: BEHAVIOUR, label: "Most rows to list underneath", default: "25" },
    targetModel: { type: "model", category: BEHAVIOUR, label: "Filter this model when a segment or column is selected (optional)", default: "" },
    targetColumnField: { type: "string", category: BEHAVIOUR, label: "Filtered model: its field for the columns (blank = same name)", default: "" },
    targetSegmentField: { type: "string", category: BEHAVIOUR, label: "Filtered model: its field for the segments (blank = same name)", default: "" },
    clickEvent: { type: "string", category: BEHAVIOUR, label: "Publish this event when a segment or column is selected or cleared (optional)", default: "" },

    // ---- Text ----
    textColumnName: { type: "string", category: TEXT, label: "Name of the columns (CSV heading)", default: "Column" },
    textSegmentName: { type: "string", category: TEXT, label: "Name of the segments (legend caption and CSV heading)", default: "Segment" },
    textMeasure: { type: "string", category: TEXT, label: "Name of the value (CSV heading)", default: "Value" },
    textShareOfColumn: { type: "string", category: TEXT, label: "CSV heading: share of the column", default: "Share of column (%)" },
    textShareOfTotal: { type: "string", category: TEXT, label: "CSV heading: share of the total", default: "Share of total (%)" },
    textSingular: { type: "string", category: TEXT, label: "One row is called", default: "record" },
    textPlural: { type: "string", category: TEXT, label: "Several rows are called", default: "records" },
    textChart: { type: "string", category: TEXT, label: "Chart accessible name (when there is no heading)", default: "Mekko chart" },
    textOther: { type: "string", category: TEXT, label: "Columns or segments grouped together", default: "Other" },
    textBlank: { type: "string", category: TEXT, label: "Column or segment with no value", default: "(blank)" },
    textPercent: { type: "string", category: TEXT, label: "Percent ({n})", default: "{n}%" },
    textColumnTotal: { type: "string", category: TEXT, label: "Column total ({total}, {share} = share of the grand total)", default: "{total}" },
    textTip: { type: "string", category: TEXT, label: "Tooltip for a segment ({column}, {segment}, {value}, {colShare}, {totalShare}, {n}, {noun})", default: "{column}, {segment}: {value}, {colShare} of {column}, {totalShare} of total" },
    textTipColumn: { type: "string", category: TEXT, label: "Tooltip for a column ({column}, {value}, {totalShare}, {n}, {noun})", default: "{column}: {value}, {totalShare} of total, {n} {noun}" },
    textSegmentLabel: { type: "string", category: TEXT, label: "Segment accessible name (same placeholders as the segment tooltip)", default: "{column}, {segment}: {value}, {colShare} of {column}, {totalShare} of total" },
    textColumnLabel: { type: "string", category: TEXT, label: "Column label accessible name (same placeholders as the column tooltip)", default: "{column}: {value}, {totalShare} of total. Select the whole column" },
    textSelected: { type: "string", category: TEXT, label: "Selected heading ({label}, {value}, {n}, {noun})", default: "{label}: {value}, {n} {noun}" },
    textFiltered: { type: "string", category: TEXT, label: "Heading when another model is filtered (same placeholders)", default: "Showing {n} {noun} in the table: {label}" },
    textClear: { type: "string", category: TEXT, label: "Clear link", default: "Clear" },
    textNone: { type: "string", category: TEXT, label: "Nothing in the selection", default: "Nothing here." },
    textMore: { type: "string", category: TEXT, label: "More rows than the list shows ({n})", default: "and {n} more" },
    textUntitled: { type: "string", category: TEXT, label: "Row without a title", default: "(untitled)" },
    textOtherNoFilter: { type: "string", category: TEXT, label: "An Other or blank selection cannot filter another model", default: "This groups several values (or blank ones), so the table isn't filtered." },
    textSkipped: { type: "string", category: TEXT, label: "Rows left out ({n}, {noun})", default: "{n} {noun} left out (value is blank, not a number or negative)" },
    textHidden: { type: "string", category: TEXT, label: "Rows beyond the column or segment limit left out ({n}, {noun})", default: "{n} {noun} beyond the limits not shown" },
    textExport: { type: "string", category: TEXT, label: "Download button", default: "Download CSV" },
    textEmpty: { type: "string", category: TEXT, label: "No rows in the model", default: "Nothing to show yet." },
    textNothing: { type: "string", category: TEXT, label: "Rows exist but all values are zero", default: "Nothing to chart: every value is zero." },
    textLoading: { type: "string", category: TEXT, label: "Loading", default: "Loading…" },
    textError: { type: "string", category: TEXT, label: "Filter failed", default: "Couldn't filter the table." },
    textNoModel: { type: "string", category: TEXT, label: "Setup message: no model chosen", default: "Mekko chart: choose a model in the component's properties." },
    textNeedFields: { type: "string", category: TEXT, label: "Setup message: column or segment field missing", default: "Mekko chart: choose the column field and the segment field." },
    textNeedValue: { type: "string", category: TEXT, label: "Setup message: value field missing", default: "Mekko chart: choose the value field, or set Value to Count of rows." }
  },
  nodes: {},
  properties: { context: true, renderConditions: true, styles: true, styleVariantConditions: true }
};

skuidModule.exports = schema;
