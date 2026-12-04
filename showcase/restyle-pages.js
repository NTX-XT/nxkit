// Showcase restyle, 3 Dec 2026. Runs in the browser on the master tenant.nintex.app.
// One standard for every component page:
//   - every example grid sits in the docs column: spacing 0 / 4 / 2 / 4 (x8px = 32px sides, 16px below)
//   - every example group has one label: a title, and a grey description line when there is one
//   - labels use the docs column too (32px), with no spacing styles of their own
(async () => {
  const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const L = (t, d) => '<div style="margin:24px 32px 8px;font-family:Inter,sans-serif;color:#223046"><div style="font:700 15px \'Plus Jakarta Sans\',Inter,sans-serif">' + esc(t) + '</div>' +
    (d ? '<div style="font-size:13px;color:#6F7887;margin-top:2px;max-width:820px">' + esc(d) + '</div>' : '') + '</div>';
  // Existing labels, rewritten (uid -> [title, description]); the new-style ones keep their words.
  const REWRITE = {
    "ab-l1": ["Can edit", "Probe field: status. Raise asks to confirm; Start approval marks the request so the approval workflow starts."],
    "ab-l2": ["Can't edit", "The same buttons, hidden when the user can't edit the record. Open the read-only view (link above) to see it."],
    "ab-l3": ["Withheld buttons shown disabled", "Pill style, right aligned."],
    "cn-l": ["Compact layout", ""],
    "mp-l2": ["Address finder", "Type an address to update the Canberra Office row."],
    "pp-l1": ["People", "A stack from record fields, a list of site managers, and chips."],
    "pp-l2": ["Rating", "Rate this request, and the average across closed requests."],
    "pp-l3": ["Progress", "Share approved, a count against a target, and a value as a bar."],
    "nxp-4-h": ["From a table", "Processes read from the NXKit Processes table, one per row, with tabs to switch."],
    "sl-l1": ["Badges", "Open, overdue, closed early and closed late."],
    "sl-l2": ["Bars", "Calendar days and business days."],
    "sl-l3": ["Open requests", "Most urgent first."],
    "sh-l2": ["Smallest form", "Email only, no list."],
    "st-l1": ["Approved request", "Steps across."],
    "st-l2": ["Open request", "Vertical, and compact with a target of 2 days in review."],
    "st-l3": ["Rejected request", "The end status in red."],
    "es-l": ["Inline layout", ""]
  };
  // New labels, inserted before a grid (grid uid -> [new uid, title, description]).
  const ADD = {
    "ai-g1": ["ai-l1", "Three confidence levels", "High confidence, worth a check (saves on use), and low confidence in the flat style."],
    "sc-g": ["sc-l1", "Scan to find a request", "Scan a barcode or QR code with the camera or a photo, or type it. The matching request shows beside the scanner."],
    "ca-g": ["ca-l1", "Safalo schedule", "Month, week, day and agenda views. Drag an event to reschedule it."],
    "cm-g": ["cm-l1", "Two threads", "The default settings, and oldest first with the box below."],
    "cn-g1": ["cn-l1", "Card layout", ""],
    "d-g0": ["d-l1", "KPI tiles", "Pick a chip to filter the tiles and charts on this page."],
    "d-g2": ["d-l2", "Trend charts", "Opened against closed by month, and requests by category by quarter."],
    "gl-g1": ["gl-l1", "Files on a record", "The files in a request's Tables file field, with upload, preview and download."],
    "gl-g2": ["gl-l2", "Document library", "One card per row, with search and category chips."],
    "df-g": ["df-l1", "Fill a request from a document", "Read a quote on the request, choose one from your device, or paste its text."],
    "kb-g": ["kb-l1", "Requests by status", "Drag a card to another column to move it."],
    "mp-g": ["mp-l1", "Sites by status", "Safalo sites as points coloured by status, with a list beside the map."],
    "nxp-grid": ["nxp-l1", "Three ways to show a process", "Inline swimlanes, a Nintex Processes export in the steps view, and the details in a side panel."],
    "r-g0": ["r-l1", "Roadmap by quarter", "Financial year from July, with lanes and today marked. Pick a lane to filter every roadmap on this page."],
    "r-g2": ["r-l2", "Other periods and styles", "Now, Next, Later in the bold style, and monthly with no lanes in the subtle style."],
    "r-g3": ["r-l3", "History", "Our story, alternating above and below the line."],
    "r-g4": ["r-l4", "History by half year", "All below the line, in the flat style."],
    "th-r0": ["th-l1", "Roadmap themes", "Seven roadmap themes, each named in its title."],
    "th-h0": ["th-l2", "History themes", "Six history themes, each named in its title."],
    "sh-g1": ["sh-l1", "Full form", "Every field, and the list of people already shared with."],
    "sg-g": ["sg-l1", "Three ways to sign", "Saved to a field, with an agree tick, and saved as a PNG in the request's attachments."],
    "t-g0": ["t-l1", "Timeline layouts", "Pick a chip to filter every timeline on this page. Five layouts, each named in its title."],
    "nxt-grid": ["nxt-l1", "Two task lists", "Request approvals linked to their request, and every open task with a dropdown of outcomes."],
    "es-g1": ["es-l1", "Card layout", "A request ready to sign, and one that needs a signing link first."]
  };
  const SKIP = /Layout|Home|Getting started|Using components|Updates and troubleshooting|Component usage/;
  const list = await (await fetch("/api/v1/objects/page?limit=200", { cache: "no-store" })).json();
  const pages = (list.data || list).filter(p => /^NXKit - /.test(p.name) && !SKIP.test(p.name));
  const log = [];
  for (const meta of pages) {
    const pg = await (await fetch("/api/v1/objects/page/" + meta.id, { cache: "no-store" })).json();
    const doc = new DOMParser().parseFromString(pg.content, "text/xml");
    if (doc.getElementsByTagName("parsererror").length) { log.push([meta.name, "PARSE ERROR"]); continue; }
    const region = doc.getElementsByTagName("pageregioncontents")[0];
    const comps = [...region.getElementsByTagName("components")][0];
    const kids = () => [...comps.children];
    const changes = [];
    // 1. Wrap any bare component (not a grid or text) in its own grid, cloned from the page's first grid.
    for (const el of kids()) {
      if (/^nxkit__/.test(el.tagName)) {
        const tmpl = kids().find(k => k.tagName === "skuid__grid");
        const g = tmpl.cloneNode(true);
        g.setAttribute("uniqueId", el.getAttribute("uniqueId") + "-g");
        const divs = [...g.getElementsByTagName("division")];
        divs.slice(1).forEach(d => d.parentNode.removeChild(d));
        const dc = divs[0].getElementsByTagName("components")[0];
        while (dc.firstChild) dc.removeChild(dc.firstChild);
        divs[0].setAttribute("minWidth", "320px");
        comps.insertBefore(g, el);
        dc.appendChild(el);
        changes.push("wrapped " + el.getAttribute("uniqueId"));
      }
    }
    // 2. New labels before grids.
    for (const el of kids()) {
      const a = ADD[el.getAttribute("uniqueId")];
      if (el.tagName === "skuid__grid" && a && !kids().some(k => k.getAttribute("uniqueId") === a[0])) {
        const t = doc.createElement("skuid__text");
        t.setAttribute("uniqueId", a[0]);
        t.setAttribute("contents", L(a[1], a[2]));
        comps.insertBefore(t, el);
        changes.push("+" + a[0]);
      }
    }
    // 3. Labels: rewrite old ones, move new-style ones to the 32px column, drop their own spacing.
    for (const el of kids()) {
      const id = el.getAttribute("uniqueId") || "";
      if (el.tagName !== "skuid__text" || /intro|^nx-doc/.test(id)) continue;
      if (REWRITE[id]) { el.setAttribute("contents", L(REWRITE[id][0], REWRITE[id][1])); changes.push("~" + id); }
      else {
        const c = el.getAttribute("contents") || "";
        if (c.indexOf("margin:20px 24px 2px") >= 0) { el.setAttribute("contents", c.replace("margin:20px 24px 2px", "margin:24px 32px 8px")); changes.push("~" + id); }
      }
      [...el.children].filter(k => k.tagName === "styles").forEach(k => el.removeChild(k));
    }
    // 4. Every example grid: the docs column, 16px below.
    for (const el of kids()) {
      if (el.tagName !== "skuid__grid") continue;
      let st = [...el.children].find(k => k.tagName === "styles");
      if (!st) { st = doc.createElement("styles"); el.appendChild(st); }
      [...st.children].filter(k => k.tagName === "spacing").forEach(k => st.removeChild(k));
      const sp = doc.createElement("spacing");
      sp.setAttribute("top", "0"); sp.setAttribute("right", "4"); sp.setAttribute("bottom", "2"); sp.setAttribute("left", "4");
      st.appendChild(sp);
    }
    changes.push("grids:" + kids().filter(k => k.tagName === "skuid__grid").length);
    const xml = new XMLSerializer().serializeToString(doc);
    const r = await fetch("/api/v1/objects/page/" + meta.id, { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify({ content: xml }) });
    log.push([meta.name.replace("NXKit - ", ""), r.status, changes.join(" ")]);
  }
  window.__restyle = log;
  return log;
})();
