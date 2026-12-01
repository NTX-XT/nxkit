// NX Kit showcase: sample files for the NXKit Documents table.
//
// Called by the sample data loader after it creates the Documents rows:
//   await window.NX_DOC_FILES(model, rowIds, rows)
// For each row it makes the sample files in the browser (no downloads, no
// outside hosts): small PDFs from a built-in writer, PNG diagrams drawn on a
// canvas, and Markdown, text and CSV files. Each file is uploaded through the
// model's data source (the platform's file service) and the row's Files field
// is set to the new ids, then the model is saved once.
(function () {
  // ---------- tiny PDF writer: A4, Helvetica, wrapped paragraphs ----------
  function pdfBlob(title, blocks) {
    const W = 595, H = 842, M = 56, LH = 15;
    const asc = s => String(s).replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/[–—]/g, "-").replace(/[^\x20-\x7e]/g, "");
    const esc = s => asc(s).replace(/[\\()]/g, m => "\\" + m);
    const wrap = (t, n) => { const out = []; let line = ""; asc(t).split(/\s+/).forEach(w => { if ((line + " " + w).trim().length > n) { out.push(line.trim()); line = w; } else line += " " + w; }); if (line.trim()) out.push(line.trim()); return out; };
    const pages = []; let ops = [], y = H - M;
    const newPage = () => { pages.push(ops); ops = []; y = H - M; };
    const text = (font, size, x, t) => ops.push("BT /" + font + " " + size + " Tf " + x + " " + y + " Td (" + esc(t) + ") Tj ET");
    // header band
    ops.push("0.106 0.408 0.894 rg 0 " + (H - 28) + " " + W + " 28 re f");
    ops.push("1 1 1 rg"); y = H - 19; text("F2", 10, M, "Safalo Help Centre"); ops.push("0 0 0 rg");
    y = H - M - 20; text("F2", 20, M, title); y -= 30;
    blocks.forEach(b => {
      if (b.h) { if (y < M + 60) newPage(); y -= 6; text("F2", 13, M, b.h); y -= LH + 4; return; }
      const items = b.li ? b.li.map(x => ({ t: x, bullet: true })) : [{ t: b.p || "" }];
      items.forEach(it => {
        wrap(it.t, it.bullet ? 84 : 90).forEach((ln, i) => {
          if (y < M) newPage();
          if (it.bullet && i === 0) text("F1", 10.5, M, "-");
          text("F1", 10.5, it.bullet ? M + 12 : M, ln); y -= LH;
        });
        y -= 4;
      });
      y -= 4;
    });
    pages.push(ops);
    const objs = [];
    objs[1] = "<< /Type /Catalog /Pages 2 0 R >>";
    objs[3] = "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>";
    objs[4] = "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>";
    const kids = [];
    pages.forEach((p, i) => {
      const n = 5 + i * 2, footer = "BT /F1 8 Tf " + M + " 30 Td (" + esc("Fictional sample document for the NX Kit showcase. Page " + (i + 1) + " of " + pages.length) + ") Tj ET";
      const stream = p.concat([footer]).join("\n");
      objs[n] = "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 " + W + " " + H + "] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents " + (n + 1) + " 0 R >>";
      objs[n + 1] = "<< /Length " + stream.length + " >>\nstream\n" + stream + "\nendstream";
      kids.push(n + " 0 R");
    });
    objs[2] = "<< /Type /Pages /Kids [" + kids.join(" ") + "] /Count " + pages.length + " >>";
    let out = "%PDF-1.4\n"; const off = [];
    for (let i = 1; i < objs.length; i++) { off[i] = out.length; out += i + " 0 obj\n" + objs[i] + "\nendobj\n"; }
    const x = out.length;
    out += "xref\n0 " + objs.length + "\n0000000000 65535 f \n" + off.slice(1).map(o => String(o).padStart(10, "0") + " 00000 n \n").join("");
    out += "trailer\n<< /Size " + objs.length + " /Root 1 0 R >>\nstartxref\n" + x + "\n%%EOF";
    return new Blob([out], { type: "application/pdf" });
  }

  // ---------- canvas pictures ----------
  function png(w, h, draw) {
    const c = document.createElement("canvas"); c.width = w; c.height = h;
    const g = c.getContext("2d"); g.fillStyle = "#FFFFFF"; g.fillRect(0, 0, w, h);
    g.font = "16px Arial, sans-serif"; g.textBaseline = "middle"; draw(g, w, h);
    return new Promise(r => c.toBlob(r, "image/png"));
  }
  const NAVY = "#223046", BLUE = "#1B68E4", GREEN = "#0E7A44", ORANGE = "#E8833A", GREY = "#E3E5E8", MUTED = "#6F7887";
  function box(g, x, y, w, h, fill, label, colour) {
    g.fillStyle = fill; g.beginPath(); g.roundRect ? g.roundRect(x, y, w, h, 8) : g.rect(x, y, w, h); g.fill();
    if (label) { g.fillStyle = colour || "#FFFFFF"; g.font = "bold 15px Arial, sans-serif"; g.textAlign = "center"; g.fillText(label, x + w / 2, y + h / 2); g.textAlign = "left"; }
  }
  function arrow(g, x1, y1, x2, y2) {
    g.strokeStyle = MUTED; g.lineWidth = 2; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke();
    const a = Math.atan2(y2 - y1, x2 - x1); g.beginPath(); g.moveTo(x2, y2); g.lineTo(x2 - 10 * Math.cos(a - 0.4), y2 - 10 * Math.sin(a - 0.4)); g.lineTo(x2 - 10 * Math.cos(a + 0.4), y2 - 10 * Math.sin(a + 0.4)); g.fillStyle = MUTED; g.fill();
  }
  const pics = {
    portal: () => png(960, 600, (g, w, h) => {
      box(g, 0, 0, w, 56, NAVY, ""); g.fillStyle = "#fff"; g.font = "bold 20px Arial"; g.fillText("Safalo Service Desk", 24, 28);
      box(g, 0, 56, 200, h - 56, "#F1F2F3", "");
      ["Home", "My requests", "Raise a request", "Help centre", "Approvals"].forEach((t, i) => { g.fillStyle = i === 0 ? BLUE : NAVY; g.font = "15px Arial"; g.fillText(t, 24, 96 + i * 40); });
      [["Open requests", "4", BLUE], ["Awaiting approval", "2", ORANGE], ["Closed this month", "11", GREEN]].forEach((k, i) => {
        box(g, 230 + i * 240, 86, 220, 110, "#fff", ""); g.strokeStyle = GREY; g.strokeRect(230 + i * 240, 86, 220, 110);
        g.fillStyle = MUTED; g.font = "14px Arial"; g.fillText(k[0], 250 + i * 240, 116); g.fillStyle = k[2]; g.font = "bold 40px Arial"; g.fillText(k[1], 250 + i * 240, 162);
      });
      g.fillStyle = NAVY; g.font = "bold 16px Arial"; g.fillText("Recent requests", 230, 236);
      ["REQ-2026-0141  Laptop replacement  In review", "REQ-2026-0138  Car park access card  Approved", "REQ-2026-0132  Expense claim query  Closed"].forEach((t, i) => { g.strokeStyle = GREY; g.strokeRect(230, 256 + i * 52, 700, 44); g.fillStyle = NAVY; g.font = "15px Arial"; g.fillText(t, 248, 278 + i * 52); });
      g.fillStyle = MUTED; g.font = "12px Arial"; g.fillText("Illustration of a fictional portal for the NX Kit showcase.", 230, h - 24);
    }),
    process: () => png(1000, 420, (g, w, h) => {
      g.fillStyle = NAVY; g.font = "bold 22px Arial"; g.fillText("How a request moves", 40, 40);
      const steps = [["Raise", BLUE], ["Triage", BLUE], ["Approve", ORANGE], ["Do the work", BLUE], ["Close", GREEN]];
      steps.forEach((s, i) => { box(g, 40 + i * 190, 150, 150, 70, s[1], s[0]); if (i) arrow(g, 40 + i * 190 - 38, 185, 40 + i * 190 - 4, 185); });
      g.fillStyle = MUTED; g.font = "15px Arial";
      ["You, in the portal", "Service desk, 1 day", "Budget owner over $1,000", "Assigned team", "You confirm it's done"].forEach((t, i) => g.fillText(t, 40 + i * 190, 250));
      g.fillText("Rejected requests come back to you with a reason.", 40, 330);
    }),
    siteMap: () => png(900, 600, (g, w, h) => {
      box(g, 0, 0, w, h, "#EEF3EA", ""); g.fillStyle = NAVY; g.font = "bold 22px Arial"; g.fillText("Eagle Farm Depot: site map", 30, 36);
      box(g, 60, 90, 300, 180, "#C9D3DE", "Warehouse", NAVY); box(g, 420, 90, 200, 120, "#C9D3DE", "Workshop", NAVY); box(g, 660, 90, 180, 120, "#C9D3DE", "Office", NAVY);
      box(g, 420, 260, 420, 140, "#D8D8D8", "Loading yard", NAVY); box(g, 60, 320, 300, 80, "#F6E3B4", "Visitor parking", NAVY);
      box(g, 60, 450, 160, 70, GREEN, "Assembly point"); box(g, 680, 450, 160, 70, "#C62828", "First aid");
      g.strokeStyle = ORANGE; g.lineWidth = 6; g.setLineDash([14, 10]); g.beginPath(); g.moveTo(380, 560); g.lineTo(380, 80); g.stroke(); g.setLineDash([]);
      g.fillStyle = ORANGE; g.font = "bold 14px Arial"; g.fillText("Walkway (stay inside the lines)", 390, 545);
    }),
    logo: () => png(800, 400, (g, w, h) => {
      g.fillStyle = BLUE; g.beginPath(); g.arc(200, 200, 110, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#fff"; g.beginPath(); g.arc(200, 200, 60, Math.PI * 0.2, Math.PI * 1.6); g.lineWidth = 26; g.strokeStyle = "#fff"; g.stroke();
      g.fillStyle = NAVY; g.font = "bold 84px Arial"; g.fillText("Safalo", 340, 200);
      g.fillStyle = MUTED; g.font = "20px Arial"; g.fillText("Fictional brand for the NX Kit showcase", 344, 262);
    })
  };

  const txt = (s, type) => new Blob([s], { type: type || "text/plain" });

  // ---------- the library: files per document title ----------
  const LIB = {
    "Getting started with the Service Desk": () => [
      ["getting-started.pdf", pdfBlob("Getting started with the Service Desk", [
        { p: "The Safalo Service Desk is where you ask for help, equipment, access and approvals. This guide takes ten minutes and covers everything you need on day one." },
        { h: "Sign in" }, { p: "Open the portal from the Safalo intranet and sign in with your work account. The first time, check your name, site and manager on the Profile page." },
        { h: "What you can do" }, { li: ["Raise a request and follow it to done.", "Approve requests that need your sign-off.", "Find guides, policies and forms in the Help centre.", "See what changed in the latest release notes."] },
        { h: "Getting help" }, { p: "If something in the portal doesn't work, raise a request with the category IT and include a screenshot. Urgent issues: call the service desk on extension 4400." }])],
      ["service-desk-home.png", pics.portal()]
    ],
    "How to raise a request": () => [
      ["raise-a-request.pdf", pdfBlob("How to raise a request", [
        { p: "Every request follows the same five steps. Most are done within three working days." },
        { h: "1. Raise" }, { p: "Choose Raise a request, pick a category and describe what you need. Attach quotes or photos; they stay with the request." },
        { h: "2. Triage" }, { p: "The service desk checks the request within one working day and assigns it to a team." },
        { h: "3. Approve" }, { p: "Requests over $1,000 go to the budget owner. You'll see who is approving and how long they have." },
        { h: "4. Do the work" }, { p: "The assigned team updates the request as they go. Comments notify you." },
        { h: "5. Close" }, { p: "Confirm the work is done. If it isn't, reopen the request within 14 days." }])],
      ["request-process.png", pics.process()]
    ],
    "Expense policy 2026": () => [
      ["expense-policy-2026.pdf", pdfBlob("Expense policy 2026", [
        { p: "This policy covers costs you pay personally while working for Safalo and how they are reimbursed." },
        { h: "What you can claim" }, { li: ["Travel booked through the travel portal.", "Meals while travelling overnight, up to $85 a day.", "Equipment approved in a request before purchase.", "Training approved by your manager."] },
        { h: "What you can't claim" }, { li: ["Alcohol, unless approved for a client event.", "Personal travel added to a work trip.", "Fines and penalties."] },
        { h: "How to claim" }, { p: "Raise an Expense claim request within 60 days, attach every receipt and pick the cost centre. Claims are paid in the next pay run after approval." },
        { h: "Approval limits" }, { p: "Up to $500: your manager. $500 to $5,000: budget owner. Over $5,000: finance director." }])]
    ],
    "Travel booking checklist": () => [
      ["travel-checklist.md", txt("# Travel booking checklist\n\n- [ ] Trip approved in a Travel request\n- [ ] Flights booked in the travel portal (economy under 6 hours)\n- [ ] Hotel within the city rate\n- [ ] Car hire only if no public transport\n- [ ] Insurance letter downloaded\n- [ ] Itinerary shared with your manager\n- [ ] Receipts kept for the expense claim\n\n_Fictional sample for the NX Kit showcase._\n", "text/markdown")]
    ],
    "Site safety induction": () => [
      ["site-safety-induction.pdf", pdfBlob("Site safety induction", [
        { p: "Everyone visiting or working at a Safalo depot completes this induction before entering the yard." },
        { h: "Before you arrive" }, { li: ["Wear closed shoes and a high-visibility vest.", "Sign in at the office and collect a visitor pass.", "Tell your host about any medical conditions they should know."] },
        { h: "On site" }, { li: ["Stay inside the marked walkways.", "Forklifts have right of way.", "No phones while walking in the loading yard."] },
        { h: "In an emergency" }, { p: "Follow the wardens to the assembly point shown on the site map. Do not return for belongings. First aid is next to the loading yard." }])],
      ["eagle-farm-site-map.png", pics.siteMap()]
    ],
    "Supplier onboarding pack": () => [
      ["supplier-onboarding.pdf", pdfBlob("Supplier onboarding pack", [
        { p: "New suppliers complete the details sheet and send it with their insurance certificate before the first order." },
        { h: "What we need" }, { li: ["Company name, ABN or tax number and address.", "Bank details on letterhead.", "Public liability insurance certificate.", "A contact for orders and one for accounts."] },
        { h: "Timing" }, { p: "Procurement checks the details within five working days. Orders can't be placed until the supplier is approved." }])],
      ["supplier-details.csv", txt("Field,Value\nCompany name,\nTax number,\nStreet address,\nOrders contact,\nOrders email,\nAccounts contact,\nAccounts email,\nInsurance expiry (YYYY-MM-DD),\n", "text/csv")]
    ],
    "Brand kit": () => [
      ["safalo-logo.png", pics.logo()],
      ["brand-colours.txt", txt("Safalo brand colours (fictional)\n\nBlue    #1B68E4  links, buttons, highlights\nNavy    #223046  text and headers\nGreen   #0E7A44  success, approved\nOrange  #E8833A  attention, awaiting\nGrey    #E3E5E8  borders and dividers\n")]
    ],
    "Release notes: November": () => [
      ["release-notes-november.md", txt("# Service Desk release notes: November\n\n## New\n- Attach files to a request when you raise it.\n- Sign off completed work on screen.\n- Help centre: search guides, policies and forms.\n\n## Fixed\n- Approvers saw the wrong cost centre on some requests.\n- Comments with @mentions now notify the person mentioned.\n\n_Fictional sample for the NX Kit showcase._\n", "text/markdown")]
    ]
  };

  // Upload with a few retries: the file service can time out on a busy tenant.
  async function upload(t, ds, file, ref) {
    let last;
    for (let k = 0; k < 2; k++) {
      try { return await t.uploadFile(ds, file, file.name, ref); }
      catch (e) { last = e; await new Promise(r => setTimeout(r, 1500)); }
    }
    throw last;
  }

  window.NX_DOC_FILES = async function (model, ids, rows, field, onStatus) {
    field = field || "files";
    const ds = model.dataSource, t = ds && ds.getDataSourceType && ds.getDataSourceType();
    if (!t || typeof t.uploadFile !== "function") return 0; // tenant without Tables file fields: rows only
    try { if (model.hasChanged) model.cancel(); } catch (e) { }
    await model.updateData();
    let n = 0; const skipped = []; window.NX_DOC_FILES_SKIPPED = skipped;
    for (let i = 0; i < ids.length; i++) {
      const make = LIB[(rows[i] || {}).name]; if (!make) continue;
      const row = model.getRows().find(r => r._id === ids[i]); if (!row) continue;
      const list = [];
      for (const f of make()) {
        const blob = await f[1];
        if (onStatus) onStatus("Adding sample files… " + f[0]);
        // A file that won't upload is skipped, so one blocked upload doesn't stop the rest.
        try { list.push(await upload(t, ds, new File([blob], f[0], { type: blob.type }), { entity: model.objectName, field: field, record: row._id })); n++; }
        catch (e) { skipped.push(f[0]); }
      }
      // Save each document as it's done, so a later failure doesn't lose these.
      if (!list.length) continue;
      const upd = {}; upd[field] = list.map(x => x.id).join(";"); upd[field + "__rel"] = list;
      model.updateRow(row, upd);
      const r = await model.save();
      if (r && r.totalsuccess === false) throw new Error("Documents: saving the files failed");
    }
    model.emptyData();
    return n;
  };
})();
