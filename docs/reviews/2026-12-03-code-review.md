# NX Kit 0.8.0: independent code review, 3 December 2026

An agent that hadn't written any of the code reviewed the whole pack (29 components, about 13,800 lines, and the build scripts) for correctness, data safety, security, robustness, accessibility and the kit's own rules. Its report follows, unchanged, after this status note.

## Status after the fixes (commit c11efee, tested on the master tenant)

| Finding | Status |
| --- | --- |
| C1 Gallery previews could run an uploaded file as a page | Fixed: forced safe types, SVG and HTML download only |
| H1 Action bar links from record data | Fixed: scheme check, values mid-link URL-encoded |
| H2 eSign signing link | Fixed: scheme check, opener cut |
| H3 Share access trusts values sent from the browser | Documented: the workflow must map levels to groups itself (connector README) |
| H4 Libraries from unpkg with no integrity check | Fixed: integrity hashes on the default addresses, pinned Tesseract hosts |
| H5 Timestamps on the wrong day | Fixed in the shared helper and the task panel |
| H6 Treemap stops redrawing | Fixed: keyed labels, tiles keyed by record id |
| H7 Task panel refresh wipes unsaved edits | Fixed for the task panel; the short polls in eSign, connect card and fill from a document run only while waiting on a workflow the user started |
| M1, M2, M3 Double submits | Fixed |
| M8 Heat map CSV formulas | Fixed |
| M11 PDF.js CVE-2024-4367 | Mitigated: `isEvalSupported` off |
| M14 Timeline, roadmap, process map links | Fixed |
| Other medium and low findings | Open (filters left on shared models after unmount, map WebGL contexts, camera left on if the scanner unmounts during the permission prompt, keyboard gaps, gallery library fetching, AI suggestion "Saved" on a failed save, and the low list) |

---

# NX Kit 0.8.0 – independent code review

Repo: `/home/claude/ntx-xt/nxkit`, branch `release/0.8.0` (HEAD `6511adc`). Read-only review: nothing in the repo, website or tenant was changed. The build was run only on a copy in the scratchpad.

Reproductions were run with Node 22 (and maquette 3.6.0 + jsdom installed in the scratchpad, not the repo). Scripts: `/tmp/claude-0/-home-claude/c55a1664-8650-5817-b66d-a1617ff0394e/scratchpad/nxkit-review/mq/t1.js` (maquette) and `/tmp/claude-0/-home-claude/c55a1664-8650-5817-b66d-a1617ff0394e/scratchpad/nxkit-review/t2.js` (dates, KPI, CSV), run with `TZ=Australia/Melbourne` and `TZ=America/Los_Angeles`.

CONFIRMED = traced through the actual lines (and reproduced where marked). PLAUSIBLE = likely, but depends on platform behaviour I could not run (Skuid runtime, Nintex file service, browser specifics).

---

## Summary

**Verdict: not fit to publish as a public download yet.** The component logic is generally careful (keyed rendering, guarded empty states, text properties everywhere, a well-built heat table), and the shipped zip matches the source. But a customer's security reviewer would stop on several issues: one stored-XSS path through file preview, two more `javascript:` URL paths from record data, a share-access design that trusts a group id sent from the browser to an admin-scoped connection, and four components that inject unpinned-by-hash third-party scripts from unpkg into the tenant origin. There is also a systematic one-day date error for timestamp fields, and one component (treemap) that reproducibly stops repainting.

Fixing the Critical and High items is a few days of work; most fixes are small and local (scheme allow-lists, forced blob types, SRI or self-hosting, a re-entry guard, keys on two spans, local-date parsing).

