# NX Kit install and user guide

Version 0.9.0. Get the files from the [latest release](https://github.com/NTX-XT/nxkit/releases/latest); `nxkit-all-files.zip` has everything, including this guide as a PDF.

## Before you start

- A Nintex Automation Cloud tenant with Nintex Apps.
- An account that can open **Apps > Files** and see the **Component packs (Beta)** tab, and **Apps > Design Systems**. Tenant admins can.
- The release files saved on your computer.

**Note:** Component packs are a Beta feature. If you don't see the Component packs tab under Apps > Files, it isn't turned on for your tenant yet.

## Install the component pack

1. Sign in to your tenant and open **Apps**, then **Files** in the left menu.
2. Choose the **Component packs (Beta)** tab.
3. Select **Import** and choose `nxkit.zip`.
4. Wait for the pack to appear in the list as `nxkit`, marked active.

**Keep the file name exactly `nxkit.zip`.** Import only accepts letters, numbers, dashes and underscores. A name with dots or spaces, such as `nxkit (1).zip` after a second download, makes Import quietly do nothing, with no error.

That's all 36 components installed. They're available on every page in the tenant from now on.

**Note:** Don't open the pack in the code editor and Publish it. The editor rebuilds parts of the pack and can undo the setup that lists all 36 components in the composer. Change the source in this repo instead and import a new zip.

## Install the Textura design system

Optional. Skip it if your apps use their own design system; the components take their colours from whichever one the page uses.

1. Open **Apps**, then **Design Systems**.
2. If the page is empty (no design systems yet), the Import menu isn't shown. Select **Create design system**, name it (for example *Starter*), leave the style it clones from as it is and select **Create**. Then go back to Design Systems.
3. Select the menu (three dots) beside Create design system, then **Import**.
4. Choose `nintex-textura-design-system.json`.
5. On a page, choose **Nintex Textura** in the page's properties under Design system.

It includes a Vertical Navigation style called *Navy side menu*: the dark Textura side menu with the salmon highlight used by the showcase pages.

## Install the showcase app

Optional. The showcase is a home page, this guide and one docs page per component, each with a live example and its full property list. Version 0.9.0 adds nine pages under Data display: **Waterfall chart**, **Scoring table**, **2x2 matrix**, **Mekko chart**, **Funnel**, **Benchmark bars**, **Insight card**, **Trend chart** and **Gantt chart**. (0.8.0 added Risk heat map, Heat table and Treemap.)

1. Install the component pack and the Textura design system first.
2. Open **Solutions** in the left menu and select **Import** (on a tenant with no solutions yet, it's the *Import an existing file* card).
3. Choose `nxkit-showcase-v0.9.2.zip`, give the solution a name and select **Import**. It takes under a minute.
4. Open `https://<your tenant>.nintex.app/nx-kit` (Apps > NX Kit also gets you there) and load the sample data (next section).
5. Optional, for the Action bar approval demo: the package doesn't include an approval workflow (a workflow carries its author's name and email, so it was left out). To try Start approval, create a workflow in the solution with the start event **Tables - Update row** on *NXKit Requests* and the start condition **Workflow Instance ID equals `requested`**, then add your own approval steps and publish it.

Give the solution the name *NX Kit showcase*, so a later version overwrites it. The import brings the app and the fifteen tables, and keeps the tables' ids, so the pages find their tables with no setup. *NXKit Risks* and *NXKit Risk Appetite* hold a Safalo risk register for the heat map, heat table and treemap pages; the two newest, *NXKit Options* (eight vendor options scored on criteria) and *NXKit Initiatives* (fourteen improvement ideas), feed the scoring table and the 2x2 matrix. It doesn't bring rows, hence the sample data step. The package's export details carry the ids (not the names) of the account and tenant it was exported from; that's normal for a Nintex solution package and doesn't link your copy to that tenant.

## Load the sample data

The solution package brings the fifteen sample tables but not their rows (or files), so the examples start empty. The Home page has a **Sample data** card that fills them.

1. Open Home and scroll to the Sample data card at the bottom.
2. Select **Load sample data**. It takes two or three minutes (several hundred rows, plus a dozen sample files for the help centre) and shows its progress on the card.
3. Open any component page; the examples now have data.

- It only fills tables that are empty. A table that already has rows is left alone and named on the card, so pressing it twice does no harm.
- The data is fictional (the company Safalo). Names in the comments and owner fields become you, links point at your tenant, and dates move forward so due dates and "last 30 days" views still look current.
- **Reset** deletes every row in the fifteen sample tables so you can start again. It asks for a second click first. Don't use it if you've put real data in those tables.
- Loading sample data never starts an approval workflow built as in step 5. It starts only when someone presses Start approval on the Action bar page.

## Check it worked

1. Open any page in the page composer (or create a blank one).
2. Open the Components pane and type *Kanban* in the search box.
3. Kanban board should appear under **Custom Components**. All 36 NX Kit components are listed there by name.
4. Drag it onto the page. It shows a setup message until you choose a Records model; that's expected.

## Add a component to a page

1. Open the page in the composer.
2. In the Components pane, find the component under Custom Components (searching by name is quickest).
3. Drag it onto the page.
4. Select it and fill in its properties in the panel on the right, starting with **Data**.
5. Save, then Preview.

Until the required properties are set, a component shows a short setup message saying what it still needs, never an error. [COMPONENTS.md](COMPONENTS.md) lists every property, its default, and which ones are required. To build a risk dashboard from your own risk table, follow [RISK-DASHBOARD.md](RISK-DASHBOARD.md).

On the composer canvas a component shows only its name; Preview the page to see it running.

## How the properties work

- **Sections.** Properties are grouped the same way on every component: Data first (which model and fields), then Behaviour, Display and Text.
- **Repeating rows.** Lists such as columns, stages or buttons are entered one row at a time. Fill in row 1 and row 2 appears, and so on. No special text formats to learn.
- **Wording.** Every heading, button, message and label is a property under Text, with a plain default. Change it there to rename or translate.
- **Colours.** Components use the page's design system. Where a property asks for a colour, you pick a role (Primary, Success, Warning, Error, Neutral), not a hex value, so it follows the theme.
- **Workflows.** Components that start work (Action bar, Workflow task panel, Share access, eSign launcher, Connect card, Fill from a document) take a component workflow or an action sequence name in their properties. Build the workflow in Nintex Automation Cloud first.

## Files on records

From Nintex Apps 17.14.2, a Tables table can have a **File** column. Use the built-in File Upload component to upload to it and the Table component to list files. Three NX Kit components work with it too:

- **File gallery:** set *Model* and *File field*. *Show* picks the files on one record (the model's first row: thumbnails, preview, and add or remove if you turn those on) or a *library*, one card per row, using the title, description, category and date fields, with a search box and category chips. Turn on *Save the record after adding or removing* unless the page has its own Save button.

- **Signature pad:** set *Save the signature as a PNG in this file field* to the file column. The signature text field becomes optional. *Signature file name* sets the name (`{date}` and `{name}` are filled in); the pad shows the newest file whose name starts the same way, so keep the part before the first `{` distinctive. *Signing again replaces the earlier signature file* is on by default.
- **Fill from a document:** set *Offer documents already in this file field* to the column. PDFs and text files (and images, if reading photos is on) appear under *Documents on this record* with a Read button. Turn on *Attach a document from the device to the file field when values are used* to keep the source document with the record.

The column's own limits apply (number of files and size per file, set on the column in Tables). Files go through the platform's file service, so there's nothing to configure for access. On a tenant before 17.14.2 these options show a message instead.

If you add a File column to an existing table, run **Tables > Actions > Sync with Apps** before you use it on a page. Until then Apps doesn't know the column is a file field, and the components say they need 17.14.2.

## Share access

The Share access component never grants access itself; it starts a workflow you build. That workflow needs user and group actions, which come from the connector in [`connectors/share-access`](../connectors/share-access/README.md).

The connector works in any region. When you create its connection, type your tenant's region (`us`, `eu`, `uk`, `au` or `ca`) in **Tenant region**, and every action calls that region's API. If the actions fail with 401 or 404, the region is probably wrong: edit the connection, not the Xtension.

## Update or remove the pack

- Before any change, keep a copy: **Apps > Files > Component packs**, the pack's menu (three dots), **Download**.
- To update, download the newer `nxkit.zip` (keep that name), **Delete** the pack, then straight away **Import** the new zip. Importing over an installed pack does nothing: it keeps the old version and shows no message.
- Between Delete and Import, pages that use NX Kit components still load, but those components don't show. Once the new pack is in, they come back with the properties you set. To remove the kit for good, delete the pack; pages keep the components in their design but show nothing for them, so remove them from the pages in the composer.
- To update the showcase, open **Solutions**, select **Import**, choose the newer package and give it the same solution name, then confirm the overwrite. Table rows and any pages you added to the app are kept. The kit's own pages are replaced, so don't edit them: copy a page if you want your own version of it.

### Upgrading from 0.8.0 to 0.9.0

- **Pack:** Download a copy, Delete, then Import the 0.9.0 `nxkit.zip`, as above. The composer then lists 36 components, seven of them new (Waterfall chart, Scoring table, 2x2 matrix, Mekko chart, Funnel, Benchmark bars, Insight card).
- **Your own pages:** they keep working. Two things to check:
  - A Roadmap that sets *Starts on* and *Ends on* dates now also needs **Time range** set to *Between the two dates below*. Without it the roadmap runs from the earliest to the latest item.
  - The Trend chart now shows up to 10 split values, so a chart saved with *Most split values to show* above 6 may show more series than before.
- **Showcase:** import `nxkit-showcase-v0.9.2.zip` over your existing solution (same name, confirm the overwrite). It adds two tables, *NXKit Options* and *NXKit Initiatives*, and five Gantt columns on *NXKit Roadmap*. Then open Home and select **Load sample data**: it fills the two new tables and leaves the others alone. Existing Roadmap rows keep empty Gantt columns; select **Reset** and then **Load sample data** if you want the full Gantt example (this replaces all sample rows).
- **Approval workflow:** 0.9.2 doesn't include one. A workflow you imported with an earlier showcase stays in your solution and keeps working.

Tested on a page in use: after Delete and Import the page rendered exactly as before, with its custom labels. Keep the Download copy until you've checked your own pages.

## Known limits and troubleshooting

| What you see | Why | What to do |
| --- | --- | --- |
| No NX Kit components under Custom Components | The pack isn't installed or is inactive | Check Apps > Files > Component packs; reopen the composer after importing |
| Only one component, called taskpanel | An early version of the pack | Delete it, then import the current zip |
| Import does nothing and no pack appears | The zip's file name has dots or spaces (for example `nxkit (1).zip`) | Rename the file to `nxkit.zip` and import again |
| Importing a newer pack changes nothing | Import doesn't replace a pack that's already installed | Delete the pack, then Import the new zip |
| Start approval on the Action bar page does nothing | There is no published approval workflow (the package doesn't include one) | Build and publish one as in step 5 of the showcase install |
| NX Kit components vanished from a page | The pack was deleted or turned inactive | Import the pack again (or switch it back to active); the components come back with their settings |
| No Import option under Design Systems | The menu only appears once at least one design system exists | Create any design system first, then Import |
| Two components called Calendar | One is the built-in Calendar, one is NX Kit's (older pack) | Pick the one under Custom Components; newer packs call it Event calendar |
| A setup message instead of the component | Required properties aren't set | Fill in the properties the message names |
| A change doesn't show in Preview | Preview caches the page for about a minute after a save | Wait a minute and reload |
| Signature pad or Fill from a document says the file field needs 17.14.2 | The tenant is older, or the chosen field isn't a Tables File column | Ask your Nintex admin which Apps release the tenant is on, and check the column type in Tables |
| Map, address search, scanner or document fill doesn't load | These use outside services (map tiles, address lookup, browser libraries from unpkg.com) that some networks block | Allow those hosts (see the README), or don't use those four components |
| Solutions page shows only "Your Solutions" and Create Solution | That page is the AI solution builder, not the list | Open Solutions from the left menu (All solutions), where Import is |
| Showcase examples are empty | The package doesn't carry table rows | On Home, select Load sample data |
| "Load not permitted" on a showcase page | The page isn't part of the NX Kit app, or the tables sit outside its solution | Open the page from the NX Kit app; keep the app and its tables in the same solution |
| Showcase links or the side menu go to Page not found | The app's URL was changed from `/nx-kit` | Set the app URL back to `/nx-kit` in the app's settings |

## Licence and support

NX Kit is MIT licensed (see [LICENSE](../LICENSE)). It's provided as is, with no warranty, and it isn't a supported Nintex product. Raise problems as [GitHub issues](https://github.com/NTX-XT/nxkit/issues).
