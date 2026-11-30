// NX Kit: eSign status and signing launcher, attribute schema.
//
// Shows a record's signing status as a coloured chip and lets the signer open
// the signing page in a popup (signing services refuse to load in a frame).
// While the popup is open, the record is re-read every few seconds until the
// status changes. If there is no signing link yet, a "prepare" action (an
// action sequence or a component workflow) can fetch one first.
// The component only reads the status and link fields. It never handles keys
// or credentials for the signing service: those stay in the workflow.
// Reads the model's first row, so use a model filtered to one record.

const DATA = "Data", DISPLAY = "Display", BEHAVIOUR = "Behaviour", TEXT = "Text";
const PREP = [
  { value: "none", label: "None (the link is already on the record)" },
  { value: "sequence", label: "Run an action sequence (by name)" },
  { value: "workflow", label: "Start a component workflow (by id)" }
];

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
    model: { type: "model", category: DATA, label: "Record model (first row is used)", required: true },
    statusField: { type: "field", category: DATA, label: "Signing status field", default: "" },
    linkField: { type: "field", category: DATA, label: "Signing link field", default: "" },
    titleField: { type: "field", category: DATA, label: "Document name field (optional)", default: "" },
    signedValues: { type: "string", category: DATA, label: "Status values that mean signed", default: "Signed, Completed" },
    declinedValues: { type: "string", category: DATA, label: "Status values that mean declined", default: "Declined, Cancelled, Expired" },
    ...slots("ready", 4, "Data", [["Value", { type: "string", label: "Ready to sign: status value {n} (none = any other)" }]]),
    readyValues: { showInBuilder: false, type: "string", category: DATA, label: "Status values that mean ready to sign (blank = any other)", default: "" },

    // ---- Behaviour ----
    prepareType: { type: "picklist", category: BEHAVIOUR, label: "Getting the signing link", default: "none", options: PREP },
    prepareTarget: { type: "string", category: BEHAVIOUR, label: "Action sequence name or workflow id ({field} merges)", default: "" },
    ...slots("var", 4, "Data", [["Name", { type: "string", label: "Start variable {n}: name" }], ["Value", { type: "string", label: "Start variable {n}: value ({field} merges)" }]]),
    prepareVars: { showInBuilder: false, type: "string", category: BEHAVIOUR, label: "Workflow start variables: name={field}, other=text", default: "" },
    pollSeconds: { type: "number", category: BEHAVIOUR, label: "Check the record every (seconds)", default: "5" },
    pollMinutes: { type: "number", category: BEHAVIOUR, label: "Stop checking after (minutes)", default: "10" },
    popupWidth: { type: "number", category: BEHAVIOUR, label: "Popup width (px)", default: "960" },
    popupHeight: { type: "number", category: BEHAVIOUR, label: "Popup height (px)", default: "760" },
    hideWhenSigned: { type: "boolean", category: BEHAVIOUR, label: "Hide the button once signed", default: true },

    // ---- Display ----
    title: { type: "string", category: DISPLAY, label: "Heading", default: "Signature" },
    ...slots("status", 6, "Display", [["Value", { type: "string", label: "Status {n}: value" }], ["Colour", { type: "picklist", label: "Status {n}: colour", options: NX_COLOURS }]]),
    statusColours: { showInBuilder: false, type: "string", category: DISPLAY, label: "Status colours (Status=success|warning|error|primary|neutral)", default: "Not started=neutral, Awaiting signature=warning, Sent=warning, Signed=success, Completed=success, Declined=error, Expired=error" },
    layout: { type: "picklist", category: DISPLAY, label: "Layout", default: "card", options: [{ value: "card", label: "Card" }, { value: "inline", label: "Inline (one line)" }] },

    // ---- Text ----
    textNotStarted: { type: "string", category: TEXT, label: "Status shown when blank", default: "Not started" },
    textSign: { type: "string", category: TEXT, label: "Sign button", default: "Sign now" },
    textPrepare: { type: "string", category: TEXT, label: "Prepare button", default: "Prepare for signing" },
    textPreparing: { type: "string", category: TEXT, label: "Preparing message", default: "Preparing the signing link..." },
    textReady: { type: "string", category: TEXT, label: "Link ready message", default: "The signing link is ready." },
    textWaiting: { type: "string", category: TEXT, label: "Waiting for signature message", default: "Waiting for the signature. This updates by itself." },
    textSigned: { type: "string", category: TEXT, label: "Signed message", default: "Signed. Thank you." },
    textDeclined: { type: "string", category: TEXT, label: "Declined message", default: "The signature was declined." },
    textBlocked: { type: "string", category: TEXT, label: "Popup blocked message", default: "Your browser blocked the popup. Open the signing page here:" },
    textOpenLink: { type: "string", category: TEXT, label: "Fallback link text", default: "Open the signing page" },
    textTimeout: { type: "string", category: TEXT, label: "Stopped checking message", default: "Stopped checking. Refresh to see the latest status." },
    textRefresh: { type: "string", category: TEXT, label: "Refresh button", default: "Refresh" },
    textError: { type: "string", category: TEXT, label: "Error message ({error})", default: "Something went wrong: {error}" },
    textNoModel: { type: "string", category: TEXT, label: "Setup message: no model", default: "eSign: choose a record model and the status field in the component's properties." },
    textEmpty: { type: "string", category: TEXT, label: "No record message", default: "No record to sign." }
  },
  nodes: {},
  properties: { context: true, renderConditions: true, styles: true, styleVariantConditions: true }
};

skuidModule.exports = schema;
