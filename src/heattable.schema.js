// NX Kit: heat table, attribute schema.
//
// A general tabular heat map. It groups a model's rows into a grid and colours
// each cell by its value on a continuous colour scale. Three layouts:
//   matrix    rows x columns of any two fields (site by category, product by month),
//             each cell an aggregate (count, sum, average, minimum, maximum).
//   cohort    a retention style triangle: rows are cohorts (for example the month a
//             CAPA was opened), columns are the periods since, each cell the share of
//             the cohort reached by then.
//   calendar  a GitHub style calendar: weeks across, weekdays down, one cell per day.
// The scale is sequential (one colour, light to strong), diverging (low, middle and
// high colours around a midpoint) or bands (thresholds with a colour each, like risk
// ratings). Each row or column can have a scale of its own (rows in different units), or cells
// can be coloured by a status field (Green, Amber, Red) while still showing their number.
// Select a cell to list its rows underneath, or to filter another model on
// the page. Every word shown is a property. Placeholders are listed on each text property.

const DATA = "Data", COHORT = "Cohort layout", CALENDAR = "Calendar layout", SCALE = "Colour scale", ORDER = "Order and limits", DISPLAY = "Display", BEHAVIOUR = "Behaviour", TEXT = "Text";

// Numbered slots (NX Kit property standard): a list or a value map is entered one row at a
// time. The next row appears in the composer once the row before it is filled in, so no
// property needs a typed format. The component turns the rows into what its code reads.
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

// Colour roles from the design system. Orange is not a standard role, so it comes from
// the design system's orange where there is one.
const ROLES = [
  { value: "primary", label: "Primary" }, { value: "error", label: "Error (red)" }, { value: "orange", label: "Orange" },
  { value: "warning", label: "Warning (amber)" }, { value: "success", label: "Success (green)" }, { value: "neutral", label: "Neutral (grey)" }
];
const BUCKETS = [{ value: "none", label: "None (use the value as it is)" }, { value: "day", label: "Day" }, { value: "week", label: "Week" }, { value: "month", label: "Month" }, { value: "quarter", label: "Quarter" }, { value: "year", label: "Year" }];
const SORTS = [{ value: "alpha", label: "Alphabetical (chronological for dates)" }, { value: "total", label: "Largest total first" }, { value: "totalAsc", label: "Smallest total first" }];

