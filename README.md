# NX Kit for Nintex Apps

25 drag-and-drop components for Nintex Apps pages, packaged as one component pack. You drop them onto a page in the composer and set them up in the properties panel. No page code.

They cover the things presales and builders keep hand-coding with inline JavaScript: workflow tasks completed inside the app, process maps, kanban boards, KPI tiles and trend charts, timelines, roadmaps, calendars, maps, signature pads, barcode scanning and more.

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

## What's in a release

Download these from the [latest release](https://github.com/NTX-XT/nxkit/releases/latest), or take `nxkit-all-files.zip`, which has all of them plus the install guide (PDF and Markdown) and the licence. They're also in this repo under `dist/`, `design-system/` and `connectors/`.

| File | What it is | Needed? |
| --- | --- | --- |
| `nxkit.zip` | The component pack: all 25 components. Keep this exact file name (see below) | Yes |
| `nintex-textura-design-system.json` | The Nintex Textura design system (colours, type, the navy side menu) | Optional, for the Textura look |
| `nxkit-showcase-v0.5.1.zip` | Solution package: the NX Kit showcase app, ten sample tables and an approval workflow. One docs page per component, each with a live example | Optional, but the fastest way to learn the kit |
| `nxkit-share-access-connector-v1.2.json` | Xtension for the Share access component's workflow. Works in any region: you pick the region when you create the connection | Only if you use Share access |
| `nxkit-install-guide.pdf` | The install guide, [docs/INSTALL.md](docs/INSTALL.md), as a PDF to hand on | Handy |

## Quick start

1. In your tenant, open **Apps > Files > Component packs (Beta)**, select **Import** and choose `nxkit.zip`. It appears as `nxkit`, active. **Keep the file name exactly `nxkit.zip`**: Import only accepts letters, numbers, dashes and underscores, and quietly does nothing if the name has dots or spaces, for example `nxkit (1).zip` after a second download.
2. Optional: **Apps > Design Systems**, the menu beside Create design system, **Import** the Textura file.
3. Optional: **Solutions > Import** the showcase package, open `https://<your tenant>.nintex.app/nx-kit`, and select **Load sample data** on the Home page. For the approval demo, publish the *NXKit TB - Request approval* workflow; it arrives as a draft.
4. In any page's composer, search the Components pane for a component (try *Kanban*). NX Kit components are listed under Custom Components.

The full guide, including updating and troubleshooting, is in [docs/INSTALL.md](docs/INSTALL.md). Every property of every component is in [docs/COMPONENTS.md](docs/COMPONENTS.md).

## Requirements

- A Nintex Automation Cloud tenant with Nintex Apps, and the **Component packs (Beta)** tab turned on under Apps > Files. If you don't see the tab, the feature isn't enabled on that tenant yet, so check before you promise a demo.
- An account that can import component packs and solutions (a tenant admin can).
- Pages built on API version 2 (Ink). That's the default for new Apps pages.

The pack has no references to any particular tenant. Components read data through the two connections every tenant already has, Tables (`Nintex_Data`) and Workflow (`ntx__Automation`), and every model, field and workflow is chosen in the properties panel.

## Components

| Group | Components |
| --- | --- |
| Work and tasks | Workflow task panel, Stage tracker, Kanban board, Action bar, SLA countdown, Process map |
| Data display | KPI tile, Trend chart, Chip filter, Timeline, Roadmap, Event calendar, Map, Address finder, People, Rating, Progress ring |
| Forms and capture | Signature pad, Barcode scanner, Fill from a document |
| Collaboration | Comments thread, Share access |
| Integrations and AI | AI suggestion card, eSign launcher, Connect card |

How the properties work, on every component:

- **Sections.** Data first (which model and fields), then Behaviour, Display and Text.
- **Repeating rows.** Lists such as columns, stages or buttons are entered a row at a time; fill in row 1 and row 2 appears. No text formats to learn.
- **Wording.** Every heading, button and message is a property under Text, so you can rename or translate it.
- **Colours** come from the page's design system. Where a property asks for a colour you pick a role (Primary, Success, Warning, Error, Neutral), so the component follows the theme.
- **Setup messages, not errors.** Until its required properties are set, a component says what it still needs.

## Outside services

Four components load code or data from the internet at run time. A customer network that blocks these hosts will stop those four components working; the other 21 need nothing outside the tenant.

| Component | Loads from |
| --- | --- |
| Map | MapLibre from `unpkg.com`, map tiles from `tile.openstreetmap.org` |
| Address finder | Address search from `photon.komoot.io` (or LocationIQ, if you give it a key) |
| Barcode scanner | ZXing from `unpkg.com` |
| Fill from a document | PDF.js and Tesseract.js from `unpkg.com` |

## Repo layout

| Folder | Contents |
| --- | --- |
| `src/` | Pack source: `runtime.json`, then `<component>.js`, `.schema.js` and `.styles.js` per component, `nxcommon.js` shared helpers, `nxkit.js` entry point |
| `docs/` | Install and user guide, component reference, and the script that generates the reference from the schemas |
| `dist/` | Ready-to-import pack and showcase solution package |
| `design-system/` | Nintex Textura design system |
| `connectors/share-access/` | Xtension definition and icons for Share access |

To regenerate the reference after changing a schema: `node docs/generate-reference.cjs src docs/COMPONENTS.md`.

## Changes

See [CHANGELOG.md](CHANGELOG.md).

## Licence

MIT, see [LICENSE](LICENSE). Use it, change it and share it. It comes as is, with no warranty and no support commitment from Nintex.
