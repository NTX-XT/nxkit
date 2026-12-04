# Build a risk dashboard

This recipe is for a builder who has a risk table. At the end, you have one page with these items:

- A risk matrix that you can select.
- A table that shows the risks in the selected cell.
- A plot that shows how the controls moved each risk.
- A treemap that shows where the exposure is.
- Two heat tables.

The recipe uses three NX Kit components from 0.8.0, **Risk heat map**, **Treemap** and **Heat table**, and the standard **Table** component.

The examples use the fictional company Safalo (email domain `safalo.example`). The recipe also works for other scored records, such as CAPA, safety observations, audit findings and supplier risks.

To see the result first, install the showcase app (see [INSTALL.md](INSTALL.md)) and load the sample data. Then open **Risk heat map**, **Treemap** and **Heat table** under Data display. These pages use the sample tables *NXKit Risks* and *NXKit Risk Appetite*, so you can copy their settings.

## What you need

- NX Kit 0.8.0 or later (see [INSTALL.md](INSTALL.md)). To make sure, search for *Risk heat map* in the Components pane of the composer.
- A Nintex Tables table with one row for each risk. See the fields below.
- Optional: a second table with one row for each risk category and the highest residual score that you accept for it. This is the risk appetite.
- A page in an app. Apps loads Tables data only on pages in an app.

## The fields of your risk table

| Field | Type | Purpose |
| --- | --- | --- |
| Title (or Name) | Text | Shows in lists, tooltips and tiles. It is necessary for readable output. |
| Risk number | Text | Optional. The label of the plot marker, for example `SAF-014`. The marker uses the digits at the end. |
| Category | Text or Choice | For group chips, treemap groups and the appetite. |
| Site | Text or Choice | For the second treemap level and the heat table rows. |
| Inherent likelihood | Number, 1 to 5 | The position of the risk before the controls. |
| Inherent impact | Number, 1 to 5 | The same as above. |
| Residual likelihood | Number, 1 to 5 | The position of the risk after the controls. |
| Residual impact | Number, 1 to 5 | The same as above. |
| Residual score | Number | Residual likelihood x residual impact. The treemap and heat table need a number for size and colour. Fill it with a formula, a workflow or the form that saves the risk. |
| Status | Text or Choice | Optional. For example Open, Mitigating or Closed. The KRI heat table uses it for the status colours. |
| Owner | Text | Optional. It is useful in the table. |

Likelihood and impact must be whole numbers from 1 to the matrix size. The matrix size is 5, unless you change **Matrix size**. The matrix does not show a row with an empty value or a value out of range. A "not scored" note under the matrix counts these rows.

You need the inherent pair only to show movement. A register with one pair also works. In this case, set the first pair and leave the second pair empty.

**Risk appetite table (optional).** Use one row for each category:

| Field | Type | Purpose |
| --- | --- | --- |
| Category | Text or Choice | Must be the same as the category values of the risk table, with the same spelling and case. |
| Maximum residual score | Number | The highest score in the appetite for that category, for example 8. |

## Step 1. Make the tables visible to Apps

1. If you created the table or added columns to it, select **Tables > Actions > Sync with Apps**. Until you do this, Apps does not know the table or its new columns. Page models then show "Load not permitted".
2. Create or open a page in your app. A page that is not in an app cannot load Tables data.

## Step 2. Add the models

A page reads a table through a model. In the Models pane of the composer, add these models. Use the Tables connection (`Nintex_Data`) and select the fields from the table above.

1. Add **Risks**: the risk table, with all the fields in the first table. The heat map, the treemap and the first heat table read this model.
2. Add **Risk list**: the same table again, for the Table component. A heat map filters a second model, not the model that it counts. Thus, the table needs its own model.
3. Add **Risk appetite**: the appetite table. If you have no appetite table, do not add this model.
4. Optional: add **KRI readings**, for step 8 only.
5. Set all models to load on page load, so that the components have data when the page opens.

## Step 3. Add the Risk heat map

1. Drag **Risk heat map** onto the page. In the properties panel, set these properties:

   | Section | Property | Value |
   | --- | --- | --- |
   | Data | Model to count | Risks |
   | Data | Likelihood field | Inherent likelihood |
   | Data | Impact field | Inherent impact |
   | Data | Second view: likelihood and impact | Residual likelihood and impact |
   | Data | Title field | Title |
   | Data | Group field | Category |
   | Display | Style | Score |
   | Display | Show an Export menu | On, for PNG and CSV export |

