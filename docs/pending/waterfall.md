# Pending: NX Kit - Waterfall chart (`nxkit__waterfall`)

## Registration

- **Component id:** `waterfall` (tag `nxkit__waterfall`, the runtime also registers the bare `waterfall` alias like the other components)
- **Composer label:** NX Kit - Waterfall chart
- **Builder description:** A waterfall (bridge) chart that shows how a start value moves to an end value through increases and decreases, or how parts build up to a total, from one row per step, a roll up of any model, or a difference of two fields per group.
- **Files:** `src/waterfall.js`, `src/waterfall.schema.js`, `src/waterfall.styles.js` (uses `src/nxcommon.js` unchanged; nothing added to nxcommon)

## README row

| [Waterfall chart](docs/COMPONENTS.md#nx-kit-waterfall-chart) | A waterfall (bridge) chart: how a start value moves to an end value through increases and decreases, or how parts build up to a total. Steps come from one row each (with total and subtotal rows), a roll up of any model (sum, count or average per group, ordered by size, label or a fixed order, top n with the rest as Other), or a difference per group (field A minus field B, for example inherent to residual risk). Build-up or build-down, columns or horizontal bars, connectors, value labels with short numbers and percentages, optional axis and gridlines. Click a step to list its rows or filter a table on the page; keyboard and screen reader friendly; light and dark themes, compact mode and CSV download. | `nxkit__waterfall` |

## CHANGELOG bullet

- New component: **Waterfall chart** (`nxkit__waterfall`). A waterfall (bridge) chart that shows how a start value moves to an end value through increases and decreases, or how parts build up to a total. The steps come from one row each (a row type field can mark total and subtotal rows), from a roll up of any model (sum, count or average per group, ordered by size, by label or in a fixed order with subtotals, the smallest groups combined as Other), or from a difference per group (field A minus field B, so the chart runs from the total of A to the total of B, for example total inherent to total residual risk score). Optional start bar (a fixed number or the total of a field) and end bar with their own labels; build-up or build-down; vertical columns or horizontal bars. Increases, decreases and totals in design system colours (swapped when a decrease is good, for savings or risk reduction), dashed connectors, value labels with prefix, suffix, decimals, short numbers (12.4k) and an optional percentage of the start, optional value axis and gridlines. Labels never overlap: category names wrap, then turn 45 degrees, then stand upright, and long names truncate with the full name in the tooltip; values stack or stand upright when bars get narrow. Every bar is focusable with a full accessible name; click a step (or Enter) to list its rows and/or filter another model, Clear or Escape to undo. Legend, title and subtitle, compact mode and a formula-safe Download CSV of the steps.

## Showcase page spec

- **Page title:** Waterfall chart
- **Docs header description:** Show how a start value moves to an end value through increases and decreases, or how parts build up to a total, from any model. Click a step to filter a table. No page code.

### Models

```xml
<model id="WfRisks" datasource="Nintex_Data" sobject="1578172443086819328" limit="500" query="true" createrowifnonefound="false" label="Row" labelplural="Rows">
  <fields><field id="_id"/><field id="riskNumber"/><field id="name"/><field id="category"/><field id="site"/><field id="owner"/><field id="status"/><field id="inherentScore"/><field id="residualScore"/></fields>
  <conditions/><actions/>
</model>
<model id="WfRiskList" datasource="Nintex_Data" sobject="1578172443086819328" limit="500" query="true" createrowifnonefound="false" label="Row" labelplural="Rows">
  <fields><field id="_id"/><field id="riskNumber"/><field id="name"/><field id="category"/><field id="site"/><field id="inherentScore"/><field id="residualScore"/></fields>
  <conditions/><actions/>
</model>
<model id="WfReq" datasource="Nintex_Data" sobject="1571660019584212992" limit="1000" query="true" createrowifnonefound="false" label="Row" labelplural="Rows">
  <fields><field id="_id"/><field id="requestNumber"/><field id="title"/><field id="category"/><field id="priority"/><field id="status"/><field id="site"/><field id="amount"/></fields>
  <conditions/><actions/>
</model>
```

(The `sobject` ids are the ones the 0.8.1 Treemap page uses for NXKit Risks and NXKit Requests. No conditions are needed: the waterfall adds `nxkit_waterfall_category` to WfRiskList itself, inactive until a step is clicked.)

### Example 1: Risk reduction by category

- **Label title:** Risk reduction by category
- **Description:** From the total inherent score to the total residual score, one step per category (inherent minus residual). A decrease is good here, so reductions are green. Click a category to filter the table.

```xml
<nxkit__waterfall uniqueId="wf-1" model="WfRisks" dataMode="difference" groupField="category" fieldA="inherentScore" fieldB="residualScore" decreaseIsGood="true" startLabel="Inherent score" endLabel="Residual score" textDecrease="Reduction" textIncrease="Increase" title="Risk reduction by category" subtitle="Total inherent score to total residual score" showPercent="true" titleField="name" detailField="site" listRows="false" textSingular="risk" textPlural="risks" targetModel="WfRiskList" targetField="category" textFiltered="Showing {label} risks in the table" showExport="true" exportName="risk-reduction" height="280"/>
<skuid__table uniqueId="wf-t1" model="WfRiskList" mode="read" pageSize="10" showSaveCancel="false" searchMethod="client">
  <fields><field id="riskNumber"/><field id="name"/><field id="category"/><field id="site"/><field id="inherentScore"/><field id="residualScore"/></fields>
  <rowActions/><massActions/><filters/><views><view type="standard"/></views>
</skuid__table>
```

### Example 2: Request spend built up by category

- **Label title:** Spend built up by category
- **Description:** A roll up of request amounts by category, largest first, building up to the total spend. Short numbers and a value axis with gridlines.

```xml
<nxkit__waterfall uniqueId="wf-2" model="WfReq" dataMode="rollup" groupField="category" aggregate="sum" valueField="amount" orderBy="valueDesc" valuePrefix="$" compactNumbers="true" showAxis="true" showGridlines="true" axisLabel="Amount ($)" increaseColour="primary" totalColour="neutral" endLabel="Total spend" title="Request spend by category" subtitle="Sum of request amounts" titleField="title" detailField="requestNumber" textSingular="request" textPlural="requests" height="260"/>
```

### Example 3: Small and compact

- **Label title:** Compact horizontal bars
- **Description:** A small horizontal waterfall in compact mode: request count by priority in a fixed order, with a subtotal after High.

```xml
<nxkit__waterfall uniqueId="wf-3" model="WfReq" dataMode="rollup" groupField="priority" aggregate="count" orderBy="fixed" order1Value="Critical" order2Value="High" order2Subtotal="High and above" order3Value="Medium" order4Value="Low" orientation="horizontal" compact="true" endLabel="All requests" title="Requests by priority" showLegend="false" titleField="title" detailField="status" textSingular="request" textPlural="requests"/>
```

### Example 4 (optional): Build-down, top five sites

- **Label title:** Build-down with Other
- **Description:** The total first, then each site's share taken away from it; the five biggest sites, the rest combined as Other.

```xml
<nxkit__waterfall uniqueId="wf-4" model="WfReq" dataMode="rollup" groupField="site" aggregate="sum" valueField="amount" topN="5" variant="down" valuePrefix="$" compactNumbers="true" increaseColour="primary" totalColour="neutral" endLabel="Total spend" title="Where the spend goes" textSingular="request" textPlural="requests" titleField="title" detailField="site" height="240"/>
```

## Sample data needed

None new. Uses the existing NXKit Risks (`category`, `site`, `name`, `inherentScore`, `residualScore`) and NXKit Requests (`category`, `priority`, `site`, `amount`, `title`, `requestNumber`, `status`) tables.

## Test results

Harness: `/tmp/claude-0/-home-claude/c55a1664-8650-5817-b66d-a1617ff0394e/scratchpad/batch09/waterfall/` (`make.cjs` builds `check.html` and `narrow.html` from the real `src` files with a stub Skuid runtime, a keyed h() patcher that throws on unkeyed or duplicate keys and on null or undefined `styles`, `attrs` or `classes`, and deterministic Safalo data in `data.cjs`: 42 risks, 306 requests, a 9-row cost bridge).

- `node --check` on all three files: pass.
- Schema check: all 101 properties the code reads exist in the schema with a default; number defaults are strings.
- Real maquette (`mq.cjs`, jsdom): 28 consecutive updates with no throw: groups 6 to 12 to top 3 + Other, rows added, removed and reversed, selection on and off, tooltips on steps and totals, start bar, axis and gridlines, horizontal, compact, build-down, difference mode, rows mode with labels of different word counts, sort direction flipped, 3 steps, 14 steps at 300px, values, legend and connectors off, empty model, setup message, no model and back.
- Playwright behaviour (`behave.cjs`, 22 checks pass): 10 bars with one tab stop; totals are `role="img"`, steps are buttons with `aria-pressed`; accessible names such as "Cyber and IT, −40, Reduction, from 574 to 534"; tooltip on hover and focus; click filters the table model (condition `nxkit_waterfall_category` active, 6 rows) and lists the rows; Clear and Escape remove the condition (42 rows again); arrow keys, Home and End move focus, Enter selects; Other is selectable and lists its rows; Download CSV gives `waterfall.csv` with a BOM and Step, Type, Value, From, To, Percent, Rows; formula text is neutralised (`'=SUM(A1)`) while numbers stay numbers; rows mode totals and subtotals, difference start/end (574 to 360) and number formats (12.4k, −$1,234.5, +3, $2.5m) unit-checked; no page errors.
- Screenshots, light and dark, at 1240px (two columns, about 600px each) and 380px viewport: `/tmp/claude-0/-home-claude/c55a1664-8650-5817-b66d-a1617ff0394e/scratchpad/batch09/waterfall/shots/` (`wide-P-<variant>-<theme>.png`, `narrow-P-<variant>-<theme>.png`, `interact-risk-<theme>.png` with a selection, focus ring and tooltip, `interact-small-<theme>.png`). Variants: risk (difference + table), spend (roll up, axis, gridlines), small (horizontal compact, fixed order, subtotal), rows (row types, axis), down (build-down), sites14 (14 bars), top3 (3 steps), hsites (horizontal, 14 bars, percent), empty and setup states. Checked by eye: no overlapping labels at 3 or 14 steps, at 600px or 348px chart width.

## Known limits

- Build-down is defined as: the end total first, then each step taken away from it in turn, back down to the start (or zero). A subtotal in build-down shows what remains at that point.
- The value scale always includes zero (a consistent, honest scale), so a bridge between two large totals with small steps has short steps. There is no broken axis.
- In difference mode the start and end are the sums of the groups' A and B values, so the bridge always balances; with Average the bars are averages per group and the start is their sum.
- Steps that combine several values (Other) or have a blank value can list their rows but can't filter another model (a message says so). Total, subtotal, start and end bars show a tooltip but aren't selectable.
- Rows mode filters on the step label field, so two steps with the same label filter to both.
- Fixed order and subtotals take up to 12 values; row type mapping takes up to 4 values.
- Increase and total share a colour if a builder picks the same role for both; the defaults (success, error, primary) are distinct.
