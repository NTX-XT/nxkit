# Scoring table (`nxkit__scorecard`): notes for the lead

## Registration

- Component id: `scorecard` (registered as `nxkit__scorecard`, plus the short alias `scorecard`, as heattable does)
- Composer label: **NX Kit - Scoring table**
- Builder description: A decision matrix that scores a model's options against up to 10 criteria with Harvey balls, weights and a weighted total, with a legend, a recommended highlight, a transposed layout and click to filter.
- Files: `src/scorecard.js`, `src/scorecard.schema.js`, `src/scorecard.styles.js` (uses `nxcommon.js`; nothing added to nxcommon)

## README row

| [Scoring table](docs/COMPONENTS.md#nx-kit-scoring-table) | A decision matrix, the consulting way of comparing options: each row of a model is an option (vendor, solution, partner) scored against up to 10 criteria, each drawn as a Harvey ball (5 levels in quarters, or 3 levels) on a scale you set (1 to 5, 0 to 4, 0 to 100). Criteria can carry a weight, lower-is-better, a group heading, or show a number, tick or cross, or text instead. A weighted total (percent or score) with a bar, sortable headings, the top option or a recommended field highlighted with a tag, a legend that names every fill level, a transposed layout for few options and many criteria, colour by level (red to green), compact mode, and select an option to filter a table on the page. Optional CSV download. | `nxkit__scorecard` |

## CHANGELOG bullet

- New component: **Scoring table** (`nxkit__scorecard`). A decision matrix with Harvey balls for comparing options against criteria, for vendor selection, solution options or partner assessments. Each row of a model is an option (name field, optional subtitle field); up to 10 criteria are entered as numbered rows, each with a field, a column heading, how to show it (Harvey ball, number, tick or cross, or text), an optional weight, a direction (higher or lower is better) and an optional group heading (neighbouring criteria with the same heading share one). Scores sit on a scale set by `scaleMin` and `scaleMax` (default 1 to 5); each becomes a Harvey ball drawn in SVG with 0 to 4 quarters filled, or empty, half and full with `levels` 3, optionally with the number beside it. The weighted total is the weighted average of the scored criteria, each normalised to the scale and reversed where lower is better, shown as a percent (100% = the best score on every criterion) or as a score on the scale, with a thin bar; a missing score counts as the lowest or is left out (`missingAs`). Rows follow the model's order, the total or the name, and viewers can sort by clicking a heading (aria-sort is set). The option with the highest total, or every option a recommended field marks yes, gets a subtle band and a Recommended tag. The legend is always on by default, because a Harvey ball can't be read on its own: it shows each fill with its name (Poor, Fair, Good, Very good, Excellent; Not met, Partly met, Fully met on 3 levels; all text properties) and the score it stands for, plus a note on how the total is worked out. A transposed layout (`layout` columns) puts the criteria down the side and the options across the top. Ball colour: primary, the text colour, or by level (error, orange, warning, success), from the design system so it reads on dark themes. The table is a real table with header cells; every ball, tick and cross is an image with a full accessible name ("Halcyon Desk, Cost: 3 of 5, Good"); each option name is a button, so Enter or Space selects it, arrow keys move between options and Escape clears. Selecting an option shows its detail field underneath and can filter another model (`targetModel`, with up to three field pairs, default the name field; conditions `nxkit_scorecard_<field>`, removed again on Clear). Title and subtitle, compact mode, and an optional formula-safe Download CSV.

## Showcase page spec

**Page title:** Scoring table

**Docs header:** Compare options against weighted criteria with Harvey balls, a weighted score, a legend and a recommended option.

Models used on the page (all on the new table **NXKit Options**, see Sample data below):

```xml
<model id="ScOptions" datasource="Nintex_Data" sobject="<NXKit Options table id>" limit="50" query="true" createrowifnonefound="false" label="Option" labelplural="Options">
  <fields>
    <field id="_id"/><field id="optionNumber"/><field id="name"/><field id="vendor"/><field id="evaluation"/>
    <field id="costScore"/><field id="fitScore"/><field id="integrationScore"/><field id="supportScore"/><field id="securityScore"/><field id="deployScore"/>
    <field id="annualCost"/><field id="deployWeeks"/><field id="isoCertified"/><field id="dataInAustralia"/><field id="recommended"/>
    <field id="ssoSupport"/><field id="mobileApp"/><field id="workflowApi"/><field id="reportingSuite"/><field id="notes"/>
  </fields>
  <conditions/>
</model>
<!-- The table the first example filters: same table, same fields. No conditions needed; the component adds nxkit_scorecard_name itself. -->
<model id="ScDetail" datasource="Nintex_Data" sobject="<NXKit Options table id>" limit="50" query="true" createrowifnonefound="false" label="Option" labelplural="Options">
  <fields><field id="_id"/><field id="name"/><field id="vendor"/><field id="annualCost"/><field id="deployWeeks"/><field id="notes"/></fields>
  <conditions/>
</model>
<!-- Finalists for the transposed example. -->
<model id="ScFinalists" datasource="Nintex_Data" sobject="<NXKit Options table id>" limit="10" query="true" createrowifnonefound="false" label="Option" labelplural="Options">
  <fields>(same fields as ScOptions)</fields>
  <conditions>
    <condition type="multiple" value="" field="optionNumber" operator="in" enclosevalueinquotes="true"><values><value>OPT-01</value><value>OPT-03</value><value>OPT-05</value></values></condition>
  </conditions>
</model>
```

### Example 1. Vendor selection
Label title: **Vendor selection**. Description: Eight service desk platforms scored 1 to 5 on six weighted criteria, with annual cost and ISO 27001 for reference; select a vendor to filter the table below.

```xml
<nxkit__scorecard uniqueId="sc-1" model="ScOptions" labelField="name" subtitleField="vendor" recommendedField="recommended" detailField="notes"
  crit1Field="costScore" crit1Label="Cost" crit1Weight="25" crit1Group="Commercial"
  crit2Field="deployScore" crit2Label="Time to deploy" crit2Weight="10" crit2Group="Commercial"
  crit3Field="fitScore" crit3Label="Functional fit" crit3Weight="25" crit3Group="Capability"
  crit4Field="integrationScore" crit4Label="Integration" crit4Weight="15" crit4Group="Capability"
  crit5Field="securityScore" crit5Label="Security" crit5Weight="15" crit5Group="Capability"
  crit6Field="supportScore" crit6Label="Support" crit6Weight="10" crit6Group="Service"
  crit7Field="annualCost" crit7Label="Annual cost" crit7Show="number" crit7Direction="lower" crit7Prefix="$" crit7Group="Facts"
  crit8Field="isoCertified" crit8Label="ISO 27001" crit8Show="tick" crit8Group="Facts"
  sortBy="total" highlight="field" title="Service desk platform: vendor shortlist" subtitle="Scored 1 to 5 by the evaluation panel, weighted by the steering committee"
  showExport="true" exportName="vendor-scores.csv" targetModel="ScDetail"/>
```
Under it, a stock Table on `ScDetail` with columns name, vendor, annualCost, deployWeeks, notes.

### Example 2. Transposed finalists, coloured by level
Label title: **Few options, many criteria**. Description: The transposed layout puts criteria down the side; balls are coloured red to green by level and the top score is highlighted.

```xml
<nxkit__scorecard uniqueId="sc-2" model="ScFinalists" layout="columns" labelField="name" subtitleField="vendor"
  crit1Field="costScore" crit1Label="Cost" crit1Weight="25" crit1Group="Commercial"
  crit2Field="deployScore" crit2Label="Time to deploy" crit2Weight="10" crit2Group="Commercial"
  crit3Field="fitScore" crit3Label="Functional fit" crit3Weight="25" crit3Group="Capability"
  crit4Field="integrationScore" crit4Label="Integration" crit4Weight="15" crit4Group="Capability"
  crit5Field="securityScore" crit5Label="Security" crit5Weight="15" crit5Group="Capability"
  crit6Field="supportScore" crit6Label="Support" crit6Weight="10" crit6Group="Service"
  crit7Field="annualCost" crit7Label="Annual cost" crit7Show="number" crit7Direction="lower" crit7Prefix="$" crit7Group="Facts"
  crit8Field="deployWeeks" crit8Label="Weeks to deploy" crit8Show="number" crit8Direction="lower" crit8Group="Facts"
  ballColour="level" highlight="top" title="Finalists"/>
```

### Example 3. Three levels: requirements met
Label title: **Requirements met**. Description: A 3-level variant (not met, partly met, fully met on a 0 to 2 scale) with a yes or no column, compact, total as a score.

```xml
<nxkit__scorecard uniqueId="sc-3" model="ScOptions" labelField="name" compact="true" levels="3" scaleMin="0" scaleMax="2"
  crit1Field="ssoSupport" crit1Label="Single sign-on" crit2Field="mobileApp" crit2Label="Mobile app"
  crit3Field="workflowApi" crit3Label="Workflow API" crit4Field="reportingSuite" crit4Label="Reporting"
  crit5Field="dataInAustralia" crit5Label="Data in Australia" crit5Show="tick" crit5Weight="1"
  sortBy="total" totalFormat="score" highlight="top" showWeights="false" title="Must-have requirements"/>
```

## Sample data needed

New table **NXKit Options** (8 rows). Fields:

| Field | Type | Notes |
| --- | --- | --- |
| optionNumber | Text | OPT-01 to OPT-08 (display column) |
| name | Text | option name |
| vendor | Text | vendor company |
| evaluation | Text | "Service desk platform" on every row |
| costScore, fitScore, integrationScore, supportScore, securityScore, deployScore | Number (0 decimals) | 1 to 5, 5 best (cost 5 = cheapest, deploy 5 = fastest) |
| annualCost | Number (0 decimals) | dollars per year |
| deployWeeks | Number (0 decimals) | weeks |
| isoCertified, dataInAustralia, recommended | Boolean | |
| ssoSupport, mobileApp, workflowApi, reportingSuite | Number (0 decimals) | 0 not met, 1 partly met, 2 fully met |
| notes | Text (long) | |

Rows (all vendors fictional):

| optionNumber | name | vendor | cost | fit | integration | support | security | deploy | annualCost | deployWeeks | isoCertified | dataInAustralia | recommended | sso | mobile | api | reporting | notes |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| OPT-01 | Halcyon Desk | Halcyon Software | 3 | 5 | 4 | 4 | 5 | 3 | 186000 | 14 | true | true | true | 2 | 2 | 2 | 1 | Strongest fit for HR and Facilities requests; data held in Sydney. |
| OPT-02 | Tidewater ITSM | Tidewater Systems | 2 | 5 | 5 | 4 | 4 | 2 | 242000 | 20 | true | true | false | 2 | 2 | 2 | 2 | Full ITIL suite; long rollout and the highest licence cost. |
| OPT-03 | Brightline Service Hub | Brightline Pty Ltd | 4 | 4 | 4 | 5 | 3 | 4 | 128000 | 8 | false | true | false | 2 | 1 | 1 | 2 | Local support team in Brisbane; ISO 27001 audit due next year. |
| OPT-04 | Kestrel Assist | Kestrel Labs | 5 | 3 | 3 | 2 | 3 | 5 | 74000 | 4 | false | false | false | 1 | 2 | 0 | 1 | Cheap and quick to start; no public API yet. |
| OPT-05 | Meridian ServiceOne | Meridian Group | 3 | 4 | 4 | 4 | 5 | 3 | 165000 | 12 | true | true | false | 2 | 1 | 2 | 2 | Good security posture; mobile app is basic. |
| OPT-06 | Northgate Help Centre | Northgate Digital | 4 | 3 | 2 | 4 | 4 | 4 | 98000 | 6 | true | false | false | 2 | 2 | 1 | 1 | Data hosted in Singapore; limited integrations. |
| OPT-07 | Saltbush Support Suite | Saltbush Tech | 2 | 4 | 4 | 5 | 4 | 2 | 205000 | 16 | true | true | false | 2 | 1 | 2 | 2 | Excellent support; needs a partner for the rollout. |
| OPT-08 | Quokka Desk Lite | Quokka Cloud | 5 | 2 | 2 | 3 | 2 | 5 | 52000 | 3 | false | true | false | 1 | 1 | 0 | 0 | Entry level; suits a single site, not twelve. |

With the example 1 weights the totals are 76%, 74%, 70%, 68%, 65%, 61%, 60%, 54% (Halcyon first, matching its recommended flag). The same rows are in `scratchpad/batch09/scorecard/data.cjs` as JSON-ready objects. Load sample data and Reset on Home need the new table added.

## Test results

All in `/tmp/claude-0/-home-claude/c55a1664-8650-5817-b66d-a1617ff0394e/scratchpad/batch09/scorecard/`:

- `node --check` on all three files: pass. Schema check: every property the code reads exists with a default; all number defaults are strings; all 10 criterion slots and 3 filter slots present.
- `make-check.cjs` builds `check.html` (real source, stub Skuid runtime, keyed patcher with SVG namespace that throws on a null `styles`, `attrs` or `classes`); `shot.cjs` screenshots 10 panels (light and dark, rows and transposed, 5 and 3 levels, primary, neutral and level colours, compact, 380px wide, empty, setup and missing-score states, 0 to 100 scale) and drives it: click a row filters the table to 1 row; Arrow Down twice moves focus; Enter selects (aria-pressed, filter); Escape clears and the table is back to 8 rows; sort by Cost descending, then back to total order on the third click; aria-sort set; ball accessible names read "Halcyon Desk, Cost: 3 of 5, Good". No page errors.
- `mq.cjs`: the real maquette 3.6.0 in jsdom, 51 updates over rows, transposed and non-selectable layouts (rows reordered, removed, added with long names, selection and focus on and off, sort changes, criteria removed and regrouped, empty data, total off, 3 levels, numbers, compact): all pass, 0 null property objects.
- `csv.cjs`: Download CSV gives the rows in display order; `=`, `+`, `-`, `@` text is prefixed with `'`.
- Screenshots: `sc-A.png`, `sc-A-selected.png`, `sc-B.png` to `sc-J.png`, `sc-C-selected.png`.

## Known limits

- The filter matches on equality only (up to three field pairs); a reference field filters by whatever value the row holds.
- Hover styling of rows isn't drawn (classes only); the row has a pointer cursor and the name button a focus ring.
- With many criteria the table scrolls sideways; the option column stays in place (sticky), the group heading row does not.
- Weight shares under the headings are rounded, so three equal weights read 33% each.
- The Compact property shrinks text, balls and padding itself; the design system's compact style variant (same as heat table) is optional.
