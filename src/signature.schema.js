// NX Kit: signature pad, attribute schema.
//
// On-screen signature for sign-offs (inspections, deliveries, approvals in the
// field). Not a legal eSignature: use the eSign launcher for that. The signature
// is stored as an SVG path in a long-text field, or as a PNG in a Tables file
// field (Apps 17.14.2+), or both, with name, email and time fields.

const DATA = "Data", DISPLAY = "Display", BEHAVIOUR = "Behaviour", TEXT = "Text";

let schema = {
  attributes: {
    // ---- Data ----
    model: { type: "model", category: DATA, label: "Record model (first row is signed)", required: true },
    signatureField: { type: "field", category: DATA, label: "Signature field (long text; optional with a file field)", default: "" },
    fileField: { type: "field", category: DATA, label: "Save the signature as a PNG in this file field (optional)", default: "" },
    fileName: { type: "string", category: DATA, label: "Signature file name ({date}, {name})", default: "signature-{date}.png" },
    nameField: { type: "field", category: DATA, label: "Signed-by name field (optional)", default: "" },
    emailField: { type: "field", category: DATA, label: "Signed-by email field (optional)", default: "" },
    dateField: { type: "field", category: DATA, label: "Signed-at date-time field (optional)", default: "" },

    // ---- Display ----
    title: { type: "string", category: DISPLAY, label: "Heading (optional)", default: "" },
    statement: { type: "string", category: DISPLAY, label: "Statement above the pad ({name}, optional)", default: "" },
    padHeight: { type: "number", category: DISPLAY, label: "Pad height (px)", default: "180" },
    penWidth: { type: "number", category: DISPLAY, label: "Pen width (px)", default: "2.5" },

    // ---- Behaviour ----
    askName: { type: "boolean", category: BEHAVIOUR, label: "Ask for the signer's name (filled with the user's name)", default: true },
    requireAgree: { type: "boolean", category: BEHAVIOUR, label: "Require an 'I agree' tick", default: false },
    saveOnSign: { type: "boolean", category: BEHAVIOUR, label: "Save the record when signed", default: true },
    allowResign: { type: "boolean", category: BEHAVIOUR, label: "Allow signing again", default: false },
    fileReplace: { type: "boolean", category: BEHAVIOUR, label: "Signing again replaces the earlier signature file", default: true },
    maxChars: { type: "number", category: BEHAVIOUR, label: "Longest stored value (characters)", default: "4800" },
    probeField: { type: "field", category: BEHAVIOUR, label: "Read-only unless the user can edit this field (default: the signature or file field)", default: "" },
    roParam: { type: "string", category: BEHAVIOUR, label: "URL flag that forces read-only", default: "nxRO" },

    // ---- Text ----
    textSign: { type: "string", category: TEXT, label: "Sign button", default: "Sign" },
    textClear: { type: "string", category: TEXT, label: "Clear button", default: "Clear" },
    textCancel: { type: "string", category: TEXT, label: "Cancel (when signing again)", default: "Cancel" },
    textSignAgain: { type: "string", category: TEXT, label: "Sign again button", default: "Sign again" },
    textSignHere: { type: "string", category: TEXT, label: "Under the pad", default: "Sign above the line" },
    textNameLabel: { type: "string", category: TEXT, label: "Name label", default: "Full name" },
    textAgree: { type: "string", category: TEXT, label: "Agree tick", default: "I confirm this is my signature." },
    textSaving: { type: "string", category: TEXT, label: "Saving", default: "Saving..." },
    textDone: { type: "string", category: TEXT, label: "Signed message", default: "Signed and saved." },
    textUnsaved: { type: "string", category: TEXT, label: "Signed, not saved", default: "Signed. Save the record to keep it." },
    textSigned: { type: "string", category: TEXT, label: "Signed (no name or date)", default: "Signed" },
    textSignedBy: { type: "string", category: TEXT, label: "Signed by ({name}, {date})", default: "Signed by {name} on {date}" },
    textSignedAria: { type: "string", category: TEXT, label: "Screen reader: signature ({name})", default: "Signature of {name}" },
    textPadAria: { type: "string", category: TEXT, label: "Screen reader: pad", default: "Signature pad. Draw your signature." },
    textNotSigned: { type: "string", category: TEXT, label: "Not signed (read-only)", default: "Not signed yet." },
    textNoRecord: { type: "string", category: TEXT, label: "No record", default: "No record to sign." },
    textTooLong: { type: "string", category: TEXT, label: "Too detailed to store", default: "That signature is too detailed to store. Clear it and sign a little simpler." },
    textError: { type: "string", category: TEXT, label: "Error ({error})", default: "Couldn't save the signature: {error}" },
    textLoading: { type: "string", category: TEXT, label: "Loading the signature file", default: "Loading the signature..." },
    textNoFileSupport: { type: "string", category: TEXT, label: "File field not available", default: "Signature pad: the file field needs Nintex Apps 17.14.2 or later and a Tables file column." },
    textNoModel: { type: "string", category: TEXT, label: "Setup message", default: "Signature pad: choose a model and a signature field (long text) or a file field in the component's properties." }
  },
  nodes: {},
  properties: { context: true, renderConditions: true, styles: true, styleVariantConditions: true }
};

skuidModule.exports = schema;
