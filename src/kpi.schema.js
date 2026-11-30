// NX Kit: KPI tile, attribute schema.
//
// Counts (or sums) the rows of any page model in the browser, with date logic
// that Tables model conditions can't do: overdue, due within N days, closed or
// opened in the last N days. Respects the model's active conditions, so chip
// filters and other filters change the number.
// Every word shown is a property. Placeholders: {n} = days, {value} = the number.

const DATA = "Data", RULE = "Rule", DISPLAY = "Display", TEXT = "Text";

// Numbered slots (NX Kit property standard): a list or a value map is entered one row at a
// time. The next row appears in the composer once the row before it is filled in, so no
// property needs a typed format. The component turns the rows into what its code reads.
const NX_COLOURS = [{ value: "", label: "Default" }, { value: "primary", label: "Primary" }, { value: "success", label: "Success (green)" }, { value: "warning", label: "Warning (amber)" }, { value: "error", label: "Error (red)" }, { value: "neutral", label: "Neutral (grey)" }];
const NX_COLUMNS = [1, 2, 3, 4, 5, 6, 7, 8].map(n => ({ value: String(n), label: "Column " + n }));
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

let schema = {
  attributes: {
    // ---- Data ----
    model: { type: "model", category: DATA, label: "Model to count", required: true },
    statusField: { type: "field", category: DATA, label: "Status field (optional)", default: "" },
    ...slots("open", 6, "Data", [["Value", { type: "string", label: "Open: status value {n}" }]]),
    openValues: { showInBuilder: false, type: "string", category: DATA, label: "Status values that mean open (comma separated)", default: "" },
    ...slots("closed", 6, "Data", [["Value", { type: "string", label: "Closed: status value {n}" }]]),
    closedValues: { showInBuilder: false, type: "string", category: DATA, label: "Status values that mean closed (comma separated)", default: "" },
    openedDateField: { type: "field", category: DATA, label: "Opened date field", default: "" },
    dueDateField: { type: "field", category: DATA, label: "Due date field", default: "" },
    closedDateField: { type: "field", category: DATA, label: "Closed date field", default: "" },
    valueField: { type: "field", category: DATA, label: "Sum this number field instead of counting rows (optional)", default: "" },

    // ---- Rule ----
    mode: {
      type: "picklist", category: RULE, label: "What to count", default: "count",
      options: [
        { value: "count", label: "All rows" },
        { value: "open", label: "Open (status is an open value)" },
        { value: "overdue", label: "Overdue (open and past due)" },
        { value: "dueWithin", label: "Due within the next N days (open)" },
        { value: "openedWithin", label: "Opened in the last N days" },
        { value: "closedWithin", label: "Closed in the last N days" }
      ]
    },
    days: { type: "number", category: RULE, label: "N days", default: "30" },
    asOfDate: { type: "date", category: RULE, label: "Count as of this date (YYYY-MM-DD, blank = today)", default: "" },
    showDelta: { type: "boolean", category: RULE, label: "Compare with the previous N days (opened/closed modes)", default: false },

    // ---- Display ----
    label: { type: "string", category: DISPLAY, label: "Label", default: "Records" },
    caption: { type: "string", category: DISPLAY, label: "Caption under the number ({n} = days, blank to hide)", default: "" },
    format: {
      type: "picklist", category: DISPLAY, label: "Number format", default: "number",
      options: [{ value: "number", label: "Number" }, { value: "currency", label: "Currency" }, { value: "percent", label: "Percent of all rows" }]
    },
    currency: { type: "string", category: DISPLAY, label: "Currency code (for currency format)", default: "USD" },
    decimals: { type: "number", category: DISPLAY, label: "Decimal places", default: "0" },
    target: { type: "string", category: DISPLAY, label: "Target (optional, colours the number)", default: "" },
    goodDirection: {
      type: "picklist", category: DISPLAY, label: "Good when the number is", default: "none",
      options: [{ value: "none", label: "No colour" }, { value: "up", label: "At or above target" }, { value: "down", label: "At or below target" }]
    },
    clickEvent: { type: "string", category: DISPLAY, label: "Publish this event when clicked (optional)", default: "" },

    // ---- Text ----
    textDeltaUp: { type: "string", category: TEXT, label: "Change up ({value})", default: "▲ {value} vs previous {n} days" },
    textDeltaDown: { type: "string", category: TEXT, label: "Change down ({value})", default: "▼ {value} vs previous {n} days" },
    textDeltaSame: { type: "string", category: TEXT, label: "No change", default: "Same as previous {n} days" },
    textLoading: { type: "string", category: TEXT, label: "Loading", default: "…" },
    textNoModel: { type: "string", category: TEXT, label: "Setup message: no model chosen", default: "KPI tile: choose a model in the component's properties." },
    textNeedField: { type: "string", category: TEXT, label: "Setup message: a field is missing for this rule", default: "KPI tile: this rule needs the {name} field." }
  },
  nodes: {},
  properties: { context: true, renderConditions: true, styles: true, styleVariantConditions: true }
};

skuidModule.exports = schema;
