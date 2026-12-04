// NX Kit: shared helpers for components (not a component itself).
//
// Components load this shared module by file name. Keep it free of any
// component-specific wording: everything a user sees comes from properties.

// Property value with the schema default as fallback.
function prop(schema, s, key) {
  const v = s[key];
  if (v === undefined || v === null) { const d = schema.attributes[key]; return d ? d.default : undefined; }
  return v;
}
function bool(schema, s, key) { const v = prop(schema, s, key); return v === true || v === "true"; }
function num(schema, s, key) { const n = Number(prop(schema, s, key)); return isNaN(n) ? 0 : n; }
// Text property with {placeholders} filled in.
function txt(schema, s, key, vars) {
  let t = String(prop(schema, s, key) == null ? "" : prop(schema, s, key));
  if (vars) Object.keys(vars).forEach(k => { t = t.split("{" + k + "}").join(String(vars[k])); });
  return t;
}
// Comma-separated property as a trimmed list ("Open, In Review" -> ["Open","In Review"]).
function list(schema, s, key) {
  return String(prop(schema, s, key) || "").split(",").map(x => x.trim()).filter(Boolean);
}
// Bind the helpers to one schema so components can call P(s,"key") etc.
function forSchema(schema) {
  return {
    prop: (s, k) => prop(schema, s, k), bool: (s, k) => bool(schema, s, k), num: (s, k) => num(schema, s, k),
    txt: (s, k, v) => txt(schema, s, k, v), list: (s, k) => list(schema, s, k)
  };
}

// Resolve a model property: the composer may hand over the live Model or its id.
function findModel(ref) {
  if (!ref) return null;
  if (typeof ref === "object" && ref.data !== undefined) {
    let page = null;
    try { page = skuid.runtime.getPageList().find(p => p.model && p.model.getModel && p.model.getModel(ref.id) === ref) || null; } catch (e) { }
    return { model: ref, page };
  }
  try {
    for (const p of skuid.runtime.getPageList()) { const m = p.model && p.model.getModel && p.model.getModel(ref); if (m) return { model: m, page: p }; }
  } catch (e) { }
  return null;
}
function anyPage() { try { return skuid.runtime.getPageList()[0]; } catch (e) { return null; } }

// Redraw. Works only if every element the component renders has a key: Apps
// renders with maquette, which throws (and silently stops repainting) when
// unkeyed siblings with the same tag come and go.
function redraw(c) {
  try {
    if (typeof c.scheduleVirtualRender === "function") return c.scheduleVirtualRender();
    if (typeof c.renderNow === "function") return c.renderNow();
  } catch (e) { }
}
function publish(name, payload) { try { skuid.events.publish(name, [payload]); } catch (e) { } }
// A component that redraws when models load should also redraw after a save,
// so read-only views (rating summary, progress, KPI) pick up changes made elsewhere on the page.
function subscribe(name, fn) {
  try {
    if (name === "models.loaded") return [skuid.events.subscribe(name, fn), skuid.events.subscribe("models.saved", fn)];
    return skuid.events.subscribe(name, fn);
  } catch (e) { return null; }
}
function unsubscribe(sub) { (Array.isArray(sub) ? sub : [sub]).forEach(x => { try { if (x) skuid.events.unsubscribe(x); } catch (e) { } }); }

// Run stock data-source actions through a throwaway reusable action sequence.
// Action sequences reject with a plain object ({ status, statusCode, body, message }),
// not an Error. Turn anything into an Error with a readable message, e.g. "404 Not Found".
function toError(e) {
  if (e instanceof Error) return e;
  if (e && typeof e === "object") {
    const body = typeof e.body === "string" ? e.body : (e.body && (e.body.message || e.body.error)) || "";
    const msg = [e.statusCode, e.message || body].filter(Boolean).join(" ").trim();
    return new Error(msg || "error");
  }
  return new Error(String(e || "error"));
}
let seqN = 0;
const xesc = v => String(v == null ? "" : v).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
function runSeq(page, actionsXml, inputs) {
  const id = "nxkit-rt-" + Date.now() + "-" + (seqN++);
  const xml = '<actionsequence id="' + id + '" label="' + id + '" type="reusable"><actions>' + actionsXml + "</actions><inputs/></actionsequence>";
  const AS = (page || anyPage()).actionSequences;
  AS.createReusableFromXml(xml);
  return Promise.resolve(AS.getById(id).run(inputs || {})).then(r => {
    if (r && r.status === "error") throw toError(r);
    return r;
  }, e => { throw toError(e); });
}
// Run an existing reusable action sequence on the page by its name or id.
function runNamedSeq(nameOrId, inputs) {
  for (const p of (skuid.runtime.getPageList() || [])) {
    const AS = p.actionSequences; if (!AS) continue;
    let seq = null;
    try { seq = AS.getById(nameOrId); } catch (e) { }
    if (!seq) { try { seq = (AS.getAll ? AS.getAll() : []).find(x => x && (x.name === nameOrId || x.label === nameOrId)); } catch (e) { } }
    if (seq) return Promise.resolve(seq.run(inputs || {})).then(r => { if (r && r.status === "error") throw toError(r); return r; }, e => { throw toError(e); });
  }
  return Promise.reject(new Error("Action sequence not found: " + nameOrId));
}

