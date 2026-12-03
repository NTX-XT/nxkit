# Build a risk dashboard in 15 minutes

A recipe for a builder who already has a risk table. By the end you have one page with a risk matrix you can click, a table that follows the click, a plot showing how treatment moved each risk, a treemap of where the exposure sits, and two heat tables. It uses four NX Kit components from 0.8.0: **Risk heat map**, **Treemap**, **Heat table** and the standard **Table** component.

The examples use the fictional company Safalo (email domain `safalo.example`). The same recipe works for any scored records: CAPA, safety observations, audit findings, supplier risks.

To see the finished result first, install the showcase app (see [INSTALL.md](INSTALL.md)), load the sample data and open **Risk heat map**, **Treemap** and **Heat table** under Data display. Those pages use the sample tables *NXKit Risks* and *NXKit Risk Appetite*, so you can copy their settings.

## What you need

- NX Kit 0.8.0 or later installed (see [INSTALL.md](INSTALL.md)). Check by searching *Risk heat map* in the composer's Components pane.
- A Nintex Tables table with your risks, one row per risk (below).
- Optionally, a second table with one row per risk category and the highest residual score you will tolerate for it (the risk appetite).
- A page that belongs to an app. Apps only loads Tables data on pages that are part of an app.

## The fields your risk table needs

| Field | Type | What it is for |
| --- | --- | --- |
| Title (or Name) | Text | Shown in lists, tooltips and tiles. Required for anything readable. |
| Risk number | Text | Optional. The plot marker label (for example `SAF-014`; the trailing digits are used). |
| Category | Text or Choice | Group chips, treemap grouping, appetite lookup. |
| Site | Text or Choice | Treemap second level, heat table rows. |
| Inherent likelihood | Number, 1 to 5 | Where the risk sits before controls. |
| Inherent impact | Number, 1 to 5 | As above. |
| Residual likelihood | Number, 1 to 5 | Where it sits after controls. |
| Residual impact | Number, 1 to 5 | As above. |
| Residual score | Number | Residual likelihood x residual impact. The treemap and heat table need a number to size and colour by. Fill it with a formula, a workflow or the form that saves the risk. |
| Status | Text or Choice | Optional. Open, Mitigating, Closed. Used for the status colours in the KRI heat table. |
| Owner | Text | Optional, handy in the table. |

Likelihood and impact must be whole numbers from 1 to the matrix size (5 unless you change **Matrix size**). A row with a blank or out-of-range value is left out of the matrix and counted in a "not scored" note under it.

You only need the inherent pair if you want to show movement. A register with one pair works too: set the first pair and leave the second blank.

**Risk appetite table (optional).** One row per category:

| Field | Type | What it is for |
| --- | --- | --- |
| Category | Text or Choice | Must match the risk table's category values exactly (same spelling and case). |
| Maximum residual score | Number | The highest score inside appetite for that category, for example 8. |

## Step 1. Make the tables visible to Apps

1. If you created the table in Nintex Tables just now, or added columns to an existing one, open **Tables > Actions > Sync with Apps**. Until you do, Apps doesn't know the table or its new columns, and models on a page show "Load not permitted".
2. Create (or open) a page inside your app. A page outside an app can't load Tables data.

## Step 2. Add the models

Models are how a page reads a table. Add these in the composer's Models pane, using the Tables connection (`Nintex_Data`) and choosing the fields from the table above:

1. **Risks**: the risk table, with every field in the first table loaded. The heat map, treemap and first heat table all read this one.
2. **Risk list**: the same table again, for the Table component. A heat map filters a second model, not the one it is counting, so the table needs its own.
3. **Risk appetite**: the appetite table (skip if you have none).
4. **KRI readings**: optional, only for step 8.

Load all models on page load so the components have data when the page opens.

## Step 3. Add the Risk heat map

1. Drag **Risk heat map** onto the page and set it up in the properties panel:

   | Section | Property | Set to |
   | --- | --- | --- |
   | Data | Model to count | Risks |
   | Data | Likelihood field | Inherent likelihood |
   | Data | Impact field | Inherent impact |
   | Data | Second view: likelihood and impact | Residual likelihood and impact |
   | Data | Title field | Title |
   | Data | Group field | Category |
   | Display | Style | Score |
   | Display | Show an Export menu | On, if you want PNG and CSV |

