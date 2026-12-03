# Pending docs: NX Kit - Treemap (`nxkit__treemap`)

For the orchestrator to merge into README.md, CHANGELOG.md and docs/COMPONENTS.md.

## README blurb

**Treemap** (`nxkit__treemap`): a heat treemap. Rectangles are sized by one measure and coloured by another, grouped by up to two levels, so a risk register by category and site, sized by residual score and coloured by rating band, reads at a glance. Colour by rating bands, a sequential or diverging scale, or one colour per category; click a group header to zoom in (breadcrumb or Escape to zoom back out), click a tile to list its row or filter a table on the page, and move around with the keyboard. Light and dark themes, a legend, tooltips, compact tiles and optional CSV download.

## CHANGELOG line

- Added NX Kit - Treemap (`nxkit__treemap`): squarified heat treemap grouped by up to two levels, sized by a measure and coloured by rating bands, a sequential or diverging scale or categories, with zoom, tile selection (list or filter another model), keyboard navigation, legend and CSV download.

## Notes

- Group colour is the size-weighted average of its rows, or the worst one (`colourAggregate`). Group tiles in groups mode are combined by sum, count or average of the size field.
- In rows mode a group always totals its tiles; `average` only applies to groups mode. Rows with a blank, zero or negative size are left out and counted in a note. With `count` no size field is needed.
- Tile areas are exactly proportional to size among tiles sharing a parent. Group headers and padding take space, so areas are not comparable across different groups when headers are shown.
- Selecting a tile adds conditions named `nxkit_treemap_<field>` to `targetModel` (group, sub-group and, for a tile per row, the label field), calls updateData and publishes `nxkit.filter.changed`. If the target is the model the map reads, the map keeps showing the unfiltered rows. `clickEvent` publishes `{ component, path, group, subgroup, label, size, colour, rating, count }`, or `{ component: "treemap", path: null }` on clear.
- Category colours: rows `cat{n}Value` / `cat{n}Colour`, or the text form `categoryColours` = `Open=warning,Closed=success`. Other values get automatic colours from the palette. With category mode and no colour field, tiles are coloured by the group field.
- Bands: rows `band{n}Label` / `band{n}From` / `band{n}Colour` (defaults Low, Medium from 5, High from 10, Critical from 16), or the text form `bandLabels` (Low,Medium,High,Critical), `bandThresholds` (5,10,16), `bandColours` (success,warning,orange,error).
- Keyboard: Tab into the map, arrow keys (and Home / End) move between tiles and headers, Enter selects a tile or zooms into a group, Escape zooms out (or clears the selection).
- Colours come from the design system palette roles (a scale runs from the neutral tint to a role), so it works on dark themes. Text on each tile is chosen for contrast.
- cpi: `reset()` zooms back to the top.

## Props reference

XML tag: `<nxkit__treemap/>`. Required to start: Model to show; Group by; and a Size field unless Combine sizes by is Count.

### Data

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Model to show (one row per item) | `model` | model |  | Required |
| Group by (level 1) | `groupField` | field |  |  |
| Then group by (level 2, optional) | `subgroupField` | field |  |  |
| Tile label field (one tile per row) | `labelField` | field |  |  |
| Tiles are | `leafMode` | choice: Rows (one tile per row, grouped), Groups (one tile per deepest group, rows combined) | `rows` |  |
| Title field for the list of rows (optional, defaults to the tile label) | `titleField` | field |  |  |

