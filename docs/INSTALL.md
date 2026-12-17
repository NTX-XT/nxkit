# NX Kit install and user guide

Version 0.9.0. Download the files from the [latest release](https://github.com/NTX-XT/nxkit/releases/latest). The file `nxkit-all-files.zip` has all the files, and this guide as a PDF.

**Caution:** NX Kit uses the Custom Components feature of Nintex Apps (component packs), which is in Beta. Beta features can change or be removed. Do not make a long-lived or production app depend on NX Kit without a plan to replace the components.

## Before you start

You need these items:

- A Nintex Automation Cloud tenant with Nintex Apps.
- An account that can open **Apps > Files**, the **Component packs (Beta)** tab and **Apps > Design Systems**. Tenant admins can do this.
- The release files on your computer.

**Note:** Component packs are a Beta feature. If the Component packs tab does not show under **Apps > Files**, the feature is not enabled on your tenant.

## Install the component pack

**Caution:** Keep the file name exactly `nxkit.zip`. Import accepts only letters, numbers, dashes and underscores. If the name has dots or spaces, Import does nothing and shows no error. For example, a second download can get the name `nxkit (1).zip`.

1. Sign in to your tenant.
2. Open **Apps**, then select **Files** in the left menu.
3. Select the **Component packs (Beta)** tab.
4. Select **Import** and select `nxkit.zip`.
5. Make sure that the pack shows in the list as `nxkit`, marked active.

The 36 components are now installed. They are available on all pages in the tenant.

**Caution:** Do not open the pack in the code editor and select Publish. The editor builds parts of the pack again. This can remove the configuration that shows all 36 components in the composer. To make a change, change the source in this repo and import a new zip.

## Install the Textura design system

This procedure is optional. If your apps use their own design system, do not do it. The components use the colours of the design system on the page.

1. Open **Apps**, then **Design Systems**.
2. If the page has no design systems, the Import menu does not show. In this case, select **Create design system** and type a name, for example *Starter*. Do not change the style that it clones from. Select **Create**, then go back to Design Systems.
3. Select the menu (three dots) beside **Create design system**, then select **Import**.
4. Select `nintex-textura-design-system.json`.
5. On a page, open the page properties and select **Nintex Textura** under **Design system**.

The design system includes a Vertical Navigation style with the name *Navy side menu*. This is the dark Textura side menu with the salmon highlight that the showcase pages use.

## Install the showcase app

This procedure is optional. The showcase has a home page, this guide and one docs page for each component. Each docs page has a live example and the full property list.

Version 0.9.0 adds nine pages under Data display. These are **Waterfall chart**, **Scoring table**, **2x2 matrix**, **Mekko chart**, **Funnel**, **Benchmark bars**, **Insight card**, **Trend chart** and **Gantt chart**. Version 0.8.0 added Risk heat map, Heat table and Treemap.

1. Install the component pack and the Textura design system.
2. Open **Solutions** in the left menu and select **Import**. If the tenant has no solutions, select the *Import an existing file* card.
3. Select `nxkit-showcase-v0.9.2.zip`.
4. Type the solution name *NX Kit showcase* and select **Import**. The import takes less than one minute.
5. Open `https://<your tenant>.nintex.app/nx-kit`. You can also select **Apps > NX Kit**.
6. Load the sample data. See [Load the sample data](#load-the-sample-data).
7. Optional: build an approval workflow for the Action bar demo. See [Build the approval workflow](#build-the-approval-workflow).

Use the name *NX Kit showcase*, so that a later version can overwrite the solution.

The import adds the app and the fifteen tables. It keeps the table IDs, so the pages find their tables with no configuration. It does not add the rows, so you must load the sample data.

*NXKit Risks* and *NXKit Risk Appetite* hold a Safalo risk register for the heat map, heat table and treemap pages. *NXKit Options* has eight vendor options with scores on criteria, for the scoring table. *NXKit Initiatives* has fourteen improvement ideas, for the 2x2 matrix.

The export details of the package include the IDs (not the names) of the account and the tenant that exported it. This is normal for a Nintex solution package. It does not connect your copy to that tenant.

### Build the approval workflow

The package does not include an approval workflow, because a workflow export includes the name and email of its author. To use **Start approval** on the Action bar page, do these steps:

1. In the solution, create a workflow with the start event **Tables - Update row** on *NXKit Requests*.
2. Set the start condition to **Workflow Instance ID equals `requested`**.
3. Add your approval steps.
4. Publish the workflow.

## Load the sample data

The solution package adds the fifteen sample tables, but not their rows or files. Thus, the examples are empty at first. The **Sample data** card on the Home page fills the tables.

1. Open Home and scroll to the **Sample data** card at the bottom.
2. Select **Load sample data**. The card shows the progress. This takes two or three minutes, for some hundreds of rows and twelve sample files.
3. Open a component page. The examples now show data.

**Caution:** Do not select **Reset** if you put real data in the sample tables. **Reset** deletes all rows in the fifteen sample tables. It asks for a second click first.

- The card fills only empty tables. It does not change a table that has rows, and it shows the name of that table. Thus, a second click does no damage.
- The data is fictional, for the company Safalo. Your name replaces the names in the comment and owner fields. The links go to your tenant.
- The dates move forward, so due dates and "last 30 days" views stay current.
- To start again, select **Reset**, then select **Load sample data**.
- The sample data does not start the approval workflow. The workflow starts only when a person selects **Start approval** on the Action bar page.

## Check the installation

1. Open a page in the page composer, or create a blank page.
2. Open the Components pane and type *Kanban* in the search box.
3. Make sure that **Kanban board** shows under **Custom Components**. All 36 NX Kit components show there by name.
4. Drag the component onto the page. It shows a configuration message until you select a Records model. This is correct.

## Add a component to a page

1. Open the page in the composer.
2. In the Components pane, find the component under **Custom Components**. To find it quickly, search by name.
3. Drag the component onto the page.
4. Select the component.
5. In the panel on the right, fill in its properties. Start with **Data**.
6. Save the page.
7. Preview the page.

Until you set the required properties, a component shows a short configuration message, not an error. The message tells what the component needs. [COMPONENTS.md](COMPONENTS.md) gives each property, its default value and if it is required. To make a risk dashboard from your risk table, use [RISK-DASHBOARD.md](RISK-DASHBOARD.md).

On the composer canvas, a component shows only its name. To see the component operate, preview the page.

## How the properties work

- **Sections.** All components put their properties in the same sections: Data (the model and fields) first, then Behaviour, Display and Text.
- **Row lists.** You enter lists, such as columns, stages or buttons, one row at a time. When you fill in row 1, row 2 shows, and so on. You do not use special text formats.
- **Text.** Each heading, button, message and label is a property under Text, with a plain default. To change or translate the text, change it there.
- **Colours.** The components use the design system of the page. If a property asks for a colour, select a role (Primary, Success, Warning, Error or Neutral), not a hex value. The colour then follows the theme.
- **Workflows.** Some components start work: Action bar, Workflow task panel, Share access, eSign launcher, Connect card and Fill from a document. Their properties take a component workflow or an action sequence name. Build the workflow in Nintex Automation Cloud first.

## Files on records

From Nintex Apps 17.14.2, a Tables table can have a **File** column. Use the built-in File Upload component to upload files to the column. Use the Table component to show the files. Three NX Kit components also use the File column:

- **File gallery:** Set *Model* and *File field*. *Show* selects the files on one record, or a *library*. One record is the first row of the model, with thumbnails, a preview, and add or remove if you enable them. A library shows one card for each row, with the title, description, category and date fields, a search box and category chips. If the page has no Save button of its own, enable *Save the record after adding or removing*.
- **Signature pad:** Set *Save the signature as a PNG in this file field* to the file column. The signature text field is then optional. *Signature file name* sets the file name, and fills in `{date}` and `{name}`. The pad shows the newest file with a name that starts with the same text. Thus, make the text before the first `{` unique. *Signing again replaces the earlier signature file* is on by default.
- **Fill from a document:** Set *Offer documents already in this file field* to the column. PDFs and text files show under *Documents on this record* with a **Read** button. If photo reading is enabled, images also show. Enable *Attach a document from the device to the file field when values are used*. This keeps the source document with the record.

The limits of the column apply: the number of files and the size of each file. You set these limits on the column in Tables. The files go through the file service of the platform, so you do not configure access. On a tenant before 17.14.2, these options show a message.

**Caution:** After you add a File column to a table, select **Tables > Actions > Sync with Apps** before you use the column on a page. If you do not, Apps does not know that the column is a file field. The components then tell you that they need 17.14.2.

## Share access

The Share access component does not give access itself. It starts a workflow that you build. That workflow needs user and group actions from the connector in [`connectors/share-access`](../connectors/share-access/README.md).

The connector works in all regions. When you create its connection, type the region of your tenant (`us`, `eu`, `uk`, `au` or `ca`) in **Tenant region**. All actions then call the API of that region. If the actions fail with 401 or 404, the region is probably incorrect. In this case, edit the connection, not the Xtension.

## Update or remove the pack

**Caution:** Download a copy of the pack before you make a change. Keep the copy until you examine your pages after the change. To download the copy, open **Apps > Files > Component packs**, open the menu (three dots) of the pack and select **Download**.

To update the pack, do these steps:

1. Download a copy of the installed pack.
2. Download the newer `nxkit.zip`. Keep this file name.
3. Select **Delete** on the installed pack.
4. Immediately, select **Import** and select the new `nxkit.zip`.

**Note:** Do not import a pack over an installed pack. Import then keeps the old version and shows no message.

Between Delete and Import, pages with NX Kit components still load, but the components do not show. After you import the new pack, the components show again with the properties that you set.

To remove the kit, delete the pack. The pages keep the components in their design, but show nothing for them. Remove the components from the pages in the composer.

To update the showcase, do these steps:

1. Open **Solutions** and select **Import**.
2. Select the newer package.
3. Type the same solution name.
4. Confirm the overwrite.

The update keeps the table rows and the pages that you added to the app. It replaces the pages of the kit.

**Caution:** Do not edit the pages of the kit, because the update replaces them. To make your own version of a page, copy it.

### Upgrading from 0.8.0 to 0.9.0

- **Pack:** Download a copy, delete the pack, then import the 0.9.0 `nxkit.zip`, as above. The composer then shows 36 components. Seven are new: Waterfall chart, Scoring table, 2x2 matrix, Mekko chart, Funnel, Benchmark bars and Insight card.
- **Your pages:** They continue to work. Examine these two items:
  - A Roadmap with *Starts on* and *Ends on* dates also needs **Time range** set to *Between the two dates below*. If not, the roadmap goes from the earliest to the latest item.
  - The Trend chart now shows up to 10 split values. If a chart has *Most split values to show* above 6, it can show more series than before.
- **Showcase:** Import `nxkit-showcase-v0.9.2.zip` over your solution, with the same name, and confirm the overwrite. The update adds two tables, *NXKit Options* and *NXKit Initiatives*, and five Gantt columns on *NXKit Roadmap*. Then open Home and select **Load sample data**. This fills the two new tables and does not change the other tables.
- **Gantt example:** The existing Roadmap rows keep empty Gantt columns. For the full Gantt example, select **Reset** and then **Load sample data**. This replaces all sample rows.
- **Approval workflow:** The 0.9.2 package does not include one. If you imported a workflow with an earlier showcase, it stays in your solution and continues to work.

## Known limits and problems

| Problem | Cause | Action |
| --- | --- | --- |
| No NX Kit components show under Custom Components. | The pack is not installed, or it is not active. | Examine **Apps > Files > Component packs**. After the import, open the composer again. |
| Only one component shows, with the name taskpanel. | You have an early version of the pack. | Delete the pack, then import the current zip. |
| Import does nothing and no pack shows. | The zip file name has dots or spaces, for example `nxkit (1).zip`. | Change the file name to `nxkit.zip` and import again. |
| The import of a newer pack changes nothing. | Import does not replace an installed pack. | Delete the pack, then import the new zip. |
| **Start approval** on the Action bar page does nothing. | There is no published approval workflow. The package does not include one. | Build and publish one. See [Build the approval workflow](#build-the-approval-workflow). |
| NX Kit components are not on a page now. | The pack was deleted or is not active. | Import the pack again, or make it active. The components show again with their settings. |
| There is no Import option under Design Systems. | The menu shows only when there is one or more design systems. | Create a design system, then select Import. |
| There are two components with the name Calendar. | One is the built-in Calendar, and one is from an older NX Kit pack. | Select the one under Custom Components. Newer packs use the name Event calendar. |
| A configuration message shows instead of the component. | The required properties are not set. | Fill in the properties that the message tells. |
| A change does not show in Preview. | Preview keeps a cached page for approximately one minute after a save. | Wait one minute and load the page again. |
| Signature pad or Fill from a document tells you that the file field needs 17.14.2. | The tenant is older, or the field is not a Tables File column. | Ask your Nintex admin for the Apps release of the tenant. Examine the column type in Tables. |
| The map, address search, scanner or document fill does not load. | These components use outside services (map tiles, address search, browser libraries from unpkg.com). Some networks block these. | Allow those hosts (see the README), or do not use those four components. |
| The Solutions page shows only "Your Solutions" and Create Solution. | That page is the AI solution builder, not the list. | Open Solutions from the left menu (All solutions). Import is there. |
| The showcase examples are empty. | The package does not include table rows. | On Home, select **Load sample data**. |
| A showcase page shows "Load not permitted". | The page is not in the NX Kit app, or the tables are not in its solution. | Open the page from the NX Kit app. Keep the app and its tables in the same solution. |
| Showcase links or the side menu go to Page not found. | The app URL is not `/nx-kit`. | In the app settings, set the app URL to `/nx-kit`. |

## Licence and support

NX Kit has the MIT licence (see [LICENSE](../LICENSE)). It comes as is, with no warranty. It is not a supported Nintex product. Report problems as [GitHub issues](https://github.com/NTX-XT/nxkit/issues).
