// NX Kit: chip filter bar, attribute schema.
//
// One chip per value of a field. Clicking a chip filters one or more models on
// the server (it adds its own model condition, so nothing needs setting up on
// the model) and re-queries them; the "All" chip clears the filter. Works on
// any field type, including plain text fields that the stock filter can't list.
// Single choice: the Tables connection doesn't accept multi-value conditions.

const DATA = "Data", DISPLAY = "Display", TEXT = "Text";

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
    model: { type: "model", category: DATA, label: "Model to filter", required: true },
    ...slots("also", 4, "Data", [["Model", { type: "model", label: "Also filter model {n}" }], ["Field", { type: "string", label: "Also filter model {n}: its field name (blank = same name)" }]]),
    alsoModels: { showInBuilder: false, type: "string", category: DATA, label: "Also filter these models (ids, comma separated)", default: "" },
    field: { type: "field", category: DATA, label: "Field to filter on", default: "" },
    alsoFields: { showInBuilder: false, type: "string", category: DATA, label: "Same field's name in the other models, in order (blank = same name)", default: "" },
    ...slots("chip", 10, "Data", [["Value", { type: "string", label: "Chip {n}: value (none = the values found in the data)" }]]),
    values: { showInBuilder: false, type: "string", category: DATA, label: "Chip values, comma separated (blank = the values found in the data)", default: "" },
    sortValues: {
      type: "picklist", category: DATA, label: "Order of values found in the data", default: "count",
      options: [{ value: "count", label: "Most rows first" }, { value: "alpha", label: "Alphabetical" }]
    },
    maxChips: { type: "number", category: DATA, label: "Most chips to show", default: "12" },
    conditionName: { type: "string", category: DATA, label: "Use this existing model condition (optional)", default: "" },
    initialValue: { type: "string", category: DATA, label: "Start with this value selected (optional)", default: "" },

    // ---- Display ----
    showAll: { type: "boolean", category: DISPLAY, label: "Show the All chip", default: true },
    showCounts: { type: "boolean", category: DISPLAY, label: "Show row counts on chips", default: true },
    label: { type: "string", category: DISPLAY, label: "Label before the chips (blank to hide)", default: "" },

    // ---- Text ----
    textAll: { type: "string", category: TEXT, label: "All chip", default: "All" },
    textBlank: { type: "string", category: TEXT, label: "Name for blank values", default: "(blank)" },
    textNoModel: { type: "string", category: TEXT, label: "Setup message: no model chosen", default: "Chip filter: choose a model in the component's properties." },
    textNoField: { type: "string", category: TEXT, label: "Setup message: no field", default: "Chip filter: set the field to filter on." },
    textError: { type: "string", category: TEXT, label: "Filter failed", default: "Couldn't apply the filter." }
  },
  nodes: {},
  properties: { context: true, renderConditions: true, styles: true, styleVariantConditions: true }
};

skuidModule.exports = schema;