### Size and colour

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Size field (number; blank, zero and negative rows are left out) | `sizeField` | field |  |  |
| Combine sizes by (groups mode; a tile per row only needs sum or count) | `sizeAggregate` | choice: Sum, Count of rows (no size field needed), Average | `sum` |  |
| Name of the size measure | `sizeLabel` | string | `Size` |  |
| Colour field (number, or text for category colours) | `colourField` | field |  |  |
| Colour by | `colourMode` | choice: Rating bands, Sequential scale, Diverging scale (around a midpoint), Category (one colour per value) | `bands` |  |
| Colour of a group or combined tile | `colourAggregate` | choice: Average, weighted by size, Worst (highest value; furthest from the midpoint on a diverging scale) | `weighted` |  |
| Name of the colour measure | `colourLabel` | string | `Colour` |  |
| Sequential and diverging: lowest value (blank = lowest in the data) | `colourMin` | number |  |  |
| Sequential and diverging: highest value (blank = highest in the data) | `colourMax` | number |  |  |
| Sequential: colour at the high end (the low end is pale) | `sequentialColour` | choice: Error (red), Orange, Warning (amber), Success (green), Primary, Neutral (grey) | `primary` |  |
| Diverging: midpoint value | `midpoint` | number | `0` |  |
| Diverging: colour below the midpoint | `negativeColour` | choice: Error (red), Orange, Warning (amber), Success (green), Primary, Neutral (grey) | `error` |  |
| Diverging: colour above the midpoint | `positiveColour` | choice: Error (red), Orange, Warning (amber), Success (green), Primary, Neutral (grey) | `success` |  |
| Category colour {n}: value (rows 1 to 12) | `cat{n}Value` | string |  |  |
| Category colour {n}: colour (or a #hex colour in the text form) (rows 1 to 12) | `cat{n}Colour` | choice: Automatic, Error (red), Orange, Warning (amber), Success (green), Primary, Neutral (grey) |  |  |

### Rating bands

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Band {n}: name (rows run from the lowest band up) (rows 1 to 6) | `band{n}Label` | string | `Low` |  |
| Band {n}: starts at this value (not needed for band 1) (rows 1 to 6) | `band{n}From` | number |  |  |
| Band {n}: colour (rows 1 to 6) | `band{n}Colour` | choice: Error (red), Orange, Warning (amber), Success (green), Primary, Neutral (grey) | `success` |  |

### Behaviour

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Filter this model when a tile is selected (optional, instead of the list underneath) | `targetModel` | model |  |  |
| Filtered model: its group field name (blank = same name) | `targetGroupField` | string |  |  |
| Filtered model: its sub-group field name (blank = same name) | `targetSubgroupField` | string |  |  |
| Filtered model: its tile label field name (blank = same name) | `targetLabelField` | string |  |  |
| Tile per row: also filter on the tile label, so only that row stays | `filterLeaf` | boolean | `true` |  |
| Most rows to list under the map | `listMax` | number | `25` |  |
| Publish this event when a tile is selected or cleared (optional) | `clickEvent` | string |  |  |
| Show a Download CSV button | `showExport` | boolean | `false` |  |
| Download file name (without .csv) | `exportName` | string | `treemap` |  |

### Display

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| Heading (optional) | `title` | string |  |  |
| Map height (px) | `height` | number | `420` |  |
| Compact tiles (smaller type and headers) | `compact` | boolean | `false` |  |
| Show the colour legend | `showLegend` | boolean | `true` |  |
| Show each group's total in its header | `showTotals` | boolean | `true` |  |
| Show each group's colour as a dot in its header | `showGroupColour` | boolean | `true` |  |
| Animate zooming | `animate` | boolean | `true` |  |
| Size: decimal places | `sizeDecimals` | number | `0` |  |
| Size: before the number (for example $) | `sizePrefix` | string |  |  |
| Size: after the number (for example k) | `sizeSuffix` | string |  |  |
| Colour value: decimal places | `colourDecimals` | number | `1` |  |
| Colour value: before the number | `colourPrefix` | string |  |  |
| Colour value: after the number (for example %) | `colourSuffix` | string |  |  |

### Text

| Property | Attribute | Type | Default | Notes |
| --- | --- | --- | --- | --- |
| One row is called | `textSingular` | string | `item` |  |
| Several rows are called | `textPlural` | string | `items` |  |
| Map accessible name (when there is no heading) | `textMap` | string | `Treemap` |  |
| Zoom path accessible name | `textBreadcrumb` | string | `Treemap path` |  |
| Zoom path: the top level | `textAll` | string | `All` |  |
| Name for blank group values | `textBlank` | string | `(blank)` |  |
| Tile without a label | `textUntitled` | string | `(untitled)` |  |
| Legend: more categories than fit | `textOther` | string | `Other` |  |
| Legend and tooltip: no colour value | `textNoColour` | string | `No value` |  |
| Band range: lowest band ({to}) | `textRangeUnder` | string | `under {to}` |  |
| Band range: middle bands ({from}, {to}) | `textRangeBetween` | string | `{from} to under {to}` |  |
| Band range: highest band ({from}) | `textRangeOver` | string | `{from} and over` |  |
| Tooltip: size line ({label}, {value}, {share}) | `textTipSize` | string | `{label}: {value} ({share} of total)` |  |
| Tooltip: colour line ({label}, {value}, {band}) | `textTipColour` | string | `{label}: {value}{band}` |  |
| Tooltip: rows combined ({count}, {noun}) | `textTipCount` | string | `{count} {noun}` |  |
| Tile accessible name ({path}, {size}, {colour}) | `textTileLabel` | string | `{path}. {size}. {colour}` |  |
| Group header accessible name ({path}, {size}, {colour}) | `textGroupLabel` | string | `{path}. {size}. {colour}. Zoom in` |  |
| Selected tile heading ({path}, {size}, {count}, {noun}) | `textSelected` | string | `{path}: {size}` |  |
| Heading when another model is filtered (same placeholders) | `textFiltered` | string | `Showing {path} in the table` |  |
| Clear link | `textClear` | string | `Clear` |  |
| More rows than the list shows ({n}) | `textMore` | string | `and {n} more` |  |
| Download CSV button | `textExport` | string | `Download CSV` |  |
| CSV: rating column heading | `textCsvRating` | string | `Rating` |  |
| Rows left out of the map ({count}, {noun}) | `textExcluded` | string | `{count} not shown (size is blank, zero or negative)` |  |
| No rows in the model | `textEmpty` | string | `Nothing to show yet.` |  |
| Rows exist but none has a size | `textNothing` | string | `No rows have a size to show.` |  |
| Loading | `textLoading` | string | `Loading…` |  |
| Filter failed | `textError` | string | `Couldn't filter the table.` |  |
| Setup message: no model chosen | `textNoModel` | string | `Treemap: choose a model in the component's properties.` |  |
| Setup message: no group field | `textNeedGroup` | string | `Treemap: choose the field to group by.` |  |
| Setup message: no size field | `textNeedSize` | string | `Treemap: choose the size field, or set Combine sizes by to Count.` |  |

