// NX Kit: rating, attribute schema.
//
// Rate a record (satisfaction, quality, priority) or show the average rating
// across many records with a bar per score.

const DATA = "Data", DISPLAY = "Display", BEHAVIOUR = "Behaviour", TEXT = "Text";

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
    model: { type: "model", category: DATA, label: "Model", required: true },
    field: { type: "field", category: DATA, label: "Rating field (number)", default: "" },
    mode: { type: "picklist", category: DATA, label: "Mode", default: "record", options: [{ value: "record", label: "Rate the first row" }, { value: "summary", label: "Average across all rows" }] },

    title: { type: "string", category: DISPLAY, label: "Heading (optional)", default: "" },
    max: { type: "number", category: DISPLAY, label: "Highest score", default: "5" },
    shape: { type: "picklist", category: DISPLAY, label: "Shape", default: "star", options: [{ value: "star", label: "Stars" }, { value: "heart", label: "Hearts" }, { value: "circle", label: "Circles" }] },
    size: { type: "number", category: DISPLAY, label: "Size (px)", default: "24" },
    ...slots("word", 10, "Display", [["Text", { type: "string", label: "Word for score {n} (optional)" }]]),
    labels: { showInBuilder: false, type: "string", category: DISPLAY, label: "Words for each score (comma list, optional)", default: "" },
    showBars: { type: "boolean", category: DISPLAY, label: "Summary: bar per score", default: true },

    allowEdit: { type: "boolean", category: BEHAVIOUR, label: "Let users rate", default: true },
    allowClear: { type: "boolean", category: BEHAVIOUR, label: "Click the same score again to clear", default: true },
    saveOnRate: { type: "boolean", category: BEHAVIOUR, label: "Save when rated", default: true },
    roParam: { type: "string", category: BEHAVIOUR, label: "URL flag that forces read-only", default: "nxRO" },

    textAria: { type: "string", category: TEXT, label: "Screen reader ({value}, {max})", default: "Rating: {value} out of {max}" },
    textAverage: { type: "string", category: TEXT, label: "Average, screen reader ({avg}, {max}, {n})", default: "Average {avg} out of {max} from {n} ratings" },
    textCount: { type: "string", category: TEXT, label: "Ratings count ({n})", default: "{n} ratings" },
    textSaved: { type: "string", category: TEXT, label: "Saved", default: "Saved." },
    textNoRatings: { type: "string", category: TEXT, label: "No ratings", default: "No ratings yet." },
    textNoRecord: { type: "string", category: TEXT, label: "No record", default: "Nothing to rate." },
    textError: { type: "string", category: TEXT, label: "Error ({error})", default: "Couldn't save the rating: {error}" },
    textNoModel: { type: "string", category: TEXT, label: "Setup message", default: "Rating: choose a model and the rating field in the component's properties." }
  },
  nodes: {},
  properties: { context: true, renderConditions: true, styles: true, styleVariantConditions: true }
};

skuidModule.exports = schema;
