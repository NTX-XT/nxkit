// NX Kit: roadmap, attribute schema.
//
// Slide-style views of any page model, for the kind of picture you'd put on a
// roadmap slide or a company history slide:
// - Roadmap: periods across (months, quarters, halves or years, financial
//   years supported) or value columns such as Now, Next, Later; optional lanes
//   down; items span from their start to their end period; today is marked.
// - History: a line across the middle, a big year or period label at each
//   milestone, cards alternating above and below, optional images.
// - Gantt: one row per item with a task list on the left, grouped under lane
//   headers, bars from start to end on a day, week, month or quarter scale,
//   progress, milestones, planned (baseline) dates and finish-to-start
//   dependency arrows. Gantt charts read best with 15 to 18 tasks; with more,
//   groups start collapsed and the chart scrolls.
// Status maps to a colour and an icon by property. Themes change the shapes
// (chevrons, pills, Gantt bars, metro line, badges...); the palette is the
// page's design system by default, or a built-in set for a slide that needs
// to stand apart.
// Placeholders: period labels take {q} {h} {mmm} {yyyy} {yy}.

const DATA = "Data", THEME = "Theme", STATUS = "Status colours", DISPLAY = "Display", PERIODS = "Periods", TEXT = "Text", GANTT = "Gantt", BEHAVIOUR = "Behaviour";
const isGantt = x => x.attr("layout") === "gantt";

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
    progressField: { type: "field", category: DATA, label: "Gantt: percent complete field (optional, 0 to 100, or 0 to 1)", default: "" },
    progressScale: {
      type: "picklist", category: DATA, label: "Gantt: percent complete values run from", default: "auto",
      options: [
        { value: "auto", label: "Work it out from the data (0 to 1 when every value is between 0 and 1)" },
        { value: "fraction", label: "0 to 1 (0.5 is half done)" },
        { value: "percent", label: "0 to 100 (50 is half done)" }
      ]
    },
    milestoneField: { type: "field", category: DATA, label: "Gantt: milestone field (optional, a yes or true value draws a diamond; items with no end date, or ending the day they start, are milestones too)", default: "" },
    keyField: { type: "field", category: DATA, label: "Gantt: key field that dependencies and parents refer to (optional, blank = title field)", default: "" },
    dependsOnField: { type: "field", category: DATA, label: "Gantt: depends on field (optional, the key of the item that must finish first; several separated by semicolons)", default: "" },
    parentField: { type: "field", category: DATA, label: "Gantt: parent field (optional, the key of a parent item; the item is indented under it)", default: "" },
    plannedStartField: { type: "field", category: DATA, label: "Gantt: planned start field (optional, baseline drawn under the bar)", default: "" },
    plannedEndField: { type: "field", category: DATA, label: "Gantt: planned end field (optional, baseline)", default: "" },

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
        { value: "history", label: "History (big labels, milestones either side of a line)" },
        { value: "gantt", label: "Gantt (task list and bars, dependencies, progress)" }
      ],
      rebuildBuilderPropsOnChange: true
    },
    title: { type: "string", category: DISPLAY, label: "Heading (blank to hide)", default: "" },
    showDates: { type: "boolean", category: DISPLAY, label: "Roadmap: show dates on items", default: true },
    showStatus: { type: "boolean", category: DISPLAY, label: "Show the status", default: true },
    showDetail: { type: "boolean", category: DISPLAY, label: "Show detail", default: true },
    showOwner: { type: "boolean", category: DISPLAY, label: "Show owner", default: true },
    showIcons: { type: "boolean", category: DISPLAY, label: "History: show icons in the markers", default: true },
    showToday: { type: "boolean", category: DISPLAY, label: "Roadmap: mark today", default: true },
    columnMinWidth: { type: "string", category: DISPLAY, label: "Roadmap: column minimum width", default: "140px" },
    ...slots("lane", 8, "Display", [["Value", { type: "string", label: "Lane {n} (in this order; none = as found)" }], ["Colour", { type: "picklist", label: "Lane {n}: colour (Gantt coloured by lane)", options: NX_COLOURS }]]),
    laneColours: { showInBuilder: false, type: "string", category: DISPLAY, label: "Gantt: colour per lane (Lane=primary|success|warning|error|neutral, comma separated)", default: "" },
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
    // Apps fills an unset date property with today, so the dates only apply when this says so.
    rangeMode: {
      type: "picklist", category: PERIODS, label: "Time range", default: "items", rebuildBuilderPropsOnChange: true,
      options: [{ value: "items", label: "From the earliest to the latest item" }, { value: "dates", label: "Between the two dates below" }]
    },
    rangeFrom: { type: "date", category: PERIODS, label: "Starts on", default: "", showInBuilderFunc: x => x.attr("rangeMode") === "dates" },
    rangeTo: { type: "date", category: PERIODS, label: "Ends on", default: "", showInBuilderFunc: x => x.attr("rangeMode") === "dates" },

    // ---- Gantt ----
    ganttScale: {
      type: "picklist", category: GANTT, label: "Gantt: time scale", default: "auto", showInBuilderFunc: isGantt,
      options: [{ value: "auto", label: "Automatic (days for a few weeks, weeks for a few months, months for a year or two)" }, { value: "day", label: "Days" }, { value: "week", label: "Weeks" }, { value: "month", label: "Months" }, { value: "quarter", label: "Quarters" }]
    },
    ganttColourBy: {
      type: "picklist", category: GANTT, label: "Gantt: colour bars by", default: "status", showInBuilderFunc: isGantt,
      options: [{ value: "status", label: "Status (status colours)" }, { value: "lane", label: "Lane (one colour per lane; four or five lanes read best)" }]
    },
    ganttGroups: { type: "boolean", category: GANTT, label: "Gantt: group items under lane headers (needs the lane field)", default: true, showInBuilderFunc: isGantt },
    ganttOrder: {
      type: "picklist", category: GANTT, label: "Gantt: order of items", default: "start", showInBuilderFunc: isGantt,
      options: [{ value: "start", label: "By start date" }, { value: "model", label: "As the model returns them" }]
    },
    ganttCollapseAbove: { type: "number", category: GANTT, label: "Gantt: start with lanes collapsed (all but the first) above this many items (15 to 18 read best; 0 = never)", default: "18", showInBuilderFunc: isGantt },
    maxHeight: { type: "number", category: GANTT, label: "Gantt: scroll vertically beyond this height in px (0 = never; headings stay in view)", default: "520", showInBuilderFunc: isGantt },
    ganttListWidth: { type: "number", category: GANTT, label: "Gantt: task name column width in px", default: "220", showInBuilderFunc: isGantt },
    listOwner: { type: "boolean", category: GANTT, label: "Gantt: owner column in the task list (needs the owner field)", default: true, showInBuilderFunc: isGantt },
    listDates: { type: "boolean", category: GANTT, label: "Gantt: start and end columns in the task list", default: false, showInBuilderFunc: isGantt },
    listProgress: { type: "boolean", category: GANTT, label: "Gantt: percent complete column in the task list", default: false, showInBuilderFunc: isGantt },
    ganttColumnWidth: { type: "number", category: GANTT, label: "Gantt: width of one day, week, month or quarter column in px (0 = automatic)", default: "0", showInBuilderFunc: isGantt },
    ganttRowHeight: { type: "number", category: GANTT, label: "Gantt: row height in px", default: "36", showInBuilderFunc: isGantt },
    ganttBarLabel: {
      type: "picklist", category: GANTT, label: "Gantt: label after each bar", default: "progress", showInBuilderFunc: isGantt,
      options: [{ value: "none", label: "None" }, { value: "progress", label: "Percent complete" }, { value: "title", label: "Title" }, { value: "both", label: "Title and percent complete" }]
    },
    showDependencies: { type: "boolean", category: GANTT, label: "Gantt: draw dependency arrows (needs the depends on field)", default: true, showInBuilderFunc: isGantt },
    showBaseline: { type: "boolean", category: GANTT, label: "Gantt: draw planned dates under the bars (needs the planned fields)", default: true, showInBuilderFunc: isGantt },
    showLegend: { type: "boolean", category: GANTT, label: "Gantt: show a legend", default: true, showInBuilderFunc: isGantt },
    weekStart: {
      type: "picklist", category: GANTT, label: "Gantt: weeks start on", default: "mon", showInBuilderFunc: isGantt,
      options: [{ value: "mon", label: "Monday" }, { value: "sun", label: "Sunday" }]
    },

    // ---- Behaviour (Gantt) ----
    targetModel: { type: "model", category: BEHAVIOUR, label: "Gantt: filter this model when an item is selected (optional)", default: "", showInBuilderFunc: isGantt },
    targetValueField: { type: "field", category: BEHAVIOUR, label: "Gantt: filter by this field of the selected item (blank = key field)", default: "", showInBuilderFunc: isGantt },
    targetField: { type: "string", category: BEHAVIOUR, label: "Gantt: the filtered model's field to match (blank = same name)", default: "", showInBuilderFunc: isGantt },
    showSelected: { type: "boolean", category: BEHAVIOUR, label: "Gantt: show the selected item's details underneath", default: true, showInBuilderFunc: isGantt },
    clickEvent: { type: "string", category: BEHAVIOUR, label: "Gantt: publish this event when an item is selected or cleared (optional)", default: "", showInBuilderFunc: isGantt },

    // ---- Text ----
    textMonth: { type: "string", category: TEXT, label: "Month label ({mmm} {yyyy} {yy})", default: "{mmm} {yyyy}" },
    textQuarter: { type: "string", category: TEXT, label: "Quarter label ({q} {yyyy} {yy})", default: "Q{q} {yyyy}" },
    textHalf: { type: "string", category: TEXT, label: "Half-year label ({h} {yyyy} {yy})", default: "H{h} {yyyy}" },
    textYear: { type: "string", category: TEXT, label: "Year label ({yyyy} {yy})", default: "{yyyy}" },
    textToday: { type: "string", category: TEXT, label: "Today marker", default: "Today" },
    textNoLane: { type: "string", category: TEXT, label: "Lane for items with no lane", default: "Other" },
    textEmpty: { type: "string", category: TEXT, label: "Nothing to show", default: "Nothing planned yet." },
    textNoModel: { type: "string", category: TEXT, label: "Setup message: no model", default: "Roadmap: choose an items model in the component's properties." },
    textNoFields: { type: "string", category: TEXT, label: "Setup message: fields missing", default: "Roadmap: set the title and date fields." },
    textChart: { type: "string", category: TEXT, label: "Gantt: accessible name of the chart", default: "Gantt chart" },
    textTaskHeader: { type: "string", category: TEXT, label: "Gantt: task list heading", default: "Task" },
    textOwnerHeader: { type: "string", category: TEXT, label: "Gantt: owner column heading", default: "Owner" },
    textStartHeader: { type: "string", category: TEXT, label: "Gantt: start column heading", default: "Start" },
    textEndHeader: { type: "string", category: TEXT, label: "Gantt: end column heading", default: "End" },
    textProgressHeader: { type: "string", category: TEXT, label: "Gantt: percent complete column heading", default: "Done" },
    textDay: { type: "string", category: TEXT, label: "Gantt: day column label ({d} {ddd} {mmm})", default: "{d}" },
    textWeek: { type: "string", category: TEXT, label: "Gantt: week column label, the week's first day ({d} {mmm})", default: "{d}" },
    textMonthShort: { type: "string", category: TEXT, label: "Gantt: month column label under the quarter ({mmm} {yyyy} {yy})", default: "{mmm}" },
    textQuarterShort: { type: "string", category: TEXT, label: "Gantt: quarter column label under the year ({q} {yyyy} {yy})", default: "Q{q}" },
    textProgress: { type: "string", category: TEXT, label: "Gantt: percent complete ({n})", default: "{n}%" },
    textDates: { type: "string", category: TEXT, label: "Gantt: dates of an item ({start} {end})", default: "{start} to {end}" },
    textMilestone: { type: "string", category: TEXT, label: "Gantt: date of a milestone ({date})", default: "milestone, {date}" },
    textComplete: { type: "string", category: TEXT, label: "Gantt: percent complete, spoken and in the tooltip ({n})", default: "{n}% complete" },
    textDependsOn: { type: "string", category: TEXT, label: "Gantt: what an item depends on ({list})", default: "depends on {list}" },
    textNeededBy: { type: "string", category: TEXT, label: "Gantt: what depends on an item ({list})", default: "needed by {list}" },
    textLate: { type: "string", category: TEXT, label: "Gantt: an item that starts before what it depends on ends ({list})", default: "starts before {list} ends" },
    textPlanned: { type: "string", category: TEXT, label: "Gantt: planned dates ({start} {end})", default: "planned {start} to {end}" },
    textGroupLabel: { type: "string", category: TEXT, label: "Gantt: lane heading, spoken ({group} {n} {noun} {start} {end})", default: "{group}, {n} {noun}, {start} to {end}" },
    textTask: { type: "string", category: TEXT, label: "Gantt: one item", default: "task" },
    textTasks: { type: "string", category: TEXT, label: "Gantt: several items", default: "tasks" },
    textOpenLink: { type: "string", category: TEXT, label: "Gantt: link beside an item ({title})", default: "Open {title}" },
    textSelectedTask: { type: "string", category: TEXT, label: "Gantt: selected item heading ({title})", default: "{title}" },
    textFilteredTask: { type: "string", category: TEXT, label: "Gantt: heading when another model is filtered ({title} {value})", default: "{title}: filtered to {value}" },
    textClear: { type: "string", category: TEXT, label: "Gantt: clear link", default: "Clear" },
    textLegendMilestone: { type: "string", category: TEXT, label: "Gantt: legend, milestone", default: "Milestone" },
    textLegendBaseline: { type: "string", category: TEXT, label: "Gantt: legend, planned dates", default: "Planned" },
    textLegendLate: { type: "string", category: TEXT, label: "Gantt: legend, starts before what it depends on ends", default: "Starts too early" },
    textNoDates: { type: "string", category: TEXT, label: "Gantt: items with no start date ({n} {noun})", default: "{n} {noun} with no start date not shown." },
    textError: { type: "string", category: TEXT, label: "Gantt: the other model couldn't be filtered", default: "Couldn't filter the other model." }
  },
  nodes: {},
  properties: { context: true, renderConditions: true, styles: true, styleVariantConditions: true }
};

skuidModule.exports = schema;