// ---------- dates (local calendar days, no time zone surprises) ----------
// Accepts "2026-11-15", "2026-11-15T10:00:00Z", a Date or a number.
// A date-only value ("2026-11-15", how Tables sends a Date column) is that calendar day.
// Anything with a time is an instant, so it lands on the viewer's local day: a record
// made at 9 am on 1 Dec in Melbourne is 2026-11-30T22:00Z, and must count as 1 Dec.
function toDay(v) {
  if (v == null || v === "") return null;
  if (v instanceof Date) return isNaN(v) ? null : new Date(v.getFullYear(), v.getMonth(), v.getDate());
  const s = String(v).trim();
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
  if (m) return new Date(+m[1], +m[2] - 1, +m[3]);
  // "+0000" offsets (no colon) aren't parsed by every browser.
  const d = new Date(typeof v === "number" ? v : s.replace(/([+-]\d\d)(\d\d)$/, "$1:$2"));
  return isNaN(d) ? null : new Date(d.getFullYear(), d.getMonth(), d.getDate());
}
// Subresource integrity for the default library URLs (hashes of the exact npm files unpkg
// serves). A tampered or swapped file is refused by the browser. A builder who points a
// component at their own copy gets no hash, so their file loads as they set it.
const SRI = {
  "https://unpkg.com/maplibre-gl@4.3.2/dist/maplibre-gl.js": "sha384-tadmmhpxUhgmddNivAQUc2SdFDDOC4r7Ic5ULA6gpBezkqTK7abjgq3D/lHO+qfm",
  "https://unpkg.com/maplibre-gl@4.3.2/dist/maplibre-gl.css": "sha384-m6tadjb5ohv1Fw3GJynIWn5c1scKfW7kxSXuDrhlq1gdXPn7I7UL0sSKDfCUErOb",
  "https://unpkg.com/@zxing/library@0.21.3/umd/index.min.js": "sha384-BzBxP10ZE72aitqj5UMmUsbKFliP/DZqA8Wq+BNNhlIJDGoEd1tpkMYXOg9+n6sB",
  "https://unpkg.com/pdfjs-dist@3.11.174/build/pdf.min.js": "sha384-/1qUCSGwTur9vjf/z9lmu/eCUYbpOTgSjmpbMQZ1/CtX2v/WcAIKqRv+U1DUCG6e",
  "https://unpkg.com/tesseract.js@5.1.1/dist/tesseract.min.js": "sha384-GJqSu7vueQ9qN0E9yLPb3Wtpd7OrgK8KmYzC8T1IysG1bcvxvIO4qtYR/D3A991F"
};
// Put the hash (and the CORS mode SRI needs) on a <script> or <link> element.
function withSri(el, url) {
  const h = SRI[String(url || "").trim()];
  if (h) { el.integrity = h; el.crossOrigin = "anonymous"; }
  return el;
}
// A URL from record data or a property, made safe to navigate to: http(s), mailto and tel,
// or a relative link. Anything else (javascript:, data:, vbscript:...) gives null.
function safeUrl(u) {
  const s = String(u == null ? "" : u).trim();
  if (!s) return null;
  try {
    const p = new URL(s, location.href);
    return /^(https?:|mailto:|tel:)$/.test(p.protocol) ? p.href : null;
  } catch (e) { return null; }
}
// "As of" day: a fixed date from a property (handy for demo data), else today.
function asOf(v) { return toDay(v) || toDay(new Date()); }
function addDays(d, n) { const x = new Date(d); x.setDate(x.getDate() + n); return x; }
function dayDiff(a, b) { return Math.round((toDay(a) - toDay(b)) / 86400000); }

// Switch off the filter conditions a component put on other models (st.applied), for example
// when it is removed from the page, and requery each model once. A component records the model
// it filtered as st.appliedModel when it applies conditions. Safe when the model has gone.
function clearApplied(st) {
  if (!st || !Array.isArray(st.applied) || !st.applied.length) return;
  const list = st.applied;
  st.applied = [];
  const models = [];
  list.forEach(cond => {
    const m = st.appliedModel;
    if (!m || typeof m.deactivateCondition !== "function") return;
    try { m.deactivateCondition(cond); } catch (e) { }
    if (models.indexOf(m) < 0) models.push(m);
  });
  st.appliedModel = null;
  models.forEach(m => {
    try { if (typeof m.updateData === "function") Promise.resolve(m.updateData()).catch(() => { }); } catch (e) { }
  });
}

