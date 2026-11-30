// NX Kit: Workflow task panel, attribute schema.
//
// The Apps composer builds the component's property panel from this schema:
// `category` groups properties into sections, `label` is the friendly name,
// `picklist` renders a dropdown, `model` a model picker, `boolean` a checkbox.
// Numbers take string defaults (a numeric default breaks the composer's text box).
//
// NX Kit convention: the component is generic. Every word it shows is a property
// with a neutral default, so builders can rename or translate anything without code.
// Placeholders in text properties: {n} = a number, {name} = the task name.

const DATA = "Data", DISPLAY = "Display", RECORD = "Record link", BEHAVIOUR = "Behaviour", TEXT = "Text";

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
    model: { type: "model", category: DATA, label: "Task model (Workflow > Tasks)", required: true },
    workflowName: { type: "string", category: DATA, label: "Only tasks from workflow (exact name, optional)", default: "" },

    // ---- Display ----
    title: { type: "string", category: DISPLAY, label: "Heading (leave empty to hide)", default: "My tasks" },
    showCount: { type: "boolean", category: DISPLAY, label: "Show task count", default: true },
    showRefresh: { type: "boolean", category: DISPLAY, label: "Show refresh button", default: true },
    showWorkflowName: { type: "boolean", category: DISPLAY, label: "Show workflow name under each task", default: true },
    showDescription: { type: "boolean", category: DISPLAY, label: "Show task description when opened", default: true },
    showFormLink: { type: "boolean", category: DISPLAY, label: "Show link to the task form", default: true },
    outcomeStyle: {
      type: "picklist", category: DISPLAY, label: "Outcome style", default: "buttons",
      options: [{ value: "buttons", label: "Buttons (dropdown when more than 4)" }, { value: "dropdown", label: "Dropdown" }]
    },
    // Which outcome button gets the primary (filled) style. Workflows list outcomes
    // in their own order, often Reject first, so let the builder pick.
    ...slots("primary", 3, "Display", [["Outcome", { type: "string", label: "Primary outcome {n} (none = the first outcome)" }]]),
    primaryOutcomes: { showInBuilder: false, type: "string", category: DISPLAY, label: "Primary outcome(s), comma separated (blank = first outcome)", default: "" },
    sortBy: {
      type: "picklist", category: DISPLAY, label: "Sort tasks by", default: "due",
      options: [{ value: "due", label: "Due date, soonest first" }, { value: "created", label: "Newest first" }, { value: "name", label: "Name" }]
    },
    soonDays: { type: "number", category: DISPLAY, label: "Highlight as due soon within (days)", default: "2" },
    maxHeight: { type: "string", category: DISPLAY, label: "Maximum list height before scrolling (e.g. 480px)", default: "" },

    // ---- Record link ----
    recordModel: { type: "string", category: RECORD, label: "Record model id (optional)", default: "" },
    recordInstanceField: { type: "string", category: RECORD, label: "Record field holding the workflow instance id", default: "workflowInstanceId" },
    recordTitleField: { type: "string", category: RECORD, label: "Record field shown as the reference", default: "" },
    recordSubtitleField: { type: "string", category: RECORD, label: "Record field shown after the reference", default: "" },

    // ---- Behaviour ----
    pollSeconds: { type: "number", category: BEHAVIOUR, label: "Refresh while idle every (seconds, 0 = off)", default: "60" },
    watchForNext: { type: "boolean", category: BEHAVIOUR, label: "After completing, watch for the next task", default: true },
    autoOpenNext: { type: "boolean", category: BEHAVIOUR, label: "Open the next task when it arrives", default: true },
    hideOutsideTasks: { type: "boolean", category: BEHAVIOUR, label: "Only show tasks assigned to the signed-in user", default: true },

    // ---- Text (every word the component shows) ----
    textRefresh: { type: "string", category: TEXT, label: "Refresh button", default: "Refresh" },
    textEmpty: { type: "string", category: TEXT, label: "No tasks", default: "You're all caught up. New tasks appear here automatically." },
    textWaiting: { type: "string", category: TEXT, label: "Waiting for the next task (list empty)", default: "Waiting for your next task…" },
    textChooseOutcome: { type: "string", category: TEXT, label: "Outcome dropdown placeholder", default: "Choose an outcome…" },
    textComplete: { type: "string", category: TEXT, label: "Complete button (dropdown style)", default: "Complete" },
    textWorking: { type: "string", category: TEXT, label: "Button while completing", default: "Working…" },
    textOpenForm: { type: "string", category: TEXT, label: "Task form link", default: "Open form ↗" },
    textNoOutcomes: { type: "string", category: TEXT, label: "Task has no outcomes", default: "This task can't be completed here. Use the task form." },
    textCompleting: { type: "string", category: TEXT, label: "Completing message ({name} = task)", default: "Completing \"{name}\"…" },
    textCompleted: { type: "string", category: TEXT, label: "Completed, watching for next", default: "Done. Watching for your next task, this can take a minute…" },
    textCompletedNoWatch: { type: "string", category: TEXT, label: "Completed (not watching)", default: "Done." },
    textNextReady: { type: "string", category: TEXT, label: "Next task arrived", default: "Your next task is ready." },
    textNoNext: { type: "string", category: TEXT, label: "No next task after watching", default: "No new task yet. It will appear here when it's ready." },
    textError: { type: "string", category: TEXT, label: "Completion failed", default: "Couldn't complete the task." },
    textOverdue: { type: "string", category: TEXT, label: "Overdue ({n} = days)", default: "Overdue {n} d" },
    textDueToday: { type: "string", category: TEXT, label: "Due today", default: "Due today" },
    textDueTomorrow: { type: "string", category: TEXT, label: "Due tomorrow", default: "Due tomorrow" },
    textDueIn: { type: "string", category: TEXT, label: "Due in ({n} = days)", default: "Due in {n} d" },
    textNoModel: { type: "string", category: TEXT, label: "Setup message: no model chosen", default: "Task panel: choose a task model in the component's properties." },
    textModelMissing: { type: "string", category: TEXT, label: "Setup message: model not found", default: "Task panel: the chosen task model isn't on this page." }
  },
  nodes: {},
  // Turn on the standard composer tabs (display logic, styles, style variants).
  properties: { context: true, renderConditions: true, styles: true, styleVariantConditions: true }
};

skuidModule.exports = schema;
