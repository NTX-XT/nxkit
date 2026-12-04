# Pending docs: NX Kit - Benchmark bars (`nxkit__benchmark`)

## Registration

- Component id: `benchmark` (tag `nxkit__benchmark`, also registers `benchmark`)
- Composer label: **NX Kit - Benchmark bars**
- Builder description: Ranked horizontal bars comparing one thing with its peers on one measure, with the chosen bars highlighted, peer average, median and target lines, and the gap to the average.
- Files: `src/benchmark.js`, `src/benchmark.schema.js`, `src/benchmark.styles.js`
- No changes to `nxcommon.js`.

## README row

| [Benchmark bars](docs/COMPONENTS.md#nx-kit-benchmark-bars) | The consulting "you against your peers" chart: ranked horizontal bars, one per row or one per group (count, sum, average, lowest or highest of a field). Highlight bars by name, by a true/false field or by a field on another model (for example the signed-in person's site), draw peer average, median and target lines, and note the gap to the average on the highlighted bar ("+81% vs average"). Top n that still shows the highlighted bar, band colours, tooltips, keyboard navigation, click to list rows or filter a table, CSV download. | `nxkit__benchmark` |

## CHANGELOG bullet

- New component: **Benchmark bars** (`nxkit__benchmark`). Ranked horizontal bars that compare one thing with its peers on one measure. Bars are a model's rows (a label field and a value field) or its rows rolled up by a group field (count, sum, average, lowest or highest of a value field), sorted high to low, low to high, by name or as the model orders them, with an optional top n that can still show the highlighted bars further down (after a "12 more" gap). Highlight one or more bars by name, by a true/false field on the rows, or by a field on another model's first row (for example the current user's site); highlighted bars are drawn in the primary colour and the rest in neutral grey, or every bar takes the colour of its value band. Reference lines for the peer average (the bars that aren't highlighted) or the average of all bars, the median, and a target (a number or a field on a model's first row), labelled above the bars and in the legend, and an optional "+18% vs average" note beside each highlighted bar. Value labels with prefix, suffix, decimal places and short form (12.5K); values below zero run left of a zero line. Hover or focus a bar for its value, rank, gap to the average and row count; click it (or Enter) to list its rows and/or filter another model (condition `nxkit_benchmark_<field>`), and Clear or Escape removes the condition again. Arrow keys move between bars, every bar has a full accessible name, long names wrap to two lines, and it reads on dark themes. Optional formula-safe CSV download of every bar.

## Showcase page spec

**Page title:** Benchmark bars

**Docs header line:** Rank one site, team or product against its peers on one measure, with the peer average, a target and the gap called out.

Models (all Nintex_Data):

```xml
<model id="BmReq" datasource="Nintex_Data" sobject="{NXKit Requests}" limit="1000" query="true" createrowifnonefound="false" label="Row" labelplural="Rows">
  <fields><field id="site"/><field id="amount"/><field id="title"/><field id="requestNumber"/></fields>
</model>
<model id="BmTable" datasource="Nintex_Data" sobject="{NXKit Requests}" limit="1000" query="true" createrowifnonefound="false" label="Row" labelplural="Rows">
  <fields><field id="requestNumber"/><field id="title"/><field id="site"/><field id="category"/><field id="amount"/><field id="status"/></fields>
</model>
<model id="BmSites" datasource="Nintex_Data" sobject="{NXKit Sites}" limit="50" query="true" createrowifnonefound="false" label="Row" labelplural="Rows">
  <fields><field id="name"/><field id="manager"/><field id="openRequests"/></fields>
</model>
```

### Example 1. Perth Office against its peers
*Average request amount by site, Perth Office highlighted, peer average line and the gap to it. Click a site to filter the table below.*

```xml
<nxkit__benchmark uniqueId="bm-1" model="BmReq" mode="group" groupField="site" aggregate="average" valueField="amount" valueLabel="Average amount" highlightMode="value" hl1Value="Perth Office" averageLine="peers" showGap="true" prefix="$" title="Average request amount by site" subtitle="Perth Office against the other eleven sites" clickAction="filter" filterModel="BmTable" filterField="site" showExport="true" exportName="request-amount-by-site"/>
```
Under it, a Table on **BmTable** (requestNumber, title, site, category, amount, status).

### Example 2. Open requests against a target
*One bar per site from the Sites table, coloured by band, with a target of 12, the median and the average.*

```xml
<nxkit__benchmark uniqueId="bm-2" model="BmSites" mode="rows" labelField="name" valueField="openRequests" valueLabel="Open requests" highlightMode="value" hl1Value="Perth Office" averageLine="all" medianLine="true" targetMode="value" targetValue="12" colourMode="bands" band1Label="Under control" band1Colour="success" band2Label="Busy" band2From="8" band2Colour="warning" band3Label="Overloaded" band3From="15" band3Colour="error" title="Open requests by site" subtitle="Target: no site above 12 open requests" showRank="true" clickAction="list" titleField="manager"/>
```
(To show the "current user's site" mode instead, set `highlightMode="model" highlightModel="<a model on the user's record>" highlightModelField="site"`.)

### Example 3. Largest requests, compact
*One bar per request, top 8, long titles, short-form numbers.*

```xml
<nxkit__benchmark uniqueId="bm-3" model="BmReq" mode="rows" labelField="title" valueField="amount" valueLabel="Amount" topN="8" prefix="$" compactNumbers="true" decimals="1" labelWidth="40" compact="true" averageLine="none" highlightMode="none" title="Largest requests"/>
```

## Sample data needed

None new. Uses NXKit Requests (site, amount, title) and NXKit Sites (name, manager, openRequests).

## Test results

- `node --check` on all three files: pass.
- Schema check (`/tmp/claude-0/-home-claude/c55a1664-8650-5817-b66d-a1617ff0394e/scratchpad/batch09/benchinsight/schema-check.cjs`): every property the code reads exists with a default; no em dashes in defaults.
- Real maquette in jsdom (`/tmp/claude-0/-home-claude/c55a1664-8650-5817-b66d-a1617ff0394e/scratchpad/batch09/benchinsight/mq-test.cjs`): render then 11 updates (rows added, removed, reordered, renamed to longer and shorter names, selection and tooltip on and off, top n with separator, bands, switch to rows mode, click action none, lines off): no throw. Stub h throws on null `styles`, `attrs` or `classes`: never hit. Unit checks for roll-up, peer average, median, top n with extras, CSV formula neutralising, number format: pass.
- Playwright (`/tmp/claude-0/-home-claude/c55a1664-8650-5817-b66d-a1617ff0394e/scratchpad/batch09/benchinsight/shot.cjs`, `/tmp/claude-0/-home-claude/c55a1664-8650-5817-b66d-a1617ff0394e/scratchpad/batch09/benchinsight/interact.cjs`): no page errors. Hover shows tooltip; click filters the table (306 to 37 rows), a second bar switches the filter, Escape and Clear remove it (condition inactive, 306 rows); arrow keys move focus, Enter selects; CSV downloads with rank, name, value, highlighted, gap.
- Screenshots: `/tmp/claude-0/-home-claude/c55a1664-8650-5817-b66d-a1617ff0394e/scratchpad/batch09/benchinsight/check-B1L.png`, `check-B1D.png` (highlight, peer average, gap), `check-B2L.png`, `check-B2D.png` (bands, target, median, average, rank), `check-B3L.png`/`D` (top 8 plus flagged, separator, long labels, compact), `check-B4L.png`/`D` (30+ bars, lowest first), `check-B5L.png`/`D` (negative values), `check-B6.png` (empty, loading, setup, no-number), `narrow-B1L.png`, `narrow-B1D.png`, `narrow-B2L.png` (380px), `int-tooltip.png`, `int-selected.png`, all in `/tmp/claude-0/-home-claude/c55a1664-8650-5817-b66d-a1617ff0394e/scratchpad/batch09/benchinsight/`.

## Known limits

- Reads the model's loaded rows (models load up to 5,000); averages and the median are over all bars, not only those on show.
- Line labels above the bars are placed from an estimate of text width, so with very long label text they can sit a few pixels off centre; they stack onto extra lines rather than overlap.
- Names longer than two lines are cut with an ellipsis (full name in the tooltip, the accessible name and a hover title).
- In group mode the filter sets one condition on the group field; in rows mode it filters on the label value, so rows that share a label are all shown.
- The gap note compares with the peer average, or the average of all bars when the average line is set to that.
