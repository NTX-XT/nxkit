# Changelog

## 0.8.0 (unreleased)

- New component: **Risk heat map** (`nxkit__heatmap`). A likelihood by impact matrix (5 by 5 by default, 2 to 10 levels) that counts the rows of a model in each cell, for risk registers and any scored records (CAPA, safety, audit findings). Likelihood runs up the side with the highest at the top; impact runs across. Cells are coloured by rating from score = likelihood x impact (Critical from 16, High from 10, Medium from 5, otherwise Low; thresholds, names and colours are properties), with a legend, axis titles and optional level names. Hover or focus a cell for its score, rating and count; each cell is a button with a full accessible name (for example "Likelihood 4, Impact 5, Critical, 3 risks"). Select a cell to list its rows underneath (title field and score) with a Clear link, or set a model to filter and a table on the page shows only those rows. An optional second pair of fields adds an Inherent / Residual toggle. Three styles (`style`, default `count`, which is unchanged): **count** (cells coloured by rating, showing how many rows), **score** (the classic risk matrix: each cell shows its score, with a small count badge, and the legend gives an action for each band: Stop, Urgent action, Action, Monitor, all text properties) and **plot** (a smooth gradient built from the four band colours, with each row as a numbered SVG marker, packed so markers in a cell never overlap; the marker label comes from `labelField`, for example the trailing digits of a risk number; hover or focus shows title, score and rating; Enter or Space selects a marker, which lists that row or, with a model to filter, filters it to that one row). With a second pair of fields, plot draws movement (`showMovement`, on by default): a hollow marker at the first pair (for example inherent) joined by an arrow to a filled marker at the second pair (residual); rows that did not move show only the filled marker, and the Inherent / Residual toggle is hidden. Also: `axisSwap` (likelihood across the bottom) and `originCorner` (level 1 at the bottom or top left); a risk appetite line along cell edges (`appetiteScore`, or read from the first row of `appetiteModel` / `appetiteField`) with a legend entry; `valueMode` (count, percent of rows shown, or none); `scaleByCount` (a circle sized by count in each cell); group chips (`groupField`, filtering the matrix and, when a model to filter is set, that model too); an Export menu (`showExport`: Download PNG, drawn from an SVG with no libraries, and Download CSV of cell, score, band, count and row ids); and `compact` for dashboard tiles (no axis titles, level names or legend). Fixed: the cell tooltip now carries a pointer and a position line (for example "Likelihood 5, Impact 3"), because a tooltip placed below a top-row cell overlapped the row beneath and looked like it belonged to that cell; cells no longer have a 40px minimum height, so small cell sizes no longer overlap. Plot movement polish: arrows are faint (35%) until a marker is hovered, focused or selected, which highlights that row's arrow and both markers and dims the rest; moved rows keep the same slot in both cells so arrows run parallel; `movementMode` = rows (default) or flows (one arrow per pair of cells, thicker with more rows, labelled with the count, with a bubble per cell; selecting a flow lists or filters the rows in it). Compact score style: smaller numbers, and count badges become a dot on cells under 44px so they never collide with the score (the count stays in the tooltip and accessible name). No showcase page yet: the showcase solution is unchanged (still 0.7.0).
- New component: **Heat table** (`nxkit__heattable`). Colours a grid of a model's rows by value, in three layouts: *Matrix* (any row field by any column field, with count, sum, average, minimum or maximum, and dates grouped by day, week, month, quarter or year, for example site by category or product line by month), *Cohort* (a retention style triangle: rows are the period a record was opened, columns the periods until it was closed, cells the percent of the cohort reached, cumulative if wanted), and *Calendar* (weeks across, weekdays down, one cell per day, with month labels, for the last N months or a date range). The colour scale is sequential, diverging (low, middle and high colours around a midpoint) or bands (thresholds with a colour each, like risk ratings), with a reverse option for lower-is-worse; colours come from the design system's palette and the text on each cell is picked for contrast, so it reads on dark themes. Rows and columns can be sorted alphabetically, by total or in a fixed order, limited with the rest grouped as Other, and given totals. Cells can show the value, percent of row, column or total, or nothing. Hover or focus shows a tooltip; arrow keys move between cells; each cell has a full accessible name. Select a cell to list its rows underneath and/or filter another model on the page (a date group filters as a range). A legend with the minimum and maximum, sticky headings with horizontal and vertical scrolling, compact mode, and an optional Download CSV of the aggregated grid.
- New component: **Treemap** (`nxkit__treemap`). A heat treemap: rectangles sized by one measure and coloured by another, grouped by up to two levels (for example a risk register by category and site, sized by residual score and coloured by rating band). Colour by rating bands, a sequential or diverging scale, or one colour per category, taken from the design system palette so it reads on dark themes. Click a group header to zoom in (breadcrumb or Escape to zoom back out); click a tile to list its row underneath and/or filter another model on the page; arrow keys move between tiles. Legend, tooltips, compact tiles and an optional Download CSV. Group colour is the size-weighted average of its rows or the worst one.
- Map: new **Display** property (points, heat, graduated, both) that makes the same records a geographic heat map: weighted heat that fades into the individual records as you zoom in, proportional circles coloured by value or by bands, roll-up by a field (sum, count, average, highest), a legend overlay, an optional Points / Heat switch and optional filtering of another model on click. With none of the new properties set the map is unchanged.
- Docs: the README, install guide and component reference now cover 29 components.