**Top 5**
1. **C1** Gallery previews uploaded files as same-origin blob URLs (PDF iframe, "Open in new tab" for HTML/SVG/XML text): stored XSS from any user who can upload a file.
2. **H3** Share access sends the group id and the requester identity from the browser to a workflow that holds a tenant-wide user and group management connection; nothing tells builders to allow-list the group, so any user can ask to be put in any group.
3. **H1/H2** Action bar links and the eSign "Sign now" button navigate to URLs built from record data without a scheme check (`javascript:` executes in the page).
4. **H4** MapLibre, ZXing, pdf.js and Tesseract are loaded at run time from unpkg (Tesseract also pulls from jsDelivr and its data host) with no SRI, in the tenant origin, with the user's session.
5. **H5** `nxcommon.toDay` takes the UTC calendar day of ISO timestamps, so KPI, trend, SLA, kanban "late", heat table buckets and others put records on the wrong day near midnight UTC (every morning before 10–11 am in Australia).

---

## Findings (most severe first)

### C1 – Critical – CONFIRMED (code path; exploitability depends on the file service returning the uploaded content type, PLAUSIBLE but likely)
**gallery.js:21-27, 88-96, 273, 288** – uploaded files are rendered as same-origin blob URLs.

`kindOf` treats a file as `pdf` when its *name* ends in `.pdf`, as `text` for any `text/*` type (including `text/html`), and as `image` for `.svg`/`image/svg+xml`. The blob from `fileGet` keeps the type the service returns. Then:
- PDF preview: `h("iframe", { src: b.url })` – a blob iframe is same-origin with the page.
- "Open in new tab" (`window.open(b.url, "_blank", "noopener")`) for `pdf`, `image` and `text` kinds – a top-level blob document runs with the page's origin.

