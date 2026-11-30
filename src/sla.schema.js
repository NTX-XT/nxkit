// NX Kit: SLA countdown, attribute schema.
//
// How long until a record is due, or how far past it. Open records count down
// to the due date (amber inside the warning window, red once overdue). Closed
// records show whether the target was met, using the closed date if there is
// one. Business days skip weekends. Three layouts: a badge, a progress bar
// from start to due, or a list of every row with its badge, soonest first.

const DATA = "Data", DISPLAY = "Display", TEXT = "Text";

let schema = {
  attributes: {
    // ---- Data ----
    model: { type: "model", category: DATA, label: "Records model", required: true },
    dueField: { type: "field", category: DATA, label: "Due date field", default: "" },
    startField: { type: "field", category: DATA, label: "Start date field (for the bar)", default: "" },
    closedField: { type: "field", category: DATA, label: "Closed date field (optional)", default: "" },
    statusField: { type: "field", category: DATA, label: "Status field (optional)", default: "" },
    closedValues: { type: "string", category: DATA, label: "Status values that mean closed", default: "Closed, Approved, Rejected, Cancelled, Done" },
    titleField: { type: "field", category: DATA, label: "Title field (list layout)", default: "" },
    subtitleField: { type: "field", category: DATA, label: "Subtitle field (list layout, optional)", default: "" },
    linkUrl: { type: "template", category: DATA, label: "Row link in the list ({field} merges, optional)", default: "" },

    // ---- Display ----
    layout: { type: "picklist", category: DISPLAY, label: "Layout", default: "badge", options: [{ value: "badge", label: "Badge" }, { value: "bar", label: "Progress bar" }, { value: "list", label: "List of rows" }] },
    title: { type: "string", category: DISPLAY, label: "Heading (optional)", default: "" },
    businessDays: { type: "boolean", category: DISPLAY, label: "Count business days only (Monday to Friday)", default: false },
    warnDays: { type: "number", category: DISPLAY, label: "Warn when due within (days)", default: "2" },
    asOfDate: { type: "date", category: DISPLAY, label: "Treat today as (YYYY-MM-DD, blank = today)", default: "" },
    listFilter: { type: "picklist", category: DISPLAY, label: "List shows", default: "open", options: [{ value: "open", label: "Open rows only" }, { value: "atrisk", label: "Overdue and due soon only" }, { value: "all", label: "All rows" }] },
    maxRows: { type: "number", category: DISPLAY, label: "List rows shown", default: "10" },

    // ---- Text ----
    textDueIn: { type: "string", category: TEXT, label: "Due in ({n})", default: "Due in {n} {unit}" },
    textDueToday: { type: "string", category: TEXT, label: "Due today", default: "Due today" },
    textOverdue: { type: "string", category: TEXT, label: "Overdue ({n})", default: "Overdue by {n} {unit}" },
    textMet: { type: "string", category: TEXT, label: "Closed on time", default: "Met" },
    textMetEarly: { type: "string", category: TEXT, label: "Closed early ({n})", default: "Met, {n} {unit} early" },
    textBreached: { type: "string", category: TEXT, label: "Closed late ({n})", default: "Breached by {n} {unit}" },
    textNoDue: { type: "string", category: TEXT, label: "No due date", default: "No due date" },
    textDay: { type: "string", category: TEXT, label: "Unit: one day", default: "day" },
    textDays: { type: "string", category: TEXT, label: "Unit: days", default: "days" },
    textBizDay: { type: "string", category: TEXT, label: "Unit: one business day", default: "business day" },
    textBizDays: { type: "string", category: TEXT, label: "Unit: business days", default: "business days" },
    textBar: { type: "string", category: TEXT, label: "Bar caption ({used}, {total})", default: "{used} of {total} {unit} used" },
    textSummary: { type: "string", category: TEXT, label: "List summary ({late}, {soon}, {ok})", default: "{late} overdue, {soon} due soon, {ok} on track" },
    textEmpty: { type: "string", category: TEXT, label: "Nothing to show", default: "Nothing due." },
    textNoModel: { type: "string", category: TEXT, label: "Setup message", default: "SLA countdown: choose a model and the due date field in the component's properties." }
  },
  nodes: {},
  properties: { context: true, renderConditions: true, styles: true, styleVariantConditions: true }
};

skuidModule.exports = schema;
