# Trend chart, extended (NX Kit 0.9.0)

This extends the existing component. It does not add a new one. Branch `feature/trendplus`. Only `src/trend.js`, `src/trend.schema.js` and `src/trend.styles.js` changed, plus this note. Every existing property keeps its name and default, and the 0.8.1 showcase charts draw exactly as before (see Test results).

## Registration

- Component id: `nxkit__trend` (and the old alias `trend`). It is already registered, so nothing new goes into `runtime.json` or `skuid_builders.json`.
- Composer label: "NX Kit - Trend chart" (unchanged).
- Builder description (new wording): Groups a model's rows by week, month or quarter and draws line, bar, stacked, 100% stacked, area, stacked area or combo charts, with growth and difference arrows, target and average lines, value labels, a legend that shows and hides series, and click to filter another model.
- Files: `src/trend.js`, `src/trend.schema.js`, `src/trend.styles.js`.

## README row

| [Trend chart](docs/COMPONENTS.md#nx-kit-trend-chart) | Weekly, monthly or quarterly trends from any model as line, bars, stacked, 100% stacked, area, stacked area or combo (bars plus a line on a second axis), with CAGR and difference arrows, target and average lines, value labels, a toggling legend and click to filter. | `nxkit__trend` |

## CHANGELOG bullet

- **Trend chart: more chart types, decorators and click to filter.** New chart types: stacked bars, 100% stacked bars, area, stacked area, and combo (bars for the main series plus a line for a second measure, such as the average amount, on its own right-hand axis). Bar types can run horizontally. Split series can keep a fixed order and colour (numbered slots), keep their colour by name when filters change, and show up to 10 values before the rest join Other. New consulting-style decorators: a growth arrow between two periods (CAGR, growth per period or total change), a difference arrow between two periods (for example last quarter against the one before), a target line (a number, or a field on another model), an average line, value labels (all, last period only, or highest and lowest) and totals on stacked bars. Number format properties (prefix, suffix, decimals, compact). Legend items are buttons that hide and show their series. Every bar and point has an accessible name ("July 2026, IT, 14 requests"). With a model to filter, a row list or an event set, a bar or point can be selected by mouse or keyboard (arrows move, Enter or Space selects, Escape clears): the period, and the split value, go onto the other model as conditions, which come off again on Clear. A new "Fit the width" drawing size keeps text at its size and thins or tilts the period labels when space is short. Existing charts draw as before. Two small fixes: a last period label that would overlap the one before it is no longer drawn, and setup messages now use the error colour.

## New properties (for COMPONENTS.md)

All new; defaults keep the old look.

- Data: `valueAggregate` (sum, average, minimum, maximum; default `sum`, shown only with a number field).
- Series: `seriesColours` (`order` default, or `name`); `order{n}Value` and `order{n}Colour` for n = 1 to 10 (fixed order and optional colour role per series). `maxSplits` now allows up to 10 (was 6).
- Combo line (shown for the combo type): `lineLabel`, `lineValueField` (blank counts rows), `lineAggregate` (default `average`), `lineDateField`, `lineAxis` (`right` default, or `left`), `comboBars` (`side` or `stacked`), `linePrefix`, `lineSuffix`, `lineDecimals`, `lineAxisTitle`.
- Display: `chartType` gains `stacked`, `stacked100`, `area`, `stackedArea`, `combo`; `horizontal` (bar types); `sizing` (`scale` default, the original drawing, or `fit`); `axisTitle`; `legendToggle` (default true).
- Numbers: `valuePrefix`, `valueSuffix`, `decimals`, `compact`.
- Decorators: `valueLabels` (`none`, `all`, `last`, `maxmin`), `totalLabels`, `growthArrow` (`none`, `cagr`, `period`, `total`), `growthFrom`, `growthTo`, `diffArrow`, `diffFrom`, `diffTo` (period numbers, 1 = the first shown; blank = first and last, or the last two), `refValue`, `refModel`, `refField`, `refColour`, `showAverage`.
- Behaviour: `targetModel`, `targetDateField`, `targetDate2Field`, `targetSplitField`, `clickSelects` (`segment` or `period`), `listRows`, `titleField`, `detailField`, `listMax`, `clickEvent`.
- Text: `textWeekFull`, `textMonthFull`, `textQuarterFull` (new `{month}` placeholder for the full month name), `textSingular`, `textPlural`, `textCount`, `textPoint`, `textPercent`, `textShare`, `textGrowthCagr`, `textGrowthPeriod`, `textGrowthTotal`, `textDiff`, `textDiffNoBase`, `textRef`, `textAverage`, `textTotal`, `textLegendHint`, `textSelected`, `textFiltered`, `textClear`, `textNone`, `textMore`, `textUntitled`, `textNoFilter`, `textError`.

Filter conditions are named `nxkit_trend_<field>_from`, `nxkit_trend_<field>_to` (period, `>=` start and `<` next period start, as yyyy-mm-dd) and `nxkit_trend_<field>` (split value, `=`). After each change the chart publishes `nxkit.filter.changed`, as the heat table does.

## Showcase page spec

**Page title:** NXKit - Trend chart

**Docs header:** Line, bar, stacked, 100% stacked, area and combo charts by week, month or quarter, with growth and difference arrows, target lines and click to filter, from any model and no page code.

Models (all on the **NXKit Requests** table, `limit="5000"`; fields `_id, requestNumber, title, status, site, category, priority, amount, dateOpened, dateClosed`):

- `Requests`: no conditions (the chart source).
- `RequestsList`: same fields, no conditions. A `skuid__table` on it under example 1 shows requestNumber, title, category, site, dateOpened. Example 1 filters it.
- `RequestsOpen`: same fields, one condition: `status` in New, In Review, Approved. For example:
  `<condition type="multiple" field="status" operator="in" enclosevalueinquotes="true" state=""><values><value>New</value><value>In Review</value><value>Approved</value></values></condition>`

The examples leave `asOfDate` blank (the last period is the current one), as the 0.8.1 dashboard does. If the showcase data is pinned to a date, set `asOfDate` on each chart to that date.

### 1. Requests by month, stacked by category
Each month's requests stacked by category, with category colours fixed by name and a total over each bar. Select a segment to filter the table underneath to that month and category.

```xml
<nxkit__trend uniqueId="tr-stack" model="Requests" dateField="dateOpened" splitField="category" maxSplits="6" seriesColours="name" bucket="month" periods="12" chartType="stacked" totalLabels="true" sizing="fit" height="280" title="Requests by month, by category" textSingular="request" textPlural="requests" targetModel="RequestsList" listRows="false"/>
```
Then a `skuid__table` on `RequestsList` (requestNumber, title, category, site, dateOpened).

### 2. Priority mix by quarter (100% stacked)
The share of each priority in every quarter, in a fixed order with fixed colours and a percentage on each segment.

```xml
<nxkit__trend uniqueId="tr-mix" model="Requests" dateField="dateOpened" splitField="priority" bucket="quarter" periods="8" chartType="stacked100" valueLabels="all" showValues="false" sizing="fit" height="260" title="Priority mix by quarter" order1Value="Low" order1Colour="success" order2Value="Medium" order2Colour="primary" order3Value="High" order3Colour="orange" order4Value="Critical" order4Colour="error" textSingular="request" textPlural="requests"/>
```

### 3. Requests and average amount (combo)
Request count as bars, with the average amount as a line on its own axis on the right.

```xml
<nxkit__trend uniqueId="tr-combo" model="Requests" dateField="dateOpened" series1Label="Requests" bucket="month" periods="12" chartType="combo" lineLabel="Average amount" lineValueField="amount" lineAggregate="average" lineAxis="right" linePrefix="$" lineDecimals="0" axisTitle="Requests" lineAxisTitle="Average amount" sizing="fit" height="260" title="Requests and average amount" textSingular="request" textPlural="requests"/>
```

### 4. Open requests against a target (area)
Requests still open, by the month they were opened, against a target line and the average.

```xml
<nxkit__trend uniqueId="tr-area" model="RequestsOpen" dateField="dateOpened" series1Label="Open requests" bucket="month" periods="12" chartType="area" refValue="12" refColour="error" showAverage="true" sizing="fit" height="240" title="Open requests by month opened" textSingular="request" textPlural="requests"/>
```

### 5. Requests by quarter, with growth and difference arrows
Quarterly bars with a CAGR arrow from the first quarter to the last, and a difference arrow between the last two quarters.

```xml
<nxkit__trend uniqueId="tr-arrows" model="Requests" dateField="dateOpened" series1Label="Requests" bucket="quarter" periods="8" chartType="bar" growthArrow="cagr" diffArrow="true" valueLabels="all" showLegend="false" sizing="fit" height="280" title="Requests by quarter" textSingular="request" textPlural="requests"/>
```

Suggested layout: examples 1 and 5 full width; 2 and 3 side by side; 4 beside a short text block. The two charts on the existing "NXKit - Dashboard tiles and charts" page (d-t1, d-t2) need no change.

## Sample data needed

None new. The examples use the existing NXKit Requests fields. The CAGR and difference arrows read best when request numbers grow over the eight quarters shown (the 0.8.1 generator's spread is fine; my test data rises from about 18 to 54 requests a quarter).

## Test results

Harness: `/tmp/claude-0/-home-claude/c55a1664-8650-5817-b66d-a1617ff0394e/scratchpad/batch09/trend/` (`make-check.cjs` builds stand-in pages from the real `src` files, with a Skuid stub, a stub model with conditions, and a keyed patcher that throws on null or undefined `styles`, `attrs` or `classes`, duplicate keys, or unkeyed elements; `shoot.cjs` screenshots; `interact.cjs` drives clicks and keys; `mq-test.cjs` uses the real maquette in jsdom). Sample data: 306 generated Safalo requests (same fields as NXKit Requests).

- `node --check` on all three files: pass.
- Schema check: all 97 properties the code reads exist in the schema with defaults.
- **Old configurations unchanged:** the two 0.8.1 showcase charts (d-t1 opened vs closed line, d-t2 category bars by quarter), a weekly sum line, 24-month bars with no legend, an empty model and a setup message, rendered with the original 0.8.0 code and with the new code, light and dark, compared pixel by pixel. d-t1, d-t2, the empty state and the setup message's layout are identical. The only differences: the weekly and 24-month charts no longer draw a last period label that overlapped the one before it, and the setup message text is now in the error colour (the old style read an undefined colour).
- **Real maquette:** 11 configurations (every chart type, horizontal, arrows, labels, combo stacked and left axis, colours by name with slots), each plain and interactive, through 16 updates (more rows, fewer rows, new long labels, reversed rows, empty, series hidden and shown, selection on and off, focus ring, chart type switched, sizing switched, widths 360 and 1100, heading and legend on and off), then clicking marks and every button: 352 updates, no throw.
- **Interaction (Playwright):** one tab stop among 24 marks; clicking July filters the table to 21 rows and publishes the click event and `nxkit.filter.changed`; ArrowRight moves the focus (ring drawn) to August, Enter selects it; ArrowUp moves to the Closed bar and Enter filters on `dateClosed` (11 rows); Escape clears and the table returns to all 306 rows (conditions off). Legend button Enter and Space hide and show a series (61 to 49 segments and back). A segment selection with "List the selected rows underneath" lists that month's rows for the category. Accessible names: "December 2025, Opened, 15 requests"; "Q1 2025, Low, 6 records (33.3%)"; "November 2026, Average amount, $1,949"; the chart's group name includes the arrow labels ("Requests by quarter. CAGR +53.3%. -16 (-29.6%)").
- **Screenshots** (light and dark, at 590px, 1180px and 380px wide) in `/tmp/claude-0/-home-claude/c55a1664-8650-5817-b66d-a1617ff0394e/scratchpad/batch09/trend/shots/`: `orig-*` and `old-*` (before and after, old configurations), `new-light-N1.png` to `new-light-N10.png` and `new-dark-*` (every new type and decorator), `narrow-light-W1.png` to `W6` and `narrow-dark-*` (380px), `interact-selected.png`, `interact-list.png`. Checked by eye: no overlapping labels, readable text on fills in both themes, labels tilt at 45 degrees and thin out when narrow.

## Known limits

- Growth and difference arrows are drawn on vertical charts only (not on horizontal bars or 100% stacked bars, where a percentage of 100 has no meaning).
- The arrows, average line and difference measure the stack total on stacked charts and the first visible series otherwise (on side by side bars with several series, the first one).
- Values below zero are drawn from zero as before; the value axis does not go negative.
- "Scale the drawing" (the default, the original behaviour) shrinks text on narrow screens. Use "Fit the width" for new pages; it measures the container and redraws when it resizes.
- Colours fixed by name use the field's picklist order when the model metadata has one, otherwise the order slots and then alphabetical order of the values first seen. A value first seen later takes the next free colour.
- Value labels that would overlap are left out (greedy, the last period and totals first), so on dense charts some values have no label. Their tooltip and accessible name still give the value.
- Selecting "Other" or "(blank)" filters on the period only, and says so (`textNoFilter`).
