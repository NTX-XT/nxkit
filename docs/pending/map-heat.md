# Map: geographic heat map modes (pending doc updates)

## README blurb (replace the Map description)

**Map** (`nxkit__map`): records with a latitude and longitude as points on an interactive MapLibre map, with status colours, popups, an optional list and clustering. New: a **Display** mode turns the same records into a geographic heat map. *Heat* draws a density layer (optionally weighted, for example by residual risk score) that fades into the individual records as you zoom in. *Graduated* draws circles sized by a number and coloured by value or by bands (Low / Medium / High / Critical). *Both* puts the points on top of the heat. Rows can be rolled up by a field such as site, so 60 risks across 8 sites show as 8 weighted sites, and clicking a site can filter a table on the page. An optional Points / Heat switch on the map lets a presenter flip views.

## CHANGELOG line

- Map: new Display property (points, heat, graduated, both) with weighted heat, proportional circles, roll-up by a field (sum, count, average, highest), colour bands, legend overlay, Points / Heat switch and optional filtering of another model on click. With none of the new properties set the map is unchanged.

## New properties (all optional; defaults keep the map exactly as before)

| Property | Default | What it does |
|---|---|---|
| `display` | `points` | `points`, `heat`, `graduated` or `both` |
| `showModeToggle` | false | Points / Heat segmented control on the map (the second button shows the configured heat / graduated / both display, or Heat when Display is Points) |
| `weightField` | blank | Number that weights heat (blank = each record counts 1) |
| `aggregateBy` | blank | Roll rows up by this field (for example Site). One feature per value, placed at the mean position of its rows. Blank values are not rolled up |
| `aggregateFn` | `sum` | `sum`, `count`, `avg` or `max` of the weight / size / colour field per group |
| `heatRadius` | 28 | Heat radius in px (at the fade-out zoom it is about 1.6 times this) |
| `heatIntensity` | 1 | Heat intensity multiplier |
| `heatOpacity` | 0.85 | Heat opacity, 0 to 1 |
| `heatColours` | blank | Comma list, low to high: roles (`success`, `warning`, `error`, `orange`, `primary`, `neutral`) or `#hex`. Blank = transparent, then translucent amber early (a lone record reads amber), amber, orange, red from the design system; green only appears if you set it here. (Use hex, not `rgb()`, because the list is comma separated) |
| `heatMaxZoom` | 9 | Zoom at which heat has faded out and the individual records are fully shown (heat starts fading two levels earlier; records fade in over the last level) |
| `sizeField` | blank | Number that sizes graduated circles (blank = record count when rolled up) |
| `minRadius` / `maxRadius` | 8 / 34 | Circle radius range in px; radius follows a square-root scale so area is proportional to value |
| `colourField` | blank | Field that colours graduated circles. Blank = the size value |
| `bandThresholds` | blank | Up to three thresholds, low to high (for example `5,10,16`): below the first is Low, then Medium, High, Critical. Blank = use the existing colour rules on `colourField` |
| `bandLowColour`, `bandMediumColour`, `bandHighColour`, `bandCriticalColour` | success, warning, orange, error | Palette role for each band |
| `legendCollapsed` | false | Start with the legend collapsed to its "Legend" header (it is a toggle button either way) |
| `targetModel` | blank | Model to filter when a feature is clicked (needs `aggregateBy`) |
| `targetField` | blank | Field name in the target model (blank = same as `aggregateBy`) |
| `showLegend` | true (existing) | Also controls the new legend overlay (bottom left) for heat and graduated modes |
| Text properties | see schema | `textHeatLow`, `textHeatHigh`, `textLegendHeat`, `textLegendHeatTitle`, `textLegendSize`, `textLegendColour`, `textLegendCount`, `textBandLow` to `textBandCritical`, `textRangeUnder`, `textRangeBetween`, `textRangeFrom`, `textFnSum`, `textFnCount`, `textFnAvg`, `textFnMax`, `textGroupCount`, `textGroupValue`, `textGroupMore`, `textSingular`, `textPlural`, `textModeGroup`, `textModePoints`, `textModeHeat`, `textFiltered`, `textClear`, `textFilterError` |

## Behaviour notes

- **Clustering** (`cluster`) applies in Points display only. With Display set to heat, graduated or both it is ignored. If Display is Points, clustering is on and the switch is shown, the Heat view shows the records unclustered.
- **Popups.** A single record keeps the existing popup. A rolled-up feature shows the group name, the record count, the total (or average / highest) of the weight or size field, and up to five record titles ("and n more").
- **Clicking a rolled-up feature** can filter `targetModel` on its `aggregateBy` value, using a condition named `nxkit_map_<field>`, then publishes `nxkit.filter.changed { field, value }`. A bar under the map shows the filter with a Clear link. If the target is the same model the map reads, the map keeps showing all sites while the filter is on. Clicking a single record on the map, or a row in the list, also filters when `aggregateBy` is set. In heat display with `aggregateBy`, the heat blobs themselves are clickable.
- `nxkit.map.selected` publishes `{ id, group, count }` for a rolled-up feature (`id` is the group value).
- **Accessibility.** The keyboard-reachable list of records is unchanged. The legend is real text (heat low / high labels, circle size values, band names with ranges) in a labelled group, compact (about 200px) and collapsible; sample circles are rounded 1-2-5 values drawn to scale with each other but smaller than on the map (a note says so). The colour ramp and sample circles are decorative. The switch is a pair of buttons with `aria-pressed`.
- In Both display, points are drawn at 60% of `pointSize` and the heat radius is 1.6 times `heatRadius`, so the glow reads around them.
- Zoom-in fade: the individual points are not drawn or clickable below one zoom level before `heatMaxZoom`, so clicks near a heat blob do not hit invisible points.
