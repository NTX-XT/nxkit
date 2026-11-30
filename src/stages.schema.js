// NX Kit: stage tracker, attribute schema.
//
// Shows where a record is in its process: one step per stage, the current
// stage highlighted, finished stages ticked. Dates and people per stage can
// come from a history model (for example an activity table), matched by text.
// Each stage can have a target in days: the current stage turns amber when
// most of its time is used and red when it's over.
// Reads the record model's first row, so use a model filtered to one record.

const DATA = "Data", HISTORY = "History", DISPLAY = "Display", TEXT = "Text";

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
    model: { type: "model", category: DATA, label: "Record model (first row is used)", required: true },
    statusField: { type: "field", category: DATA, label: "Status field", default: "" },
    ...slots("stage", 8, "Stages", [["Value", { type: "string", label: "Stage {n}: status value" }], ["Label", { type: "string", label: "Stage {n}: label (blank = the value)" }], ["Match", { type: "string", label: "Stage {n}: starts when the history text is" }], ["Match2", { type: "string", label: "Stage {n}: or when the history text is" }], ["Target", { type: "number", label: "Stage {n}: target days (blank = none)" }]]),
    stages: { showInBuilder: false, type: "string", category: DATA, label: "Stages in order (comma separated status values)", default: "" },
    stageLabels: { showInBuilder: false, type: "string", category: DATA, label: "Stage labels if different (Status=Label, ...)", default: "" },
    ...slots("end", 4, "Stages", [["Value", { type: "string", label: "End status {n}: value (finishes the process)" }], ["Colour", { type: "picklist", label: "End status {n}: colour", options: NX_COLOURS }]]),
    outcomes: { showInBuilder: false, type: "string", category: DATA, label: "End statuses that finish the process (Status=success|error|neutral)", default: "" },
    startField: { type: "field", category: DATA, label: "Record start date field (optional, used for the first stage)", default: "" },

    // ---- History ----
    historyModel: { type: "model", category: HISTORY, label: "History model (optional)" },
    historyKeyField: { type: "string", category: HISTORY, label: "History field that links to the record (blank = use all rows)", default: "" },
    recordKeyField: { type: "field", category: HISTORY, label: "Record field it links to", default: "" },
    historyMatchField: { type: "string", category: HISTORY, label: "History field to match stages against", default: "" },
    stageMatch: { showInBuilder: false, type: "string", category: HISTORY, label: "Stage starts when (Stage=text|other text; ...)", default: "" },
    historyDateField: { type: "string", category: HISTORY, label: "History date field", default: "" },
    historyActorField: { type: "string", category: HISTORY, label: "History person field (optional)", default: "" },

    // ---- Display ----
    layout: { type: "picklist", category: DISPLAY, label: "Layout", default: "steps", options: [{ value: "steps", label: "Steps across" }, { value: "vertical", label: "Vertical" }, { value: "compact", label: "Compact (one line)" }] },
    title: { type: "string", category: DISPLAY, label: "Heading (optional)", default: "" },
    targets: { showInBuilder: false, type: "string", category: DISPLAY, label: "Target days per stage (Stage=3, ...)", default: "" },
    atRiskPercent: { type: "number", category: DISPLAY, label: "At risk from (% of target used)", default: "75" },
    asOfDate: { type: "date", category: DISPLAY, label: "Treat today as (YYYY-MM-DD, blank = today)", default: "" },
    showDates: { type: "boolean", category: DISPLAY, label: "Show dates", default: true },
    showActors: { type: "boolean", category: DISPLAY, label: "Show people", default: true },
    showDurations: { type: "boolean", category: DISPLAY, label: "Show time spent in each stage", default: true },

    // ---- Text ----
    textCompact: { type: "string", category: TEXT, label: "Compact line ({n}, {total}, {stage})", default: "Stage {n} of {total}: {stage}" },
    textDays: { type: "string", category: TEXT, label: "Duration ({n} days)", default: "{n} d" },
    textToday: { type: "string", category: TEXT, label: "Under a day", default: "today" },
    textOnTrack: { type: "string", category: TEXT, label: "On track ({used} of {target} days)", default: "{used} of {target} days" },
    textAtRisk: { type: "string", category: TEXT, label: "At risk ({used}, {target})", default: "{used} of {target} days, at risk" },
    textLate: { type: "string", category: TEXT, label: "Late ({late} days over)", default: "{late} d over target" },
    textUnknown: { type: "string", category: TEXT, label: "Status not in the stage list ({status})", default: "Status: {status}" },
    textEmpty: { type: "string", category: TEXT, label: "No record", default: "No record selected." },
    textNoModel: { type: "string", category: TEXT, label: "Setup message", default: "Stage tracker: choose a record model, the status field and the stages in the component's properties." }
  },
  nodes: {},
  properties: { context: true, renderConditions: true, styles: true, styleVariantConditions: true }
};

skuidModule.exports = schema;
