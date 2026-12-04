// NX Kit: insight card, attribute schema.
//
// Brings the consulting "action title" to a live dashboard: a sentence written
// as a template ({names} where figures go), filled from figures computed in the
// browser from page models. Up to four figures, each a count, sum, average,
// lowest, highest or percent of rows matching a condition; the difference or
// percent difference between two figures; or the top (or bottom) group by a
// group field with its value and its gap to the average group. Optional big
// figure, Green / Amber / Red status chip, trend against the previous period and
// source line. Layouts: card, banner, or an inline sentence.
// Every word shown is a property. Placeholders are listed on each text property.

const DATA = "Data", FIGURES = "Figures", SENTENCE = "Sentence", BIG = "Big figure", RAG = "Status chip", TREND = "Trend", SOURCE = "Source", TEXT = "Text";

const attr = (x, k, d) => { let v; try { v = x.attr(k); } catch (e) { v = undefined; } return v === undefined || v === null || v === "" ? d : v; };

const KINDS = [
  { value: "aggregate", label: "A number from rows (count, sum, average, lowest, highest, percent)" },
  { value: "top", label: "Top group (the group with the highest number, and that number)" },
  { value: "bottom", label: "Bottom group (the group with the lowest number, and that number)" },
  { value: "difference", label: "Difference between two figures (A minus B)" },
  { value: "percentDifference", label: "Percent difference between two figures ((A minus B) / B)" }
];
const AGGS = [
  { value: "count", label: "Count of rows" }, { value: "sum", label: "Sum" }, { value: "average", label: "Average" },
  { value: "min", label: "Lowest" }, { value: "max", label: "Highest" }, { value: "percent", label: "Percent of rows matching a condition" }
];
const OPS = [
  { value: "", label: "(no condition)" },
  { value: "eq", label: "is" }, { value: "ne", label: "is not" },
  { value: "gt", label: "is more than" }, { value: "ge", label: "is at least" }, { value: "lt", label: "is less than" }, { value: "le", label: "is at most" },
  { value: "contains", label: "contains" }, { value: "blank", label: "is blank" }, { value: "notBlank", label: "is not blank" },
  { value: "isTrue", label: "is true (checked)" }, { value: "isFalse", label: "is false (not checked)" },
  { value: "beforeToday", label: "date is before today (overdue)" }, { value: "todayOrLater", label: "date is today or later" },
  { value: "lastDays", label: "date is in the last N days (value = N)" },
  { value: "thisMonth", label: "date is in this month" }, { value: "thisQuarter", label: "date is in this quarter" },
  { value: "thisYear", label: "date is in this year" }, { value: "lastYear", label: "date is in last year" }
];
const NEEDS_VALUE = ["eq", "ne", "gt", "ge", "lt", "le", "contains", "lastDays"];
const SLOT_PICK = [{ value: "", label: "(choose)" }, { value: "1", label: "Figure 1" }, { value: "2", label: "Figure 2" }, { value: "3", label: "Figure 3" }, { value: "4", label: "Figure 4" }];
const SLOT_OR_NONE = [{ value: "", label: "None" }, { value: "1", label: "Figure 1" }, { value: "2", label: "Figure 2" }, { value: "3", label: "Figure 3" }, { value: "4", label: "Figure 4" }];

