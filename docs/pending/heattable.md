# Pending docs: Heat table (`nxkit__heattable`)

The orchestrator folds these into README.md, CHANGELOG.md and docs/COMPONENTS.md (regenerate it with `docs/generate-reference.cjs`; the props reference below is what it produces for this schema). Also still to regenerate on merge: `src/skuid_runtime.json`, `src/.skuidDist/nxkit.js`, `src/.skuidDist/taskpanel.js` and `dist/nxkit.zip` (this branch only adds the Heat table entry to `src/.skuidDist/nxkitBuilders.js` and `src/skuid_builders.json`).

## README component blurb (table row)

| [Heat table](docs/COMPONENTS.md#nx-kit-heat-table) | A general heat map for a model's rows: a matrix (any two fields, count, sum, average, minimum or maximum, dates grouped by day to year), a retention style cohort triangle, or a GitHub style calendar. Sequential, diverging or banded colour scales, totals, tooltips, keyboard navigation, and select a cell to list its rows or filter a table on the page. Optional CSV download. | `nxkit__heattable` |

## CHANGELOG line

- New component: **Heat table** (`nxkit__heattable`). Colours a grid of a model's rows by value, in three layouts: *Matrix* (any row field by any column field, with count, sum, average, minimum or maximum, and dates grouped by day, week, month, quarter or year, for example site by category or product line by month), *Cohort* (a retention style triangle: rows are the period a record was opened, columns the periods until it was closed, cells the percent of the cohort reached, cumulative if wanted), and *Calendar* (weeks across, weekdays down, one cell per day, with month labels, for the last N months or a date range). The colour scale is sequential, diverging (low, middle and high colours around a midpoint) or bands (thresholds with a colour each, like risk ratings), with a reverse option for lower-is-worse; colours come from the design system's palette and the text on each cell is picked for contrast, so it reads on dark themes. Rows and columns can be sorted alphabetically, by total or in a fixed order, limited with the rest grouped as Other, and given totals. Cells can show the value, percent of row, column or total, or nothing. Hover or focus shows a tooltip; arrow keys move between cells; each cell has a full accessible name. Select a cell to list its rows underneath and/or filter another model on the page (a date group filters as a range). A legend with the minimum and maximum, sticky headings with horizontal and vertical scrolling, compact mode, and an optional Download CSV of the aggregated grid.

## Props reference

See the generated reference below. Notes on behaviour that the table cannot say:

- **Layouts.** Matrix uses the row, column, cell value and value fields. Cohort uses the cohort date and event date fields; cells are the percent of the cohort (all rows with a cohort date, or its period 0 value) that had its event by that period, in a triangle with no future periods; *Cohort size* is shown by Show totals. Calendar uses the date field.
- **Colour scale.** Sequential and diverging fade a palette role into the page background in 21 steps. Bands use the numbered band rows (start value, colour, name); values below band 1 use band 1. For counts and sums the sequential scale starts at 0; a cohort is always 0 to 100%.
- **Ordering and limits.** Fixed order rows come first in the order given, matched on the shown or the underlying value. Over the limit, the smallest rows or columns join *Other* (dates keep the latest instead). Date groups are chronological, with empty periods filled in.
- **Select a cell.** The rows are listed underneath (turn off with *List the selected cell's rows*) and/or the model to filter gets conditions named `nxkit_heattable_<field>` (a date group uses `_from` and `_to` range conditions). A total cell filters by its row or column alone. A cell in *Other* or *(blank)* cannot be written as a condition, so the table is left alone. If the filtered model is the one the grid reads, the cells keep their counts. Publishes `nxkit.filter.changed`, and the *click event* if set.
- **Keyboard.** Tab to the grid, arrow keys move between cells with data, Home and End go to the ends of a row, Enter or Space selects or clears.

## Props reference (for docs/COMPONENTS.md)

## NX Kit - Heat table

XML tag: `<nxkit__heattable/>`

**Required to start:** Model to summarise (one row per record)

### Data

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Model to summarise (one row per record) | `model` | model |  | Required |
| Layout | `layout` | choice: Matrix (rows by columns), Cohort triangle, Calendar | `matrix` |  |
| Matrix: row field | `rowField` | field |  |  |
| Matrix: group the row field's dates by | `rowBucket` | choice: None (use the value as it is), Day, Week, Month, Quarter, Year | `none` |  |
| Matrix: column field | `columnField` | field |  |  |
| Matrix: group the column field's dates by | `columnBucket` | choice: None (use the value as it is), Day, Week, Month, Quarter, Year | `none` |  |
| Cell value | `aggregate` | choice: Count of rows, Sum of the value field, Average of the value field, Minimum of the value field, Maximum of the value field | `count` |  |
| Value field (a number; not needed to count rows) | `valueField` | field |  |  |
| Title field for the list of rows (optional) | `titleField` | field |  |  |
| Detail field for the list of rows (optional, shown beside the title) | `detailField` | field |  |  |
| Treat this date as today (yyyy-mm-dd, optional; handy for demo data) | `asOf` | string |  |  |

### Cohort layout

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Cohort date field (when the row joined its cohort, for example opened) | `cohortDateField` | field |  |  |
| Event date field (when the event happened, for example closed) | `eventDateField` | field |  |  |
| Cohort period | `cohortPeriod` | choice: Month, Week | `month` |  |
| Columns after period 0 (periods since the cohort date) | `cohortPeriods` | number | `12` |  |
| Percent of | `cohortBase` | choice: The whole cohort (every row with a cohort date), The cohort's period 0 value | `size` |  |
| Cumulative (each cell includes the earlier periods) | `cohortCumulative` | boolean | `false` |  |

### Calendar layout

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Date field (one cell per day) | `dateField` | field |  |  |
| Show the last this many months | `calendarMonths` | number | `12` |  |
| Or from this date (yyyy-mm-dd, replaces the last months) | `calendarFrom` | string |  |  |
| Up to this date (yyyy-mm-dd, blank = today) | `calendarTo` | string |  |  |
| Week starts on | `weekStart` | choice: Monday, Sunday | `mon` |  |

### Colour scale

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Colour scale | `scale` | choice: Sequential (one colour, light to strong), Diverging (low, middle and high colours), Bands (thresholds, each with a colour) | `sequential` |  |
| Sequential: colour | `scaleColour` | choice: Primary, Error (red), Orange, Warning (amber), Success (green), Neutral (grey) | `primary` |  |
| Diverging: low colour | `divergeLow` | choice: Primary, Error (red), Orange, Warning (amber), Success (green), Neutral (grey) | `primary` |  |
| Diverging: middle colour | `divergeMid` | choice: Primary, Error (red), Orange, Warning (amber), Success (green), Neutral (grey) | `neutral` |  |
| Diverging: high colour | `divergeHigh` | choice: Primary, Error (red), Orange, Warning (amber), Success (green), Neutral (grey) | `error` |  |
| Diverging: midpoint (blank = the middle of the values) | `midpoint` | string |  |  |
| Bands: band {n} starts at (a number; values below band 1 use band 1) (rows 1 to 6) | `band{n}From` | string |  |  |
| Bands: band {n} colour (blank = a default) (rows 1 to 6) | `band{n}Colour` | choice: Primary, Error (red), Orange, Warning (amber), Success (green), Neutral (grey) |  |  |
| Bands: band {n} name (optional, shown in the legend) (rows 1 to 6) | `band{n}Label` | string |  |  |
| Reverse the scale (lower is worse: the strongest colour goes to the smallest values) | `reverseScale` | boolean | `false` |  |
| Scale starts at (blank = the smallest cell) | `scaleMin` | string |  |  |
| Scale ends at (blank = the largest cell) | `scaleMax` | string |  |  |
| Colour cells by | `colourBy` | choice: The cell value, The number shown (for example the percent of row) | `value` |  |

### Order and limits

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Row order | `rowSort` | choice: Alphabetical (chronological for dates), Largest total first, Smallest total first | `alpha` |  |
| Fixed row order: row {n} (listed rows come first, in this order) (rows 1 to 12) | `rowOrder{n}Value` | string |  |  |
| Column order | `columnSort` | choice: Alphabetical (chronological for dates), Largest total first, Smallest total first | `alpha` |  |
| Fixed column order: column {n} (listed columns come first, in this order) (rows 1 to 12) | `columnOrder{n}Value` | string |  |  |
| Most rows to show (the rest join Other; the latest are kept for dates) | `maxRows` | number | `25` |  |
| Most columns to show (the rest join Other; the latest are kept for dates) | `maxColumns` | number | `30` |  |

### Display

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Heading (optional) | `title` | string |  |  |
| Row axis title (optional, shown in the top left corner) | `rowTitle` | string |  |  |
| Column axis title (optional, shown above the columns) | `columnTitle` | string |  |  |
| Show in each cell | `cellDisplay` | choice: Automatic (the value, or nothing on a calendar), The value, Percent of the row, Percent of the column, Percent of the total, Nothing (colour only) | `auto` |  |
| Decimal places (blank = automatic) | `decimals` | string |  |  |
| Prefix for values (for example $) | `valuePrefix` | string |  |  |
| Suffix for values (for example d) | `valueSuffix` | string |  |  |
| Show totals (a total column and row; the cohort size on a cohort) | `showTotals` | boolean | `false` |  |
| Show the colour legend | `showLegend` | boolean | `true` |  |
| Cell width in px (0 = automatic for the layout) | `cellSize` | number | `0` |  |
| Compact (smaller type and tighter cells) | `compact` | boolean | `false` |  |
| Scroll vertically beyond this height in px (0 = never; headers stay in view) | `maxHeight` | number | `0` |  |
| Show a Download CSV button | `showExport` | boolean | `false` |  |
| Download file name | `exportName` | string | `heat-table.csv` |  |

### Behaviour

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Filter this model when a cell is selected (optional) | `targetModel` | model |  |  |
| Filtered model: its field for the rows (matrix row field, cohort date, or calendar date; blank = same name) | `targetRowField` | string |  |  |
| Filtered model: its field for the columns (matrix column field, or cohort event date; blank = same name) | `targetColumnField` | string |  |  |
| List the selected cell's rows underneath | `listRows` | boolean | `true` |  |
| Most rows to list underneath | `listMax` | number | `25` |  |
| Publish this event when a cell is selected or cleared (optional) | `clickEvent` | string |  |  |

### Text

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Month names, January first (comma separated) | `textMonths` | string | `Jan, Feb, Mar, Apr, May, Jun, Jul, Aug, Sep, Oct, Nov, Dec` |  |
| Weekday names, Monday first (comma separated) | `textWeekdays` | string | `Mon, Tue, Wed, Thu, Fri, Sat, Sun` |  |
| Total | `textTotal` | string | `Total` |  |
| Rows or columns grouped together | `textOther` | string | `Other` |  |
| Row or column with no value | `textBlank` | string | `(blank)` |  |
| Cohort size column | `textCohortSize` | string | `Size` |  |
| Cohort column heading, months ({n}) | `textOffsetMonth` | string | `Month {n}` |  |
| Cohort column heading, weeks ({n}) | `textOffsetWeek` | string | `Week {n}` |  |
| Measure name: count | `textCount` | string | `Count` |  |
| Measure name: sum | `textSum` | string | `Sum` |  |
| Measure name: average | `textAverage` | string | `Average` |  |
| Measure name: minimum | `textMin` | string | `Minimum` |  |
| Measure name: maximum | `textMax` | string | `Maximum` |  |
| Measure name on a cohort | `textCohortMeasure` | string | `Share of cohort` |  |
| Cohort value ({pct}, {count}, {base}) | `textCohortValue` | string | `{pct} ({count} of {base})` |  |
| One row is called | `textSingular` | string | `record` |  |
| Several rows are called | `textPlural` | string | `records` |  |
| Grid accessible name (when there is no heading) | `textGrid` | string | `Heat table` |  |
| Cell accessible name ({cell} = row and column together, {row}, {column}, {value}, {n}, {noun}) | `textCellLabel` | string | `{cell}: {value}, {n} {noun}` |  |
| Tooltip: first line ({cell}, {row}, {column}) | `textTipTitle` | string | `{cell}` |  |
| Tooltip: value line ({measure}, {value}) | `textTipValue` | string | `{measure}: {value}` |  |
| Tooltip: rows line ({n}, {noun}) | `textTipRows` | string | `{n} {noun}` |  |
| Percent ({n}) | `textPercent` | string | `{n}%` |  |
| Week heading in full ({date}) | `textWeekOf` | string | `Week of {date}` |  |
| Quarter heading ({n}, {year}) | `textQuarter` | string | `Q{n} {year}` |  |
| Legend: last band ({a}) | `textBandLast` | string | `{a}+` |  |
| Legend: whole number band ({a} to {b}) | `textBandRange` | string | `{a}-{b}` |  |
| Legend: band with decimals ({a}, {b}) | `textBandRangeOpen` | string | `{a} to under {b}` |  |
| Selected cell heading ({cell}, {row}, {column}, {n}, {noun}) | `textSelected` | string | `{cell}: {n} {noun}` |  |
| Heading when another model is filtered (same placeholders) | `textFiltered` | string | `Showing {n} {noun} in the table: {cell}` |  |
| Clear link | `textClear` | string | `Clear` |  |
| Nothing in the selected cell | `textNone` | string | `Nothing in this cell.` |  |
| More rows than the list shows ({n}) | `textMore` | string | `and {n} more` |  |
| Row without a title | `textUntitled` | string | `(untitled)` |  |
| Rows left out for a missing or invalid date ({n}, {noun}) | `textSkipped` | string | `{n} {noun} left out (no usable date)` |  |
| A grouped or blank cell cannot filter another model | `textOtherNoFilter` | string | `This cell groups several values, so the table isn't filtered.` |  |
| Download button | `textExport` | string | `Download CSV` |  |
| No rows in the model | `textEmpty` | string | `Nothing to show yet.` |  |
| Loading | `textLoading` | string | `Loading…` |  |
| Filter failed | `textError` | string | `Couldn't filter the table.` |  |
| Setup message: no model chosen | `textNoModel` | string | `Heat table: choose a model in the component's properties.` |  |
| Setup message: matrix fields missing | `textNeedMatrix` | string | `Heat table: choose the row and column fields.` |  |
| Setup message: cohort fields missing | `textNeedCohort` | string | `Heat table: choose the cohort date and event date fields.` |  |
| Setup message: calendar field missing | `textNeedCalendar` | string | `Heat table: choose the date field.` |  |

