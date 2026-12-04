// NX Kit: Process map viewer (nxkit__processmap)
//
// Shows process maps inside an Apps page. Nintex Processes pages refuse to be
// framed, so this draws the map natively: a Swimlanes view (SVG, one lane per
// role, start/end, an optional send-back loop) and a Steps view (cards with
// tasks, notes and systems), plus a link to the published map.
//
// Data (all set in properties, no code):
//   - a JSON file, e.g. /files/my-process.json in Apps Files
//   - JSON pasted into a property
//   - a JSON field on a model row (e.g. a Tables long text column)
// Accepted shapes:
//   - a map exported from Nintex Processes (more-options > Export)
//   - NX Kit process JSON: { title, objective, owner, steps:[{title, desc, role,
//     systems, tasks:[], notes:[[title, body]]}], triggers, targets, loop:{from,label}, id }
//   - several processes: an array of either, or { key: process, ... }
// Every word shown is a property (see processmap.schema.js).

const styles = skuidRequire("processmap.styles.js");
const schema = skuidRequire("processmap.schema.js");
const PACK = "nxkit";

// ---------- generic helpers (same pattern as every NX Kit component) ----------
function prop(s, key) {
  const v = s[key];
  if (v === undefined || v === null) { const d = schema.attributes[key]; return d ? d.default : undefined; }
  return v;
}
function bool(s, key) { const v = prop(s, key); return v === true || v === "true"; }
function num(s, key) { const n = Number(prop(s, key)); return isNaN(n) ? 0 : n; }
function txt(s, key, vars) {
  let t = String(prop(s, key) == null ? "" : prop(s, key));
  if (vars) Object.keys(vars).forEach(k => { t = t.split("{" + k + "}").join(String(vars[k])); });
  return t;
}
function findModel(ref) {
  if (!ref) return null;
  if (typeof ref === "object" && ref.data !== undefined) return { model: ref };
  try { for (const p of skuid.runtime.getPageList()) { const m = p.model && p.model.getModel && p.model.getModel(ref); if (m) return { model: m, page: p }; } } catch (e) { }
  return null;
}
function redraw(c) {
  try {
    if (typeof c.scheduleVirtualRender === "function") return c.scheduleVirtualRender();
    if (typeof c.renderNow === "function") return c.renderNow();
    if (typeof c.rerender === "function") return c.rerender();
  } catch (e) { }
}
const strip = v => String(v == null ? "" : v).replace(/<br\s*\/?>/gi, "\n").replace(/<\/p>/gi, "\n").replace(/<[^>]+>/g, "")
  .replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").trim();
const asList = v => Array.isArray(v) ? v : (v == null || v === "" ? [] : [v]);