2. Examine the **Inherent / Residual** toggle above the matrix. The toggle shows when both pairs are set. The first pair opens first. The toggle names come from **Toggle: first view** and **Toggle: second view** under Text. The default names are Inherent and Residual. To open on Residual, swap the two pairs and swap the two names.
3. Examine the group chips. **Group field** adds a chip for each category, with *All* first. When you select a chip, the matrix shows only that category.
4. Optional: in the Appetite section, set the appetite:
   - Set *Model holding the appetite* to Risk appetite.
   - Set *Field on that model with the appetite score* to Maximum residual score.
   - Set *Field on that model naming the group each row is for* to Category.
   - When you select a category chip, a bold line shows on the cell edges at the appetite of that category. The legend then shows, for example, "Operations appetite 8".
   - When you select *All*, the line does not show, because each category has its own appetite. For a line with *All*, set *With All chosen* to the lowest or highest appetite of the groups.
   - For one appetite for all risks, do not use the model. Type a number in *Risk appetite: highest score inside appetite*.
5. Optional: change the band actions. The legend of the score style shows an action for each band: Stop, Urgent action, Action and Monitor. You can change them under Text. The bands and their colours are under Rating bands. The defaults are Critical from 16, High from 10 and Medium from 5. Lower scores are Low.

## Step 4. Show the selected risks in a table

1. Drag a **Table** component onto the page and set it to the **Risk list** model.
2. Select the columns: for example risk number, title, category, site, owner and status.
3. On the Risk heat map, under Behaviour, set **Filter this model when a cell is selected** to *Risk list*.
4. If the field names of the filtered model are different, fill in the *Filtered model: its ... field name* boxes. There are boxes for likelihood, impact, second-view likelihood and impact, and group. If both models use the same table, leave the boxes empty.
5. Preview the page.
6. Select a cell. The table shows only the risks in that cell. You also see a line such as "Showing 3 risks in the table" and a Clear link. A category chip also filters the table to that category.

If *Filter this model* is empty, a selected cell shows its rows under the matrix: title and score, up to *Most rows to list*. This is sufficient for a page with no Table.

## Step 5. Add the plot with movement

The plot shows each risk as a numbered marker. An arrow from the inherent position to the residual position shows the effect of your controls.

1. Add a second **Risk heat map**.
2. Set Model to count to *Risks*. Set the same fields as in step 3, with **Inherent** in the first pair and **Residual** in the second pair. Movement always goes from the first pair to the second pair.
3. Set Style to **Plot**.
4. Set **Marker label field** to *Risk number*, so that each marker shows its number.
5. Keep **Show movement** on and **Plot movement drawn as** set to *Automatic*.
6. Set **Filter this model when a cell is selected** to *Risk list*. A selected marker then filters the table to that risk. To select a marker with the keyboard, use Enter or Space. A selected flow filters the table to the risks in that flow.

How the plot shows movement:

- A hollow marker is at the inherent position. An arrow connects it to a filled marker at the residual position.
- The arrows are faint. When you hover over, focus or select a marker, the plot shows that risk clearly. The other risks become dim.
- If more than 30 risks moved, *Automatic* changes to **flows**. A flow is one arrow for each pair of cells. It is thicker for more risks and shows the count. To change the limit of 30, use *Automatic movement: switch to flows when more rows than this moved*.
- When both pairs are set, the Inherent / Residual toggle does not show, because the plot shows both pairs.

