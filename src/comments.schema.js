// NX Kit: comments thread, attribute schema.
//
// Comments on a record, from any table with a key, author, email, text and
// date. The thread shows comments for the record's key (set Record model and
// Record key field), newest first or oldest first, with one level of replies.
// People can post, reply, and edit or delete their own comments. @Name mentions
// are highlighted. New comments get the signed-in user's name and email.

const DATA = "Data", RECORD = "Record", BEHAVIOUR = "Behaviour", DISPLAY = "Display", TEXT = "Text";

let schema = {
  attributes: {
    // ---- Data ----
    model: { type: "model", category: DATA, label: "Comments model", required: true },
    keyField: { type: "field", category: DATA, label: "Comment field holding the record key", default: "" },
    bodyField: { type: "field", category: DATA, label: "Comment text field", default: "" },
    authorField: { type: "field", category: DATA, label: "Author name field", default: "" },
    emailField: { type: "field", category: DATA, label: "Author email field (decides who can edit)", default: "" },
    dateField: { type: "field", category: DATA, label: "Posted date field", default: "" },
    editedField: { type: "field", category: DATA, label: "Edited date field (optional)", default: "" },
    parentField: { type: "field", category: DATA, label: "Reply-to field (optional, holds the parent comment id)", default: "" },

    // ---- Record ----
    recordModel: { type: "model", category: RECORD, label: "Record model (first row is the record)" },
    recordKeyField: { type: "string", category: RECORD, label: "Record key field", default: "" },
    recordKey: { type: "string", category: RECORD, label: "Or a fixed key", default: "" },

    // ---- Behaviour ----
    allowPost: { type: "boolean", category: BEHAVIOUR, label: "Allow new comments", default: true },
    allowReply: { type: "boolean", category: BEHAVIOUR, label: "Allow replies", default: true },
    allowEdit: { type: "boolean", category: BEHAVIOUR, label: "Allow editing your own comments", default: true },
    allowDelete: { type: "boolean", category: BEHAVIOUR, label: "Allow deleting your own comments", default: true },
    roParam: { type: "string", category: BEHAVIOUR, label: "URL flag that forces read-only", default: "nxRO" },

    // ---- Display ----
    title: { type: "string", category: DISPLAY, label: "Heading", default: "Comments" },
    order: { type: "picklist", category: DISPLAY, label: "Order", default: "newest", options: [{ value: "newest", label: "Newest first" }, { value: "oldest", label: "Oldest first" }] },
    composerPosition: { type: "picklist", category: DISPLAY, label: "New comment box", default: "top", options: [{ value: "top", label: "Above the thread" }, { value: "bottom", label: "Below the thread" }] },
    dateFormat: { type: "picklist", category: DISPLAY, label: "Dates", default: "relative", options: [{ value: "relative", label: "Relative (2 h ago)" }, { value: "datetime", label: "Date and time" }] },
    maxHeight: { type: "string", category: DISPLAY, label: "Thread maximum height (blank = grow)", default: "" },

    // ---- Text ----
    textPlaceholder: { type: "string", category: TEXT, label: "Comment box placeholder", default: "Add a comment. Use @Name to mention someone." },
    textPost: { type: "string", category: TEXT, label: "Post button", default: "Post" },
    textReply: { type: "string", category: TEXT, label: "Reply link", default: "Reply" },
    textReplyPlaceholder: { type: "string", category: TEXT, label: "Reply box placeholder ({name})", default: "Reply to {name}" },
    textEdit: { type: "string", category: TEXT, label: "Edit link", default: "Edit" },
    textSave: { type: "string", category: TEXT, label: "Save button", default: "Save" },
    textCancel: { type: "string", category: TEXT, label: "Cancel button", default: "Cancel" },
    textDelete: { type: "string", category: TEXT, label: "Delete link", default: "Delete" },
    textConfirmDelete: { type: "string", category: TEXT, label: "Delete confirmation", default: "Delete this comment?" },
    textYes: { type: "string", category: TEXT, label: "Confirm delete button", default: "Delete" },
    textEdited: { type: "string", category: TEXT, label: "Edited marker", default: "edited" },
    textYou: { type: "string", category: TEXT, label: "Your own name tag", default: "you" },
    textEmpty: { type: "string", category: TEXT, label: "No comments", default: "No comments yet." },
    textError: { type: "string", category: TEXT, label: "Error ({error})", default: "Couldn't save: {error}" },
    textJustNow: { type: "string", category: TEXT, label: "Just now", default: "just now" },
    textMinutes: { type: "string", category: TEXT, label: "Minutes ago ({n})", default: "{n} min ago" },
    textHours: { type: "string", category: TEXT, label: "Hours ago ({n})", default: "{n} h ago" },
    textDays: { type: "string", category: TEXT, label: "Days ago ({n})", default: "{n} d ago" },
    textNoModel: { type: "string", category: TEXT, label: "Setup message", default: "Comments: choose the comments model, its key and text fields, and the record in the component's properties." }
  },
  nodes: {},
  properties: { context: true, renderConditions: true, styles: true, styleVariantConditions: true }
};

skuidModule.exports = schema;