// Rows of a model, safely.
function rows(f) { return (f && f.model && f.model.data) || []; }

// ---- Numbered slot properties (NX Kit property standard, 16 Nov 2026) ----
// Builders enter lists and value maps as numbered rows (col1Value, col1Label, col2Value ...).
// withSlots turns the rows into the text form the components already parse, so pages saved
// before the standard (which only hold the text form) keep working unchanged.
function slotVal(v, d) { if (v && typeof v === "object") v = v.id || (v.getId && v.getId()) || ""; return v === undefined || v === null || String(v).trim() === "" ? (d || "") : String(v).trim(); }
function slotRows(s, prefix, max, keys) {
  const rows = [];
  for (let n = 1; n <= max; n++) {
    const row = { _n: n };
    keys.forEach(k => { row[k] = slotVal(s[prefix + n + k]); });
    if (row[keys[0]] !== "") rows.push(row);
  }
  return rows;
}
function slotText(rows, first, fmt, s) {
  const parts = String(fmt).split(":"), kind = parts[0], a = (parts[1] || "").split(",");
  if (kind === "list") return rows.map(r => r[first]).join(", ");
  if (kind === "listAll") return rows.map(r => r[a[0]] || slotVal(s[a[1]])).join(", ");
  if (kind === "bar") return rows.map(r => r[first]).join("|");
  if (kind === "mapd") return rows.map(r => r[first] + "=" + (r[a[0]] || a[1])).join(", ");
  if (kind === "map") return rows.filter(r => r[a[0]] !== "").map(r => r[first] + "=" + r[a[0]]).join(", ");
  if (kind === "match") return rows.filter(r => a.some(k => r[k] !== "")).map(r => r[first] + "=" + a.map(k => r[k]).filter(Boolean).join("|")).join("; ");
  if (kind === "moves") { const byN = {}; rows.forEach(r => { byN[r._n] = r[first]; }); return rows.filter(r => r[a[0]] !== "").map(r => r[first] + ">" + r[a[0]].split(/[;,]/).map(x => byN[x.trim().replace(/^c/, "")]).filter(Boolean).join("|")).join("; "); }
  if (kind === "people") return rows.map(r => (r[a[0]] ? r[a[0]] + "=" : "") + r[first] + (r[a[1]] ? "|" + r[a[1]] : "")).join(", ");
  if (kind === "fieldmap") return rows.filter(r => r[a[0]] !== "").map(r => r[first] + "=" + r[a[0]] + (r[a[1]] ? "|" + r[a[1]] : "")).join(", ");
  return undefined;
}
function withSlots(s, rules) {
  if (!s || !rules || !rules.length) return s;
  let out = null;
  const set = (k, v) => { if (v === undefined || v === null) return; out = out || Object.create(s); out[k] = v; };
  rules.forEach(r => {
    try {
      if (r.join) { const x = slotVal(s[r.join[0]]), y = slotVal(s[r.join[1]]); if (x !== "" && y !== "") set(r.to, x + ", " + y); }
      else if (r.when) { const f = slotVal(s[r.when[0]]); if (f !== "") set(r.to, f + (slotVal(s[r.when[1]]) === "isnot" ? "!=" : "=") + slotRows(s, r.when[2], r.when[3], ["Value"]).map(x => x.Value).join(",")); }
      else { const rows = slotRows(s, r.p, r.m, r.k); if (rows.length) r.o.forEach(o => set(o[0], slotText(rows, r.k[0], o[1], s))); }
    } catch (e) { }
  });
  return out || s;
}

