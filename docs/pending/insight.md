# Pending docs: NX Kit - Insight card (`nxkit__insight`)

## Registration

- Component id: `insight` (tag `nxkit__insight`, also registers `insight`)
- Composer label: **NX Kit - Insight card**
- Builder description: A live one-sentence headline ("action title") filled from figures computed from page models, with an optional big figure, status chip, trend and source line.
- Files: `src/insight.js`, `src/insight.schema.js`, `src/insight.styles.js`
- No changes to `nxcommon.js`.

## README row

| [Insight card](docs/COMPONENTS.md#nx-kit-insight-card) | The consulting "action title" on a live dashboard: a sentence you write with {names} where figures go, filled from up to four figures computed from page models (count, sum, average, lowest, highest, percent of rows matching, the top or bottom group with its gap to the average, or the difference between two figures). Optional big figure, Green / Amber / Red status chip with words, trend against the previous period and source line. Card, banner or inline sentence; updates when models reload. | `nxkit__insight` |

## CHANGELOG bullet

- New component: **Insight card** (`nxkit__insight`). Brings the consulting "action title" to a live dashboard: one sentence, written as a template with {names} where figures go, for example "{topSite} raised the most requests this year: {topSite.value}, {topSite.vsAverage} {topSite.direction} the average site." Up to four figures, each from its own model or the card's: a count, sum, average, lowest, highest or percent of rows matching a condition, over the rows passing an optional condition (is, is not, more or less than, contains, blank, true, before today, in the last N days, this month, quarter or year, last year); the top or bottom group by a group field, with its value, the average group (all groups or the others), its gap to that average, its share and the number of groups; or the difference or percent difference between two figures, with signed values and above, below or in line with words. Each figure has its own prefix, suffix, decimal places and short form. Optional big figure with a label, a Green / Amber / Red status chip from one figure against two limits (higher or lower is better; the chip always shows its words and has a full accessible name), a trend line comparing one figure with the previous period (last 7, 30, 90 or 365 days, or this month, quarter or year to date against the same days before), and a source line with an as-of date. Layouts: card, banner (a full width bar) and an inline sentence; the sentence is a heading of a chosen level or a paragraph. It redraws whenever a model loads, saves or is filtered, and the sentence is built from text and figure pieces, never HTML. A figure with no value shows a "Not enough data yet." message instead of a broken sentence, and a name no figure has stays as written so the builder can see it.

## Showcase page spec

**Page title:** Insight card

**Docs header line:** Put the one sentence that matters at the top of a dashboard, written by you and kept current by the data.

Models (all Nintex_Data, on NXKit Requests):

```xml
<model id="InReq" datasource="Nintex_Data" sobject="{NXKit Requests}" limit="1000" query="true" createrowifnonefound="false" label="Row" labelplural="Rows">
  <fields><field id="site"/><field id="amount"/><field id="status"/><field id="dateOpened"/><field id="dueDate"/></fields>
</model>
<model id="InOpen" datasource="Nintex_Data" sobject="{NXKit Requests}" limit="1000" query="true" createrowifnonefound="false" label="Row" labelplural="Rows">
  <fields><field id="site"/><field id="status"/><field id="dueDate"/></fields>
  <conditions><condition type="multiple" field="status" operator="in" enclosevalueinquotes="true"><values><value>New</value><value>In Review</value></values></condition></conditions>
</model>
<model id="InDecided" datasource="Nintex_Data" sobject="{NXKit Requests}" limit="1000" query="true" createrowifnonefound="false" label="Row" labelplural="Rows">
  <fields><field id="status"/><field id="dateOpened"/></fields>
  <conditions><condition type="multiple" field="status" operator="in" enclosevalueinquotes="true"><values><value>Approved</value><value>Rejected</value></values></condition></conditions>
</model>
```
(If Tables doesn't accept the `in` condition, two `!=` conditions on Closed and Rejected for InOpen, and the same on New, In Review and Closed for InDecided, give the same rows.)

### Example 1. The top site, with overdue status
*Card: the site that raised the most requests this year, its gap to the average site, a status chip on overdue requests, a trend and a source line.*

```xml
<nxkit__insight uniqueId="in-1" model="InReq" layout="card" headingLevel="3" kicker="Requests this year"
  fig1Name="topSite" fig1Kind="top" fig1Aggregate="count" fig1GroupField="site" fig1FilterField="dateOpened" fig1FilterOp="thisYear"
  fig2Name="overdue" fig2Kind="aggregate" fig2Model="InOpen" fig2Aggregate="count" fig2FilterField="dueDate" fig2FilterOp="beforeToday"
  fig3Name="raised" fig3Kind="aggregate" fig3Aggregate="count"
  template="{topSite} raised the most requests this year: {topSite.value}, {topSite.vsAverage} {topSite.direction} the average site."
  bigFigure="1" bigLabel="requests from {topSite} this year"
  ragFigure="2" ragDirection="lower" ragGreen="5" ragAmber="15" textRagChip="{status}: {value} overdue" textRagAria="Overdue requests: {status}, {value}"
  trendFigure="3" trendDateField="dateOpened" trendPeriod="month" trendGood="neutral" source="NXKit Requests" showAsOf="true"/>
```

### Example 2. Approval rate banner
*Banner across the page: this year's approval rate against last year's, with a status chip and the quarter's trend.*

```xml
<nxkit__insight uniqueId="in-2" model="InDecided" layout="banner" headingLevel="2" kicker="Approval rate"
  fig1Name="rate" fig1Aggregate="percent" fig1FilterField="dateOpened" fig1FilterOp="thisYear" fig1MatchField="status" fig1MatchOp="eq" fig1MatchValue="Approved"
  fig2Name="lastRate" fig2Aggregate="percent" fig2FilterField="dateOpened" fig2FilterOp="lastYear" fig2MatchField="status" fig2MatchOp="eq" fig2MatchValue="Approved"
  fig3Name="change" fig3Kind="difference" fig3A="1" fig3B="2"
  template="{rate} of decided requests were approved this year, {change} {change.direction} last year's {lastRate}."
  bigFigure="1" bigLabel="approval rate" ragFigure="1" ragDirection="higher" ragGreen="70" ragAmber="55"
  trendFigure="1" trendDateField="dateOpened" trendPeriod="quarter" source="NXKit Requests, approved and rejected"/>
```

### Example 3. An inline sentence
*A sentence that sits in the page's text, with a chip.*

```xml
<nxkit__insight uniqueId="in-3" model="InReq" layout="inline" headingLevel="p"
  fig1Name="perth" fig1Aggregate="average" fig1ValueField="amount" fig1FilterField="site" fig1FilterOp="eq" fig1FilterValue="Perth Office" fig1Prefix="$"
  fig2Name="network" fig2Aggregate="average" fig2ValueField="amount" fig2Prefix="$"
  fig3Name="gap" fig3Kind="percentDifference" fig3A="1" fig3B="2"
  template="Perth Office's average request is {perth}, {gap} {gap.direction} the network average of {network}."
  ragFigure="3" ragDirection="lower" ragGreen="10" ragAmber="25" textRagGreen="Normal" textRagAmber="High" textRagRed="Very high"/>
```

### Example 4. With a benchmark and a table (click to filter)
*An insight card above Benchmark bars example 1 (`bm-1`, average amount by site filtering `BmTable`), so the page reads: headline, chart, table. Clicking a bar filters the table; the card and chart keep showing all sites.* Place example 1 of this page above `bm-1` and the BmTable table on the same page, using the models from the Benchmark bars spec.

## Sample data needed

None new. Uses NXKit Requests (site, amount, status, dateOpened, dueDate). For "this year" and "last year" figures to read well, the sample rows' dateOpened should span the current and previous calendar year relative to the day the data is loaded (as the 0.8.0 generator already does for the trend page).

## Test results

- `node --check` on all three files: pass.
- Schema check (`/tmp/claude-0/-home-claude/c55a1664-8650-5817-b66d-a1617ff0394e/scratchpad/batch09/benchinsight/schema-check.cjs`): every property the code reads exists with a default; no em dashes in defaults.
- Real maquette in jsdom (`/tmp/claude-0/-home-claude/c55a1664-8650-5817-b66d-a1617ff0394e/scratchpad/batch09/benchinsight/mq-test.cjs`): card, banner and inline each rendered then updated five times (fewer rows, no rows so the sentence falls back, reversed, renamed groups, two rows), plus a template that changes its number of pieces between renders: no throw. Unit checks for conditions (before today, this and last year, numeric), top group with average, share and gap, trend windows (month to date, month-end clamp, rolling 30 days), RAG and template parsing: pass.
- Playwright (`/tmp/claude-0/-home-claude/c55a1664-8650-5817-b66d-a1617ff0394e/scratchpad/batch09/benchinsight/shot.cjs`): no page errors. Screenshots: `/tmp/claude-0/-home-claude/c55a1664-8650-5817-b66d-a1617ff0394e/scratchpad/batch09/benchinsight/check-I1L.png`, `check-I1D.png` (card with big figure, chip, trend, source), `check-I2L.png`, `check-I2D.png` (banner), `check-I3L.png`, `check-I3D.png` (inline), `check-I4L.png`/`D` (bottom group against the others, short form), `check-I5.png` (setup, no data, unknown name), `narrow-I1L.png`, `narrow-I1D.png`, `narrow-I2L.png`, `narrow-I3L.png` (380px).

## Known limits

- Figures read each model's loaded rows (up to 5,000).
- A difference between two percent figures is shown with a % sign; it is percentage points, so write the sentence accordingly ("6% below" reads as six points).
- The trend works on a figure that is a number from rows; its date field decides the period, independent of the figure's own condition.
- RAG limits compare percent figures in percent (70 means 70%).
- Figure names are letters, digits and underscores, starting with a letter; other characters are dropped.
