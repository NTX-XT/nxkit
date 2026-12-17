# NX Kit for Nintex Apps

NX Kit is a component pack with 36 drag-and-drop components for Nintex Apps pages. You add a component to a page in the composer. Then you configure it in the properties panel. You do not write page code.

The components replace the inline JavaScript that presales staff and builders often write. They include workflow tasks in the app, process maps, kanban boards, KPI tiles and trend charts. They also include waterfalls, scoring tables, 2x2 matrices, Mekko charts, funnels, benchmark bars, risk heat maps, heat tables and treemaps. Other components show timelines, roadmaps, Gantt charts, calendars and maps, and there are a signature pad, a barcode scanner and more.

> **Caution:** Test NX Kit in your tenant before you show it to a customer. NX Kit is a beta that the Nintex partner team made for demos and proofs of concept. It is not a supported Nintex product. Report problems as [GitHub issues](https://github.com/NTX-XT/nxkit/issues).

> **Caution:** NX Kit uses the Custom Components feature of Nintex Apps (component packs), which is in Beta. Beta features can change or be removed. Do not make a long-lived or production app depend on NX Kit without a plan to replace the components.

## What it looks like

The release includes the showcase app. The app has one page for each component, with live sample data for a fictional company.

| | |
| --- | --- |
| ![Showcase home](docs/images/showcase-home.jpg) | ![Kanban board](docs/images/kanban-board.jpg) |
| **Showcase home.** Each component has a page with a live example and configuration notes. | **Kanban board.** You drag cards between status columns. The board has allowed moves and work-in-progress limits. |
| ![KPI tiles and trend chart](docs/images/dashboard-tiles-and-charts.jpg) | ![Roadmap](docs/images/roadmap.jpg) |
| **KPI tiles, trend chart and chip filter.** The chips filter all the tiles and charts on the page. | **Roadmap.** The roadmap shows lanes, periods and a today marker. It has thirteen themes. |
| ![Map](docs/images/map.jpg) | ![Properties panel](docs/images/properties-panel.jpg) |
| **Map.** The map shows records as points, with a colour for each status. It uses OpenStreetMap tiles. | **Properties panel.** You configure all properties here. You enter lists, such as the board columns, one row at a time. |
| ![File gallery](docs/images/gallery.jpg) | |
| **File gallery.** The gallery shows the files on a record with thumbnails and a preview. It also makes a help centre with a search box from a table with a file column. | |
| ![Risk heat map](docs/images/risk-heat-map.jpg) | ![Heat table and treemap](docs/images/heat-table-and-treemap.jpg) |
| **Risk heat map.** The risk matrix shows scores, an appetite line and group chips. The plot style shows the movement of each risk from inherent to residual. | **Heat table and treemap.** The heat table shows site by category, coloured by the average residual score. The treemap uses the residual score for size and colour. |
| ![Scoring table](docs/images/scoring-table.jpg) | ![2x2 matrix](docs/images/2x2-matrix.jpg) |
| **Scoring table.** The table scores vendors against weighted criteria with Harvey balls. It shows a weighted score and a recommended option. | **2x2 matrix.** The matrix shows improvement ideas by impact and effort. The bubble size is the value, the colour is the lane, and the Quick wins quadrant has a highlight. |
| ![Gantt chart](docs/images/gantt-chart.jpg) | ![Mekko chart](docs/images/mekko-chart.jpg) |
| **Gantt chart.** This is the Gantt layout of the Roadmap. It shows workstreams, percent complete, dependency arrows, milestones and a today line. | **Mekko chart.** The chart shows request spend by site and category. The column width is the share of the site, and the segments show the category mix. |
| ![Waterfall chart](docs/images/waterfall-chart.jpg) | |
| **Waterfall chart.** The chart goes from the total inherent risk score to the total residual risk score, with one step for each category. | |

## What's in a release

Download the files from the [latest release](https://github.com/NTX-XT/nxkit/releases/latest). Or download `nxkit-all-files.zip`, which has all the files, the install guide (PDF and Markdown) and the licence. The files are also in this repo, in `dist/`, `design-system/` and `connectors/`.

| File | Description | Necessary? |
| --- | --- | --- |
| `nxkit.zip` | The component pack with all 36 components. Keep this file name exactly (see [Quick start](#quick-start)). | Yes |
| `nintex-textura-design-system.json` | The Nintex Textura design system: colours, type and the navy side menu. | Optional, for the Textura look |
| `nxkit-showcase-v0.9.2.zip` | A solution package with the NX Kit showcase app and fifteen sample tables with sample files. Each component has a docs page with a live example. | Optional. It is the fastest way to learn the kit. |
| `nxkit-share-access-connector-v1.2.json` | The Xtension for the workflow of the Share access component. It works in all regions, because you select the region when you create the connection. | Only for Share access |
| `nxkit-install-guide.pdf` | The install guide, [docs/INSTALL.md](docs/INSTALL.md), as a PDF that you can give to other persons. | Optional |

## Quick start

> **Caution:** Keep the file name exactly `nxkit.zip`. Import accepts only letters, numbers, dashes and underscores. If the name has dots or spaces, Import does nothing and shows no error. For example, a second download can get the name `nxkit (1).zip`.

1. In your tenant, open **Apps > Files > Component packs (Beta)**.
2. Select **Import** and select `nxkit.zip`. The pack shows as `nxkit`, active.
3. Optional: open **Apps > Design Systems**. Open the menu beside **Create design system**, select **Import** and select the Textura file.
4. Optional: open **Solutions**, select **Import** and select the showcase package.
5. Optional: open `https://<your tenant>.nintex.app/nx-kit`. On the Home page, select **Load sample data**.
6. In the composer of a page, search the Components pane for a component, for example *Kanban*. The NX Kit components are under **Custom Components**.

**Note:** The **Start approval** button of the Action bar needs your own approval workflow. The package does not include one. The install guide tells how to build it.

More information:

- For the full guide, with updates and problems, see [docs/INSTALL.md](docs/INSTALL.md).
- If you upgrade from 0.8.0, see [Upgrading from 0.8.0 to 0.9.0](docs/INSTALL.md#upgrading-from-080-to-090).
- For all the properties of all the components, see [docs/COMPONENTS.md](docs/COMPONENTS.md).
- To make a risk dashboard from your risk table, see [docs/RISK-DASHBOARD.md](docs/RISK-DASHBOARD.md).

## Requirements

- A Nintex Automation Cloud tenant with Nintex Apps. The **Component packs (Beta)** tab must be enabled under **Apps > Files**. If the tab does not show, the feature is not enabled on the tenant. Make sure that the tab shows before you agree to a demo.
- An account that can import component packs and solutions. A tenant admin can do this.
- Pages on API version 2 (Ink). This is the default for new Apps pages. NX Kit works in the composer and in the newer Page Designer.
- Nintex Apps 17.14.2 or later, for the file field options in Signature pad and Fill from a document.

The pack has no references to a specific tenant. The components read data through two connections that all tenants have: Tables (`Nintex_Data`) and Workflow (`ntx__Automation`). You select all models, fields and workflows in the properties panel.

## Components

There are 36 components. In the composer, they are under **Custom Components**. Search for a component by its name. The [component reference](docs/COMPONENTS.md) gives all the properties of each component.

The showcase app has a live example of each component. This includes the consulting-style charts from 0.9.0: Waterfall, Scoring table, 2x2 matrix, Mekko, Funnel, Benchmark bars, Insight card and the Gantt layout of the Roadmap. To make a risk dashboard from your risk table, use the [recipe](docs/RISK-DASHBOARD.md).

### Work and tasks

| Component | Description | Tag |
| --- | --- | --- |
| [Workflow task panel](docs/COMPONENTS.md#nx-kit---workflow-task-panel) | Shows the tasks of the signed-in user for one workflow, completes them in the app with outcome buttons, and opens the next task. | `nxkit__taskpanel` |
| [Stage tracker](docs/COMPONENTS.md#nx-kit---stage-tracker) | Shows the stage of a record in its process, with dates and people from its history and a target for each stage. | `nxkit__stages` |
| [Kanban board](docs/COMPONENTS.md#nx-kit---kanban-board) | Shows cards in status columns that you drag or move with a menu, with allowed moves, work-in-progress limits, badges and a save on move. | `nxkit__kanban` |
| [Action bar](docs/COMPONENTS.md#nx-kit---action-bar) | Shows buttons that run action sequences, start workflows or open links, and hides them from people who cannot edit the record. | `nxkit__actions` |
| [SLA countdown](docs/COMPONENTS.md#nx-kit---sla-countdown) | Shows due in, overdue, met or breached as a badge, a progress bar or a list of the most urgent records. | `nxkit__sla` |
| [Process map](docs/COMPONENTS.md#nx-kit---process-map) | Shows a process from JSON as swimlanes or steps, with objective, triggers and targets, in the page or in a side panel. | `nxkit__processmap` |

### Data display

| Component | Description | Tag |
| --- | --- | --- |
| [KPI tile](docs/COMPONENTS.md#nx-kit---kpi-tile) | Shows a count or sum from a model, such as overdue records, with the change from the previous period and a target colour. | `nxkit__kpi` |
| [Trend chart](docs/COMPONENTS.md#nx-kit---trend-chart) | Shows weekly, monthly or quarterly trends from a model as line, bar, stacked, area or combo charts, with target lines and growth arrows. | `nxkit__trend` |
| [Chip filter](docs/COMPONENTS.md#nx-kit---chip-filter) | Shows a chip with a row count for each value of a field, and filters up to five models on the page. | `nxkit__chips` |
| [Risk heat map](docs/COMPONENTS.md#nx-kit---risk-heat-map) | Shows a likelihood by impact risk matrix in count, score or plot style, with an appetite line, group chips and inherent to residual movement. | `nxkit__heatmap` |
| [Heat table](docs/COMPONENTS.md#nx-kit---heat-table) | Colours a grid of model rows as a matrix, a cohort triangle or a calendar, and can filter a table when you select a cell. | `nxkit__heattable` |
| [Treemap](docs/COMPONENTS.md#nx-kit---treemap) | Shows rectangles sized by one measure and coloured by another, in up to two group levels, with zoom and a filter on click. | `nxkit__treemap` |
| [Waterfall chart](docs/COMPONENTS.md#nx-kit---waterfall-chart) | Shows how a start value goes to an end value through increases and decreases, or how parts make a total. | `nxkit__waterfall` |
| [Benchmark bars](docs/COMPONENTS.md#nx-kit---benchmark-bars) | Shows ranked horizontal bars that compare one item with its peers, with average, median and target lines and the gap to the average. | `nxkit__benchmark` |
| [Mekko chart](docs/COMPONENTS.md#nx-kit---mekko-chart) | Shows a Marimekko chart, where the column width is the share of the total and the segment height is the share of the column. | `nxkit__mekko` |
| [Funnel](docs/COMPONENTS.md#nx-kit---funnel) | Shows up to 10 stages from a status field as a funnel, with conversion and drop-off between stages and lost statuses at the side. | `nxkit__funnel` |
| [2x2 matrix](docs/COMPONENTS.md#nx-kit---2x2-matrix) | Shows one bubble for each row, placed by two number fields and sized by a third, in four named quadrants. | `nxkit__quadrant` |
| [Scoring table](docs/COMPONENTS.md#nx-kit---scoring-table) | Compares options against up to 10 weighted criteria with Harvey balls, and shows a weighted total and a recommended option. | `nxkit__scorecard` |
| [Insight card](docs/COMPONENTS.md#nx-kit---insight-card) | Shows a sentence with up to four live figures from page models, with an optional big figure, status chip, trend and source line. | `nxkit__insight` |
| [Timeline](docs/COMPONENTS.md#nx-kit---timeline) | Shows workflow and task history, or other dated records, in five layouts: vertical rail, alternating, cards, compact list and horizontal strip. | `nxkit__timeline` |
| [Roadmap](docs/COMPONENTS.md#nx-kit---roadmap) | Shows items by dates or in columns such as Now, Next and Later, with history and Gantt layouts and thirteen themes. | `nxkit__roadmap` |
| [Calendar](docs/COMPONENTS.md#nx-kit---calendar) | Shows dated records in month, week, day and agenda views, where you can drag an event to a new date. | `nxkit__calendar` |
| [Map](docs/COMPONENTS.md#nx-kit---map) | Shows records as points or as a heat map on OpenStreetMap tiles, with popups, grouped points and a filter on click. *Outside service.* | `nxkit__map` |
| [Address finder](docs/COMPONENTS.md#nx-kit---address-finder) | Shows an address search box and saves the address, coordinates, suburb, state, postcode and country to the record. *Outside service.* | `nxkit__address` |
| [People](docs/COMPONENTS.md#nx-kit---people) | Shows the people on a record, or one person for each row, as an avatar stack, a list with roles or chips, with email links. | `nxkit__people` |
| [Rating](docs/COMPONENTS.md#nx-kit---rating) | Collects a rating of a record with stars, hearts or circles, or shows the average of the rows with a bar for each score. | `nxkit__rating` |
| [Progress ring](docs/COMPONENTS.md#nx-kit---progress-ring) | Shows progress as a ring, gauge or bar, with threshold colours, for a field against a target, done rows or a row count. | `nxkit__progress` |
| [File gallery](docs/COMPONENTS.md#nx-kit---file-gallery) | Shows the files in a Tables file field with a preview and add or remove, or as a searchable library (Apps 17.14.2 or later). | `nxkit__gallery` |

### Forms and capture

| Component | Description | Tag |
| --- | --- | --- |
| [Signature pad](docs/COMPONENTS.md#nx-kit---signature-pad) | Saves a signature from a finger, pen or mouse, with the name and time, to the record as text, a PNG file or both. | `nxkit__signature` |
| [Barcode scanner](docs/COMPONENTS.md#nx-kit---barcode-scanner) | Reads a barcode or QR code (camera, photo or typed), then finds a record or does an action, with a stocktake mode. *Outside service.* | `nxkit__scanner` |
| [Fill from a document](docs/COMPONENTS.md#nx-kit---fill-from-a-document) | Reads a PDF, photo, pasted text or a file on the record, and shows the found values for you to accept one at a time. *Outside service.* | `nxkit__docfill` |

### Collaboration

| Component | Description | Tag |
| --- | --- | --- |
| [Comments thread](docs/COMPONENTS.md#nx-kit---comments-thread) | Shows comments on a record with replies and @mentions, where people can edit or delete their own comments. | `nxkit__comments` |
| [Share access](docs/COMPONENTS.md#nx-kit---share-access) | Starts your workflow, which gives a colleague access to a page and sends the link, through the Share Access connector. | `nxkit__share` |

### Integrations and AI

| Component | Description | Tag |
| --- | --- | --- |
| [AI suggestion card](docs/COMPONENTS.md#nx-kit---ai-suggestion-card) | Shows an AI result on a record with confidence, reasoning and an alternative, and changes nothing until a person accepts it. | `nxkit__aisuggest` |
| [eSign launcher](docs/COMPONENTS.md#nx-kit---esign-launcher) | Shows the signing status and a Sign now button, opens the signing page and monitors the record until it is signed. | `nxkit__esign` |
| [Connect card](docs/COMPONENTS.md#nx-kit---connect-card) | Connects the account of the user to another app, tells what the connection allows, and monitors the connect page until the connection is made. | `nxkit__connect` |

*Outside service* means that the component loads code or data from the internet at run time. See [Outside services](#outside-services).

The properties of all components work in the same way:

- **Sections.** The properties are in sections: Data (the model and fields) first, then Behaviour, Display and Text.
- **Row lists.** You enter lists, such as columns, stages or buttons, one row at a time. When you fill in row 1, row 2 shows. You do not use special text formats.
- **Text.** Each heading, button and message is a property under Text. You can change or translate it there.
- **Colours.** The colours come from the design system of the page. If a property asks for a colour, select a role (Primary, Success, Warning, Error or Neutral). The component then follows the theme.
- **Configuration messages.** Until you set the required properties, a component tells you what it needs. It does not show an error.

## Tables file fields

Nintex Apps 17.14.2 and later can keep files in a Tables **File** column. The File Upload component uploads the files, and the Table component shows them. Three NX Kit components also use file fields:

- **File gallery** shows the files as thumbnails or a list, with a preview in the page for images, PDFs and text. People can add and remove files on a record. In library mode, the gallery makes a table of documents into a help centre with a search box and category chips.
- **Signature pad** can save the signature as a PNG in a file field, with or without the text field. The PNG is cropped, on white, and gets its name from a property such as `signature-{date}.png`. A new signature can replace the earlier file.
- **Fill from a document** shows the readable documents in a file field with a **Read** button. It can also attach a document from the device to the field when you use its values.

The three components use the file service of the platform, so you do not configure tokens or URLs. They need 17.14.2 or later. On an older tenant, they show a message.

## Outside services

Four components load code or data from the internet at run time. If a customer network blocks these hosts, these four components do not work. The other 32 components need nothing outside the tenant.

| Component | Loads from |
| --- | --- |
| Map | MapLibre from `unpkg.com`, map tiles from `tile.openstreetmap.org` |
| Address finder | Address search from `photon.komoot.io` (or LocationIQ, if you give it a key) |
| Barcode scanner | ZXing from `unpkg.com` |
| Fill from a document | PDF.js and Tesseract.js from `unpkg.com`. For photos, the Tesseract engine from `unpkg.com` (`tesseract.js-core`) and its language data from `tessdata.projectnaptha.com` |

The default library addresses have exact versions and [subresource integrity](https://developer.mozilla.org/docs/Web/Security/Subresource_Integrity) hashes. Thus, a browser refuses a file that was changed on the server. Each address is a property, so you can use your own copy of a library. Your own copy loads without a hash. PDF.js runs with `isEvalSupported` off.

## Repo layout

| Folder | Contents |
| --- | --- |
| `src/` | The pack source: `runtime.json`, then `<component>.js`, `.schema.js` and `.styles.js` for each component, `nxcommon.js` (shared helpers) and `nxkit.js` (entry point). |
| `docs/` | The install and user guide, the risk dashboard recipe, the component reference, `generate-reference.cjs` (makes the reference from the schemas) and `reviews/` (code review reports). |
| `build/` | `build-pack.cjs` (makes `dist/nxkit.zip` from `src/`), `render-install-guide.cjs` (makes the install guide PDF) and `release-files.cjs` (makes `nxkit-all-files.zip`). |
| `dist/` | The pack and the showcase solution package, ready to import. |
| `showcase/` | Showcase helpers: the sample file generator, the page layout standard ([LAYOUT.md](showcase/LAYOUT.md)) and the script that applied it. |
| `design-system/` | The Nintex Textura design system. |
| `connectors/share-access/` | The Xtension definition and icons for Share access. |

To make the component reference again after you change a schema, run `node docs/generate-reference.cjs src docs/COMPONENTS.md`.

To make the install guide PDF after you change `docs/INSTALL.md`, run `node build/render-install-guide.cjs`. This script needs Playwright with Chromium.

To make `nxkit-all-files.zip`, do these steps:

1. Make sure that `dist/` contains `nxkit.zip` and the showcase package for the current version.
2. Run `node build/release-files.cjs`.

To build the pack after you change the source, do these steps:

1. Run `npm i -g terser`.
2. Run `node build/build-pack.cjs`.
3. Import `dist/nxkit.zip` as the install guide tells.

The build script writes the runtime bundle into `src/.skuidDist/`. This is the same format that Publish in the Extension Editor makes. The script then zips `src/` as `dist/nxkit.zip`.

## Changes

See [CHANGELOG.md](CHANGELOG.md).

## Licence

NX Kit has the MIT licence. See [LICENSE](LICENSE). You can use, change and share NX Kit. It comes as is, with no warranty and no support commitment from Nintex.
