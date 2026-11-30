// NX Kit: people, attribute schema.
//
// Avatars for the people on a record (owner, requester, approvers) or for every
// row of a people model. Stack, list or chips. Initials or a photo.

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
    model: { type: "model", category: DATA, label: "Model", required: true },
    source: { type: "picklist", category: DATA, label: "People come from", default: "fields", options: [{ value: "fields", label: "Fields on the first row" }, { value: "rows", label: "One person per row" }] },
    ...slots("person", 6, "Data", [["NameField", { type: "field", label: "Person {n}: name field" }], ["EmailField", { type: "field", label: "Person {n}: email field (optional)" }], ["Role", { type: "string", label: "Person {n}: role shown (optional)" }]]),
    fields: { showInBuilder: false, type: "string", category: DATA, label: "Fields (Role=nameField|emailField, ...)", default: "" },
    nameField: { type: "field", category: DATA, label: "Name field (one per row)", default: "" },
    emailField: { type: "field", category: DATA, label: "Email field (one per row, optional)", default: "" },
    roleField: { type: "field", category: DATA, label: "Role field (one per row, optional)", default: "" },
    photoField: { type: "field", category: DATA, label: "Photo URL field (one per row, optional)", default: "" },
    dedupe: { type: "boolean", category: DATA, label: "Show each person once (merge their roles)", default: true },

    // ---- Display ----
    layout: { type: "picklist", category: DISPLAY, label: "Layout", default: "stack", options: [{ value: "stack", label: "Overlapping stack" }, { value: "list", label: "List with roles" }, { value: "chips", label: "Chips" }] },
    size: { type: "picklist", category: DISPLAY, label: "Size", default: "medium", options: [{ value: "small", label: "Small" }, { value: "medium", label: "Medium" }, { value: "large", label: "Large" }] },
    title: { type: "string", category: DISPLAY, label: "Heading (optional)", default: "" },
    maxShown: { type: "number", category: DISPLAY, label: "Stack: avatars before +n", default: "5" },
    showNames: { type: "boolean", category: DISPLAY, label: "Stack: names under the avatars", default: false },
    showEmail: { type: "boolean", category: DISPLAY, label: "List: show email", default: false },
    mailLinks: { type: "boolean", category: DISPLAY, label: "Names link to email", default: true },

    // ---- Text ----
    textMore: { type: "string", category: TEXT, label: "More people ({n})", default: "+{n}" },
    textEmpty: { type: "string", category: TEXT, label: "No people", default: "No one assigned." },
    textNoModel: { type: "string", category: TEXT, label: "Setup message", default: "People: choose a model and the fields that hold names in the component's properties." }
  },
  nodes: {},
  properties: { context: true, renderConditions: true, styles: true, styleVariantConditions: true }
};

skuidModule.exports = schema;
