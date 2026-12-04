# NX Kit for Nintex Apps

29 drag-and-drop components for Nintex Apps pages, packaged as one component pack. You drop them onto a page in the composer and set them up in the properties panel. No page code.

They cover the things presales and builders keep hand-coding with inline JavaScript: workflow tasks completed inside the app, process maps, kanban boards, KPI tiles and trend charts, risk heat maps, heat tables, treemaps, timelines, roadmaps, calendars, maps, signature pads, barcode scanning and more.

> **Status: beta, field-built.** NX Kit was built by the Nintex partner team for demos and proofs of concept. It isn't a supported Nintex product. Test it in your own tenant before you show it to a customer, and raise problems as [GitHub issues](https://github.com/NTX-XT/nxkit/issues).

## What it looks like

The showcase app (included) has a page per component with live sample data for a fictional company.

| | |
| --- | --- |
| ![Showcase home](docs/images/showcase-home.jpg) | ![Kanban board](docs/images/kanban-board.jpg) |
| **Showcase home.** One page per component, each with a live example and setup notes. | **Kanban board.** Drag cards between status columns, with allowed moves and work-in-progress limits. |
| ![KPI tiles and trend chart](docs/images/dashboard-tiles-and-charts.jpg) | ![Roadmap](docs/images/roadmap.jpg) |
| **KPI tiles, trend chart and chip filter.** The chips filter every tile and chart on the page. | **Roadmap.** Lanes, periods and a today marker; thirteen themes. |
| ![Map](docs/images/map.jpg) | ![Properties panel](docs/images/properties-panel.jpg) |
| **Map.** Records as points coloured by status, using OpenStreetMap tiles. | **Properties panel.** Everything is set here: lists like the board's columns are entered a row at a time. |
| ![File gallery](docs/images/gallery.jpg) | |
| **File gallery.** Files on a record with thumbnails and a preview, and a searchable help centre built from a table with a file column. | |
| ![Risk heat map](docs/images/risk-heat-map.jpg) | ![Heat table and treemap](docs/images/heat-table-and-treemap.jpg) |
| **Risk heat map.** A risk matrix with scores, an appetite line and group chips; the plot style shows each risk moving from inherent to residual. | **Heat table and treemap.** Site by category coloured by average residual score, and a treemap sized and coloured by residual score. |

## What's in a release