If the plot has too many markers, see [Problems](#problems).

## Step 6. Add a Treemap

A treemap shows where the exposure is. The size of each rectangle comes from one measure, and the colour comes from another measure.

1. Drag a **Treemap** onto the page and set these properties:

   | Section | Property | Value |
   | --- | --- | --- |
   | Data | Model to show | Risks |
   | Data | Group by (level 1) | Category |
   | Data | Then group by (level 2) | Site |
   | Data | Tile label field | Title |
   | Size and colour | Size field | Residual score |
   | Size and colour | Colour field | Residual score |
   | Size and colour | Colour by | Rating bands |

2. Under Rating bands, set the bands to agree with the heat map:
   - **Band 1**: Low, colour Success. Band 1 needs no start value.
   - **Band 2**: Medium, from 5, colour Warning.
   - **Band 3**: High, from 10, colour Orange.
   - **Band 4**: Critical, from 16, colour Error.
3. Optional: set *Colour of a group or combined tile* to **Worst**. The colour of a category is the size-weighted average of its risks. With **Worst**, one critical risk makes all of its category red.
4. Optional: set **Filter this model when a tile is selected** to *Risk list*. A selected tile then filters the table. If you do not set it, a selected tile shows that risk under the treemap.
5. Optional: to show one tile for each category and site, set **Tiles are** to *Groups*. Then set **Combine sizes by** to *Sum*. You can also set **Colour of a group** to *Worst*.

To zoom in, select a group header. To zoom out, select the breadcrumb or push Escape. The treemap does not show rows with an empty, zero or negative size.

## Step 7. Add a Heat table: site by category

1. Drag a **Heat table** onto the page and set these properties:

   | Section | Property | Value |
   | --- | --- | --- |
   | Data | Model to summarise | Risks |
   | Data | Layout | Matrix (rows by columns) |
   | Data | Matrix: row field | Site |
   | Data | Matrix: column field | Category |
   | Data | Cell value | Average of the value field |
   | Data | Value field | Residual score |
   | Display | Decimal places | 1 |

2. Under Colour scale, set **Colour scale** to **Bands**.
3. Fill in the band rows to agree with the other components. Band 1 starts at 1 (Low) and band 2 at 5 (Medium). Band 3 starts at 10 (High) and band 4 at 16 (Critical). Give each band its colour and name. The band limits are absolute, so the colours have the same meaning as in the matrix.
4. Enable **Show totals** for a row and column average.
5. Set **Filter this model when a cell is selected** to *Risk list*.
6. If the names are different, set *Filtered model: its field for the rows* to the Site field name. Set the *columns* property beside it to the Category field name. A selected cell then filters the table to that site and category.

## Step 8. Add a KRI heat table

Key risk indicators (KRIs) are rows in different units, such as days overdue, percent and count. With one colour scale for the full grid, all rows but one look the same. Two settings solve this problem. This step uses the optional *KRI readings* model, with one row for each indicator each month: indicator, month, value and status.

**Colour by a status field.** Use this procedure if each reading has the status Green, Amber or Red:

1. Add a **Heat table** and set these properties:
   - Model to summarise: *KRI readings*.
   - Layout: Matrix, with the row field *Indicator* and the column field *Month*.
   - Column dates grouped by **Month**.
   - Cell value: *Average of the value field*, with the value field *Value*.
2. Under Colour scale, set **Colour by this status field** to *Status*.
3. In the **Status colours** rows, put the statuses from best to worst: Green (Success), Amber (Warning), Red (Error). The cell shows its number, with the colour of its status.
4. Optional: if a cell holds more than one reading, it uses the worst status. To use the newest reading, set **When a cell holds several statuses** to *The latest status*.

**Or use a scale for each row.** If you have no status field, set **Matrix: colour each cell against** to *Its own row*. Each indicator then uses the full colour range for its own values, and the legend shows "Scaled per row". Bands ignore this setting, because their limits are absolute. If a low value is bad for an indicator, such as coverage, set **Reverse the scale**.

## Property summary

The attribute names are the names in the XML and in the full [component reference](COMPONENTS.md). All properties have a plain default.

### Risk heat map (`nxkit__heatmap`)

| Property | Attribute | Notes |
| --- | --- | --- |
| Model to count | `model` | Required. One row for each risk. |
| Likelihood, impact | `likelihoodField`, `impactField` | Whole numbers, from 1 to the matrix size. |
| Second view | `likelihood2Field`, `impact2Field` | Set both. They add the toggle, or the movement in the plot. |
| Title field | `titleField` | For lists and tooltips. |
| Marker label | `labelField` | Plot style. Use a short value, such as a risk number. |
| Group chips | `groupField` | Category or site. |
| Style | `style` | `count`, `score` or `plot`. |
| Movement | `showMovement`, `movementMode`, `movementAutoFlows` | `auto`, `rows` or `flows`. `auto` changes to flows when more than 30 rows moved. |
| Appetite | `appetiteScore`, `appetiteModel`, `appetiteField`, `appetiteGroupField`, `appetiteAllMode` | `appetiteAllMode`: `hide`, `min` or `max`. |
| Bands | `criticalFrom`, `highFrom`, `mediumFrom` | The defaults are 16, 10 and 5. |
| Filter another model | `targetModel` | Also the `target...Field` names, if they are different. |
| Layout | `size`, `cellSize`, `axisSwap`, `originCorner`, `compact` | Matrix size from 2 to 10. |
| Export | `showExport` | PNG and CSV. |

### Treemap (`nxkit__treemap`)

| Property | Attribute | Notes |
| --- | --- | --- |
| Model to show | `model` | Required. |
| Groups | `groupField`, `subgroupField` | Up to two levels. |
| Tile label | `labelField` | One tile for each row. |
| Tiles are | `leafMode` | `rows` or `groups`. |
| Size | `sizeField`, `sizeAggregate` | The treemap does not show empty, zero or negative sizes. |
| Colour | `colourField`, `colourMode`, `colourAggregate` | `bands`, sequential, diverging or category. Aggregate: `weighted` or `worst`. |
| Rating bands | `band{n}Label`, `band{n}From`, `band{n}Colour` | Rows 1 to 6, lowest first. |
| Filter another model | `targetModel`, `filterLeaf` | Also `targetGroupField`, `targetSubgroupField` and `targetLabelField`. |
| Display | `height`, `compact`, `showLegend`, `showExport` | Height in px. The default is 420. |

### Heat table (`nxkit__heattable`)

| Property | Attribute | Notes |
| --- | --- | --- |
| Model to summarise | `model` | Required. |
| Layout | `layout` | `matrix`, `cohort` or `calendar`. |
| Rows and columns | `rowField`, `columnField`, `rowBucket`, `columnBucket` | Buckets group dates by day, week, month, quarter or year. |
| Cell value | `aggregate`, `valueField` | Count, sum, average, minimum or maximum. |
| Colour scale | `scale`, `reverseScale`, `scaleMin`, `scaleMax` | `sequential`, `diverging` or `bands`. |
| Bands | `band{n}From`, `band{n}Colour`, `band{n}Label` | Rows 1 to 6. |
| Scale for each row or column | `scaleScope` | `all`, `row` or `column`. |
| Colour by status | `colourField`, `colour{n}Value`, `colour{n}Colour`, `colourPick` | Statuses from best to worst. `colourPick`: `worst` or `latest`. |
| Display | `cellDisplay`, `decimals`, `showTotals`, `compact`, `maxHeight` | |
| Filter another model | `targetModel`, `targetRowField`, `targetColumnField` | Empty field names mean the same name. |

### Table (standard component)

| Property | Notes |
| --- | --- |
| Model | The **Risk list** model. The heat map, treemap and heat table filter this model. |
| Columns | The columns that people need to do their work: risk number, title, category, site, owner and status. |

## Problems

| Problem | Cause | Action |
| --- | --- | --- |
| The full page is blank after you add a component. | You have an NX Kit build before 0.8.0. In these builds, the Treemap can make its page blank on a real tenant. | Make sure that **Apps > Files > Component packs** shows the 0.8.0 pack or later. To update, delete the pack and immediately import the new `nxkit.zip` (see [INSTALL.md](INSTALL.md)). |
| A component shows a configuration message. | The required properties are not set. | Fill in the properties that the message tells, usually the model and fields. |
| "Load not permitted" | The table is not synchronised with Apps, or the page is not in an app. | Select **Tables > Actions > Sync with Apps** and build the page in an app. Keep the app and its tables in the same solution. |
| The matrix is empty, or shows "not scored". | Likelihood or impact is empty or out of range, or the fields are incorrect. | Examine the values in the table, and the Likelihood and Impact field properties. |
| The appetite line does not show when *All* is selected. | This is correct. With one appetite for each group, there is no single line for *All*. | Select a category chip, or set *With All chosen* to the lowest or highest appetite of the groups. Or type one number in *Risk appetite: highest score inside appetite*. |
| The appetite line does not show for a category. | The appetite table has no row with a category that is the same as the chip. | Make the spelling and case the same, and set *Field on that model naming the group each row is for*. |
| A plot with too many markers shows dots, not numbers. | A marker shows its label only when its radius is 9px or more. In a full cell, markers become dots. The label stays in the tooltip and the accessible name. | Increase **Cell width**, select a category chip to show fewer markers, or use the score style. |
| The plot shows flows, not an arrow for each risk. | More than 30 risks moved, so *Automatic* changed to flows. | Set **Plot movement drawn as** to *Rows*, or increase *Automatic movement: switch to flows when more rows than this moved*. |
| A selected cell does not change the table. | The Table uses a different model from *Filter this model*, or the field names are different. | Set both to the same **Risk list** model and fill in the `Filtered model: its ... field name` boxes. |
| The treemap is empty or does not show some tiles. | The size field is empty, zero or negative for those rows. | Fill in the residual score, or use *Count of rows* for the size in groups mode. |
| All heat table cells have the same colour. | One colour scale is used for rows in very different units. | Set **Matrix: colour each cell against** to *Its own row*, use bands, or colour by a status field. |
