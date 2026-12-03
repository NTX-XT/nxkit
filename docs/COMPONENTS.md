# NX Kit component reference

Generated from each component's schema (`src/<component>.schema.js`), so it matches the properties panel in the Apps composer. Properties appear in the panel in these sections. Numbered rows (for example *Column 1*, *Column 2*) appear one at a time: fill in a row and the next one shows.

## Components

- [Workflow task panel](#nx-kit-workflow-task-panel) `<nxkit__taskpanel>`
- [Process map](#nx-kit-process-map) `<nxkit__processmap>`
- [KPI tile](#nx-kit-kpi-tile) `<nxkit__kpi>`
- [Trend chart](#nx-kit-trend-chart) `<nxkit__trend>`
- [Chip filter](#nx-kit-chip-filter) `<nxkit__chips>`
- [Timeline](#nx-kit-timeline) `<nxkit__timeline>`
- [AI suggestion card](#nx-kit-ai-suggestion-card) `<nxkit__aisuggest>`
- [Roadmap](#nx-kit-roadmap) `<nxkit__roadmap>`
- [Action bar](#nx-kit-action-bar) `<nxkit__actions>`
- [eSign launcher](#nx-kit-esign-launcher) `<nxkit__esign>`
- [Connect card](#nx-kit-connect-card) `<nxkit__connect>`
- [Stage tracker](#nx-kit-stage-tracker) `<nxkit__stages>`
- [Kanban board](#nx-kit-kanban-board) `<nxkit__kanban>`
- [Comments thread](#nx-kit-comments-thread) `<nxkit__comments>`
- [SLA countdown](#nx-kit-sla-countdown) `<nxkit__sla>`
- [People](#nx-kit-people) `<nxkit__people>`
- [Signature pad](#nx-kit-signature-pad) `<nxkit__signature>`
- [Barcode scanner](#nx-kit-barcode-scanner) `<nxkit__scanner>`
- [Calendar](#nx-kit-calendar) `<nxkit__calendar>`
- [Map](#nx-kit-map) `<nxkit__map>`
- [Address finder](#nx-kit-address-finder) `<nxkit__address>`
- [Rating](#nx-kit-rating) `<nxkit__rating>`
- [Progress ring](#nx-kit-progress-ring) `<nxkit__progress>`
- [Fill from a document](#nx-kit-fill-from-a-document) `<nxkit__docfill>`
- [Share access](#nx-kit-share-access) `<nxkit__share>`
- [File gallery](#nx-kit-file-gallery) `<nxkit__gallery>`
- [Risk heat map](#nx-kit-risk-heat-map) `<nxkit__heatmap>`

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

NX Kit: trend chart, attribute schema. Buckets the rows of any page model by week, month or quarter in the browser (Tables can't group by calendar month), and draws one or two date series (e.g. opened vs closed) or one series split by a field. Respects the model's active conditions, so filters change the chart. Placeholders: {q} quarter number, {yyyy} year, {yy} short year, {mon} month name, {d} day of month.

**Required to start:** Model

### Data

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Model | `model` | model |  | Required |
| Date field for the first series | `dateField` | field |  |  |
| Sum this number field instead of counting rows (optional) | `valueField` | field |  |  |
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
| Most split values to show (the rest are grouped) | `maxSplits` | number | `5` |  |

### Display

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Heading (blank to hide) | `title` | string |  |  |
| Chart type | `chartType` | choice: Line, Bars | `line` |  |
| Chart height (px) | `height` | number | `240` |  |
| Show legend | `showLegend` | boolean | `true` |  |
| Show the last value of each series | `showValues` | boolean | `true` |  |

### Text

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Week label | `textWeek` | string | `{d} {mon}` |  |
| Month label | `textMonth` | string | `{mon} {yy}` |  |
| Quarter label | `textQuarter` | string | `Q{q} {yy}` |  |
| Name for grouped split values | `textOther` | string | `Other` |  |
| Name for blank split values | `textBlank` | string | `(blank)` |  |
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

NX Kit: roadmap, attribute schema. Slide-style views of any page model, for the kind of picture you'd put on a roadmap slide or a company history slide: - Roadmap: periods across (months, quarters, halves or years, financial years supported) or value columns such as Now, Next, Later; optional lanes down; items span from their start to their end period; today is marked. - History: a line across the middle, a big year or period label at each milestone, cards alternating above and below, optional images. Status maps to a colour and an icon by property. Themes change the shapes (chevrons, pills, Gantt bars, metro line, badges...); the palette is the page's design system by default, or a built-in set for a slide that needs to stand apart. Placeholders: period labels take {q} {h} {mmm} {yyyy} {yy}.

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
| Layout | `layout` | choice: Roadmap (periods across, lanes down), History (big labels, milestones either side of a line) | `roadmap` |  |
| Heading (blank to hide) | `title` | string |  |  |
| Roadmap: show dates on items | `showDates` | boolean | `true` |  |
| Show the status | `showStatus` | boolean | `true` |  |
| Show detail | `showDetail` | boolean | `true` |  |
| Show owner | `showOwner` | boolean | `true` |  |
| History: show icons in the markers | `showIcons` | boolean | `true` |  |
| Roadmap: mark today | `showToday` | boolean | `true` |  |
| Roadmap: column minimum width | `columnMinWidth` | string | `140px` |  |
| Lane {n} (in this order; none = as found) (rows 1 to 8) | `lane{n}Value` | string |  |  |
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
| Roadmap starts (date, blank = earliest item) | `rangeFrom` | date |  |  |
| Roadmap ends (date, blank = latest item) | `rangeTo` | date |  |  |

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

NX Kit: map, attribute schema. Sites, assets, incidents or customers as points on an interactive map, with popups, status colours, an optional list and clustering.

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
| Level {n}: group id or name sent to the workflow (rows 1 to 4) | `level{n}Value` | string |  |  |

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

NX Kit: risk heat map, attribute schema. A likelihood by impact matrix (5 by 5 unless you change it) that counts the rows of any page model in each cell, for risk registers and any other scored records (CAPA, safety observations, audit findings). Each cell is coloured by its rating band, from score = likelihood x impact. Select a cell to list its rows underneath, or to filter another model on the page (a table of the same records) to just those rows. An optional second pair of fields adds an Inherent / Residual style toggle. Three styles: count (cells coloured by band, each showing how many rows are in it), score (the classic risk matrix: each cell shows its score, with a count badge) and plot (a smooth gradient with each row drawn as a numbered marker; with a second pair of fields, hollow markers at the first pair join filled markers at the second by an arrow, so the effect of treatment shows). Also: axis swap and origin corner, a risk appetite line, percent or no values, proportional circles, group chips, PNG and CSV export, and a compact mode for dashboard tiles. Movement: the first pair of fields (the first view, for example Inherent) is where a row starts, drawn as a hollow marker; the second pair (the second view, for example Residual) is where it ends, a filled marker joined to the first by an arrow (movementMode rows; the arrows are faint until a marker is hovered, focused or selected), or, with movementMode flows, one arrow per pair of cells with a count and a bubble per cell. A row whose two positions are the same shows one filled marker. With movement on, the view toggle is hidden. Every word shown is a property. Placeholders are listed on each text property.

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
| Model holding the appetite (optional, its first row is used) | `appetiteModel` | model |  |  |
| Field on that model with the appetite score (overrides the number above when it has a value) | `appetiteField` | field |  |  |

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
| Plot movement drawn as | `movementMode` | choice: Rows: an arrow for each row that moved (the arrows fade until a marker is hovered, focused or selected), Flows: one arrow for each pair of cells, thicker with more rows and labelled with the count | `rows` |  |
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
| Legend: appetite line ({score}) | `textAppetite` | string | `Appetite` |  |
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