Download these from the [latest release](https://github.com/NTX-XT/nxkit/releases/latest), or take `nxkit-all-files.zip`, which has all of them plus the install guide (PDF and Markdown) and the licence. They're also in this repo under `dist/`, `design-system/` and `connectors/`.

| File | What it is | Needed? |
| --- | --- | --- |
| `nxkit.zip` | The component pack: all 29 components. Keep this exact file name (see below) | Yes |
| `nintex-textura-design-system.json` | The Nintex Textura design system (colours, type, the navy side menu) | Optional, for the Textura look |
| `nxkit-showcase-v0.8.1.zip` | Solution package: the NX Kit showcase app, thirteen sample tables (with sample files) and an approval workflow. One docs page per component, each with a live example | Optional, but the fastest way to learn the kit |
| `nxkit-share-access-connector-v1.2.json` | Xtension for the Share access component's workflow. Works in any region: you pick the region when you create the connection | Only if you use Share access |
| `nxkit-install-guide.pdf` | The install guide, [docs/INSTALL.md](docs/INSTALL.md), as a PDF to hand on | Handy |

## Quick start

1. In your tenant, open **Apps > Files > Component packs (Beta)**, select **Import** and choose `nxkit.zip`. It appears as `nxkit`, active. **Keep the file name exactly `nxkit.zip`**: Import only accepts letters, numbers, dashes and underscores, and quietly does nothing if the name has dots or spaces, for example `nxkit (1).zip` after a second download.
2. Optional: **Apps > Design Systems**, the menu beside Create design system, **Import** the Textura file.
3. Optional: **Solutions > Import** the showcase package, open `https://<your tenant>.nintex.app/nx-kit`, and select **Load sample data** on the Home page. For the approval demo, publish the *NXKit TB - Request approval* workflow; it arrives as a draft.
4. In any page's composer, search the Components pane for a component (try *Kanban*). NX Kit components are listed under Custom Components.

The full guide, including updating and troubleshooting, is in [docs/INSTALL.md](docs/INSTALL.md). Every property of every component is in [docs/COMPONENTS.md](docs/COMPONENTS.md). To build a risk dashboard from your own risk table, see [docs/RISK-DASHBOARD.md](docs/RISK-DASHBOARD.md).

## Requirements

- A Nintex Automation Cloud tenant with Nintex Apps, and the **Component packs (Beta)** tab turned on under Apps > Files. If you don't see the tab, the feature isn't enabled on that tenant yet, so check before you promise a demo.
- An account that can import component packs and solutions (a tenant admin can).
- Pages built on API version 2 (Ink). That's the default for new Apps pages. NX Kit works in the composer and in the newer Page Designer.
- For the file field options in Signature pad and Fill from a document: Nintex Apps 17.14.2 or later.

The pack has no references to any particular tenant. Components read data through the two connections every tenant already has, Tables (`Nintex_Data`) and Workflow (`ntx__Automation`), and every model, field and workflow is chosen in the properties panel.

## Components

All 29 components. In the composer they're under **Custom Components**; search by name. Every property of each one is in the [component reference](docs/COMPONENTS.md), and the showcase app has a live example of each, including the Risk heat map, Heat table and Treemap, and a heat example on the Map page. To build a risk dashboard from your own risk table, follow the [recipe](docs/RISK-DASHBOARD.md).

### Work and tasks

| Component | What it does | Tag |
| --- | --- | --- |
| [Workflow task panel](docs/COMPONENTS.md#nx-kit-workflow-task-panel) | Lists the signed-in user's tasks for one workflow, completes them in place with outcome buttons and opens the next one, so people don't leave the app. | `nxkit__taskpanel` |
| [Stage tracker](docs/COMPONENTS.md#nx-kit-stage-tracker) | Shows where a record is in its process: each stage with dates and people taken from its history, and a target per stage. | `nxkit__stages` |
| [Kanban board](docs/COMPONENTS.md#nx-kit-kanban-board) | Status columns of cards you drag between (or move with a menu), with allowed moves, work-in-progress limits, badges and saving on move. | `nxkit__kanban` |
| [Action bar](docs/COMPONENTS.md#nx-kit-action-bar) | Buttons that run action sequences, start workflows or open links, and hide themselves from people who can't edit the record. | `nxkit__actions` |
| [SLA countdown](docs/COMPONENTS.md#nx-kit-sla-countdown) | Due in, overdue, met or breached, shown as a badge, a progress bar or a list of the most urgent records. | `nxkit__sla` |
| [Process map](docs/COMPONENTS.md#nx-kit-process-map) | Draws a process as swimlanes or steps from JSON (a file, the property itself, or one process per table row), inline or in a side panel, with objective, triggers and targets. | `nxkit__processmap` |

### Data display

| Component | What it does | Tag |
| --- | --- | --- |
| [KPI tile](docs/COMPONENTS.md#nx-kit-kpi-tile) | One number from a model: all, open, overdue, due soon, or opened or closed in the last N days, counted or summed, with the change on the previous period and a target colour. | `nxkit__kpi` |
| [Trend chart](docs/COMPONENTS.md#nx-kit-trend-chart) | Line or bar chart of counts or sums by week, month or quarter: one series, two (for example opened against closed), or one split by a field. | `nxkit__trend` |
| [Chip filter](docs/COMPONENTS.md#nx-kit-chip-filter) | Clickable chips with row counts, one per value of a field (site, status, owner), that filter a model and up to four more, so tiles, charts and lists change together. | `nxkit__chips` |
| [Risk heat map](docs/COMPONENTS.md#nx-kit-risk-heat-map) | A likelihood by impact risk matrix (5 by 5 by default) in three styles: count (cells coloured by rating, showing how many rows), score (the classic matrix with each cell's score and a count badge) and plot (a gradient with a numbered marker per row, and arrows from inherent to residual). Appetite line (a number, or from a model with one row per risk category that follows the group chip), axis swap, group chips, PNG and CSV export, compact mode. Crowded plots drop marker labels for plain dots, and a plot where many rows moved switches to flows. Select a cell or marker to list rows or filter a table on the page. | `nxkit__heatmap` |
| [Heat table](docs/COMPONENTS.md#nx-kit-heat-table) | A general heat map for a model's rows: a matrix (any two fields, count, sum, average, minimum or maximum, dates grouped by day to year), a retention style cohort triangle, or a GitHub style calendar. Sequential, diverging or banded colour scales (or a scale of its own for each row or column, for rows in different units, or colour by a Green / Amber / Red status field), totals, tooltips, keyboard navigation, and select a cell to list its rows or filter a table on the page. Optional CSV download. | `nxkit__heattable` |
| [Treemap](docs/COMPONENTS.md#nx-kit-treemap) | A heat treemap: rectangles sized by one measure and coloured by another, grouped by up to two levels, so a risk register by category and site, sized by residual score and coloured by rating band, reads at a glance. Colour by rating bands, a sequential or diverging scale, or one colour per category. Click a group header to zoom in (breadcrumb or Escape to zoom back out), click a tile to list its row or filter a table on the page, and move around with the keyboard. Light and dark themes, legend, tooltips, compact tiles and optional CSV download. | `nxkit__treemap` |
| [Timeline](docs/COMPONENTS.md#nx-kit-timeline) | Workflow and task history, or any dated records, in five layouts: vertical rail, alternating, cards, compact list and horizontal strip. | `nxkit__timeline` |
| [Roadmap](docs/COMPONENTS.md#nx-kit-roadmap) | Roadmap by dates or by columns such as Now, Next, Later, with lanes, status colours and a today marker, plus a company history layout. Thirteen themes. | `nxkit__roadmap` |
| [Calendar](docs/COMPONENTS.md#nx-kit-calendar) | Month, week, day and agenda views of dated records. Drag an event to reschedule it. | `nxkit__calendar` |
| [Map](docs/COMPONENTS.md#nx-kit-map) | Records as points on a map, coloured by a field, with popups, an optional list beside it and grouping of nearby points, or as a geographic heat map: a weighted density layer that fades into the individual records as you zoom in, graduated circles sized by a number and coloured by value or by bands (Low, Medium, High, Critical), or both. Rows can be rolled up by a field such as site, so 60 risks across 8 sites show as 8 weighted sites, and clicking a site can filter a table on the page. An optional Points / Heat switch lets a presenter flip views. OpenStreetMap tiles by default. *Outside service.* | `nxkit__map` |
| [Address finder](docs/COMPONENTS.md#nx-kit-address-finder) | Address search box that saves the address, coordinates, suburb, state, postcode and country to the record. *Outside service.* | `nxkit__address` |
| [People](docs/COMPONENTS.md#nx-kit-people) | The people on a record, or one per row, as an overlapping avatar stack, a list with roles, or chips. Names link to email. | `nxkit__people` |
| [Rating](docs/COMPONENTS.md#nx-kit-rating) | Rate a record with stars, hearts or circles, or show the average across rows with a bar per score. | `nxkit__rating` |
| [Progress ring](docs/COMPONENTS.md#nx-kit-progress-ring) | Progress as a ring, half-circle gauge or bar: a field against a target, the share of rows that are done, or a row count. Colours by thresholds. | `nxkit__progress` |
| [File gallery](docs/COMPONENTS.md#nx-kit-file-gallery) | The files in a Tables file field as thumbnails or a list, with a preview for images, PDFs and text. On one record people can add and remove files; across many rows it becomes a searchable library (help centre, policies, templates) with category chips. Needs 17.14.2. | `nxkit__gallery` |

### Forms and capture

| Component | What it does | Tag |
| --- | --- | --- |
| [Signature pad](docs/COMPONENTS.md#nx-kit-signature-pad) | Sign on screen with a finger, pen or mouse; the signature, name and time are saved to the record, as text and/or as a PNG in a Tables file field. | `nxkit__signature` |
| [Barcode scanner](docs/COMPONENTS.md#nx-kit-barcode-scanner) | Scan a barcode or QR code with the camera or from a photo, or type it. Then find the matching record, write the code to a field, run an action sequence or open a link. Has a stocktake mode. *Outside service.* | `nxkit__scanner` |
| [Fill from a document](docs/COMPONENTS.md#nx-kit-fill-from-a-document) | Reads a PDF, photo or pasted text, or a document already in the record's file field, and offers the details it found beside the current values, to accept one by one. Can attach the document to the record. *Outside service.* | `nxkit__docfill` |

### Collaboration

| Component | What it does | Tag |
| --- | --- | --- |
| [Comments thread](docs/COMPONENTS.md#nx-kit-comments-thread) | Comments on a record with replies and @mentions. People can edit or delete their own. | `nxkit__comments` |
| [Share access](docs/COMPONENTS.md#nx-kit-share-access) | Share a page with a colleague who has no access yet. It starts your workflow, which sets up access and emails the link. Uses the Share Access connector. | `nxkit__share` |

### Integrations and AI

| Component | What it does | Tag |
| --- | --- | --- |
| [AI suggestion card](docs/COMPONENTS.md#nx-kit-ai-suggestion-card) | An AI result on a record, with confidence, reasoning and an alternative. Nothing changes until someone accepts it. | `nxkit__aisuggest` |
| [eSign launcher](docs/COMPONENTS.md#nx-kit-esign-launcher) | Signing status and a Sign now button. Opens the signing page and watches the record until it's signed. | `nxkit__esign` |
| [Connect card](docs/COMPONENTS.md#nx-kit-connect-card) | Links the user's account to another app: says what the link allows, opens the app's connect page and watches until the link is made. | `nxkit__connect` |

*Outside service* means the component loads code or data from the internet at run time; see [Outside services](#outside-services).

How the properties work, on every component:

- **Sections.** Data first (which model and fields), then Behaviour, Display and Text.
- **Repeating rows.** Lists such as columns, stages or buttons are entered a row at a time; fill in row 1 and row 2 appears. No text formats to learn.
- **Wording.** Every heading, button and message is a property under Text, so you can rename or translate it.
- **Colours** come from the page's design system. Where a property asks for a colour you pick a role (Primary, Success, Warning, Error, Neutral), so the component follows the theme.
- **Setup messages, not errors.** Until its required properties are set, a component says what it still needs.

## Tables file fields

Nintex Apps 17.14.2 lets apps store files in a Tables **File** column. Upload and listing are built in (the File Upload component and the Table component). Three NX Kit components add to that:

- **File gallery** shows the files as thumbnails or a list with an in-page preview (images, PDFs, text), lets people add and remove files on a record, and in library mode turns a table of documents into a searchable help centre with category chips.

- **Signature pad** can save the signature as a PNG in a file field (cropped, on white, named from a property such as `signature-{date}.png`), on its own or as well as the text field. Signing again can replace the earlier file.
- **Fill from a document** lists the readable documents already in a file field with a Read button, and can attach a document chosen from the device to the field when its values are used.

All three go through the platform's own file service, so there are no tokens or URLs to configure. They need 17.14.2 or later; on an older tenant they show a message instead.

## Outside services

Four components load code or data from the internet at run time. A customer network that blocks these hosts will stop those four components working; the other 25 need nothing outside the tenant.

| Component | Loads from |
| --- | --- |
| Map | MapLibre from `unpkg.com`, map tiles from `tile.openstreetmap.org` |
| Address finder | Address search from `photon.komoot.io` (or LocationIQ, if you give it a key) |
| Barcode scanner | ZXing from `unpkg.com` |
| Fill from a document | PDF.js and Tesseract.js from `unpkg.com`; for photos, the Tesseract engine from `unpkg.com` (`tesseract.js-core`) and its language data from `tessdata.projectnaptha.com` |

The default library addresses are pinned to exact versions and carry [subresource integrity](https://developer.mozilla.org/docs/Web/Security/Subresource_Integrity) hashes, so a browser refuses a file that has been changed on the server. Every address is a property, so you can point a component at your own copy of a library instead (it then loads without a hash, from wherever you put it). PDF.js runs with `isEvalSupported` off.

## Repo layout

| Folder | Contents |
| --- | --- |
| `src/` | Pack source: `runtime.json`, then `<component>.js`, `.schema.js` and `.styles.js` per component, `nxcommon.js` shared helpers, `nxkit.js` entry point |
| `docs/` | Install and user guide, risk dashboard recipe, component reference, the script that generates the reference from the schemas (`node docs/generate-reference.cjs src docs/COMPONENTS.md`), and `reviews/` with the code review reports |
| `build/` | `build-pack.cjs`, which builds `dist/nxkit.zip` from `src/` (see below), `render-install-guide.cjs`, which renders the install guide PDF, and `release-files.cjs`, which assembles `nxkit-all-files.zip` |
| `dist/` | Ready-to-import pack and showcase solution package |
| `showcase/` | Showcase helpers: the sample file generator, the page layout standard ([LAYOUT.md](showcase/LAYOUT.md)) and the script that applied it |
| `design-system/` | Nintex Textura design system |
| `connectors/share-access/` | Xtension definition and icons for Share access |

To regenerate the reference after changing a schema: `node docs/generate-reference.cjs src docs/COMPONENTS.md`.

To render the install guide PDF after changing `docs/INSTALL.md`: `node build/render-install-guide.cjs` (needs Playwright with Chromium). To assemble `nxkit-all-files.zip` once `dist/nxkit.zip` and the showcase package for the current version are in place: `node build/release-files.cjs`.

To build the pack after changing the source: `npm i -g terser`, then `node build/build-pack.cjs`. It writes the runtime bundle into `src/.skuidDist/` (the same format the Extension Editor's Publish makes) and zips `src/` as `dist/nxkit.zip`. Import that zip as described in the install guide.

## Changes

See [CHANGELOG.md](CHANGELOG.md).

## Licence

MIT, see [LICENSE](LICENSE). Use it, change it and share it. It comes as is, with no warranty and no support commitment from Nintex.