// ---------- data: normalise any accepted shape into a list of processes ----------
function fromProcessesExport(x, key) {
  const md = x.metadata || {}, els = (((x.definition || {}).content || {}).elements) || [];
  const input = els.find(e => /Input/i.test(e.type || "")) || {}, output = els.find(e => /Output/i.test(e.type || "")) || {};
  const acts = els.filter(e => !/Input|Output/i.test(e.type || "") && e.sequence !== -1).sort((a, b) => (a.sequence || 0) - (b.sequence || 0));
  const rowText = o => Object.keys(o || {}).filter(k => !/^id$|uniqueid/i.test(k)).map(k => strip(o[k])).filter(Boolean).join(" · ");
  return {
    key: key || md.title || "process",
    title: strip(md.title), objective: strip(md.objective), background: strip(md.background), owner: "",
    triggers: asList((input.metadata || {}).triggers).map(rowText).filter(Boolean),
    targets: asList((output.metadata || {}).performanceTargets).map(t => ({ measure: strip(t.measure || t.Measure || ""), target: strip(t.target || t.Target || "") || rowText(t) })),
    steps: acts.map(a => {
      const full = strip(a.description || a.title || "");
      const first = full.split("\n")[0];
      const m = (a.metadata || {});
      return {
        title: first.length > 70 ? first.slice(0, 67) + "…" : first,
        desc: full === first && first.length <= 70 ? "" : full,
        role: strip(asList(a.peopleInvolved).map(p => p && (p.name || p.label || p)).join(", ")),
        systems: strip(asList(a.systems).map(p => p && (p.name || p.label || p)).join(", ")),
        tasks: asList(m.tasks).map(t => strip(t.description || t.title || t)).filter(Boolean),
        notes: asList(m.notes).map(n => [strip(n.title || ""), strip(n.description || "")])
      };
    }),
    id: x.id || md.id || "", url: ""
  };
}
function fromNxKit(p, key) {
  return {
    key: key || p.key || p.title || "process",
    title: strip(p.title || key || ""), nav: p.nav, objective: strip(p.objective), background: strip(p.background), owner: strip(p.owner),
    triggers: asList(p.triggers).map(t => typeof t === "string" ? t : [t.start, t.frequency, t.volume].filter(Boolean).join(" · ")),
    targets: asList(p.targets).map(t => typeof t === "string" ? { measure: t, target: "" } : { measure: t.measure || "", target: t.target || "" }),
    steps: asList(p.steps).map(st => ({
      title: strip(st.title), desc: strip(st.desc || st.description), role: strip(st.role), systems: strip(Array.isArray(st.systems) ? st.systems.join(", ") : st.systems),
      tasks: asList(st.tasks).map(strip), notes: asList(st.notes).map(n => Array.isArray(n) ? [strip(n[0]), strip(n[1])] : [strip(n.title), strip(n.body || n.description)])
    })),
    loop: p.loop && typeof p.loop.from === "number" ? p.loop : null,
    id: p.id || "", url: p.url || ""
  };
}
function normalise(raw) {
  const one = (x, key) => (x && x.definition && x.metadata) ? fromProcessesExport(x, key) : fromNxKit(x, key);
  if (Array.isArray(raw)) return raw.map((x, i) => one(x, (x && x.key) || String(i)));
  if (raw && (raw.steps || (raw.definition && raw.metadata))) return [one(raw)];
  if (raw && Array.isArray(raw.processes)) return raw.processes.map((x, i) => one(x, (x && x.key) || String(i)));
  if (raw && typeof raw === "object") return Object.keys(raw).map(k => one(raw[k], k));
  return [];
}

