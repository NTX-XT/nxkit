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
function toDay(v) {
  if (v == null || v === "") return null;
  if (v instanceof Date) return new Date(v.getFullYear(), v.getMonth(), v.getDate());
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(v));
  if (m) return new Date(+m[1], +m[2] - 1, +m[3]);
  const d = new Date(v); return isNaN(d) ? null : new Date(d.getFullYear(), d.getMonth(), d.getDate());
}
// "As of" day: a fixed date from a property (handy for demo data), else today.
function asOf(v) { return toDay(v) || toDay(new Date()); }
function addDays(d, n) { const x = new Date(d); x.setDate(x.getDate() + n); return x; }
function dayDiff(a, b) { return Math.round((toDay(a) - toDay(b)) / 86400000); }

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

skuidModule.exports = { withSlots, toError, prop, bool, num, txt, list, forSchema, findModel, anyPage, redraw, publish, subscribe, unsubscribe, runSeq, runNamedSeq, xesc, toDay, asOf, addDays, dayDiff, rows };
