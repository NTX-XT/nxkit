# 2x2 matrix (`nxkit__quadrant`): notes for the merge

## Registration

- **Component id:** `nxkit__quadrant` (also registers the short id `quadrant`, like the others)
- **Composer label:** NX Kit - 2x2 matrix
- **Builder description:** A bubble chart with four named quadrants: one bubble per row (or per rolled-up group) placed by two number fields, sized and coloured by others, with click to list or filter.
- **Files:** `src/quadrant.js`, `src/quadrant.schema.js`, `src/quadrant.styles.js` (uses `src/nxcommon.js`; nothing added to it)

## README row

| [2x2 matrix](docs/COMPONENTS.md#nx-kit-2x2-matrix) | A 2x2 matrix or bubble chart: one bubble per row placed by two number fields (impact against effort, growth against share, potential against performance), sized by a third and coloured by a category, rating bands or a sequential scale. Roll rows up into one bubble per group (sum, average, count, lowest or highest). Dividers at a fixed value, halfway, or the median or average split the plot into four named quadrants, optionally tinted, one highlighted. Labels sit where there is room and are shortened or hidden where there is not. Click a bubble or a quadrant to list its rows or filter a table on the page; arrow keys move between bubbles. Log and reversed axes, legend for colour and size, tooltips, compact mode and optional CSV download. | `nxkit__quadrant` |

## CHANGELOG bullet

- New component: **2x2 matrix** (`nxkit__quadrant`). A bubble chart with quadrants, the consulting prioritisation chart: one bubble per row placed by two number fields (for example impact against effort), with an optional size field (bubble area follows the value, between a smallest and largest radius) and colour field (one colour per category, rating bands or a sequential scale, from the design system palette so it reads on dark themes). A roll-up field turns many rows into one bubble per value, X, Y and size each combined by sum, average, count, lowest or highest (for example sites by number of requests and average amount, sized by total). Dividers at a fixed value, halfway along the axis, or the median or average of the bubbles; four quadrant names in the corners, optional subtle tint and one highlighted quadrant. Axes take a fixed or automatic range, a log scale for X, either axis reversed (low effort on the right), and their own number format (decimals, prefix, suffix, short numbers). Labels never overlap each other or a bubble: each is tried in eight spots around its bubble, then shortened at a word, then hidden (the full label stays in the tooltip and the accessible name). Larger bubbles are drawn first and fills are translucent with a solid edge, so overlaps stay visible. Click a bubble, or optionally a quadrant, to list its rows underneath and/or filter another model on the page (conditions `nxkit_quadrant_*`, removed again on Clear); arrow keys move to the nearest bubble in that direction, Home and End to the first and last, Escape clears. Colour and size legend, tooltips, title and subheading, compact mode, responsive height and an optional formula-safe Download CSV.

## Showcase page spec

- **Page title:** 2x2 matrix
- **Route:** `/nx-kit/2x2-matrix` (side menu group Data display)
- **Docs header line:** A bubble chart with four named quadrants: place items by two measures, size and colour them by others, and click a bubble or a quadrant to list or filter.

### Example 1: Impact against effort

*Description:* Safalo improvement ideas by impact and effort, sized by expected value and coloured by lane. Effort runs high to low, so Quick wins sit top right. Click a bubble or a quadrant to list the ideas.

Model `QuadInitiatives`: table **NXKit Initiatives**, all rows (limit 200), fields `initiativeNumber, title, lane, impact, effort, value, cost, owner, status`, no conditions.

```xml
<nxkit__quadrant uniqueId="sc-quad-impact" model="QuadInitiatives"
  xField="effort" yField="impact" labelField="title" sizeField="value" colourField="lane" colourMode="category"
  xLabel="Effort" yLabel="Impact" xMin="0" xMax="10" yMin="0" yMax="10" xReverse="true"
  xDivider="value" xDividerValue="5.5" yDivider="value" yDividerValue="5.5" showDividerValues="false"
  quadTopRight="Quick wins" quadTopLeft="Major projects" quadBottomRight="Fill-ins" quadBottomLeft="Thankless tasks"
  highlightQuadrant="tr" highlightColour="success" quadrantClick="true"
  sizeLabel="Expected value" sizePrefix="$" sizeCompact="true" colourLabel="Lane"
  cat1Value="Operations" cat1Colour="warning" cat2Value="Finance" cat2Colour="success" cat3Value="People" cat3Colour="error" cat4Value="Technology" cat4Colour="orange" cat5Value="Customer" cat5Colour="primary"
  title="Where to start" subtitle="Improvement ideas by impact and effort, sized by expected value"
  textSingular="idea" textPlural="ideas" titleField="title" showExport="true" exportName="initiatives"/>
```

(The category colours are optional; without them the lanes get automatic colours.)

### Example 2: Sites by request load and spend (portfolio, click to filter a table)

*Description:* Every Safalo request rolled up by site: across is the number of requests, up is the average amount, bubble size is the total. Dividers sit at the median site. Click a site, or a quadrant, to filter the table underneath.

Models:
- `QuadRequests`: table **NXKit Requests**, all rows (limit 500), fields `requestNumber, title, category, site, priority, status, amount`, no conditions.
- `QuadRequestsTable`: table **NXKit Requests**, all rows (limit 500), same fields, no conditions (the chart adds and removes `nxkit_quadrant_site` and `nxkit_quadrant_site_in` itself). Shown in a table component under the chart with columns requestNumber, title, site, category, amount, status.

```xml
<nxkit__quadrant uniqueId="sc-quad-portfolio" model="QuadRequests"
  groupField="site" xAggregate="count" yField="amount" yAggregate="average" sizeField="amount" sizeAggregate="sum"
  xLabel="Requests" yLabel="Average amount" yPrefix="$" yCompact="true"
  sizeLabel="Total amount" sizePrefix="$" sizeCompact="true"
  xDivider="median" yDivider="median" quadTint="true" quadrantClick="true"
  quadTopRight="Busy and costly" quadTopLeft="Few but costly" quadBottomRight="Busy, small spend" quadBottomLeft="Quiet"
  targetModel="QuadRequestsTable" showList="false"
  title="Sites by request load and spend" subtitle="Dividers at the median site"
  textSingular="request" textPlural="requests" textFiltered="Showing {label} in the table"/>
```

### Example 3: Every request, log scale and rating bands

*Description:* One bubble per request (no roll-up): amount across on a log scale, priority up, coloured by amount band. Labels appear only where there is room; hover or focus a bubble for its details.

Model `QuadRequestsAll`: table **NXKit Requests**, all rows (limit 500), fields `requestNumber, title, site, priority, status, amount, priorityRank`.

```xml
<nxkit__quadrant uniqueId="sc-quad-requests" model="QuadRequestsAll"
  xField="amount" yField="priorityRank" labelField="requestNumber" colourField="amount" colourMode="bands"
  band1Label="Small" band1Colour="success" band2Label="Medium" band2From="5000" band2Colour="warning" band3Label="Large" band3From="20000" band3Colour="orange" band4Label="Very large" band4From="50000" band4Colour="error"
  xLog="true" xLabel="Amount" xPrefix="$" xCompact="true" yLabel="Priority" yMin="0.5" yMax="4.5"
  xDivider="value" xDividerValue="5000" yDivider="value" yDividerValue="2.5" pointRadius="5"
  colourLabel="Amount" colourPrefix="$" colourDecimals="0" title="Every request" titleField="title" height="420"/>
```

`priorityRank` is a number 1 to 4 (Low 1, Medium 2, High 3, Critical 4). If the lead prefers not to add a column, a formula field on the model (`CASE` on priority) does the same; or drop this example, the first two cover the main use.

### Example 4 (optional): Compact, narrow

The Example 1 chart with `compact="true"` in a 380px column, with `labels="selected"` so only the selected bubble is labelled. Same model.

## Sample data needed

### New table: NXKit Initiatives (14 rows)

Fields: `initiativeNumber` (text, display), `title` (text), `lane` (text: Operations, Finance, People, Technology, Customer), `impact` (number 1 to 10), `effort` (number 1 to 10), `value` (number, dollars, expected annual value), `cost` (number, dollars), `owner` (text), `status` (text: Proposed, Approved, In progress, On hold, Done).

| initiativeNumber | title | lane | impact | effort | value | cost | owner | status |
|---|---|---|---|---|---|---|---|---|
| INI-01 | Automate supplier invoice matching | Finance | 8 | 3 | 420000 | 60000 | Priya Nair | Approved |
| INI-02 | Digital site induction | People | 6 | 2 | 95000 | 18000 | Tom Walsh | In progress |
| INI-03 | Predictive maintenance for forklifts | Operations | 9 | 8 | 780000 | 310000 | Mei Chen | Proposed |
| INI-04 | Self-service password reset | Technology | 5 | 1 | 60000 | 8000 | Sam Okafor | Done |
| INI-05 | Consolidate warehouse leases | Operations | 7 | 9 | 1200000 | 450000 | Mei Chen | Proposed |
| INI-06 | Customer delivery tracking portal | Customer | 8 | 6 | 640000 | 220000 | Jess Morgan | In progress |
| INI-07 | Replace legacy payroll system | People | 4 | 9 | 300000 | 520000 | Tom Walsh | Proposed |
| INI-08 | Contract renewal reminders | Finance | 4 | 2 | 70000 | 12000 | Priya Nair | Approved |
| INI-09 | Fuel card spend analytics | Finance | 6 | 4 | 150000 | 40000 | Priya Nair | Proposed |
| INI-10 | Route optimisation for depots | Operations | 9 | 5 | 900000 | 180000 | Mei Chen | Approved |
| INI-11 | Intranet redesign | Technology | 2 | 7 | 20000 | 90000 | Sam Okafor | On hold |
| INI-12 | Digitise HR paper forms | People | 3 | 3 | 45000 | 25000 | Tom Walsh | In progress |
| INI-13 | Single customer view in CRM | Customer | 7 | 8 | 520000 | 260000 | Jess Morgan | Proposed |
| INI-14 | Printer fleet consolidation | Technology | 2 | 2 | 30000 | 10000 | Sam Okafor | Done |

With dividers at 5.5 this gives Quick wins 4 (INI-01, 02, 09, 10), Major projects 4 (03, 05, 06, 13), Fill-ins 4 (04, 08, 12, 14), Thankless tasks 2 (07, 11).

### NXKit Requests

Example 3 only: a number field `priorityRank` (Low 1, Medium 2, High 3, Critical 4), or a model formula field. Examples 1 and 2 need nothing new.

## Test results

Test folder: `/tmp/claude-0/-home-claude/c55a1664-8650-5817-b66d-a1617ff0394e/scratchpad/batch09/quadrant/`

- `node --check` on all three files: pass.
- `make-check.cjs` builds `check.html`: the real `src` files in a plain page with a stub Skuid runtime, stub models (conditions `=`, `in`, `gte`, `lt` honoured on `updateData`) and a keyed, SVG-aware h() patcher that throws if `styles`, `attrs` or `classes` is null or undefined and counts unkeyed elements (0).
- `shot.cjs`: nine panels, light and dark, no page errors. Screenshots: `shot-A.png` (light, impact vs effort), `shot-B.png` (dark, bubble selected, list underneath), `shot-C.png` (light, roll-up by site, median dividers, tint, filters a table), `shot-D.png` (dark, quadrant selected, one line per site), `shot-E.png` (46 bubbles, 42 clustered: 16 labels placed, none overlapping), `shot-F.png` (dark, 306 bubbles, log X, rating bands), `shot-G.png` (light, 380px, compact), `shot-H.png` (dark, 380px, sequential colour; the divider value moves under the chart when no clear spot is left), `shot-I.png` (setup and empty states). `shot2.cjs`: `shot-B-tip.png` (tooltip, dark), `shot-A-focus.png` (keyboard focus ring and tooltip), `shot-A-qfocus.png` (quadrant focus ring).
- `interact.cjs` (Playwright, 22 checks, all pass): tooltip lines and aria-label; click selects, list shows, event published; arrow keys, End, Enter, Escape, focus kept after redraw; quadrant click selects its bubbles; no label overlaps another label or a bubble in any panel (measured with getBBox); grouped quadrant click puts an `in` condition on the table model (306 to 78 rows) while the chart keeps all 12 sites; a bubble swaps it for `=`; Clear removes every condition; row mode with the chart's own model as the target filters by X and Y ranges (`effort lt 5.5; impact gte 5.5`, 4 rows) and keeps all 14 bubbles; a bubble filters by the match field; Escape removes the filter; CSV export neutralises `=` and `+` cells (`export.csv`).
- `mq.cjs` (real maquette in jsdom): render, then 23 updates (tooltip on and moving, bubble and quadrant selection, focus rings, rows removed, added and reordered, labels of different word counts, label modes, narrow, compact, no dividers, one divider, roll-up with quadrant and bubble selection, bands with log X, empty, nothing placeable, setup message, back again): no throw, every element keyed, no null `styles`/`attrs`/`classes`. All 149 properties the code reads exist in the schema with a default; every number default is a string.

## Known limits

- Quadrant filtering of rolled-up bubbles uses one `in` condition on the roll-up field (`nxkit_quadrant_<field>_in`), set with an array of values. Tested against a stub model; confirm on a real Tables model when merging. Row-mode quadrant filtering uses two range conditions (`gte` and `lt` on the X and Y fields), which needs the filtered model to have the same numbers (or the fields named in the Quadrant filter properties).
- A row-mode bubble filters on one field (Match field, default the label field). If labels are not unique, pick an id field.
- Dividers split at "at or above": a bubble exactly on a divider counts on the high side.
- Quadrant names and clicks need both dividers; with one divider the line shows but there are no quadrants.
- Quadrant click targets come before the bubbles in the Tab order (they are painted behind them).
- Labels are placed greedily (selected first, then the largest bubbles), measured with a canvas where there is one; with hundreds of crowded bubbles most labels are hidden, by design. Placement is cached between hover redraws.
- Log scale is for X only. Rolled-up colour is the most common category, or the average of a number.
- Bubble radii scale down on a plot narrower than about 560px (to no less than 45% of the set sizes).
