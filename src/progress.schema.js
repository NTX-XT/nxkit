// NX Kit: progress ring and gauge, attribute schema.
//
// One number against a target as a ring, a half-circle gauge or a bar:
// completion of a checklist, budget used, actions closed, units against plan.

const DATA = "Data", DISPLAY = "Display", TEXT = "Text";

let schema = {
  attributes: {
    model: { type: "model", category: DATA, label: "Model", required: true },
    source: { type: "picklist", category: DATA, label: "Number comes from", default: "field", options: [{ value: "field", label: "A field on the first row" }, { value: "share", label: "Share of rows that are done" }, { value: "count", label: "Number of rows" }] },
    valueField: { type: "field", category: DATA, label: "Value field (field mode)", default: "" },
    targetField: { type: "field", category: DATA, label: "Target field (field mode, optional)", default: "" },
    target: { type: "number", category: DATA, label: "Target (field and count modes)", default: "100" },
    statusField: { type: "field", category: DATA, label: "Status field (share mode)", default: "" },
    doneValues: { type: "string", category: DATA, label: "Values that count as done (share mode)", default: "Done, Closed, Complete, Approved" },

    layout: { type: "picklist", category: DISPLAY, label: "Layout", default: "ring", options: [{ value: "ring", label: "Ring" }, { value: "gauge", label: "Half-circle gauge" }, { value: "bar", label: "Bar" }] },
    title: { type: "string", category: DISPLAY, label: "Label (optional)", default: "" },
    display: { type: "picklist", category: DISPLAY, label: "Middle shows", default: "percent", options: [{ value: "percent", label: "Percent" }, { value: "value", label: "Value" }, { value: "fraction", label: "Value / target" }] },
    unit: { type: "string", category: DISPLAY, label: "Unit after the value (optional)", default: "" },
    decimals: { type: "number", category: DISPLAY, label: "Decimals", default: "0" },
    size: { type: "number", category: DISPLAY, label: "Size (px, ring and gauge)", default: "140" },
    thickness: { type: "number", category: DISPLAY, label: "Thickness", default: "12" },
    colour: { type: "picklist", category: DISPLAY, label: "Colour", default: "auto", options: [{ value: "auto", label: "By thresholds" }, { value: "primary", label: "Primary" }, { value: "success", label: "Success" }, { value: "warning", label: "Warning" }, { value: "error", label: "Error" }, { value: "neutral", label: "Neutral" }] },
    warnBelow: { type: "number", category: DISPLAY, label: "Thresholds: red below (%)", default: "50" },
    goodAt: { type: "number", category: DISPLAY, label: "Thresholds: green from (%)", default: "80" },
    lowerIsBetter: { type: "boolean", category: DISPLAY, label: "Lower is better (e.g. budget used)", default: false },
    showCaption: { type: "boolean", category: DISPLAY, label: "Caption under it", default: true },

    textCaption: { type: "string", category: TEXT, label: "Caption ({value}, {target}, {unit}, {pct})", default: "{value}{unit} of {target}{unit}" },
    textShare: { type: "string", category: TEXT, label: "Caption, share mode ({value}, {target}, {pct})", default: "{value} of {target} done" },
    textNoModel: { type: "string", category: TEXT, label: "Setup message", default: "Progress: choose a model and where the number comes from in the component's properties." }
  },
  nodes: {},
  properties: { context: true, renderConditions: true, styles: true, styleVariantConditions: true }
};

skuidModule.exports = schema;
