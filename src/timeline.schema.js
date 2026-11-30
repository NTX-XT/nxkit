// NX Kit: timeline, attribute schema.
//
// Draws the rows of any page model as a timeline: an audit log, task history,
// comments, status changes. Five layouts (vertical rail, alternating, cards,
// compact list, horizontal strip) plus style variants, all coloured from the
// page's design system. Event types map to a colour and an icon by property,
// so "Approved" can be green with a tick and "Rejected" red with a cross.
// Placeholders: {n} = a number.

const DATA = "Data", TYPES = "Event types", DISPLAY = "Display", TEXT = "Text";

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
    model: { type: "model", category: DATA, label: "Events model", required: true },
    dateField: { type: "field", category: DATA, label: "Date or date-time field", default: "" },
    titleField: { type: "field", category: DATA, label: "Title field", default: "" },
    detailField: { type: "field", category: DATA, label: "Detail field (optional)", default: "" },
    actorField: { type: "field", category: DATA, label: "Who field (optional)", default: "" },
    typeField: { type: "field", category: DATA, label: "Event type field (optional, drives colour and icon)", default: "" },
    linkField: { type: "field", category: DATA, label: "Link field (optional, makes the title a link)", default: "" },
    order: {
      type: "picklist", category: DATA, label: "Order", default: "newest",
      options: [{ value: "newest", label: "Newest first" }, { value: "oldest", label: "Oldest first" }]
    },

    // ---- Event types ----
    ...slots("type", 8, "Display", [["Value", { type: "string", label: "Event type {n}: value" }], ["Colour", { type: "picklist", label: "Event type {n}: colour", options: NX_COLOURS }], ["Icon", { type: "string", label: "Event type {n}: icon (a character or emoji, optional)" }]]),
    typeColours: { showInBuilder: false, type: "string", category: TYPES, label: "Colour per type (Type=primary|success|warning|error|neutral, comma separated)",
      default: "Created=primary, Submitted=primary, Approved=success, Completed=success, Signed=success, Rejected=error, Declined=error, Escalated=warning, Overdue=warning, Comment=neutral"
    },
    typeIcons: { showInBuilder: false, type: "string", category: TYPES, label: "Icon per type (Type=character, comma separated)",
      default: "Created=+, Submitted=↑, Approved=✓, Completed=✓, Signed=✎, Rejected=✕, Declined=✕, Escalated=!, Overdue=!, Comment=…"
    },
    defaultColour: {
      type: "picklist", category: TYPES, label: "Colour for other types", default: "primary",
      options: [{ value: "primary", label: "Primary" }, { value: "success", label: "Success" }, { value: "warning", label: "Warning" }, { value: "error", label: "Error" }, { value: "neutral", label: "Neutral" }]
    },
    defaultIcon: { type: "string", category: TYPES, label: "Icon for other types (blank = dot)", default: "" },

    // ---- Display ----
    layout: {
      type: "picklist", category: DISPLAY, label: "Layout", default: "vertical",
      options: [
        { value: "vertical", label: "Vertical rail" },
        { value: "alternating", label: "Alternating, either side of a centre line" },
        { value: "cards", label: "Cards with a coloured edge" },
        { value: "compact", label: "Compact list" },
        { value: "horizontal", label: "Horizontal strip (scrolls sideways)" }
      ]
    },
    dateFormat: {
      type: "picklist", category: DISPLAY, label: "Date format", default: "datetime",
      options: [{ value: "relative", label: "Relative (2 h ago)" }, { value: "date", label: "Date" }, { value: "datetime", label: "Date and time" }]
    },
    groupByDay: { type: "boolean", category: DISPLAY, label: "Group under day headings (vertical, cards, compact)", default: false },
    title: { type: "string", category: DISPLAY, label: "Heading (blank to hide)", default: "" },
    showActor: { type: "boolean", category: DISPLAY, label: "Show who", default: true },
    showDetail: { type: "boolean", category: DISPLAY, label: "Show detail", default: true },
    showIcons: { type: "boolean", category: DISPLAY, label: "Show icons in the markers", default: true },
    collapseAfter: { type: "number", category: DISPLAY, label: "Show this many, then a \"show more\" link (0 = all)", default: "0" },
    maxHeight: { type: "string", category: DISPLAY, label: "Maximum height before scrolling (e.g. 480px, blank = none)", default: "" },

    // ---- Text ----
    textEmpty: { type: "string", category: TEXT, label: "No events", default: "Nothing has happened yet." },
    textShowMore: { type: "string", category: TEXT, label: "Show more ({n} = hidden)", default: "Show {n} more" },
    textShowLess: { type: "string", category: TEXT, label: "Show less", default: "Show less" },
    textBy: { type: "string", category: TEXT, label: "Who prefix", default: "by" },
    textJustNow: { type: "string", category: TEXT, label: "Just now", default: "Just now" },
    textMinutesAgo: { type: "string", category: TEXT, label: "Minutes ago ({n})", default: "{n} min ago" },
    textHoursAgo: { type: "string", category: TEXT, label: "Hours ago ({n})", default: "{n} h ago" },
    textDaysAgo: { type: "string", category: TEXT, label: "Days ago ({n})", default: "{n} d ago" },
    textToday: { type: "string", category: TEXT, label: "Day heading: today", default: "Today" },
    textYesterday: { type: "string", category: TEXT, label: "Day heading: yesterday", default: "Yesterday" },
    textNoModel: { type: "string", category: TEXT, label: "Setup message: no model", default: "Timeline: choose an events model in the component's properties." },
    textNoFields: { type: "string", category: TEXT, label: "Setup message: fields missing", default: "Timeline: set the date and title fields." }
  },
  nodes: {},
  properties: { context: true, renderConditions: true, styles: true, styleVariantConditions: true }
};

skuidModule.exports = schema;
