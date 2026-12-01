// NX Kit: file gallery, attribute schema.
//
// Shows the files in a Tables file field (Nintex Apps 17.14.2+) as tiles or a
// list, with preview of images, PDFs and text in place, and download.
//   Record mode:  the files on one record (the model's first row); optionally
//                 lets people add files (drop or choose) and remove them.
//   Library mode: every row of the model is a document (title, category,
//                 description, its files), with search and category chips:
//                 a help centre, policy library or resource hub.

const DATA = "Data", BEHAVIOUR = "Behaviour", DISPLAY = "Display", TEXT = "Text";

let schema = {
  attributes: {
    // ---- Data ----
    model: { type: "model", category: DATA, label: "Model", required: true },
    fileField: { type: "field", category: DATA, label: "File field (Tables file column)", required: true, default: "" },
    mode: { type: "picklist", category: DATA, label: "Show", default: "record", rebuildBuilderPropsOnChange: true, options: [{ value: "record", label: "The files on one record (first row)" }, { value: "library", label: "A library: one card per row" }] },
    titleField: { type: "field", category: DATA, label: "Library: title field", default: "", showInBuilderFunc: x => x.attr("mode") === "library" },
    descriptionField: { type: "field", category: DATA, label: "Library: description field (optional)", default: "", showInBuilderFunc: x => x.attr("mode") === "library" },
    categoryField: { type: "field", category: DATA, label: "Library: category field (optional, gives the chips)", default: "", showInBuilderFunc: x => x.attr("mode") === "library" },
    dateField: { type: "field", category: DATA, label: "Library: date field (optional)", default: "", showInBuilderFunc: x => x.attr("mode") === "library" },

    // ---- Behaviour ----
    fileTypes: { type: "picklist", category: BEHAVIOUR, label: "Files shown", default: "all", options: [{ value: "all", label: "All files" }, { value: "images", label: "Images only" }, { value: "documents", label: "Everything except images" }] },
    preview: { type: "boolean", category: BEHAVIOUR, label: "Open a preview when a file is clicked (images, PDFs, text)", default: true },
    allowUpload: { type: "boolean", category: BEHAVIOUR, label: "Record mode: let people add files", default: false },
    allowRemove: { type: "boolean", category: BEHAVIOUR, label: "Record mode: let people remove files", default: false },
    saveOnChange: { type: "boolean", category: BEHAVIOUR, label: "Save the record when files are added or removed", default: true },
    showSearch: { type: "boolean", category: BEHAVIOUR, label: "Library: search box", default: true },
    showCategories: { type: "boolean", category: BEHAVIOUR, label: "Library: category chips", default: true },
    roParam: { type: "string", category: BEHAVIOUR, label: "URL flag that forces read-only", default: "nxRO" },

    // ---- Display ----
    title: { type: "string", category: DISPLAY, label: "Heading (optional)", default: "" },
    layout: { type: "picklist", category: DISPLAY, label: "Layout", default: "tiles", options: [{ value: "tiles", label: "Tiles (thumbnails)" }, { value: "list", label: "List" }] },
    tileSize: { type: "number", category: DISPLAY, label: "Tile width (px)", default: "160" },
    showSizes: { type: "boolean", category: DISPLAY, label: "Show file sizes", default: true },
    maxFiles: { type: "number", category: DISPLAY, label: "Most files or cards shown (0 = all)", default: "0" },

    // ---- Text ----
    textAdd: { type: "string", category: TEXT, label: "Drop zone", default: "Drop files here or" },
    textChoose: { type: "string", category: TEXT, label: "Choose files link", default: "choose files" },
    textUploading: { type: "string", category: TEXT, label: "Uploading ({name})", default: "Adding {name}..." },
    textAdded: { type: "string", category: TEXT, label: "Added ({n})", default: "Added {n} files." },
    textAddedOne: { type: "string", category: TEXT, label: "Added one file", default: "Added 1 file." },
    textUnsaved: { type: "string", category: TEXT, label: "Changed, not saved", default: "Save the record to keep the change." },
    textRemove: { type: "string", category: TEXT, label: "Remove button", default: "Remove" },
    textConfirmRemove: { type: "string", category: TEXT, label: "Confirm remove ({name})", default: "Remove {name} from this record?" },
    textYes: { type: "string", category: TEXT, label: "Confirm yes", default: "Remove" },
    textNo: { type: "string", category: TEXT, label: "Confirm no", default: "Keep" },
    textRemoved: { type: "string", category: TEXT, label: "Removed ({name})", default: "{name} removed." },
    textDownload: { type: "string", category: TEXT, label: "Download", default: "Download" },
    textNewTab: { type: "string", category: TEXT, label: "Open in a new tab", default: "Open in new tab" },
    textClose: { type: "string", category: TEXT, label: "Close preview", default: "Close" },
    textPrev: { type: "string", category: TEXT, label: "Previous file", default: "Previous" },
    textNext: { type: "string", category: TEXT, label: "Next file", default: "Next" },
    textNoPreview: { type: "string", category: TEXT, label: "No preview", default: "There's no preview for this type of file. Download it to open it." },
    textSearch: { type: "string", category: TEXT, label: "Search placeholder", default: "Search" },
    textAll: { type: "string", category: TEXT, label: "All chip", default: "All" },
    textCount: { type: "string", category: TEXT, label: "Count ({n})", default: "{n} files" },
    textCountOne: { type: "string", category: TEXT, label: "Count, one file", default: "1 file" },
    textCards: { type: "string", category: TEXT, label: "Library count ({n})", default: "{n} documents" },
    textCardsOne: { type: "string", category: TEXT, label: "Library count, one", default: "1 document" },
    textMore: { type: "string", category: TEXT, label: "More files on a card ({n})", default: "+{n} more" },
    textLoading: { type: "string", category: TEXT, label: "Loading", default: "Loading files..." },
    textEmpty: { type: "string", category: TEXT, label: "No files", default: "No files yet." },
    textNoMatch: { type: "string", category: TEXT, label: "Nothing matches", default: "Nothing matches." },
    textNoRecord: { type: "string", category: TEXT, label: "No record", default: "No record selected." },
    textError: { type: "string", category: TEXT, label: "Error ({error})", default: "Something went wrong: {error}" },
    textNoFileSupport: { type: "string", category: TEXT, label: "File field not available", default: "File gallery: the file field needs Nintex Apps 17.14.2 or later and a Tables file column." },
    textNoModel: { type: "string", category: TEXT, label: "Setup message", default: "File gallery: choose a model and its file field in the component's properties." }
  },
  nodes: {},
  properties: { context: true, renderConditions: true, styles: true, styleVariantConditions: true }
};

skuidModule.exports = schema;
