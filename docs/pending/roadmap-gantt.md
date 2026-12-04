# Pending docs: Roadmap, Gantt layout (`nxkit__roadmap`, layout `gantt`)

This branch extends the existing Roadmap component; it adds no new component. Only `src/roadmap.js`, `src/roadmap.schema.js` and `src/roadmap.styles.js` changed. Every existing property name and default is unchanged; the changes are additions only:

- `layout` gains the value `gantt` (and `rebuildBuilderPropsOnChange`, so the Gantt properties appear in the composer only when the layout is Gantt).
- The numbered lane rows gain a colour (`lane1Colour` ... `lane8Colour`, feeding a hidden `laneColours`).
- New Data fields, a new **Gantt** section, a new **Behaviour** section and new Text properties (listed below).

The existing roadmap and history layouts render pixel-identically before and after (all 18 configurations on the Roadmap and Roadmap themes showcase pages, light and dark, checked by screenshot diff).

## Registration

- Component id: `nxkit__roadmap` (unchanged; also `roadmap`).
- Composer label: unchanged, "NX Kit - Roadmap".
- Builder description (suggested update): "Roadmap by periods or Now, Next, Later columns, a company history, or a Gantt chart with a task list, dependencies, progress, milestones and baselines."
- Files: `src/roadmap.js`, `src/roadmap.schema.js`, `src/roadmap.styles.js`.
- On merge: regenerate `docs/COMPONENTS.md` (the Roadmap section gains the new properties), `src/skuid_runtime.json`, `src/.skuidDist/*` and `dist/nxkit.zip` as usual, because the schema changed.

## README row