Failure scenario: a user with upload rights on any record (the gallery's own drop zone accepts any file) uploads `invoice.pdf` with type `text/html`, or `diagram.svg` containing `<script>`, or `notes.html`. A colleague opens the preview (PDF case, script runs immediately) or clicks Open in new tab (SVG/HTML case). The script runs in the Apps tenant origin as that colleague and can call every data source they can.

Fix: never hand a stored file's own type to the browser. Re-wrap with a forced, safe type and sandbox the frame; drop new-tab for active types.
```js
const SAFE = { pdf: "application/pdf", image: null, text: "text/plain" };
// in ensure():
const forced = k === "pdf" ? "application/pdf" : k === "text" ? "text/plain;charset=utf-8"
  : (k === "image" && /svg/i.test(x.contentType + x.name)) ? null : b.type;
const blob = forced ? new Blob([b], { type: forced }) : null; // null: no inline preview (e.g. SVG)
// pdf preview:
h("iframe", { src: url, sandbox: "", title: x.name })   // or render PDFs with pdf.js to canvas
// "Open in new tab": only for pdf (forced type) and raster images; never svg/html/xml.
```
Also treat `.svg` as a plain file (icon + download), and set `a.download` for downloads only.

### H1 – High – CONFIRMED
**actions.js:24-29, 118, 131** – link buttons navigate to unencoded, unchecked URLs.

`merge()` substitutes raw record values into the target, then `window.location.href = target` (or `window.open`). With a target of `{Website}` (a natural configuration) and a record whose Website is `javascript:fetch('/…')`, clicking the button runs that script in the page. Values with `&`, `#` or spaces also corrupt query strings.

Fix: URL-encode substituted values (as kanban, SLA and calendar already do), and refuse anything that is not `http:`, `https:`, `mailto:` or relative.
```js
function safeUrl(u) { try { const p = new URL(u, location.href); return /^(https?:|mailto:)$/.test(p.protocol) ? p.href : null; } catch (e) { return null; } }
```

### H2 – High – CONFIRMED (code); exploitation PLAUSIBLE in all browsers
**esign.js:71, 98, 150, 154** – the signing link comes from a record field and is opened with `window.open(link, "nxkit-esign", "popup=…")` (no `noopener`, no scheme check) and also used as `href`.

Scenario: anyone who can edit the link field (often a plain text column) sets it to `javascript:…`; the next person who clicks Sign now runs it with access to `window.opener`. Fix: `safeUrl()` as in H1, and pass `noopener` (keep the polling, which does not need the window handle except for the popup-blocked check: use the return value before adding `noopener`, or detect blocking with a `try` on a named blank window first).

### H3 – High – CONFIRMED (design, from component code and connector)
**share.js:102-113; connectors/share-access/nxkit-share-access-connector-v1.2.json; connectors/share-access/README.md** – browser-supplied group id and requester identity drive an admin-scoped connection.

The component puts `level.value` (the group id from the builder's level slots), `requestedBy` (the email from `userInfo`) and the invitee email into start variables of a component workflow. The connector's connection is a client app with `nc:user:manage` and `nc:group:manage` across the tenant. A component workflow can be started by any user who can call `start_a_specific_component_workflow`, with any variables. The code comment says only the *domain* check must be repeated in the workflow; the connector README and COMPONENTS.md say nothing about validating the group or the requester.

Scenario: a Participant opens dev tools, starts the share workflow with `se_group=<id of an admin or finance app group>` and `se_email=<their own address>` (or a partner's), and the workflow, built as documented, adds them to that group. `requestedBy` can also be forged in the share log.

Fix: document (and show in the showcase workflow, if you ship one) that the workflow must (1) map the *label* to a group id from its own allow-list instead of trusting the id, (2) re-check the domain, (3) take the requester from the workflow's initiator, not a start variable, and (4) optionally require approval. Better still, send only the level label from the browser.

### H4 – High – CONFIRMED
**map.js:36-46, 381; scanner.js:22-34; docfill.js:32-43, 109-117; defaults in map.schema.js:93-94, scanner.schema.js:38, docfill.schema.js:62-64** – run-time third-party scripts with no integrity check.

Scripts are injected with `document.createElement("script")` from unpkg.com (versions pinned, no `integrity`, no `crossorigin`), and run in the tenant origin with the user's session. Tesseract.js 5 then loads its worker and WASM core from cdn.jsdelivr.net and language data from its own data host by default (PLAUSIBLE, per tesseract.js 5 defaults; not visible in this code and not in the README). The URLs are ordinary text properties, so any page builder can point them anywhere. A compromise of unpkg (or of a builder's account) becomes full account takeover for every user who opens the page. Most customer CSPs will also block these hosts, and MapLibre and Tesseract need `worker-src blob:`.

Fix: ship the libraries as static resources in the pack (or document self-hosting as the default), add SRI for any CDN fallback, and set Tesseract's `workerPath`, `corePath` and `langPath` explicitly.
```js
el.src = url; el.integrity = "sha384-…"; el.crossOrigin = "anonymous";
```

### H5 – High – CONFIRMED (reproduced)
**nxcommon.js:105-111 (`toDay`)**, used by kpi, trend, sla, kanban (late flag), heattable (all date buckets, cohort, calendar), connect, share; plus **taskpanel.js:90-97 (`dueLabel`)**.

`toDay("2026-11-30T22:00:00.000Z")` matches the `YYYY-MM-DD` prefix and returns 30 November, but that instant is 1 December 9 am in Melbourne. Reproduced (`t2.js`): in `Australia/Melbourne`, `toDay` gives Mon 30 Nov while the local date is Tue 1 Dec. Every timestamp before 10–11 am local in Australia lands on the previous day (US evenings land on the next day): monthly trends move records created on the morning of the 1st into the previous month, "opened in the last N days" and "overdue" shift by a day, heat-table calendars and cohorts misplace rows.

`taskpanel.dueLabel` has the opposite bug: `new Date("2026-12-03")` is UTC midnight, so in `America/Los_Angeles` a task due today shows "Overdue by 1 day" (reproduced: days = -1).

Fix: only treat a *date-only* string as a calendar day; parse anything with a time as an instant and take its local date.
```js
function toDay(v) {
  if (v == null || v === "") return null;
  if (v instanceof Date) return new Date(v.getFullYear(), v.getMonth(), v.getDate());
  const s = String(v), m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
  if (m) return new Date(+m[1], +m[2] - 1, +m[3]);
  const d = new Date(s); return isNaN(d) ? null : new Date(d.getFullYear(), d.getMonth(), d.getDate());
}
```
and use `nx.toDay` in `taskpanel.dueLabel`.

### H6 – High – CONFIRMED (reproduced with maquette 3.6.0)
**treemap.js:351-354, 399** – unkeyed sibling spans.

`labelWords` emits `h("span", { class: "nx-tm-lw" }, [w])` with no key, separated by text nodes. When the tile keeps its key but the label's word count changes, maquette throws `span had a span child added, but there is now more than one. You must add unique key properties…` (reproduced in `mq/t1.js`). Leaf ids in rows mode are `…row<index>`, so any requery that reorders rows (a chip filter, a save elsewhere) gives tile `row5` a different label. Per the project's own note in `nxcommon.redraw`, the throw stops the component repainting until the page reloads. The parent `h("span", { class: "nx-tm-lt" })` is also unkeyed.

Fix: `out.push(h("span", { key: "w" + i, class: "nx-tm-lw" }, [w]))`, key the text-wrapping span, and preferably key leaves by the row's `_id` instead of its index.

### H7 – High – PLAUSIBLE (depends on `updateData()` discarding unsaved changes, which is Skuid's documented behaviour as I understand it)
**taskpanel.js:117-129; esign.js:84-92; connect.js:93-99; share.js:76-87; docfill.js:162-172** – background requeries of models the user may be editing.

The task panel requeries the task model *and the record model* every `pollSeconds` (default **60**) and 1.5 s after mount. The record model is, by design, the business record the page shows, often bound to a form. A user who spends more than a minute editing that form loses their edits (or the form re-renders under them). eSign, connect and docfill poll the record model every 4-5 s while waiting.

Fix: never requery a model with pending changes (`if (m.hasChanged) skip`), default `pollSeconds` to 0, and for the record model only reload when a *new* task arrives.

### M1 – Medium – CONFIRMED
**taskpanel.js:195-199** – double-complete. `busy` is a `const` captured at render; `doComplete` checks that, not `st.busy`. Two clicks in the same frame (before the scheduled redraw disables the buttons) call `complete_a_task` twice: the second fails and replaces the success message with an error, or completes a second assignment. Fix: `if (!outcome || st.busy) return;`.

### M2 – Medium – CONFIRMED
**signature.js:231-262** – double-sign. `ready` is captured at render. A double click on Sign runs `sign()` twice; with a file field each run uploads a PNG (two files on the record, the first orphaned if replace is on), and both runs save. Fix: check and set `st.busy` at the top of `sign()` before any `await`.

### M3 – Medium – CONFIRMED
**esign.js:103-120; docfill.js:139-174; connect.js (disconnect confirm, ~line 131)** – no re-entry guard. `prepare()` and docfill `run()` don't check their phase; a double click starts the prepare workflow twice (two signing envelopes, two emails to the signer) or the extraction workflow twice (double AI cost, two saves). Fix: `if (st.phase === "waitlink") return;` / `if (st.phase !== "ready") return;` at the top.

### M4 – Medium – PLAUSIBLE
**docfill.js:148** and every `m.save()` call (kanban.js:112, comments.js:81/95/101, rating.js:85, address.js:114, signature.js:262, calendar.js:115, gallery.js:118, actions.js:135, scanner.js:108) – `model.save()` saves *all* pending changes on the model, not just the component's. Docfill is the sharpest case: clicking Extract clears the result field and saves the record model before anything else, so half-finished edits in a form on the same model are committed without the user pressing Save. On a failed save, kanban/signature/calendar revert only their own field. Fix: in docfill, don't save to clear the result (detect the new result by a timestamp or request id instead); elsewhere, document it, or check `m.hasChanged` beyond the component's own row/fields before auto-saving and fall back to "unsaved" mode.

### M5 – Medium – CONFIRMED
**chips.js:66; map.js:105; heatmap.js:208; heattable.js:343; treemap.js:233; scanner.js:72** – filter conditions outlive the component. `destroy()` only unsubscribes; the `nxkit_*` conditions stay active on the target model. Scenario: a heat map in a tab, drawer or popup filters the page's main table to one cell; the user closes the drawer; the table stays filtered with no visible chip or Clear button. Fix: in `destroy`, deactivate `st.applied` and requery once.

### M6 – Medium – CONFIRMED
**map.js:370-394, 476-484** – a new MapLibre instance per container without removing the old one. `build` creates a new `gl.Map` whenever the container element changes and never calls `remove()` on the previous `st.map`. With Show list on, the wrapper key flips between `split` and `single` when the model goes to zero rows and back (any chip filter), so each round trip leaks a map, its WebGL context and its window listeners; after about 16 the browser drops contexts and maps go blank. Fix: `if (st.map) { try { st.map.remove(); } catch (e) {} st.map = null; st.ready = false; }` at the top of `build`, and keep one wrapper key.

### M7 – Medium – CONFIRMED
**scanner.js:122-154** – camera left on after unmount. `start()` awaits `getUserMedia` (often seconds, while the permission prompt is up) and then assigns `st.stream` without checking `st.on`. If the component unmounts or Stop is pressed meanwhile, `stop()` has already run and the new stream's tracks are never stopped: the camera light stays on until the tab closes. Same for `decodeFromConstraints`. Fix: after each await, `if (!st.on) { stream.getTracks().forEach(t => t.stop()); return; }`.

### M8 – Medium – CONFIRMED (reproduced)
**heatmap.js:170, 717-731, 755** – CSV export. `csvCell` does not neutralise formula prefixes (reproduced: `=1+1` exported as `=1+1`); the Rows column carries record titles/labels, so a title like `=HYPERLINK("http://…","Open")` becomes a live formula in Excel. The heat table and treemap already guard this (heattable.js:298, treemap.js:616). The header `["Likelihood","Impact","Score","Band","Count","Rows"]` and the file names `risk-matrix.csv/png` are hard-coded English, against the "every word is a property" rule. Fix: reuse heattable's `csvCell`; take headers from the axis titles and text properties.

### M9 – Medium – CONFIRMED
**comments.js:50-52, 59, 74** – blank record key. When `recordKey` is blank and the record model has no row yet (a new record) or `recordKeyField` is empty, `key` is `""`, the filter `!key` passes every row, so the thread shows **all** comments in the comments model, and new comments are saved with no key (orphaned). Fix: if a key source is configured but resolves to blank, show a "save the record first" note and disable posting.

### M10 – Medium – CONFIRMED
**address.js:73-94 (default provider `photon`); map.js:90-94, 384** – default-on third-party data flows. Out of the box, every address typed (personal data) goes to photon.komoot.io (Komoot, Germany), and every map view requests OpenStreetMap's public tiles (tile coordinates reveal where the records are; OSM's tile policy disallows heavy or commercial use). The README lists these hosts, but not Tesseract's extra hosts (H4). A customer reviewer will want these off until a builder chooses a provider. Fix: make the provider/style an explicit choice with no default service (show a setup message), and list every host and what is sent in the README.

### M11 – Medium – PLAUSIBLE
**docfill.schema.js:62-63; docfill.js:111** – pdf.js 3.11.174 is in the range affected by CVE-2024-4367 (arbitrary JavaScript via crafted fonts, fixed in 4.2.67), and `getDocument` is called without `isEvalSupported: false`. As far as I can trace, the vulnerable path runs during glyph rendering and docfill only calls `getTextContent`, so it may not be reachable; scanners will still flag the version, and the PDF may come from another user's upload. Fix: upgrade to a 4.x build and pass `{ data, isEvalSupported: false }`.

### M12 – Medium – CONFIRMED
**aisuggest.js:98 (file line)** – `f.model.save()` resolves with `{ totalsuccess: false }` rather than rejecting (as the other components already account for), but here success is assumed: a failed save shows "Saved" and publishes `nxkit.ai.applied`. Fix: `.then(r => { if (r && r.totalsuccess === false) throw new Error("save failed"); done(true); })`.

### M13 – Medium – CONFIRMED
Keyboard access gaps:
- **taskpanel.js:231-234** – a task opens only by clicking a `div`; with no `tabindex`/`role`, keyboard users can never reach the outcome buttons, so they cannot complete tasks at all.
- **processmap.js:155** – swimlane step boxes are `<g onclick>` with no focus or key handling.
- **calendar.js:207-209, 256** – "create" is a click on a `div` cell or slot; rescheduling is drag only (no menu alternative like kanban's).
- **kpi.js:105-106** – the clickable tile is a `div` with `onclick`.
- **gallery.js:277-293** – the preview dialog focuses Close but doesn't trap focus or return it on close.
Fix: buttons (or `role="button" tabindex="0"` + Enter/Space handlers), and a move menu for calendar events.

### M14 – Medium – CONFIRMED for processmap `_self`; PLAUSIBLE for the `_blank` anchors
**timeline.js:113; roadmap.js:318, 354-355; processmap.js:274, 278** – link fields from record data (or from process JSON stored in a model field) are used directly as `href`. Processmap opens in `_self` unless "open in new tab" is on, so `javascript:` runs in the page on click. Timeline/roadmap use `target=_blank rel=noopener`, where browser handling of `javascript:` varies. Fix: `safeUrl()` from H1.

### M15 – Medium – CONFIRMED
**gallery.js:133-178** – library mode does per-row work for every row: `fileListOrLoad` fires a metadata request for each row and `ensure()` downloads the first image of every card, and blobs are cached for the life of the component. With the 5,000-row model limit that is thousands of requests and potentially hundreds of MB in memory on first render. The header comment ("thumbnails load only for the images shown") is only true for record mode. Fix: page the cards (or honour `maxFiles` by default) and load thumbnails with an `IntersectionObserver`.

### M16 – Medium – CONFIRMED
**dist/nxkit-showcase-v0.8.0.zip** (shipped inside `nxkit-all-files.zip` by `build/release-files.cjs`) – the export metadata contains the author's name, work email and auth0 user id (container.json, manifests, 13 table JSON files, the workflow design) and the source tenant id `44914c58-…`. Standard export metadata, but not something to publish in a public download without deciding to. Fix: scrub creator/author/tenant fields before packaging (a step in `release-files.cjs`), or re-export from a neutral account.

---

## Third-party and outside-service inventory

| What | URL | Version pinning | SRI | When | What leaves the browser |
|---|---|---|---|---|---|
| MapLibre GL JS (script) | `https://unpkg.com/maplibre-gl@4.3.2/dist/maplibre-gl.js` | exact version (unpkg file path) | none | Map, on first render | IP, user agent, page origin (Referer, default policy) |
| MapLibre GL CSS | `https://unpkg.com/maplibre-gl@4.3.2/dist/maplibre-gl.css` | exact | none | Map | as above |
| OpenStreetMap raster tiles | `https://tile.openstreetmap.org/{z}/{x}/{y}.png` | n/a | n/a | Map, when "Map style URL" is blank (the default) | tile coordinates of every view (i.e. where the records are), IP, origin |
| Builder's map style URL | any (MapTiler, Stadia, …) | n/a | n/a | Map, if set | provider key visible in page metadata; tile/glyph/sprite requests |
| Photon geocoder | `https://photon.komoot.io/api/?q=…&lat=&lon=` | n/a | n/a | Address finder, default provider | everything typed (debounced 350 ms, 3+ characters), optional bias point, IP |
| LocationIQ | `https://api.locationiq.com/v1/autocomplete?key=…&q=…` | n/a | n/a | Address finder, if chosen | typed text, API key (visible in the page) |
| ZXing | `https://unpkg.com/@zxing/library@0.21.3/umd/index.min.js` | exact | none | Scanner, when the native BarcodeDetector isn't available (most of Firefox/Safari) or the photo can't be read natively | IP, origin; images stay local |
| pdf.js | `https://unpkg.com/pdfjs-dist@3.11.174/build/pdf.min.js` + `pdf.worker.min.js` | exact (vulnerable line, see M11) | none | Fill from a document, PDF chosen | IP, origin; PDF stays local |
| Tesseract.js | `https://unpkg.com/tesseract.js@5.1.1/dist/tesseract.min.js` | exact | none | Fill from a document, OCR on (off by default) | IP, origin; images stay local |
| Tesseract worker, WASM core, language data | library defaults: cdn.jsdelivr.net and the Tesseract language-data host (PLAUSIBLE, from tesseract.js 5 defaults; not set in code, not in README) | library-chosen | none | as above | IP, origin, language requested |
| eSign signing page | URL from the record's link field | n/a | n/a | eSign launcher, Sign now | whatever the link carries; opener reference (no `noopener`) |
| Connect target | builder template with `{email}`, `{name}`, `{firstName}`, `{lastName}`, `{userId}`, `{tenant}`, `{returnUrl}` | n/a | n/a | Connect card, Connect/Disconnect | the signed-in user's identity and the current page URL (by design) |
| Images from data | people `photoField`, roadmap `imageField` | n/a | n/a | People, Roadmap | IP/origin to whatever host the record names |
| Process JSON | builder `sourceUrl`, fetched with `credentials: "same-origin"` | n/a | n/a | Process map, URL source | none beyond the request |

No `eval`, `new Function`, `postMessage`, `localStorage`/`sessionStorage` or hard-coded secrets in `src/` (the build script uses `new Function` only to parse-check the bundle). No fonts or stylesheets from third parties apart from MapLibre's CSS. The share-access connector contains no client ids or secrets.

---

## Per-component status

| Component | Status |
|---|---|
| taskpanel | Issues: H5 (due label), H7, M1, M13, L3, L4 |
| processmap | Issues: M13, M14, L6 |
| kpi | Issues: H5, M13, L1 |
| trend | Issues: H5 |
| chips | Issues: M5, L10 |
| timeline | Issues: M14 |
| aisuggest | Issues: M12 |
| roadmap | Issues: M14 |
| actions | Issues: H1, M4, L4 |
| esign | Issues: H2, H7, M3 |
| connect | Issues: H7, M3 (disconnect), H5 (minor, "since" date) |
| stages | Clean |
| kanban | Issues: H5 (late flag), M4 |
| comments | Issues: M9, M4, L8 |
| sla | Issues: H5, L9 |
| people | Clean (image URLs from data fetch third-party hosts, see inventory) |
| signature | Issues: M2, M4, L5 |
| scanner | Issues: H4, M5, M7 |
| calendar | Issues: M4, M13 |
| map | Issues: H4, M5, M6, M10 |
| address | Issues: M10, L2 |
| rating | Issues: M4, L12 |
| progress | Clean |
| docfill | Issues: H4, H7, M3, M4, M11 |
| share | Issues: H3 |
| gallery | Issues: C1, M13, M15 |
| heatmap | Issues: M5, M8, L11 |
| heattable | Issues: H5 (date buckets), M5 |
| treemap | Issues: H6, M5, L5, L10 |

---

## Minor issues and nits

- **L1 – kpi.js:35** (CONFIRMED, reproduced) – "Due within the next N days" counts today plus N days (8 days for N = 7), while "opened in the last N days" counts N. Use `nx.addDays(today, n - 1)` or relabel.
- **L2 – address.js:96-101** (CONFIRMED) – typing past the minimum and then deleting below it within 350 ms clears the timer but leaves `st.busy = true`, so "Searching…" stays until the next search. Reset `st.busy` in the short-input branch.
- **L3 – taskpanel.js:272-315** (CONFIRMED) – a leftover composer block registers builders for 25 components with different names ("NX Kit - Calendar" vs "Event calendar") and omits heat map, heat table and treemap; `.skuidDist/nxkitBuilders.js` already registers all 29. Delete it.
- **L4 – nxcommon.js:84-92; taskpanel.js:72-81; docfill.js:153-155** (CONFIRMED) – every run creates a new reusable action sequence that is never removed; a long session accumulates hundreds.
- **L5 – signature.js:163, 212; treemap.js:511-514** (CONFIRMED) – blob URLs for signature images are never revoked; ResizeObservers are not disconnected when the element is replaced; treemap's fallback `window` resize listener is never removed.
- **L6 – processmap.js:205** (CONFIRMED) – the model-source change signature is `id:length`, so an edit that keeps the JSON the same length isn't picked up.
- **L7 – build/release** (CONFIRMED) – the flat `nxkit-all-files.zip` breaks INSTALL.md's links to `../connectors/share-access/README.md` (not shipped) and `../LICENSE`; `release-files.cjs` doesn't check that `dist/nxkit.zip` was built from the current `src/` (it currently is: the shipped source files and bundle match); `terser` is installed unpinned (`npm i -g terser`), so minified output isn't reproducible; CHANGELOG still says "0.8.0 (unreleased)", which `release-files.cjs` reads for the version; the pack zip also ships `.skeditor/` editor files and a second 600 KB copy of the bundle (`.skuidDist/taskpanel.js`, intentional per the comments).
- **L8 – comments.js:61** (CONFIRMED) – deleting a top-level comment promotes its replies to top-level comments.
- **L9 – sla.js:116-122** (PLAUSIBLE) – business-day difference loops one day at a time; a bad date such as `9999-12-31` in list layout makes millions of iterations per row and freezes the page.
- **L10 – chips.js:55; treemap.js:602** (PLAUSIBLE) – the "(blank)" chip and blank groups filter with `= ""`, which likely matches nothing for null values, so the count shown and the filtered table disagree.
- **L11 – heatmap.js:40-45, 692** (CONFIRMED) – non-integer levels are rounded into cells (2.6 counts in level 3) but the filter applies `= 3`, so a filtered table shows fewer rows than the cell count. The header comment says non-integers are "not scored", which the code doesn't do.
- **L12 – rating.js:254-256** (PLAUSIBLE) – clip-path ids use `c.id || ""`; two rating summaries without component ids share ids and clip each other's half stars.
- **Property rule** (CONFIRMED) – visible typed-format properties remain despite the "point-and-click, no mini-syntax" rule: comma lists (`connectedValues`, `pendingValues`, `signedValues`, `declinedValues`, `doneValues`, `closedValues`, `views`, `columnOrder`, `likelihoodLabels`, `impactLabels`, `heatColours`, `countries`, aisuggest `similarField`), `YYYY-MM-DD` date text boxes, CSS lengths (`480px`).
- **Hard-coded words** (CONFIRMED) – error texts shown through `textError {error}`: "save failed", "no workflow id", "no link", "not configured", "empty signature", nxcommon's "larger than N MB" / "the field holds at most N files", and actions.js:102's probe message.
- **Inconsistency** – docfill builds its workflow action with `<path>`/`<body>` elements while actions/esign/connect/share use `<parameters><parameter scope=…>`; worth confirming both forms are supported. Map conditions use `encloseValueInQuotes: false` for text fields while chips/treemap/scanner use `true`.
- **findModel / runNamedSeq** – pick the first page that has a model or sequence with that id/name; with page includes or popups that reuse ids, the component can bind to the wrong one.
- **Comments only (not code)** – `CAPA` and `Forge_Manufacturing` appear in comments in heatmap.schema.js, heattable.schema.js and taskpanel.styles.js; harmless but demo-specific wording in a generic pack.

## What was checked and found sound
- `src/.skuidDist/nxkit.js` and every source file inside `dist/nxkit.zip` match `src/` byte for byte; a fresh unminified build in a copy parses and bundles 89 modules; `docs/COMPONENTS.md` regenerates identically from the schemas.
- No `styles: undefined/null` left: every `styles:` is an object literal or a function returning one, the style values I traced are all strings (maquette throws on a non-string style value, reproduced; I found no component that passes one).
- All popup HTML in the map is escaped; everywhere else text goes in as maquette text children (no `innerHTML` anywhere).
- Heat table and treemap CSV exports neutralise formulas; heat table keyboard navigation and accessible names are thorough.
- Kanban, calendar, comments, rating, actions and share guard against concurrent saves with `st.busy` held in state (not a render-time copy).
