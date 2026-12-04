# NX Kit component reference

Generated from each component's schema (`src/<component>.schema.js`), so it matches the properties panel in the Apps composer. Properties appear in the panel in these sections. Numbered rows (for example *Column 1*, *Column 2*) appear one at a time: fill in a row and the next one shows.

## Components

- [Workflow task panel](#nx-kit---workflow-task-panel) `<nxkit__taskpanel>`
- [Process map](#nx-kit---process-map) `<nxkit__processmap>`
- [KPI tile](#nx-kit---kpi-tile) `<nxkit__kpi>`
- [Trend chart](#nx-kit---trend-chart) `<nxkit__trend>`
- [Chip filter](#nx-kit---chip-filter) `<nxkit__chips>`
- [Timeline](#nx-kit---timeline) `<nxkit__timeline>`
- [AI suggestion card](#nx-kit---ai-suggestion-card) `<nxkit__aisuggest>`
- [Roadmap](#nx-kit---roadmap) `<nxkit__roadmap>`
- [Action bar](#nx-kit---action-bar) `<nxkit__actions>`
- [eSign launcher](#nx-kit---esign-launcher) `<nxkit__esign>`
- [Connect card](#nx-kit---connect-card) `<nxkit__connect>`
- [Stage tracker](#nx-kit---stage-tracker) `<nxkit__stages>`
- [Kanban board](#nx-kit---kanban-board) `<nxkit__kanban>`
- [Comments thread](#nx-kit---comments-thread) `<nxkit__comments>`
- [SLA countdown](#nx-kit---sla-countdown) `<nxkit__sla>`
- [People](#nx-kit---people) `<nxkit__people>`
- [Signature pad](#nx-kit---signature-pad) `<nxkit__signature>`
- [Barcode scanner](#nx-kit---barcode-scanner) `<nxkit__scanner>`
- [Calendar](#nx-kit---calendar) `<nxkit__calendar>`
- [Map](#nx-kit---map) `<nxkit__map>`
- [Address finder](#nx-kit---address-finder) `<nxkit__address>`
- [Rating](#nx-kit---rating) `<nxkit__rating>`
- [Progress ring](#nx-kit---progress-ring) `<nxkit__progress>`
- [Fill from a document](#nx-kit---fill-from-a-document) `<nxkit__docfill>`
- [Share access](#nx-kit---share-access) `<nxkit__share>`
- [File gallery](#nx-kit---file-gallery) `<nxkit__gallery>`
- [Risk heat map](#nx-kit---risk-heat-map) `<nxkit__heatmap>`
- [Heat table](#nx-kit---heat-table) `<nxkit__heattable>`
- [Treemap](#nx-kit---treemap) `<nxkit__treemap>`
- [Waterfall chart](#nx-kit---waterfall-chart) `<nxkit__waterfall>`
- [Scoring table](#nx-kit---scoring-table) `<nxkit__scorecard>`
- [2x2 matrix](#nx-kit---2x2-matrix) `<nxkit__quadrant>`
- [Mekko chart](#nx-kit---mekko-chart) `<nxkit__mekko>`
- [Funnel](#nx-kit---funnel) `<nxkit__funnel>`
- [Benchmark bars](#nx-kit---benchmark-bars) `<nxkit__benchmark>`
- [Insight card](#nx-kit---insight-card) `<nxkit__insight>`

## NX Kit - Workflow task panel

XML tag: `<nxkit__taskpanel/>`

NX Kit: Workflow task panel, attribute schema. The Apps composer builds the component's property panel from this schema: `category` groups properties into sections, `label` is the friendly name, `picklist` renders a dropdown, `model` a model picker, `boolean` a checkbox. Numbers take string defaults (a numeric default breaks the composer's text box). NX Kit convention: the component is generic. Every word it shows is a property with a neutral default, so builders can rename or translate anything without code. Placeholders in text properties: {n} = a number, {name} = the task name.

**Required to start:** Task model (Workflow > Tasks)

### Data

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Task model (Workflow > Tasks) | `model` | model |  | Required |
| Only tasks from workflow (exact name, optional) | `workflowName` | string |  |  |

### Display

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Heading (leave empty to hide) | `title` | string | `My tasks` |  |
| Show task count | `showCount` | boolean | `true` |  |
| Show refresh button | `showRefresh` | boolean | `true` |  |
| Show workflow name under each task | `showWorkflowName` | boolean | `true` |  |
| Show task description when opened | `showDescription` | boolean | `true` |  |
| Show link to the task form | `showFormLink` | boolean | `true` |  |
| Outcome style | `outcomeStyle` | choice: Buttons (dropdown when more than 4), Dropdown | `buttons` |  |
| Primary outcome {n} (none = the first outcome) (rows 1 to 3) | `primary{n}Outcome` | string |  |  |
| Sort tasks by | `sortBy` | choice: Due date, soonest first, Newest first, Name | `due` |  |
| Highlight as due soon within (days) | `soonDays` | number | `2` |  |
| Maximum list height before scrolling (e.g. 480px) | `maxHeight` | string |  |  |

### Record link

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Record model id (optional) | `recordModel` | string |  |  |
| Record field holding the workflow instance id | `recordInstanceField` | string | `workflowInstanceId` |  |
| Record field shown as the reference | `recordTitleField` | string |  |  |
| Record field shown after the reference | `recordSubtitleField` | string |  |  |

### Behaviour

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Refresh while idle every (seconds, 0 = off) | `pollSeconds` | number | `60` |  |
| After completing, watch for the next task | `watchForNext` | boolean | `true` |  |
| Open the next task when it arrives | `autoOpenNext` | boolean | `true` |  |
| Only show tasks assigned to the signed-in user | `hideOutsideTasks` | boolean | `true` |  |

### Text

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Refresh button | `textRefresh` | string | `Refresh` |  |
| No tasks | `textEmpty` | string | `You're all caught up. New tasks appear here automatically.` |  |
| Waiting for the next task (list empty) | `textWaiting` | string | `Waiting for your next task…` |  |
| Outcome dropdown placeholder | `textChooseOutcome` | string | `Choose an outcome…` |  |
| Complete button (dropdown style) | `textComplete` | string | `Complete` |  |
| Button while completing | `textWorking` | string | `Working…` |  |
| Task form link | `textOpenForm` | string | `Open form ↗` |  |
| Task has no outcomes | `textNoOutcomes` | string | `This task can't be completed here. Use the task form.` |  |
| Completing message ({name} = task) | `textCompleting` | string | `Completing "{name}"…` |  |
| Completed, watching for next | `textCompleted` | string | `Done. Watching for your next task, this can take a minute…` |  |
| Completed (not watching) | `textCompletedNoWatch` | string | `Done.` |  |
| Next task arrived | `textNextReady` | string | `Your next task is ready.` |  |
| No next task after watching | `textNoNext` | string | `No new task yet. It will appear here when it's ready.` |  |
| Completion failed | `textError` | string | `Couldn't complete the task.` |  |
| Overdue ({n} = days) | `textOverdue` | string | `Overdue {n} d` |  |
| Due today | `textDueToday` | string | `Due today` |  |
| Due tomorrow | `textDueTomorrow` | string | `Due tomorrow` |  |
| Due in ({n} = days) | `textDueIn` | string | `Due in {n} d` |  |
| Setup message: no model chosen | `textNoModel` | string | `Task panel: choose a task model in the component's properties.` |  |
| Setup message: model not found | `textModelMissing` | string | `Task panel: the chosen task model isn't on this page.` |  |


## NX Kit - Process map

XML tag: `<nxkit__processmap/>`

NX Kit: Process map viewer, attribute schema. Shows a process map inside an Apps page (Nintex Processes pages can't be framed). Data can be NX Kit process JSON or a map exported from Nintex Processes (more-options menu > Export), from a file, a property, or a model field. NX Kit convention: generic component, every word is a property with a neutral default. Numbers take string defaults. Placeholders: {n}, {total}, {name}.

**Required to start:** nothing

### Data

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Where the map comes from | `sourceType` | choice: JSON file (URL, e.g. /files/my-process.json), JSON in the property below, JSON field on a model row | `file` |  |
| JSON file URL | `sourceUrl` | string |  |  |
| JSON (when the source is this property) | `sourceJson` | string |  |  |
| Model holding the JSON (every row is read) | `sourceModel` | model |  |  |
| Field holding the JSON | `sourceField` | string |  |  |
| Field holding the process key (optional) | `sourceKeyField` | string |  |  |
| Show only this process (key or title, optional) | `processKey` | string |  |  |
| Link to the published map (use {id} for the process id, optional) | `processesUrl` | string |  |  |

### Display

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Show as | `display` | choice: Inline on the page, Button that opens a side panel | `inline` |  |
| Default view | `defaultView` | choice: Swimlanes, Steps | `swimlanes` |  |
| Let users switch view | `allowViewSwitch` | boolean | `true` |  |
| Show title and objective | `showHeader` | boolean | `true` |  |
| Show background | `showBackground` | boolean | `false` |  |
| Show triggers and targets | `showTriggers` | boolean | `true` |  |
| Show systems on steps | `showSystems` | boolean | `true` |  |
| Swimlanes: show step numbers in boxes | `showStepNumbers` | boolean | `true` |  |
| When there are several processes | `picker` | choice: Tabs, Dropdown | `tabs` |  |
| Side panel width (e.g. 760px or 60vw) | `panelWidth` | string | `760px` |  |
| Swimlane size | `swimlaneSize` | choice: Full size, scroll sideways, Shrink to fit the width | `scroll` |  |
| Swimlane height (px) | `laneHeight` | number | `96` |  |
| Swimlane column width (px) | `columnWidth` | number | `190` |  |

### Behaviour

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Open from links like #<prefix><process key> (optional) | `hashPrefix` | string |  |  |
| Open the published map in a new tab | `openLinksInNewTab` | boolean | `true` |  |

### Text

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Panel button | `textOpen` | string | `View process map` |  |
| Close panel | `textClose` | string | `Close` |  |
| Swimlanes view | `textSwimlanes` | string | `Swimlanes` |  |
| Steps view | `textSteps` | string | `Steps` |  |
| Link to published map | `textOpenInProcesses` | string | `Open in Nintex Processes ↗` |  |
| Objective heading | `textObjective` | string | `Objective` |  |
| Background heading | `textBackground` | string | `Background` |  |
| Owner label | `textOwner` | string | `Owner` |  |
| Triggers heading | `textTriggers` | string | `Starts when` |  |
| Targets heading | `textTargets` | string | `Targets` |  |
| Start marker | `textStart` | string | `Start` |  |
| End marker | `textEnd` | string | `End` |  |
| Step counter ({n}, {total}) | `textStepOf` | string | `Step {n} of {total}` |  |
| Tasks heading | `textTasks` | string | `Tasks` |  |
| Notes heading | `textNotes` | string | `Notes` |  |
| Systems label | `textSystems` | string | `Systems` |  |
| Role label | `textRole` | string | `Who` |  |
| Hint under the swimlanes | `textClickStep` | string | `Select a step to see its tasks and notes.` |  |
| Process dropdown placeholder | `textChoose` | string | `Choose a process` |  |
| Lane for steps with no role | `textUnassigned` | string | `Unassigned` |  |
| Loading | `textLoading` | string | `Loading process map…` |  |
| Setup message: no source | `textNoSource` | string | `Process map: set where the map comes from in the component's properties.` |  |
| Setup message: unreadable data | `textBadJson` | string | `Process map: the map data couldn't be read. Check that it is valid JSON.` |  |
| Setup message: process not found ({name}) | `textNotFound` | string | `Process map: no process called "{name}" in the data.` |  |


## NX Kit - KPI tile

XML tag: `<nxkit__kpi/>`

NX Kit: KPI tile, attribute schema. Counts (or sums) the rows of any page model in the browser, with date logic that Tables model conditions can't do: overdue, due within N days, closed or opened in the last N days. Respects the model's active conditions, so chip filters and other filters change the number. Every word shown is a property. Placeholders: {n} = days, {value} = the number.

**Required to start:** Model to count

### Data

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Model to count | `model` | model |  | Required |
| Status field (optional) | `statusField` | field |  |  |
| Open: status value {n} (rows 1 to 6) | `open{n}Value` | string |  |  |
| Closed: status value {n} (rows 1 to 6) | `closed{n}Value` | string |  |  |
| Opened date field | `openedDateField` | field |  |  |
| Due date field | `dueDateField` | field |  |  |
| Closed date field | `closedDateField` | field |  |  |
| Sum this number field instead of counting rows (optional) | `valueField` | field |  |  |

### Rule

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| What to count | `mode` | choice: All rows, Open (status is an open value), Overdue (open and past due), Due within the next N days (open), Opened in the last N days, Closed in the last N days | `count` |  |
| N days | `days` | number | `30` |  |
| Count as of this date (YYYY-MM-DD, blank = today) | `asOfDate` | date |  |  |
| Compare with the previous N days (opened/closed modes) | `showDelta` | boolean | `false` |  |

### Display

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Label | `label` | string | `Records` |  |
| Caption under the number ({n} = days, blank to hide) | `caption` | string |  |  |
| Number format | `format` | choice: Number, Currency, Percent of all rows | `number` |  |
| Currency code (for currency format) | `currency` | string | `USD` |  |
| Decimal places | `decimals` | number | `0` |  |
| Target (optional, colours the number) | `target` | string |  |  |
| Good when the number is | `goodDirection` | choice: No colour, At or above target, At or below target | `none` |  |
| Publish this event when clicked (optional) | `clickEvent` | string |  |  |

### Text

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Change up ({value}) | `textDeltaUp` | string | `▲ {value} vs previous {n} days` |  |
| Change down ({value}) | `textDeltaDown` | string | `▼ {value} vs previous {n} days` |  |
| No change | `textDeltaSame` | string | `Same as previous {n} days` |  |
| Loading | `textLoading` | string | `…` |  |
| Setup message: no model chosen | `textNoModel` | string | `KPI tile: choose a model in the component's properties.` |  |
| Setup message: a field is missing for this rule | `textNeedField` | string | `KPI tile: this rule needs the {name} field.` |  |


## NX Kit - Trend chart

XML tag: `<nxkit__trend/>`

NX Kit: trend chart, attribute schema. Buckets the rows of any page model by week, month or quarter in the browser (Tables can't group by calendar month), and draws one or two date series (e.g. opened vs closed) or one series split by a field. Respects the model's active conditions, so filters change the chart. Chart types: line, bars side by side, stacked bars, 100% stacked bars, area, stacked area, and combo (bars plus a line with an optional second axis). Bars can run horizontally. Decorators: a growth (CAGR) arrow, a difference arrow, a target line, an average line, value labels and stack totals. Select a bar or point to filter another model or list its rows. Select a legend item to hide or show a series. Placeholders: {q} quarter number, {yyyy} year, {yy} short year, {mon} month name, {month} full month name, {d} day of month.

**Required to start:** Model

### Data

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Model | `model` | model |  | Required |
| Date field for the first series | `dateField` | field |  |  |
| Sum this number field instead of counting rows (optional) | `valueField` | field |  |  |
| With a number field: combine the values in a period by | `valueAggregate` | choice: Sum, Average, Minimum, Maximum | `sum` |  |
| Group by | `bucket` | choice: Week, Month, Quarter | `month` |  |
| How many periods to show | `periods` | number | `12` |  |
| Last period contains this date (YYYY-MM-DD, blank = today) | `asOfDate` | date |  |  |
| Weeks start on | `weekStartsOn` | choice: Monday, Sunday | `1` |  |

### Series

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| First series name | `series1Label` | string | `Records` |  |
| Second series date field (optional, e.g. closed date) | `series2DateField` | field |  |  |
| Second series name | `series2Label` | string | `Second series` |  |
| Or split the first series by this field (optional) | `splitField` | field |  |  |
| Most split values to show (the rest are grouped; up to 10) | `maxSplits` | number | `5` |  |
| Series colours | `seriesColours` | choice: In the order the series are drawn, Fixed by series name (a value keeps its colour when filters change) | `order` |  |
| Fixed order: series {n} (a split value; listed series come first, in this order) (rows 1 to 10) | `order{n}Value` | string |  |  |
| Fixed order: series {n} colour (blank = automatic) (rows 1 to 10) | `order{n}Colour` | choice: Automatic, Primary, Success (green), Warning (amber), Error (red), Orange, Neutral (grey) |  |  |

### Combo line

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Combo: line series name | `lineLabel` | string | `Line` |  |
| Combo: line number field (blank = count rows) | `lineValueField` | field |  |  |
| Combo: combine the line's values in a period by | `lineAggregate` | choice: Sum, Average, Minimum, Maximum | `average` |  |
| Combo: line date field (blank = the first series date field) | `lineDateField` | field |  |  |
| Combo: line axis | `lineAxis` | choice: Its own axis on the right, The same axis as the bars | `right` |  |
| Combo: several bar series are drawn | `comboBars` | choice: Side by side, Stacked | `side` |  |
| Combo: line value prefix (for example $) | `linePrefix` | string |  |  |
| Combo: line value suffix | `lineSuffix` | string |  |  |
| Combo: line decimal places (blank = automatic) | `lineDecimals` | string |  |  |
| Combo: right axis title (optional) | `lineAxisTitle` | string |  |  |

### Display

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Heading (blank to hide) | `title` | string |  |  |
| Chart type | `chartType` | choice: Line, Bars, Stacked bars, 100% stacked bars, Area, Stacked area, Combo (bars and a line) | `line` |  |
| Horizontal bars (periods down the side) | `horizontal` | boolean | `false` |  |
| Chart height (px) | `height` | number | `240` |  |
| Drawing size | `sizing` | choice: Scale the drawing to the width (text grows and shrinks with it), Fit the width (text keeps its size; labels thin out or tilt when narrow) | `scale` |  |
| Value axis title (optional) | `axisTitle` | string |  |  |
| Show legend | `showLegend` | boolean | `true` |  |
| Legend items show and hide their series when selected | `legendToggle` | boolean | `true` |  |
| Show the last value of each series | `showValues` | boolean | `true` |  |

### Numbers

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Value prefix (for example $) | `valuePrefix` | string |  |  |
| Value suffix (for example h) | `valueSuffix` | string |  |  |
| Decimal places (blank = automatic) | `decimals` | string |  |  |
| Compact numbers (1.2K, 3.4M) | `compact` | boolean | `false` |  |

### Decorators

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Value labels on bars and points | `valueLabels` | choice: None, All (labels that would overlap are left out), Last period only, Highest and lowest only | `none` |  |
| Total above each stack (stacked bars) | `totalLabels` | boolean | `false` |  |
| Growth arrow between two periods | `growthArrow` | choice: None, Compound annual growth rate (CAGR), Compound growth per period, Total change in percent | `none` |  |
| Growth arrow: from period number (1 = the first shown; blank = first) | `growthFrom` | string |  |  |
| Growth arrow: to period number (blank = the last) | `growthTo` | string |  |  |
| Difference arrow between two periods | `diffArrow` | boolean | `false` |  |
| Difference arrow: from period number (blank = the one before the last) | `diffFrom` | string |  |  |
| Difference arrow: to period number (blank = the last) | `diffTo` | string |  |  |
| Target line at this number (optional) | `refValue` | string |  |  |
| Or take the target from a model (optional; its first row) | `refModel` | model |  |  |
| Target model: field with the target number | `refField` | string |  |  |
| Target line colour | `refColour` | choice: Primary, Success (green), Warning (amber), Error (red), Orange, Neutral (grey) | `error` |  |
| Average line | `showAverage` | boolean | `false` |  |

### Behaviour

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Filter this model when a bar or point is selected (optional) | `targetModel` | model |  |  |
| Filtered model: its field for the first series date (blank = same name) | `targetDateField` | string |  |  |
| Filtered model: its field for the second series date (blank = same name) | `targetDate2Field` | string |  |  |
| Filtered model: its field for the split values (blank = same name) | `targetSplitField` | string |  |  |
| Selecting a bar or point picks | `clickSelects` | choice: That period and series, The whole period | `segment` |  |
| List the selected rows underneath | `listRows` | boolean | `false` |  |
| List: title field | `titleField` | field |  |  |
| List: detail field (optional) | `detailField` | field |  |  |
| List: most rows to show | `listMax` | number | `25` |  |
| Publish this event when a selection is made or cleared (optional) | `clickEvent` | string |  |  |

### Text

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Week label | `textWeek` | string | `{d} {mon}` |  |
| Month label | `textMonth` | string | `{mon} {yy}` |  |
| Quarter label | `textQuarter` | string | `Q{q} {yy}` |  |
| Week in full (accessible names and selection) | `textWeekFull` | string | `Week of {d} {month} {yyyy}` |  |
| Month in full | `textMonthFull` | string | `{month} {yyyy}` |  |
| Quarter in full | `textQuarterFull` | string | `Q{q} {yyyy}` |  |
| Name for grouped split values | `textOther` | string | `Other` |  |
| Name for blank split values | `textBlank` | string | `(blank)` |  |
| One row is called | `textSingular` | string | `record` |  |
| Several rows are called | `textPlural` | string | `records` |  |
| A counted value ({n}, {noun}) | `textCount` | string | `{n} {noun}` |  |
| Bar or point accessible name ({period}, {series}, {value}) | `textPoint` | string | `{period}, {series}, {value}` |  |
| Percent ({n}) | `textPercent` | string | `{n}%` |  |
| Value with its share on 100% bars ({value}, {pct}) | `textShare` | string | `{value} ({pct})` |  |
| Growth arrow: CAGR ({rate}) | `textGrowthCagr` | string | `CAGR {rate}` |  |
| Growth arrow: per period ({rate}) | `textGrowthPeriod` | string | `{rate} per period` |  |
| Growth arrow: total change ({rate}) | `textGrowthTotal` | string | `{rate}` |  |
| Difference arrow ({diff}, {pct}) | `textDiff` | string | `{diff} ({pct})` |  |
| Difference arrow from zero ({diff}) | `textDiffNoBase` | string | `{diff}` |  |
| Target line label ({value}) | `textRef` | string | `Target {value}` |  |
| Average line label ({value}) | `textAverage` | string | `Average {value}` |  |
| Total (stack totals and whole-period selections) | `textTotal` | string | `Total` |  |
| Legend item hint ({series}) | `textLegendHint` | string | `Show or hide {series}` |  |
| Selection heading ({period}, {series}, {value}) | `textSelected` | string | `{period}, {series}: {value}` |  |
| Heading when another model is filtered (same placeholders) | `textFiltered` | string | `Showing {period}, {series}` |  |
| Clear link | `textClear` | string | `Clear` |  |
| Nothing in the selection | `textNone` | string | `Nothing in this selection.` |  |
| More rows than the list shows ({n}) | `textMore` | string | `and {n} more` |  |
| Row without a title | `textUntitled` | string | `(untitled)` |  |
| A grouped or blank series cannot filter another model | `textNoFilter` | string | `This series groups several values, so only the period is filtered.` |  |
| Filter failed | `textError` | string | `Couldn't filter the table.` |  |
| No data | `textEmpty` | string | `Nothing to show for this period.` |  |
| Setup message: no model chosen | `textNoModel` | string | `Trend chart: choose a model in the component's properties.` |  |
| Setup message: no date field | `textNoDate` | string | `Trend chart: set the date field in the component's properties.` |  |


## NX Kit - Chip filter

XML tag: `<nxkit__chips/>`

NX Kit: chip filter bar, attribute schema. One chip per value of a field. Clicking a chip filters one or more models on the server (it adds its own model condition, so nothing needs setting up on the model) and re-queries them; the "All" chip clears the filter. Works on any field type, including plain text fields that the stock filter can't list. Single choice: the Tables connection doesn't accept multi-value conditions.

**Required to start:** Model to filter

### Data

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Model to filter | `model` | model |  | Required |
| Also filter model {n} (rows 1 to 4) | `also{n}Model` | model |  |  |
| Also filter model {n}: its field name (blank = same name) (rows 1 to 4) | `also{n}Field` | string |  |  |
| Field to filter on | `field` | field |  |  |
| Chip {n}: value (none = the values found in the data) (rows 1 to 10) | `chip{n}Value` | string |  |  |
| Order of values found in the data | `sortValues` | choice: Most rows first, Alphabetical | `count` |  |
| Most chips to show | `maxChips` | number | `12` |  |
| Use this existing model condition (optional) | `conditionName` | string |  |  |
| Start with this value selected (optional) | `initialValue` | string |  |  |

### Display

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Show the All chip | `showAll` | boolean | `true` |  |
| Show row counts on chips | `showCounts` | boolean | `true` |  |
| Label before the chips (blank to hide) | `label` | string |  |  |

### Text

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| All chip | `textAll` | string | `All` |  |
| Name for blank values | `textBlank` | string | `(blank)` |  |
| Setup message: no model chosen | `textNoModel` | string | `Chip filter: choose a model in the component's properties.` |  |
| Setup message: no field | `textNoField` | string | `Chip filter: set the field to filter on.` |  |
| Filter failed | `textError` | string | `Couldn't apply the filter.` |  |


## NX Kit - Timeline

XML tag: `<nxkit__timeline/>`

NX Kit: timeline, attribute schema. Draws the rows of any page model as a timeline: an audit log, task history, comments, status changes. Five layouts (vertical rail, alternating, cards, compact list, horizontal strip) plus style variants, all coloured from the page's design system. Event types map to a colour and an icon by property, so "Approved" can be green with a tick and "Rejected" red with a cross. Placeholders: {n} = a number.

**Required to start:** Events model

### Data

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Events model | `model` | model |  | Required |
| Date or date-time field | `dateField` | field |  |  |
| Title field | `titleField` | field |  |  |
| Detail field (optional) | `detailField` | field |  |  |
| Who field (optional) | `actorField` | field |  |  |
| Event type field (optional, drives colour and icon) | `typeField` | field |  |  |
| Link field (optional, makes the title a link) | `linkField` | field |  |  |
| Order | `order` | choice: Newest first, Oldest first | `newest` |  |

### Display

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Event type {n}: value (rows 1 to 8) | `type{n}Value` | string |  |  |
| Event type {n}: colour (rows 1 to 8) | `type{n}Colour` | choice: Default, Primary, Success (green), Warning (amber), Error (red), Neutral (grey) |  |  |
| Event type {n}: icon (a character or emoji, optional) (rows 1 to 8) | `type{n}Icon` | string |  |  |
| Layout | `layout` | choice: Vertical rail, Alternating, either side of a centre line, Cards with a coloured edge, Compact list, Horizontal strip (scrolls sideways) | `vertical` |  |
| Date format | `dateFormat` | choice: Relative (2 h ago), Date, Date and time | `datetime` |  |
| Group under day headings (vertical, cards, compact) | `groupByDay` | boolean | `false` |  |
| Heading (blank to hide) | `title` | string |  |  |
| Show who | `showActor` | boolean | `true` |  |
| Show detail | `showDetail` | boolean | `true` |  |
| Show icons in the markers | `showIcons` | boolean | `true` |  |
| Show this many, then a "show more" link (0 = all) | `collapseAfter` | number | `0` |  |
| Maximum height before scrolling (e.g. 480px, blank = none) | `maxHeight` | string |  |  |

### Event types

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Colour for other types | `defaultColour` | choice: Primary, Success, Warning, Error, Neutral | `primary` |  |
| Icon for other types (blank = dot) | `defaultIcon` | string |  |  |

### Text

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| No events | `textEmpty` | string | `Nothing has happened yet.` |  |
| Show more ({n} = hidden) | `textShowMore` | string | `Show {n} more` |  |
| Show less | `textShowLess` | string | `Show less` |  |
| Who prefix | `textBy` | string | `by` |  |
| Just now | `textJustNow` | string | `Just now` |  |
| Minutes ago ({n}) | `textMinutesAgo` | string | `{n} min ago` |  |
| Hours ago ({n}) | `textHoursAgo` | string | `{n} h ago` |  |
| Days ago ({n}) | `textDaysAgo` | string | `{n} d ago` |  |
| Day heading: today | `textToday` | string | `Today` |  |
| Day heading: yesterday | `textYesterday` | string | `Yesterday` |  |
| Setup message: no model | `textNoModel` | string | `Timeline: choose an events model in the component's properties.` |  |
| Setup message: fields missing | `textNoFields` | string | `Timeline: set the date and title fields.` |  |


## NX Kit - AI suggestion card

XML tag: `<nxkit__aisuggest/>`

NX Kit: AI suggestion card, attribute schema. Human-in-the-loop display for an AI result stored on a record (for example an agentflow's output written back to a table): the suggestion, a confidence meter, the reasoning, an alternative and similar records. "Use this" writes the value into a field on the record; the user still saves (or turn on save). Reads the model's first row, so use a model filtered to one record. Placeholders: {pct} = confidence as a percent, {value} = a suggested value.

**Required to start:** Record model (first row is used)

### Data

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Record model (first row is used) | `model` | model |  | Required |
| Suggestion field | `suggestionField` | field |  |  |
| Alternative field (optional) | `alternativeField` | field |  |  |
| Confidence field (0 to 1, or 0 to 100) | `confidenceField` | field |  |  |
| Reasoning field (optional) | `rationaleField` | field |  |  |
| Similar records field, comma separated (optional) | `similarField` | field |  |  |
| Field that "Use this" writes to | `targetField` | field |  |  |
| Link for a similar record ({value} = its id, blank = no link) | `similarLink` | string |  |  |

### Display

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Heading | `title` | string | `Suggestion` |  |
| High confidence from (0 to 1) | `highThreshold` | number | `0.75` |  |
| Low confidence below (0 to 1) | `lowThreshold` | number | `0.4` |  |
| Show the reasoning | `showRationale` | boolean | `true` |  |
| Show the alternative | `showAlternative` | boolean | `true` |  |
| Show similar records | `showSimilar` | boolean | `true` |  |
| Hide when there is no suggestion | `hideWhenEmpty` | boolean | `false` |  |

### Behaviour

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Save the record when a suggestion is used | `saveOnUse` | boolean | `false` |  |
| Show the "Use" buttons | `allowUse` | boolean | `true` |  |

### Text

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Confidence ({pct}) | `textConfidence` | string | `{pct}% confident` |  |
| High confidence note | `textHigh` | string | `High confidence` |  |
| Medium confidence note | `textMedium` | string | `Worth a quick check` |  |
| Low confidence note | `textLow` | string | `Low confidence: check before using` |  |
| Reasoning heading | `textRationale` | string | `Why` |  |
| Alternative heading | `textAlternative` | string | `Alternative` |  |
| Similar records heading | `textSimilar` | string | `Similar records` |  |
| Use button | `textUse` | string | `Use this` |  |
| Use alternative button ({value}) | `textUseAlt` | string | `Use {value} instead` |  |
| Already in use ({value}) | `textInUse` | string | `In use: {value}` |  |
| Applied, not saved | `textApplied` | string | `Applied. Save the record to keep it.` |  |
| Applied and saved | `textSaved` | string | `Applied and saved.` |  |
| Couldn't apply | `textError` | string | `Couldn't apply the suggestion.` |  |
| No suggestion | `textEmpty` | string | `No suggestion yet.` |  |
| Setup message: no model | `textNoModel` | string | `AI suggestion: choose a record model in the component's properties.` |  |
| Setup message: no suggestion field | `textNoField` | string | `AI suggestion: set the suggestion field.` |  |


## NX Kit - Roadmap

XML tag: `<nxkit__roadmap/>`

NX Kit: roadmap, attribute schema. Slide-style views of any page model, for the kind of picture you'd put on a roadmap slide or a company history slide: - Roadmap: periods across (months, quarters, halves or years, financial years supported) or value columns such as Now, Next, Later; optional lanes down; items span from their start to their end period; today is marked. - History: a line across the middle, a big year or period label at each milestone, cards alternating above and below, optional images. - Gantt: one row per item with a task list on the left, grouped under lane headers, bars from start to end on a day, week, month or quarter scale, progress, milestones, planned (baseline) dates and finish-to-start dependency arrows. Gantt charts read best with 15 to 18 tasks; with more, groups start collapsed and the chart scrolls. Status maps to a colour and an icon by property. Themes change the shapes (chevrons, pills, Gantt bars, metro line, badges...); the palette is the page's design system by default, or a built-in set for a slide that needs to stand apart. Placeholders: period labels take {q} {h} {mmm} {yyyy} {yy}.

**Required to start:** Items model

### Data

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Items model | `model` | model |  | Required |
| Title field | `titleField` | field |  |  |
| Date or start date field | `dateField` | field |  |  |
| End date field (optional, items span to it) | `endDateField` | field |  |  |
| Status or type field (optional, drives colour and icon) | `statusField` | field |  |  |
| Lane field (optional, roadmap swimlanes) | `laneField` | field |  |  |
| Column field (optional, columns by value such as Now, Next, Later, instead of dates) | `columnField` | field |  |  |
| Detail field (optional) | `detailField` | field |  |  |
| Owner field (optional) | `ownerField` | field |  |  |
| Image URL field (optional, history layout) | `imageField` | field |  |  |
| Link field (optional, makes the title a link) | `linkField` | field |  |  |
| Gantt: percent complete field (optional, 0 to 100, or 0 to 1) | `progressField` | field |  |  |
| Gantt: percent complete values run from | `progressScale` | choice: Work it out from the data (0 to 1 when every value is between 0 and 1), 0 to 1 (0.5 is half done), 0 to 100 (50 is half done) | `auto` |  |
| Gantt: milestone field (optional, a yes or true value draws a diamond; items with no end date, or ending the day they start, are milestones too) | `milestoneField` | field |  |  |
| Gantt: key field that dependencies and parents refer to (optional, blank = title field) | `keyField` | field |  |  |
| Gantt: depends on field (optional, the key of the item that must finish first; several separated by semicolons) | `dependsOnField` | field |  |  |
| Gantt: parent field (optional, the key of a parent item; the item is indented under it) | `parentField` | field |  |  |
| Gantt: planned start field (optional, baseline drawn under the bar) | `plannedStartField` | field |  |  |
| Gantt: planned end field (optional, baseline) | `plannedEndField` | field |  |  |

### Theme

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Roadmap theme | `roadmapTheme` | choice: Standard (tinted cards, coloured edge), Blocks (solid colour), Chevron (arrows), Pill (one line, rounded), Outline, Gantt bars (label above a thin bar), Midnight (dark slide) | `standard` |  |
| History theme | `historyTheme` | choice: Standard (cards either side of a line), Metro line (coloured line, ring stops), Badges (year inside a large circle), Header cards (year in a coloured card header), Minimal (dots and text), Midnight (dark slide) | `standard` |  |
| Palette | `palette` | choice: Page design system, Ocean, Sunset, Forest, Vivid, Pastel, Mono | `ds` |  |

### Display

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Status {n}: value (rows 1 to 8) | `status{n}Value` | string |  |  |
| Status {n}: colour (rows 1 to 8) | `status{n}Colour` | choice: Default, Primary, Success (green), Warning (amber), Error (red), Neutral (grey) |  |  |
| Status {n}: icon (a character or emoji, optional) (rows 1 to 8) | `status{n}Icon` | string |  |  |
| Layout | `layout` | choice: Roadmap (periods across, lanes down), History (big labels, milestones either side of a line), Gantt (task list and bars, dependencies, progress) | `roadmap` |  |
| Heading (blank to hide) | `title` | string |  |  |
| Roadmap: show dates on items | `showDates` | boolean | `true` |  |
| Show the status | `showStatus` | boolean | `true` |  |
| Show detail | `showDetail` | boolean | `true` |  |
| Show owner | `showOwner` | boolean | `true` |  |
| History: show icons in the markers | `showIcons` | boolean | `true` |  |
| Roadmap: mark today | `showToday` | boolean | `true` |  |
| Roadmap: column minimum width | `columnMinWidth` | string | `140px` |  |
| Lane {n} (in this order; none = as found) (rows 1 to 8) | `lane{n}Value` | string |  |  |
| Lane {n}: colour (Gantt coloured by lane) (rows 1 to 8) | `lane{n}Colour` | choice: Default, Primary, Success (green), Warning (amber), Error (red), Neutral (grey) |  |  |
| Roadmap: column order when columns come from a field | `columnOrder` | string | `Now, Next, Later` |  |
| History: label | `historyLabel` | choice: Year, Period (uses Period), Full date | `year` |  |
| History: alternate above and below the line | `alternate` | boolean | `true` |  |
| History: milestone width | `itemWidth` | string | `220px` |  |

### Status colours

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Colour for other statuses | `defaultColour` | choice: Primary, Success, Warning, Error, Neutral | `primary` |  |
| Icon for other statuses (blank = dot) | `defaultIcon` | string |  |  |

### Periods

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Period | `period` | choice: Month, Quarter, Half year, Year | `quarter` |  |
| Financial year starts in month (1 = January); the year is named for the year it ends in | `fiscalYearStart` | number | `1` |  |
| Time range | `rangeMode` | choice: From the earliest to the latest item, Between the two dates below | `items` |  |
| Starts on | `rangeFrom` | date |  |  |
| Ends on | `rangeTo` | date |  |  |

### Gantt

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Gantt: time scale | `ganttScale` | choice: Automatic (days for a few weeks, weeks for a few months, months for a year or two), Days, Weeks, Months, Quarters | `auto` |  |
| Gantt: colour bars by | `ganttColourBy` | choice: Status (status colours), Lane (one colour per lane; four or five lanes read best) | `status` |  |
| Gantt: group items under lane headers (needs the lane field) | `ganttGroups` | boolean | `true` |  |
| Gantt: order of items | `ganttOrder` | choice: By start date, As the model returns them | `start` |  |
| Gantt: start with lanes collapsed (all but the first) above this many items (15 to 18 read best; 0 = never) | `ganttCollapseAbove` | number | `18` |  |
| Gantt: scroll vertically beyond this height in px (0 = never; headings stay in view) | `maxHeight` | number | `520` |  |
| Gantt: task name column width in px | `ganttListWidth` | number | `220` |  |
| Gantt: owner column in the task list (needs the owner field) | `listOwner` | boolean | `true` |  |
| Gantt: start and end columns in the task list | `listDates` | boolean | `false` |  |
| Gantt: percent complete column in the task list | `listProgress` | boolean | `false` |  |
| Gantt: width of one day, week, month or quarter column in px (0 = automatic) | `ganttColumnWidth` | number | `0` |  |
| Gantt: row height in px | `ganttRowHeight` | number | `36` |  |
| Gantt: label after each bar | `ganttBarLabel` | choice: None, Percent complete, Title, Title and percent complete | `progress` |  |
| Gantt: draw dependency arrows (needs the depends on field) | `showDependencies` | boolean | `true` |  |
| Gantt: draw planned dates under the bars (needs the planned fields) | `showBaseline` | boolean | `true` |  |
| Gantt: show a legend | `showLegend` | boolean | `true` |  |
| Gantt: weeks start on | `weekStart` | choice: Monday, Sunday | `mon` |  |

### Behaviour

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Gantt: filter this model when an item is selected (optional) | `targetModel` | model |  |  |
| Gantt: filter by this field of the selected item (blank = key field) | `targetValueField` | field |  |  |
| Gantt: the filtered model's field to match (blank = same name) | `targetField` | string |  |  |
| Gantt: show the selected item's details underneath | `showSelected` | boolean | `true` |  |
| Gantt: publish this event when an item is selected or cleared (optional) | `clickEvent` | string |  |  |

### Text

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Month label ({mmm} {yyyy} {yy}) | `textMonth` | string | `{mmm} {yyyy}` |  |
| Quarter label ({q} {yyyy} {yy}) | `textQuarter` | string | `Q{q} {yyyy}` |  |
| Half-year label ({h} {yyyy} {yy}) | `textHalf` | string | `H{h} {yyyy}` |  |
| Year label ({yyyy} {yy}) | `textYear` | string | `{yyyy}` |  |
| Today marker | `textToday` | string | `Today` |  |
| Lane for items with no lane | `textNoLane` | string | `Other` |  |
| Nothing to show | `textEmpty` | string | `Nothing planned yet.` |  |
| Setup message: no model | `textNoModel` | string | `Roadmap: choose an items model in the component's properties.` |  |
| Setup message: fields missing | `textNoFields` | string | `Roadmap: set the title and date fields.` |  |
| Gantt: accessible name of the chart | `textChart` | string | `Gantt chart` |  |
| Gantt: task list heading | `textTaskHeader` | string | `Task` |  |
| Gantt: owner column heading | `textOwnerHeader` | string | `Owner` |  |
| Gantt: start column heading | `textStartHeader` | string | `Start` |  |
| Gantt: end column heading | `textEndHeader` | string | `End` |  |
| Gantt: percent complete column heading | `textProgressHeader` | string | `Done` |  |
| Gantt: day column label ({d} {ddd} {mmm}) | `textDay` | string | `{d}` |  |
| Gantt: week column label, the week's first day ({d} {mmm}) | `textWeek` | string | `{d}` |  |
| Gantt: month column label under the quarter ({mmm} {yyyy} {yy}) | `textMonthShort` | string | `{mmm}` |  |
| Gantt: quarter column label under the year ({q} {yyyy} {yy}) | `textQuarterShort` | string | `Q{q}` |  |
| Gantt: percent complete ({n}) | `textProgress` | string | `{n}%` |  |
| Gantt: dates of an item ({start} {end}) | `textDates` | string | `{start} to {end}` |  |
| Gantt: date of a milestone ({date}) | `textMilestone` | string | `milestone, {date}` |  |
| Gantt: percent complete, spoken and in the tooltip ({n}) | `textComplete` | string | `{n}% complete` |  |
| Gantt: what an item depends on ({list}) | `textDependsOn` | string | `depends on {list}` |  |
| Gantt: what depends on an item ({list}) | `textNeededBy` | string | `needed by {list}` |  |
| Gantt: an item that starts before what it depends on ends ({list}) | `textLate` | string | `starts before {list} ends` |  |
| Gantt: planned dates ({start} {end}) | `textPlanned` | string | `planned {start} to {end}` |  |
| Gantt: lane heading, spoken ({group} {n} {noun} {start} {end}) | `textGroupLabel` | string | `{group}, {n} {noun}, {start} to {end}` |  |
| Gantt: one item | `textTask` | string | `task` |  |
| Gantt: several items | `textTasks` | string | `tasks` |  |
| Gantt: link beside an item ({title}) | `textOpenLink` | string | `Open {title}` |  |
| Gantt: selected item heading ({title}) | `textSelectedTask` | string | `{title}` |  |
| Gantt: heading when another model is filtered ({title} {value}) | `textFilteredTask` | string | `{title}: filtered to {value}` |  |
| Gantt: clear link | `textClear` | string | `Clear` |  |
| Gantt: legend, milestone | `textLegendMilestone` | string | `Milestone` |  |
| Gantt: legend, planned dates | `textLegendBaseline` | string | `Planned` |  |
| Gantt: legend, starts before what it depends on ends | `textLegendLate` | string | `Starts too early` |  |
| Gantt: items with no start date ({n} {noun}) | `textNoDates` | string | `{n} {noun} with no start date not shown.` |  |
| Gantt: the other model couldn't be filtered | `textError` | string | `Couldn't filter the other model.` |  |


## NX Kit - Action bar

XML tag: `<nxkit__actions/>`

NX Kit: action bar, attribute schema. A row of buttons that run an action sequence, start a component workflow, open a link, or save or cancel a model. Each button can need edit or create permission on a probe field: Apps sets field metadata from the user's permission set, so a user who can't edit the field doesn't get the button (hidden or disabled). A permission set alone doesn't stop someone starting a workflow from a custom button; this does, in the UI. It is not a security boundary: the data is still protected by the permission set. Add ?nxRO=1 to the page URL to see the read-only view as any user. Up to 6 buttons, one section each. A button with no label isn't shown.

**Required to start:** nothing

### Data

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Record model (first row gives {field} values) | `model` | model |  |  |
| Permission probe model (blank = record model) | `probeModel` | model |  |  |
| Permission probe field: a normal data field, not a system field like _id (blank = no check) | `probeField` | string |  |  |
| URL flag that forces read-only (for tests) | `roParam` | string | `nxRO` |  |

### Display

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Alignment | `align` | choice: Left, Right, Centre, Fill the width | `start` |  |
| Size | `size` | choice: Small, Medium, Large | `medium` |  |
| Buttons the user can't use | `noPermission` | choice: Hide them, Show them disabled | `hide` |  |
| Show a note when the user is read-only | `showReadOnly` | boolean | `true` |  |
| Show as a bar with a background | `framed` | boolean | `false` |  |
| Label before the buttons (optional) | `title` | string |  |  |

### Action 1

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Button label (blank = not used) | `a1Label` | string |  |  |
| What it does | `a1Type` | choice: Run an action sequence (by name), Start a component workflow (by id), Open a link, Open a link in a new tab, Save the record model, Cancel changes on the record model | `sequence` |  |
| Action sequence name, workflow id or URL ({field} merges) | `a1Target` | string |  |  |
| Start variable {n}: name (rows 1 to 6) | `a{n}Var1Name` | string |  |  |
| Start variable {n}: value ({field} merges) (rows 1 to 6) | `a{n}Var1Value` | string |  |  |
| Start variable 2: name (rows 1 to 6) | `a{n}Var2Name` | string |  |  |
| Start variable 2: value ({field} merges) (rows 1 to 6) | `a{n}Var2Value` | string |  |  |
| Start variable 3: name (rows 1 to 6) | `a{n}Var3Name` | string |  |  |
| Start variable 3: value ({field} merges) (rows 1 to 6) | `a{n}Var3Value` | string |  |  |
| Style | `a1Style` | choice: Primary, Secondary, Danger, Text link | `primary` |  |
| Icon (a character or emoji, optional) | `a1Icon` | string |  |  |
| Permission needed | `a1Needs` | choice: Edit, Create, Edit and create, None (always available) | `edit` |  |
| Show only when: field (blank = always) | `a1WhenField` | field |  |  |
| Show only when: the field | `a1WhenIs` | choice: Is one of the values, Is not one of the values | `is` |  |
| Show only when: value {n} (rows 1 to 6) | `a{n}When1Value` | string |  |  |
| Show only when: value 2 (rows 1 to 6) | `a{n}When2Value` | string |  |  |
| Show only when: value 3 (rows 1 to 6) | `a{n}When3Value` | string |  |  |
| Ask to confirm first (blank = no) | `a1Confirm` | string |  |  |
| Message when done (blank = default) | `a1Done` | string |  |  |

### Action 2

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Button label (blank = not used) | `a2Label` | string |  |  |
| What it does | `a2Type` | choice: Run an action sequence (by name), Start a component workflow (by id), Open a link, Open a link in a new tab, Save the record model, Cancel changes on the record model | `sequence` |  |
| Action sequence name, workflow id or URL ({field} merges) | `a2Target` | string |  |  |
| Style | `a2Style` | choice: Primary, Secondary, Danger, Text link | `secondary` |  |
| Icon (a character or emoji, optional) | `a2Icon` | string |  |  |
| Permission needed | `a2Needs` | choice: Edit, Create, Edit and create, None (always available) | `edit` |  |
| Show only when: field (blank = always) | `a2WhenField` | field |  |  |
| Show only when: the field | `a2WhenIs` | choice: Is one of the values, Is not one of the values | `is` |  |
| Ask to confirm first (blank = no) | `a2Confirm` | string |  |  |
| Message when done (blank = default) | `a2Done` | string |  |  |

### Action 3

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Button label (blank = not used) | `a3Label` | string |  |  |
| What it does | `a3Type` | choice: Run an action sequence (by name), Start a component workflow (by id), Open a link, Open a link in a new tab, Save the record model, Cancel changes on the record model | `sequence` |  |
| Action sequence name, workflow id or URL ({field} merges) | `a3Target` | string |  |  |
| Style | `a3Style` | choice: Primary, Secondary, Danger, Text link | `secondary` |  |
| Icon (a character or emoji, optional) | `a3Icon` | string |  |  |
| Permission needed | `a3Needs` | choice: Edit, Create, Edit and create, None (always available) | `edit` |  |
| Show only when: field (blank = always) | `a3WhenField` | field |  |  |
| Show only when: the field | `a3WhenIs` | choice: Is one of the values, Is not one of the values | `is` |  |
| Ask to confirm first (blank = no) | `a3Confirm` | string |  |  |
| Message when done (blank = default) | `a3Done` | string |  |  |

### Action 4

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Button label (blank = not used) | `a4Label` | string |  |  |
| What it does | `a4Type` | choice: Run an action sequence (by name), Start a component workflow (by id), Open a link, Open a link in a new tab, Save the record model, Cancel changes on the record model | `sequence` |  |
| Action sequence name, workflow id or URL ({field} merges) | `a4Target` | string |  |  |
| Style | `a4Style` | choice: Primary, Secondary, Danger, Text link | `secondary` |  |
| Icon (a character or emoji, optional) | `a4Icon` | string |  |  |
| Permission needed | `a4Needs` | choice: Edit, Create, Edit and create, None (always available) | `edit` |  |
| Show only when: field (blank = always) | `a4WhenField` | field |  |  |
| Show only when: the field | `a4WhenIs` | choice: Is one of the values, Is not one of the values | `is` |  |
| Ask to confirm first (blank = no) | `a4Confirm` | string |  |  |
| Message when done (blank = default) | `a4Done` | string |  |  |

### Action 5

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Button label (blank = not used) | `a5Label` | string |  |  |
| What it does | `a5Type` | choice: Run an action sequence (by name), Start a component workflow (by id), Open a link, Open a link in a new tab, Save the record model, Cancel changes on the record model | `sequence` |  |
| Action sequence name, workflow id or URL ({field} merges) | `a5Target` | string |  |  |
| Style | `a5Style` | choice: Primary, Secondary, Danger, Text link | `secondary` |  |
| Icon (a character or emoji, optional) | `a5Icon` | string |  |  |
| Permission needed | `a5Needs` | choice: Edit, Create, Edit and create, None (always available) | `edit` |  |
| Show only when: field (blank = always) | `a5WhenField` | field |  |  |
| Show only when: the field | `a5WhenIs` | choice: Is one of the values, Is not one of the values | `is` |  |
| Ask to confirm first (blank = no) | `a5Confirm` | string |  |  |
| Message when done (blank = default) | `a5Done` | string |  |  |

### Action 6

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Button label (blank = not used) | `a6Label` | string |  |  |
| What it does | `a6Type` | choice: Run an action sequence (by name), Start a component workflow (by id), Open a link, Open a link in a new tab, Save the record model, Cancel changes on the record model | `sequence` |  |
| Action sequence name, workflow id or URL ({field} merges) | `a6Target` | string |  |  |
| Style | `a6Style` | choice: Primary, Secondary, Danger, Text link | `secondary` |  |
| Icon (a character or emoji, optional) | `a6Icon` | string |  |  |
| Permission needed | `a6Needs` | choice: Edit, Create, Edit and create, None (always available) | `edit` |  |
| Show only when: field (blank = always) | `a6WhenField` | field |  |  |
| Show only when: the field | `a6WhenIs` | choice: Is one of the values, Is not one of the values | `is` |  |
| Ask to confirm first (blank = no) | `a6Confirm` | string |  |  |
| Message when done (blank = default) | `a6Done` | string |  |  |

### Text

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Read-only note | `textReadOnly` | string | `You have read-only access here.` |  |
| Disabled button tooltip | `textNoAccess` | string | `You don't have permission for this.` |  |
| Working message ({label}) | `textWorking` | string | `{label}: working...` |  |
| Default done message ({label}) | `textDone` | string | `{label}: done.` |  |
| Error message ({label}, {error}) | `textError` | string | `{label} didn't work: {error}` |  |
| Confirm: yes button | `textYes` | string | `Yes, go ahead` |  |
| Confirm: no button | `textNo` | string | `Cancel` |  |
| Setup message: no buttons | `textNoActions` | string | `Action bar: give at least one action a label in the component's properties.` |  |


## NX Kit - eSign launcher

XML tag: `<nxkit__esign/>`

NX Kit: eSign status and signing launcher, attribute schema. Shows a record's signing status as a coloured chip and lets the signer open the signing page in a popup (signing services refuse to load in a frame). While the popup is open, the record is re-read every few seconds until the status changes. If there is no signing link yet, a "prepare" action (an action sequence or a component workflow) can fetch one first. The component only reads the status and link fields. It never handles keys or credentials for the signing service: those stay in the workflow. Reads the model's first row, so use a model filtered to one record.

**Required to start:** Record model (first row is used)

### Data

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Record model (first row is used) | `model` | model |  | Required |
| Signing status field | `statusField` | field |  |  |
| Signing link field | `linkField` | field |  |  |
| Document name field (optional) | `titleField` | field |  |  |
| Status values that mean signed | `signedValues` | string | `Signed, Completed` |  |
| Status values that mean declined | `declinedValues` | string | `Declined, Cancelled, Expired` |  |
| Ready to sign: status value {n} (none = any other) (rows 1 to 4) | `ready{n}Value` | string |  |  |
| Start variable {n}: name (rows 1 to 4) | `var{n}Name` | string |  |  |
| Start variable {n}: value ({field} merges) (rows 1 to 4) | `var{n}Value` | string |  |  |

### Behaviour

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Getting the signing link | `prepareType` | choice: None (the link is already on the record), Run an action sequence (by name), Start a component workflow (by id) | `none` |  |
| Action sequence name or workflow id ({field} merges) | `prepareTarget` | string |  |  |
| Check the record every (seconds) | `pollSeconds` | number | `5` |  |
| Stop checking after (minutes) | `pollMinutes` | number | `10` |  |
| Popup width (px) | `popupWidth` | number | `960` |  |
| Popup height (px) | `popupHeight` | number | `760` |  |
| Hide the button once signed | `hideWhenSigned` | boolean | `true` |  |

### Display

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Heading | `title` | string | `Signature` |  |
| Status {n}: value (rows 1 to 6) | `status{n}Value` | string |  |  |
| Status {n}: colour (rows 1 to 6) | `status{n}Colour` | choice: Default, Primary, Success (green), Warning (amber), Error (red), Neutral (grey) |  |  |
| Layout | `layout` | choice: Card, Inline (one line) | `card` |  |

### Text

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Status shown when blank | `textNotStarted` | string | `Not started` |  |
| Sign button | `textSign` | string | `Sign now` |  |
| Prepare button | `textPrepare` | string | `Prepare for signing` |  |
| Preparing message | `textPreparing` | string | `Preparing the signing link...` |  |
| Link ready message | `textReady` | string | `The signing link is ready.` |  |
| Waiting for signature message | `textWaiting` | string | `Waiting for the signature. This updates by itself.` |  |
| Signed message | `textSigned` | string | `Signed. Thank you.` |  |
| Declined message | `textDeclined` | string | `The signature was declined.` |  |
| Popup blocked message | `textBlocked` | string | `Your browser blocked the popup. Open the signing page here:` |  |
| Fallback link text | `textOpenLink` | string | `Open the signing page` |  |
| Stopped checking message | `textTimeout` | string | `Stopped checking. Refresh to see the latest status.` |  |
| Refresh button | `textRefresh` | string | `Refresh` |  |
| Error message ({error}) | `textError` | string | `Something went wrong: {error}` |  |
| Setup message: no model | `textNoModel` | string | `eSign: choose a record model and the status field in the component's properties.` |  |
| No record message | `textEmpty` | string | `No record to sign.` |  |


## NX Kit - Connect card

XML tag: `<nxkit__connect/>`

NX Kit: connect card, attribute schema. Lets the signed-in user link their account to another app, and shows whether they're linked. The card explains what the app will be able to do (so people know what they're agreeing to), opens the app's connect page in a popup, and re-reads the connection record until it shows connected. The connection record is any model with a status field, usually a table filtered to the signed-in user (a condition on their email). The app's connect page, or a workflow, updates that record. The component never sees tokens or passwords. Link placeholders: {email}, {name}, {firstName}, {lastName}, {userId}, {tenant}, {returnUrl}, plus any {field} on the connection record.

**Required to start:** nothing

### Data

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Connection record model (first row is used) | `model` | model |  |  |
| Status field | `statusField` | field |  |  |
| Status values that mean connected | `connectedValues` | string | `Connected, Active` |  |
| Status values that mean waiting | `pendingValues` | string | `Pending, Requested` |  |
| Linked account field (optional) | `accountField` | field |  |  |
| Connected since or last sync field (optional) | `sinceField` | field |  |  |
| Start variable {n}: name (rows 1 to 4) | `var{n}Name` | string |  |  |
| Start variable {n}: value ({email} and other merges) (rows 1 to 4) | `var{n}Value` | string |  |  |

### App

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| App name | `appName` | string | `the other app` |  |
| Icon: image URL or a character (optional) | `appIcon` | string |  |  |
| One-line description | `appSummary` | string |  |  |
| Privacy or terms link (optional) | `privacyUrl` | string |  |  |

### Display

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| It will be able to: line {n} (rows 1 to 6) | `perm{n}Text` | string |  |  |
| Layout | `layout` | choice: Card, Compact row | `card` |  |
| Keep showing what it can do once connected | `showPermissionsConnected` | boolean | `false` |  |

### Behaviour

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Connect | `connectType` | choice: Open a link in a popup, Run an action sequence (by name), Start a component workflow (by id), Not offered | `link` |  |
| Connect link, action sequence name or workflow id | `connectTarget` | string |  |  |
| Disconnect | `disconnectType` | choice: Open a link in a popup, Run an action sequence (by name), Start a component workflow (by id), Not offered | `none` |  |
| Disconnect link, action sequence name or workflow id | `disconnectTarget` | string |  |  |
| Disconnect workflow start variables | `disconnectVars` | string |  |  |
| Ask the user to tick "I agree" before connecting | `requireAgree` | boolean | `false` |  |
| Check the record every (seconds) | `pollSeconds` | number | `4` |  |
| Stop checking after (minutes) | `pollMinutes` | number | `5` |  |
| Popup width (px) | `popupWidth` | number | `600` |  |
| Popup height (px) | `popupHeight` | number | `720` |  |

### Text

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Heading ({app}) | `textTitle` | string | `Connect to {app}` |  |
| Heading when connected ({app}) | `textConnectedTitle` | string | `Connected to {app}` |  |
| Permissions heading ({app}) | `textPermsHeading` | string | `{app} will be able to:` |  |
| Agree tick box | `textAgree` | string | `I understand and agree` |  |
| Privacy link text | `textPrivacy` | string | `Privacy and terms` |  |
| Connect button | `textConnect` | string | `Connect` |  |
| Disconnect button | `textDisconnect` | string | `Disconnect` |  |
| Disconnect confirmation ({app}) | `textConfirmDisconnect` | string | `Disconnect from {app}? You can connect again later.` |  |
| Confirm: yes | `textYes` | string | `Yes, disconnect` |  |
| Confirm: no | `textNo` | string | `Keep it` |  |
| Status: not connected | `textNotConnected` | string | `Not connected` |  |
| Status: connected | `textConnected` | string | `Connected` |  |
| Status: waiting | `textPending` | string | `Waiting for approval` |  |
| Linked account ({value}) | `textAccount` | string | `Account: {value}` |  |
| Since ({value}) | `textSince` | string | `Since {value}` |  |
| Waiting message ({app}) | `textWaiting` | string | `Finish connecting in the {app} window. This updates by itself.` |  |
| Popup blocked message | `textBlocked` | string | `Your browser blocked the popup. Continue here:` |  |
| Fallback link text ({app}) | `textOpenLink` | string | `Open {app}` |  |
| Stopped checking message | `textTimeout` | string | `Stopped checking. Refresh to see the latest status.` |  |
| Refresh button | `textRefresh` | string | `Refresh` |  |
| Disconnected message ({app}) | `textDone` | string | `Disconnected from {app}.` |  |
| Error message ({error}) | `textError` | string | `Something went wrong: {error}` |  |
| Setup message: no model | `textNoModel` | string | `Connect: choose the connection record model and its status field in the component's properties.` |  |


## NX Kit - Stage tracker

XML tag: `<nxkit__stages/>`

NX Kit: stage tracker, attribute schema. Shows where a record is in its process: one step per stage, the current stage highlighted, finished stages ticked. Dates and people per stage can come from a history model (for example an activity table), matched by text. Each stage can have a target in days: the current stage turns amber when most of its time is used and red when it's over. Reads the record model's first row, so use a model filtered to one record.

**Required to start:** Record model (first row is used)

### Data

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Record model (first row is used) | `model` | model |  | Required |
| Status field | `statusField` | field |  |  |
| Record start date field (optional, used for the first stage) | `startField` | field |  |  |

### Stages

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Stage {n}: status value (rows 1 to 8) | `stage{n}Value` | string |  |  |
| Stage {n}: label (blank = the value) (rows 1 to 8) | `stage{n}Label` | string |  |  |
| Stage {n}: starts when the history text is (rows 1 to 8) | `stage{n}Match` | string |  |  |
| Stage {n}: or when the history text is (rows 1 to 8) | `stage{n}Match2` | string |  |  |
| Stage {n}: target days (blank = none) (rows 1 to 8) | `stage{n}Target` | number |  |  |
| End status {n}: value (finishes the process) (rows 1 to 4) | `end{n}Value` | string |  |  |
| End status {n}: colour (rows 1 to 4) | `end{n}Colour` | choice: Default, Primary, Success (green), Warning (amber), Error (red), Neutral (grey) |  |  |

### History

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| History model (optional) | `historyModel` | model |  |  |
| History field that links to the record (blank = use all rows) | `historyKeyField` | string |  |  |
| Record field it links to | `recordKeyField` | field |  |  |
| History field to match stages against | `historyMatchField` | string |  |  |
| History date field | `historyDateField` | string |  |  |
| History person field (optional) | `historyActorField` | string |  |  |

### Display

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Layout | `layout` | choice: Steps across, Vertical, Compact (one line) | `steps` |  |
| Heading (optional) | `title` | string |  |  |
| At risk from (% of target used) | `atRiskPercent` | number | `75` |  |
| Treat today as (YYYY-MM-DD, blank = today) | `asOfDate` | date |  |  |
| Show dates | `showDates` | boolean | `true` |  |
| Show people | `showActors` | boolean | `true` |  |
| Show time spent in each stage | `showDurations` | boolean | `true` |  |

### Text

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Compact line ({n}, {total}, {stage}) | `textCompact` | string | `Stage {n} of {total}: {stage}` |  |
| Duration ({n} days) | `textDays` | string | `{n} d` |  |
| Under a day | `textToday` | string | `today` |  |
| On track ({used} of {target} days) | `textOnTrack` | string | `{used} of {target} days` |  |
| At risk ({used}, {target}) | `textAtRisk` | string | `{used} of {target} days, at risk` |  |
| Late ({late} days over) | `textLate` | string | `{late} d over target` |  |
| Status not in the stage list ({status}) | `textUnknown` | string | `Status: {status}` |  |
| No record | `textEmpty` | string | `No record selected.` |  |
| Setup message | `textNoModel` | string | `Stage tracker: choose a record model, the status field and the stages in the component's properties.` |  |


## NX Kit - Kanban board

XML tag: `<nxkit__kanban/>`

NX Kit: kanban board, attribute schema. Records as cards in columns by a status field. Drag a card to another column (or use its Move menu) to change the status; the record saves straight away unless you turn that off. Moves can be limited to allowed paths, columns can have work-in-progress limits, and a permission probe or ?nxRO=1 makes the board read-only. Cards can link to a record page.

**Required to start:** Records model

### Data

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Records model | `model` | model |  | Required |
| Column field (status) | `columnField` | field |  |  |
| Sort cards by field (optional) | `sortField` | field |  |  |
| Sort descending | `sortDesc` | boolean | `false` |  |

### Columns

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Column {n}: status value (rows 1 to 8) | `col{n}Value` | string |  |  |
| Column {n}: label (blank = the value) (rows 1 to 8) | `col{n}Label` | string |  |  |
| Column {n}: colour (rows 1 to 8) | `col{n}Colour` | choice: Default, Primary, Success (green), Warning (amber), Error (red), Neutral (grey) |  |  |
| Column {n}: most cards allowed (blank = no limit) (rows 1 to 8) | `col{n}Limit` | number |  |  |
| Column {n}: cards can move to (none ticked = anywhere) (rows 1 to 8) | `col{n}Moves` | multipicklist |  |  |

### Card

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Card title field | `titleField` | field |  |  |
| Card subtitle field (optional) | `subtitleField` | field |  |  |
| Small detail field {n} (rows 1 to 3) | `meta{n}Field` | field |  |  |
| Badge field (optional) | `badgeField` | field |  |  |
| Badge {n}: value (rows 1 to 6) | `badge{n}Value` | string |  |  |
| Badge {n}: colour (rows 1 to 6) | `badge{n}Colour` | choice: Default, Primary, Success (green), Warning (amber), Error (red), Neutral (grey) |  |  |
| Due date field (optional, overdue cards get a red edge) | `dueField` | field |  |  |
| Card link ({field} merges, blank = no link) | `linkUrl` | template |  |  |

### Behaviour

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Allow moving cards | `allowMove` | boolean | `true` |  |
| Save as soon as a card moves | `saveOnMove` | boolean | `true` |  |
| Permission probe field (blank = column field) | `probeField` | field |  |  |
| URL flag that forces read-only | `roParam` | string | `nxRO` |  |

### Display

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Heading (optional) | `title` | string |  |  |
| Cards shown per column before Show more | `maxCards` | number | `8` |  |
| Column width | `columnWidth` | string | `260px` |  |
| Board height (blank = grow) | `height` | string |  |  |
| Hide empty columns | `hideEmpty` | boolean | `false` |  |
| Show counts | `showCounts` | boolean | `true` |  |

### Text

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Move menu prompt | `textMove` | string | `Move to...` |  |
| Moved ({title}, {to}) | `textMoved` | string | `{title} moved to {to}.` |  |
| Move not allowed ({from}, {to}) | `textNotAllowed` | string | `Can't move from {from} to {to}.` |  |
| Over the limit ({to}, {limit}) | `textOverLimit` | string | `{to} is at its limit of {limit}.` |  |
| Moved, not saved | `textUnsaved` | string | `Moved. Save to keep the change.` |  |
| Save failed ({error}) | `textError` | string | `Couldn't save: {error}` |  |
| Read-only note | `textReadOnly` | string | `Read-only: you can't move cards here.` |  |
| Show more ({n}) | `textMore` | string | `Show {n} more` |  |
| Show less | `textLess` | string | `Show less` |  |
| Empty column | `textEmptyColumn` | string | `Nothing here` |  |
| Setup message | `textNoModel` | string | `Kanban: choose a model, the column field and the card title field in the component's properties.` |  |


## NX Kit - Comments thread

XML tag: `<nxkit__comments/>`

NX Kit: comments thread, attribute schema. Comments on a record, from any table with a key, author, email, text and date. The thread shows comments for the record's key (set Record model and Record key field), newest first or oldest first, with one level of replies. People can post, reply, and edit or delete their own comments. @Name mentions are highlighted. New comments get the signed-in user's name and email.

**Required to start:** Comments model

### Data

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Comments model | `model` | model |  | Required |
| Comment field holding the record key | `keyField` | field |  |  |
| Comment text field | `bodyField` | field |  |  |
| Author name field | `authorField` | field |  |  |
| Author email field (decides who can edit) | `emailField` | field |  |  |
| Posted date field | `dateField` | field |  |  |
| Edited date field (optional) | `editedField` | field |  |  |
| Reply-to field (optional, holds the parent comment id) | `parentField` | field |  |  |

### Record

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Record model (first row is the record) | `recordModel` | model |  |  |
| Record key field | `recordKeyField` | string |  |  |
| Or a fixed key | `recordKey` | string |  |  |

### Behaviour

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Allow new comments | `allowPost` | boolean | `true` |  |
| Allow replies | `allowReply` | boolean | `true` |  |
| Allow editing your own comments | `allowEdit` | boolean | `true` |  |
| Allow deleting your own comments | `allowDelete` | boolean | `true` |  |
| URL flag that forces read-only | `roParam` | string | `nxRO` |  |

### Display

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Heading | `title` | string | `Comments` |  |
| Order | `order` | choice: Newest first, Oldest first | `newest` |  |
| New comment box | `composerPosition` | choice: Above the thread, Below the thread | `top` |  |
| Dates | `dateFormat` | choice: Relative (2 h ago), Date and time | `relative` |  |
| Thread maximum height (blank = grow) | `maxHeight` | string |  |  |

### Text

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Comment box placeholder | `textPlaceholder` | string | `Add a comment. Use @Name to mention someone.` |  |
| Post button | `textPost` | string | `Post` |  |
| Reply link | `textReply` | string | `Reply` |  |
| Reply box placeholder ({name}) | `textReplyPlaceholder` | string | `Reply to {name}` |  |
| Edit link | `textEdit` | string | `Edit` |  |
| Save button | `textSave` | string | `Save` |  |
| Cancel button | `textCancel` | string | `Cancel` |  |
| Delete link | `textDelete` | string | `Delete` |  |
| Delete confirmation | `textConfirmDelete` | string | `Delete this comment?` |  |
| Confirm delete button | `textYes` | string | `Delete` |  |
| Edited marker | `textEdited` | string | `edited` |  |
| Your own name tag | `textYou` | string | `you` |  |
| No comments | `textEmpty` | string | `No comments yet.` |  |
| Error ({error}) | `textError` | string | `Couldn't save: {error}` |  |
| Just now | `textJustNow` | string | `just now` |  |
| Minutes ago ({n}) | `textMinutes` | string | `{n} min ago` |  |
| Hours ago ({n}) | `textHours` | string | `{n} h ago` |  |
| Days ago ({n}) | `textDays` | string | `{n} d ago` |  |
| Setup message | `textNoModel` | string | `Comments: choose the comments model, its key and text fields, and the record in the component's properties.` |  |


## NX Kit - SLA countdown

XML tag: `<nxkit__sla/>`

NX Kit: SLA countdown, attribute schema. How long until a record is due, or how far past it. Open records count down to the due date (amber inside the warning window, red once overdue). Closed records show whether the target was met, using the closed date if there is one. Business days skip weekends. Three layouts: a badge, a progress bar from start to due, or a list of every row with its badge, soonest first.

**Required to start:** Records model

### Data

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Records model | `model` | model |  | Required |
| Due date field | `dueField` | field |  |  |
| Start date field (for the bar) | `startField` | field |  |  |
| Closed date field (optional) | `closedField` | field |  |  |
| Status field (optional) | `statusField` | field |  |  |
| Status values that mean closed | `closedValues` | string | `Closed, Approved, Rejected, Cancelled, Done` |  |
| Title field (list layout) | `titleField` | field |  |  |
| Subtitle field (list layout, optional) | `subtitleField` | field |  |  |
| Row link in the list ({field} merges, optional) | `linkUrl` | template |  |  |

### Display

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Layout | `layout` | choice: Badge, Progress bar, List of rows | `badge` |  |
| Heading (optional) | `title` | string |  |  |
| Count business days only (Monday to Friday) | `businessDays` | boolean | `false` |  |
| Warn when due within (days) | `warnDays` | number | `2` |  |
| Treat today as (YYYY-MM-DD, blank = today) | `asOfDate` | date |  |  |
| List shows | `listFilter` | choice: Open rows only, Overdue and due soon only, All rows | `open` |  |
| List rows shown | `maxRows` | number | `10` |  |

### Text

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Due in ({n}) | `textDueIn` | string | `Due in {n} {unit}` |  |
| Due today | `textDueToday` | string | `Due today` |  |
| Overdue ({n}) | `textOverdue` | string | `Overdue by {n} {unit}` |  |
| Closed on time | `textMet` | string | `Met` |  |
| Closed early ({n}) | `textMetEarly` | string | `Met, {n} {unit} early` |  |
| Closed late ({n}) | `textBreached` | string | `Breached by {n} {unit}` |  |
| No due date | `textNoDue` | string | `No due date` |  |
| Unit: one day | `textDay` | string | `day` |  |
| Unit: days | `textDays` | string | `days` |  |
| Unit: one business day | `textBizDay` | string | `business day` |  |
| Unit: business days | `textBizDays` | string | `business days` |  |
| Bar caption ({used}, {total}) | `textBar` | string | `{used} of {total} {unit} used` |  |
| List summary ({late}, {soon}, {ok}) | `textSummary` | string | `{late} overdue, {soon} due soon, {ok} on track` |  |
| Nothing to show | `textEmpty` | string | `Nothing due.` |  |
| Setup message | `textNoModel` | string | `SLA countdown: choose a model and the due date field in the component's properties.` |  |


## NX Kit - People

XML tag: `<nxkit__people/>`

NX Kit: people, attribute schema. Avatars for the people on a record (owner, requester, approvers) or for every row of a people model. Stack, list or chips. Initials or a photo.

**Required to start:** Model

### Data

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Model | `model` | model |  | Required |
| People come from | `source` | choice: Fields on the first row, One person per row | `fields` |  |
| Person {n}: name field (rows 1 to 6) | `person{n}NameField` | field |  |  |
| Person {n}: email field (optional) (rows 1 to 6) | `person{n}EmailField` | field |  |  |
| Person {n}: role shown (optional) (rows 1 to 6) | `person{n}Role` | string |  |  |
| Name field (one per row) | `nameField` | field |  |  |
| Email field (one per row, optional) | `emailField` | field |  |  |
| Role field (one per row, optional) | `roleField` | field |  |  |
| Photo URL field (one per row, optional) | `photoField` | field |  |  |
| Show each person once (merge their roles) | `dedupe` | boolean | `true` |  |

### Display

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Layout | `layout` | choice: Overlapping stack, List with roles, Chips | `stack` |  |
| Size | `size` | choice: Small, Medium, Large | `medium` |  |
| Heading (optional) | `title` | string |  |  |
| Stack: avatars before +n | `maxShown` | number | `5` |  |
| Stack: names under the avatars | `showNames` | boolean | `false` |  |
| List: show email | `showEmail` | boolean | `false` |  |
| Names link to email | `mailLinks` | boolean | `true` |  |

### Text

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| More people ({n}) | `textMore` | string | `+{n}` |  |
| No people | `textEmpty` | string | `No one assigned.` |  |
| Setup message | `textNoModel` | string | `People: choose a model and the fields that hold names in the component's properties.` |  |


## NX Kit - Signature pad

XML tag: `<nxkit__signature/>`

NX Kit: signature pad, attribute schema. On-screen signature for sign-offs (inspections, deliveries, approvals in the field). Not a legal eSignature: use the eSign launcher for that. The signature is stored as an SVG path in a long-text field, or as a PNG in a Tables file field (Apps 17.14.2+), or both, with name, email and time fields.

**Required to start:** Record model (first row is signed)

### Data

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Record model (first row is signed) | `model` | model |  | Required |
| Signature field (long text; optional with a file field) | `signatureField` | field |  |  |
| Save the signature as a PNG in this file field (optional) | `fileField` | field |  |  |
| Signature file name ({date}, {name}) | `fileName` | string | `signature-{date}.png` |  |
| Signed-by name field (optional) | `nameField` | field |  |  |
| Signed-by email field (optional) | `emailField` | field |  |  |
| Signed-at date-time field (optional) | `dateField` | field |  |  |

### Display

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Heading (optional) | `title` | string |  |  |
| Statement above the pad ({name}, optional) | `statement` | string |  |  |
| Pad height (px) | `padHeight` | number | `180` |  |
| Pen width (px) | `penWidth` | number | `2.5` |  |

### Behaviour

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Ask for the signer's name (filled with the user's name) | `askName` | boolean | `true` |  |
| Require an 'I agree' tick | `requireAgree` | boolean | `false` |  |
| Save the record when signed | `saveOnSign` | boolean | `true` |  |
| Allow signing again | `allowResign` | boolean | `false` |  |
| Signing again replaces the earlier signature file | `fileReplace` | boolean | `true` |  |
| Longest stored value (characters) | `maxChars` | number | `4800` |  |
| Read-only unless the user can edit this field (default: the signature or file field) | `probeField` | field |  |  |
| URL flag that forces read-only | `roParam` | string | `nxRO` |  |

### Text

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Sign button | `textSign` | string | `Sign` |  |
| Clear button | `textClear` | string | `Clear` |  |
| Cancel (when signing again) | `textCancel` | string | `Cancel` |  |
| Sign again button | `textSignAgain` | string | `Sign again` |  |
| Under the pad | `textSignHere` | string | `Sign above the line` |  |
| Name label | `textNameLabel` | string | `Full name` |  |
| Agree tick | `textAgree` | string | `I confirm this is my signature.` |  |
| Saving | `textSaving` | string | `Saving...` |  |
| Signed message | `textDone` | string | `Signed and saved.` |  |
| Signed, not saved | `textUnsaved` | string | `Signed. Save the record to keep it.` |  |
| Signed (no name or date) | `textSigned` | string | `Signed` |  |
| Signed by ({name}, {date}) | `textSignedBy` | string | `Signed by {name} on {date}` |  |
| Screen reader: signature ({name}) | `textSignedAria` | string | `Signature of {name}` |  |
| Screen reader: pad | `textPadAria` | string | `Signature pad. Draw your signature.` |  |
| Not signed (read-only) | `textNotSigned` | string | `Not signed yet.` |  |
| No record | `textNoRecord` | string | `No record to sign.` |  |
| Too detailed to store | `textTooLong` | string | `That signature is too detailed to store. Clear it and sign a little simpler.` |  |
| Error ({error}) | `textError` | string | `Couldn't save the signature: {error}` |  |
| Loading the signature file | `textLoading` | string | `Loading the signature...` |  |
| File field not available | `textNoFileSupport` | string | `Signature pad: the file field needs Nintex Apps 17.14.2 or later and a Tables file column.` |  |
| Setup message | `textNoModel` | string | `Signature pad: choose a model and a signature field (long text) or a file field in the component's properties.` |  |


## NX Kit - Barcode scanner

XML tag: `<nxkit__scanner/>`

NX Kit: barcode and QR scanner, attribute schema. Scan an asset tag, delivery docket or QR code with the camera, from a photo, or by typing it. Then filter a model to the match, write the value to a field, run an action sequence, or open a link.

**Required to start:** nothing

### Data

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| When a code is scanned | `mode` | choice: Find the matching record (filter the model), Write it to a field on the first row, Run an action sequence (input: value), Open a link ({value}) | `filter` |  |
| Model (filter or write modes) | `model` | model |  |  |
| Field to match or write | `field` | field |  |  |
| Use this model condition (optional) | `conditionName` | string |  |  |
| Title field for the match message (optional) | `titleField` | field |  |  |
| Action sequence name (sequence mode) | `sequenceName` | string |  |  |
| Link URL with {value} (link mode) | `linkUrl` | string |  |  |
| Remove this prefix from codes (optional) | `stripPrefix` | string |  |  |

### Display

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Heading (optional) | `title` | string |  |  |
| Show the last code scanned | `showLast` | boolean | `true` |  |

### Behaviour

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Scan with the camera | `allowCamera` | boolean | `true` |  |
| Scan from a photo | `allowPhoto` | boolean | `true` |  |
| Type a code | `allowManual` | boolean | `true` |  |
| Keep scanning after a code (stocktake mode) | `continuous` | boolean | `false` |  |
| Show 'Show all' after a filter scan | `allowReset` | boolean | `true` |  |
| Save after writing the value (write mode) | `saveOnScan` | boolean | `true` |  |
| Beep and vibrate on a scan | `beep` | boolean | `true` |  |
| Use the browser's built-in scanner when there is one | `preferNative` | boolean | `true` |  |
| Scanning library URL (fallback) | `libraryUrl` | string | `https://unpkg.com/@zxing/library@0.21.3/umd/index.min.js` |  |

### Text

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Scan button | `textScan` | string | `Scan with camera` |  |
| Stop button | `textStop` | string | `Stop camera` |  |
| Photo button | `textPhoto` | string | `Scan a photo` |  |
| Camera hint | `textAim` | string | `Point the camera at the code` |  |
| Type-a-code placeholder | `textManualPlaceholder` | string | `Or type the code` |  |
| Go button | `textGo` | string | `Find` |  |
| Working | `textWorking` | string | `Looking it up...` |  |
| Last code ({value}) | `textLast` | string | `Last code: {value}` |  |
| One match ({title}, {value}) | `textFoundOne` | string | `Found {title}.` |  |
| Several matches ({n}, {value}) | `textFoundMany` | string | `{n} records match {value}.` |  |
| No match ({value}) | `textNoMatch` | string | `Nothing matches {value}.` |  |
| Written ({value}) | `textSet` | string | `Saved {value}.` |  |
| Sequence ran ({value}) | `textDone` | string | `Done: {value}` |  |
| Opening link ({value}) | `textOpening` | string | `Opening {value}...` |  |
| Show all | `textReset` | string | `Show all` |  |
| No code in photo | `textNoCode` | string | `No barcode or QR code found in that photo.` |  |
| No record (write mode) | `textNoRecord` | string | `No record to write to.` |  |
| No camera | `textNoCamera` | string | `No camera found on this device.` |  |
| Camera blocked | `textDenied` | string | `Camera access is blocked. Allow it in the browser and try again.` |  |
| Camera error ({error}) | `textCameraError` | string | `Couldn't start the camera: {error}` |  |
| Error ({error}) | `textError` | string | `Something went wrong: {error}` |  |
| Setup message | `textNoModel` | string | `Scanner: choose what happens with a code (and the model and field it uses) in the component's properties.` |  |


## NX Kit - Calendar

XML tag: `<nxkit__calendar/>`

NX Kit: calendar, attribute schema. Scheduled work, bookings, shifts or due dates on a month, week, day or agenda calendar. Drag to reschedule; click an empty slot to create (through an action sequence the builder supplies).

**Required to start:** Events model

### Data

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Events model | `model` | model |  | Required |
| Title field | `titleField` | field |  |  |
| Start field (date or date-time) | `startField` | field |  |  |
| End field (optional) | `endField` | field |  |  |
| All-day yes/no field (optional; date-only starts are all day) | `allDayField` | field |  |  |
| Subtitle field (optional) | `subtitleField` | field |  |  |
| Colour by field (optional) | `colourField` | field |  |  |
| Colour rule {n}: value (rows 1 to 8) | `colour{n}Value` | string |  |  |
| Colour rule {n}: colour (rows 1 to 8) | `colour{n}Colour` | choice: Default, Primary, Success (green), Warning (amber), Error (red), Neutral (grey) |  |  |
| Event link ({field} merges, optional) | `linkUrl` | template |  |  |

### Display

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Heading (optional) | `title` | string |  |  |
| Views offered (month, week, day, agenda) | `views` | string | `month, week, day, agenda` |  |
| Opens in | `defaultView` | choice: Month, Week, Day, Agenda | `month` |  |
| Week starts on | `weekStart` | choice: Monday, Sunday, Saturday | `1` |  |
| Show weekends | `showWeekends` | boolean | `true` |  |
| Week and day views start at (hour) | `startHour` | number | `7` |  |
| Week and day views end at (hour) | `endHour` | number | `19` |  |
| Time slot | `slotMinutes` | choice: 15 minutes, 30 minutes, 1 hour | `30` |  |
| Slot height (px) | `slotHeight` | number | `22` |  |
| Week and day views: scroll height (px) | `height` | number | `560` |  |
| Month view: day height (px) | `cellHeight` | number | `96` |  |
| Month view: events per day before +n | `maxPerDay` | number | `3` |  |
| Agenda view: days shown | `agendaDays` | number | `14` |  |
| Length of events with no end (minutes) | `defaultMinutes` | number | `60` |  |
| Show subtitles on events | `showSubtitle` | boolean | `false` |  |
| Treat today as (YYYY-MM-DD, blank = today) | `asOfDate` | date |  |  |

### Behaviour

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Drag to reschedule | `allowDrag` | boolean | `true` |  |
| Save after a move | `saveOnMove` | boolean | `true` |  |
| On empty slot click, run sequence (inputs start, end, date) | `createSequence` | string |  |  |
| Read-only unless the user can edit this field (default: start field) | `probeField` | field |  |  |
| URL flag that forces read-only | `roParam` | string | `nxRO` |  |

### Text

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Today button | `textToday` | string | `Today` |  |
| Previous (screen reader) | `textPrev` | string | `Previous` |  |
| Next (screen reader) | `textNext` | string | `Next` |  |
| Month view | `textMonth` | string | `Month` |  |
| Week view | `textWeek` | string | `Week` |  |
| Day view | `textDay` | string | `Day` |  |
| Agenda view | `textAgenda` | string | `Agenda` |  |
| All day | `textAllDay` | string | `All day` |  |
| More events ({n}) | `textMore` | string | `+{n} more` |  |
| Moved ({title}, {when}) | `textMoved` | string | `{title} moved to {when}.` |  |
| Moved, not saved | `textUnsaved` | string | `Moved. Save to keep the change.` |  |
| Nothing scheduled | `textEmpty` | string | `Nothing scheduled.` |  |
| Error ({error}) | `textError` | string | `Couldn't save: {error}` |  |
| Setup message | `textNoModel` | string | `Calendar: choose a model, the title field and the start field in the component's properties.` |  |


## NX Kit - Map

XML tag: `<nxkit__map/>`

NX Kit: map, attribute schema. Sites, assets, incidents or customers as points on an interactive map, with popups, status colours, an optional list and clustering. The Display mode adds geographic heat maps: a density heat layer (optionally weighted, for example by a residual risk score), proportional circles scaled and coloured by value, or both, optionally rolled up by a field such as site.

**Required to start:** Model

### Data

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Model | `model` | model |  | Required |
| Latitude field | `latField` | field |  |  |
| Longitude field | `lngField` | field |  |  |
| Title field | `titleField` | field |  |  |
| Subtitle field (optional) | `subtitleField` | field |  |  |
| Colour by field (optional) | `statusField` | field |  |  |
| Colour rule {n}: value (rows 1 to 8) | `colour{n}Value` | string |  |  |
| Colour rule {n}: colour (rows 1 to 8) | `colour{n}Colour` | choice: Default, Primary, Success (green), Warning (amber), Error (red), Neutral (grey) |  |  |
| Popup detail field {n} (rows 1 to 4) | `popup{n}Field` | field |  |  |
| Popup link ({field} merges, optional) | `linkUrl` | template |  |  |

### Display

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Heading (optional) | `title` | string |  |  |
| Height (px) | `height` | number | `420` |  |
| List beside the map | `showList` | boolean | `true` |  |
| Legend under the map | `showLegend` | boolean | `true` |  |
| Group nearby points | `cluster` | boolean | `false` |  |
| Point size (px) | `pointSize` | number | `8` |  |
| Fixed centre: latitude (blank = fit all points) | `centerLat` | number |  |  |
| Fixed centre: longitude | `centerLng` | number |  |  |
| Zoom with a fixed centre | `zoom` | number | `5` |  |
| Zoom when flying to a point | `focusZoom` | number | `12` |  |
| Refit when the data changes (e.g. a filter) | `refit` | boolean | `true` |  |

### Heat and sized circles

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Display | `display` | choice: Points (default), Heat (density, zoom in to see the records), Graduated (circles sized and coloured by value), Both (heat underneath, points on top) | `points` |  |
| Show a Points / Heat switch on the map | `showModeToggle` | boolean | `false` |  |
| Heat weight field (number, blank = each record counts 1) | `weightField` | field |  |  |
| Roll up by field, for example site (heat and graduated) | `aggregateBy` | field |  |  |
| Roll up as | `aggregateFn` | choice: Sum, Count of records, Average, Highest | `sum` |  |
| Heat radius (px) | `heatRadius` | number | `28` |  |
| Heat intensity | `heatIntensity` | number | `1` |  |
| Heat opacity (0 to 1) | `heatOpacity` | number | `0.85` |  |
| Heat colours, low to high (roles or #hex, comma list; blank = success, warning, error) | `heatColours` | string |  |  |
| Zoom at which heat has faded to individual points | `heatMaxZoom` | number | `9` |  |
| Circle size field (number, blank = record count) | `sizeField` | field |  |  |
| Smallest circle radius (px) | `minRadius` | number | `8` |  |
| Largest circle radius (px) | `maxRadius` | number | `34` |  |
| Circle colour field (blank = the size value) | `colourField` | field |  |  |
| Colour bands: up to three thresholds, low to high (for example 5,10,16; blank = colour rules above) | `bandThresholds` | string |  |  |
| Band colour: low | `bandLowColour` | choice: Error (red), Orange, Warning (amber), Success (green), Primary, Neutral (grey) | `success` |  |
| Band colour: medium | `bandMediumColour` | choice: Error (red), Orange, Warning (amber), Success (green), Primary, Neutral (grey) | `warning` |  |
| Band colour: high | `bandHighColour` | choice: Error (red), Orange, Warning (amber), Success (green), Primary, Neutral (grey) | `orange` |  |
| Band colour: critical | `bandCriticalColour` | choice: Error (red), Orange, Warning (amber), Success (green), Primary, Neutral (grey) | `error` |  |
| Start with the heat / size legend collapsed | `legendCollapsed` | boolean | `false` |  |
| Filter this model when a rolled-up feature is clicked (optional) | `targetModel` | model |  |  |
| Filtered model: its field name (blank = same as the roll-up field) | `targetField` | string |  |  |

### Behaviour

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Map style URL (blank = OpenStreetMap tiles) | `styleUrl` | string |  |  |
| Ctrl/two fingers to zoom (page scrolls past the map) | `cooperative` | boolean | `true` |  |
| MapLibre script URL | `libraryUrl` | string | `https://unpkg.com/maplibre-gl@4.3.2/dist/maplibre-gl.js` |  |
| MapLibre stylesheet URL | `libraryCss` | string | `https://unpkg.com/maplibre-gl@4.3.2/dist/maplibre-gl.css` |  |

### Text

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Popup link | `textOpen` | string | `Open` |  |
| No points | `textEmpty` | string | `No locations to show.` |  |
| Map error ({error}) | `textMapError` | string | `The map couldn't load: {error}` |  |
| Heat legend: low end | `textHeatLow` | string | `Lower` |  |
| Heat legend: high end | `textHeatHigh` | string | `Higher` |  |
| Heat legend: accessible description ({low}, {high}) | `textLegendHeat` | string | `Heat map: colour runs from {low} to {high}.` |  |
| Heat legend: heading ({field}) | `textLegendHeatTitle` | string | `Heat: {field}` |  |
| Legend: button name | `textLegend` | string | `Legend` |  |
| Size legend: scale note | `textLegendScale` | string | `Samples drawn smaller than on the map` |  |
| Size legend: heading ({field}) | `textLegendSize` | string | `Circle size: {field}` |  |
| Colour legend: heading ({field}) | `textLegendColour` | string | `Colour: {field}` |  |
| Name used for the count of records in legends | `textLegendCount` | string | `Records` |  |
| Band name: low | `textBandLow` | string | `Low` |  |
| Band name: medium | `textBandMedium` | string | `Medium` |  |
| Band name: high | `textBandHigh` | string | `High` |  |
| Band name: critical | `textBandCritical` | string | `Critical` |  |
| Band range: lowest ({n}) | `textRangeUnder` | string | `under {n}` |  |
| Band range: middle ({a}, {b}) | `textRangeBetween` | string | `{a} to under {b}` |  |
| Band range: highest ({n}) | `textRangeFrom` | string | `{n} or more` |  |
| Roll-up name: sum | `textFnSum` | string | `Total` |  |
| Roll-up name: count | `textFnCount` | string | `Records` |  |
| Roll-up name: average | `textFnAvg` | string | `Average` |  |
| Roll-up name: highest | `textFnMax` | string | `Highest` |  |
| Roll-up popup: count line ({count}, {noun}) | `textGroupCount` | string | `{count} {noun}` |  |
| Roll-up popup: value line ({fn}, {value}) | `textGroupValue` | string | `{fn}: {value}` |  |
| Roll-up popup: more rows than listed ({n}) | `textGroupMore` | string | `and {n} more` |  |
| One record is called | `textSingular` | string | `record` |  |
| Several records are called | `textPlural` | string | `records` |  |
| Switch: accessible name | `textModeGroup` | string | `Map view` |  |
| Switch: points | `textModePoints` | string | `Points` |  |
| Switch: heat | `textModeHeat` | string | `Heat` |  |
| Filtering bar ({value}, {count}, {noun}) | `textFiltered` | string | `Showing {value} ({count} {noun}) in the table` |  |
| Filtering bar: clear link | `textClear` | string | `Clear` |  |
| Filtering error | `textFilterError` | string | `Couldn't filter the table.` |  |
| Setup message | `textNoModel` | string | `Map: choose a model and the latitude and longitude fields in the component's properties.` |  |


## NX Kit - Address finder

XML tag: `<nxkit__address/>`

NX Kit: address finder, attribute schema. Address box with suggestions as you type; writes the chosen address and its coordinates (and optionally its parts) to the record.

**Required to start:** Record model (first row is updated)

### Data

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Record model (first row is updated) | `model` | model |  | Required |
| Address field | `addressField` | field |  |  |
| Latitude field (optional) | `latField` | field |  |  |
| Longitude field (optional) | `lngField` | field |  |  |
| Suburb or city field (optional) | `suburbField` | field |  |  |
| State field (optional) | `stateField` | field |  |  |
| Postcode field (optional) | `postcodeField` | field |  |  |
| Country field (optional) | `countryField` | field |  |  |

### Display

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Label (optional) | `label` | string |  |  |
| Show the saved coordinates | `showCoords` | boolean | `true` |  |

### Behaviour

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Address service | `provider` | choice: Photon (free, OpenStreetMap), LocationIQ (needs a key) | `photon` |  |
| API key (LocationIQ; visible in the page, restrict it to your domain) | `apiKey` | string |  |  |
| Only these countries (ISO codes, e.g. au, nz) | `countries` | string |  |  |
| Prefer results near: latitude (Photon, optional) | `biasLat` | number |  |  |
| Prefer results near: longitude | `biasLng` | number |  |  |
| Search after this many characters | `minChars` | number | `3` |  |
| Wait after typing (ms) | `delayMs` | number | `350` |  |
| Suggestions shown | `maxResults` | number | `6` |  |
| Save the record when an address is picked | `saveOnPick` | boolean | `true` |  |
| URL flag that forces read-only | `roParam` | string | `nxRO` |  |

### Text

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Placeholder | `textPlaceholder` | string | `Start typing an address` |  |
| Searching | `textSearching` | string | `Searching...` |  |
| No matches | `textNoResults` | string | `No matching addresses.` |  |
| Saved | `textSaved` | string | `Address saved.` |  |
| Picked, not saved | `textUnsaved` | string | `Address set. Save the record to keep it.` |  |
| Coordinates ({lat}, {lng}) | `textCoords` | string | `Location: {lat}, {lng}` |  |
| No address (read-only) | `textNone` | string | `No address.` |  |
| Key missing | `textNeedKey` | string | `Add the LocationIQ key in the component's properties.` |  |
| Attribution (Photon) | `textAttribution` | string | `Addresses © OpenStreetMap contributors, via Photon` |  |
| No record | `textNoRecord` | string | `No record to update.` |  |
| Error ({error}) | `textError` | string | `Address lookup failed: {error}` |  |
| Setup message | `textNoModel` | string | `Address finder: choose a model and the address field in the component's properties.` |  |


## NX Kit - Rating

XML tag: `<nxkit__rating/>`

NX Kit: rating, attribute schema. Rate a record (satisfaction, quality, priority) or show the average rating across many records with a bar per score.

**Required to start:** Model

### Data

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Model | `model` | model |  | Required |
| Rating field (number) | `field` | field |  |  |
| Mode | `mode` | choice: Rate the first row, Average across all rows | `record` |  |

### Display

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Heading (optional) | `title` | string |  |  |
| Highest score | `max` | number | `5` |  |
| Shape | `shape` | choice: Stars, Hearts, Circles | `star` |  |
| Size (px) | `size` | number | `24` |  |
| Word for score {n} (optional) (rows 1 to 10) | `word{n}Text` | string |  |  |
| Summary: bar per score | `showBars` | boolean | `true` |  |

### Behaviour

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Let users rate | `allowEdit` | boolean | `true` |  |
| Click the same score again to clear | `allowClear` | boolean | `true` |  |
| Save when rated | `saveOnRate` | boolean | `true` |  |
| URL flag that forces read-only | `roParam` | string | `nxRO` |  |

### Text

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Screen reader ({value}, {max}) | `textAria` | string | `Rating: {value} out of {max}` |  |
| Average, screen reader ({avg}, {max}, {n}) | `textAverage` | string | `Average {avg} out of {max} from {n} ratings` |  |
| Ratings count ({n}) | `textCount` | string | `{n} ratings` |  |
| Saved | `textSaved` | string | `Saved.` |  |
| No ratings | `textNoRatings` | string | `No ratings yet.` |  |
| No record | `textNoRecord` | string | `Nothing to rate.` |  |
| Error ({error}) | `textError` | string | `Couldn't save the rating: {error}` |  |
| Setup message | `textNoModel` | string | `Rating: choose a model and the rating field in the component's properties.` |  |


## NX Kit - Progress ring

XML tag: `<nxkit__progress/>`

NX Kit: progress ring and gauge, attribute schema. One number against a target as a ring, a half-circle gauge or a bar: completion of a checklist, budget used, actions closed, units against plan.

**Required to start:** Model

### Data

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Model | `model` | model |  | Required |
| Number comes from | `source` | choice: A field on the first row, Share of rows that are done, Number of rows | `field` |  |
| Value field (field mode) | `valueField` | field |  |  |
| Target field (field mode, optional) | `targetField` | field |  |  |
| Target (field and count modes) | `target` | number | `100` |  |
| Status field (share mode) | `statusField` | field |  |  |
| Values that count as done (share mode) | `doneValues` | string | `Done, Closed, Complete, Approved` |  |

### Display

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Layout | `layout` | choice: Ring, Half-circle gauge, Bar | `ring` |  |
| Label (optional) | `title` | string |  |  |
| Middle shows | `display` | choice: Percent, Value, Value / target | `percent` |  |
| Unit after the value (optional) | `unit` | string |  |  |
| Decimals | `decimals` | number | `0` |  |
| Size (px, ring and gauge) | `size` | number | `140` |  |
| Thickness | `thickness` | number | `12` |  |
| Colour | `colour` | choice: By thresholds, Primary, Success, Warning, Error, Neutral | `auto` |  |
| Thresholds: red below (%) | `warnBelow` | number | `50` |  |
| Thresholds: green from (%) | `goodAt` | number | `80` |  |
| Lower is better (e.g. budget used) | `lowerIsBetter` | boolean | `false` |  |
| Caption under it | `showCaption` | boolean | `true` |  |

### Text

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Caption ({value}, {target}, {unit}, {pct}) | `textCaption` | string | `{value}{unit} of {target}{unit}` |  |
| Caption, share mode ({value}, {target}, {pct}) | `textShare` | string | `{value} of {target} done` |  |
| Setup message | `textNoModel` | string | `Progress: choose a model and where the number comes from in the component's properties.` |  |


## NX Kit - Fill from a document

XML tag: `<nxkit__docfill/>`

NX Kit: fill from a document, attribute schema. Read an invoice, quote, form or report and offer to fill the record from it. The reading is in the browser; the extraction is a workflow (e.g. calling an agentflow) or action sequence the builder supplies, which writes JSON back. The document can come from the user's device, from pasted text, or from a Tables file field already on the record (Apps 17.14.2+).

**Required to start:** Record model (first row is filled)

### Data

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Record model (first row is filled) | `model` | model |  | Required |
| Record key field sent to the extraction (blank = row id) | `keyField` | field |  |  |
| Result field (long text; the extraction writes JSON here) | `resultField` | field |  |  |
| Detail {n}: its name in the extraction result (rows 1 to 10) | `detail{n}Key` | string |  |  |
| Detail {n}: field to fill (rows 1 to 10) | `detail{n}Field` | field |  |  |
| Detail {n}: label (blank = the field name) (rows 1 to 10) | `detail{n}Label` | string |  |  |
| Offer documents already in this file field (optional) | `fileField` | field |  |  |
| JSON key holding confidence (optional) | `confidenceKey` | string | `confidence` |  |

### Extraction

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Extraction runs as | `runWith` | choice: Component workflow, Page action sequence (inputs text, key) | `workflow` |  |
| Component workflow id | `workflowId` | string |  |  |
| Start variable for the text (without se_) | `textVar` | string | `text` |  |
| Start variable for the record key (without se_) | `keyVar` | string | `recordkey` |  |
| Workflow data source name | `dataSource` | string | `ntx__Automation` |  |
| Action sequence name (sequence mode) | `sequenceName` | string |  |  |
| Check for the result every (seconds) | `pollSeconds` | number | `4` |  |
| Give up after (seconds) | `waitSeconds` | number | `120` |  |
| Longest text sent (characters) | `maxChars` | number | `20000` |  |

### Display

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Heading (optional) | `title` | string |  |  |
| Intro text (optional) | `intro` | string |  |  |
| Let users see the text that was read | `showText` | boolean | `true` |  |

### Behaviour

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Let users choose a document from their device | `allowUpload` | boolean | `true` |  |
| Attach a document from the device to the file field when values are used | `attachUpload` | boolean | `false` |  |
| Allow pasting text | `allowPaste` | boolean | `true` |  |
| Read photos and scans (OCR in the browser, slower) | `allowOcr` | boolean | `false` |  |
| OCR language | `ocrLang` | string | `eng` |  |
| PDF pages read | `maxPages` | number | `10` |  |
| Save when values are used | `saveOnUse` | boolean | `true` |  |
| pdf.js script URL | `pdfUrl` | string | `https://unpkg.com/pdfjs-dist@3.11.174/build/pdf.min.js` |  |
| pdf.js worker URL | `pdfWorkerUrl` | string | `https://unpkg.com/pdfjs-dist@3.11.174/build/pdf.worker.min.js` |  |
| Tesseract.js script URL | `ocrUrl` | string | `https://unpkg.com/tesseract.js@5.1.1/dist/tesseract.min.js` |  |
| Tesseract.js worker URL | `ocrWorkerUrl` | string | `https://unpkg.com/tesseract.js@5.1.1/dist/worker.min.js` |  |
| Tesseract.js engine folder URL | `ocrCoreUrl` | string | `https://unpkg.com/tesseract.js-core@5.1.1` |  |
| Tesseract.js language data URL | `ocrLangUrl` | string | `https://tessdata.projectnaptha.com/4.0.0` |  |

### Text

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Choose file button | `textChoose` | string | `Choose a document` |  |
| Paste button | `textPaste` | string | `Paste text instead` |  |
| Heading for the record's documents | `textOnRecord` | string | `Documents on this record` |  |
| Read button (record document) | `textRead` | string | `Read` |  |
| Opening a record document ({name}) | `textOpening` | string | `Opening {name}...` |  |
| No documents on the record | `textNoFiles` | string | `No documents on this record yet.` |  |
| Attached ({name}) | `textAttached` | string | `{name} attached to the record.` |  |
| File field not available | `textNoFileSupport` | string | `The file field needs Nintex Apps 17.14.2 or later and a Tables file column.` |  |
| Paste box placeholder | `textPastePlaceholder` | string | `Paste the document text here` |  |
| Pasted text name | `textPasted` | string | `Pasted text` |  |
| Reading | `textReading` | string | `Reading the document...` |  |
| OCR running | `textOcr` | string | `Reading the image (this can take a minute)...` |  |
| Ready ({name}, {chars}) | `textReady` | string | `{name}: {chars} characters read.` |  |
| Extract button | `textExtract` | string | `Find the details` |  |
| Show text | `textShowText` | string | `Show the text that was read` |  |
| Sending | `textSending` | string | `Sending for extraction...` |  |
| Waiting ({seconds}) | `textWaiting` | string | `Extracting the details... ({seconds}s)` |  |
| Found ({n}) | `textFound` | string | `{n} details found. Check them before you use them.` |  |
| Confidence ({pct}) | `textConfidence` | string | `Confidence {pct}%` |  |
| Current value ({value}) | `textNow` | string | `Now: {value}` |  |
| Currently empty | `textEmptyNow` | string | `Now: empty` |  |
| Use button | `textUse` | string | `Use` |  |
| Use all button | `textUseAll` | string | `Use all` |  |
| In use | `textInUse` | string | `In use` |  |
| Another document | `textAnother` | string | `Another document` |  |
| Saved ({n}) | `textSaved` | string | `Fields filled and saved: {n}.` |  |
| Used, not saved | `textUnsaved` | string | `Filled. Save the record to keep it.` |  |
| Nothing found | `textNothing` | string | `No details matching this record's fields were found.` |  |
| PDF has no text | `textScanned` | string | `That PDF has no text layer (it's a scan). Turn on reading photos and scans, or paste the text.` |  |
| Images not allowed | `textNoOcr` | string | `Reading images isn't turned on. Choose a PDF or text file, or paste the text.` |  |
| Timed out | `textTimeout` | string | `No result arrived in time. Try again, or check the extraction workflow.` |  |
| No record | `textNoRecord` | string | `No record to fill.` |  |
| Error ({error}) | `textError` | string | `Something went wrong: {error}` |  |
| Setup message | `textNoModel` | string | `Fill from a document: choose a model, the result field, the field map and the extraction workflow or sequence in the component's properties.` |  |


## NX Kit - Share access

XML tag: `<nxkit__share/>`

NX Kit: share access, attribute schema. A Share button for a dashboard or page. The user enters a colleague's work email; the component checks the email domain and starts a workflow (or an action sequence) that grants access and sends the link. The component never grants access itself and holds no credentials: adding a tenant user and putting them in a group needs an administrator, so that lives in the workflow. An optional share log model lists who the page has been shared with and the state of each request. Follows the NX Kit property standard: pickers and numbered slots, no typed formats.

**Required to start:** nothing

### Data

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Share log model (one row per share; blank = no list) | `model` | model |  |  |
| Log: colleague's email field | `emailField` | field |  |  |
| Log: colleague's name field (optional) | `nameField` | field |  |  |
| Log: status field | `statusField` | field |  |  |
| Log: access level field (optional) | `levelField` | field |  |  |
| Log: date field (optional) | `dateField` | field |  |  |
| Log: shared-by field (optional) | `byField` | field |  |  |
| Status {n}: value (rows 1 to 6) | `status{n}Value` | string |  |  |
| Status {n}: colour (rows 1 to 6) | `status{n}Colour` | choice: Default, Primary, Success (green), Warning (amber), Error (red), Neutral (grey) |  |  |
| Still in progress: status value {n} (rows 1 to 4) | `pending{n}Value` | string |  |  |

### What Share starts

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Share starts | `runWith` | choice: A component workflow, An action sequence on the page | `workflow` |  |
| Component workflow id | `workflowId` | string |  |  |
| Action sequence name | `sequenceName` | string |  |  |
| Start variable for the email | `varEmail` | string | `email` |  |
| Start variable for the first name | `varFirstName` | string | `firstName` |  |
| Start variable for the last name | `varLastName` | string | `lastName` |  |
| Start variable for the access level's group | `varLevel` | string | `group` |  |
| Start variable for the access level's label | `varLevelLabel` | string | `level` |  |
| Start variable for the link | `varLink` | string | `link` |  |
| Start variable for the note | `varNote` | string | `note` |  |
| Start variable for who shared (email) | `varBy` | string | `requestedBy` |  |
| Start variable for who shared (name) | `varByName` | string | `requestedByName` |  |
| Link to share (blank = this page) | `linkUrl` | template |  |  |

### Who can be invited

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Allowed email domain {n} (none = your own domain) (rows 1 to 6) | `domain{n}Value` | string |  |  |
| Allow sharing with yourself (for testing) | `allowSelf` | boolean | `false` |  |

### Access levels

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Level {n}: name shown (rows 1 to 4) | `level{n}Label` | string |  |  |
| Level {n}: value sent to the workflow (the workflow must map it to a group from its own list; see the connector README) (rows 1 to 4) | `level{n}Value` | string |  |  |

### Display

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Heading (optional) | `title` | string |  |  |
| Show the form straight away (no Share button) | `startOpen` | boolean | `false` |  |
| Ask for the colleague's name | `askName` | boolean | `true` |  |
| Offer a note to include | `askNote` | boolean | `true` |  |
| Show the link with a Copy button | `showLink` | boolean | `true` |  |
| List who it has been shared with | `showList` | boolean | `true` |  |
| Most rows in the list | `maxRows` | number | `8` |  |

### Behaviour

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Re-read the log every (seconds) while a share is in progress | `pollSeconds` | number | `5` |  |
| Stop re-reading after (minutes) | `pollMinutes` | number | `3` |  |

### Text

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Share button | `textShare` | string | `Share` |  |
| Form intro | `textIntro` | string | `Share this page with a colleague. They'll get an email with the link once access is set up.` |  |
| Email label | `textEmail` | string | `Work email` |  |
| First name label | `textFirst` | string | `First name` |  |
| Last name label | `textLast` | string | `Last name` |  |
| Access level label | `textLevel` | string | `Access` |  |
| Note label | `textNote` | string | `Note (optional)` |  |
| Send button | `textSend` | string | `Share access` |  |
| Send button while working | `textSending` | string | `Sending...` |  |
| Cancel button | `textCancel` | string | `Cancel` |  |
| Request sent ({email}) | `textSent` | string | `Request sent for {email}. They'll get an email when access is ready.` |  |
| Email not valid | `textBadEmail` | string | `Enter a full work email address.` |  |
| Domain not allowed ({domains}) | `textBadDomain` | string | `You can only share with people at {domains}.` |  |
| Sharing with yourself | `textSelf` | string | `That's your own email. You already have access.` |  |
| Already shared ({email}, {status}) | `textAlready` | string | `{email} already has a share: {status}.` |  |
| Name missing | `textNeedName` | string | `Enter their first and last name.` |  |
| Error ({error}) | `textError` | string | `Couldn't send the share: {error}` |  |
| Link label | `textLink` | string | `Link` |  |
| Copy button | `textCopy` | string | `Copy` |  |
| Copied | `textCopied` | string | `Copied` |  |
| List heading | `textListTitle` | string | `Shared with` |  |
| List empty | `textListEmpty` | string | `Not shared with anyone yet.` |  |
| Shared by ({name}) | `textBy` | string | `by {name}` |  |
| Setup message | `textNoTarget` | string | `Share access: choose the workflow or action sequence that Share starts, in the component's properties.` |  |


## NX Kit - File gallery

XML tag: `<nxkit__gallery/>`

NX Kit: file gallery, attribute schema. Shows the files in a Tables file field (Nintex Apps 17.14.2+) as tiles or a list, with preview of images, PDFs and text in place, and download. Record mode: the files on one record (the model's first row); optionally lets people add files (drop or choose) and remove them. Library mode: every row of the model is a document (title, category, description, its files), with search and category chips: a help centre, policy library or resource hub.

**Required to start:** Model, File field (Tables file column)

### Data

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Model | `model` | model |  | Required |
| File field (Tables file column) | `fileField` | field |  | Required |
| Show | `mode` | choice: The files on one record (first row), A library: one card per row | `record` |  |
| Library: title field | `titleField` | field |  |  |
| Library: description field (optional) | `descriptionField` | field |  |  |
| Library: category field (optional, gives the chips) | `categoryField` | field |  |  |
| Library: date field (optional) | `dateField` | field |  |  |

### Behaviour

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Files shown | `fileTypes` | choice: All files, Images only, Everything except images | `all` |  |
| Open a preview when a file is clicked (images, PDFs, text) | `preview` | boolean | `true` |  |
| Record mode: let people add files | `allowUpload` | boolean | `false` |  |
| Record mode: let people remove files | `allowRemove` | boolean | `false` |  |
| Save the record when files are added or removed | `saveOnChange` | boolean | `true` |  |
| Library: search box | `showSearch` | boolean | `true` |  |
| Library: category chips | `showCategories` | boolean | `true` |  |
| URL flag that forces read-only | `roParam` | string | `nxRO` |  |

### Display

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Heading (optional) | `title` | string |  |  |
| Layout | `layout` | choice: Tiles (thumbnails), List | `tiles` |  |
| Tile width (px) | `tileSize` | number | `160` |  |
| Show file sizes | `showSizes` | boolean | `true` |  |
| Most files or cards shown (0 = all) | `maxFiles` | number | `0` |  |

### Text

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Drop zone | `textAdd` | string | `Drop files here or` |  |
| Choose files link | `textChoose` | string | `choose files` |  |
| Uploading ({name}) | `textUploading` | string | `Adding {name}...` |  |
| Added ({n}) | `textAdded` | string | `Added {n} files.` |  |
| Added one file | `textAddedOne` | string | `Added 1 file.` |  |
| Changed, not saved | `textUnsaved` | string | `Save the record to keep the change.` |  |
| Remove button | `textRemove` | string | `Remove` |  |
| Confirm remove ({name}) | `textConfirmRemove` | string | `Remove {name} from this record?` |  |
| Confirm yes | `textYes` | string | `Remove` |  |
| Confirm no | `textNo` | string | `Keep` |  |
| Removed ({name}) | `textRemoved` | string | `{name} removed.` |  |
| Download | `textDownload` | string | `Download` |  |
| Open in a new tab | `textNewTab` | string | `Open in new tab` |  |
| Close preview | `textClose` | string | `Close` |  |
| Previous file | `textPrev` | string | `Previous` |  |
| Next file | `textNext` | string | `Next` |  |
| No preview | `textNoPreview` | string | `There's no preview for this type of file. Download it to open it.` |  |
| Search placeholder | `textSearch` | string | `Search` |  |
| All chip | `textAll` | string | `All` |  |
| Count ({n}) | `textCount` | string | `{n} files` |  |
| Count, one file | `textCountOne` | string | `1 file` |  |
| Library count ({n}) | `textCards` | string | `{n} documents` |  |
| Library count, one | `textCardsOne` | string | `1 document` |  |
| More files on a card ({n}) | `textMore` | string | `+{n} more` |  |
| Loading | `textLoading` | string | `Loading files...` |  |
| No files | `textEmpty` | string | `No files yet.` |  |
| Nothing matches | `textNoMatch` | string | `Nothing matches.` |  |
| No record | `textNoRecord` | string | `No record selected.` |  |
| Error ({error}) | `textError` | string | `Something went wrong: {error}` |  |
| File field not available | `textNoFileSupport` | string | `File gallery: the file field needs Nintex Apps 17.14.2 or later and a Tables file column.` |  |
| Setup message | `textNoModel` | string | `File gallery: choose a model and its file field in the component's properties.` |  |


## NX Kit - Risk heat map

XML tag: `<nxkit__heatmap/>`

NX Kit: risk heat map, attribute schema. A likelihood by impact matrix (5 by 5 unless you change it) that counts the rows of any page model in each cell, for risk registers and any other scored records (CAPA, safety observations, audit findings). Each cell is coloured by its rating band, from score = likelihood x impact. Select a cell to list its rows underneath, or to filter another model on the page (a table of the same records) to just those rows. An optional second pair of fields adds an Inherent / Residual style toggle. Three styles: count (cells coloured by band, each showing how many rows are in it), score (the classic risk matrix: each cell shows its score, with a count badge) and plot (a smooth gradient with each row drawn as a numbered marker; with a second pair of fields, hollow markers at the first pair join filled markers at the second by an arrow, so the effect of treatment shows). Also: axis swap and origin corner, a risk appetite line (a fixed score, or read from a model: its first row, or one row per group with the line following the chosen group chip), percent or no values, proportional circles, group chips, PNG and CSV export, and a compact mode for dashboard tiles. Plot markers carry their label only when they are big enough to read (9px radius or more); in a crowded cell they become plain dots, with the label in the tooltip and the accessible name. Movement: the first pair of fields (the first view, for example Inherent) is where a row starts, drawn as a hollow marker; the second pair (the second view, for example Residual) is where it ends, a filled marker joined to the first by an arrow (movementMode rows; the arrows are faint until a marker is hovered, focused or selected), or, with movementMode flows, one arrow per pair of cells with a count and a bubble per cell. Left on its default (auto), rows switches to flows when more than 30 rows moved (movementAutoFlows). A row whose two positions are the same shows one filled marker. With movement on, the view toggle is hidden. Every word shown is a property. Placeholders are listed on each text property.

**Required to start:** Model to count (one row per risk)

### Data

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Model to count (one row per risk) | `model` | model |  | Required |
| Likelihood field (whole number, 1 to the matrix size) | `likelihoodField` | field |  |  |
| Impact field (whole number, 1 to the matrix size) | `impactField` | field |  |  |
| Second view: likelihood field (optional, for example residual) | `likelihood2Field` | field |  |  |
| Second view: impact field (optional, set both to show the toggle) | `impact2Field` | field |  |  |
| Title field for the list of rows (optional) | `titleField` | field |  |  |
| Marker label field, for example risk number (plot style; optional, falls back to the row number) | `labelField` | field |  |  |
| Group field for the chip filter above the matrix, for example category or site (optional) | `groupField` | field |  |  |

### Appetite

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Risk appetite: highest score inside appetite (optional, draws a bold line) | `appetiteScore` | number |  |  |
| Model holding the appetite (optional; its first row is used, or one row per group when the group field below is set) | `appetiteModel` | model |  |  |
| Field on that model with the appetite score (overrides the number above when it has a value) | `appetiteField` | field |  |  |
| Field on that model naming the group each row is for, for example category (optional: with a group chip chosen, the row whose value equals the chip sets the line) | `appetiteGroupField` | field |  |  |
| With All chosen (and a group field set above), the appetite line is | `appetiteAllMode` | choice: Hidden (each group has its own appetite), The lowest appetite of any group (the strictest), The highest appetite of any group | `hide` |  |

### Rating bands

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Critical from score (likelihood x impact) | `criticalFrom` | number | `16` |  |
| Critical colour | `criticalColour` | choice: Error (red), Orange, Warning (amber), Success (green), Primary, Neutral (grey) | `error` |  |
| High from score | `highFrom` | number | `10` |  |
| High colour | `highColour` | choice: Error (red), Orange, Warning (amber), Success (green), Primary, Neutral (grey) | `orange` |  |
| Medium from score (anything lower is Low) | `mediumFrom` | number | `5` |  |
| Medium colour | `mediumColour` | choice: Error (red), Orange, Warning (amber), Success (green), Primary, Neutral (grey) | `warning` |  |
| Low colour | `lowColour` | choice: Error (red), Orange, Warning (amber), Success (green), Primary, Neutral (grey) | `success` |  |

### Behaviour

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Filter this model when a cell is selected (optional, instead of the list underneath) | `targetModel` | model |  |  |
| Filtered model: its likelihood field name (blank = same name) | `targetLikelihoodField` | string |  |  |
| Filtered model: its impact field name (blank = same name) | `targetImpactField` | string |  |  |
| Filtered model: its second-view likelihood field name (blank = same name) | `targetLikelihood2Field` | string |  |  |
| Filtered model: its second-view impact field name (blank = same name) | `targetImpact2Field` | string |  |  |
| Filtered model: its marker label field name, used when a plot marker is selected (blank = same name) | `targetLabelField` | string |  |  |
| Filtered model: its group field name, used by the chips (blank = same name) | `targetGroupField` | string |  |  |
| Most rows to list under the matrix | `listMax` | number | `25` |  |
| Publish this event when a cell is selected or cleared (optional) | `clickEvent` | string |  |  |

### Display

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Style | `style` | choice: Count: cells coloured by rating, showing how many rows, Score: classic risk matrix, showing each cell's score, Plot: gradient with a numbered marker per row | `count` |  |
| Plot: show movement from the first pair of fields (hollow) to the second (filled) with an arrow, when both are set | `showMovement` | boolean | `true` |  |
| Plot movement drawn as | `movementMode` | choice: Automatic: rows, or flows when more rows moved than the number below, Rows: an arrow for each row that moved (the arrows fade until a marker is hovered, focused or selected), Flows: one arrow for each pair of cells, thicker with more rows and labelled with the count | `auto` |  |
| Automatic movement: switch to flows when more rows than this moved | `movementAutoFlows` | number | `30` |  |
| Count and score styles: value shown (the count) | `valueMode` | choice: Count, Percent of rows shown, None | `count` |  |
| Count style: draw a circle in each cell sized by its count | `scaleByCount` | boolean | `false` |  |
| Put likelihood across the bottom and impact up the side | `axisSwap` | boolean | `false` |  |
| Level 1 starts at | `originCorner` | choice: Bottom left (levels rise upwards), Top left (levels rise downwards) | `bottom-left` |  |
| Compact (for dashboard tiles: no axis titles, level names or legend, tighter spacing) | `compact` | boolean | `false` |  |
| Show an Export menu (Download PNG and Download CSV) | `showExport` | boolean | `false` |  |
| Heading (optional) | `title` | string |  |  |
| Matrix size (2 to 10 levels each way) | `size` | number | `5` |  |
| Cell width (px) | `cellSize` | number | `60` |  |
| Vertical axis title | `likelihoodTitle` | string | `Likelihood` |  |
| Horizontal axis title | `impactTitle` | string | `Impact` |  |
| Likelihood level names, lowest first (comma separated, optional) | `likelihoodLabels` | string |  |  |
| Impact level names, lowest first (comma separated, optional) | `impactLabels` | string |  |  |
| Show the rating legend | `showLegend` | boolean | `true` |  |

### Text

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Toggle: first view | `textView1` | string | `Inherent` |  |
| Toggle: second view | `textView2` | string | `Residual` |  |
| Toggle: accessible name | `textViewGroup` | string | `Rating view` |  |
| Score style legend: action for critical | `textActionCritical` | string | `Stop` |  |
| Score style legend: action for high | `textActionHigh` | string | `Urgent action` |  |
| Score style legend: action for medium | `textActionMedium` | string | `Action` |  |
| Score style legend: action for low | `textActionLow` | string | `Monitor` |  |
| Legend: appetite line ({score}) | `textAppetite` | string | `Appetite {score}` |  |
| Legend: appetite line for the chosen group ({group}, {score}) | `textAppetiteGroup` | string | `{group} appetite {score}` |  |
| Legend: appetite line when it is the lowest of the groups ({score}) | `textAppetiteMin` | string | `Lowest appetite {score}` |  |
| Legend: appetite line when it is the highest of the groups ({score}) | `textAppetiteMax` | string | `Highest appetite {score}` |  |
| Group chips: all | `textAll` | string | `All` |  |
| Group chips: accessible name | `textGroupLabel` | string | `Filter by group` |  |
| Export menu button | `textExport` | string | `Export` |  |
| Export menu: PNG | `textExportPng` | string | `Download PNG` |  |
| Export menu: CSV | `textExportCsv` | string | `Download CSV` |  |
| Plot marker accessible name ({title}, {label}, {likelihood}, {l}, {impact}, {i}, {score}, {rating}) | `textMarkerLabel` | string | `{title}, {likelihood} {l}, {impact} {i}, score {score}, {rating}` |  |
| Plot tooltip: movement line ({from}, {fromScore}, {to}, {toScore}) | `textTipMove` | string | `{from} {fromScore} to {to} {toScore}` |  |
| Tooltip: position line ({likelihood}, {l}, {impact}, {i}) | `textTipPosition` | string | `{likelihood} {l}, {impact} {i}` |  |
| Rating name: critical | `textCritical` | string | `Critical` |  |
| Rating name: high | `textHigh` | string | `High` |  |
| Rating name: medium | `textMedium` | string | `Medium` |  |
| Rating name: low | `textLow` | string | `Low` |  |
| One row is called | `textSingular` | string | `risk` |  |
| Several rows are called | `textPlural` | string | `risks` |  |
| Matrix accessible name (when there is no heading) | `textMatrix` | string | `Risk heat map` |  |
| Cell accessible name ({likelihood}, {l}, {impact}, {i}, {rating}, {count}, {noun}) | `textCellLabel` | string | `{likelihood} {l}, {impact} {i}, {rating}, {count} {noun}` |  |
| Tooltip: score line ({score}, {rating}) | `textTipScore` | string | `Score {score}: {rating}` |  |
| Tooltip: count line ({count}, {noun}) | `textTipCount` | string | `{count} {noun}` |  |
| Selected cell heading ({likelihood}, {l}, {impact}, {i}, {count}, {noun}) | `textSelected` | string | `{likelihood} {l}, {impact} {i}: {count} {noun}` |  |
| Heading when another model is filtered (same placeholders) | `textFiltered` | string | `Showing {count} {noun} in the table: {likelihood} {l}, {impact} {i}` |  |
| Clear link | `textClear` | string | `Clear` |  |
| Nothing in the selected cell | `textNone` | string | `Nothing in this cell.` |  |
| More rows than the list shows ({n}) | `textMore` | string | `and {n} more` |  |
| Row without a title | `textUntitled` | string | `(untitled)` |  |
| Rows left out of the matrix ({count}, {noun}) | `textUnscored` | string | `{count} not scored` |  |
| No rows in the model | `textEmpty` | string | `No risks to show yet.` |  |
| Loading | `textLoading` | string | `Loading…` |  |
| Filter failed | `textError` | string | `Couldn't filter the table.` |  |
| Setup message: no model chosen | `textNoModel` | string | `Risk heat map: choose a model in the component's properties.` |  |
| Setup message: fields missing | `textNeedField` | string | `Risk heat map: choose the likelihood and impact fields.` |  |


## NX Kit - Heat table

XML tag: `<nxkit__heattable/>`

NX Kit: heat table, attribute schema. A general tabular heat map. It groups a model's rows into a grid and colours each cell by its value on a continuous colour scale. Three layouts: matrix rows x columns of any two fields (site by category, product by month), each cell an aggregate (count, sum, average, minimum, maximum). cohort a retention style triangle: rows are cohorts (for example the month a CAPA was opened), columns are the periods since, each cell the share of the cohort reached by then. calendar a GitHub style calendar: weeks across, weekdays down, one cell per day. The scale is sequential (one colour, light to strong), diverging (low, middle and high colours around a midpoint) or bands (thresholds with a colour each, like risk ratings). Each row or column can have a scale of its own (rows in different units), or cells can be coloured by a status field (Green, Amber, Red) while still showing their number. Select a cell to list its rows underneath, or to filter another model on the page. Every word shown is a property. Placeholders are listed on each text property.

**Required to start:** Model to summarise (one row per record)

### Data

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Model to summarise (one row per record) | `model` | model |  | Required |
| Layout | `layout` | choice: Matrix (rows by columns), Cohort triangle, Calendar | `matrix` |  |
| Matrix: row field | `rowField` | field |  |  |
| Matrix: group the row field's dates by | `rowBucket` | choice: None (use the value as it is), Day, Week, Month, Quarter, Year | `none` |  |
| Matrix: column field | `columnField` | field |  |  |
| Matrix: group the column field's dates by | `columnBucket` | choice: None (use the value as it is), Day, Week, Month, Quarter, Year | `none` |  |
| Cell value | `aggregate` | choice: Count of rows, Sum of the value field, Average of the value field, Minimum of the value field, Maximum of the value field | `count` |  |
| Value field (a number; not needed to count rows) | `valueField` | field |  |  |
| Title field for the list of rows (optional) | `titleField` | field |  |  |
| Detail field for the list of rows (optional, shown beside the title) | `detailField` | field |  |  |
| Treat this date as today (yyyy-mm-dd, optional; handy for demo data) | `asOf` | string |  |  |

### Cohort layout

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Cohort date field (when the row joined its cohort, for example opened) | `cohortDateField` | field |  |  |
| Event date field (when the event happened, for example closed) | `eventDateField` | field |  |  |
| Cohort period | `cohortPeriod` | choice: Month, Week | `month` |  |
| Columns after period 0 (periods since the cohort date) | `cohortPeriods` | number | `12` |  |
| Percent of | `cohortBase` | choice: The whole cohort (every row with a cohort date), The cohort's period 0 value | `size` |  |
| Cumulative (each cell includes the earlier periods) | `cohortCumulative` | boolean | `false` |  |

### Calendar layout

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Date field (one cell per day) | `dateField` | field |  |  |
| Show the last this many months | `calendarMonths` | number | `12` |  |
| Or from this date (yyyy-mm-dd, replaces the last months) | `calendarFrom` | string |  |  |
| Up to this date (yyyy-mm-dd, blank = today) | `calendarTo` | string |  |  |
| Week starts on | `weekStart` | choice: Monday, Sunday | `mon` |  |

### Colour scale

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Colour scale | `scale` | choice: Sequential (one colour, light to strong), Diverging (low, middle and high colours), Bands (thresholds, each with a colour) | `sequential` |  |
| Sequential: colour | `scaleColour` | choice: Primary, Error (red), Orange, Warning (amber), Success (green), Neutral (grey) | `primary` |  |
| Diverging: low colour | `divergeLow` | choice: Primary, Error (red), Orange, Warning (amber), Success (green), Neutral (grey) | `primary` |  |
| Diverging: middle colour | `divergeMid` | choice: Primary, Error (red), Orange, Warning (amber), Success (green), Neutral (grey) | `neutral` |  |
| Diverging: high colour | `divergeHigh` | choice: Primary, Error (red), Orange, Warning (amber), Success (green), Neutral (grey) | `error` |  |
| Diverging: midpoint (blank = the middle of the values) | `midpoint` | string |  |  |
| Bands: band {n} starts at (a number; values below band 1 use band 1) (rows 1 to 6) | `band{n}From` | string |  |  |
| Bands: band {n} colour (blank = a default) (rows 1 to 6) | `band{n}Colour` | choice: Default, Primary, Error (red), Orange, Warning (amber), Success (green), Neutral (grey) |  |  |
| Bands: band {n} name (optional, shown in the legend) (rows 1 to 6) | `band{n}Label` | string |  |  |
| Reverse the scale (lower is worse: the strongest colour goes to the smallest values) | `reverseScale` | boolean | `false` |  |
| Scale starts at (blank = the smallest cell) | `scaleMin` | string |  |  |
| Scale ends at (blank = the largest cell) | `scaleMax` | string |  |  |
| Colour cells by | `colourBy` | choice: The cell value, The number shown (for example the percent of row) | `value` |  |
| Matrix: colour each cell against | `scaleScope` | choice: Every cell (one scale for the whole grid), Its own row (each row uses the whole colour range: for rows in different units), Its own column | `all` |  |
| Colour by this status field instead of the value (optional, for example Green / Amber / Red; the cell still shows its number) | `colourField` | field |  |  |
| Status colours: status {n} (list from best to worst) (rows 1 to 8) | `colour{n}Value` | string |  |  |
| Status colours: status {n} colour (rows 1 to 8) | `colour{n}Colour` | choice: Default (neutral), Primary, Error (red), Orange, Warning (amber), Success (green), Neutral (grey) |  |  |
| When a cell holds several statuses, colour it by | `colourPick` | choice: The worst status, The latest status (by the date below) | `worst` |  |
| Worst first: status {n} (optional; blank = the status colours reversed) (rows 1 to 8) | `colourOrder{n}Value` | string |  |  |
| Date field for the latest status (blank = the column or row field that is grouped by date, else the last row) | `colourDateField` | field |  |  |

### Order and limits

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Row order | `rowSort` | choice: Alphabetical (chronological for dates), Largest total first, Smallest total first | `alpha` |  |
| Fixed row order: row {n} (listed rows come first, in this order) (rows 1 to 12) | `rowOrder{n}Value` | string |  |  |
| Column order | `columnSort` | choice: Alphabetical (chronological for dates), Largest total first, Smallest total first | `alpha` |  |
| Fixed column order: column {n} (listed columns come first, in this order) (rows 1 to 12) | `columnOrder{n}Value` | string |  |  |
| Most rows to show (the rest join Other; the latest are kept for dates) | `maxRows` | number | `25` |  |
| Most columns to show (the rest join Other; the latest are kept for dates) | `maxColumns` | number | `30` |  |

### Display

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Heading (optional) | `title` | string |  |  |
| Row axis title (optional, shown in the top left corner) | `rowTitle` | string |  |  |
| Column axis title (optional, shown above the columns) | `columnTitle` | string |  |  |
| Show in each cell | `cellDisplay` | choice: Automatic (the value, or nothing on a calendar), The value, Percent of the row, Percent of the column, Percent of the total, Nothing (colour only) | `auto` |  |
| Decimal places (blank = automatic) | `decimals` | string |  |  |
| Prefix for values (for example $) | `valuePrefix` | string |  |  |
| Suffix for values (for example d) | `valueSuffix` | string |  |  |
| Show totals (a total column and row; the cohort size on a cohort) | `showTotals` | boolean | `false` |  |
| Show the colour legend | `showLegend` | boolean | `true` |  |
| Cell width in px (0 = automatic for the layout) | `cellSize` | number | `0` |  |
| Compact (smaller type and tighter cells) | `compact` | boolean | `false` |  |
| Scroll vertically beyond this height in px (0 = never; headers stay in view) | `maxHeight` | number | `0` |  |
| Show a Download CSV button | `showExport` | boolean | `false` |  |
| Download file name | `exportName` | string | `heat-table.csv` |  |

### Behaviour

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Filter this model when a cell is selected (optional) | `targetModel` | model |  |  |
| Filtered model: its field for the rows (matrix row field, cohort date, or calendar date; blank = same name) | `targetRowField` | string |  |  |
| Filtered model: its field for the columns (matrix column field, or cohort event date; blank = same name) | `targetColumnField` | string |  |  |
| List the selected cell's rows underneath | `listRows` | boolean | `true` |  |
| Most rows to list underneath | `listMax` | number | `25` |  |
| Publish this event when a cell is selected or cleared (optional) | `clickEvent` | string |  |  |

### Text

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Month names, January first (comma separated) | `textMonths` | string | `Jan, Feb, Mar, Apr, May, Jun, Jul, Aug, Sep, Oct, Nov, Dec` |  |
| Weekday names, Monday first (comma separated) | `textWeekdays` | string | `Mon, Tue, Wed, Thu, Fri, Sat, Sun` |  |
| Total | `textTotal` | string | `Total` |  |
| Rows or columns grouped together | `textOther` | string | `Other` |  |
| Row or column with no value | `textBlank` | string | `(blank)` |  |
| Cohort size column | `textCohortSize` | string | `Size` |  |
| Cohort column heading, months ({n}) | `textOffsetMonth` | string | `Month {n}` |  |
| Cohort column heading, weeks ({n}) | `textOffsetWeek` | string | `Week {n}` |  |
| Measure name: count | `textCount` | string | `Count` |  |
| Measure name: sum | `textSum` | string | `Sum` |  |
| Measure name: average | `textAverage` | string | `Average` |  |
| Measure name: minimum | `textMin` | string | `Minimum` |  |
| Measure name: maximum | `textMax` | string | `Maximum` |  |
| Measure name on a cohort | `textCohortMeasure` | string | `Share of cohort` |  |
| Cohort value ({pct}, {count}, {base}) | `textCohortValue` | string | `{pct} ({count} of {base})` |  |
| One row is called | `textSingular` | string | `record` |  |
| Several rows are called | `textPlural` | string | `records` |  |
| Grid accessible name (when there is no heading) | `textGrid` | string | `Heat table` |  |
| Cell accessible name ({cell} = row and column together, {row}, {column}, {value}, {n}, {noun}) | `textCellLabel` | string | `{cell}: {value}, {n} {noun}` |  |
| Tooltip: first line ({cell}, {row}, {column}) | `textTipTitle` | string | `{cell}` |  |
| Tooltip: value line ({measure}, {value}) | `textTipValue` | string | `{measure}: {value}` |  |
| Tooltip: rows line ({n}, {noun}) | `textTipRows` | string | `{n} {noun}` |  |
| Percent ({n}) | `textPercent` | string | `{n}%` |  |
| Week heading in full ({date}) | `textWeekOf` | string | `Week of {date}` |  |
| Quarter heading ({n}, {year}) | `textQuarter` | string | `Q{n} {year}` |  |
| Legend: each row has its own scale | `textScaledRow` | string | `Scaled per row` |  |
| Legend: each column has its own scale | `textScaledColumn` | string | `Scaled per column` |  |
| Legend: low end of a row or column scale | `textScaleLow` | string | `Low` |  |
| Legend: high end of a row or column scale | `textScaleHigh` | string | `High` |  |
| Legend: cells with no status | `textNoStatus` | string | `No status` |  |
| Tooltip and accessible name: status ({status}) | `textTipStatus` | string | `Status: {status}` |  |
| Legend: last band ({a}) | `textBandLast` | string | `{a}+` |  |
| Legend: whole number band ({a} to {b}) | `textBandRange` | string | `{a}-{b}` |  |
| Legend: band with decimals ({a}, {b}) | `textBandRangeOpen` | string | `{a} to under {b}` |  |
| Selected cell heading ({cell}, {row}, {column}, {n}, {noun}) | `textSelected` | string | `{cell}: {n} {noun}` |  |
| Heading when another model is filtered (same placeholders) | `textFiltered` | string | `Showing {n} {noun} in the table: {cell}` |  |
| Clear link | `textClear` | string | `Clear` |  |
| Nothing in the selected cell | `textNone` | string | `Nothing in this cell.` |  |
| More rows than the list shows ({n}) | `textMore` | string | `and {n} more` |  |
| Row without a title | `textUntitled` | string | `(untitled)` |  |
| Rows left out for a missing or invalid date ({n}, {noun}) | `textSkipped` | string | `{n} {noun} left out (no usable date)` |  |
| A grouped or blank cell cannot filter another model | `textOtherNoFilter` | string | `This cell groups several values, so the table isn't filtered.` |  |
| Download button | `textExport` | string | `Download CSV` |  |
| No rows in the model | `textEmpty` | string | `Nothing to show yet.` |  |
| Loading | `textLoading` | string | `Loading…` |  |
| Filter failed | `textError` | string | `Couldn't filter the table.` |  |
| Setup message: no model chosen | `textNoModel` | string | `Heat table: choose a model in the component's properties.` |  |
| Setup message: matrix fields missing | `textNeedMatrix` | string | `Heat table: choose the row and column fields.` |  |
| Setup message: cohort fields missing | `textNeedCohort` | string | `Heat table: choose the cohort date and event date fields.` |  |
| Setup message: calendar field missing | `textNeedCalendar` | string | `Heat table: choose the date field.` |  |


## NX Kit - Treemap

XML tag: `<nxkit__treemap/>`

NX Kit: heat treemap, attribute schema. Rectangles sized by one measure and coloured by another, grouped by up to two levels (for example risks by category then site, sized by residual score and coloured by rating band). Each row of any page model is a tile, or the tiles are the groups themselves (aggregate mode). Colour by rating bands, a sequential or diverging scale, or by category. Click a group header to zoom in, click a tile to select it: that either lists the rows underneath or filters another model on the page. Tiles can be reached and used from the keyboard. Every word shown is a property. Placeholders are listed on each text property.

**Required to start:** Model to show (one row per item)

### Data

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Model to show (one row per item) | `model` | model |  | Required |
| Group by (level 1) | `groupField` | field |  |  |
| Then group by (level 2, optional) | `subgroupField` | field |  |  |
| Tile label field (one tile per row) | `labelField` | field |  |  |
| Tiles are | `leafMode` | choice: Rows (one tile per row, grouped), Groups (one tile per deepest group, rows combined) | `rows` |  |
| Title field for the list of rows (optional, defaults to the tile label) | `titleField` | field |  |  |

### Size and colour

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Size field (number; blank, zero and negative rows are left out) | `sizeField` | field |  |  |
| Combine sizes by (groups mode; a tile per row only needs sum or count) | `sizeAggregate` | choice: Sum, Count of rows (no size field needed), Average | `sum` |  |
| Name of the size measure | `sizeLabel` | string | `Size` |  |
| Colour field (number, or text for category colours) | `colourField` | field |  |  |
| Colour by | `colourMode` | choice: Rating bands, Sequential scale, Diverging scale (around a midpoint), Category (one colour per value) | `bands` |  |
| Colour of a group or combined tile | `colourAggregate` | choice: Average, weighted by size, Worst (highest value; furthest from the midpoint on a diverging scale) | `weighted` |  |
| Name of the colour measure | `colourLabel` | string | `Colour` |  |
| Sequential and diverging: lowest value (blank = lowest in the data) | `colourMin` | number |  |  |
| Sequential and diverging: highest value (blank = highest in the data) | `colourMax` | number |  |  |
| Sequential: colour at the high end (the low end is pale) | `sequentialColour` | choice: Error (red), Orange, Warning (amber), Success (green), Primary, Neutral (grey) | `primary` |  |
| Diverging: midpoint value | `midpoint` | number | `0` |  |
| Diverging: colour below the midpoint | `negativeColour` | choice: Error (red), Orange, Warning (amber), Success (green), Primary, Neutral (grey) | `error` |  |
| Diverging: colour above the midpoint | `positiveColour` | choice: Error (red), Orange, Warning (amber), Success (green), Primary, Neutral (grey) | `success` |  |
| Category colour {n}: value (rows 1 to 12) | `cat{n}Value` | string |  |  |
| Category colour {n}: colour (or a #hex colour in the text form) (rows 1 to 12) | `cat{n}Colour` | choice: Automatic, Error (red), Orange, Warning (amber), Success (green), Primary, Neutral (grey) |  |  |

### Rating bands

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Band {n}: name (rows run from the lowest band up) (rows 1 to 6) | `band{n}Label` | string | `Low` |  |
| Band {n}: starts at this value (not needed for band 1) (rows 1 to 6) | `band{n}From` | number |  |  |
| Band {n}: colour (rows 1 to 6) | `band{n}Colour` | choice: Error (red), Orange, Warning (amber), Success (green), Primary, Neutral (grey) | `success` |  |

### Behaviour

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Filter this model when a tile is selected (optional, instead of the list underneath) | `targetModel` | model |  |  |
| Filtered model: its group field name (blank = same name) | `targetGroupField` | string |  |  |
| Filtered model: its sub-group field name (blank = same name) | `targetSubgroupField` | string |  |  |
| Filtered model: its tile label field name (blank = same name) | `targetLabelField` | string |  |  |
| Tile per row: also filter on the tile label, so only that row stays | `filterLeaf` | boolean | `true` |  |
| Most rows to list under the map | `listMax` | number | `25` |  |
| Publish this event when a tile is selected or cleared (optional) | `clickEvent` | string |  |  |
| Show a Download CSV button | `showExport` | boolean | `false` |  |
| Download file name (without .csv) | `exportName` | string | `treemap` |  |

### Display

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Heading (optional) | `title` | string |  |  |
| Map height (px) | `height` | number | `420` |  |
| Compact tiles (smaller type and headers) | `compact` | boolean | `false` |  |
| Show the colour legend | `showLegend` | boolean | `true` |  |
| Show each group's total in its header | `showTotals` | boolean | `true` |  |
| Show each group's colour as a dot in its header | `showGroupColour` | boolean | `true` |  |
| Animate zooming | `animate` | boolean | `true` |  |
| Size: decimal places | `sizeDecimals` | number | `0` |  |
| Size: before the number (for example $) | `sizePrefix` | string |  |  |
| Size: after the number (for example k) | `sizeSuffix` | string |  |  |
| Colour value: decimal places | `colourDecimals` | number | `1` |  |
| Colour value: before the number | `colourPrefix` | string |  |  |
| Colour value: after the number (for example %) | `colourSuffix` | string |  |  |

### Text

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| One row is called | `textSingular` | string | `item` |  |
| Several rows are called | `textPlural` | string | `items` |  |
| Map accessible name (when there is no heading) | `textMap` | string | `Treemap` |  |
| Zoom path accessible name | `textBreadcrumb` | string | `Treemap path` |  |
| Zoom path: the top level | `textAll` | string | `All` |  |
| Name for blank group values | `textBlank` | string | `(blank)` |  |
| Tile without a label | `textUntitled` | string | `(untitled)` |  |
| Legend: more categories than fit | `textOther` | string | `Other` |  |
| Legend and tooltip: no colour value | `textNoColour` | string | `No value` |  |
| Band range: lowest band ({to}) | `textRangeUnder` | string | `under {to}` |  |
| Band range: middle bands ({from}, {to}) | `textRangeBetween` | string | `{from} to under {to}` |  |
| Band range: highest band ({from}) | `textRangeOver` | string | `{from} and over` |  |
| Tooltip: size line ({label}, {value}, {share}) | `textTipSize` | string | `{label}: {value} ({share} of total)` |  |
| Tooltip: colour line ({label}, {value}, {band}) | `textTipColour` | string | `{label}: {value}{band}` |  |
| Tooltip: rows combined ({count}, {noun}) | `textTipCount` | string | `{count} {noun}` |  |
| Tile accessible name ({path}, {size}, {colour}) | `textTileLabel` | string | `{path}. {size}. {colour}` |  |
| Group header accessible name ({path}, {size}, {colour}) | `textGroupLabel` | string | `{path}. {size}. {colour}. Zoom in` |  |
| Selected tile heading ({path}, {size}, {count}, {noun}) | `textSelected` | string | `{path}: {size}` |  |
| Heading when another model is filtered (same placeholders) | `textFiltered` | string | `Showing {path} in the table` |  |
| Clear link | `textClear` | string | `Clear` |  |
| More rows than the list shows ({n}) | `textMore` | string | `and {n} more` |  |
| Download CSV button | `textExport` | string | `Download CSV` |  |
| CSV: rating column heading | `textCsvRating` | string | `Rating` |  |
| Rows left out of the map ({count}, {noun}) | `textExcluded` | string | `{count} not shown (size is blank, zero or negative)` |  |
| No rows in the model | `textEmpty` | string | `Nothing to show yet.` |  |
| Rows exist but none has a size | `textNothing` | string | `No rows have a size to show.` |  |
| Loading | `textLoading` | string | `Loading…` |  |
| Filter failed | `textError` | string | `Couldn't filter the table.` |  |
| Setup message: no model chosen | `textNoModel` | string | `Treemap: choose a model in the component's properties.` |  |
| Setup message: no group field | `textNeedGroup` | string | `Treemap: choose the field to group by.` |  |
| Setup message: no size field | `textNeedSize` | string | `Treemap: choose the size field, or set Combine sizes by to Count.` |  |


## NX Kit - Waterfall chart

XML tag: `<nxkit__waterfall/>`

NX Kit: waterfall chart, attribute schema. A waterfall (bridge) chart: how a start value moves to an end value through increases and decreases, or how parts build up to a total. Three ways to get the steps: rows one row of the model per step (a label and a value), with an optional row type field whose values mark a row as a total or a subtotal. roll up the model's rows grouped by a field, one step per group (sum, count or average of a value field), ordered by value, by label or in a fixed order, with the smallest groups combined into Other. difference a roll up where each group's step is field A minus field B (for example inherent minus residual score), so the chart runs from the total of A to the total of B. Columns or horizontal bars, build-up or build-down, connectors, value labels, legend and tooltips. Click a step to list its rows or filter another model. Every word shown is a property. Placeholders are listed on each text property.

**Required to start:** Model to chart

### Data

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Model to chart | `model` | model |  | Required |
| Steps come from | `dataMode` | choice: Rows (one row per step), Roll up (group the rows by a field, one step per group), Difference (group the rows; each step is field A minus field B) | `rows` |  |
| Rows: step label field | `labelField` | field |  |  |
| Roll up and difference: group by | `groupField` | field |  |  |
| Roll up and difference: combine each group's rows by | `aggregate` | choice: Sum, Count of rows (no value field needed), Average | `sum` |  |
| Value field (a number: the step in rows mode, the value to combine in roll up) | `valueField` | field |  |  |
| Difference: field A (the start bar is its total) | `fieldA` | field |  |  |
| Difference: field B (the end bar is its total; each step is A minus B) | `fieldB` | field |  |  |
| Rows: row type field (optional; marks total and subtotal rows) | `typeField` | field |  |  |
| Rows: row type value {n} (rows 1 to 4) | `type{n}Value` | string |  |  |
| Rows: rows with type value {n} are (rows 1 to 4) | `type{n}Kind` | choice: A total, A subtotal, A step | `total` |  |
| Rows: a total or subtotal row's height | `totalValueFrom` | choice: The running total so far (its value field is ignored), Its own value (the running total restarts from it) | `computed` |  |
| Rows: sort steps by (optional; blank = the model's order) | `sortField` | field |  |  |
| Rows: sort direction | `sortDirection` | choice: Ascending, Descending | `asc` |  |
| Title field for the list of a step's rows (optional) | `titleField` | field |  |  |
| Detail field for the list of a step's rows (optional, shown beside the title) | `detailField` | field |  |  |

### Order and limits

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Roll up: order the steps by | `orderBy` | choice: Size, largest first, Size, largest last, Label (A to Z), A fixed order (listed below; the rest follow, largest first), As the rows come (first appearance) | `valueDesc` |  |
| Fixed order: step {n} (a group value) (rows 1 to 12) | `order{n}Value` | string |  |  |
| Fixed order: after step {n}, add a subtotal named (optional) (rows 1 to 12) | `order{n}Subtotal` | string |  |  |
| Roll up: show at most this many steps, the rest combined as Other (0 = all) | `topN` | number | `0` |  |

### Start and end

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Start bar (difference mode always starts at the total of field A) | `startMode` | choice: None (steps build up from zero), A fixed number, The total of a field | `none` |  |
| Start bar: fixed number | `startValue` | number | `0` |  |
| Start bar: total of this field (summed over the model's rows) | `startField` | field |  |  |
| Start bar label | `startLabel` | string | `Start` |  |
| Show the end bar (the computed total) | `showEnd` | boolean | `true` |  |
| End bar label | `endLabel` | string | `Total` |  |

### Display

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Heading (optional) | `title` | string |  |  |
| Subheading (optional) | `subtitle` | string |  |  |
| Bars | `orientation` | choice: Vertical columns, Horizontal bars | `vertical` |  |
| Style | `variant` | choice: Build-up (from the start, step by step to the total), Build-down (the total first, then each step taken away from it) | `up` |  |
| Vertical: plot height (px; horizontal bars size to the number of steps) | `height` | number | `300` |  |
| Compact (smaller type, thinner bars) | `compact` | boolean | `false` |  |
| Show connector lines between bars | `showConnectors` | boolean | `true` |  |
| Show values on the bars | `showValues` | boolean | `true` |  |
| Show + and − on step values | `showSign` | boolean | `true` |  |
| Also show each step as a percentage of the start (of the end total when there is no start) | `showPercent` | boolean | `false` |  |
| Decimal places | `decimals` | number | `0` |  |
| Before each value (for example $) | `valuePrefix` | string |  |  |
| After each value (for example %) | `valueSuffix` | string |  |  |
| Shorten large numbers (12.4k, 3.1m) | `compactNumbers` | boolean | `false` |  |
| Show the value axis | `showAxis` | boolean | `false` |  |
| Show gridlines | `showGridlines` | boolean | `false` |  |
| Value axis label (optional, for example the unit) | `axisLabel` | string |  |  |
| Show the legend | `showLegend` | boolean | `true` |  |

### Colours

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Increase colour | `increaseColour` | choice: Success (green), Error (red), Primary, Neutral (grey), Orange, Warning (amber) | `success` |  |
| Decrease colour | `decreaseColour` | choice: Success (green), Error (red), Primary, Neutral (grey), Orange, Warning (amber) | `error` |  |
| A decrease is good (swap the two colours, for example savings or risk reduction) | `decreaseIsGood` | boolean | `false` |  |
| Start, end and total colour | `totalColour` | choice: Success (green), Error (red), Primary, Neutral (grey), Orange, Warning (amber) | `primary` |  |
| Subtotal colour (shown lighter) | `subtotalColour` | choice: Success (green), Error (red), Primary, Neutral (grey), Orange, Warning (amber) | `primary` |  |

### Behaviour

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Filter this model when a step is selected (optional) | `targetModel` | model |  |  |
| Filtered model: its field for the step (the label or group field; blank = same name) | `targetField` | string |  |  |
| List the selected step's rows underneath | `listRows` | boolean | `true` |  |
| Most rows to list underneath | `listMax` | number | `25` |  |
| Publish this event when a step is selected or cleared (optional) | `clickEvent` | string |  |  |
| Show a Download CSV button | `showExport` | boolean | `false` |  |
| Download file name (without .csv) | `exportName` | string | `waterfall` |  |

### Text

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| One row is called | `textSingular` | string | `record` |  |
| Several rows are called | `textPlural` | string | `records` |  |
| Chart accessible name (when there is no heading) | `textChart` | string | `Waterfall chart` |  |
| Legend and accessible name: increase | `textIncrease` | string | `Increase` |  |
| Legend and accessible name: decrease | `textDecrease` | string | `Decrease` |  |
| Legend and accessible name: total | `textTotal` | string | `Total` |  |
| Legend and accessible name: subtotal | `textSubtotal` | string | `Subtotal` |  |
| Steps combined beyond the most to show | `textOther` | string | `Other` |  |
| Group or label with no value | `textBlank` | string | `(blank)` |  |
| Listed row without a title | `textUntitled` | string | `(untitled)` |  |
| Percentage ({n}) | `textPercent` | string | `{n}%` |  |
| Value with its percentage on a bar ({value}, {percent}) | `textValuePercent` | string | `{value} ({percent})` |  |
| Short numbers: thousands suffix | `textThousands` | string | `k` |  |
| Short numbers: millions suffix | `textMillions` | string | `m` |  |
| Short numbers: billions suffix | `textBillions` | string | `b` |  |
| Step accessible name ({label}, {value}, {kind}, {from}, {to}, {percent}) | `textStepLabel` | string | `{label}, {value}, {kind}, from {from} to {to}` |  |
| Start, end and total accessible name ({label}, {value}, {kind}) | `textTotalLabel` | string | `{label}, {value}, {kind}` |  |
| Tooltip: value line ({value}, {kind}) | `textTipValue` | string | `{value} · {kind}` |  |
| Tooltip: running total line ({from}, {to}) | `textTipRange` | string | `From {from} to {to}` |  |
| Tooltip: percentage line ({percent}, {base}) | `textTipPercent` | string | `{percent} of {base}` |  |
| Tooltip: rows line ({n}, {noun}) | `textTipRows` | string | `{n} {noun}` |  |
| Selected step heading ({label}, {value}, {n}, {noun}) | `textSelected` | string | `{label}: {value}, {n} {noun}` |  |
| Heading when another model is filtered (same placeholders) | `textFiltered` | string | `Showing {label} in the table` |  |
| Clear link | `textClear` | string | `Clear` |  |
| Selected step has no rows | `textNone` | string | `No rows in this step.` |  |
| More rows than the list shows ({n}) | `textMore` | string | `and {n} more` |  |
| A combined or blank step cannot filter another model | `textOtherNoFilter` | string | `This step combines several values, so the table isn't filtered.` |  |
| CSV heading: step | `textCsvStep` | string | `Step` |  |
| CSV heading: type | `textCsvType` | string | `Type` |  |
| CSV heading: value | `textCsvValue` | string | `Value` |  |
| CSV heading: running total before | `textCsvFrom` | string | `From` |  |
| CSV heading: running total after | `textCsvTo` | string | `To` |  |
| CSV heading: percentage | `textCsvPercent` | string | `Percent` |  |
| CSV heading: rows | `textCsvRows` | string | `Rows` |  |
| Download button | `textExport` | string | `Download CSV` |  |
| Rows left out for a missing value ({n}, {noun}) | `textExcluded` | string | `{n} {noun} left out (no value)` |  |
| No rows in the model | `textEmpty` | string | `Nothing to show yet.` |  |
| Loading | `textLoading` | string | `Loading…` |  |
| Filter or download failed | `textError` | string | `Couldn't filter the table.` |  |
| Setup message: no model chosen | `textNoModel` | string | `Waterfall: choose a model in the component's properties.` |  |
| Setup message: rows mode fields missing | `textNeedRows` | string | `Waterfall: choose the step label and value fields.` |  |
| Setup message: roll up fields missing | `textNeedRollup` | string | `Waterfall: choose the field to group by and the value field (or combine by Count).` |  |
| Setup message: difference fields missing | `textNeedDifference` | string | `Waterfall: choose the field to group by, field A and field B.` |  |


## NX Kit - Scoring table

XML tag: `<nxkit__scorecard/>`

NX Kit: scoring table, attribute schema. A decision matrix, the consulting way of comparing options against criteria. Each row of a page model is an option (a vendor, a solution, a partner); the criteria are numbered slots, each a field holding the option's score on a scale (1 to 5 by default). Each score is drawn as a Harvey ball (empty, quarter, half, three quarters, full; or empty, half, full), with a legend that says what each fill means. Criteria can carry a weight, a direction (higher or lower is better) and a group heading; a criterion can also show its value as a number, a tick or cross, or text. A weighted total column (as a percent or a score) can sort the rows, and the top option, or the one a field marks as recommended, is highlighted with a tag. Transposed layout puts the criteria down the side and the options across the top. Select an option to filter another model on the page. Every word shown is a property. Placeholders are listed on each text property.

**Required to start:** Model of options (one row per option, for example a vendor)

### Data

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Model of options (one row per option, for example a vendor) | `model` | model |  | Required |
| Option name field | `labelField` | field |  |  |
| Option subtitle field (optional, shown under the name) | `subtitleField` | field |  |  |
| Recommended field (optional, yes or no; used when the highlight is set to this field) | `recommendedField` | field |  |  |
| Detail field (optional, shown when an option is selected) | `detailField` | field |  |  |

### Criteria

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Criterion {n}: field (rows 1 to 10) | `crit{n}Field` | field |  |  |
| Criterion {n}: column heading (blank = the field name) (rows 1 to 10) | `crit{n}Label` | string |  |  |
| Criterion {n}: show as (rows 1 to 10) | `crit{n}Show` | choice: Harvey ball (the score on the scale), Number (the value as it is), Tick or cross (yes or no), Text (the value as it is) | `ball` |  |
| Criterion {n}: weight (a number; blank = 1 for a Harvey ball; a number or tick counts in the total only with a weight; 0 = shown but not counted) (rows 1 to 10) | `crit{n}Weight` | string |  |  |
| Criterion {n}: direction (rows 1 to 10) | `crit{n}Direction` | choice: Higher is better, Lower is better | `higher` |  |
| Criterion {n}: group heading (optional; next criteria with the same heading share it) (rows 1 to 10) | `crit{n}Group` | string |  |  |
| Criterion {n}: prefix for a number (optional, for example $) (rows 1 to 10) | `crit{n}Prefix` | string |  |  |
| Criterion {n}: suffix for a number (optional, for example d) (rows 1 to 10) | `crit{n}Suffix` | string |  |  |

### Scale and balls

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Scale minimum (an empty ball) | `scaleMin` | number | `1` |  |
| Scale maximum (a full ball) | `scaleMax` | number | `5` |  |
| Ball levels | `levels` | choice: 5 levels (empty, quarter, half, three quarters, full), 3 levels (empty, half, full) | `5` |  |
| Ball colour | `ballColour` | choice: Primary, Text colour, By level (red to green) | `primary` |  |
| Show the score beside each ball | `showNumbers` | boolean | `false` |  |
| Ball size in px (0 = automatic) | `ballSize` | number | `0` |  |
| A missing score | `missingAs` | choice: Counts as the lowest score in the total, Is left out of that option's total | `zero` |  |

### Weighted total

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Show the weighted total | `showTotal` | boolean | `true` |  |
| Show the total as | `totalFormat` | choice: A percent (100% = the best score on every criterion), A score on the scale (weighted average) | `percent` |  |
| Decimal places in the total (blank = automatic: none for a percent, one for a score) | `totalDecimals` | string |  |  |
| Show a bar under the total | `showTotalBar` | boolean | `true` |  |
| Show each criterion's share of the weight under its heading | `showWeights` | boolean | `true` |  |
| Order the options by | `sortBy` | choice: The model's order, Weighted total, highest first, Name | `model` |  |
| Viewers can sort by clicking a column heading | `sortable` | boolean | `true` |  |
| Highlight | `highlight` | choice: Nothing, The option with the highest total, Options the recommended field marks yes | `top` |  |

### Display

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Heading (optional) | `title` | string |  |  |
| Subheading (optional) | `subtitle` | string |  |  |
| Layout | `layout` | choice: Options down the side, criteria across, Transposed: criteria down the side, options across (few options, many criteria) | `rows` |  |
| Show the legend (needed: a Harvey ball can't be read without it) | `showLegend` | boolean | `true` |  |
| Decimal places for numbers (blank = automatic) | `decimals` | string |  |  |
| Compact (smaller type, balls and padding) | `compact` | boolean | `false` |  |
| Show a Download CSV button | `showExport` | boolean | `false` |  |
| Download file name | `exportName` | string | `scoring-table.csv` |  |

### Behaviour

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Viewers can select an option (click a row, or Enter on its name) | `selectable` | boolean | `true` |  |
| Filter this model when an option is selected (optional) | `targetModel` | model |  |  |
| Filter {n}: option field to match (blank on filter 1 = the option name field) (rows 1 to 3) | `filter{n}Field` | field |  |  |
| Filter {n}: the filtered model's field (blank = same name) (rows 1 to 3) | `filter{n}Target` | string |  |  |
| Publish this event when an option is selected or cleared (optional) | `clickEvent` | string |  |  |

### Text

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Heading of the option column | `textOption` | string | `Option` |  |
| Download: heading of the subtitle column | `textSubtitleColumn` | string | `Details` |  |
| Heading of the criterion column (transposed layout) | `textCriterion` | string | `Criterion` |  |
| Heading of the weighted total | `textTotal` | string | `Weighted score` |  |
| Recommended tag | `textRecommended` | string | `Recommended` |  |
| Weight under a heading ({pct}) | `textWeightShare` | string | `{pct}% weight` |  |
| Under a heading when lower is better | `textLowerBetter` | string | `lower is better` |  |
| 5 levels: empty ball (rows 1 to 5) | `textLevel{n}` | string | `Poor` |  |
| Legend entry ({label}, {value} = the score it stands for) | `textLegendItem` | string | `{label} ({value})` |  |
| Legend heading | `textLegendTitle` | string | `Key` |  |
| Legend note on a percent total ({min}, {max}) | `textLegendPercent` | string | `Weighted score: the weighted average of the scored criteria, where {max} on every one is 100%.` |  |
| Legend note on a score total ({min}, {max}) | `textLegendScore` | string | `Weighted score: the weighted average of the scored criteria, on the {min} to {max} scale.` |  |
| Ball accessible name and tooltip ({option}, {criterion}, {value}, {min}, {max}, {level}) | `textCellLabel` | string | `{option}, {criterion}: {value} of {max}, {level}` |  |
| Number, tick or text accessible name ({option}, {criterion}, {value}) | `textValueLabel` | string | `{option}, {criterion}: {value}` |  |
| Accessible name of a missing value ({option}, {criterion}) | `textNoValue` | string | `{option}, {criterion}: no score` |  |
| Total accessible name ({option}, {total}, {value}) | `textTotalLabel` | string | `{option}, {total}: {value}` |  |
| Shown for a missing value | `textMissing` | string | `–` |  |
| Yes (tick) | `textYes` | string | `Yes` |  |
| No (cross) | `textNo` | string | `No` |  |
| Percent ({n}) | `textPercent` | string | `{n}%` |  |
| Sort button accessible name ({column}) | `textSortBy` | string | `Sort by {column}` |  |
| Option button accessible name ({option}) | `textSelect` | string | `Select {option}` |  |
| Table accessible name (when there is no heading) | `textTable` | string | `Scoring table` |  |
| Selected option heading ({option}, {total}) | `textSelected` | string | `Selected: {option}` |  |
| Heading when another model is filtered ({option}, {total}) | `textFiltered` | string | `Showing records for {option}` |  |
| Clear link | `textClear` | string | `Clear` |  |
| Download button | `textExport` | string | `Download CSV` |  |
| No rows in the model | `textEmpty` | string | `No options to compare yet.` |  |
| Loading | `textLoading` | string | `Loading…` |  |
| Filter failed | `textError` | string | `Couldn't filter the table.` |  |
| Setup message: no model chosen | `textNoModel` | string | `Scoring table: choose a model in the component's properties.` |  |
| Setup message: name field or criteria missing | `textNeedFields` | string | `Scoring table: choose the option name field and at least one criterion.` |  |


## NX Kit - 2x2 matrix

XML tag: `<nxkit__quadrant/>`

NX Kit: 2x2 matrix (bubble chart), attribute schema. One bubble per row of any page model (or per group of rows), placed by two number fields, optionally sized by a third and coloured by a category or a number. Dividers split the plot into four named quadrants: impact against effort, growth against share, potential against performance and so on. Click a bubble (or, optionally, a quadrant) to list its rows underneath or to filter another model on the page. Bubbles can be reached and used from the keyboard. Every word shown is a property. Placeholders are listed on each text property.

**Required to start:** Model to show (one row per item)

### Data

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Model to show (one row per item) | `model` | model |  | Required |
| X field (number, across) | `xField` | field |  |  |
| Y field (number, up) | `yField` | field |  |  |
| Label field (shown beside bubbles and in the tooltip) | `labelField` | field |  |  |
| Roll rows up into one bubble per value of (optional) | `groupField` | field |  |  |
| Rolled up: X is the | `xAggregate` | choice: Sum, Average, Count of rows (no field needed), Lowest, Highest | `sum` |  |
| Rolled up: Y is the | `yAggregate` | choice: Sum, Average, Count of rows (no field needed), Lowest, Highest | `average` |  |
| Title field for the list of rows (optional; blank = the label field, or one line per bubble when rolled up) | `titleField` | field |  |  |

### Axes

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| X axis title (also names the X value in the tooltip) | `xLabel` | string | `X` |  |
| Y axis title (also names the Y value in the tooltip) | `yLabel` | string | `Y` |  |
| X axis: lowest value (blank = automatic) | `xMin` | number |  |  |
| X axis: highest value (blank = automatic) | `xMax` | number |  |  |
| Y axis: lowest value (blank = automatic) | `yMin` | number |  |  |
| Y axis: highest value (blank = automatic) | `yMax` | number |  |  |
| X axis: log scale (bubbles at zero or below are left out) | `xLog` | boolean | `false` |  |
| X axis: reverse (high values on the left) | `xReverse` | boolean | `false` |  |
| Y axis: reverse (high values at the bottom) | `yReverse` | boolean | `false` |  |
| X: decimal places | `xDecimals` | number | `0` |  |
| X: before the number (for example $) | `xPrefix` | string |  |  |
| X: after the number (for example %) | `xSuffix` | string |  |  |
| X: short numbers (12.5K, 3.4M) | `xCompact` | boolean | `false` |  |
| Y: decimal places | `yDecimals` | number | `0` |  |
| Y: before the number (for example $) | `yPrefix` | string |  |  |
| Y: after the number (for example %) | `ySuffix` | string |  |  |
| Y: short numbers (12.5K, 3.4M) | `yCompact` | boolean | `false` |  |
| Show grid lines | `showGrid` | boolean | `true` |  |

### Quadrants

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Vertical divider (splits X) | `xDivider` | choice: No divider, At a fixed value, Halfway along the axis, Median of the bubbles, Average of the bubbles | `midpoint` |  |
| Vertical divider: at this X value | `xDividerValue` | number |  |  |
| Horizontal divider (splits Y) | `yDivider` | choice: No divider, At a fixed value, Halfway along the axis, Median of the bubbles, Average of the bubbles | `midpoint` |  |
| Horizontal divider: at this Y value | `yDividerValue` | number |  |  |
| Show where each divider sits | `showDividerValues` | boolean | `true` |  |
| Top left quadrant name (for example Major projects) | `quadTopLeft` | string |  |  |
| Top right quadrant name (for example Quick wins) | `quadTopRight` | string |  |  |
| Bottom left quadrant name (for example Thankless tasks) | `quadBottomLeft` | string |  |  |
| Bottom right quadrant name (for example Fill-ins) | `quadBottomRight` | string |  |  |
| Tint alternate quadrants (subtle) | `quadTint` | boolean | `false` |  |
| Highlight one quadrant | `highlightQuadrant` | choice: None, Top left, Top right, Bottom left, Bottom right |  |  |
| Highlight colour | `highlightColour` | choice: Error (red), Orange, Warning (amber), Success (green), Primary, Neutral (grey) | `success` |  |
| Click a quadrant to select every bubble in it | `quadrantClick` | boolean | `false` |  |

### Size and colour

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Size field (number; bubble area follows it; optional) | `sizeField` | field |  |  |
| Rolled up: size is the | `sizeAggregate` | choice: Sum, Average, Count of rows (no field needed), Lowest, Highest | `sum` |  |
| Name of the size measure | `sizeLabel` | string | `Size` |  |
| Smallest bubble radius (px) | `sizeMin` | number | `5` |  |
| Largest bubble radius (px) | `sizeMax` | number | `30` |  |
| Bubble radius when there is no size field (px) | `pointRadius` | number | `8` |  |
| Size: decimal places | `sizeDecimals` | number | `0` |  |
| Size: before the number (for example $) | `sizePrefix` | string |  |  |
| Size: after the number | `sizeSuffix` | string |  |  |
| Size: short numbers (12.5K, 3.4M) | `sizeCompact` | boolean | `false` |  |
| Colour field (text for category colours, or a number; optional) | `colourField` | field |  |  |
| Colour by | `colourMode` | choice: Category (one colour per value), Rating bands (number), Sequential scale (number) | `category` |  |
| Name of the colour measure | `colourLabel` | string | `Colour` |  |
| Colour value: decimal places | `colourDecimals` | number | `1` |  |
| Colour value: before the number | `colourPrefix` | string |  |  |
| Colour value: after the number | `colourSuffix` | string |  |  |
| Sequential: lowest value (blank = lowest in the data) | `colourMin` | number |  |  |
| Sequential: highest value (blank = highest in the data) | `colourMax` | number |  |  |
| Sequential: colour at the high end (the low end is pale) | `sequentialColour` | choice: Error (red), Orange, Warning (amber), Success (green), Primary, Neutral (grey) | `primary` |  |
| Bubble colour when there is no colour field | `pointColour` | choice: Error (red), Orange, Warning (amber), Success (green), Primary, Neutral (grey) | `primary` |  |
| Category colour {n}: value (rows 1 to 12) | `cat{n}Value` | string |  |  |
| Category colour {n}: colour (rows 1 to 12) | `cat{n}Colour` | choice: Automatic, Error (red), Orange, Warning (amber), Success (green), Primary, Neutral (grey) |  |  |

### Rating bands

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Band {n}: name (rows run from the lowest band up) (rows 1 to 6) | `band{n}Label` | string | `Low` |  |
| Band {n}: starts at this value (not needed for band 1) (rows 1 to 6) | `band{n}From` | number |  |  |
| Band {n}: colour (rows 1 to 6) | `band{n}Colour` | choice: Error (red), Orange, Warning (amber), Success (green), Primary, Neutral (grey) | `success` |  |

### Behaviour

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| List the selected rows under the chart | `showList` | boolean | `true` |  |
| Most rows to list under the chart | `listMax` | number | `25` |  |
| Filter this model when a bubble or quadrant is selected (optional) | `targetModel` | model |  |  |
| One bubble per row: field that identifies the row (blank = the label field) | `matchField` | field |  |  |
| Filtered model: its field for that value (blank = same name) | `targetMatchField` | string |  |  |
| Filtered model: its field for the roll-up value (blank = same name) | `targetGroupField` | string |  |  |
| Quadrant filter: the filtered model's X field (blank = same name) | `targetXField` | string |  |  |
| Quadrant filter: the filtered model's Y field (blank = same name) | `targetYField` | string |  |  |
| Publish this event when the selection changes (optional) | `clickEvent` | string |  |  |
| Show a Download CSV button | `showExport` | boolean | `false` |  |
| Download file name (without .csv) | `exportName` | string | `matrix` |  |

### Display

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Heading (optional) | `title` | string |  |  |
| Subheading (optional) | `subtitle` | string |  |  |
| Chart height (px; shorter on narrow screens) | `height` | number | `460` |  |
| Compact (smaller type and margins) | `compact` | boolean | `false` |  |
| Bubble labels | `labels` | choice: Where there is room (shortened or hidden otherwise), Only for the selected bubbles, None (tooltip only) | `room` |  |
| Show the colour and size legend | `showLegend` | boolean | `true` |  |

### Text

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| One row is called | `textSingular` | string | `item` |  |
| Several rows are called | `textPlural` | string | `items` |  |
| Chart accessible name (when there is no heading) | `textChart` | string | `Matrix` |  |
| Name for blank roll-up values | `textBlank` | string | `(blank)` |  |
| Bubble without a label | `textUntitled` | string | `(untitled)` |  |
| Legend: more categories than fit | `textOther` | string | `Other` |  |
| Legend and tooltip: no colour value | `textNoColour` | string | `No value` |  |
| Band range: lowest band ({to}) | `textRangeUnder` | string | `under {to}` |  |
| Band range: middle bands ({from}, {to}) | `textRangeBetween` | string | `{from} to under {to}` |  |
| Band range: highest band ({from}) | `textRangeOver` | string | `{from} and over` |  |
| Unnamed quadrant: top left | `textTopLeft` | string | `Top left` |  |
| Unnamed quadrant: top right | `textTopRight` | string | `Top right` |  |
| Unnamed quadrant: bottom left | `textBottomLeft` | string | `Bottom left` |  |
| Unnamed quadrant: bottom right | `textBottomRight` | string | `Bottom right` |  |
| Divider kind: median | `textMedian` | string | `Median` |  |
| Divider kind: average | `textMean` | string | `Average` |  |
| Divider kind: halfway | `textMidpoint` | string | `Midpoint` |  |
| Divider kind: fixed value | `textFixed` | string | `Divider` |  |
| Divider value ({kind}, {value}) | `textDividerValue` | string | `{kind} {value}` |  |
| Tooltip: one value line ({label}, {value}) | `textTipValue` | string | `{label}: {value}` |  |
| Tooltip: colour line ({label}, {value}, {band}) | `textTipColour` | string | `{label}: {value}{band}` |  |
| Tooltip: rows rolled up ({count}, {noun}) | `textTipCount` | string | `{count} {noun}` |  |
| Tooltip: quadrant line ({name}) | `textTipQuadrant` | string | `{name}` |  |
| Bubble accessible name ({label}, {x}, {y}, {size}, {colour}, {quadrant}) | `textPointLabel` | string | `{label}. {x}. {y}. {size}. {colour}. {quadrant}` |  |
| Quadrant accessible name ({name}, {count}, {noun}) | `textQuadLabel` | string | `{name}: {count} {noun}. Select all` |  |
| Selected bubble heading ({label}, {count}, {noun}) | `textSelected` | string | `{label}` |  |
| Selected quadrant heading ({name}, {count}, {noun}) | `textSelectedQuad` | string | `{name}: {count} {noun}` |  |
| Heading when another model is filtered ({label}, {count}, {noun}) | `textFiltered` | string | `Showing {label} in the table` |  |
| Clear link | `textClear` | string | `Clear` |  |
| More rows than the list shows ({n}) | `textMore` | string | `and {n} more` |  |
| Download CSV button | `textExport` | string | `Download CSV` |  |
| CSV: label column heading | `textCsvLabel` | string | `Label` |  |
| CSV: quadrant column heading | `textCsvQuadrant` | string | `Quadrant` |  |
| CSV: rows column heading | `textCsvCount` | string | `Rows` |  |
| CSV: rating column heading | `textCsvRating` | string | `Rating` |  |
| Rows left out of the chart ({count}, {noun}) | `textExcluded` | string | `{count} {noun} not shown (a value is blank, or not above zero on a log scale)` |  |
| No rows in the model | `textEmpty` | string | `Nothing to show yet.` |  |
| Rows exist but none can be placed | `textNothing` | string | `No rows have both values to place.` |  |
| Loading | `textLoading` | string | `Loading…` |  |
| Filter failed | `textError` | string | `Couldn't filter the table.` |  |
| Setup message: no model chosen | `textNoModel` | string | `Matrix: choose a model in the component's properties.` |  |
| Setup message: no X field | `textNeedX` | string | `Matrix: choose the X field (or roll up and count rows).` |  |
| Setup message: no Y field | `textNeedY` | string | `Matrix: choose the Y field (or roll up and count rows).` |  |


## NX Kit - Mekko chart

XML tag: `<nxkit__mekko/>`

NX Kit: Mekko chart, attribute schema. A Marimekko (Mekko) chart computed in the browser from the loaded rows of any page model. One field gives the columns (for example site), a second field gives the segments stacked inside each column (for example category), and the value is a count, sum or average. A column's width is its share of the grand total. In the 100% Mekko each segment's height is its share of the column; in the bar Mekko a column's height is its total and the segments stack in absolute values. Columns and segments can be sorted by size, by label or in a fixed order, and limited to the top n with the rest grouped as Other. Click a segment (or a column label) to list its rows underneath or to filter another model on the page. Every word shown is a property. Placeholders are listed on each text property.

**Required to start:** Model to chart (one row per record)

### Data

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Model to chart (one row per record) | `model` | model |  | Required |
| Column field (each value is a column, for example site) | `columnField` | field |  |  |
| Segment field (stacked inside each column, for example category) | `segmentField` | field |  |  |
| Value | `aggregate` | choice: Count of rows, Sum of the value field, Average of the value field | `count` |  |
| Value field (a number; blank and negative values are left out) | `valueField` | field |  |  |
| Chart type | `variant` | choice: 100% Mekko (every column is full height, segments are shares of the column), Bar Mekko (column height is the column total, segments in values) | `share` |  |
| Title field for the list of rows (optional) | `titleField` | field |  |  |
| Detail field for the list of rows (optional, shown beside the title) | `detailField` | field |  |  |

### Order and limits

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Column order | `columnSort` | choice: Largest total first, Smallest total first, By label (A to Z), Fixed order (the values below first) | `total` |  |
| Column {n} (a value of the column field) (rows 1 to 12) | `colOrder{n}Value` | string |  |  |
| Show at most this many columns (0 = all) | `maxColumns` | number | `0` |  |
| Group the columns beyond that limit as Other (off = leave them out) | `otherColumns` | boolean | `true` |  |
| Segment order (bottom of each column first; also the colour order) | `segmentSort` | choice: Largest total first, By label (A to Z), Fixed order (the values below first) | `total` |  |
| Segment {n} (a value of the segment field) (rows 1 to 12) | `segOrder{n}Value` | string |  |  |
| Show at most this many segments (0 = all) | `maxSegments` | number | `0` |  |
| Group the segments beyond that limit as Other (off = leave them out) | `otherSegments` | boolean | `true` |  |

### Colours

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Segment colours | `palette` | choice: Related (shades of one colour, strongest first), Mixed (the design system's colours in turn) | `related` |  |
| Related colours: the colour to shade | `baseColour` | choice: Primary, Success (green), Warning (amber), Error (red), Orange, Neutral (grey) | `primary` |  |
| Segment colour {n}: segment value (optional) (rows 1 to 8) | `colour{n}Value` | string |  |  |
| Segment colour {n}: colour (rows 1 to 8) | `colour{n}Colour` | choice: Primary, Success (green), Warning (amber), Error (red), Orange, Neutral (grey) |  |  |

### Display

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Heading (optional) | `title` | string |  |  |
| Subheading (optional) | `subtitle` | string |  |  |
| Chart height (px, not counting labels) | `height` | number | `340` |  |
| Compact (smaller type and labels) | `compact` | boolean | `false` |  |
| Inside each segment (when it fits; the tooltip always has it) | `segmentLabels` | choice: Segment name and percentage, Percentage only, Value only, Segment name only, Nothing | `both` |  |
| Show each column's total | `showTotals` | boolean | `true` |  |
| Column totals sit | `totalsPosition` | choice: Above the column, Below the column, over its label | `above` |  |
| Show an axis on the left (percent on a 100% Mekko, values on a bar Mekko) | `showAxis` | boolean | `false` |  |
| Show the legend | `showLegend` | boolean | `true` |  |
| Value: decimal places | `decimals` | number | `0` |  |
| Value: before the number (for example $) | `valuePrefix` | string |  |  |
| Value: after the number (for example k) | `valueSuffix` | string |  |  |
| Percentages: decimal places | `percentDecimals` | number | `0` |  |
| Show a Download CSV button | `showExport` | boolean | `false` |  |
| Download file name (without .csv) | `exportName` | string | `mekko` |  |

### Behaviour

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| List the selected segment's rows underneath | `listRows` | boolean | `true` |  |
| Most rows to list underneath | `listMax` | number | `25` |  |
| Filter this model when a segment or column is selected (optional) | `targetModel` | model |  |  |
| Filtered model: its field for the columns (blank = same name) | `targetColumnField` | string |  |  |
| Filtered model: its field for the segments (blank = same name) | `targetSegmentField` | string |  |  |
| Publish this event when a segment or column is selected or cleared (optional) | `clickEvent` | string |  |  |

### Text

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Name of the columns (CSV heading) | `textColumnName` | string | `Column` |  |
| Name of the segments (legend caption and CSV heading) | `textSegmentName` | string | `Segment` |  |
| Name of the value (CSV heading) | `textMeasure` | string | `Value` |  |
| CSV heading: share of the column | `textShareOfColumn` | string | `Share of column (%)` |  |
| CSV heading: share of the total | `textShareOfTotal` | string | `Share of total (%)` |  |
| One row is called | `textSingular` | string | `record` |  |
| Several rows are called | `textPlural` | string | `records` |  |
| Chart accessible name (when there is no heading) | `textChart` | string | `Mekko chart` |  |
| Columns or segments grouped together | `textOther` | string | `Other` |  |
| Column or segment with no value | `textBlank` | string | `(blank)` |  |
| Percent ({n}) | `textPercent` | string | `{n}%` |  |
| Column total ({total}, {share} = share of the grand total) | `textColumnTotal` | string | `{total}` |  |
| Tooltip for a segment ({column}, {segment}, {value}, {colShare}, {totalShare}, {n}, {noun}) | `textTip` | string | `{column}, {segment}: {value}, {colShare} of {column}, {totalShare} of total` |  |
| Tooltip for a column ({column}, {value}, {totalShare}, {n}, {noun}) | `textTipColumn` | string | `{column}: {value}, {totalShare} of total, {n} {noun}` |  |
| Segment accessible name (same placeholders as the segment tooltip) | `textSegmentLabel` | string | `{column}, {segment}: {value}, {colShare} of {column}, {totalShare} of total` |  |
| Column label accessible name (same placeholders as the column tooltip) | `textColumnLabel` | string | `{column}: {value}, {totalShare} of total. Select the whole column` |  |
| Selected heading ({label}, {value}, {n}, {noun}) | `textSelected` | string | `{label}: {value}, {n} {noun}` |  |
| Heading when another model is filtered (same placeholders) | `textFiltered` | string | `Showing {n} {noun} in the table: {label}` |  |
| Clear link | `textClear` | string | `Clear` |  |
| Nothing in the selection | `textNone` | string | `Nothing here.` |  |
| More rows than the list shows ({n}) | `textMore` | string | `and {n} more` |  |
| Row without a title | `textUntitled` | string | `(untitled)` |  |
| An Other or blank selection cannot filter another model | `textOtherNoFilter` | string | `This groups several values (or blank ones), so the table isn't filtered.` |  |
| Rows left out ({n}, {noun}) | `textSkipped` | string | `{n} {noun} left out (value is blank, not a number or negative)` |  |
| Rows beyond the column or segment limit left out ({n}, {noun}) | `textHidden` | string | `{n} {noun} beyond the limits not shown` |  |
| Download button | `textExport` | string | `Download CSV` |  |
| No rows in the model | `textEmpty` | string | `Nothing to show yet.` |  |
| Rows exist but all values are zero | `textNothing` | string | `Nothing to chart: every value is zero.` |  |
| Loading | `textLoading` | string | `Loading…` |  |
| Filter failed | `textError` | string | `Couldn't filter the table.` |  |
| Setup message: no model chosen | `textNoModel` | string | `Mekko chart: choose a model in the component's properties.` |  |
| Setup message: column or segment field missing | `textNeedFields` | string | `Mekko chart: choose the column field and the segment field.` |  |
| Setup message: value field missing | `textNeedValue` | string | `Mekko chart: choose the value field, or set Value to Count of rows.` |  |


## NX Kit - Funnel

XML tag: `<nxkit__funnel/>`

NX Kit: funnel, attribute schema. A funnel computed in the browser from the loaded rows of any page model. The stages are values of one status (or stage) field in a fixed order, entered one per row. Each stage shows a count of rows, or the sum or average of a value field, either at the records currently at that stage, or reached the records at that stage or any later one (the conversion funnel). Statuses that leave the funnel (for example Rejected) can be listed as lost and are shown as a side note; each can count as having reached a stage first. Shapes: a classic tapered funnel, horizontal bars centred, or a strip of stages. Between stages it shows the conversion from the previous stage and the drop-off, and can highlight the biggest drop-off. Click a stage to list its rows underneath or to filter another model on the page. Every word shown is a property.

**Required to start:** Model to count (one row per record)

### Data

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Model to count (one row per record) | `model` | model |  | Required |
| Stage field (a status or stage) | `stageField` | field |  |  |
| Each stage counts | `mode` | choice: Records that reached it (at this stage or any later one), Records at this stage now | `reached` |  |
| Value | `aggregate` | choice: Count of rows, Sum of the value field, Average of the value field | `count` |  |
| Value field (a number; rows without one are left out) | `valueField` | field |  |  |
| Title field for the list of rows (optional) | `titleField` | field |  |  |
| Detail field for the list of rows (optional, shown beside the title) | `detailField` | field |  |  |

### Stages

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Stage {n}: value of the stage field (rows 1 to 10) | `stage{n}Value` | string |  |  |
| Stage {n}: label (blank = the value) (rows 1 to 10) | `stage{n}Label` | string |  |  |
| Stage {n}: colour (when colours are per stage) (rows 1 to 10) | `stage{n}Colour` | choice: Automatic, Primary, Success (green), Warning (amber), Error (red), Orange, Neutral (grey) |  |  |

### Lost statuses

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Lost status {n}: value of the stage field (for example Rejected) (rows 1 to 4) | `lost{n}Value` | string |  |  |
| Lost status {n}: label (blank = the value) (rows 1 to 4) | `lost{n}Label` | string |  |  |
| Lost status {n}: records with it got as far as (rows 1 to 4) | `lost{n}Reached` | choice: No stage (left out of the stage counts), Stage 1 (counts as reaching stages 1 to 1), Stage 2 (counts as reaching stages 1 to 2), Stage 3 (counts as reaching stages 1 to 3), Stage 4 (counts as reaching stages 1 to 4), Stage 5 (counts as reaching stages 1 to 5), Stage 6 (counts as reaching stages 1 to 6), Stage 7 (counts as reaching stages 1 to 7) | `0` |  |
| Show the lost statuses as a note beside the funnel | `showLost` | boolean | `true` |  |

### Display

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Shape | `shape` | choice: Funnel (tapered), Horizontal bars, centred, Stage strip (boxes in a row) | `funnel` |  |
| Colours | `colourMode` | choice: One colour, strongest at the first stage, Per stage (set on each stage) | `gradient` |  |
| The colour (one colour, and stages without their own) | `baseColour` | choice: Primary, Success (green), Warning (amber), Error (red), Orange, Neutral (grey) | `primary` |  |
| Heading (optional) | `title` | string |  |  |
| Subheading (optional) | `subtitle` | string |  |  |
| Say what the numbers count (at each stage, or reached it) | `showModeNote` | boolean | `true` |  |
| Compact (smaller stages and type) | `compact` | boolean | `false` |  |
| Show each stage's value | `showValue` | boolean | `true` |  |
| Show each stage as a percent of the first stage | `showPercent` | boolean | `true` |  |
| Show the conversion and drop-off between stages | `showConversion` | boolean | `true` |  |
| Highlight the biggest drop-off | `highlightDrop` | boolean | `true` |  |
| Value: decimal places | `decimals` | number | `0` |  |
| Value: before the number (for example $) | `valuePrefix` | string |  |  |
| Value: after the number (for example k) | `valueSuffix` | string |  |  |
| Percentages: decimal places | `percentDecimals` | number | `0` |  |
| Show a Download CSV button | `showExport` | boolean | `false` |  |
| Download file name (without .csv) | `exportName` | string | `funnel` |  |

### Behaviour

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| List the selected stage's rows underneath | `listRows` | boolean | `true` |  |
| Most rows to list underneath | `listMax` | number | `25` |  |
| Filter this model when a stage is selected (optional; it shows the rows that stage counts) | `targetModel` | model |  |  |
| Filtered model: its stage field name (blank = same name) | `targetStageField` | string |  |  |
| Publish this event when a stage is selected or cleared (optional) | `clickEvent` | string |  |  |

### Text

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Funnel accessible name (when there is no heading) | `textChart` | string | `Funnel` |  |
| What the numbers count: at each stage | `textModeAt` | string | `Records at each stage now` |  |
| What the numbers count: reached each stage | `textModeReached` | string | `Records that reached each stage (at it or further on)` |  |
| One row is called | `textSingular` | string | `record` |  |
| Several rows are called | `textPlural` | string | `records` |  |
| Percent ({n}) | `textPercent` | string | `{n}%` |  |
| Percent of the first stage under the value ({pct}) | `textOfFirst` | string | `{pct} of first` |  |
| Between stages: conversion ({pct}) | `textConversion` | string | `{pct} moved on` |  |
| Between stages: more than the stage before, when counting records at each stage ({pct}) | `textRatio` | string | `{pct} of the stage before` |  |
| Between stages: drop-off ({pct}) | `textDropOff` | string | `{pct} drop-off` |  |
| Between stages: the biggest drop-off ({pct}) | `textBiggestDrop` | string | `Biggest drop-off: {pct}` |  |
| Lost statuses: caption | `textLostCaption` | string | `Left the funnel` |  |
| Lost status ({label}, {value}, {pct} = percent of the first stage) | `textLost` | string | `{label}: {value} ({pct} of first)` |  |
| Tooltip and accessible name ({stage}, {value}, {pct} of the first stage, {first} = first stage's label, {n}, {noun}) | `textTip` | string | `{stage}: {value}, {pct} of {first}` |  |
| Tooltip and accessible name, second part ({conv}, {drop}, {previous} = previous stage's label) | `textTipConversion` | string | `{conv} of {previous} moved on, {drop} dropped off` |  |
| CSV heading: stage | `textStageName` | string | `Stage` |  |
| CSV heading: value | `textMeasure` | string | `Value` |  |
| CSV heading: percent of the first stage | `textCsvPercent` | string | `Percent of first stage` |  |
| CSV heading: conversion from the previous stage | `textCsvConversion` | string | `Conversion from previous stage (%)` |  |
| Selected heading ({stage}, {value}, {n}, {noun}) | `textSelected` | string | `{stage}: {value}, {n} {noun}` |  |
| Heading when another model is filtered (same placeholders) | `textFiltered` | string | `Showing {n} {noun} in the table: {stage}` |  |
| Clear link | `textClear` | string | `Clear` |  |
| Nothing at the selected stage | `textNone` | string | `Nothing at this stage.` |  |
| More rows than the list shows ({n}) | `textMore` | string | `and {n} more` |  |
| Row without a title | `textUntitled` | string | `(untitled)` |  |
| Rows in statuses that are not stages or lost ({n}, {noun}) | `textUnmatched` | string | `{n} {noun} in other statuses not shown` |  |
| Rows left out for a missing value ({n}, {noun}) | `textSkipped` | string | `{n} {noun} left out (value is blank or not a number)` |  |
| Download button | `textExport` | string | `Download CSV` |  |
| No rows in the model | `textEmpty` | string | `Nothing to show yet.` |  |
| Loading | `textLoading` | string | `Loading…` |  |
| Filter failed | `textError` | string | `Couldn't filter the table.` |  |
| Setup message: no model chosen | `textNoModel` | string | `Funnel: choose a model in the component's properties.` |  |
| Setup message: no stage field | `textNeedField` | string | `Funnel: choose the stage field.` |  |
| Setup message: no stages | `textNeedStages` | string | `Funnel: enter the stages in order (Stage 1, Stage 2 and so on).` |  |
| Setup message: value field missing | `textNeedValue` | string | `Funnel: choose the value field, or set Value to Count of rows.` |  |


## NX Kit - Benchmark bars

XML tag: `<nxkit__benchmark/>`

NX Kit: benchmark bars, attribute schema. Ranked horizontal bars that compare one thing with its peers on one measure (the consulting "you against your peers" chart): one bar per row, or rows rolled up by a group field (count, sum, average, lowest or highest). The bars you care about are highlighted (by a fixed name, by a true/false field on the row, or by a field on another model's first row, for example the signed-in person's site), with reference lines for the peer average, the median and a target, and an optional "gap to average" note on the highlighted bar. Click a bar to list its rows and/or filter another model on the page. Every word shown is a property. Placeholders are listed on each text property.

**Required to start:** Model to show

### Data

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Model to show | `model` | model |  | Required |
| Bars are | `mode` | choice: Groups (rows rolled up by a group field), Rows (one bar per row) | `group` |  |
| Group by (one bar per value, for example site) | `groupField` | field |  |  |
| Combine each group's rows by | `aggregate` | choice: Count of rows, Sum, Average, Lowest, Highest | `count` |  |
| Bar label field | `labelField` | field |  |  |
| Value field (number) | `valueField` | field |  |  |
| Name of the measure (tooltip, CSV and screen readers) | `valueLabel` | string | `Value` |  |
| Sort bars | `sortOrder` | choice: Highest first, Lowest first, By name, A to Z, As the model orders them | `desc` |  |
| Most bars to show (0 = all) | `topN` | number | `20` |  |
| Always show the highlighted bars, even outside that number | `includeHighlighted` | boolean | `true` |  |

### Highlight

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Highlight | `highlightMode` | choice: Nothing, Bars with these names, Bars whose rows have a true/false field set, The bar named by a field on another model's first row | `value` |  |
| Highlight name {n} (rows 1 to 4) | `hl{n}Value` | string | `` |  |
| True/false field (a group is highlighted when any of its rows has it set) | `highlightField` | field |  |  |
| Model whose first row names the bar (for example the current user's record) | `highlightModel` | model |  |  |
| Field on that model holding the bar's name | `highlightModelField` | field |  |  |
| Show the gap to the average next to highlighted bars | `showGap` | boolean | `true` |  |

### Reference lines

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Average line | `averageLine` | choice: None, Peer average (the bars that aren't highlighted), Average of all bars | `peers` |  |
| Median line (of all bars) | `medianLine` | boolean | `false` |  |
| Target line | `targetMode` | choice: None, A fixed number, A field on a model's first row | `none` |  |
| Target | `targetValue` | number |  |  |
| Model holding the target (its first row is used) | `targetModel` | model |  |  |
| Field on that model with the target | `targetField` | field |  |  |
| Label the lines above the bars | `lineLabels` | boolean | `true` |  |

### Colour

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Colour bars by | `colourMode` | choice: Highlight (highlighted in the primary colour, the rest neutral), Bands (thresholds on the value) | `highlight` |  |
| Band {n}: name (bands run from the lowest value up) (rows 1 to 5) | `band{n}Label` | string | `Low` |  |
| Band {n}: starts at this value (not needed for band 1) (rows 1 to 5) | `band{n}From` | number |  |  |
| Band {n}: colour (rows 1 to 5) | `band{n}Colour` | choice: Error (red), Orange, Warning (amber), Success (green), Primary, Neutral (grey) | `success` |  |

### Behaviour

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Clicking a bar | `clickAction` | choice: Does nothing, Lists its rows underneath, Filters another model, Lists its rows and filters another model | `list` |  |
| Title field for the list of rows | `titleField` | field |  |  |
| Most rows to list | `listMax` | number | `25` |  |
| Model to filter | `filterModel` | model |  |  |
| Field on the filtered model to match the bar's name (blank = the group or label field's name) | `filterField` | string |  |  |
| Publish this event when a bar is selected or cleared (optional) | `clickEvent` | string |  |  |
| Show a Download CSV button | `showExport` | boolean | `false` |  |
| Download file name (without .csv) | `exportName` | string | `benchmark` |  |

### Display

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Heading (optional) | `title` | string |  |  |
| Subheading (optional) | `subtitle` | string |  |  |
| Width of the name column | `labelWidth` | choice: A quarter, A third, Two fifths, Half | `33` |  |
| Compact (thinner bars, smaller type) | `compact` | boolean | `false` |  |
| Show each bar's rank before its name | `showRank` | boolean | `false` |  |
| Show the value at the end of each bar | `showValues` | boolean | `true` |  |
| Show the legend (lines and bands) | `showLegend` | boolean | `true` |  |
| Values: decimal places | `decimals` | number | `0` |  |
| Values: before the number (for example $) | `prefix` | string |  |  |
| Values: after the number (for example %) | `suffix` | string |  |  |
| Values: short form (12.5K, 3.2M) | `compactNumbers` | boolean | `false` |  |
| Gap to average: decimal places | `gapDecimals` | number | `0` |  |

### Text

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Peer average line ({value}) | `textAveragePeers` | string | `Peer average {value}` |  |
| Average line ({value}) | `textAverageAll` | string | `Average {value}` |  |
| Median line ({value}) | `textMedian` | string | `Median {value}` |  |
| Target line ({value}) | `textTarget` | string | `Target {value}` |  |
| Gap to average next to a highlighted bar ({gap}, {difference}) | `textGap` | string | `{gap} vs average` |  |
| Bar accessible name ({label}, {measure}, {value}, {rank}, {total}, {gap}, {band}, {highlighted}) | `textBarLabel` | string | `{label}, {measure} {value}, rank {rank} of {total}{gap}{band}{highlighted}` |  |
| Accessible name: added for a highlighted bar | `textHighlighted` | string | `, highlighted` |  |
| Tooltip: value line ({measure}, {value}) | `textTipValue` | string | `{measure}: {value}` |  |
| Tooltip: rank line ({rank}, {total}) | `textTipRank` | string | `Rank {rank} of {total}` |  |
| Tooltip: gap line ({gap}, {difference}, {average}) | `textTipGap` | string | `{gap} ({difference}) vs average {average}` |  |
| Tooltip: rows in a group ({count}, {noun}) | `textTipCount` | string | `{count} {noun}` |  |
| One row is called | `textSingular` | string | `item` |  |
| Several rows are called | `textPlural` | string | `items` |  |
| Chart accessible name (when there is no heading) | `textChart` | string | `Benchmark` |  |
| Name for blank values | `textBlank` | string | `(blank)` |  |
| Gap before highlighted bars outside the top ({n} bars not shown) | `textMore` | string | `{n} more` |  |
| Selected bar heading ({label}, {value}, {count}, {noun}) | `textSelected` | string | `{label}: {count} {noun}` |  |
| Heading when another model is filtered (same placeholders) | `textFiltered` | string | `Showing {label} in the table` |  |
| Clear link | `textClear` | string | `Clear` |  |
| More rows than the list shows ({n}) | `textListMore` | string | `and {n} more` |  |
| Row without a title | `textUntitled` | string | `(untitled)` |  |
| Download CSV button | `textExport` | string | `Download CSV` |  |
| CSV: rank column | `textCsvRank` | string | `Rank` |  |
| CSV: name column | `textCsvName` | string | `Name` |  |
| CSV: highlighted column | `textCsvHighlighted` | string | `Highlighted` |  |
| CSV: band column | `textCsvBand` | string | `Band` |  |
| CSV: gap to average column | `textCsvGap` | string | `Gap to average (%)` |  |
| CSV: yes | `textYes` | string | `Yes` |  |
| CSV: no | `textNo` | string | `No` |  |
| Rows left out ({count}, {noun}) | `textExcluded` | string | `{count} {noun} left out (no number in the value field)` |  |
| No rows in the model | `textEmpty` | string | `Nothing to compare yet.` |  |
| Loading | `textLoading` | string | `Loading…` |  |
| Filter failed | `textError` | string | `Couldn't filter the table.` |  |
| Setup message: no model chosen | `textNoModel` | string | `Benchmark bars: choose a model in the component's properties.` |  |
| Setup message: no group field | `textNeedGroup` | string | `Benchmark bars: choose the field to group by.` |  |
| Setup message: no label field | `textNeedLabel` | string | `Benchmark bars: choose the bar label field.` |  |
| Setup message: no value field | `textNeedValue` | string | `Benchmark bars: choose the value field, or combine groups by Count.` |  |


## NX Kit - Insight card

XML tag: `<nxkit__insight/>`

NX Kit: insight card, attribute schema. Brings the consulting "action title" to a live dashboard: a sentence written as a template ({names} where figures go), filled from figures computed in the browser from page models. Up to four figures, each a count, sum, average, lowest, highest or percent of rows matching a condition; the difference or percent difference between two figures; or the top (or bottom) group by a group field with its value and its gap to the average group. Optional big figure, Green / Amber / Red status chip, trend against the previous period and source line. Layouts: card, banner, or an inline sentence. Every word shown is a property. Placeholders are listed on each text property.

**Required to start:** Model (figures use it unless they name their own)

### Data

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Model (figures use it unless they name their own) | `model` | model |  | Required |
| Treat this date as today (YYYY-MM-DD, blank = today; for date conditions, the trend and the as-of date) | `asOfDate` | date |  |  |

### Figures

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Figure {n}: name used in the sentence, letters and digits only (for example total, then write {total}) (rows 1 to 4) | `fig{n}Name` | string | `value` |  |
| Figure {n}: what it is (rows 1 to 4) | `fig{n}Kind` | choice: A number from rows (count, sum, average, lowest, highest, percent), Top group (the group with the highest number, and that number), Bottom group (the group with the lowest number, and that number), Difference between two figures (A minus B), Percent difference between two figures ((A minus B) / B) | `aggregate` |  |
| Figure {n}: model (blank = the card's model) (rows 1 to 4) | `fig{n}Model` | model |  |  |
| Figure {n}: number (rows 1 to 4) | `fig{n}Aggregate` | choice: Count of rows, Sum, Average, Lowest, Highest, Percent of rows matching a condition | `count` |  |
| Figure {n}: number field (rows 1 to 4) | `fig{n}ValueField` | field |  |  |
| Figure {n}: group by (for example site) (rows 1 to 4) | `fig{n}GroupField` | field |  |  |
| Figure {n}: compare the group with (rows 1 to 4) | `fig{n}Compare` | choice: The average of all groups, The average of the other groups | `all` |  |
| Figure {n}: only count rows where this field (optional) (rows 1 to 4) | `fig{n}FilterField` | field |  |  |
| Figure {n}: condition (rows 1 to 4) | `fig{n}FilterOp` | choice: (no condition), is, is not, is more than, is at least, is less than, is at most, contains |  |  |
| Figure {n}: condition value (rows 1 to 4) | `fig{n}FilterValue` | string |  |  |
| Figure {n}: percent: rows where this field (rows 1 to 4) | `fig{n}MatchField` | field |  |  |
| Figure {n}: percent: condition (rows 1 to 4) | `fig{n}MatchOp` | choice: is, is not, is more than, is at least, is less than, is at most, contains, is blank | `eq` |  |
| Figure {n}: percent: condition value (rows 1 to 4) | `fig{n}MatchValue` | string |  |  |
| Figure {n}: figure A (rows 1 to 4) | `fig{n}A` | choice: (choose), Figure 1, Figure 2, Figure 3, Figure 4 |  |  |
| Figure {n}: figure B (rows 1 to 4) | `fig{n}B` | choice: (choose), Figure 1, Figure 2, Figure 3, Figure 4 |  |  |
| Figure {n}: decimal places (rows 1 to 4) | `fig{n}Decimals` | number | `0` |  |
| Figure {n}: before the number (for example $) (rows 1 to 4) | `fig{n}Prefix` | string |  |  |
| Figure {n}: after the number (rows 1 to 4) | `fig{n}Suffix` | string |  |  |
| Figure {n}: short form (12.5K, 3.2M) (rows 1 to 4) | `fig{n}Compact` | boolean | `false` |  |
| Percentages: decimal places | `percentDecimals` | number | `0` |  |

### Sentence

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Sentence ({name} for a figure; top and bottom groups also have {name.value}, {name.average}, {name.vsAverage}, {name.direction}, {name.share}, {name.groups}; differences have {name.signed} and {name.direction}; any figure has {name.count}) | `template` | template | `There are {value} records.` |  |
| Layout | `layout` | choice: Card, Banner (a full width bar), Inline sentence (no box) | `card` |  |
| The sentence is a | `headingLevel` | choice: Heading level 2, Heading level 3, Heading level 4, Heading level 5, Heading level 6, Paragraph (not a heading) | `3` |  |
| Small label above the sentence (optional) | `kicker` | string |  |  |
| Figures in bold | `boldFigures` | boolean | `true` |  |
| Figures in the primary colour | `colourFigures` | boolean | `false` |  |

### Big figure

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Show this figure large | `bigFigure` | choice: None, Figure 1, Figure 2, Figure 3, Figure 4 |  |  |
| Label under the big figure (the sentence's {names} work here too) | `bigLabel` | string |  |  |

### Status chip

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Status chip from this figure | `ragFigure` | choice: None, Figure 1, Figure 2, Figure 3, Figure 4 |  |  |
| Good is | `ragDirection` | choice: Lower (green at or below the green limit), Higher (green at or above the green limit) | `lower` |  |
| Green limit (percent figures in percent, 10 = 10%) | `ragGreen` | number | `0` |  |
| Amber limit (beyond it the chip is red) | `ragAmber` | number | `5` |  |

### Trend

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Trend line for this figure (a number from rows) | `trendFigure` | choice: None, Figure 1, Figure 2, Figure 3, Figure 4 |  |  |
| Date field that places rows in a period | `trendDateField` | field |  |  |
| Compare | `trendPeriod` | choice: Last 7 days with the 7 before, Last 30 days with the 30 before, Last 90 days with the 90 before, Last 365 days with the 365 before, This month to date with the same days last month, This quarter to date with the same days last quarter, This year to date with the same days last year | `month` |  |
| Show the change as | `trendShow` | choice: Percent, Number | `percent` |  |
| A rise is | `trendGood` | choice: Good (green arrow), Bad (red arrow), Neither (grey arrow) | `good` |  |

### Source

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Source (optional) | `source` | string |  |  |
| Show the as-of date | `showAsOf` | boolean | `false` |  |

### Text

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| {name.direction}: higher | `textAbove` | string | `above` |  |
| {name.direction}: lower | `textBelow` | string | `below` |  |
| {name.direction}: the same | `textSame` | string | `in line with` |  |
| Status chip: green | `textRagGreen` | string | `On track` |  |
| Status chip: amber | `textRagAmber` | string | `Watch` |  |
| Status chip: red | `textRagRed` | string | `Off track` |  |
| Status chip text ({status}, {value}; the sentence's {names} work too) | `textRagChip` | string | `{status}` |  |
| Status chip accessible name ({status}, {value}) | `textRagAria` | string | `Status: {status}, {value}` |  |
| Trend: up ({change}, {current}, {previous}, {period}) | `textTrendUp` | string | `Up {change} on the previous {period}` |  |
| Trend: down (same placeholders) | `textTrendDown` | string | `Down {change} on the previous {period}` |  |
| Trend: no change (same placeholders) | `textTrendSame` | string | `No change on the previous {period}` |  |
| Trend period: days ({n}) | `textPeriodDays` | string | `{n} days` |  |
| Trend period: month | `textPeriodMonth` | string | `month` |  |
| Trend period: quarter | `textPeriodQuarter` | string | `quarter` |  |
| Trend period: year | `textPeriodYear` | string | `year` |  |
| Source line ({source}) | `textSource` | string | `Source: {source}` |  |
| As-of date ({date}) | `textAsOf` | string | `As of {date}` |  |
| Top or bottom group: name for blank group values | `textBlank` | string | `(blank)` |  |
| Shown instead of the sentence when a figure has no value | `textNoData` | string | `Not enough data yet.` |  |
| Loading | `textLoading` | string | `Loading…` |  |
| Setup message: no model chosen | `textNoModel` | string | `Insight card: choose a model in the component's properties.` |  |
| Setup message: a figure is incomplete ({n}, {what}) | `textSetup` | string | `Insight card: figure {n} needs {what}.` |  |
| Setup message part: a field | `textNeedField` | string | `a number field` |  |
| Setup message part: a group field | `textNeedGroup` | string | `a group field` |  |
| Setup message part: figures A and B | `textNeedPair` | string | `figures A and B` |  |
| Setup message part: the percent condition | `textNeedMatch` | string | `the percent condition field` |  |