2. With both pairs set, an **Inherent / Residual** toggle appears above the matrix. The first pair opens first, and the toggle's names come from **Toggle: first view** and **Toggle: second view** under Text (Inherent and Residual by default). To open on Residual instead, swap the two pairs and swap those two names.
3. **Group field** adds a chip for each category, with *All* first. Choosing a chip filters the matrix to that category.
4. **Appetite** (optional, in the Appetite section):
   - *Model holding the appetite*: Risk appetite.
   - *Field on that model with the appetite score*: Maximum residual score.
   - *Field on that model naming the group each row is for*: Category.
   - Choose a category chip and a bold line follows the cell edges at that category's appetite, with the legend reading "Operations appetite 8". With *All* chosen the line is hidden, because each category has its own. If you want a line with *All* chosen, set *With All chosen* to the lowest or highest appetite of any group.
   - For one appetite across everything, skip the model and type a number into *Risk appetite: highest score inside appetite*.
5. The score style legend shows an action for each band (Stop, Urgent action, Action, Monitor). Rename them under Text. Bands (Critical from 16, High from 10, Medium from 5, otherwise Low) and their colours are under Rating bands.

## Step 4. Show the selected risks in a table

1. Drag a **Table** component onto the page and point it at the **Risk list** model. Choose the columns you want (risk number, title, category, site, owner, status).
2. Back on the Risk heat map, under Behaviour set **Filter this model when a cell is selected** to *Risk list*.
3. The filtered model has its own field names. Where they differ from the Risks model, fill in the *Filtered model: its ... field name* boxes (likelihood, impact, second-view likelihood and impact, group). Blank means the same name, which is right when both models came from the same table.
4. Preview. Select a cell: the table shows only the risks in that cell, with a "Showing 3 risks in the table" line and a Clear link. Choosing a category chip filters the table to that category as well.

If you leave *Filter this model* blank, selecting a cell lists its rows under the matrix instead (title and score, up to *Most rows to list*). That is enough for a page with no Table.

## Step 5. Add the plot with movement

The plot shows every risk as a numbered marker, and the effect of your controls as an arrow from the inherent position to the residual one.

1. Add a second **Risk heat map**.
2. Set Model to count to *Risks*, and the same fields as step 3, with **Inherent** in the first pair and **Residual** in the second. Movement always runs from the first pair to the second.
3. Set Style to **Plot**. Set **Marker label field** to *Risk number*, so each marker shows its number.
4. Leave **Show movement** on and **Plot movement drawn as** on *Automatic*. A hollow marker sits at the inherent position, joined by an arrow to a filled marker at the residual one. Arrows stay faint until you hover, focus or select a marker, which highlights that risk and dims the rest. With more than 30 risks that moved, Automatic switches to **flows**: one arrow for each pair of cells, thicker with more risks and labelled with the count. Change the 30 with *Automatic movement: switch to flows when more rows than this moved*.
5. Set **Filter this model when a cell is selected** to *Risk list* again, so selecting a marker (Enter or Space from the keyboard) filters the table to that risk. Selecting a flow filters it to the risks in that flow.
6. With both pairs set, the Inherent / Residual toggle is hidden, because the plot already shows both.

If a plot is crowded, see Troubleshooting.

## Step 6. Add a Treemap

A treemap answers "where is the exposure?" Rectangles are sized by one measure and coloured by another.

1. Drag a **Treemap** onto the page and set:

   | Section | Property | Set to |
   | --- | --- | --- |
   | Data | Model to show | Risks |
   | Data | Group by (level 1) | Category |
   | Data | Then group by (level 2) | Site |
   | Data | Tile label field | Title |
   | Size and colour | Size field | Residual score |
   | Size and colour | Colour field | Residual score |
   | Size and colour | Colour by | Rating bands |

2. The bands are under Rating bands. Set **Band 1** to Low (colour Success), **Band 2** to Medium starting at 5 (Warning), **Band 3** to High starting at 10 (Orange) and **Band 4** to Critical starting at 16 (Error), to match the heat map. Band 1 needs no starting value.
3. A category's colour is the size-weighted average of its risks. Set *Colour of a group or combined tile* to **Worst** if a single critical risk should turn its whole category red.
4. Click a group header to zoom in, and the breadcrumb (or Escape) to zoom back out. Click a tile to list that risk under the treemap or, with **Filter this model when a tile is selected** set to *Risk list*, to filter the table.
5. To show one tile per category and site instead of one per risk, set **Tiles are** to *Groups*, **Combine sizes by** to *Sum* and, if you like, **Colour of a group** to *Worst*.