// ---------- swimlane drawing ----------
function wrap(text, max, lines) {
  const words = String(text || "").split(/\s+/), out = [];
  let cur = "";
  for (const w of words) {
    if ((cur + " " + w).trim().length > max && cur) { out.push(cur); cur = w; } else cur = (cur + " " + w).trim();
    if (out.length === lines) break;
  }
  if (out.length < lines && cur) out.push(cur);
  if (out.length === lines && words.join(" ").length > out.join(" ").length) out[lines - 1] = out[lines - 1].replace(/.{0,1}$/, "…");
  return out;
}
function swimlanes(c, s, h, proc, roles) {
  const st = c._st;
  const LW = 150, CW = Math.max(120, num(s, "columnWidth")), LH = Math.max(64, num(s, "laneHeight"));
  const BW = CW - 36, BH = LH - 30, n = proc.steps.length;
  const laneOf = step => roles.indexOf(step.role || txt(s, "textUnassigned"));
  const loopH = proc.loop ? 56 : 12;
  const W = LW + (n + 2) * CW, H = roles.length * LH + loopH;
  const cx = col => LW + col * CW + CW / 2, cy = lane => lane * LH + LH / 2;
  const els = [];

  roles.forEach((r, i) => {
    els.push(h("rect", { key: "lane" + i, x: 0, y: i * LH, width: W, height: LH, class: i % 2 ? "nx-pm-lane-alt" : "nx-pm-lane" }));
    els.push(h("rect", { key: "lanetag" + i, x: 0, y: i * LH, width: 6, height: LH, class: "nx-pm-r" + (i % 6) }));
    wrap(r, 20, 3).forEach((line, j, arr) => els.push(h("text", { key: "lt" + i + "_" + j, x: 14, y: cy(i) - (arr.length - 1) * 8 + j * 16 + 4, class: "nx-pm-lanelabel" }, [line])));
  });

  const arrow = (key, x, y, dir, cls) => {
    const pts = dir === "right" ? `${x},${y} ${x - 8},${y - 5} ${x - 8},${y + 5}` : dir === "up" ? `${x},${y} ${x - 5},${y + 8} ${x + 5},${y + 8}` : `${x},${y} ${x - 5},${y - 8} ${x + 5},${y - 8}`;
    return h("polygon", { key, points: pts, class: cls || "nx-pm-arrow" });
  };
  const edge = (key, x1, y1, x2, y2) => {
    const mid = x1 + (x2 - x1) / 2;
    els.push(h("path", { key, d: y1 === y2 ? `M${x1} ${y1} H${x2}` : `M${x1} ${y1} H${mid} V${y2} H${x2}`, class: "nx-pm-edge" }));
    els.push(arrow(key + "a", x2, y2, "right"));
  };

  if (!n) return h("svg", { key: "svg", width: W, height: H, viewBox: `0 0 ${W} ${H}` }, els);

  // Start and end markers.
  const l0 = laneOf(proc.steps[0]), lN = laneOf(proc.steps[n - 1]);
  els.push(h("circle", { key: "start", cx: cx(0), cy: cy(l0), r: 22, class: "nx-pm-terminal" }));
  els.push(h("text", { key: "startt", x: cx(0), y: cy(l0) + 4, "text-anchor": "middle", class: "nx-pm-terminaltext" }, [txt(s, "textStart")]));
  els.push(h("circle", { key: "end", cx: cx(n + 1), cy: cy(lN), r: 22, class: "nx-pm-terminal" }));
  els.push(h("text", { key: "endt", x: cx(n + 1), y: cy(lN) + 4, "text-anchor": "middle", class: "nx-pm-terminaltext" }, [txt(s, "textEnd")]));
  edge("e_start", cx(0) + 22, cy(l0), cx(1) - BW / 2, cy(l0));

  proc.steps.forEach((step, i) => {
    const lane = laneOf(step), x = cx(i + 1), y = cy(lane);
    if (i < n - 1) { const nl = laneOf(proc.steps[i + 1]); edge("e" + i, x + BW / 2, y, cx(i + 2) - BW / 2, cy(nl)); }
    const sel = st.sel === i;
    els.push(h("g", { key: "box" + i, style: "cursor:pointer", onclick: () => { st.sel = sel ? null : i; redraw(c); } }, [
      h("rect", { key: "r", x: x - BW / 2, y: y - BH / 2, width: BW, height: BH, rx: 8, class: "nx-pm-r" + (lane % 6) + (sel ? " nx-pm-sel" : "") }),
      bool(s, "showStepNumbers") ? h("text", { key: "n", x: x - BW / 2 + 8, y: y - BH / 2 + 13, class: "nx-pm-boxnum nx-pm-rt" + (lane % 6) }, [String(i + 1)]) : null,
      ...wrap(step.title, Math.floor(BW / 7), 3).map((line, j, arr) => h("text", { key: "t" + j, x, y: y - (arr.length - 1) * 7.5 + j * 15 + 4, "text-anchor": "middle", class: "nx-pm-boxtext nx-pm-rt" + (lane % 6) }, [line]))
    ]));
  });
  edge("e_end", cx(n) + BW / 2, cy(lN), cx(n + 1) - 22, cy(lN));

  // Optional send-back loop: from the last step back to step `from`, routed under the lanes.
  if (proc.loop && proc.steps[proc.loop.from]) {
    const fromX = cx(n), toX = cx(proc.loop.from + 1), ly = roles.length * LH + 30;
    const y1 = cy(lN) + BH / 2, y2 = cy(laneOf(proc.steps[proc.loop.from])) + BH / 2;
    els.push(h("path", { key: "loop", d: `M${fromX} ${y1} V${ly} H${toX} V${y2 + 8}`, class: "nx-pm-loop" }));
    els.push(arrow("loopa", toX, y2, "up", "nx-pm-arrow-loop"));
    if (proc.loop.label) els.push(h("text", { key: "loopt", x: (fromX + toX) / 2, y: ly - 6, "text-anchor": "middle", class: "nx-pm-looptext" }, [proc.loop.label]));
  }
  // "fit" scales the drawing to the container width; "scroll" keeps it full size.
  const fit = prop(s, "swimlaneSize") === "fit";
  return h("svg", { key: "svg", width: fit ? "100%" : W, height: fit ? null : H, viewBox: `0 0 ${W} ${H}`, preserveAspectRatio: "xMinYMin meet", style: fit ? "display:block;height:auto" : "display:block", role: "img", "aria-label": proc.title }, els);
}

