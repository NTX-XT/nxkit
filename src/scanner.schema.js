// NX Kit: barcode and QR scanner, attribute schema.
//
// Scan an asset tag, delivery docket or QR code with the camera, from a photo,
// or by typing it. Then filter a model to the match, write the value to a
// field, run an action sequence, or open a link.

const DATA = "Data", DISPLAY = "Display", BEHAVIOUR = "Behaviour", TEXT = "Text";

let schema = {
  attributes: {
    // ---- Data ----
    mode: { type: "picklist", category: DATA, label: "When a code is scanned", default: "filter", options: [
      { value: "filter", label: "Find the matching record (filter the model)" },
      { value: "set", label: "Write it to a field on the first row" },
      { value: "sequence", label: "Run an action sequence (input: value)" },
      { value: "link", label: "Open a link ({value})" }] },
    model: { type: "model", category: DATA, label: "Model (filter or write modes)" },
    field: { type: "field", category: DATA, label: "Field to match or write", default: "" },
    conditionName: { type: "string", category: DATA, label: "Use this model condition (optional)", default: "" },
    titleField: { type: "field", category: DATA, label: "Title field for the match message (optional)", default: "" },
    sequenceName: { type: "string", category: DATA, label: "Action sequence name (sequence mode)", default: "" },
    linkUrl: { type: "string", category: DATA, label: "Link URL with {value} (link mode)", default: "" },
    stripPrefix: { type: "string", category: DATA, label: "Remove this prefix from codes (optional)", default: "" },

    // ---- Display ----
    title: { type: "string", category: DISPLAY, label: "Heading (optional)", default: "" },
    showLast: { type: "boolean", category: DISPLAY, label: "Show the last code scanned", default: true },

    // ---- Behaviour ----
    allowCamera: { type: "boolean", category: BEHAVIOUR, label: "Scan with the camera", default: true },
    allowPhoto: { type: "boolean", category: BEHAVIOUR, label: "Scan from a photo", default: true },
    allowManual: { type: "boolean", category: BEHAVIOUR, label: "Type a code", default: true },
    continuous: { type: "boolean", category: BEHAVIOUR, label: "Keep scanning after a code (stocktake mode)", default: false },
    allowReset: { type: "boolean", category: BEHAVIOUR, label: "Show 'Show all' after a filter scan", default: true },
    saveOnScan: { type: "boolean", category: BEHAVIOUR, label: "Save after writing the value (write mode)", default: true },
    beep: { type: "boolean", category: BEHAVIOUR, label: "Beep and vibrate on a scan", default: true },
    preferNative: { type: "boolean", category: BEHAVIOUR, label: "Use the browser's built-in scanner when there is one", default: true },
    libraryUrl: { type: "string", category: BEHAVIOUR, label: "Scanning library URL (fallback)", default: "https://unpkg.com/@zxing/library@0.21.3/umd/index.min.js" },

    // ---- Text ----
    textScan: { type: "string", category: TEXT, label: "Scan button", default: "Scan with camera" },
    textStop: { type: "string", category: TEXT, label: "Stop button", default: "Stop camera" },
    textPhoto: { type: "string", category: TEXT, label: "Photo button", default: "Scan a photo" },
    textAim: { type: "string", category: TEXT, label: "Camera hint", default: "Point the camera at the code" },
    textManualPlaceholder: { type: "string", category: TEXT, label: "Type-a-code placeholder", default: "Or type the code" },
    textGo: { type: "string", category: TEXT, label: "Go button", default: "Find" },
    textWorking: { type: "string", category: TEXT, label: "Working", default: "Looking it up..." },
    textLast: { type: "string", category: TEXT, label: "Last code ({value})", default: "Last code: {value}" },
    textFoundOne: { type: "string", category: TEXT, label: "One match ({title}, {value})", default: "Found {title}." },
    textFoundMany: { type: "string", category: TEXT, label: "Several matches ({n}, {value})", default: "{n} records match {value}." },
    textNoMatch: { type: "string", category: TEXT, label: "No match ({value})", default: "Nothing matches {value}." },
    textSet: { type: "string", category: TEXT, label: "Written ({value})", default: "Saved {value}." },
    textDone: { type: "string", category: TEXT, label: "Sequence ran ({value})", default: "Done: {value}" },
    textOpening: { type: "string", category: TEXT, label: "Opening link ({value})", default: "Opening {value}..." },
    textReset: { type: "string", category: TEXT, label: "Show all", default: "Show all" },
    textNoCode: { type: "string", category: TEXT, label: "No code in photo", default: "No barcode or QR code found in that photo." },
    textNoRecord: { type: "string", category: TEXT, label: "No record (write mode)", default: "No record to write to." },
    textNoCamera: { type: "string", category: TEXT, label: "No camera", default: "No camera found on this device." },
    textDenied: { type: "string", category: TEXT, label: "Camera blocked", default: "Camera access is blocked. Allow it in the browser and try again." },
    textCameraError: { type: "string", category: TEXT, label: "Camera error ({error})", default: "Couldn't start the camera: {error}" },
    textError: { type: "string", category: TEXT, label: "Error ({error})", default: "Something went wrong: {error}" },
    textNoModel: { type: "string", category: TEXT, label: "Setup message", default: "Scanner: choose what happens with a code (and the model and field it uses) in the component's properties." }
  },
  nodes: {},
  properties: { context: true, renderConditions: true, styles: true, styleVariantConditions: true }
};

skuidModule.exports = schema;