## 0.7.0 (2026-11-30)

- New component: **File gallery** (`nxkit__gallery`). The files in a Tables file field as thumbnails or a list, with a preview for images, PDFs and text (previous and next, download, open in a new tab). Record mode adds files by drag and drop or a file picker and removes them with a confirm; it can save the record each time. Library mode shows one card per row (title, description, category, date and its files) with a search box and category chips, for a help centre, policy library or template store.
- Showcase app 0.7.0: new File gallery page; a file column on NXKit Requests; signature pad and fill-from-document examples that use it; a new **NXKit Documents** table (eight help-centre articles). Load sample data now also creates the sample files (PDFs, pictures and text, generated in the browser).
- Guide: Files on records covers the gallery and the Sync with Apps step after adding a File column.

## 0.6.0 (2026-11-30)

Tables file fields (Nintex Apps 17.14.2). The showcase solution is unchanged (still 0.5.1).

- Signature pad: new *Save the signature as a PNG in this file field* option, with a file name template and *Signing again replaces the earlier signature file*. The text field is now optional when a file field is set.
- Fill from a document: lists the documents already in a file field with a Read button; new options to turn off choosing from the device, and to attach a document from the device to the record when its values are used.
- nxcommon.js: shared helpers for file fields (list with details, download, upload and link to the record), using the platform's file service.
- New `build/build-pack.cjs` builds `dist/nxkit.zip` from `src/` without the Extension Editor. The pack now includes its `.skuidDist` and `.skeditor` files in `src/`.
- Tested in the composer and in Page Designer.

## 0.5.2 (2026-11-30)

Docs, licence and connector only. The component pack and the showcase solution are unchanged from 0.5.1.

- MIT licence added: free to use and change, provided as is with no warranty.
- Share Access connector v1.2: one file for every region. You type the tenant region (`us`, `eu`, `uk`, `au` or `ca`) when you create the connection, and the Xtension sends its calls to that region's host. The old advice to edit the host in the JSON is gone.
- Screenshots in the README.
- `nxkit-all-files.zip` in the release: the pack, showcase, design system, connector, licence and the install guide as Markdown and PDF.

## 0.5.1 (2026-11-30)

From a clean install of 0.5.0 on an empty tenant, using only the GitHub files.

- The pack file is now `nxkit.zip`. Import only accepts letters, numbers, dashes and underscores in the file name, and silently did nothing with `nxkit-pack-v0.5.0.zip`. The pack itself is unchanged.
- Guide (in the app and here): keep the pack's file name; publish the approval workflow after import (it arrives as a draft); the placeholder design system can clone any style; sample data takes a minute or two.

## 0.5.0 (2026-11-30)

First public release on GitHub.

- Component pack `nxkit` with 25 components (unchanged from the pack used in 0.3.0 and 0.4.0).
- Showcase: Home and Getting started show the version and link here; the guide names the release files; the Updates page says where new versions are published.
- Nintex Textura design system export.
- Share Access connector v1.1, which adds "Find users in tenant" so a share workflow can check whether someone already exists without an error.
- Docs: install guide, and a component reference generated from the schemas.

## Earlier showcase builds (not published here)

- 0.4.0 (2026-11-18): app renamed NX Kit at `/nx-kit`, every page has its own app URL, docs pages list required properties per component, guide updated.
- 0.3.0 (2026-11-18): full showcase with the ten sample tables and the published approval workflow, started by the Action bar's Start approval button (never by loading sample data).
- 0.2.0 (2026-11-17): Sample data card on Home, Component usage admin page, tested install guide.

## Versioning

The version is in the release file names and on the showcase Home and Getting started pages. Each release gets a `vX.Y.Z` tag here with the same number, so you can tell which copy a tenant has.