// Figure slots: figure 1 is always there; figure n appears once figure n-1 has a name.
// Each property shows only when it applies to the figure's kind and number.
function figures(max) {
  const out = {};
  for (let n = 1; n <= max; n++) {
    const k = p => "fig" + n + p;
    const on = x => n === 1 || !!attr(x, "fig" + (n - 1) + "Name", "");
    const named = x => on(x) && !!attr(x, k("Name"), n === 1 ? "value" : "");
    const kind = x => attr(x, k("Kind"), "aggregate");
    const rowsKind = x => named(x) && ["aggregate", "top", "bottom"].indexOf(kind(x)) >= 0;
    const groupKind = x => named(x) && ["top", "bottom"].indexOf(kind(x)) >= 0;
    const diffKind = x => named(x) && ["difference", "percentDifference"].indexOf(kind(x)) >= 0;
    const agg = x => attr(x, k("Aggregate"), "count");
    const L = t => "Figure " + n + ": " + t;
    out[k("Name")] = { type: "string", category: FIGURES, label: L("name used in the sentence, letters and digits only (for example total, then write {total})"), default: n === 1 ? "value" : "", rebuildBuilderPropsOnChange: true, showInBuilderFunc: on };
    out[k("Kind")] = { type: "picklist", category: FIGURES, label: L("what it is"), default: "aggregate", options: KINDS, rebuildBuilderPropsOnChange: true, showInBuilderFunc: named };
    out[k("Model")] = { type: "model", category: FIGURES, label: L("model (blank = the card's model)"), default: "", showInBuilderFunc: rowsKind };
    out[k("Aggregate")] = { type: "picklist", category: FIGURES, label: L("number"), default: "count", options: AGGS, rebuildBuilderPropsOnChange: true, showInBuilderFunc: rowsKind };
    out[k("ValueField")] = { type: "field", category: FIGURES, label: L("number field"), default: "", showInBuilderFunc: x => rowsKind(x) && ["sum", "average", "min", "max"].indexOf(agg(x)) >= 0 };
    out[k("GroupField")] = { type: "field", category: FIGURES, label: L("group by (for example site)"), default: "", showInBuilderFunc: groupKind };
    out[k("Compare")] = {
      type: "picklist", category: FIGURES, label: L("compare the group with"), default: "all", showInBuilderFunc: groupKind,
      options: [{ value: "all", label: "The average of all groups" }, { value: "others", label: "The average of the other groups" }]
    };
    out[k("FilterField")] = { type: "field", category: FIGURES, label: L("only count rows where this field (optional)"), default: "", rebuildBuilderPropsOnChange: true, showInBuilderFunc: rowsKind };
    out[k("FilterOp")] = { type: "picklist", category: FIGURES, label: L("condition"), default: "", options: OPS, rebuildBuilderPropsOnChange: true, showInBuilderFunc: x => rowsKind(x) && !!attr(x, k("FilterField"), "") };
    out[k("FilterValue")] = { type: "string", category: FIGURES, label: L("condition value"), default: "", showInBuilderFunc: x => rowsKind(x) && !!attr(x, k("FilterField"), "") && NEEDS_VALUE.indexOf(attr(x, k("FilterOp"), "")) >= 0 };
    out[k("MatchField")] = { type: "field", category: FIGURES, label: L("percent: rows where this field"), default: "", rebuildBuilderPropsOnChange: true, showInBuilderFunc: x => rowsKind(x) && agg(x) === "percent" };
    out[k("MatchOp")] = { type: "picklist", category: FIGURES, label: L("percent: condition"), default: "eq", options: OPS.slice(1), rebuildBuilderPropsOnChange: true, showInBuilderFunc: x => rowsKind(x) && agg(x) === "percent" };
    out[k("MatchValue")] = { type: "string", category: FIGURES, label: L("percent: condition value"), default: "", showInBuilderFunc: x => rowsKind(x) && agg(x) === "percent" && NEEDS_VALUE.indexOf(attr(x, k("MatchOp"), "eq")) >= 0 };
    out[k("A")] = { type: "picklist", category: FIGURES, label: L("figure A"), default: "", options: SLOT_PICK, showInBuilderFunc: diffKind };
    out[k("B")] = { type: "picklist", category: FIGURES, label: L("figure B"), default: "", options: SLOT_PICK, showInBuilderFunc: diffKind };
    out[k("Decimals")] = { type: "number", category: FIGURES, label: L("decimal places"), default: "0", showInBuilderFunc: named };
    out[k("Prefix")] = { type: "string", category: FIGURES, label: L("before the number (for example $)"), default: "", showInBuilderFunc: named };
    out[k("Suffix")] = { type: "string", category: FIGURES, label: L("after the number"), default: "", showInBuilderFunc: named };
    out[k("Compact")] = { type: "boolean", category: FIGURES, label: L("short form (12.5K, 3.2M)"), default: false, showInBuilderFunc: named };
  }
  return out;
}

