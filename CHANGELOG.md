# Changelog

## 0.9.0 (2026-12-03)

This release adds seven consulting-style components and changes two components.

### New components

- **Waterfall chart** (`nxkit__waterfall`): shows how a start value goes to an end value through increases and decreases.
- **Scoring table** (`nxkit__scorecard`): compares options against up to 10 weighted criteria with Harvey balls, a weighted total and a recommended option.
- **2x2 matrix** (`nxkit__quadrant`): shows one bubble for each row by two number fields, with size, colour and four named quadrants.
- **Mekko chart** (`nxkit__mekko`): shows a Marimekko chart, where the column width is the share of the total.
- **Funnel** (`nxkit__funnel`): shows up to 10 stages of a status field, with conversion, drop-off and lost statuses.
- **Benchmark bars** (`nxkit__benchmark`): shows ranked bars that compare one item with its peers, with average, median and target lines.
- **Insight card** (`nxkit__insight`): shows a sentence with up to four live figures, and an optional status chip, trend and source line.

### Changes

- Trend chart: new chart types: stacked bars, 100% stacked bars, area, stacked area, and combo with a second axis.
- Trend chart: new growth and difference arrows, target and average lines, value labels, and totals on stacked bars.
- Trend chart: new number format properties, legend items that hide and show their series, and a "Fit the width" drawing size.
- Trend chart: select a bar or point to filter another model by its period and split value.
- Trend chart: shows up to 10 split values, with a fixed order and colour for each split value.
- Trend chart: pages with "Most split values" from 7 to 10 now show more series than in 0.8.0.
- Roadmap: new **Gantt** layout with a task list, lanes, a time scale, percent complete, milestones, planned dates and dependency arrows.
- Roadmap: new **Time range** property: from the earliest to the latest item, or between two dates.
- Roadmap: a roadmap that sets start and end dates now also needs **Time range** set to between two dates.
- Roadmap (Gantt): new "Percent complete values run from" property: automatic, 0 to 1, or 0 to 100.

### Fixes

- Mekko chart, Waterfall chart and chart categories: a value such as "constructor" or "__proto__" does not make the chart blank or the wrong colour.
- 2x2 matrix and Benchmark bars: remove their filter from the other model when the selected item is not there after a reload.
- All components that filter another model: remove the filter when you remove the component from the page.
- Trend chart and Heat table: date filters use the "gte" and "lt" operators, and work on date and date-time fields.
- Waterfall chart: an opening balance row with the row type total is now the start bar.
- Waterfall chart: filters a number group field as a number.
- Trend chart: shows a record only once in the list when the record is in more than one series.
- Funnel: the "got as far as" stage of a lost status stays correct when a stage slot is empty.
- 2x2 matrix and Benchmark bars: rating band names and limits come only from the band properties.
- All charts: release their resize observers when they draw again or when you remove them.
- Benchmark bars: shows the filtered heading for "List and filter", and the gap note does not cover the average line.
- Waterfall chart: labels keep their size in all page themes, so rotated category labels are not clipped.
- Roadmap (Gantt): measures its width when it shows and when its size changes, and its columns fill the space.
- Trend chart: the legend values follow the period under the pointer, or else show the latest period with data.
- Trend chart: does not draw a last period label that overlaps the label before it.
- Trend chart: configuration messages use the error colour.
- Roadmap: an empty date property does not make the roadmap end today. Apps sends an empty date as today.

### Showcase

- Showcase package 0.9.2 (`nxkit-showcase-v0.9.2.zip`): the same app and fifteen tables as 0.9.0, without the approval workflow.
- The package does not include the approval workflow, because a workflow export includes the name and email of its author.
- The in-app Getting started guide is up to date.
- The second allowed domain in the Share access example is now fictional.

### Docs

- Install guide: tells how to build the approval workflow for the **Start approval** button of the Action bar.
- README, install guide, risk dashboard recipe and connector README: rewritten in ASD-STE100 Simplified Technical English.
- README and install guide (2026-12-16): a new caution tells that NX Kit uses the Custom Components feature of Nintex Apps, which is in Beta and can change or be removed. The install guide PDF and `nxkit-all-files.zip` in the release are updated. The component pack did not change.