let schema = {
  attributes: {
    // ---- Data ----
    model: { type: "model", category: DATA, label: "Model to summarise (one row per record)", required: true },
    layout: {
      type: "picklist", category: DATA, label: "Layout", default: "matrix",
      options: [{ value: "matrix", label: "Matrix (rows by columns)" }, { value: "cohort", label: "Cohort triangle" }, { value: "calendar", label: "Calendar" }]
    },
    rowField: { type: "field", category: DATA, label: "Matrix: row field", default: "" },
    rowBucket: { type: "picklist", category: DATA, label: "Matrix: group the row field's dates by", default: "none", options: BUCKETS },
    columnField: { type: "field", category: DATA, label: "Matrix: column field", default: "" },
    columnBucket: { type: "picklist", category: DATA, label: "Matrix: group the column field's dates by", default: "none", options: BUCKETS },
    aggregate: {
      type: "picklist", category: DATA, label: "Cell value", default: "count",
      options: [{ value: "count", label: "Count of rows" }, { value: "sum", label: "Sum of the value field" }, { value: "average", label: "Average of the value field" }, { value: "min", label: "Minimum of the value field" }, { value: "max", label: "Maximum of the value field" }]
    },
    valueField: { type: "field", category: DATA, label: "Value field (a number; not needed to count rows)", default: "" },
    titleField: { type: "field", category: DATA, label: "Title field for the list of rows (optional)", default: "" },
    detailField: { type: "field", category: DATA, label: "Detail field for the list of rows (optional, shown beside the title)", default: "" },
    asOf: { type: "string", category: DATA, label: "Treat this date as today (yyyy-mm-dd, optional; handy for demo data)", default: "" },

    // ---- Cohort layout ----
    cohortDateField: { type: "field", category: COHORT, label: "Cohort date field (when the row joined its cohort, for example opened)", default: "" },
    eventDateField: { type: "field", category: COHORT, label: "Event date field (when the event happened, for example closed)", default: "" },
    cohortPeriod: { type: "picklist", category: COHORT, label: "Cohort period", default: "month", options: [{ value: "month", label: "Month" }, { value: "week", label: "Week" }] },
    cohortPeriods: { type: "number", category: COHORT, label: "Columns after period 0 (periods since the cohort date)", default: "12" },
    cohortBase: {
      type: "picklist", category: COHORT, label: "Percent of", default: "size",
      options: [{ value: "size", label: "The whole cohort (every row with a cohort date)" }, { value: "period0", label: "The cohort's period 0 value" }]
    },
    cohortCumulative: { type: "boolean", category: COHORT, label: "Cumulative (each cell includes the earlier periods)", default: false },

    // ---- Calendar layout ----
    dateField: { type: "field", category: CALENDAR, label: "Date field (one cell per day)", default: "" },
    calendarMonths: { type: "number", category: CALENDAR, label: "Show the last this many months", default: "12" },
    calendarFrom: { type: "string", category: CALENDAR, label: "Or from this date (yyyy-mm-dd, replaces the last months)", default: "" },
    calendarTo: { type: "string", category: CALENDAR, label: "Up to this date (yyyy-mm-dd, blank = today)", default: "" },
    weekStart: { type: "picklist", category: CALENDAR, label: "Week starts on", default: "mon", options: [{ value: "mon", label: "Monday" }, { value: "sun", label: "Sunday" }] },

    // ---- Colour scale ----
    scale: {
      type: "picklist", category: SCALE, label: "Colour scale", default: "sequential",
      options: [{ value: "sequential", label: "Sequential (one colour, light to strong)" }, { value: "diverging", label: "Diverging (low, middle and high colours)" }, { value: "bands", label: "Bands (thresholds, each with a colour)" }]
    },
    scaleColour: { type: "picklist", category: SCALE, label: "Sequential: colour", default: "primary", options: ROLES },
    divergeLow: { type: "picklist", category: SCALE, label: "Diverging: low colour", default: "primary", options: ROLES },
    divergeMid: { type: "picklist", category: SCALE, label: "Diverging: middle colour", default: "neutral", options: ROLES },
    divergeHigh: { type: "picklist", category: SCALE, label: "Diverging: high colour", default: "error", options: ROLES },
    midpoint: { type: "string", category: SCALE, label: "Diverging: midpoint (blank = the middle of the values)", default: "" },
    ...slots("band", 6, "Colour scale", [
      ["From", { type: "string", label: "Bands: band {n} starts at (a number; values below band 1 use band 1)" }],
      ["Colour", { type: "picklist", label: "Bands: band {n} colour (blank = a default)", options: [{ value: "", label: "Default" }].concat(ROLES) }],
      ["Label", { type: "string", label: "Bands: band {n} name (optional, shown in the legend)" }]
    ]),
    bandThresholds: { showInBuilder: false, type: "string", category: SCALE, label: "Band starts, comma separated", default: "0, 5, 10, 16" },
    bandColours: { showInBuilder: false, type: "string", category: SCALE, label: "Band colours in order, comma separated", default: "success, warning, orange, error" },
    bandLabels: { showInBuilder: false, type: "string", category: SCALE, label: "Band names in order, comma separated", default: "" },
    reverseScale: { type: "boolean", category: SCALE, label: "Reverse the scale (lower is worse: the strongest colour goes to the smallest values)", default: false },
    scaleMin: { type: "string", category: SCALE, label: "Scale starts at (blank = the smallest cell)", default: "" },
    scaleMax: { type: "string", category: SCALE, label: "Scale ends at (blank = the largest cell)", default: "" },
    colourBy: {
      type: "picklist", category: SCALE, label: "Colour cells by", default: "value",
      options: [{ value: "value", label: "The cell value" }, { value: "shown", label: "The number shown (for example the percent of row)" }]
    },
    scaleScope: {
      type: "picklist", category: SCALE, label: "Matrix: colour each cell against", default: "all",
      options: [{ value: "all", label: "Every cell (one scale for the whole grid)" }, { value: "row", label: "Its own row (each row uses the whole colour range: for rows in different units)" }, { value: "column", label: "Its own column" }]
    },
    colourField: { type: "field", category: SCALE, label: "Colour by this status field instead of the value (optional, for example Green / Amber / Red; the cell still shows its number)", default: "" },
    ...slots("colour", 8, "Colour scale", [
      ["Value", { type: "string", label: "Status colours: status {n} (list from best to worst)" }],
      ["Colour", { type: "picklist", label: "Status colours: status {n} colour", options: [{ value: "", label: "Default (neutral)" }].concat(ROLES) }]
    ]),
    colourMap: { showInBuilder: false, type: "string", category: SCALE, label: "Status colours, for example Green=success, Amber=warning, Red=error", default: "" },
    colourPick: {
      type: "picklist", category: SCALE, label: "When a cell holds several statuses, colour it by", default: "worst",
      options: [{ value: "worst", label: "The worst status" }, { value: "latest", label: "The latest status (by the date below)" }]
    },
    ...slots("colourOrder", 8, "Colour scale", [["Value", { type: "string", label: "Worst first: status {n} (optional; blank = the status colours reversed)" }]]),
    colourOrder: { showInBuilder: false, type: "string", category: SCALE, label: "Statuses from worst to best, comma separated", default: "" },
    colourDateField: { type: "field", category: SCALE, label: "Date field for the latest status (blank = the column or row field that is grouped by date, else the last row)", default: "" },

    // ---- Order and limits ----
    rowSort: { type: "picklist", category: ORDER, label: "Row order", default: "alpha", options: SORTS },
    ...slots("rowOrder", 12, "Order and limits", [["Value", { type: "string", label: "Fixed row order: row {n} (listed rows come first, in this order)" }]]),
    rowOrder: { showInBuilder: false, type: "string", category: ORDER, label: "Fixed row order, comma separated", default: "" },
    columnSort: { type: "picklist", category: ORDER, label: "Column order", default: "alpha", options: SORTS },
    ...slots("columnOrder", 12, "Order and limits", [["Value", { type: "string", label: "Fixed column order: column {n} (listed columns come first, in this order)" }]]),
    columnOrder: { showInBuilder: false, type: "string", category: ORDER, label: "Fixed column order, comma separated", default: "" },
    maxRows: { type: "number", category: ORDER, label: "Most rows to show (the rest join Other; the latest are kept for dates)", default: "25" },
    maxColumns: { type: "number", category: ORDER, label: "Most columns to show (the rest join Other; the latest are kept for dates)", default: "30" },

    // ---- Display ----
    title: { type: "string", category: DISPLAY, label: "Heading (optional)", default: "" },
    rowTitle: { type: "string", category: DISPLAY, label: "Row axis title (optional, shown in the top left corner)", default: "" },
    columnTitle: { type: "string", category: DISPLAY, label: "Column axis title (optional, shown above the columns)", default: "" },
    cellDisplay: {
      type: "picklist", category: DISPLAY, label: "Show in each cell", default: "auto",
      options: [{ value: "auto", label: "Automatic (the value, or nothing on a calendar)" }, { value: "value", label: "The value" }, { value: "percentRow", label: "Percent of the row" }, { value: "percentColumn", label: "Percent of the column" }, { value: "percentTotal", label: "Percent of the total" }, { value: "none", label: "Nothing (colour only)" }]
    },
    decimals: { type: "string", category: DISPLAY, label: "Decimal places (blank = automatic)", default: "" },
    valuePrefix: { type: "string", category: DISPLAY, label: "Prefix for values (for example $)", default: "" },
    valueSuffix: { type: "string", category: DISPLAY, label: "Suffix for values (for example d)", default: "" },
    showTotals: { type: "boolean", category: DISPLAY, label: "Show totals (a total column and row; the cohort size on a cohort)", default: false },
    showLegend: { type: "boolean", category: DISPLAY, label: "Show the colour legend", default: true },
    cellSize: { type: "number", category: DISPLAY, label: "Cell width in px (0 = automatic for the layout)", default: "0" },
    compact: { type: "boolean", category: DISPLAY, label: "Compact (smaller type and tighter cells)", default: false },
    maxHeight: { type: "number", category: DISPLAY, label: "Scroll vertically beyond this height in px (0 = never; headers stay in view)", default: "0" },
    showExport: { type: "boolean", category: DISPLAY, label: "Show a Download CSV button", default: false },
    exportName: { type: "string", category: DISPLAY, label: "Download file name", default: "heat-table.csv" },

    // ---- Behaviour ----
    targetModel: { type: "model", category: BEHAVIOUR, label: "Filter this model when a cell is selected (optional)", default: "" },
    targetRowField: { type: "string", category: BEHAVIOUR, label: "Filtered model: its field for the rows (matrix row field, cohort date, or calendar date; blank = same name)", default: "" },
    targetColumnField: { type: "string", category: BEHAVIOUR, label: "Filtered model: its field for the columns (matrix column field, or cohort event date; blank = same name)", default: "" },
    listRows: { type: "boolean", category: BEHAVIOUR, label: "List the selected cell's rows underneath", default: true },
    listMax: { type: "number", category: BEHAVIOUR, label: "Most rows to list underneath", default: "25" },
    clickEvent: { type: "string", category: BEHAVIOUR, label: "Publish this event when a cell is selected or cleared (optional)", default: "" },

    // ---- Text ----
    textMonths: { type: "string", category: TEXT, label: "Month names, January first (comma separated)", default: "Jan, Feb, Mar, Apr, May, Jun, Jul, Aug, Sep, Oct, Nov, Dec" },
    textWeekdays: { type: "string", category: TEXT, label: "Weekday names, Monday first (comma separated)", default: "Mon, Tue, Wed, Thu, Fri, Sat, Sun" },
    textTotal: { type: "string", category: TEXT, label: "Total", default: "Total" },
    textOther: { type: "string", category: TEXT, label: "Rows or columns grouped together", default: "Other" },
    textBlank: { type: "string", category: TEXT, label: "Row or column with no value", default: "(blank)" },
    textCohortSize: { type: "string", category: TEXT, label: "Cohort size column", default: "Size" },
    textOffsetMonth: { type: "string", category: TEXT, label: "Cohort column heading, months ({n})", default: "Month {n}" },
    textOffsetWeek: { type: "string", category: TEXT, label: "Cohort column heading, weeks ({n})", default: "Week {n}" },
    textCount: { type: "string", category: TEXT, label: "Measure name: count", default: "Count" },
    textSum: { type: "string", category: TEXT, label: "Measure name: sum", default: "Sum" },
    textAverage: { type: "string", category: TEXT, label: "Measure name: average", default: "Average" },
    textMin: { type: "string", category: TEXT, label: "Measure name: minimum", default: "Minimum" },
    textMax: { type: "string", category: TEXT, label: "Measure name: maximum", default: "Maximum" },
    textCohortMeasure: { type: "string", category: TEXT, label: "Measure name on a cohort", default: "Share of cohort" },
    textCohortValue: { type: "string", category: TEXT, label: "Cohort value ({pct}, {count}, {base})", default: "{pct} ({count} of {base})" },
    textSingular: { type: "string", category: TEXT, label: "One row is called", default: "record" },
    textPlural: { type: "string", category: TEXT, label: "Several rows are called", default: "records" },
    textGrid: { type: "string", category: TEXT, label: "Grid accessible name (when there is no heading)", default: "Heat table" },
    textCellLabel: { type: "string", category: TEXT, label: "Cell accessible name ({cell} = row and column together, {row}, {column}, {value}, {n}, {noun})", default: "{cell}: {value}, {n} {noun}" },
    textTipTitle: { type: "string", category: TEXT, label: "Tooltip: first line ({cell}, {row}, {column})", default: "{cell}" },
    textTipValue: { type: "string", category: TEXT, label: "Tooltip: value line ({measure}, {value})", default: "{measure}: {value}" },
    textTipRows: { type: "string", category: TEXT, label: "Tooltip: rows line ({n}, {noun})", default: "{n} {noun}" },
    textPercent: { type: "string", category: TEXT, label: "Percent ({n})", default: "{n}%" },
    textWeekOf: { type: "string", category: TEXT, label: "Week heading in full ({date})", default: "Week of {date}" },
    textQuarter: { type: "string", category: TEXT, label: "Quarter heading ({n}, {year})", default: "Q{n} {year}" },
    textScaledRow: { type: "string", category: TEXT, label: "Legend: each row has its own scale", default: "Scaled per row" },
    textScaledColumn: { type: "string", category: TEXT, label: "Legend: each column has its own scale", default: "Scaled per column" },
    textScaleLow: { type: "string", category: TEXT, label: "Legend: low end of a row or column scale", default: "Low" },
    textScaleHigh: { type: "string", category: TEXT, label: "Legend: high end of a row or column scale", default: "High" },
    textNoStatus: { type: "string", category: TEXT, label: "Legend: cells with no status", default: "No status" },
    textTipStatus: { type: "string", category: TEXT, label: "Tooltip and accessible name: status ({status})", default: "Status: {status}" },
    textBandLast: { type: "string", category: TEXT, label: "Legend: last band ({a})", default: "{a}+" },
    textBandRange: { type: "string", category: TEXT, label: "Legend: whole number band ({a} to {b})", default: "{a}-{b}" },
    textBandRangeOpen: { type: "string", category: TEXT, label: "Legend: band with decimals ({a}, {b})", default: "{a} to under {b}" },
    textSelected: { type: "string", category: TEXT, label: "Selected cell heading ({cell}, {row}, {column}, {n}, {noun})", default: "{cell}: {n} {noun}" },
    textFiltered: { type: "string", category: TEXT, label: "Heading when another model is filtered (same placeholders)", default: "Showing {n} {noun} in the table: {cell}" },
    textClear: { type: "string", category: TEXT, label: "Clear link", default: "Clear" },
    textNone: { type: "string", category: TEXT, label: "Nothing in the selected cell", default: "Nothing in this cell." },
    textMore: { type: "string", category: TEXT, label: "More rows than the list shows ({n})", default: "and {n} more" },
    textUntitled: { type: "string", category: TEXT, label: "Row without a title", default: "(untitled)" },
    textSkipped: { type: "string", category: TEXT, label: "Rows left out for a missing or invalid date ({n}, {noun})", default: "{n} {noun} left out (no usable date)" },
    textOtherNoFilter: { type: "string", category: TEXT, label: "A grouped or blank cell cannot filter another model", default: "This cell groups several values, so the table isn't filtered." },
    textExport: { type: "string", category: TEXT, label: "Download button", default: "Download CSV" },
    textEmpty: { type: "string", category: TEXT, label: "No rows in the model", default: "Nothing to show yet." },
    textLoading: { type: "string", category: TEXT, label: "Loading", default: "Loading…" },
    textError: { type: "string", category: TEXT, label: "Filter failed", default: "Couldn't filter the table." },
    textNoModel: { type: "string", category: TEXT, label: "Setup message: no model chosen", default: "Heat table: choose a model in the component's properties." },
    textNeedMatrix: { type: "string", category: TEXT, label: "Setup message: matrix fields missing", default: "Heat table: choose the row and column fields." },
    textNeedCohort: { type: "string", category: TEXT, label: "Setup message: cohort fields missing", default: "Heat table: choose the cohort date and event date fields." },
    textNeedCalendar: { type: "string", category: TEXT, label: "Setup message: calendar field missing", default: "Heat table: choose the date field." }
  },
  nodes: {},
  properties: { context: true, renderConditions: true, styles: true, styleVariantConditions: true }
};

skuidModule.exports = schema;
