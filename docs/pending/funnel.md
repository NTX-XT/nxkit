# Pending: NX Kit - Funnel (`nxkit__funnel`)

## Registration
- Component id: `nxkit__funnel` (also registered as `funnel`, as the other components are)
- Composer label: **NX Kit - Funnel**
- Builder description: A conversion funnel from a status field: stages in a fixed order, counted at each stage or as reached, with conversion and drop-off between stages, lost statuses on the side, and click to list rows or filter a table.
- Files: `src/funnel.js`, `src/funnel.schema.js`, `src/funnel.styles.js`
- nxcommon: unchanged.

## README row
| [Funnel](docs/COMPONENTS.md#nx-kit-funnel) | A funnel from any model's status (or stage) field: up to 10 stages in a fixed order, each a count, sum or average, either the records at that stage now or the records that reached it (the conversion funnel). Conversion and drop-off between stages, the biggest drop-off highlighted, and lost statuses such as Rejected shown on the side (each can count as having reached a stage first). A tapered funnel, centred bars or a strip of stage boxes, in one colour shaded by stage or a colour per stage. Click a stage to list its rows or filter a table; arrow keys move between stages. Light and dark themes, compact mode and optional CSV download. | `nxkit__funnel` |

## CHANGELOG bullet
- New component: **Funnel** (`nxkit__funnel`). A funnel computed in the browser from any page model: the stages are values of a status (or stage) field in a fixed order, entered as numbered slots (value, optional label and colour, up to 10). Each stage is a count of rows, or the sum or average of a value field, over either the records at that stage now or the records that reached it (at that stage or any later one), which is the conversion funnel. Lost statuses (up to four, for example Rejected) sit beside the funnel as a note, and each can count as having got as far as a stage, so a rejected request still counts at New and In Review. Three shapes: a tapered funnel (SVG), horizontal bars centred, or a strip of stage boxes that wraps in balanced rows. Each stage shows its value and its percent of the first stage; between stages the conversion and drop-off, with the biggest drop-off highlighted. Colours are one palette colour shaded from the first stage, or a colour per stage, and read on dark themes. Tooltips and accessible names carry the full figures. Click a stage (or a lost status) to list its rows and/or filter another model (`nxkit_funnel_<field>`, or `nxkit_funnel_<field>_in` with every status a reached stage covers), taken off again on Clear or Escape. Heading, subheading, a line saying what the numbers count, compact mode, optional Download CSV (formula-safe).

## Showcase page spec
- Page title: **Funnel**
- Docs header line: Where records are in a process, and where they drop out.

### Model (all examples)
`NXKitRequests` on the **NXKit Requests** table, fields `requestNumber, title, status, amount, site, assignee`, no conditions, row limit 500. The filtered table uses `NXKitRequestsFunnel` (same table and fields, no conditions) with a Table component (requestNumber, title, status, amount).

### Example 1. Request pipeline (reached)
Label: **Conversion funnel**. Description: Requests that reached each stage; Rejected left after In Review. Click a stage to show its requests in the table.
```xml
<nxkit__funnel uniqueId="nx-funnel-pipeline" model="NXKitRequests" stageField="status" mode="reached" stage1Value="New" stage2Value="In Review" stage3Value="Approved" stage4Value="Closed" lost1Value="Rejected" lost1Reached="2" title="Request pipeline" textSingular="request" textPlural="requests" showExport="true" exportName="request-pipeline" targetModel="NXKitRequestsFunnel" titleField="title" detailField="requestNumber"/>
```
Then a Table on `NXKitRequestsFunnel` underneath.

### Example 2. At each stage now, as a strip
Label: **At each stage**. Description: Requests sitting at each stage today, as a strip of stages.
```xml
<nxkit__funnel uniqueId="nx-funnel-strip" model="NXKitRequests" stageField="status" mode="at" shape="strip" stage1Value="New" stage2Value="In Review" stage3Value="Approved" stage4Value="Closed" lost1Value="Rejected" title="Requests at each stage" textSingular="request" textPlural="requests" titleField="title" detailField="requestNumber"/>
```

### Example 3. Compact bars, spend
Label: **Compact bars**. Description: Spend that reached each stage, as centred bars with a colour per stage.
```xml
<nxkit__funnel uniqueId="nx-funnel-bars" model="NXKitRequests" stageField="status" mode="reached" shape="bars" compact="true" aggregate="sum" valueField="amount" valuePrefix="$" colourMode="stages" stage1Value="New" stage1Colour="neutral" stage2Value="In Review" stage2Colour="warning" stage3Value="Approved" stage3Colour="primary" stage4Value="Closed" stage4Colour="success" lost1Value="Rejected" lost1Reached="2" title="Spend through the pipeline" titleField="title"/>
```

## Sample data needed
None new: NXKit Requests as it is (status New, In Review, Approved, Rejected, Closed; amount).

## Test results
Same harness as the Mekko chart: `/tmp/claude-0/-home-claude/c55a1664-8650-5817-b66d-a1617ff0394e/scratchpad/batch09/mekkofunnel/`.
- `checks.cjs` (Playwright): reached counts with Rejected counted to In Review (306, 253, 163, 91 on the sample); at-mode sums; one biggest drop-off highlighted; tooltip and aria-label; clicking a reached stage filters with an `in` condition over the statuses it covers, the last stage with `=` (the other condition switched off); lost status selects and filters; arrow keys and Escape (conditions removed); a double click during a slow requery doesn't unselect; CSV (stages and lost rows); strip box selects and lists rows with "and n more". All passed.
- `mq-check.cjs`: real maquette, 194 renders through every shape and mode at 380 to 1100px with data added, removed, reordered and with unmatched and invalid values, conversion, lost and colour options toggled, an extra stage appearing, long labels, selection and tooltips on and off, setup state and back. No throw, no null props.
- `schema-check.cjs`: every property read is in the schema with a default; none unused; no demo words in defaults.
- Screenshots (light and dark): `shot-E*.png` (funnel + table), `shot-F*.png` (bars, at mode, sums), `shot-G*.png` (380px compact bars, per-stage colours, two-line label), `shot-H*.png` (strip), `shot-I*.png` (380px strip and funnel), `shot-K*.png` (states), `sel-E*.png`, `sel-H*.png` (selection, tooltip, focus ring).

## Known limits
- Status values match without regard to case or spaces at either end; rows in other statuses are counted in a note, not shown.
- In "at this stage" mode a stage can be bigger than the one before; it then shows the ratio ("131% of the stage before") instead of a drop-off.
- With Average, conversion is the ratio of averages, which is rarely meaningful: turn Show the conversion off for averages.
- Filtering a reached stage uses an `in` condition (type multiple) with the status values; it reads the model's loaded rows, so the model's own conditions and row limit decide what counts.
