// NX Kit: address finder, attribute schema.
//
// Address box with suggestions as you type; writes the chosen address and its
// coordinates (and optionally its parts) to the record.

const DATA = "Data", DISPLAY = "Display", BEHAVIOUR = "Behaviour", TEXT = "Text";

let schema = {
  attributes: {
    // ---- Data ----
    model: { type: "model", category: DATA, label: "Record model (first row is updated)", required: true },
    addressField: { type: "field", category: DATA, label: "Address field", default: "" },
    latField: { type: "field", category: DATA, label: "Latitude field (optional)", default: "" },
    lngField: { type: "field", category: DATA, label: "Longitude field (optional)", default: "" },
    suburbField: { type: "field", category: DATA, label: "Suburb or city field (optional)", default: "" },
    stateField: { type: "field", category: DATA, label: "State field (optional)", default: "" },
    postcodeField: { type: "field", category: DATA, label: "Postcode field (optional)", default: "" },
    countryField: { type: "field", category: DATA, label: "Country field (optional)", default: "" },

    // ---- Display ----
    label: { type: "string", category: DISPLAY, label: "Label (optional)", default: "" },
    showCoords: { type: "boolean", category: DISPLAY, label: "Show the saved coordinates", default: true },

    // ---- Behaviour ----
    provider: { type: "picklist", category: BEHAVIOUR, label: "Address service", default: "photon", options: [{ value: "photon", label: "Photon (free, OpenStreetMap)" }, { value: "locationiq", label: "LocationIQ (needs a key)" }] },
    apiKey: { type: "string", category: BEHAVIOUR, label: "API key (LocationIQ; visible in the page, restrict it to your domain)", default: "" },
    countries: { type: "string", category: BEHAVIOUR, label: "Only these countries (ISO codes, e.g. au, nz)", default: "" },
    biasLat: { type: "number", category: "Behaviour", label: "Prefer results near: latitude (Photon, optional)", default: "" },
    biasLng: { type: "number", category: "Behaviour", label: "Prefer results near: longitude", default: "" },
    biasPoint: { showInBuilder: false, type: "string", category: BEHAVIOUR, label: "Prefer results near (lat, lng; Photon)", default: "" },
    minChars: { type: "number", category: BEHAVIOUR, label: "Search after this many characters", default: "3" },
    delayMs: { type: "number", category: BEHAVIOUR, label: "Wait after typing (ms)", default: "350" },
    maxResults: { type: "number", category: BEHAVIOUR, label: "Suggestions shown", default: "6" },
    saveOnPick: { type: "boolean", category: BEHAVIOUR, label: "Save the record when an address is picked", default: true },
    roParam: { type: "string", category: BEHAVIOUR, label: "URL flag that forces read-only", default: "nxRO" },

    // ---- Text ----
    textPlaceholder: { type: "string", category: TEXT, label: "Placeholder", default: "Start typing an address" },
    textSearching: { type: "string", category: TEXT, label: "Searching", default: "Searching..." },
    textNoResults: { type: "string", category: TEXT, label: "No matches", default: "No matching addresses." },
    textSaved: { type: "string", category: TEXT, label: "Saved", default: "Address saved." },
    textUnsaved: { type: "string", category: TEXT, label: "Picked, not saved", default: "Address set. Save the record to keep it." },
    textCoords: { type: "string", category: TEXT, label: "Coordinates ({lat}, {lng})", default: "Location: {lat}, {lng}" },
    textNone: { type: "string", category: TEXT, label: "No address (read-only)", default: "No address." },
    textNeedKey: { type: "string", category: TEXT, label: "Key missing", default: "Add the LocationIQ key in the component's properties." },
    textAttribution: { type: "string", category: TEXT, label: "Attribution (Photon)", default: "Addresses © OpenStreetMap contributors, via Photon" },
    textNoRecord: { type: "string", category: TEXT, label: "No record", default: "No record to update." },
    textError: { type: "string", category: TEXT, label: "Error ({error})", default: "Address lookup failed: {error}" },
    textNoModel: { type: "string", category: TEXT, label: "Setup message", default: "Address finder: choose a model and the address field in the component's properties." }
  },
  nodes: {},
  properties: { context: true, renderConditions: true, styles: true, styleVariantConditions: true }
};

skuidModule.exports = schema;
