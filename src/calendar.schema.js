// NX Kit: calendar, attribute schema.
//
// Scheduled work, bookings, shifts or due dates on a month, week, day or agenda
// calendar. Drag to reschedule; click an empty slot to create (through an
// action sequence the builder supplies).

const DATA = "Data", DISPLAY = "Display", BEHAVIOUR = "Behaviour", TEXT = "Text";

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
    titleField: { type: "field", category: DATA, label: "Title field", default: "" },
    startField: { type: "field", category: DATA, label: "Start field (date or date-time)", default: "" },
    endField: { type: "field", category: DATA, label: "End field (optional)", default: "" },
    allDayField: { type: "field", category: DATA, label: "All-day yes/no field (optional; date-only starts are all day)", default: "" },
    subtitleField: { type: "field", category: DATA, label: "Subtitle field (optional)", default: "" },
    colourField: { type: "field", category: DATA, label: "Colour by field (optional)", default: "" },
    ...slots("colour", 8, "Data", [["Value", { type: "string", label: "Colour rule {n}: value" }], ["Colour", { type: "picklist", label: "Colour rule {n}: colour", options: NX_COLOURS }]]),
    colours: { showInBuilder: false, type: "string", category: DATA, label: "Colours (Value=primary|success|warning|error|neutral, ...)", default: "" },
    linkUrl: { type: "template", category: DATA, label: "Event link ({field} merges, optional)", default: "" },

    // ---- Display ----
    title: { type: "string", category: DISPLAY, label: "Heading (optional)", default: "" },
    views: { type: "string", category: DISPLAY, label: "Views offered (month, week, day, agenda)", default: "month, week, day, agenda" },
    defaultView: { type: "picklist", category: DISPLAY, label: "Opens in", default: "month", options: [{ value: "month", label: "Month" }, { value: "week", label: "Week" }, { value: "day", label: "Day" }, { value: "agenda", label: "Agenda" }] },
    weekStart: { type: "picklist", category: DISPLAY, label: "Week starts on", default: "1", options: [{ value: "1", label: "Monday" }, { value: "0", label: "Sunday" }, { value: "6", label: "Saturday" }] },
    showWeekends: { type: "boolean", category: DISPLAY, label: "Show weekends", default: true },
    startHour: { type: "number", category: DISPLAY, label: "Week and day views start at (hour)", default: "7" },
    endHour: { type: "number", category: DISPLAY, label: "Week and day views end at (hour)", default: "19" },
    slotMinutes: { type: "picklist", category: DISPLAY, label: "Time slot", default: "30", options: [{ value: "15", label: "15 minutes" }, { value: "30", label: "30 minutes" }, { value: "60", label: "1 hour" }] },
    slotHeight: { type: "number", category: DISPLAY, label: "Slot height (px)", default: "22" },
    height: { type: "number", category: DISPLAY, label: "Week and day views: scroll height (px)", default: "560" },
    cellHeight: { type: "number", category: DISPLAY, label: "Month view: day height (px)", default: "96" },
    maxPerDay: { type: "number", category: DISPLAY, label: "Month view: events per day before +n", default: "3" },
    agendaDays: { type: "number", category: DISPLAY, label: "Agenda view: days shown", default: "14" },
    defaultMinutes: { type: "number", category: DISPLAY, label: "Length of events with no end (minutes)", default: "60" },
    showSubtitle: { type: "boolean", category: DISPLAY, label: "Show subtitles on events", default: false },
    asOfDate: { type: "date", category: DISPLAY, label: "Treat today as (YYYY-MM-DD, blank = today)", default: "" },

    // ---- Behaviour ----
    allowDrag: { type: "boolean", category: BEHAVIOUR, label: "Drag to reschedule", default: true },
    saveOnMove: { type: "boolean", category: BEHAVIOUR, label: "Save after a move", default: true },
    createSequence: { type: "string", category: BEHAVIOUR, label: "On empty slot click, run sequence (inputs start, end, date)", default: "" },
    probeField: { type: "field", category: BEHAVIOUR, label: "Read-only unless the user can edit this field (default: start field)", default: "" },
    roParam: { type: "string", category: BEHAVIOUR, label: "URL flag that forces read-only", default: "nxRO" },

    // ---- Text ----
    textToday: { type: "string", category: TEXT, label: "Today button", default: "Today" },
    textPrev: { type: "string", category: TEXT, label: "Previous (screen reader)", default: "Previous" },
    textNext: { type: "string", category: TEXT, label: "Next (screen reader)", default: "Next" },
    textMonth: { type: "string", category: TEXT, label: "Month view", default: "Month" },
    textWeek: { type: "string", category: TEXT, label: "Week view", default: "Week" },
    textDay: { type: "string", category: TEXT, label: "Day view", default: "Day" },
    textAgenda: { type: "string", category: TEXT, label: "Agenda view", default: "Agenda" },
    textAllDay: { type: "string", category: TEXT, label: "All day", default: "All day" },
    textMore: { type: "string", category: TEXT, label: "More events ({n})", default: "+{n} more" },
    textMoved: { type: "string", category: TEXT, label: "Moved ({title}, {when})", default: "{title} moved to {when}." },
    textUnsaved: { type: "string", category: TEXT, label: "Moved, not saved", default: "Moved. Save to keep the change." },
    textEmpty: { type: "string", category: TEXT, label: "Nothing scheduled", default: "Nothing scheduled." },
    textError: { type: "string", category: TEXT, label: "Error ({error})", default: "Couldn't save: {error}" },
    textNoModel: { type: "string", category: TEXT, label: "Setup message", default: "Calendar: choose a model, the title field and the start field in the component's properties." }
  },
  nodes: {},
  properties: { context: true, renderConditions: true, styles: true, styleVariantConditions: true }
};

skuidModule.exports = schema;
