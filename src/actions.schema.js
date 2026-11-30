// NX Kit: action bar, attribute schema.
//
// A row of buttons that run an action sequence, start a component workflow,
// open a link, or save or cancel a model. Each button can need edit or create
// permission on a probe field: Apps sets field metadata from the user's
// permission set, so a user who can't edit the field doesn't get the button
// (hidden or disabled). A permission set alone doesn't stop someone starting a
// workflow from a custom button; this does, in the UI. It is not a security
// boundary: the data is still protected by the permission set.
// Add ?nxRO=1 to the page URL to see the read-only view as any user.
// Up to 6 buttons, one section each. A button with no label isn't shown.

const DATA = "Data", DISPLAY = "Display", TEXT = "Text";
const TYPES = [
  { value: "sequence", label: "Run an action sequence (by name)" },
  { value: "workflow", label: "Start a component workflow (by id)" },
  { value: "link", label: "Open a link" },
  { value: "linknew", label: "Open a link in a new tab" },
  { value: "save", label: "Save the record model" },
  { value: "cancel", label: "Cancel changes on the record model" }
];
const STYLES = [{ value: "primary", label: "Primary" }, { value: "secondary", label: "Secondary" }, { value: "danger", label: "Danger" }, { value: "link", label: "Text link" }];
const NEEDS = [{ value: "edit", label: "Edit" }, { value: "create", label: "Create" }, { value: "editcreate", label: "Edit and create" }, { value: "none", label: "None (always available)" }];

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
    model: { type: "model", category: DATA, label: "Record model (first row gives {field} values)" },
    probeModel: { type: "model", category: DATA, label: "Permission probe model (blank = record model)" },
    probeField: { type: "string", category: DATA, label: "Permission probe field: a normal data field, not a system field like _id (blank = no check)", default: "" },
    roParam: { type: "string", category: DATA, label: "URL flag that forces read-only (for tests)", default: "nxRO" },

    // ---- Display ----
    align: { type: "picklist", category: DISPLAY, label: "Alignment", default: "start", options: [{ value: "start", label: "Left" }, { value: "end", label: "Right" }, { value: "center", label: "Centre" }, { value: "stretch", label: "Fill the width" }] },
    size: { type: "picklist", category: DISPLAY, label: "Size", default: "medium", options: [{ value: "small", label: "Small" }, { value: "medium", label: "Medium" }, { value: "large", label: "Large" }] },
    noPermission: { type: "picklist", category: DISPLAY, label: "Buttons the user can't use", default: "hide", options: [{ value: "hide", label: "Hide them" }, { value: "disable", label: "Show them disabled" }] },
    showReadOnly: { type: "boolean", category: DISPLAY, label: "Show a note when the user is read-only", default: true },
    framed: { type: "boolean", category: DISPLAY, label: "Show as a bar with a background", default: false },
    title: { type: "string", category: DISPLAY, label: "Label before the buttons (optional)", default: "" },

    a1Label: { type: "string", category: "Action 1", label: "Button label (blank = not used)", default: "" },
    a1Type: { type: "picklist", category: "Action 1", label: "What it does", default: "sequence", options: TYPES },
    a1Target: { type: "string", category: "Action 1", label: "Action sequence name, workflow id or URL ({field} merges)", default: "" },
    ...slots("a1Var", 3, "Action 1", [["Name", { type: "string", label: "Start variable {n}: name" }], ["Value", { type: "string", label: "Start variable {n}: value ({field} merges)" }]]),
    a1Vars: { showInBuilder: false, type: "string", category: "Action 1", label: "Workflow start variables: name={field}, other=text", default: "" },
    a1Style: { type: "picklist", category: "Action 1", label: "Style", default: "primary", options: STYLES },
    a1Icon: { type: "string", category: "Action 1", label: "Icon (a character or emoji, optional)", default: "" },
    a1Needs: { type: "picklist", category: "Action 1", label: "Permission needed", default: "edit", options: NEEDS },
    a1WhenField: { type: "field", category: "Action 1", label: "Show only when: field (blank = always)", default: "" },
    a1WhenIs: { type: "picklist", category: "Action 1", label: "Show only when: the field", default: "is", options: [{ value: "is", label: "Is one of the values" }, { value: "isnot", label: "Is not one of the values" }] },
    ...slots("a1When", 3, "Action 1", [["Value", { type: "string", label: "Show only when: value {n}" }]]),
    a1ShowWhen: { showInBuilder: false, type: "string", category: "Action 1", label: "Show only when (field=value1,value2; blank = always)", default: "" },
    a1Confirm: { type: "string", category: "Action 1", label: "Ask to confirm first (blank = no)", default: "" },
    a1Done: { type: "string", category: "Action 1", label: "Message when done (blank = default)", default: "" },
    a2Label: { type: "string", category: "Action 2", label: "Button label (blank = not used)", default: "" },
    a2Type: { type: "picklist", category: "Action 2", label: "What it does", default: "sequence", options: TYPES },
    a2Target: { type: "string", category: "Action 2", label: "Action sequence name, workflow id or URL ({field} merges)", default: "" },
    ...slots("a2Var", 3, "Action 2", [["Name", { type: "string", label: "Start variable {n}: name" }], ["Value", { type: "string", label: "Start variable {n}: value ({field} merges)" }]]),
    a2Vars: { showInBuilder: false, type: "string", category: "Action 2", label: "Workflow start variables: name={field}, other=text", default: "" },
    a2Style: { type: "picklist", category: "Action 2", label: "Style", default: "secondary", options: STYLES },
    a2Icon: { type: "string", category: "Action 2", label: "Icon (a character or emoji, optional)", default: "" },
    a2Needs: { type: "picklist", category: "Action 2", label: "Permission needed", default: "edit", options: NEEDS },
    a2WhenField: { type: "field", category: "Action 2", label: "Show only when: field (blank = always)", default: "" },
    a2WhenIs: { type: "picklist", category: "Action 2", label: "Show only when: the field", default: "is", options: [{ value: "is", label: "Is one of the values" }, { value: "isnot", label: "Is not one of the values" }] },
    ...slots("a2When", 3, "Action 2", [["Value", { type: "string", label: "Show only when: value {n}" }]]),
    a2ShowWhen: { showInBuilder: false, type: "string", category: "Action 2", label: "Show only when (field=value1,value2; blank = always)", default: "" },
    a2Confirm: { type: "string", category: "Action 2", label: "Ask to confirm first (blank = no)", default: "" },
    a2Done: { type: "string", category: "Action 2", label: "Message when done (blank = default)", default: "" },
    a3Label: { type: "string", category: "Action 3", label: "Button label (blank = not used)", default: "" },
    a3Type: { type: "picklist", category: "Action 3", label: "What it does", default: "sequence", options: TYPES },
    a3Target: { type: "string", category: "Action 3", label: "Action sequence name, workflow id or URL ({field} merges)", default: "" },
    ...slots("a3Var", 3, "Action 3", [["Name", { type: "string", label: "Start variable {n}: name" }], ["Value", { type: "string", label: "Start variable {n}: value ({field} merges)" }]]),
    a3Vars: { showInBuilder: false, type: "string", category: "Action 3", label: "Workflow start variables: name={field}, other=text", default: "" },
    a3Style: { type: "picklist", category: "Action 3", label: "Style", default: "secondary", options: STYLES },
    a3Icon: { type: "string", category: "Action 3", label: "Icon (a character or emoji, optional)", default: "" },
    a3Needs: { type: "picklist", category: "Action 3", label: "Permission needed", default: "edit", options: NEEDS },
    a3WhenField: { type: "field", category: "Action 3", label: "Show only when: field (blank = always)", default: "" },
    a3WhenIs: { type: "picklist", category: "Action 3", label: "Show only when: the field", default: "is", options: [{ value: "is", label: "Is one of the values" }, { value: "isnot", label: "Is not one of the values" }] },
    ...slots("a3When", 3, "Action 3", [["Value", { type: "string", label: "Show only when: value {n}" }]]),
    a3ShowWhen: { showInBuilder: false, type: "string", category: "Action 3", label: "Show only when (field=value1,value2; blank = always)", default: "" },
    a3Confirm: { type: "string", category: "Action 3", label: "Ask to confirm first (blank = no)", default: "" },
    a3Done: { type: "string", category: "Action 3", label: "Message when done (blank = default)", default: "" },
    a4Label: { type: "string", category: "Action 4", label: "Button label (blank = not used)", default: "" },
    a4Type: { type: "picklist", category: "Action 4", label: "What it does", default: "sequence", options: TYPES },
    a4Target: { type: "string", category: "Action 4", label: "Action sequence name, workflow id or URL ({field} merges)", default: "" },
    ...slots("a4Var", 3, "Action 4", [["Name", { type: "string", label: "Start variable {n}: name" }], ["Value", { type: "string", label: "Start variable {n}: value ({field} merges)" }]]),
    a4Vars: { showInBuilder: false, type: "string", category: "Action 4", label: "Workflow start variables: name={field}, other=text", default: "" },
    a4Style: { type: "picklist", category: "Action 4", label: "Style", default: "secondary", options: STYLES },
    a4Icon: { type: "string", category: "Action 4", label: "Icon (a character or emoji, optional)", default: "" },
    a4Needs: { type: "picklist", category: "Action 4", label: "Permission needed", default: "edit", options: NEEDS },
    a4WhenField: { type: "field", category: "Action 4", label: "Show only when: field (blank = always)", default: "" },
    a4WhenIs: { type: "picklist", category: "Action 4", label: "Show only when: the field", default: "is", options: [{ value: "is", label: "Is one of the values" }, { value: "isnot", label: "Is not one of the values" }] },
    ...slots("a4When", 3, "Action 4", [["Value", { type: "string", label: "Show only when: value {n}" }]]),
    a4ShowWhen: { showInBuilder: false, type: "string", category: "Action 4", label: "Show only when (field=value1,value2; blank = always)", default: "" },
    a4Confirm: { type: "string", category: "Action 4", label: "Ask to confirm first (blank = no)", default: "" },
    a4Done: { type: "string", category: "Action 4", label: "Message when done (blank = default)", default: "" },
    a5Label: { type: "string", category: "Action 5", label: "Button label (blank = not used)", default: "" },
    a5Type: { type: "picklist", category: "Action 5", label: "What it does", default: "sequence", options: TYPES },
    a5Target: { type: "string", category: "Action 5", label: "Action sequence name, workflow id or URL ({field} merges)", default: "" },
    ...slots("a5Var", 3, "Action 5", [["Name", { type: "string", label: "Start variable {n}: name" }], ["Value", { type: "string", label: "Start variable {n}: value ({field} merges)" }]]),
    a5Vars: { showInBuilder: false, type: "string", category: "Action 5", label: "Workflow start variables: name={field}, other=text", default: "" },
    a5Style: { type: "picklist", category: "Action 5", label: "Style", default: "secondary", options: STYLES },
    a5Icon: { type: "string", category: "Action 5", label: "Icon (a character or emoji, optional)", default: "" },
    a5Needs: { type: "picklist", category: "Action 5", label: "Permission needed", default: "edit", options: NEEDS },
    a5WhenField: { type: "field", category: "Action 5", label: "Show only when: field (blank = always)", default: "" },
    a5WhenIs: { type: "picklist", category: "Action 5", label: "Show only when: the field", default: "is", options: [{ value: "is", label: "Is one of the values" }, { value: "isnot", label: "Is not one of the values" }] },
    ...slots("a5When", 3, "Action 5", [["Value", { type: "string", label: "Show only when: value {n}" }]]),
    a5ShowWhen: { showInBuilder: false, type: "string", category: "Action 5", label: "Show only when (field=value1,value2; blank = always)", default: "" },
    a5Confirm: { type: "string", category: "Action 5", label: "Ask to confirm first (blank = no)", default: "" },
    a5Done: { type: "string", category: "Action 5", label: "Message when done (blank = default)", default: "" },
    a6Label: { type: "string", category: "Action 6", label: "Button label (blank = not used)", default: "" },
    a6Type: { type: "picklist", category: "Action 6", label: "What it does", default: "sequence", options: TYPES },
    a6Target: { type: "string", category: "Action 6", label: "Action sequence name, workflow id or URL ({field} merges)", default: "" },
    ...slots("a6Var", 3, "Action 6", [["Name", { type: "string", label: "Start variable {n}: name" }], ["Value", { type: "string", label: "Start variable {n}: value ({field} merges)" }]]),
    a6Vars: { showInBuilder: false, type: "string", category: "Action 6", label: "Workflow start variables: name={field}, other=text", default: "" },
    a6Style: { type: "picklist", category: "Action 6", label: "Style", default: "secondary", options: STYLES },
    a6Icon: { type: "string", category: "Action 6", label: "Icon (a character or emoji, optional)", default: "" },
    a6Needs: { type: "picklist", category: "Action 6", label: "Permission needed", default: "edit", options: NEEDS },
    a6WhenField: { type: "field", category: "Action 6", label: "Show only when: field (blank = always)", default: "" },
    a6WhenIs: { type: "picklist", category: "Action 6", label: "Show only when: the field", default: "is", options: [{ value: "is", label: "Is one of the values" }, { value: "isnot", label: "Is not one of the values" }] },
    ...slots("a6When", 3, "Action 6", [["Value", { type: "string", label: "Show only when: value {n}" }]]),
    a6ShowWhen: { showInBuilder: false, type: "string", category: "Action 6", label: "Show only when (field=value1,value2; blank = always)", default: "" },
    a6Confirm: { type: "string", category: "Action 6", label: "Ask to confirm first (blank = no)", default: "" },
    a6Done: { type: "string", category: "Action 6", label: "Message when done (blank = default)", default: "" },

    // ---- Text ----
    textReadOnly: { type: "string", category: TEXT, label: "Read-only note", default: "You have read-only access here." },
    textNoAccess: { type: "string", category: TEXT, label: "Disabled button tooltip", default: "You don't have permission for this." },
    textWorking: { type: "string", category: TEXT, label: "Working message ({label})", default: "{label}: working..." },
    textDone: { type: "string", category: TEXT, label: "Default done message ({label})", default: "{label}: done." },
    textError: { type: "string", category: TEXT, label: "Error message ({label}, {error})", default: "{label} didn't work: {error}" },
    textYes: { type: "string", category: TEXT, label: "Confirm: yes button", default: "Yes, go ahead" },
    textNo: { type: "string", category: TEXT, label: "Confirm: no button", default: "Cancel" },
    textNoActions: { type: "string", category: TEXT, label: "Setup message: no buttons", default: "Action bar: give at least one action a label in the component's properties." }
  },
  nodes: {},
  properties: { context: true, renderConditions: true, styles: true, styleVariantConditions: true }
};

skuidModule.exports = schema;
