// NX Kit showcase: add docs pages to the showcase app in one go.
//
// Runs in the browser on the Apps origin (for example https://<tenant>.nintex.app/nx-kit),
// signed in as an Apps admin, with the nxDocs helper loaded (localStorage.nxDocsLib).
// For each page definition it:
//   1. creates the page (dependent on NXKit - Layout, in the same solution as the Treemap page),
//      or replaces the content of a page with the same name,
//   2. links it to the app and gives it a route,
//   3. adds a side menu item and its "selected" statement to NXKit - Layout, after `afterNav`,
//   4. runs nxDocs.apply to add the header, "Add it to a page" and properties sections,
//   5. adds a card on Home after the card for `afterNav`'s route.
// It is safe to run twice: existing pages, links, routes, menu items and cards are kept.
//
//   const defs = await (await fetch("<url of pages.json>")).json();
//   await nxAddPages(defs, { afterNav: "treemap", version: "0.9.0" });
//
// A page definition: { name, route, nav, label, icon, group, title, desc, card, prefix, models, body }
// (models and body are XML strings; see LAYOUT.md for the label and grid pattern).
window.nxAddPages = async function (defs, opts) {
  const o = Object.assign({ afterNav: "treemap", template: "NXKit - Treemap", layout: "NXKit - Layout", home: "NXKit - Home", version: null }, opts);
  const api = (p, m, b) => fetch("/api/v1/objects/" + p, { method: m || "GET", cache: "no-store", headers: b ? { "content-type": "application/json" } : {}, body: b ? JSON.stringify(b) : undefined });
  const json = async r => { if (!r.ok) throw new Error(r.status + " " + (await r.text()).slice(0, 200)); return r.status === 204 ? null : r.json(); };
  const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const list = async () => { const l = await json(await api("page?limit=500")); return l.data || l; };
  let pages = await list();
  const byName = n => pages.find(p => p.name === n);
  const tmpl = await json(await api("page/" + byName(o.template).id));
  const layoutMeta = byName(o.layout), homeMeta = byName(o.home);
  const app = (await json(await api("app_page?limit=500"))).find(a => a.page_id === tmpl.id).app_id;
  const appRow = (await json(await api("app?limit=50"))).find(a => a.id === app);
  const tail = tmpl.content.slice(tmpl.content.indexOf("</pageregioncontents>"));
  const log = [];
  for (const d of defs) {
    const content = '<skuid__page unsavedchangeswarning="yes" personalizationmode="server" showsidebar="false" showheader="false"><models>' + d.models +
      '</models><pageregioncontents><pageregioncontent regionid="nx-content" uniqueId="nx-prc-' + d.nav + '"><components>' +
      '<skuid__text uniqueId="' + d.prefix + '-intro" nxDocIntro="1" nxDocTitle="' + esc(d.title) + '" nxDocDesc="' + esc(d.desc) + '" contents="' + esc("<h2>" + esc(d.title) + "</h2><p>" + esc(d.desc) + "</p>") + '"/>' +
      d.body + "</components></pageregioncontent>" + tail;
    const bad = new DOMParser().parseFromString(content, "text/xml").getElementsByTagName("parsererror").length;
    if (bad) { log.push([d.name, "XML error, skipped"]); continue; }
    let pg = byName(d.name), step = [];
    if (pg) { await json(await api("page/" + pg.id, "PATCH", { content })); step.push("content replaced"); }
    else {
      pg = await json(await api("page", "POST", { name: d.name, content, master_page_id: tmpl.master_page_id, api_version: tmpl.api_version, format_version: tmpl.format_version, ntx_container_id: tmpl.ntx_container_id, is_master_page: false, max_auto_saves: 25 }));
      pages = await list(); pg = byName(d.name); step.push("created");
    }
    const links = await json(await api("app_page?limit=500"));
    if (!links.some(l => l.page_id === pg.id && l.app_id === app)) { await json(await api("app_page", "POST", { app_id: app, page_id: pg.id })); step.push("linked"); }
    const routes = await json(await api("route?limit=500"));
    if (!routes.some(r => r.page_id === pg.id)) { await json(await api("route", "POST", { route: d.route, app_id: app, page_id: pg.id, is_active: true, ntx_container_id: tmpl.ntx_container_id })); step.push("route " + d.route); }
    log.push([d.name, pg.id, step.join(", ")]);
  }
  // Side menu: items and statements, in definition order after afterNav.
  const lay = await json(await api("page/" + layoutMeta.id));
  let lc = lay.content; const navUrl = n => appRow.base_url + defs.find(d => d.nav === n).route + "?nav=" + n;
  let afterItem = 'uniqueId="nx-nav-' + o.afterNav + '"', afterStmt = 'uniqueId="nx-nav-sel-' + o.afterNav + '"';
  for (const d of defs) {
    if (lc.indexOf('uniqueId="nx-nav-' + d.nav + '"') < 0) {
      const at = lc.indexOf("</item>", lc.indexOf(afterItem)) + 7;
      const item = '<item label="' + esc(d.label) + '" uniqueId="nx-nav-' + d.nav + '" icon="sk-webicon-material-icons:' + d.icon + '"><actions><action type="redirect" window="self" url="' + esc(navUrl(d.nav)) + '"/></actions><renderConditions/><enableConditions/><selectedConditions><condition sourcetype="statement" sourcestatement="nx-nav-sel-' + d.nav + '"/></selectedConditions><styleVariantConditions/></item>';
      lc = lc.slice(0, at) + item + lc.slice(at);
    }
    if (lc.indexOf('uniqueId="nx-nav-sel-' + d.nav + '"') < 0) {
      const at = lc.indexOf("</statement>", lc.indexOf(afterStmt)) + 12;
      const st = '<statement label="Nav selected: ' + esc(d.label) + '" uniqueId="nx-nav-sel-' + d.nav + '" logictype="nested" logic="and"><condition type="fieldvalue" value="' + d.nav + '" enclosevalueinquotes="true" fieldmodel="NxShell" sourcetype="param" nosourcerowbehavior="deactivate" operator="=" sourceparam="nav"/></statement>';
      lc = lc.slice(0, at) + st + lc.slice(at);
    }
    afterItem = 'uniqueId="nx-nav-' + d.nav + '"'; afterStmt = 'uniqueId="nx-nav-sel-' + d.nav + '"';
  }
  if (lc !== lay.content) { if (new DOMParser().parseFromString(lc, "text/xml").getElementsByTagName("parsererror").length) throw new Error("Layout XML broken, not saved"); await json(await api("page/" + layoutMeta.id, "PATCH", { content: lc })); log.push(["Layout", "menu updated"]); }
  // Docs sections.
  for (const d of defs) { const r = await window.nxDocs.apply(d.name, d.group || "Data display"); log.push([d.name, "docs " + r.status + ", " + r.comps.join("/")]); }
  // Home cards (the cards are HTML inside a text component, so stored escaped) and version.
  const home = await json(await api("page/" + homeMeta.id));
  let hc = home.content;
  const card = d => '&lt;a href=&quot;' + appRow.base_url + d.route + '?nav=' + d.nav + '&quot; style=&quot;display:block;text-decoration:none;color:#1F2532;background:#FFFFFF;border:1px solid #E3E5EA;border-top:4px solid #2A348A;border-radius:10px;padding:16px&quot;&gt;&lt;div style=&quot;font-weight:700;font-size:16px;margin-bottom:6px&quot;&gt;' + esc(esc(d.label)) + '&lt;/div&gt;&lt;div style=&quot;font-size:13px;color:#5B6070;line-height:1.45&quot;&gt;' + esc(esc(d.card)) + '&lt;/div&gt;&lt;div style=&quot;margin-top:12px;font-size:13px;font-weight:600;color:#2A348A&quot;&gt;Open ' + esc(esc(d.label.charAt(0).toLowerCase() + d.label.slice(1))) + ' →&lt;/div&gt;&lt;/a&gt;';
  let after = (defs.find(d => d.nav === o.afterNav) || {}).route;
  const afterHref = r => '&lt;a href=&quot;' + appRow.base_url + r + '?nav=';
  let anchor = hc.indexOf(afterHref(after || "/" + o.afterNav));
  for (const d of defs) {
    if (hc.indexOf(afterHref(d.route)) >= 0) { anchor = hc.indexOf(afterHref(d.route)); continue; }
    if (anchor < 0) { log.push(["Home", "no anchor card, " + d.label + " card not added"]); continue; }
    const end = hc.indexOf("&lt;/a&gt;", anchor) + 10;
    hc = hc.slice(0, end) + card(d) + hc.slice(end); anchor = end;
  }
  if (o.version) hc = hc.replace(/(Version |version |v)0\.\d+\.\d+/g, (m, p) => p + o.version);
  if (hc !== home.content) { await json(await api("page/" + homeMeta.id, "PATCH", { content: hc })); log.push(["Home", "cards and version updated"]); }
  return log;
};
