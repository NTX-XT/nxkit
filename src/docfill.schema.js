// NX Kit: fill from a document, attribute schema.
//
// Read an invoice, quote, form or report and offer to fill the record from it.
// The reading is in the browser; the extraction is a workflow (e.g. calling an
// agentflow) or action sequence the builder supplies, which writes JSON back.
// The document can come from the user's device, from pasted text, or from a
// Tables file field already on the record (Apps 17.14.2+).

const DATA = "Data", RUN = "Extraction", DISPLAY = "Display", BEHAVIOUR = "Behaviour", TEXT = "Text";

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
    model: { type: "model", category: DATA, label: "Record model (first row is filled)", required: true },
    keyField: { type: "field", category: DATA, label: "Record key field sent to the extraction (blank = row id)", default: "" },
    resultField: { type: "field", category: DATA, label: "Result field (long text; the extraction writes JSON here)", default: "" },
    ...slots("detail", 10, "Data", [["Key", { type: "string", label: "Detail {n}: its name in the extraction result" }], ["Field", { type: "field", label: "Detail {n}: field to fill" }], ["Label", { type: "string", label: "Detail {n}: label (blank = the field name)" }]]),
    fieldMap: { showInBuilder: false, type: "string", category: DATA, label: "Field map (jsonKey=field|Label, ...)", default: "" },
    fileField: { type: "field", category: DATA, label: "Offer documents already in this file field (optional)", default: "" },
    confidenceKey: { type: "string", category: DATA, label: "JSON key holding confidence (optional)", default: "confidence" },

    // ---- Extraction ----
    runWith: { type: "picklist", category: RUN, label: "Extraction runs as", default: "workflow", options: [{ value: "workflow", label: "Component workflow" }, { value: "sequence", label: "Page action sequence (inputs text, key)" }] },
    workflowId: { type: "string", category: RUN, label: "Component workflow id", default: "" },
    textVar: { type: "string", category: RUN, label: "Start variable for the text (without se_)", default: "text" },
    keyVar: { type: "string", category: RUN, label: "Start variable for the record key (without se_)", default: "recordkey" },
    dataSource: { type: "string", category: RUN, label: "Workflow data source name", default: "ntx__Automation" },
    sequenceName: { type: "string", category: RUN, label: "Action sequence name (sequence mode)", default: "" },
    pollSeconds: { type: "number", category: RUN, label: "Check for the result every (seconds)", default: "4" },
    waitSeconds: { type: "number", category: RUN, label: "Give up after (seconds)", default: "120" },
    maxChars: { type: "number", category: RUN, label: "Longest text sent (characters)", default: "20000" },

    // ---- Display ----
    title: { type: "string", category: DISPLAY, label: "Heading (optional)", default: "" },
    intro: { type: "string", category: DISPLAY, label: "Intro text (optional)", default: "" },
    showText: { type: "boolean", category: DISPLAY, label: "Let users see the text that was read", default: true },

    // ---- Behaviour ----
    allowUpload: { type: "boolean", category: BEHAVIOUR, label: "Let users choose a document from their device", default: true },
    attachUpload: { type: "boolean", category: BEHAVIOUR, label: "Attach a document from the device to the file field when values are used", default: false },
    allowPaste: { type: "boolean", category: BEHAVIOUR, label: "Allow pasting text", default: true },
    allowOcr: { type: "boolean", category: BEHAVIOUR, label: "Read photos and scans (OCR in the browser, slower)", default: false },
    ocrLang: { type: "string", category: BEHAVIOUR, label: "OCR language", default: "eng" },
    maxPages: { type: "number", category: BEHAVIOUR, label: "PDF pages read", default: "10" },
    saveOnUse: { type: "boolean", category: BEHAVIOUR, label: "Save when values are used", default: true },
    pdfUrl: { type: "string", category: BEHAVIOUR, label: "pdf.js script URL", default: "https://unpkg.com/pdfjs-dist@3.11.174/build/pdf.min.js" },
    pdfWorkerUrl: { type: "string", category: BEHAVIOUR, label: "pdf.js worker URL", default: "https://unpkg.com/pdfjs-dist@3.11.174/build/pdf.worker.min.js" },
    ocrUrl: { type: "string", category: BEHAVIOUR, label: "Tesseract.js script URL", default: "https://unpkg.com/tesseract.js@5.1.1/dist/tesseract.min.js" },
    ocrWorkerUrl: { type: "string", category: BEHAVIOUR, label: "Tesseract.js worker URL", default: "https://unpkg.com/tesseract.js@5.1.1/dist/worker.min.js" },
    ocrCoreUrl: { type: "string", category: BEHAVIOUR, label: "Tesseract.js engine folder URL", default: "https://unpkg.com/tesseract.js-core@5.1.1" },
    ocrLangUrl: { type: "string", category: BEHAVIOUR, label: "Tesseract.js language data URL", default: "https://tessdata.projectnaptha.com/4.0.0" },

    // ---- Text ----
    textChoose: { type: "string", category: TEXT, label: "Choose file button", default: "Choose a document" },
    textPaste: { type: "string", category: TEXT, label: "Paste button", default: "Paste text instead" },
    textOnRecord: { type: "string", category: TEXT, label: "Heading for the record's documents", default: "Documents on this record" },
    textRead: { type: "string", category: TEXT, label: "Read button (record document)", default: "Read" },
    textOpening: { type: "string", category: TEXT, label: "Opening a record document ({name})", default: "Opening {name}..." },
    textNoFiles: { type: "string", category: TEXT, label: "No documents on the record", default: "No documents on this record yet." },
    textAttached: { type: "string", category: TEXT, label: "Attached ({name})", default: "{name} attached to the record." },
    textNoFileSupport: { type: "string", category: TEXT, label: "File field not available", default: "The file field needs Nintex Apps 17.14.2 or later and a Tables file column." },
    textPastePlaceholder: { type: "string", category: TEXT, label: "Paste box placeholder", default: "Paste the document text here" },
    textPasted: { type: "string", category: TEXT, label: "Pasted text name", default: "Pasted text" },
    textReading: { type: "string", category: TEXT, label: "Reading", default: "Reading the document..." },
    textOcr: { type: "string", category: TEXT, label: "OCR running", default: "Reading the image (this can take a minute)..." },
    textReady: { type: "string", category: TEXT, label: "Ready ({name}, {chars})", default: "{name}: {chars} characters read." },
    textExtract: { type: "string", category: TEXT, label: "Extract button", default: "Find the details" },
    textShowText: { type: "string", category: TEXT, label: "Show text", default: "Show the text that was read" },
    textSending: { type: "string", category: TEXT, label: "Sending", default: "Sending for extraction..." },
    textWaiting: { type: "string", category: TEXT, label: "Waiting ({seconds})", default: "Extracting the details... ({seconds}s)" },
    textFound: { type: "string", category: TEXT, label: "Found ({n})", default: "{n} details found. Check them before you use them." },
    textConfidence: { type: "string", category: TEXT, label: "Confidence ({pct})", default: "Confidence {pct}%" },
    textNow: { type: "string", category: TEXT, label: "Current value ({value})", default: "Now: {value}" },
    textEmptyNow: { type: "string", category: TEXT, label: "Currently empty", default: "Now: empty" },
    textUse: { type: "string", category: TEXT, label: "Use button", default: "Use" },
    textUseAll: { type: "string", category: TEXT, label: "Use all button", default: "Use all" },
    textInUse: { type: "string", category: TEXT, label: "In use", default: "In use" },
    textAnother: { type: "string", category: TEXT, label: "Another document", default: "Another document" },
    textSaved: { type: "string", category: TEXT, label: "Saved ({n})", default: "Fields filled and saved: {n}." },
    textUnsaved: { type: "string", category: TEXT, label: "Used, not saved", default: "Filled. Save the record to keep it." },
    textNothing: { type: "string", category: TEXT, label: "Nothing found", default: "No details matching this record's fields were found." },
    textScanned: { type: "string", category: TEXT, label: "PDF has no text", default: "That PDF has no text layer (it's a scan). Turn on reading photos and scans, or paste the text." },
    textNoOcr: { type: "string", category: TEXT, label: "Images not allowed", default: "Reading images isn't turned on. Choose a PDF or text file, or paste the text." },
    textTimeout: { type: "string", category: TEXT, label: "Timed out", default: "No result arrived in time. Try again, or check the extraction workflow." },
    textNoRecord: { type: "string", category: TEXT, label: "No record", default: "No record to fill." },
    textError: { type: "string", category: TEXT, label: "Error ({error})", default: "Something went wrong: {error}" },
    textNoModel: { type: "string", category: TEXT, label: "Setup message", default: "Fill from a document: choose a model, the result field, the field map and the extraction workflow or sequence in the component's properties." }
  },
  nodes: {},
  properties: { context: true, renderConditions: true, styles: true, styleVariantConditions: true }
};

skuidModule.exports = schema;
