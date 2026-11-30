// NX Kit: Process map viewer, attribute schema.
//
// Shows a process map inside an Apps page (Nintex Processes pages can't be framed).
// Data can be NX Kit process JSON or a map exported from Nintex Processes
// (more-options menu > Export), from a file, a property, or a model field.
//
// NX Kit convention: generic component, every word is a property with a neutral
// default. Numbers take string defaults. Placeholders: {n}, {total}, {name}.

const DATA = "Data", DISPLAY = "Display", BEHAVIOUR = "Behaviour", TEXT = "Text";

let schema = {
  attributes: {
    // ---- Data ----
    sourceType: {
      type: "picklist", category: DATA, label: "Where the map comes from", default: "file",
      options: [
        { value: "file", label: "JSON file (URL, e.g. /files/my-process.json)" },
        { value: "inline", label: "JSON in the property below" },
        { value: "model", label: "JSON field on a model row" }
      ]
    },
    sourceUrl: { type: "string", category: DATA, label: "JSON file URL", default: "" },
    sourceJson: { type: "string", category: DATA, label: "JSON (when the source is this property)", default: "" },
    sourceModel: { type: "model", category: DATA, label: "Model holding the JSON (every row is read)" },
    sourceField: { type: "string", category: DATA, label: "Field holding the JSON", default: "" },
    // Optional: a field whose value becomes the process key (for #links and the Process key property).
    sourceKeyField: { type: "string", category: DATA, label: "Field holding the process key (optional)", default: "" },
    processKey: { type: "string", category: DATA, label: "Show only this process (key or title, optional)", default: "" },
    processesUrl: { type: "string", category: DATA, label: "Link to the published map (use {id} for the process id, optional)", default: "" },

    // ---- Display ----
    display: {
      type: "picklist", category: DISPLAY, label: "Show as", default: "inline",
      options: [{ value: "inline", label: "Inline on the page" }, { value: "panel", label: "Button that opens a side panel" }]
    },
    defaultView: {
      type: "picklist", category: DISPLAY, label: "Default view", default: "swimlanes",
      options: [{ value: "swimlanes", label: "Swimlanes" }, { value: "steps", label: "Steps" }]
    },
    allowViewSwitch: { type: "boolean", category: DISPLAY, label: "Let users switch view", default: true },
    showHeader: { type: "boolean", category: DISPLAY, label: "Show title and objective", default: true },
    showBackground: { type: "boolean", category: DISPLAY, label: "Show background", default: false },
    showTriggers: { type: "boolean", category: DISPLAY, label: "Show triggers and targets", default: true },
    showSystems: { type: "boolean", category: DISPLAY, label: "Show systems on steps", default: true },
    showStepNumbers: { type: "boolean", category: DISPLAY, label: "Swimlanes: show step numbers in boxes", default: true },
    picker: {
      type: "picklist", category: DISPLAY, label: "When there are several processes", default: "tabs",
      options: [{ value: "tabs", label: "Tabs" }, { value: "dropdown", label: "Dropdown" }]
    },
    panelWidth: { type: "string", category: DISPLAY, label: "Side panel width (e.g. 760px or 60vw)", default: "760px" },
    swimlaneSize: {
      type: "picklist", category: DISPLAY, label: "Swimlane size", default: "scroll",
      options: [{ value: "scroll", label: "Full size, scroll sideways" }, { value: "fit", label: "Shrink to fit the width" }]
    },
    laneHeight: { type: "number", category: DISPLAY, label: "Swimlane height (px)", default: "96" },
    columnWidth: { type: "number", category: DISPLAY, label: "Swimlane column width (px)", default: "190" },

    // ---- Behaviour ----
    hashPrefix: { type: "string", category: BEHAVIOUR, label: "Open from links like #<prefix><process key> (optional)", default: "" },
    openLinksInNewTab: { type: "boolean", category: BEHAVIOUR, label: "Open the published map in a new tab", default: true },

    // ---- Text ----
    textOpen: { type: "string", category: TEXT, label: "Panel button", default: "View process map" },
    textClose: { type: "string", category: TEXT, label: "Close panel", default: "Close" },
    textSwimlanes: { type: "string", category: TEXT, label: "Swimlanes view", default: "Swimlanes" },
    textSteps: { type: "string", category: TEXT, label: "Steps view", default: "Steps" },
    textOpenInProcesses: { type: "string", category: TEXT, label: "Link to published map", default: "Open in Nintex Processes ↗" },
    textObjective: { type: "string", category: TEXT, label: "Objective heading", default: "Objective" },
    textBackground: { type: "string", category: TEXT, label: "Background heading", default: "Background" },
    textOwner: { type: "string", category: TEXT, label: "Owner label", default: "Owner" },
    textTriggers: { type: "string", category: TEXT, label: "Triggers heading", default: "Starts when" },
    textTargets: { type: "string", category: TEXT, label: "Targets heading", default: "Targets" },
    textStart: { type: "string", category: TEXT, label: "Start marker", default: "Start" },
    textEnd: { type: "string", category: TEXT, label: "End marker", default: "End" },
    textStepOf: { type: "string", category: TEXT, label: "Step counter ({n}, {total})", default: "Step {n} of {total}" },
    textTasks: { type: "string", category: TEXT, label: "Tasks heading", default: "Tasks" },
    textNotes: { type: "string", category: TEXT, label: "Notes heading", default: "Notes" },
    textSystems: { type: "string", category: TEXT, label: "Systems label", default: "Systems" },
    textRole: { type: "string", category: TEXT, label: "Role label", default: "Who" },
    textClickStep: { type: "string", category: TEXT, label: "Hint under the swimlanes", default: "Select a step to see its tasks and notes." },
    textChoose: { type: "string", category: TEXT, label: "Process dropdown placeholder", default: "Choose a process" },
    textUnassigned: { type: "string", category: TEXT, label: "Lane for steps with no role", default: "Unassigned" },
    textLoading: { type: "string", category: TEXT, label: "Loading", default: "Loading process map…" },
    textNoSource: { type: "string", category: TEXT, label: "Setup message: no source", default: "Process map: set where the map comes from in the component's properties." },
    textBadJson: { type: "string", category: TEXT, label: "Setup message: unreadable data", default: "Process map: the map data couldn't be read. Check that it is valid JSON." },
    textNotFound: { type: "string", category: TEXT, label: "Setup message: process not found ({name})", default: "Process map: no process called \"{name}\" in the data." }
  },
  nodes: {},
  properties: { context: true, renderConditions: true, styles: true, styleVariantConditions: true }
};

skuidModule.exports = schema;
