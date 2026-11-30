// NX Kit: connect card, attribute schema.
//
// Lets the signed-in user link their account to another app, and shows
// whether they're linked. The card explains what the app will be able to do
// (so people know what they're agreeing to), opens the app's connect page in a
// popup, and re-reads the connection record until it shows connected.
// The connection record is any model with a status field, usually a table
// filtered to the signed-in user (a condition on their email). The app's
// connect page, or a workflow, updates that record.
// The component never sees tokens or passwords. Link placeholders: {email},
// {name}, {firstName}, {lastName}, {userId}, {tenant}, {returnUrl}, plus any
// {field} on the connection record.

const DATA = "Data", APP = "App", BEHAVIOUR = "Behaviour", DISPLAY = "Display", TEXT = "Text";
const RUN = [
  { value: "link", label: "Open a link in a popup" },
  { value: "sequence", label: "Run an action sequence (by name)" },
  { value: "workflow", label: "Start a component workflow (by id)" },
  { value: "none", label: "Not offered" }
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
    model: { type: "model", category: DATA, label: "Connection record model (first row is used)" },
    statusField: { type: "field", category: DATA, label: "Status field", default: "" },
    connectedValues: { type: "string", category: DATA, label: "Status values that mean connected", default: "Connected, Active" },
    pendingValues: { type: "string", category: DATA, label: "Status values that mean waiting", default: "Pending, Requested" },
    accountField: { type: "field", category: DATA, label: "Linked account field (optional)", default: "" },
    sinceField: { type: "field", category: DATA, label: "Connected since or last sync field (optional)", default: "" },

    // ---- App ----
    appName: { type: "string", category: APP, label: "App name", default: "the other app" },
    appIcon: { type: "string", category: APP, label: "Icon: image URL or a character (optional)", default: "" },
    appSummary: { type: "string", category: APP, label: "One-line description", default: "" },
    ...slots("perm", 6, "Display", [["Text", { type: "string", label: "It will be able to: line {n}" }]]),
    permissions: { showInBuilder: false, type: "string", category: APP, label: "What it will be able to do (separate with |)", default: "" },
    privacyUrl: { type: "string", category: APP, label: "Privacy or terms link (optional)", default: "" },

    // ---- Behaviour ----
    connectType: { type: "picklist", category: BEHAVIOUR, label: "Connect", default: "link", options: RUN },
    connectTarget: { type: "string", category: BEHAVIOUR, label: "Connect link, action sequence name or workflow id", default: "" },
    ...slots("var", 4, "Data", [["Name", { type: "string", label: "Start variable {n}: name" }], ["Value", { type: "string", label: "Start variable {n}: value ({email} and other merges)" }]]),
    connectVars: { showInBuilder: false, type: "string", category: BEHAVIOUR, label: "Workflow start variables: name={email}, other=text", default: "" },
    disconnectType: { type: "picklist", category: BEHAVIOUR, label: "Disconnect", default: "none", options: RUN },
    disconnectTarget: { type: "string", category: BEHAVIOUR, label: "Disconnect link, action sequence name or workflow id", default: "" },
    disconnectVars: { type: "string", category: BEHAVIOUR, label: "Disconnect workflow start variables", default: "" },
    requireAgree: { type: "boolean", category: BEHAVIOUR, label: "Ask the user to tick \"I agree\" before connecting", default: false },
    pollSeconds: { type: "number", category: BEHAVIOUR, label: "Check the record every (seconds)", default: "4" },
    pollMinutes: { type: "number", category: BEHAVIOUR, label: "Stop checking after (minutes)", default: "5" },
    popupWidth: { type: "number", category: BEHAVIOUR, label: "Popup width (px)", default: "600" },
    popupHeight: { type: "number", category: BEHAVIOUR, label: "Popup height (px)", default: "720" },

    // ---- Display ----
    layout: { type: "picklist", category: DISPLAY, label: "Layout", default: "card", options: [{ value: "card", label: "Card" }, { value: "compact", label: "Compact row" }] },
    showPermissionsConnected: { type: "boolean", category: DISPLAY, label: "Keep showing what it can do once connected", default: false },

    // ---- Text ----
    textTitle: { type: "string", category: TEXT, label: "Heading ({app})", default: "Connect to {app}" },
    textConnectedTitle: { type: "string", category: TEXT, label: "Heading when connected ({app})", default: "Connected to {app}" },
    textPermsHeading: { type: "string", category: TEXT, label: "Permissions heading ({app})", default: "{app} will be able to:" },
    textAgree: { type: "string", category: TEXT, label: "Agree tick box", default: "I understand and agree" },
    textPrivacy: { type: "string", category: TEXT, label: "Privacy link text", default: "Privacy and terms" },
    textConnect: { type: "string", category: TEXT, label: "Connect button", default: "Connect" },
    textDisconnect: { type: "string", category: TEXT, label: "Disconnect button", default: "Disconnect" },
    textConfirmDisconnect: { type: "string", category: TEXT, label: "Disconnect confirmation ({app})", default: "Disconnect from {app}? You can connect again later." },
    textYes: { type: "string", category: TEXT, label: "Confirm: yes", default: "Yes, disconnect" },
    textNo: { type: "string", category: TEXT, label: "Confirm: no", default: "Keep it" },
    textNotConnected: { type: "string", category: TEXT, label: "Status: not connected", default: "Not connected" },
    textConnected: { type: "string", category: TEXT, label: "Status: connected", default: "Connected" },
    textPending: { type: "string", category: TEXT, label: "Status: waiting", default: "Waiting for approval" },
    textAccount: { type: "string", category: TEXT, label: "Linked account ({value})", default: "Account: {value}" },
    textSince: { type: "string", category: TEXT, label: "Since ({value})", default: "Since {value}" },
    textWaiting: { type: "string", category: TEXT, label: "Waiting message ({app})", default: "Finish connecting in the {app} window. This updates by itself." },
    textBlocked: { type: "string", category: TEXT, label: "Popup blocked message", default: "Your browser blocked the popup. Continue here:" },
    textOpenLink: { type: "string", category: TEXT, label: "Fallback link text ({app})", default: "Open {app}" },
    textTimeout: { type: "string", category: TEXT, label: "Stopped checking message", default: "Stopped checking. Refresh to see the latest status." },
    textRefresh: { type: "string", category: TEXT, label: "Refresh button", default: "Refresh" },
    textDone: { type: "string", category: TEXT, label: "Disconnected message ({app})", default: "Disconnected from {app}." },
    textError: { type: "string", category: TEXT, label: "Error message ({error})", default: "Something went wrong: {error}" },
    textNoModel: { type: "string", category: TEXT, label: "Setup message: no model", default: "Connect: choose the connection record model and its status field in the component's properties." }
  },
  nodes: {},
  properties: { context: true, renderConditions: true, styles: true, styleVariantConditions: true }
};

skuidModule.exports = schema;
