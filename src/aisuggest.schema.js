// NX Kit: AI suggestion card, attribute schema.
//
// Human-in-the-loop display for an AI result stored on a record (for example an
// agentflow's output written back to a table): the suggestion, a confidence
// meter, the reasoning, an alternative and similar records. "Use this" writes
// the value into a field on the record; the user still saves (or turn on save).
// Reads the model's first row, so use a model filtered to one record.
// Placeholders: {pct} = confidence as a percent, {value} = a suggested value.

const DATA = "Data", DISPLAY = "Display", BEHAVIOUR = "Behaviour", TEXT = "Text";

let schema = {
  attributes: {
    // ---- Data ----
    model: { type: "model", category: DATA, label: "Record model (first row is used)", required: true },
    suggestionField: { type: "field", category: DATA, label: "Suggestion field", default: "" },
    alternativeField: { type: "field", category: DATA, label: "Alternative field (optional)", default: "" },
    confidenceField: { type: "field", category: DATA, label: "Confidence field (0 to 1, or 0 to 100)", default: "" },
    rationaleField: { type: "field", category: DATA, label: "Reasoning field (optional)", default: "" },
    similarField: { type: "field", category: DATA, label: "Similar records field, comma separated (optional)", default: "" },
    targetField: { type: "field", category: DATA, label: "Field that \"Use this\" writes to", default: "" },
    similarLink: { type: "string", category: DATA, label: "Link for a similar record ({value} = its id, blank = no link)", default: "" },

    // ---- Display ----
    title: { type: "string", category: DISPLAY, label: "Heading", default: "Suggestion" },
    highThreshold: { type: "number", category: DISPLAY, label: "High confidence from (0 to 1)", default: "0.75" },
    lowThreshold: { type: "number", category: DISPLAY, label: "Low confidence below (0 to 1)", default: "0.4" },
    showRationale: { type: "boolean", category: DISPLAY, label: "Show the reasoning", default: true },
    showAlternative: { type: "boolean", category: DISPLAY, label: "Show the alternative", default: true },
    showSimilar: { type: "boolean", category: DISPLAY, label: "Show similar records", default: true },
    hideWhenEmpty: { type: "boolean", category: DISPLAY, label: "Hide when there is no suggestion", default: false },

    // ---- Behaviour ----
    saveOnUse: { type: "boolean", category: BEHAVIOUR, label: "Save the record when a suggestion is used", default: false },
    allowUse: { type: "boolean", category: BEHAVIOUR, label: "Show the \"Use\" buttons", default: true },

    // ---- Text ----
    textConfidence: { type: "string", category: TEXT, label: "Confidence ({pct})", default: "{pct}% confident" },
    textHigh: { type: "string", category: TEXT, label: "High confidence note", default: "High confidence" },
    textMedium: { type: "string", category: TEXT, label: "Medium confidence note", default: "Worth a quick check" },
    textLow: { type: "string", category: TEXT, label: "Low confidence note", default: "Low confidence: check before using" },
    textRationale: { type: "string", category: TEXT, label: "Reasoning heading", default: "Why" },
    textAlternative: { type: "string", category: TEXT, label: "Alternative heading", default: "Alternative" },
    textSimilar: { type: "string", category: TEXT, label: "Similar records heading", default: "Similar records" },
    textUse: { type: "string", category: TEXT, label: "Use button", default: "Use this" },
    textUseAlt: { type: "string", category: TEXT, label: "Use alternative button ({value})", default: "Use {value} instead" },
    textInUse: { type: "string", category: TEXT, label: "Already in use ({value})", default: "In use: {value}" },
    textApplied: { type: "string", category: TEXT, label: "Applied, not saved", default: "Applied. Save the record to keep it." },
    textSaved: { type: "string", category: TEXT, label: "Applied and saved", default: "Applied and saved." },
    textError: { type: "string", category: TEXT, label: "Couldn't apply", default: "Couldn't apply the suggestion." },
    textEmpty: { type: "string", category: TEXT, label: "No suggestion", default: "No suggestion yet." },
    textNoModel: { type: "string", category: TEXT, label: "Setup message: no model", default: "AI suggestion: choose a record model in the component's properties." },
    textNoField: { type: "string", category: TEXT, label: "Setup message: no suggestion field", default: "AI suggestion: set the suggestion field." }
  },
  nodes: {},
  properties: { context: true, renderConditions: true, styles: true, styleVariantConditions: true }
};

skuidModule.exports = schema;
