// NX Kit: share access, attribute schema.
//
// A Share button for a dashboard or page. The user enters a colleague's work
// email; the component checks the email domain and starts a workflow (or an
// action sequence) that grants access and sends the link. The component never
// grants access itself and holds no credentials: adding a tenant user and
// putting them in a group needs an administrator, so that lives in the workflow.
// An optional share log model lists who the page has been shared with and the
// state of each request.
// Follows the NX Kit property standard: pickers and numbered slots, no typed formats.

const DATA = "Data", START = "What Share starts", WHO = "Who can be invited", LEVELS = "Access levels", DISPLAY = "Display", BEHAVIOUR = "Behaviour", TEXT = "Text";

// Numbered slots (NX Kit property standard): a list or a value map is entered one row at a
// time. The next row appears in the composer once the row before it is filled in, so no
// property needs a typed format. The component turns the rows into what its code reads.
const NX_COLOURS = [{ value: "", label: "Default" }, { value: "primary", label: "Primary" }, { value: "success", label: "Success (green)" }, { value: "warning", label: "Warning (amber)" }, { value: "error", label: "Error (red)" }, { value: "neutral", label: "Neutral (grey)" }];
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
    // ---- Data: the optional share log ----
    model: { type: "model", category: DATA, label: "Share log model (one row per share; blank = no list)" },
    emailField: { type: "field", category: DATA, label: "Log: colleague's email field", default: "" },
    nameField: { type: "field", category: DATA, label: "Log: colleague's name field (optional)", default: "" },
    statusField: { type: "field", category: DATA, label: "Log: status field", default: "" },
    levelField: { type: "field", category: DATA, label: "Log: access level field (optional)", default: "" },
    dateField: { type: "field", category: DATA, label: "Log: date field (optional)", default: "" },
    byField: { type: "field", category: DATA, label: "Log: shared-by field (optional)", default: "" },
    ...slots("status", 6, DATA, [["Value", { type: "string", label: "Status {n}: value" }], ["Colour", { type: "picklist", label: "Status {n}: colour", options: NX_COLOURS }]]),
    statusColours: { showInBuilder: false, type: "string", default: "Granted=success, Requested=primary, Waiting for approval=warning, Failed=error, Declined=error" },
    ...slots("pending", 4, DATA, [["Value", { type: "string", label: "Still in progress: status value {n}" }]]),
    pendingValues: { showInBuilder: false, type: "string", default: "Requested, Waiting for approval" },

    // ---- What Share starts ----
    runWith: { type: "picklist", category: START, label: "Share starts", default: "workflow", rebuildBuilderPropsOnChange: true, options: [{ value: "workflow", label: "A component workflow" }, { value: "sequence", label: "An action sequence on the page" }] },
    workflowId: { type: "string", category: START, label: "Component workflow id", default: "", showInBuilderFunc: x => (x.attr("runWith") || "workflow") === "workflow" },
    sequenceName: { type: "string", category: START, label: "Action sequence name", default: "", showInBuilderFunc: x => x.attr("runWith") === "sequence" },
    varEmail: { type: "string", category: START, label: "Start variable for the email", default: "email" },
    varFirstName: { type: "string", category: START, label: "Start variable for the first name", default: "firstName" },
    varLastName: { type: "string", category: START, label: "Start variable for the last name", default: "lastName" },
    varLevel: { type: "string", category: START, label: "Start variable for the access level's group", default: "group" },
    varLevelLabel: { type: "string", category: START, label: "Start variable for the access level's label", default: "level" },
    varLink: { type: "string", category: START, label: "Start variable for the link", default: "link" },
    varNote: { type: "string", category: START, label: "Start variable for the note", default: "note" },
    varBy: { type: "string", category: START, label: "Start variable for who shared (email)", default: "requestedBy" },
    varByName: { type: "string", category: START, label: "Start variable for who shared (name)", default: "requestedByName" },
    linkUrl: { type: "template", category: START, label: "Link to share (blank = this page)", default: "" },

    // ---- Who can be invited ----
    ...slots("domain", 6, WHO, [["Value", { type: "string", label: "Allowed email domain {n} (none = your own domain)" }]]),
    domains: { showInBuilder: false, type: "string", default: "" },
    allowSelf: { type: "boolean", category: WHO, label: "Allow sharing with yourself (for testing)", default: false },

    // ---- Access levels ----
    ...slots("level", 4, LEVELS, [["Label", { type: "string", label: "Level {n}: name shown" }], ["Value", { type: "string", label: "Level {n}: value sent to the workflow (the workflow must map it to a group from its own list; see the connector README)" }]]),
    levels: { showInBuilder: false, type: "string", default: "" },

    // ---- Display ----
    title: { type: "string", category: DISPLAY, label: "Heading (optional)", default: "" },
    startOpen: { type: "boolean", category: DISPLAY, label: "Show the form straight away (no Share button)", default: false },
    askName: { type: "boolean", category: DISPLAY, label: "Ask for the colleague's name", default: true },
    askNote: { type: "boolean", category: DISPLAY, label: "Offer a note to include", default: true },
    showLink: { type: "boolean", category: DISPLAY, label: "Show the link with a Copy button", default: true },
    showList: { type: "boolean", category: DISPLAY, label: "List who it has been shared with", default: true },
    maxRows: { type: "number", category: DISPLAY, label: "Most rows in the list", default: "8" },

    // ---- Behaviour ----
    pollSeconds: { type: "number", category: BEHAVIOUR, label: "Re-read the log every (seconds) while a share is in progress", default: "5" },
    pollMinutes: { type: "number", category: BEHAVIOUR, label: "Stop re-reading after (minutes)", default: "3" },

    // ---- Text ----
    textShare: { type: "string", category: TEXT, label: "Share button", default: "Share" },
    textIntro: { type: "string", category: TEXT, label: "Form intro", default: "Share this page with a colleague. They'll get an email with the link once access is set up." },
    textEmail: { type: "string", category: TEXT, label: "Email label", default: "Work email" },
    textFirst: { type: "string", category: TEXT, label: "First name label", default: "First name" },
    textLast: { type: "string", category: TEXT, label: "Last name label", default: "Last name" },
    textLevel: { type: "string", category: TEXT, label: "Access level label", default: "Access" },
    textNote: { type: "string", category: TEXT, label: "Note label", default: "Note (optional)" },
    textSend: { type: "string", category: TEXT, label: "Send button", default: "Share access" },
    textSending: { type: "string", category: TEXT, label: "Send button while working", default: "Sending..." },
    textCancel: { type: "string", category: TEXT, label: "Cancel button", default: "Cancel" },
    textSent: { type: "string", category: TEXT, label: "Request sent ({email})", default: "Request sent for {email}. They'll get an email when access is ready." },
    textBadEmail: { type: "string", category: TEXT, label: "Email not valid", default: "Enter a full work email address." },
    textBadDomain: { type: "string", category: TEXT, label: "Domain not allowed ({domains})", default: "You can only share with people at {domains}." },
    textSelf: { type: "string", category: TEXT, label: "Sharing with yourself", default: "That's your own email. You already have access." },
    textAlready: { type: "string", category: TEXT, label: "Already shared ({email}, {status})", default: "{email} already has a share: {status}." },
    textNeedName: { type: "string", category: TEXT, label: "Name missing", default: "Enter their first and last name." },
    textError: { type: "string", category: TEXT, label: "Error ({error})", default: "Couldn't send the share: {error}" },
    textLink: { type: "string", category: TEXT, label: "Link label", default: "Link" },
    textCopy: { type: "string", category: TEXT, label: "Copy button", default: "Copy" },
    textCopied: { type: "string", category: TEXT, label: "Copied", default: "Copied" },
    textListTitle: { type: "string", category: TEXT, label: "List heading", default: "Shared with" },
    textListEmpty: { type: "string", category: TEXT, label: "List empty", default: "Not shared with anyone yet." },
    textBy: { type: "string", category: TEXT, label: "Shared by ({name})", default: "by {name}" },
    textNoTarget: { type: "string", category: TEXT, label: "Setup message", default: "Share access: choose the workflow or action sequence that Share starts, in the component's properties." }
  },
  nodes: {},
  properties: { context: true, renderConditions: true, styles: true, styleVariantConditions: true }
};

skuidModule.exports = schema;