// ---- Tables file fields (Nintex Apps 17.14.2 and later) ----
// A Tables "File" column arrives in a model as a field holding the file ids,
// joined with ";", plus "<field>__rel": [{ id, name, size, contentType }].
// Upload, download and metadata go through the model's data source type, so the
// platform handles the gateway and sign-in; nothing here touches tokens or URLs.
// An upload only becomes part of the record when the model is saved with the new
// id list; until then the file is staged.
function fileApi(f) {
  const m = f && f.model; const ds = m && m.dataSource;
  let t = null; try { t = ds && ds.getDataSourceType && ds.getDataSourceType(); } catch (e) { t = null; }
  return t && typeof t.uploadFile === "function" && typeof t.getFile === "function" ? { m: m, ds: ds, t: t } : null;
}
function isFileField(f, field) {
  try { const fd = f.model.getField(field); return !!fd && String(fd.displaytype || fd.display_type || "").toUpperCase() === "FILE"; } catch (e) { return false; }
}
function fileRef(m, row, field) { return { entity: m.objectName, field: field, record: row._id || row.id || row.Id }; }
function fileIds(m, row, field) {
  let v; try { v = m.getFieldValue(row, field, true); } catch (e) { v = row[field]; }
  return String(v == null ? "" : v).split(";").map(x => x.trim()).filter(Boolean);
}
// The files on a row, newest last: [{ id, name, size, contentType }].
function fileList(f, row, field) {
  const ids = fileIds(f.model, row, field);
  const rel = Array.isArray(row[field + "__rel"]) ? row[field + "__rel"] : [];
  const byId = {}; rel.forEach(x => { if (x && x.id) byId[x.id] = x; });
  return ids.map(id => byId[id] || { id: id, name: id });
}
// On load a row carries only the ids; names, sizes and types come from the data
// source. Returns the list when every file has its details, otherwise null, and
// fetches the missing details once, then redraws c.
const fileMetaLoads = new WeakMap(); // row object -> { key: promise }
function fileListOrLoad(f, row, field, c) {
  const list = fileList(f, row, field);
  const miss = list.filter(x => !x.contentType).map(x => x.id);
  if (!miss.length) return list;
  const a = fileApi(f); if (!a) return list;
  // Per row object: a model reload brings new row objects, which need their own details.
  let per = fileMetaLoads.get(row); if (!per) { per = {}; fileMetaLoads.set(row, per); }
  const key = field + "|" + miss.join(",");
  if (!per[key]) {
    per[key] = a.t.resolveFilesMetadata(a.ds, miss, fileRef(a.m, row, field)).then(files => {
      const byId = {};
      (Array.isArray(row[field + "__rel"]) ? row[field + "__rel"] : []).forEach(x => { if (x && x.id && x.contentType) byId[x.id] = x; });
      (files || []).forEach(x => { if (x && x.id) byId[x.id] = x; });
      miss.forEach(id => { if (!byId[id]) byId[id] = { id: id, name: id, contentType: "application/octet-stream" }; });
      row[field + "__rel"] = Object.keys(byId).map(k => byId[k]); // details only: not a change to save
    }, () => { delete per[key]; });
  }
  // The details can arrive before the component has mounted, when a redraw is
  // ignored, so ask again a little later too.
  per[key].then(() => { if (c) { redraw(c); setTimeout(() => redraw(c), 250); setTimeout(() => redraw(c), 1200); } });
  return null;
}
// Fetch one file's bytes as a Blob.
function fileGet(f, row, field, id) {
  const a = fileApi(f); if (!a) return Promise.reject(new Error("file fields aren't available here"));
  return a.t.getFile(a.ds, id, fileRef(a.m, row, field));
}
// Why a file can't go into the field (limits set on the column), or "".
function fileCheck(f, field, file, countAfter) {
  let fd = null; try { fd = f.model.getField(field); } catch (e) { fd = null; }
  if (!fd) return "";
  const maxMb = Number(fd.maximumFileSizeMb), maxN = Number(fd.maximumItems);
  if (maxMb > 0 && file.size > maxMb * 1048576) return "larger than " + maxMb + " MB";
  if (maxN > 0 && countAfter > maxN) return "the field holds at most " + maxN + " files";
  return "";
}
// Upload a File and add it to the row's field (removing the ids in opts.replace
// first). Updates the row but does not save the model. Resolves to the file's metadata.
function fileAdd(f, row, field, file, opts) {
  const a = fileApi(f); if (!a) return Promise.reject(new Error("file fields aren't available here"));
  const drop = (opts && opts.replace) || [];
  let list = fileList(f, row, field).filter(x => drop.indexOf(x.id) < 0);
  const why = fileCheck(f, field, file, list.length + 1);
  if (why) return Promise.reject(new Error(file.name + ": " + why));
  return a.t.uploadFile(a.ds, file, file.name, fileRef(a.m, row, field)).then(meta => {
    list = list.concat([meta]);
    const upd = {}; upd[field] = list.map(x => x.id).join(";"); upd[field + "__rel"] = list.filter(x => x.contentType); // keep only real details
    a.m.updateRow(row, upd);
    return meta;
  });
}

skuidModule.exports = { withSlots, toError, prop, bool, num, txt, list, forSchema, findModel, anyPage, redraw, publish, subscribe, unsubscribe, runSeq, runNamedSeq, xesc, toDay, safeUrl, withSri, asOf, addDays, dayDiff, rows, clearApplied, fileApi, isFileField, fileIds, fileList, fileListOrLoad, fileGet, fileCheck, fileAdd };