| [Roadmap](docs/COMPONENTS.md#nx-kit-roadmap) | Roadmap by dates or by columns such as Now, Next, Later, with lanes, status colours and a today marker, a company history layout, and a Gantt layout: task list with collapsible lanes, day to quarter scale, progress, milestones, planned dates and dependency arrows. Thirteen themes. | `nxkit__roadmap` |

## CHANGELOG bullet

- Roadmap: new **Gantt** layout. One row per item with a task list on the left (title, and optional owner, start and end, and percent complete columns) that stays in place while the chart scrolls sideways, grouped under collapsible lane headers with a summary bar, and items indented under a parent item when a parent field is set. The time scale is days, weeks, months or quarters (automatic by default: days for a few weeks, weeks for a few months, months for a year or two) with a two-level heading (month over week or day, quarter over month, year over quarter) that follows the financial year like the roadmap periods, a range from the data or fixed dates, weekend shading on the day scale and a today line. Bars run from start to end coloured by status (the status colours) or by lane; percent complete shows as the filled part of the bar and as a number; milestones (a milestone field, no end date, or the same start and end) are diamonds; planned start and end draw a thin baseline under the bar. A depends on field (holding another item's key, the title or a key field you choose; several separated by semicolons) draws finish-to-start arrows, routed through the gaps between bars where it can, and an item that starts before what it depends on ends is outlined and its arrow dashed in the error colour. Hover or focus shows a tooltip; each row has a full accessible name (for example "Offline job sheets, Field ops, 1 Nov 2026 to 31 Mar 2027, 25% complete, depends on Rostering rebuild, starts before Rostering rebuild ends"); Up and Down move between rows, Left and Right fold and open lanes, Enter selects, Escape clears. Select an item to see its details, what it depends on and what needs it underneath, and/or filter another model on the page by one of its fields (condition `nxkit_roadmap_<field>`, removed again on Clear). Gantt charts read best with 15 to 18 items (Ampler's advice): with more, every lane but the first starts folded, and the chart scrolls beyond a maximum height with its headings in view. Bar shapes follow the Pill, Chevron, Blocks and Gantt bars themes, Midnight gives a dark slide, and every palette works. With the layout left on Roadmap or History nothing changes.

## Properties added

Data (all optional field pickers):

| Property | Attribute | Notes |
| --- | --- | --- |
| Gantt: percent complete field | `progressField` | 0 to 100, or 0 to 1 (treated as fractions when every value is between 0 and 1 and none is written with %). |
| Gantt: milestone field | `milestoneField` | true, yes, y, 1 or x draws a diamond. Items with no end date, or ending the day they start, are milestones too. |
| Gantt: key field | `keyField` | What depends on and parent values refer to. Blank = the title field. Matching ignores case and spaces at the ends. |
| Gantt: depends on field | `dependsOnField` | The key of the item that must finish first; several separated by semicolons. Unknown keys are ignored. |
| Gantt: parent field | `parentField` | The key of a parent item in the same lane; the item is listed and indented under it, and the parent folds. Loops are ignored. |
| Gantt: planned start field | `plannedStartField` | Baseline. |
| Gantt: planned end field | `plannedEndField` | Baseline (blank = the planned start). |

Display: `lane{n}Colour` (picklist beside each lane row; Gantt coloured by lane; blank = automatic in the order primary, success, warning, neutral, error).

Gantt (shown when the layout is Gantt): `ganttScale` (auto, day, week, month, quarter; default auto), `ganttColourBy` (status, lane; default status), `ganttGroups` (true), `ganttOrder` (start, model; default start), `ganttCollapseAbove` ("18"), `maxHeight` ("520"), `ganttListWidth` ("220"), `listOwner` (true), `listDates` (false), `listProgress` (false), `ganttColumnWidth` ("0" = automatic: day 26, week 34, month 60, quarter 84 px), `ganttRowHeight` ("36"), `ganttBarLabel` (none, progress, title, both; default progress), `showDependencies` (true), `showBaseline` (true), `showLegend` (true), `weekStart` (mon, sun).

Behaviour (Gantt): `targetModel`, `targetValueField` (blank = key field, then title field), `targetField` (blank = same name), `showSelected` (true), `clickEvent` (publishes `{ component: "roadmap", layout: "gantt", id, key, title, value }`, null values on clear).

Reused as they are: `rangeFrom`, `rangeTo`, `fiscalYearStart`, `showToday`, `textToday`, `laneOrder` (lane rows), `statusColours` (status rows), `defaultColour`, `roadmapTheme`, `palette`, `showStatus`, `showOwner`, `showDetail`, `textMonth`, `textQuarter`, `textYear`, `textNoLane`, `textEmpty`, `textNoModel`, `textNoFields`, `linkField` (a small link beside the title in the task list, http(s), mailto and tel only), `title`.

Text (all with neutral defaults): `textChart`, `textTaskHeader`, `textOwnerHeader`, `textStartHeader`, `textEndHeader`, `textProgressHeader`, `textDay` ({d} {ddd} {mmm}), `textWeek` ({d} {mmm}), `textMonthShort` ({mmm} {yyyy} {yy}), `textQuarterShort` ({q} {yyyy} {yy}), `textProgress` ({n}), `textDates` ({start} {end}), `textMilestone` ({date}), `textComplete` ({n}), `textDependsOn` ({list}), `textNeededBy` ({list}), `textLate` ({list}), `textPlanned` ({start} {end}), `textGroupLabel` ({group} {n} {noun} {start} {end}), `textTask`, `textTasks`, `textOpenLink` ({title}), `textSelectedTask` ({title}), `textFilteredTask` ({title} {value}), `textClear`, `textLegendMilestone`, `textLegendBaseline`, `textLegendLate`, `textNoDates` ({n} {noun}), `textError`.

Notes for COMPONENTS.md:

- **Headings.** Day and week scales put the month (`textMonth`) over the columns; months put the quarter (`textQuarter`); quarters put the year (`textYear`). With a July financial year set `textQuarter` to `Q{q} FY{yy}` and `textYear` to `FY{yy}`. Columns are all the same width, so a month is one column whatever its length. More than 400 columns moves to the next coarser scale.
- **Range.** From the earliest to the latest start, end or planned date, with room after the last bar for its label, unless `rangeFrom` / `rangeTo` are set; bars outside a fixed range are clipped.
- **Selecting.** Click a bar or a task name, or Enter on a row. The details list shows dates, status, owner, lane, percent complete, planned dates, depends on, needed by, a late warning and the detail field. With a model to filter, its condition `nxkit_roadmap_<field>` is set to the selected item's value and re-queried; Clear (or Escape, or selecting the item again) switches it off. If the filtered model is the one the Gantt reads, the chart keeps every row. Publishes `nxkit.filter.changed`.
- **Keyboard.** One tab stop in the task list. Up and Down, Home and End move between rows; Right opens a folded lane or parent, Left folds it or goes to the row it sits under; Enter or Space selects (or folds a lane header); Escape clears. The bars are mouse targets; keyboard users act on the task list rows, which carry the full accessible name and show the same tooltip.

## Showcase page spec

**Page title:** Gantt chart

**Docs header line:** The Roadmap component's Gantt layout: a task list and bars on a day to quarter scale, grouped by workstream, with progress, milestones, planned dates and dependency arrows.

Models (both on the *NXKit Roadmap* table, with the five new fields added):

```xml
<model id="Roadmap" datasource="Nintex_Data" sobject="1571723106161004544" limit="500" query="true" createrowifnonefound="false" label="Item" labelplural="Items">
  <fields>
    <field id="_id"/><field id="title"/><field id="startDate"/><field id="endDate"/><field id="status"/><field id="lane"/><field id="horizon"/><field id="owner"/><field id="detail"/>
    <field id="progress"/><field id="dependsOn"/><field id="milestone"/><field id="plannedStart"/><field id="plannedEnd"/>
  </fields>
  <conditions/><actions/>
</model>
<model id="RoadmapList" datasource="Nintex_Data" sobject="1571723106161004544" limit="500" query="true" createrowifnonefound="false" label="Item" labelplural="Items">
  <fields>
    <field id="_id"/><field id="title"/><field id="lane"/><field id="status"/><field id="owner"/><field id="startDate"/><field id="endDate"/><field id="progress"/>
  </fields>
  <conditions/><actions/>
</model>
```

(No conditions are needed in the XML: the Gantt adds `nxkit_roadmap_lane` to RoadmapList at run time.)

### 1. Full Gantt by workstream

**Label title:** Delivery plan by workstream. **Description:** Four workstreams with dependency arrows, percent complete and milestones; select a task to see its details and filter the table to its workstream.

```xml
<nxkit__roadmap uniqueId="gt-full" model="Roadmap" layout="gantt" title="Delivery plan by workstream" titleField="title" dateField="startDate" endDateField="endDate" statusField="status" laneField="lane" ownerField="owner" detailField="detail" progressField="progress" dependsOnField="dependsOn" milestoneField="milestone" fiscalYearStart="7" textQuarter="Q{q} FY{yy}" textYear="FY{yy}" lane1Value="Customer portal" lane2Value="Field ops" lane3Value="Finance" lane4Value="Data and AI" targetModel="RoadmapList" targetValueField="lane"/>
```

Under it, a Table on **RoadmapList** with columns title, lane, status, owner, startDate, endDate, progress. Selecting *Offline job sheets* filters it to the three Field ops rows; Clear restores all 14. Offline job sheets shows the late highlight (it starts on 1 Nov 2026, before Rostering rebuild ends on 20 Dec 2026).

### 2. Compact monthly, coloured by lane

**Label title:** Workstreams at a glance. **Description:** One colour per workstream, months only, no lane headers or arrows, for a dashboard tile.

```xml
<nxkit__roadmap uniqueId="gt-compact" model="Roadmap" layout="gantt" title="Workstreams at a glance" styleSettingsVariant="subtle" titleField="title" dateField="startDate" endDateField="endDate" statusField="status" laneField="lane" progressField="progress" milestoneField="milestone" fiscalYearStart="7" textQuarter="Q{q} FY{yy}" ganttScale="month" ganttColourBy="lane" ganttGroups="false" ganttRowHeight="28" ganttListWidth="180" listOwner="false" ganttBarLabel="none" showDependencies="false" lane1Value="Customer portal" lane2Value="Field ops" lane3Value="Finance" lane4Value="Data and AI"/>
```

### 3. Plan against baseline

**Label title:** Plan against baseline. **Description:** Weekly, November to April, with the planned dates drawn as a thin bar under each actual bar, and start, end and percent complete columns.

```xml
<nxkit__roadmap uniqueId="gt-baseline" model="Roadmap" layout="gantt" title="Plan against baseline" titleField="title" dateField="startDate" endDateField="endDate" statusField="status" laneField="lane" ownerField="owner" detailField="detail" progressField="progress" milestoneField="milestone" plannedStartField="plannedStart" plannedEndField="plannedEnd" ganttScale="week" rangeFrom="2026-11-01" rangeTo="2027-04-30" listOwner="false" listDates="true" listProgress="true" ganttBarLabel="title" showDependencies="false" lane1Value="Customer portal" lane2Value="Field ops" lane3Value="Finance" lane4Value="Data and AI"/>
```

## Sample data needed

Add five columns to **NXKit Roadmap**: `progress` (Number, whole percent 0 to 100), `dependsOn` (Text), `milestone` (Boolean), `plannedStart` (DateOnly), `plannedEnd` (DateOnly). Values for the 12 existing rows (matched on title; existing fields unchanged):

| title | progress | dependsOn | milestone | plannedStart | plannedEnd |
| --- | --- | --- | --- | --- | --- |
| Rostering rebuild | 70 |  | false | 2026-08-01 | 2026-10-31 |
| Budget forecasting | 0 | Supplier onboarding | false | 2027-03-01 | 2027-06-30 |
| Request triage agent | 80 |  | false | 2026-09-01 | 2026-11-30 |
| Service insights dashboard | 0 | Request triage agent | false | 2027-06-01 | 2027-09-30 |
| Customer portal v2 | 100 |  | false | 2026-07-01 | 2026-09-30 |
| Portal mobile app | 0 | Online quote approval | false | 2027-01-15 | 2027-05-31 |
| Offline job sheets | 25 | Rostering rebuild | false | 2026-11-01 | 2027-02-28 |
| Fleet telematics | 0 | Offline job sheets | false | 2027-03-01 | 2027-08-31 |
| Invoice automation | 100 |  | false | 2026-07-15 | 2026-09-30 |
| Supplier onboarding | 10 | Invoice automation | false | 2026-11-15 | 2027-01-31 |
| Data platform migration | 5 | Request triage agent | false | 2026-12-01 | 2027-05-31 |
| Online quote approval | 55 | Invoice automation | false | 2026-10-01 | 2026-12-15 |

Two new milestone rows (14 in all, inside Ampler's 15 to 18):

| title | lane | startDate | endDate | status | owner | horizon | detail | progress | dependsOn | milestone | plannedStart | plannedEnd |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Mobile app launch | Customer portal | 2027-07-15 | 2027-07-15 | Planned | Mia Lawson | Later | App store release and customer email. |  | Portal mobile app | true | 2027-06-15 | 2027-06-15 |
| FY28 budget approved | Finance | 2027-06-30 | 2027-06-30 | Planned | Hannah Okafor | Next | Board sign-off of the FY28 budget. |  | Budget forecasting | true | 2027-06-30 | 2027-06-30 |

Exactly one dependency is late (Offline job sheets on Rostering rebuild), one crosses workstreams (Invoice automation to Online quote approval), and the slipped items show against their baselines (Customer portal v2, Rostering rebuild, Offline job sheets, Portal mobile app, Data platform migration). If the sample loader shifts dates against its anchor, shift `plannedStart` and `plannedEnd` the same way. The two milestone rows also appear as small cards on the existing Roadmap and Roadmap themes pages; if that is unwanted, add a condition `milestone != true` to those pages' Roadmap model.

## Test results

Harness and scripts in `/tmp/claude-0/-home-claude/c55a1664-8650-5817-b66d-a1617ff0394e/scratchpad/batch09/gantt/` (`make.cjs` builds a page from the real `src` files with a stub Skuid runtime and a keyed patcher that throws on null `styles`, `attrs` or `classes`, unkeyed same-tag siblings and duplicate keys; `data.json` is the sample data above).

- `node --check` on all three files: pass. Schema check: all 101 property keys the code reads exist with a default; number defaults are strings.
- Regression: the 18 existing Roadmap and Roadmap themes configurations rendered with the 0.8.0 files and with this branch (light, dark, subtle, bold, flat): screenshots pixel-identical (`shots/reg-old.png`, `shots/reg-new.png`).
- Real maquette (`nxkit-review/mq/t-gantt.js`, jsdom): 25 renders and updates, rows added, removed, reordered and renamed, longer titles, lanes renamed, empty and back, selection on and off, lanes folded, tooltip on and off, all four scales, colour by lane, groups off, legend off, every bar label, Midnight and Pill themes, switching layout roadmap, Gantt, history and back, milestone-only data and dependencies removed: all pass.
- Playwright interaction (`interact.cjs`), 27 checks, all pass: clicking a bar filters the table to its lane (14 to 3 rows), heading and events published, two clicks in the same tick leave the item selected (the second is ignored while the requery runs), Clear restores 14 rows and leaves no active condition; keyboard tab stop, Down, accessible names, focus tooltip, Enter selects and highlights the item's arrows, Escape clears, Left to the lane, Left folds (aria-expanded false), Right opens, End; hover tooltip; clicking a lane header folds it; 44 items start with four lanes folded; filtering the model the Gantt reads keeps all 14 bars; only the http(s) link is rendered (a `javascript:` value is dropped); a parent's chevron folds its children; scrolling hides the tooltip; the task list stays in place when scrolled sideways.
- Screenshots, light and dark at 1280px: `shots/panel-A.png` (full, light), `panel-B.png` (dark, all list columns, selected item), `panel-C.png` (compact monthly by lane), `panel-D.png` / `panel-D2.png` (baselines, dark weekly and light monthly), `panel-E.png` (44 items, folded lanes, max height), `panel-F.png` (day scale, parents, links), `panel-G.png` (Midnight, Vivid), `panel-H.png` (Pill, Ocean, Sunday weeks, fixed range), `panel-I.png` (filters a table), `panel-J.png` (empty, setup, milestones only), `panel-K.png`, `tooltip.png`, `scrolled.png`; at 380px in `shots/narrow/`. Existing pages with the two milestone rows added: `shots/withms/`.

## Known limits

- Finish-to-start dependencies only (no start-to-start, lag or lead). Arrows to or from items in a folded lane or under a folded parent are hidden. Routing looks for a vertical gap between the bars in the rows between; when there is none the arrow crosses a bar.
- "Starts too early" is day based: a successor may start on the day its predecessor ends. It is shown only when dependency arrows are on.
- All columns are the same width (a 28-day February is as wide as a 31-day March); bars are placed proportionally within each column. At most 400 columns; beyond that the scale moves up a step.
- Percent complete as 0 to 1 or 0 to 100 is decided for the whole model, not row by row.
- Lane colours repeat after five lanes (the design system has five colour roles); set the lane colour rows to choose.
- The bars are mouse targets only; keyboard and screen reader users use the task list rows, which carry the same name and tooltip.
- At narrow widths the task list takes at most 58% of the screen and the name column 40%, so extra list columns are clipped; the chart scrolls sideways.
- Of the roadmap themes, the Gantt uses Pill, Chevron, Blocks and Gantt bars for the bar shape and Midnight for a dark slide; the others give the standard bar.
- A planned milestone is drawn as a one-day tick under the diamond.
- No editing (dragging bars or links); it is a read-only view of the model.