Rows with a blank, zero or negative size are left out of the treemap.

## Step 7. Add a Heat table: site by category

1. Drag a **Heat table** onto the page and set:

   | Section | Property | Set to |
   | --- | --- | --- |
   | Data | Model to summarise | Risks |
   | Data | Layout | Matrix (rows by columns) |
   | Data | Matrix: row field | Site |
   | Data | Matrix: column field | Category |
   | Data | Cell value | Average of the value field |
   | Data | Value field | Residual score |
   | Display | Decimal places | 1 |

2. Under Colour scale, set **Colour scale** to **Bands**, and fill in the rows to match the other components: band 1 starts at 1 (Low), band 2 at 5 (Medium), band 3 at 10 (High), band 4 at 16 (Critical), each with its colour and name. Band thresholds are absolute, so the colours mean the same thing as in the matrix.
3. Turn on **Show totals** for a row and column average, and set **Filter this model when a cell is selected** to *Risk list*, with *Filtered model: its field for the rows* and *columns* set to the table's Site and Category field names if they differ. Selecting a cell then filters the table to that site and category.

## Step 8. Add a KRI-style Heat table

Key risk indicators are rows in different units (days overdue, percent, count), so one colour scale across the grid makes all but one row look the same. Two settings fix that. This step uses the optional *KRI readings* model, with one row per indicator per month: indicator, month, value and status.

**Colour by a status field.** If each reading already carries Green, Amber or Red:

1. Add a **Heat table**. Model to summarise: *KRI readings*. Matrix, row field *Indicator*, column field *Month*, column dates grouped by **Month**. Cell value *Average of the value field*, value field *Value*.
2. Under Colour scale set **Colour by this status field** to *Status*. In the **Status colours** rows list the statuses from best to worst: Green (Success), Amber (Warning), Red (Error). The cell still shows its number, coloured by its status.
3. If a cell holds more than one reading, it takes the worst status. Set **When a cell holds several statuses** to *The latest status* to use the newest reading instead.

**Or scale each row on its own.** If you have no status field, set **Matrix: colour each cell against** to *Its own row*. Each indicator uses the whole colour range for its own values, and the legend reads "Scaled per row". Bands ignore this setting, because their thresholds are absolute. Set **Reverse the scale** if low is bad for an indicator such as coverage.

## Property cheat-sheet

The attribute names are what you see in the XML and in the full [component reference](COMPONENTS.md). Every property has a plain default.

### Risk heat map (`nxkit__heatmap`)

| Property | Attribute | Notes |
| --- | --- | --- |
| Model to count | `model` | Required. One row per risk. |
| Likelihood, impact | `likelihoodField`, `impactField` | Whole numbers, 1 to the matrix size. |
| Second view | `likelihood2Field`, `impact2Field` | Both needed. Adds the toggle, or movement in the plot. |
| Title field | `titleField` | For lists and tooltips. |
| Marker label | `labelField` | Plot style. Short, such as a risk number. |
| Group chips | `groupField` | Category or site. |
| Style | `style` | `count`, `score` or `plot`. |
| Movement | `showMovement`, `movementMode`, `movementAutoFlows` | `auto`, `rows` or `flows`. Auto flips to flows above 30 moved rows. |
| Appetite | `appetiteScore`, `appetiteModel`, `appetiteField`, `appetiteGroupField`, `appetiteAllMode` | `appetiteAllMode`: `hide`, `min` or `max`. |
| Bands | `criticalFrom`, `highFrom`, `mediumFrom` | 16, 10 and 5 unless you change them. |
| Filter another model | `targetModel` | Plus the `target...Field` names if they differ. |
| Layout | `size`, `cellSize`, `axisSwap`, `originCorner`, `compact` | Matrix size 2 to 10. |
| Export | `showExport` | PNG and CSV. |

### Treemap (`nxkit__treemap`)

