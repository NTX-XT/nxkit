# Pending: NX Kit - Mekko chart (`nxkit__mekko`)

## Registration
- Component id: `nxkit__mekko` (also registered as `mekko`, as the other components are)
- Composer label: **NX Kit - Mekko chart**
- Builder description: A Marimekko chart: columns sized by their share of the total and segments stacked by their share of each column (or a bar Mekko in values), with top n plus Other, tooltips, keyboard use and click to list rows or filter a table.
- Files: `src/mekko.js`, `src/mekko.schema.js`, `src/mekko.styles.js`
- nxcommon: unchanged (no new shared helpers).

## README row
| [Mekko chart](docs/COMPONENTS.md#nx-kit-mekko-chart) | A Marimekko chart from any model: one field gives the columns (each as wide as its share of the total), a second gives the segments stacked inside (each as tall as its share of the column), so spend by site and category reads as one picture. Count, sum or average; a 100% Mekko or a bar Mekko (column height is its total); columns and segments by size, label or a fixed order, top n with the rest as Other. Segment colours stay the same in every column (shades of one colour or mixed), labels and percentages inside when they fit, column totals, optional percent axis, legend. Click a segment or a column label to list its rows or filter a table; arrow keys move around. Light and dark themes, compact mode and optional CSV download. | `nxkit__mekko` |

## CHANGELOG bullet
- New component: **Mekko chart** (`nxkit__mekko`). A Marimekko chart computed in the browser from any page model: the column field gives the columns, each as wide as its share of the grand total, and the segment field stacks inside each column, each segment as tall as its share of the column (100% Mekko). The bar Mekko variant makes a column as tall as its total, with segments in values. Count, sum or average of a value field. Columns sort by total, by label or in a fixed order (numbered slots), segments by size, label or a fixed order, and either can be limited to the top n with the rest grouped as Other (or left out). Segment colours come from the design system palette and stay the same in every column: shades of one colour (default) or the palette's colours in turn, with optional fixed colours per segment value. Columns touch, with thin dividers only. Segment name and percentage inside each segment when it fits (text picked for contrast), column totals above or below, column labels rotated when the columns are narrow, an optional axis on the left. Tooltips and accessible names give the full figure ("Perth Office, IT: $12,400, 23% of Perth Office, 4% of total"). Click a segment, or a column label for the whole column, to list its rows and/or filter another model on both fields (`nxkit_mekko_<field>` conditions, taken off again on Clear or Escape); arrow keys move between segments and labels. Legend, heading and subheading, compact mode, optional Download CSV (formula-safe).

## Showcase page spec
- Page title: **Mekko chart**
- Docs header line: A Marimekko chart: how big each column is, and what it is made of, in one picture.

### Model (all examples)
`NXKitRequests` on the **NXKit Requests** table, fields `requestNumber, title, category, site, priority, status, amount, assignee`, no conditions, row limit 500. The filtered tables use a second model `NXKitRequestsMekko` (same table and fields, no conditions) with a Table component (requestNumber, title, site, category, amount).

### Example 1. Spend by site and category
Label: **100% Mekko**. Description: Each site is as wide as its share of all spend; each category is its share of the site. Click a segment or a site to filter the table.
```xml
<nxkit__mekko uniqueId="nx-mekko-spend" model="NXKitRequests" columnField="site" segmentField="category" aggregate="sum" valueField="amount" valuePrefix="$" title="Request spend by site and category" subtitle="Column width is the site's share of all spend" showAxis="true" showExport="true" exportName="spend-by-site" textColumnName="Site" textSegmentName="Category" textMeasure="Amount" textSingular="request" textPlural="requests" targetModel="NXKitRequestsMekko" titleField="title" detailField="requestNumber"/>
```
Then a Table on `NXKitRequestsMekko` underneath.

### Example 2. Bar Mekko, top sites
Label: **Bar Mekko**. Description: Column height is the number of requests; the top six sites, the rest as Other. Click to list the requests.
```xml
<nxkit__mekko uniqueId="nx-mekko-bar" model="NXKitRequests" columnField="site" segmentField="category" aggregate="count" variant="bar" maxColumns="6" palette="mixed" totalsPosition="below" showAxis="true" height="280" title="Requests by site" textSegmentName="Category" textSingular="request" textPlural="requests" titleField="title" detailField="requestNumber"/>
```

### Example 3. Priority mix by category, compact
Label: **Fixed order and colours**. Description: Segments in a fixed order with a colour each; compact for a side column.
```xml
<nxkit__mekko uniqueId="nx-mekko-priority" model="NXKitRequests" columnField="category" segmentField="priority" variant="bar" compact="true" height="220" segmentSort="fixed" segOrder1Value="Critical" segOrder2Value="High" segOrder3Value="Medium" segOrder4Value="Low" colour1Value="Critical" colour1Colour="error" colour2Value="High" colour2Colour="orange" colour3Value="Medium" colour3Colour="warning" colour4Value="Low" colour4Colour="success" title="Priority by category" textSegmentName="Priority" titleField="title"/>
```

## Sample data needed
None new: NXKit Requests as it is (site, category, priority, amount).

## Test results
Harness: `/tmp/claude-0/-home-claude/c55a1664-8650-5817-b66d-a1617ff0394e/scratchpad/batch09/mekkofunnel/` (`make-check.cjs` builds `check.html` from the real src with a stub runtime and a keyed patcher that throws on a null `styles`, `attrs` or `classes`; data generator `data.cjs`, 306 Safalo requests).
- `checks.cjs` (Playwright): widths equal each column's share of the total and heights each segment's share of its column (error under 0.002); bar Mekko heights follow totals; top 6 + Other; tooltip text and aria-label; segment click filters the table on both fields; column label click filters on the column and switches the segment condition off; Clear and Escape remove all conditions; arrow keys (up, down to the label, across columns), Enter, visible focus ring; rows listed without a target, Other column lists rows; CSV export and formula-cell neutralising. All passed.
- `mq-check.cjs`: real maquette in jsdom, 104 renders through data added, removed, reordered, renamed (long labels), blank and invalid values, widths 260 to 1200, both variants, limits, label modes, selection and tooltips on and off, setup state and back. No throw, no null props.
- `schema-check.cjs`: every property the code reads is in the schema with a default; no property unused; no demo words in defaults. `node --check` on all files.
- Screenshots (light and dark): `shot-A.png`, `shot-Ad.png` (100% Mekko + table), `shot-B*.png` (bar Mekko), `shot-C*.png` (380px compact), `shot-D*.png` (380px, 12 rotated labels, top 3 + Other), `shot-K*.png` (states), `sel-A*.png`, `sel-B*.png` (selection, tooltip, focus), all in the harness folder.

## Known limits
- Negative values are left out (a note says how many): a Mekko cannot show them.
- With Average, a column's width and height use the sum of its segments' averages so the segments fill it; the total shown is the column's own average.
- Column totals and segment labels that don't fit are hidden (the tooltip and accessible name always have them). Rotated labels closer together than a line of text are left blank in the same way.
- An Other or blank column or segment lists its rows but can't filter another model (a note says so).
- It reads the model's loaded rows, so the model's own conditions and row limit decide what counts.