## 0.8.0 (2026-12-03, released together with 0.9.0)

### New components

- **Risk heat map** (`nxkit__heatmap`): shows a likelihood by impact matrix (2 to 10 levels) in count, score or plot style.
- Risk heat map: an optional second pair of fields adds an Inherent / Residual toggle, or movement arrows in the plot style.
- Risk heat map: shows a risk appetite line from a number, or from a model with one row for each group.
- Risk heat map: has group chips, an Export menu (PNG and CSV), axis swap, origin corner and compact mode.
- Risk heat map: `movementMode` `auto` changes from rows to flows when more than 30 rows moved (`movementAutoFlows`).
- **Heat table** (`nxkit__heattable`): colours a grid of model rows as a matrix, a cohort triangle or a calendar.
- Heat table: `scaleScope` colours each cell against its row or column, for rows in different units.
- Heat table: `colourField` colours each cell by a status field, such as Green, Amber or Red.
- **Treemap** (`nxkit__treemap`): shows rectangles sized by one measure and coloured by another, in up to two group levels.

### Changes

- Map: new **Display** property for points, heat, graduated circles or both, with a roll-up by a field.
- Map: can filter another model when you select a point or site.

### Fixes

- Risk heat map, Heat table, Treemap and Map: do not send `styles`, `attrs` or `classes` as `undefined` or `null`, which made the page blank.
- Risk heat map: the cell tooltip has a pointer and a position line, and cells have no 40px minimum height.
- Risk heat map: Download CSV makes safe the cells that a spreadsheet can run as a formula.
- File gallery: shows a preview with a file type that the gallery sets, and SVG and HTML files are download only.
- Action bar, eSign launcher, Timeline, Roadmap and Process map: links from record data open only for `http`, `https`, `mailto`, `tel` or relative addresses.
- Action bar: encodes values in the middle of a link.
- eSign launcher: the signing window has no link back to the page.
- Map, Barcode scanner and Fill from a document: the default MapLibre, ZXing, PDF.js and Tesseract.js addresses have integrity hashes.
- Fill from a document: PDF.js runs with `isEvalSupported` off (CVE-2024-4367).
- Fill from a document: three new properties show the Tesseract worker, engine folder and language data addresses.
- KPI tile, Trend chart, SLA countdown, Kanban board, Heat table and Workflow task panel: a date-only value is that calendar day.
- KPI tile, Trend chart, SLA countdown, Kanban board, Heat table and Workflow task panel: a date and time uses the local day of the viewer.
- Treemap: continues to draw when a reload changes the row order.
- Workflow task panel: the background refresh does not change a model with unsaved changes.
- Workflow task panel, Signature pad, eSign launcher and Fill from a document: a double click does the action only once.
- The security fixes come from an independent code review: see the [report](docs/reviews/2026-12-03-code-review.md).

### Showcase

- Showcase app 0.8.1 (`nxkit-showcase-v0.8.1.zip`, for pack 0.8.0): new **Risk heat map**, **Heat table** and **Treemap** pages under Data display.
- Map page: new *Heat and sized circles* example.
- New sample tables *NXKit Risks* and *NXKit Risk Appetite*. The showcase now has thirteen sample tables.
- **Load sample data** fills the new tables, and **Reset** clears them.
- All pages use one layout. Home shows 0.8.0 and has a card for each page.
- Showcase 0.8.0 is not published.

### Docs

- README, install guide and component reference: cover 29 components.
- New recipe: [Build a risk dashboard](docs/RISK-DASHBOARD.md).
- Install guide: updated for 0.8.0, with a new PDF.
- New scripts: `build/release-files.cjs` makes `nxkit-all-files.zip`, and `build/render-install-guide.cjs` makes the PDF.
- Share access: the connector README and the level property tell how to build a safe workflow.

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