| Property | Attribute | Notes |
| --- | --- | --- |
| Model to show | `model` | Required. |
| Grouping | `groupField`, `subgroupField` | Up to two levels. |
| Tile label | `labelField` | One tile per row. |
| Tiles are | `leafMode` | `rows` or `groups`. |
| Size | `sizeField`, `sizeAggregate` | Blank, zero and negative sizes are left out. |
| Colour | `colourField`, `colourMode`, `colourAggregate` | `bands`, sequential, diverging or category. Aggregate: `weighted` or `worst`. |
| Rating bands | `band{n}Label`, `band{n}From`, `band{n}Colour` | Rows 1 to 6, lowest first. |
| Filter another model | `targetModel`, `filterLeaf` | Plus `targetGroupField`, `targetSubgroupField`, `targetLabelField`. |
| Display | `height`, `compact`, `showLegend`, `showExport` | Height in px, default 420. |

### Heat table (`nxkit__heattable`)

| Property | Attribute | Notes |
| --- | --- | --- |
| Model to summarise | `model` | Required. |
| Layout | `layout` | `matrix`, `cohort` or `calendar`. |
| Rows and columns | `rowField`, `columnField`, `rowBucket`, `columnBucket` | Buckets group dates by day, week, month, quarter or year. |
| Cell value | `aggregate`, `valueField` | Count, sum, average, minimum or maximum. |
| Colour scale | `scale`, `reverseScale`, `scaleMin`, `scaleMax` | `sequential`, `diverging` or `bands`. |
| Bands | `band{n}From`, `band{n}Colour`, `band{n}Label` | Rows 1 to 6. |
| Scale per row or column | `scaleScope` | `all`, `row` or `column`. |
| Colour by status | `colourField`, `colour{n}Value`, `colour{n}Colour`, `colourPick` | Statuses best to worst. `colourPick`: `worst` or `latest`. |
| Display | `cellDisplay`, `decimals`, `showTotals`, `compact`, `maxHeight` | |
| Filter another model | `targetModel`, `targetRowField`, `targetColumnField` | Blank field names mean the same name. |

### Table (standard component)

| Property | Notes |
| --- | --- |
| Model | The **Risk list** model, which the heat map, treemap and heat table filter. |
| Columns | Whatever people need to act on: risk number, title, category, site, owner, status. |

## Troubleshooting

| What you see | Why | What to do |
| --- | --- | --- |
| The whole page is blank after adding a component | An older NX Kit build. 0.8.0 fixed a bug where the Treemap blanked its page on a real tenant. | Check **Apps > Files > Component packs** shows the 0.8.0 pack. To update, Delete the pack and straight away Import the new `nxkit.zip` (see [INSTALL.md](INSTALL.md)). |
| A component shows a setup message | Required properties aren't set | Fill in what the message names, usually the model and fields. |
| "Load not permitted" | The table isn't synced to Apps, or the page isn't in an app | Run **Tables > Actions > Sync with Apps** and build the page inside an app. Keep the app and its tables in the same solution. |
| The matrix is empty, or says "not scored" | Likelihood or impact is blank, or outside 1 to the matrix size, or the wrong fields were chosen | Check the values in the table, and the Likelihood and Impact field properties. |
| The appetite line doesn't show with *All* chosen | By design. With one appetite per group, there is no single line for *All* | Choose a category chip, or set *With All chosen* to the lowest or highest appetite of any group. Or use one number in *Risk appetite: highest score inside appetite*. |
| The appetite line doesn't show for a category | The appetite table has no row whose category equals the chip | Make the spelling and case match exactly, and set *Field on that model naming the group each row is for*. |
| A crowded plot shows dots instead of numbers | Markers keep their text only when they are 9px in radius or more. In a busy cell they shrink to dots, and the label stays in the tooltip and accessible name | Raise **Cell width**, choose a category chip to thin the plot, or use the score style. |
| The plot shows flows, not arrows for each risk | Automatic mode switched to flows because more than 30 risks moved | Set **Plot movement drawn as** to *Rows*, or raise *Automatic movement: switch to flows when more rows than this moved*. |
| Selecting a cell doesn't change the table | The Table uses a different model from the one set in *Filter this model*, or the field names differ | Point both at the same **Risk list** model and fill in the `Filtered model: its ... field name` boxes. |
| The treemap is empty or misses tiles | The size field is blank, zero or negative for those rows | Fill the residual score, or size by *Count of rows* in groups mode. |
| Every heat table cell looks the same colour | One colour scale across rows in very different units | Set **Matrix: colour each cell against** to *Its own row*, use bands, or colour by a status field. |