// ---------- step detail and cards ----------
function stepBody(s, h, step, keyp) {
  return [
    step.desc ? h("div", { key: keyp + "d", class: "nx-pm-desc" }, [step.desc]) : null,
    bool(s, "showSystems") && step.systems ? h("div", { key: keyp + "s", class: "nx-pm-owner" }, [txt(s, "textSystems") + ": " + step.systems]) : null,
    step.tasks.length ? h("div", { key: keyp + "th", class: "nx-pm-h" }, [txt(s, "textTasks")]) : null,
    step.tasks.length ? h("ul", { key: keyp + "tl", class: "nx-pm-list" }, step.tasks.map((t, i) => h("li", { key: "t" + i }, [t]))) : null,
    step.notes.length ? h("div", { key: keyp + "nh", class: "nx-pm-h" }, [txt(s, "textNotes")]) : null,
    ...step.notes.map((n, i) => h("div", { key: keyp + "n" + i, class: "nx-pm-note" }, [n[0] ? h("b", {}, [n[0] + ": "]) : null, n[1]]))
  ];
}

// ---------- the component ----------
[`${PACK}__processmap`, "processmap"].forEach(CID => {
  skuid.componentType.register(CID, {
    ...styles,
    schema,

    init(c, s) {
      c._st = { view: prop(s, "defaultView"), cur: null, sel: null, panelOpen: false, data: null, err: null, loading: false, loadedFrom: null };
      c._load = () => {
        const st = c._st, type = prop(s, "sourceType");
        const done = raw => { try { st.data = normalise(typeof raw === "string" ? JSON.parse(raw) : raw); st.err = st.data.length ? null : "bad"; } catch (e) { st.data = null; st.err = "bad"; } st.loading = false; redraw(c); };
        if (type === "inline") { const j = prop(s, "sourceJson"); if (!j) { st.err = "none"; return redraw(c); } return done(j); }
        if (type === "model") {
          const f = findModel(s.sourceModel), field = prop(s, "sourceField");
          if (!f || !field) { st.err = "none"; return redraw(c); }
          // Every row can hold one process (or a set). Rows that don't parse are skipped.
          const rows = f.model.data || []; if (!rows.length) { st.loading = true; return redraw(c); }
          const sig = rows.map(r => (r.id || r._id || "") + ":" + String(r[field] || "").length).join("|");
          if (st.loadedFrom === sig) return; st.loadedFrom = sig;
          const keyField = prop(s, "sourceKeyField"), list = [];
          rows.forEach(r => {
            const v = r[field]; if (!v) return;
            try {
              const procs = normalise(typeof v === "string" ? JSON.parse(v) : v);
              procs.forEach(pr => { if (keyField && r[keyField] && procs.length === 1) pr.key = String(r[keyField]); list.push(pr); });
            } catch (e) { }
          });
          st.data = list; st.err = list.length ? null : "bad"; st.loading = false; return redraw(c);
        }
        const url = prop(s, "sourceUrl"); if (!url) { st.err = "none"; return redraw(c); }
        st.loading = true; redraw(c);
        fetch(url, { credentials: "same-origin" }).then(r => { if (!r.ok) throw new Error(r.status); return r.text(); }).then(done).catch(() => { st.err = "bad"; st.loading = false; redraw(c); });
      };
      c._load();
      if (prop(s, "sourceType") === "model") { try { c._sub = skuid.events.subscribe("models.loaded", () => c._load()); } catch (e) { } }

      // Open a process from links like href="#<prefix><key>" anywhere on the page.
      const prefix = prop(s, "hashPrefix");
      if (prefix) {
        c._hash = () => {
          const hsh = decodeURIComponent(location.hash || "");
          if (!hsh.startsWith("#" + prefix)) return;
          c._st.cur = hsh.slice(prefix.length + 1); c._st.sel = null;
          if (prop(s, "display") === "panel") c._st.panelOpen = true;
          try { history.replaceState(null, "", location.pathname + location.search); } catch (e) { }
          redraw(c);
        };
        window.addEventListener("hashchange", c._hash);
        setTimeout(c._hash, 300);
      }
    },

    destroy(c) {
      try { if (c._hash) window.removeEventListener("hashchange", c._hash); skuid.events.unsubscribe(c._sub); } catch (e) { }
    },

    render(c, s, cpi, h) {
      const st = c._st;
      const shell = kids => h("div", { key: c, class: "nx-pm" }, kids);
      const panelMode = prop(s, "display") === "panel";

      const body = () => {
        if (st.err === "none") return [h("div", { key: "e", class: "nx-pm-err" }, [txt(s, "textNoSource")])];
        if (st.err === "bad") return [h("div", { key: "e", class: "nx-pm-err" }, [txt(s, "textBadJson")])];
        if (!st.data) return [h("div", { key: "l", class: "nx-pm-msg" }, [txt(s, "textLoading")])];

        // Which process: fixed by property, chosen by tab/dropdown, or opened by link.
        const want = st.cur || prop(s, "processKey");
        const match = k => st.data.find(p => p.key === k || p.title === k || p.nav === k);
        const proc = want ? match(want) : st.data[0];
        if (!proc) return [h("div", { key: "e", class: "nx-pm-err" }, [txt(s, "textNotFound", { name: want })])];
        const fixed = !!prop(s, "processKey") && !st.cur;

        const out = [];
        if (st.data.length > 1 && !fixed) {
          if (prop(s, "picker") === "dropdown") {
            out.push(h("select", { key: "pick", class: "nx-pm-select", value: proc.key, onchange: e => { st.cur = e.target.value; st.sel = null; redraw(c); } },
              st.data.map(p => h("option", { key: p.key, value: p.key }, [p.nav || p.title]))));
          } else {
            out.push(h("div", { key: "tabs", class: "nx-pm-tabs" }, st.data.map(p => h("button", {
              key: p.key, class: "nx-pm-tab" + (p.key === proc.key ? " nx-pm-tab-on" : ""), onclick: () => { st.cur = p.key; st.sel = null; redraw(c); }
            }, [p.nav || p.title]))));
          }
        }

        // Header: title, owner, objective, background, triggers and targets, toolbar.
        // proc.url can come from process JSON stored in a table, so only http(s) links are used.
        const rawLink = proc.url || (prop(s, "processesUrl") && proc.id ? txt(s, "processesUrl", { id: encodeURIComponent(proc.id) }) : "");
        let link = ""; try { const p = new URL(String(rawLink || "").trim(), location.href); if (rawLink && /^https?:$/.test(p.protocol)) link = p.href; } catch (e) { link = ""; }
        const toolbar = h("div", { key: "tb", class: "nx-pm-toolbar" }, [
          bool(s, "allowViewSwitch") ? h("button", { key: "v1", class: st.view === "swimlanes" ? "nx-pm-btn" : "nx-pm-btn2", onclick: () => { st.view = "swimlanes"; redraw(c); } }, [txt(s, "textSwimlanes")]) : null,
          bool(s, "allowViewSwitch") ? h("button", { key: "v2", class: st.view === "steps" ? "nx-pm-btn" : "nx-pm-btn2", onclick: () => { st.view = "steps"; redraw(c); } }, [txt(s, "textSteps")]) : null,
          link ? h("a", { key: "lk", class: "nx-pm-link", href: link, target: bool(s, "openLinksInNewTab") ? "_blank" : "_self", rel: "noopener" }, [txt(s, "textOpenInProcesses")]) : null
        ]);
        if (bool(s, "showHeader")) {
          out.push(h("div", { key: "head", class: "nx-pm-head" }, [
            h("div", { key: "ht" }, [
              h("p", { key: "t", class: "nx-pm-title" }, [proc.title]),
              proc.owner ? h("div", { key: "o", class: "nx-pm-owner" }, [txt(s, "textOwner") + ": " + proc.owner]) : null
            ]),
            toolbar
          ]));
          if (proc.objective) out.push(h("div", { key: "obj" }, [h("div", { class: "nx-pm-h" }, [txt(s, "textObjective")]), h("p", { class: "nx-pm-objective" }, [proc.objective])]));
          if (bool(s, "showBackground") && proc.background) out.push(h("div", { key: "bg" }, [h("div", { class: "nx-pm-h" }, [txt(s, "textBackground")]), h("p", { class: "nx-pm-objective" }, [proc.background])]));
        } else out.push(h("div", { key: "head", class: "nx-pm-head" }, [h("span", { key: "x" }), toolbar]));
        if (bool(s, "showTriggers") && (proc.triggers.length || proc.targets.length)) {
          out.push(h("div", { key: "meta", class: "nx-pm-meta" }, [
            proc.triggers.length ? h("div", { key: "tr" }, [h("div", { class: "nx-pm-h" }, [txt(s, "textTriggers")]), ...proc.triggers.map((t, i) => h("div", { key: "t" + i }, [t]))]) : null,
            proc.targets.length ? h("div", { key: "tg" }, [h("div", { class: "nx-pm-h" }, [txt(s, "textTargets")]), ...proc.targets.map((t, i) => h("div", { key: "g" + i }, [t.measure + (t.target ? ": " + t.target : "")]))]) : null
          ]));
        }

        // Roles in order of first appearance; each keeps one colour.
        const roles = [];
        proc.steps.forEach(stp => { const r = stp.role || txt(s, "textUnassigned"); if (!roles.includes(r)) roles.push(r); });
        const ri = r => roles.indexOf(r || txt(s, "textUnassigned")) % 6;
        const total = proc.steps.length;

        if (st.view === "steps") {
          out.push(h("div", { key: "steps", class: "nx-pm-steps" }, proc.steps.map((stp, i) => h("div", { key: "s" + i, class: "nx-pm-step" }, [
            h("div", { key: "n", class: "nx-pm-num nx-pm-rb" + ri(stp.role) }, [String(i + 1)]),
            h("div", { key: "b" }, [
              h("div", { key: "t", class: "nx-pm-steptitle" }, [stp.title]),
              h("div", { key: "r", class: "nx-pm-role nx-pm-rc" + ri(stp.role) }, [txt(s, "textRole") + ": " + (stp.role || txt(s, "textUnassigned"))]),
              ...stepBody(s, h, stp, "s" + i)
            ])
          ]))));
        } else {
          out.push(h("div", { key: "legend", class: "nx-pm-legend" }, roles.map((r, i) => h("span", { key: "l" + i }, [h("span", { class: "nx-pm-dot nx-pm-rb" + (i % 6) }), r]))));
          out.push(h("div", { key: "scroll", class: "nx-pm-scroll" }, [swimlanes(c, s, h, proc, roles)]));
          const stp = st.sel != null ? proc.steps[st.sel] : null;
          if (stp) {
            out.push(h("div", { key: "detail", class: "nx-pm-detail" }, [
              h("div", { key: "c", class: "nx-pm-owner" }, [txt(s, "textStepOf", { n: st.sel + 1, total })]),
              h("div", { key: "t", class: "nx-pm-steptitle" }, [stp.title]),
              h("div", { key: "r", class: "nx-pm-role nx-pm-rc" + ri(stp.role) }, [txt(s, "textRole") + ": " + (stp.role || txt(s, "textUnassigned"))]),
              ...stepBody(s, h, stp, "d")
            ]));
          } else out.push(h("div", { key: "hint", class: "nx-pm-hint" }, [txt(s, "textClickStep")]));
        }
        return out;
      };

      if (!panelMode) return shell([h("div", { key: "card", class: "nx-pm-card" }, body())]);

      // Side panel mode: a button, and the map in a slide-in panel when open.
      return shell([
        h("button", { key: "open", class: "nx-pm-btn", onclick: () => { st.panelOpen = true; redraw(c); } }, [txt(s, "textOpen")]),
        st.panelOpen ? h("div", { key: "ov", class: "nx-pm-overlay", onclick: () => { st.panelOpen = false; redraw(c); } }) : null,
        st.panelOpen ? h("div", { key: "pn", class: "nx-pm-panel", styles: { width: "min(" + (prop(s, "panelWidth") || "760px") + ", 100%)" } }, [
          h("div", { key: "ph", class: "nx-pm-panelhead" }, [h("button", { class: "nx-pm-btn2", onclick: () => { st.panelOpen = false; redraw(c); } }, [txt(s, "textClose")])]),
          h("div", { key: "pb", class: "nx-pm-panelbody" }, body())
        ]) : null
      ]);
    },

    cpi: {
      open(c, s, key) { c._st.cur = key || c._st.cur; c._st.panelOpen = true; redraw(c); },
      close(c) { c._st.panelOpen = false; redraw(c); },
      reload(c) { c._st.loadedFrom = null; c._load(); }
    }
  });
});
