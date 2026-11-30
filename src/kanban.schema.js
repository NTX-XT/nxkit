// NX Kit: kanban board, attribute schema.
//
// Records as cards in columns by a status field. Drag a card to another column
// (or use its Move menu) to change the status; the record saves straight away
// unless you turn that off. Moves can be limited to allowed paths, columns can
// have work-in-progress limits, and a permission probe or ?nxRO=1 makes the
// board read-only. Cards can link to a record page.

const DATA = "Data", CARD = "Card", BEHAVIOUR = "Behaviour", DISPLAY = "Display", TEXT = "Text";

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
    model: { type: "model", category: DATA, label: "Records model", required: true },
    columnField: { type: "field", category: DATA, label: "Column field (status)", default: "" },
    ...slots("col", 8, "Columns", [["Value", { type: "string", label: "Column {n}: status value" }], ["Label", { type: "string", label: "Column {n}: label (blank = the value)" }], ["Colour", { type: "picklist", label: "Column {n}: colour", options: NX_COLOURS }], ["Limit", { type: "number", label: "Column {n}: most cards allowed (blank = no limit)" }], ["Moves", { type: "multipicklist", label: "Column {n}: cards can move to (none ticked = anywhere)", options: NX_COLUMNS.map(o => ({ value: "c" + o.value, label: o.label })) }]]),
    columns: { showInBuilder: false, type: "string", category: DATA, label: "Columns in order (blank = values found)", default: "" },
    columnLabels: { showInBuilder: false, type: "string", category: DATA, label: "Column labels if different (Value=Label, ...)", default: "" },
    columnColours: { showInBuilder: false, type: "string", category: DATA, label: "Column colours (Value=primary|success|warning|error|neutral)", default: "" },
    sortField: { type: "field", category: DATA, label: "Sort cards by field (optional)", default: "" },
    sortDesc: { type: "boolean", category: DATA, label: "Sort descending", default: false },

    // ---- Card ----
    titleField: { type: "field", category: CARD, label: "Card title field", default: "" },
    subtitleField: { type: "field", category: CARD, label: "Card subtitle field (optional)", default: "" },
    ...slots("meta", 3, "Card", [["Field", { type: "field", label: "Small detail field {n}" }]]),
    metaFields: { showInBuilder: false, type: "string", category: CARD, label: "Small detail fields (comma separated, optional)", default: "" },
    badgeField: { type: "field", category: CARD, label: "Badge field (optional)", default: "" },
    ...slots("badge", 6, "Card", [["Value", { type: "string", label: "Badge {n}: value" }], ["Colour", { type: "picklist", label: "Badge {n}: colour", options: NX_COLOURS }]]),
    badgeColours: { showInBuilder: false, type: "string", category: CARD, label: "Badge colours (Value=primary|success|warning|error|neutral)", default: "" },
    dueField: { type: "field", category: CARD, label: "Due date field (optional, overdue cards get a red edge)", default: "" },
    linkUrl: { type: "template", category: CARD, label: "Card link ({field} merges, blank = no link)", default: "" },

    // ---- Behaviour ----
    allowMove: { type: "boolean", category: BEHAVIOUR, label: "Allow moving cards", default: true },
    saveOnMove: { type: "boolean", category: BEHAVIOUR, label: "Save as soon as a card moves", default: true },
    allowedMoves: { showInBuilder: false, type: "string", category: BEHAVIOUR, label: "Allowed moves (From>To|To; ... blank = any)", default: "" },
    wipLimits: { showInBuilder: false, type: "string", category: BEHAVIOUR, label: "Work-in-progress limits (Value=10, ...)", default: "" },
    probeField: { type: "field", category: BEHAVIOUR, label: "Permission probe field (blank = column field)", default: "" },
    roParam: { type: "string", category: BEHAVIOUR, label: "URL flag that forces read-only", default: "nxRO" },

    // ---- Display ----
    title: { type: "string", category: DISPLAY, label: "Heading (optional)", default: "" },
    maxCards: { type: "number", category: DISPLAY, label: "Cards shown per column before Show more", default: "8" },
    columnWidth: { type: "string", category: DISPLAY, label: "Column width", default: "260px" },
    height: { type: "string", category: DISPLAY, label: "Board height (blank = grow)", default: "" },
    hideEmpty: { type: "boolean", category: DISPLAY, label: "Hide empty columns", default: false },
    showCounts: { type: "boolean", category: DISPLAY, label: "Show counts", default: true },

    // ---- Text ----
    textMove: { type: "string", category: TEXT, label: "Move menu prompt", default: "Move to..." },
    textMoved: { type: "string", category: TEXT, label: "Moved ({title}, {to})", default: "{title} moved to {to}." },
    textNotAllowed: { type: "string", category: TEXT, label: "Move not allowed ({from}, {to})", default: "Can't move from {from} to {to}." },
    textOverLimit: { type: "string", category: TEXT, label: "Over the limit ({to}, {limit})", default: "{to} is at its limit of {limit}." },
    textUnsaved: { type: "string", category: TEXT, label: "Moved, not saved", default: "Moved. Save to keep the change." },
    textError: { type: "string", category: TEXT, label: "Save failed ({error})", default: "Couldn't save: {error}" },
    textReadOnly: { type: "string", category: TEXT, label: "Read-only note", default: "Read-only: you can't move cards here." },
    textMore: { type: "string", category: TEXT, label: "Show more ({n})", default: "Show {n} more" },
    textLess: { type: "string", category: TEXT, label: "Show less", default: "Show less" },
    textEmptyColumn: { type: "string", category: TEXT, label: "Empty column", default: "Nothing here" },
    textNoModel: { type: "string", category: TEXT, label: "Setup message", default: "Kanban: choose a model, the column field and the card title field in the component's properties." }
  },
  nodes: {},
  properties: { context: true, renderConditions: true, styles: true, styleVariantConditions: true }
};

skuidModule.exports = schema;
