// NX Kit: roadmap, attribute schema.
//
// Slide-style views of any page model, for the kind of picture you'd put on a
// roadmap slide or a company history slide:
// - Roadmap: periods across (months, quarters, halves or years, financial
//   years supported) or value columns such as Now, Next, Later; optional lanes
//   down; items span from their start to their end period; today is marked.
// - History: a line across the middle, a big year or period label at each
//   milestone, cards alternating above and below, optional images.
// Status maps to a colour and an icon by property. Themes change the shapes
// (chevrons, pills, Gantt bars, metro line, badges...); the palette is the
// page's design system by default, or a built-in set for a slide that needs
// to stand apart.
// Placeholders: period labels take {q} {h} {mmm} {yyyy} {yy}.

const DATA = "Data", THEME = "Theme", STATUS = "Status colours", DISPLAY = "Display", PERIODS = "Periods", TEXT = "Text";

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
    model: { type: "model", category: DATA, label: "Items model", required: true },
    titleField: { type: "field", category: DATA, label: "Title field", default: "" },
    dateField: { type: "field", category: DATA, label: "Date or start date field", default: "" },
    endDateField: { type: "field", category: DATA, label: "End date field (optional, items span to it)", default: "" },
    statusField: { type: "field", category: DATA, label: "Status or type field (optional, drives colour and icon)", default: "" },
    laneField: { type: "field", category: DATA, label: "Lane field (optional, roadmap swimlanes)", default: "" },
    columnField: { type: "field", category: DATA, label: "Column field (optional, columns by value such as Now, Next, Later, instead of dates)", default: "" },
    detailField: { type: "field", category: DATA, label: "Detail field (optional)", default: "" },
    ownerField: { type: "field", category: DATA, label: "Owner field (optional)", default: "" },
    imageField: { type: "field", category: DATA, label: "Image URL field (optional, history layout)", default: "" },
    linkField: { type: "field", category: DATA, label: "Link field (optional, makes the title a link)", default: "" },

    // ---- Theme ----
    roadmapTheme: {
      type: "picklist", category: THEME, label: "Roadmap theme", default: "standard",
      options: [
        { value: "standard", label: "Standard (tinted cards, coloured edge)" },
        { value: "blocks", label: "Blocks (solid colour)" },
        { value: "chevron", label: "Chevron (arrows)" },
        { value: "pill", label: "Pill (one line, rounded)" },
        { value: "outline", label: "Outline" },
        { value: "bars", label: "Gantt bars (label above a thin bar)" },
        { value: "midnight", label: "Midnight (dark slide)" }
      ]
    },
    historyTheme: {
      type: "picklist", category: THEME, label: "History theme", default: "standard",
      options: [
        { value: "standard", label: "Standard (cards either side of a line)" },
        { value: "metro", label: "Metro line (coloured line, ring stops)" },
        { value: "badges", label: "Badges (year inside a large circle)" },
        { value: "cards", label: "Header cards (year in a coloured card header)" },
        { value: "minimal", label: "Minimal (dots and text)" },
        { value: "midnight", label: "Midnight (dark slide)" }
      ]
    },
    palette: {
      type: "picklist", category: THEME, label: "Palette", default: "ds",
      options: [
        { value: "ds", label: "Page design system" },
        { value: "ocean", label: "Ocean" }, { value: "sunset", label: "Sunset" }, { value: "forest", label: "Forest" },
        { value: "vivid", label: "Vivid" }, { value: "pastel", label: "Pastel" }, { value: "mono", label: "Mono" }
      ]
    },

    // ---- Status colours ----
    ...slots("status", 8, "Display", [["Value", { type: "string", label: "Status {n}: value" }], ["Colour", { type: "picklist", label: "Status {n}: colour", options: NX_COLOURS }], ["Icon", { type: "string", label: "Status {n}: icon (a character or emoji, optional)" }]]),
    statusColours: { showInBuilder: false, type: "string", category: STATUS, label: "Colour per status (Status=primary|success|warning|error|neutral, comma separated)",
      default: "Done=success, Shipped=success, Complete=success, In progress=primary, Started=primary, Planned=neutral, Idea=neutral, At risk=warning, Delayed=warning, Blocked=error, Cancelled=error, Milestone=primary"
    },
    statusIcons: { showInBuilder: false, type: "string", category: STATUS, label: "Icon per status (Status=character, comma separated)",
      default: "Done=✓, Shipped=✓, Complete=✓, At risk=!, Delayed=!, Blocked=✕, Cancelled=✕, Milestone=★"
    },
    defaultColour: {
      type: "picklist", category: STATUS, label: "Colour for other statuses", default: "primary",
      options: [{ value: "primary", label: "Primary" }, { value: "success", label: "Success" }, { value: "warning", label: "Warning" }, { value: "error", label: "Error" }, { value: "neutral", label: "Neutral" }]
    },
    defaultIcon: { type: "string", category: STATUS, label: "Icon for other statuses (blank = dot)", default: "" },

    // ---- Display ----
    layout: {
      type: "picklist", category: DISPLAY, label: "Layout", default: "roadmap",
      options: [
        { value: "roadmap", label: "Roadmap (periods across, lanes down)" },
        { value: "history", label: "History (big labels, milestones either side of a line)" }
      ]
    },
    title: { type: "string", category: DISPLAY, label: "Heading (blank to hide)", default: "" },
    showDates: { type: "boolean", category: DISPLAY, label: "Roadmap: show dates on items", default: true },
    showStatus: { type: "boolean", category: DISPLAY, label: "Show the status", default: true },
    showDetail: { type: "boolean", category: DISPLAY, label: "Show detail", default: true },
    showOwner: { type: "boolean", category: DISPLAY, label: "Show owner", default: true },
    showIcons: { type: "boolean", category: DISPLAY, label: "History: show icons in the markers", default: true },
    showToday: { type: "boolean", category: DISPLAY, label: "Roadmap: mark today", default: true },
    columnMinWidth: { type: "string", category: DISPLAY, label: "Roadmap: column minimum width", default: "140px" },
    ...slots("lane", 8, "Display", [["Value", { type: "string", label: "Lane {n} (in this order; none = as found)" }]]),
    laneOrder: { showInBuilder: false, type: "string", category: DISPLAY, label: "Roadmap: lane order (comma separated, blank = as found)", default: "" },
    columnOrder: { type: "string", category: DISPLAY, label: "Roadmap: column order when columns come from a field", default: "Now, Next, Later" },
    historyLabel: {
      type: "picklist", category: DISPLAY, label: "History: label", default: "year",
      options: [{ value: "year", label: "Year" }, { value: "period", label: "Period (uses Period)" }, { value: "date", label: "Full date" }]
    },
    alternate: { type: "boolean", category: DISPLAY, label: "History: alternate above and below the line", default: true },
    itemWidth: { type: "string", category: DISPLAY, label: "History: milestone width", default: "220px" },

    // ---- Periods ----
    period: {
      type: "picklist", category: PERIODS, label: "Period", default: "quarter",
      options: [{ value: "month", label: "Month" }, { value: "quarter", label: "Quarter" }, { value: "half", label: "Half year" }, { value: "year", label: "Year" }]
    },
    fiscalYearStart: { type: "number", category: PERIODS, label: "Financial year starts in month (1 = January); the year is named for the year it ends in", default: "1" },
    rangeFrom: { type: "date", category: PERIODS, label: "Roadmap starts (date, blank = earliest item)", default: "" },
    rangeTo: { type: "date", category: PERIODS, label: "Roadmap ends (date, blank = latest item)", default: "" },

    // ---- Text ----
    textMonth: { type: "string", category: TEXT, label: "Month label ({mmm} {yyyy} {yy})", default: "{mmm} {yyyy}" },
    textQuarter: { type: "string", category: TEXT, label: "Quarter label ({q} {yyyy} {yy})", default: "Q{q} {yyyy}" },
    textHalf: { type: "string", category: TEXT, label: "Half-year label ({h} {yyyy} {yy})", default: "H{h} {yyyy}" },
    textYear: { type: "string", category: TEXT, label: "Year label ({yyyy} {yy})", default: "{yyyy}" },
    textToday: { type: "string", category: TEXT, label: "Today marker", default: "Today" },
    textNoLane: { type: "string", category: TEXT, label: "Lane for items with no lane", default: "Other" },
    textEmpty: { type: "string", category: TEXT, label: "Nothing to show", default: "Nothing planned yet." },
    textNoModel: { type: "string", category: TEXT, label: "Setup message: no model", default: "Roadmap: choose an items model in the component's properties." },
    textNoFields: { type: "string", category: TEXT, label: "Setup message: fields missing", default: "Roadmap: set the title and date fields." }
  },
  nodes: {},
  properties: { context: true, renderConditions: true, styles: true, styleVariantConditions: true }
};

skuidModule.exports = schema;