let schema = {
  attributes: {
    // ---- Data ----
    model: { type: "model", category: DATA, label: "Model (figures use it unless they name their own)", required: true },
    asOfDate: { type: "date", category: DATA, label: "Treat this date as today (YYYY-MM-DD, blank = today; for date conditions, the trend and the as-of date)", default: "" },

    // ---- Figures ----
    ...figures(4),
    percentDecimals: { type: "number", category: FIGURES, label: "Percentages: decimal places", default: "0" },

    // ---- Sentence ----
    template: { type: "template", category: SENTENCE, label: "Sentence ({name} for a figure; top and bottom groups also have {name.value}, {name.average}, {name.vsAverage}, {name.direction}, {name.share}, {name.groups}; differences have {name.signed} and {name.direction}; any figure has {name.count})", default: "There are {value} records." },
    layout: {
      type: "picklist", category: SENTENCE, label: "Layout", default: "card",
      options: [{ value: "card", label: "Card" }, { value: "banner", label: "Banner (a full width bar)" }, { value: "inline", label: "Inline sentence (no box)" }]
    },
    headingLevel: {
      type: "picklist", category: SENTENCE, label: "The sentence is a", default: "3",
      options: [{ value: "2", label: "Heading level 2" }, { value: "3", label: "Heading level 3" }, { value: "4", label: "Heading level 4" }, { value: "5", label: "Heading level 5" }, { value: "6", label: "Heading level 6" }, { value: "p", label: "Paragraph (not a heading)" }]
    },
    kicker: { type: "string", category: SENTENCE, label: "Small label above the sentence (optional)", default: "" },
    boldFigures: { type: "boolean", category: SENTENCE, label: "Figures in bold", default: true },
    colourFigures: { type: "boolean", category: SENTENCE, label: "Figures in the primary colour", default: false },

    // ---- Big figure ----
    bigFigure: { type: "picklist", category: BIG, label: "Show this figure large", default: "", options: SLOT_OR_NONE, rebuildBuilderPropsOnChange: true },
    bigLabel: { type: "string", category: BIG, label: "Label under the big figure (the sentence's {names} work here too)", default: "", showInBuilderFunc: x => !!attr(x, "bigFigure", "") },

    // ---- Status chip ----
    ragFigure: { type: "picklist", category: RAG, label: "Status chip from this figure", default: "", options: SLOT_OR_NONE, rebuildBuilderPropsOnChange: true },
    ragDirection: {
      type: "picklist", category: RAG, label: "Good is", default: "lower", showInBuilderFunc: x => !!attr(x, "ragFigure", ""),
      options: [{ value: "lower", label: "Lower (green at or below the green limit)" }, { value: "higher", label: "Higher (green at or above the green limit)" }]
    },
    ragGreen: { type: "number", category: RAG, label: "Green limit (percent figures in percent, 10 = 10%)", default: "0", showInBuilderFunc: x => !!attr(x, "ragFigure", "") },
    ragAmber: { type: "number", category: RAG, label: "Amber limit (beyond it the chip is red)", default: "5", showInBuilderFunc: x => !!attr(x, "ragFigure", "") },

    // ---- Trend ----
    trendFigure: { type: "picklist", category: TREND, label: "Trend line for this figure (a number from rows)", default: "", options: SLOT_OR_NONE, rebuildBuilderPropsOnChange: true },
    trendDateField: { type: "field", category: TREND, label: "Date field that places rows in a period", default: "", showInBuilderFunc: x => !!attr(x, "trendFigure", "") },
    trendPeriod: {
      type: "picklist", category: TREND, label: "Compare", default: "month", showInBuilderFunc: x => !!attr(x, "trendFigure", ""),
      options: [
        { value: "7", label: "Last 7 days with the 7 before" }, { value: "30", label: "Last 30 days with the 30 before" },
        { value: "90", label: "Last 90 days with the 90 before" }, { value: "365", label: "Last 365 days with the 365 before" },
        { value: "month", label: "This month to date with the same days last month" },
        { value: "quarter", label: "This quarter to date with the same days last quarter" },
        { value: "year", label: "This year to date with the same days last year" }
      ]
    },
    trendShow: { type: "picklist", category: TREND, label: "Show the change as", default: "percent", options: [{ value: "percent", label: "Percent" }, { value: "value", label: "Number" }], showInBuilderFunc: x => !!attr(x, "trendFigure", "") },
    trendGood: {
      type: "picklist", category: TREND, label: "A rise is", default: "good", showInBuilderFunc: x => !!attr(x, "trendFigure", ""),
      options: [{ value: "good", label: "Good (green arrow)" }, { value: "bad", label: "Bad (red arrow)" }, { value: "neutral", label: "Neither (grey arrow)" }]
    },

    // ---- Source ----
    source: { type: "string", category: SOURCE, label: "Source (optional)", default: "" },
    showAsOf: { type: "boolean", category: SOURCE, label: "Show the as-of date", default: false },

    // ---- Text ----
    textAbove: { type: "string", category: TEXT, label: "{name.direction}: higher", default: "above" },
    textBelow: { type: "string", category: TEXT, label: "{name.direction}: lower", default: "below" },
    textSame: { type: "string", category: TEXT, label: "{name.direction}: the same", default: "in line with" },
    textRagGreen: { type: "string", category: TEXT, label: "Status chip: green", default: "On track" },
    textRagAmber: { type: "string", category: TEXT, label: "Status chip: amber", default: "Watch" },
    textRagRed: { type: "string", category: TEXT, label: "Status chip: red", default: "Off track" },
    textRagChip: { type: "string", category: TEXT, label: "Status chip text ({status}, {value}; the sentence's {names} work too)", default: "{status}" },
    textRagAria: { type: "string", category: TEXT, label: "Status chip accessible name ({status}, {value})", default: "Status: {status}, {value}" },
    textTrendUp: { type: "string", category: TEXT, label: "Trend: up ({change}, {current}, {previous}, {period})", default: "Up {change} on the previous {period}" },
    textTrendDown: { type: "string", category: TEXT, label: "Trend: down (same placeholders)", default: "Down {change} on the previous {period}" },
    textTrendSame: { type: "string", category: TEXT, label: "Trend: no change (same placeholders)", default: "No change on the previous {period}" },
    textPeriodDays: { type: "string", category: TEXT, label: "Trend period: days ({n})", default: "{n} days" },
    textPeriodMonth: { type: "string", category: TEXT, label: "Trend period: month", default: "month" },
    textPeriodQuarter: { type: "string", category: TEXT, label: "Trend period: quarter", default: "quarter" },
    textPeriodYear: { type: "string", category: TEXT, label: "Trend period: year", default: "year" },
    textSource: { type: "string", category: TEXT, label: "Source line ({source})", default: "Source: {source}" },
    textAsOf: { type: "string", category: TEXT, label: "As-of date ({date})", default: "As of {date}" },
    textBlank: { type: "string", category: TEXT, label: "Top or bottom group: name for blank group values", default: "(blank)" },
    textNoData: { type: "string", category: TEXT, label: "Shown instead of the sentence when a figure has no value", default: "Not enough data yet." },
    textLoading: { type: "string", category: TEXT, label: "Loading", default: "Loading…" },
    textNoModel: { type: "string", category: TEXT, label: "Setup message: no model chosen", default: "Insight card: choose a model in the component's properties." },
    textSetup: { type: "string", category: TEXT, label: "Setup message: a figure is incomplete ({n}, {what})", default: "Insight card: figure {n} needs {what}." },
    textNeedField: { type: "string", category: TEXT, label: "Setup message part: a field", default: "a number field" },
    textNeedGroup: { type: "string", category: TEXT, label: "Setup message part: a group field", default: "a group field" },
    textNeedPair: { type: "string", category: TEXT, label: "Setup message part: figures A and B", default: "figures A and B" },
    textNeedMatch: { type: "string", category: TEXT, label: "Setup message part: the percent condition", default: "the percent condition field" }
  },
  nodes: {},
  properties: { context: true, renderConditions: true, styles: true, styleVariantConditions: true }
};

skuidModule.exports = schema;
