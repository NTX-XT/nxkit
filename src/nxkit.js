// NX Kit: pack entry point.
//
// Publish wraps every file listed under "js" in runtime.json in the SAME
// registerApi name ("pack/<pack>/.skuidDist/runtime"), and the runtime only runs
// the first one. So a multi-component pack lists this single entry file, and it
// loads each component module, which registers itself.
// To add a component: create <comp>.js / .schema.js / .styles.js, add it to
// "components", "schemas" and "styles" in runtime.json, and require it here.

skuidRequire("taskpanel.js");
skuidRequire("processmap.js");
skuidRequire("kpi.js");
skuidRequire("trend.js");
skuidRequire("chips.js");
skuidRequire("timeline.js");
skuidRequire("aisuggest.js");
skuidRequire("roadmap.js");
skuidRequire("actions.js");
skuidRequire("esign.js");
skuidRequire("connect.js");
skuidRequire("stages.js");
skuidRequire("kanban.js");
skuidRequire("comments.js");
skuidRequire("sla.js");
skuidRequire("people.js");
skuidRequire("signature.js");
skuidRequire("scanner.js");
skuidRequire("calendar.js");
skuidRequire("map.js");
skuidRequire("address.js");
skuidRequire("rating.js");
skuidRequire("progress.js");
skuidRequire("docfill.js");
skuidRequire("share.js");
skuidRequire("gallery.js");
skuidRequire("heatmap.js");
skuidRequire("heattable.js");
skuidRequire("treemap.js");
skuidRequire("waterfall.js");
skuidRequire("scorecard.js");
skuidRequire("quadrant.js");
skuidRequire("mekko.js");
skuidRequire("funnel.js");
skuidRequire("benchmark.js");
skuidRequire("insight.js");
