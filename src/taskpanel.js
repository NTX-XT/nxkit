// NX Kit: Workflow task panel (nxkit__taskpanel)
//
// Lists the signed-in user's open Nintex Workflow tasks and completes them in
// the app, with no page-level code. Everything is set in the component's
// properties panel (see taskpanel.schema.js), including every word it shows.
//
// Why it exists: the stock pattern (a table over the task object plus action
// sequences) can't wait for the NEXT task. After a stage completes, Nintex takes
// 30 to 90 seconds to create the next task, so users refresh and give up. This
// component keeps checking on a back-off (4, 10, 20, 40, 70 s) and can open the
// new task when it lands. It can also link each task to its business record.
//
// Data: the "Task model" property is a page model on Workflow (ntx__Automation) / task.
// Completion: builds a one-off reusable action sequence at runtime and runs the
// stock complete_a_task data source action, so it uses the user's own session
// and permissions, with no API keys anywhere.
// Events published (skuid.events): nxkit.task.completed, nxkit.tasks.changed.

const styles = skuidRequire("taskpanel.styles.js");
const schema = skuidRequire("taskpanel.schema.js");
const PACK = "nxkit";
const POLL_AFTER_COMPLETE = [4, 10, 20, 40, 70]; // seconds, proven in real lifecycle runs

// ---------- generic helpers (shared pattern across NX Kit components) ----------
const xesc = v => String(v == null ? "" : v).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

// Property value with the schema default as fallback.
function prop(s, key) {
  const v = s[key];
  if (v === undefined || v === null) { const d = schema.attributes[key]; return d ? d.default : undefined; }
  return v;
}
function bool(s, key) { const v = prop(s, key); return v === true || v === "true"; }
function num(s, key) { const n = Number(prop(s, key)); return isNaN(n) ? 0 : n; }
// Text property with {placeholders} filled in.
function txt(s, key, vars) {
  let t = String(prop(s, key) == null ? "" : prop(s, key));
  if (vars) Object.keys(vars).forEach(k => { t = t.split("{" + k + "}").join(String(vars[k])); });
  return t;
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
function userEmail() {
  try { for (const p of skuid.runtime.getPageList()) { const u = p.utils && p.utils.userInfo; if (u && u.email) return String(u.email).toLowerCase(); } } catch (e) { }
  return "";
}
// Redraw. This runtime has scheduleVirtualRender(); rerender() (used by the
// example packs) doesn't exist and throws, so try in order.
function redraw(c) {
  try {
    if (typeof c.scheduleVirtualRender === "function") return c.scheduleVirtualRender();
    if (typeof c.renderNow === "function") return c.renderNow();
    if (typeof c.rerender === "function") return c.rerender();
  } catch (e) { }
}
function publish(name, payload) { try { skuid.events.publish(name, [payload]); } catch (e) { } }
// Run stock data-source actions through a throwaway reusable action sequence.
let seqN = 0;
function runSeq(page, actionsXml) {
  const id = "nxkit-rt-" + Date.now() + "-" + (seqN++);
  const xml = '<actionsequence id="' + id + '" label="' + id + '" type="reusable"><actions>' + actionsXml + "</actions><inputs/></actionsequence>";
  const AS = (page || anyPage()).actionSequences;
  AS.createReusableFromXml(xml);
  return Promise.resolve(AS.getById(id).run({})).then(r => {
    if (r && r.status === "error") throw new Error((r.statusCode ? r.statusCode + " " : "") + (r.message || ""));
    return r;
  });
}

// ---------- task-specific helpers ----------
function completeTask(page, taskId, assignmentId, outcome) {
  return runSeq(page, '<action type="datasource-action" actionname="complete_a_task" datasource="ntx__Automation"><parameters>' +
    '<parameter name="taskId" scope="path" value="' + xesc(taskId) + '" required="true"/>' +
    '<parameter name="assignmentId" scope="path" value="' + xesc(assignmentId) + '" required="true"/>' +
    '<parameter name="outcome" scope="body" value="' + xesc(outcome) + '" required="true"/></parameters></action>');
}
function dueLabel(s, d) {
  if (!d) return { text: "", cls: "" };
  // A date-only due date ("2026-12-03") is that calendar day; new Date() would read it as
  // UTC midnight and show "Overdue by 1 day" all day in the Americas. A date-time is an
  // instant, so it takes the viewer's local day.
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(d).trim());
  const due = m ? new Date(+m[1], +m[2] - 1, +m[3]) : new Date(d); if (isNaN(due)) return { text: "", cls: "" };
  const start = new Date(); start.setHours(0, 0, 0, 0);
  const dueDay = new Date(due); dueDay.setHours(0, 0, 0, 0);
  const days = Math.round((dueDay - start) / 86400000);
  const text = days < 0 ? txt(s, "textOverdue", { n: -days }) : days === 0 ? txt(s, "textDueToday") : days === 1 ? txt(s, "textDueTomorrow") : txt(s, "textDueIn", { n: days });
  return { text, cls: days < 0 ? "nx-tp-due-over" : days <= num(s, "soonDays") ? "nx-tp-due-soon" : "" };
}
const arr = v => (v && v.data) || (Array.isArray(v) ? v : []);

// ---------- the component ----------
[`${PACK}__taskpanel`, "taskpanel"].forEach(CID => {
  // Numbered slot properties (NX Kit property standard): primary1Outcome .. primary3Outcome.
  function tpSlots(s) {
    const v = [1, 2, 3].map(n => s["primary" + n + "Outcome"]).filter(x => x != null && String(x).trim() !== "");
    if (!v.length) return s;
    const o = Object.create(s); o.primaryOutcomes = v.join(", "); return o;
  }
  skuid.componentType.register(CID, {
    ...styles,
    schema,

    init(c, s) {

      s = tpSlots(s);
      c._st = { open: null, busy: null, msg: null, err: null, pick: {}, pollTimer: null, idleTimer: null, knownIds: null, waitingForNext: false };
      c._requery = () => {
        const f = findModel(s.model); if (!f) { redraw(c); return Promise.resolve(); }
        // Reload the record model as well, so tasks for brand-new records find their record.
        const rf = prop(s, "recordModel") ? findModel(prop(s, "recordModel")) : null;
        // Never reload a model with unsaved changes: a requery throws away what someone is
        // typing in a form bound to the record model.
        const dirty = m => { try { return !!m.hasChanged; } catch (e) { return false; } };
        const jobs = [];
        if (!dirty(f.model)) jobs.push(f.model.updateData());
        if (rf && rf.model !== f.model && !dirty(rf.model)) jobs.push(rf.model.updateData());
        return Promise.all(jobs).then(() => redraw(c)).catch(() => redraw(c));
      };
      const secs = num(s, "pollSeconds");
      if (secs > 0) c._st.idleTimer = setInterval(() => { if (!c._st.busy && document.visibilityState !== "hidden") c._requery(); }, secs * 1000);
      try { c._sub = skuid.events.subscribe("models.loaded", () => redraw(c)); } catch (e) { }
      // The first load can be stale: requery once shortly after mount.
      setTimeout(() => c._requery(), 1500);
    },

    destroy(c) {
      try { clearInterval(c._st.idleTimer); clearTimeout(c._st.pollTimer); skuid.events.unsubscribe(c._sub); } catch (e) { }
    },

    // Every element that can appear or disappear carries a key. The page renders
    // with maquette, which throws when unkeyed siblings with the same tag come and
    // go, and that throw silently stops the component from ever repainting.
    render(c, s, cpi, h) {
      s = tpSlots(s);
      const st = c._st;
      const f = findModel(s.model);
      const me = userEmail();

      // Setup problems are shown, never thrown.
      if (!s.model || !f) {
        return h("div", { key: "nx-tp-root", class: "nx-tp" }, [h("div", { key: "err", class: "nx-tp-err" }, [txt(s, s.model ? "textModelMissing" : "textNoModel")])]);
      }

      // Open tasks, optionally one workflow, optionally only mine.
      const wf = prop(s, "workflowName");
      let tasks = (f.model.data || []).filter(t => !/complete|cancel|expire|terminat/i.test(t.status || ""));
      if (wf) tasks = tasks.filter(t => t.workflowName === wf);
      tasks = tasks.map(t => {
        const as = arr(t.taskAssignments);
        const open = as.filter(a => !a.outcome && !/complete/i.test(a.status || ""));
        const mine = open.find(a => String(a.assignee || "").toLowerCase() === me);
        return { t, a: mine || (bool(s, "hideOutsideTasks") ? null : open[0]) };
      }).filter(x => x.a && x.a.id);
      const sortBy = prop(s, "sortBy");
      tasks.sort((x, y) => sortBy === "name" ? String(x.t.name || "").localeCompare(String(y.t.name || ""))
        : sortBy === "created" ? new Date(y.t.createdDate || 0) - new Date(x.t.createdDate || 0)
          : new Date(x.t.dueDate || 8.64e15) - new Date(y.t.dueDate || 8.64e15));

      // While watching after a completion, spot a newly arrived task.
      const ids = tasks.map(x => x.t.id);
      if (st.knownIds && st.waitingForNext) {
        const fresh = ids.find(id => !st.knownIds.includes(id));
        if (fresh) {
          if (bool(s, "autoOpenNext")) st.open = fresh;
          st.waitingForNext = false; st.msg = txt(s, "textNextReady"); clearTimeout(st.pollTimer);
        }
      }
      if (!st.waitingForNext) st.knownIds = ids;
      if (st.open && !ids.includes(st.open)) st.open = null;

      // Optional record lookup by workflow instance id.
      const rf = prop(s, "recordModel") ? findModel(prop(s, "recordModel")) : null;
      const instField = prop(s, "recordInstanceField") || "workflowInstanceId";
      const titleField = prop(s, "recordTitleField"), subField = prop(s, "recordSubtitleField");
      const recFor = t => (rf && t.workflowInstanceId) ? ((rf.model.data || []).find(r => r[instField] === t.workflowInstanceId) || null) : null;

      const title = prop(s, "title");
      const head = (title || bool(s, "showRefresh")) ? h("div", { key: "head", class: "nx-tp-head" }, [
        h("p", { key: "title", class: "nx-tp-title" }, [title || "", bool(s, "showCount") && title ? h("span", { key: "count", class: "nx-tp-count" }, [String(tasks.length)]) : null]),
        bool(s, "showRefresh") ? h("button", { key: "refresh", class: "nx-tp-refresh", onclick: () => { st.msg = null; st.err = null; c._requery(); } }, [txt(s, "textRefresh")]) : null
      ]) : null;

      const items = tasks.map(({ t, a }) => {
        const isOpen = st.open === t.id;
        const due = dueLabel(s, t.dueDate);
        const rec = recFor(t);
        const outcomes = arr(t.outcomes).map(o => (o && o.value) || o).filter(o => typeof o === "string" && o);
        const formUrl = (a.urls && a.urls.formUrl) || a["urls.formUrl"];
        const busy = st.busy === t.id;

        const doComplete = outcome => {
          // Read st.busy, not the render-time copy: two clicks in one frame would otherwise both pass.
          if (!outcome || st.busy) return;
          st.busy = t.id; st.err = null; st.msg = txt(s, "textCompleting", { name: t.name || "" }); redraw(c);
          completeTask(f.page, t.id, a.id, outcome).then(() => {
            st.busy = null; st.open = null;
            publish("nxkit.task.completed", { taskId: t.id, workflowInstanceId: t.workflowInstanceId, outcome });
            if (!bool(s, "watchForNext")) { st.msg = txt(s, "textCompletedNoWatch"); c._requery(); return; }
            st.waitingForNext = true; st.knownIds = ids; st.msg = txt(s, "textCompleted");
            let i = 0;
            const tick = () => {
              if (!st.waitingForNext) return;
              if (i >= POLL_AFTER_COMPLETE.length) { st.waitingForNext = false; st.msg = txt(s, "textNoNext"); c._requery(); return; }
              const wait = (POLL_AFTER_COMPLETE[i] - (i ? POLL_AFTER_COMPLETE[i - 1] : 0)) * 1000; i++;
              st.pollTimer = setTimeout(() => c._requery().then(() => { publish("nxkit.tasks.changed", {}); tick(); }), wait);
            };
            c._requery(); tick();
          }).catch(e => { st.busy = null; st.msg = null; st.err = txt(s, "textError") + (e && e.message ? " " + e.message : ""); redraw(c); });
        };

        const actions = [];
        if (outcomes.length && (prop(s, "outcomeStyle") === "dropdown" || outcomes.length > 4)) {
          actions.push(h("select", { key: "sel", class: "nx-tp-select", value: st.pick[t.id] || "", onchange: e => { st.pick[t.id] = e.target.value; } },
            [h("option", { key: "_none", value: "" }, [txt(s, "textChooseOutcome")])].concat(outcomes.map(o => h("option", { key: o, value: o }, [o])))));
          actions.push(h("button", { key: "go", class: "nx-tp-btn", disabled: busy, onclick: () => doComplete(st.pick[t.id]) }, [busy ? txt(s, "textWorking") : txt(s, "textComplete")]));
        } else {
          // Primary style goes to the named outcome(s), else the first one.
          const prim = String(prop(s, "primaryOutcomes") || "").split(",").map(x => x.trim().toLowerCase()).filter(Boolean);
          const isPrim = (o, i) => prim.length ? prim.includes(o.toLowerCase()) : i === 0;
          outcomes.forEach((o, i) => actions.push(h("button", { key: o, class: isPrim(o, i) ? "nx-tp-btn" : "nx-tp-btn2", disabled: busy, onclick: () => doComplete(o) }, [busy ? txt(s, "textWorking") : o])));
        }
        if (!outcomes.length) actions.push(h("span", { key: "none", class: "nx-tp-meta" }, [txt(s, "textNoOutcomes")]));
        if (bool(s, "showFormLink") && formUrl) actions.push(h("a", { key: "form", class: "nx-tp-link", href: formUrl, target: "_blank", rel: "noopener" }, [txt(s, "textOpenForm")]));

        const refText = rec && titleField ? String(rec[titleField] == null ? "" : rec[titleField]) + (subField && rec[subField] ? " · " + rec[subField] : "") : "";
        return h("div", {
          key: t.id, class: "nx-tp-item" + (isOpen ? " nx-tp-item-open" : ""),
          onclick: () => { st.open = isOpen ? null : t.id; st.msg = null; redraw(c); }
        }, [
          h("div", { key: "row", class: "nx-tp-row" }, [
            h("div", { key: "main" }, [
              refText ? h("div", { key: "rec", class: "nx-tp-rec" }, [refText]) : null,
              h("div", { key: "name", class: "nx-tp-name" }, [t.name || ""]),
              !wf && bool(s, "showWorkflowName") && t.workflowName ? h("div", { key: "wf", class: "nx-tp-meta" }, [t.workflowName]) : null
            ]),
            h("div", { key: "due", class: "nx-tp-due " + due.cls }, [due.text])
          ]),
          isOpen ? h("div", { key: "body", class: "nx-tp-body", onclick: e => e.stopPropagation() }, [
            bool(s, "showDescription") && t.description ? h("div", { key: "desc", class: "nx-tp-desc" }, [String(t.description).replace(/<[^>]+>/g, "")]) : null,
            h("div", { key: "actions", class: "nx-tp-actions" }, actions)
          ]) : null
        ]);
      });

      const maxH = prop(s, "maxHeight");
      return h("div", { key: "nx-tp-root", class: "nx-tp" }, [
        head,
        h("div", { key: "list", class: "nx-tp-list", styles: maxH ? { maxHeight: maxH } : {} }, [
          st.err ? h("div", { key: "err", class: "nx-tp-err" }, [st.err]) : null,
          st.msg ? h("div", { key: "note", class: "nx-tp-note" }, [st.msg]) : null,
          ...(items.length ? items : [h("div", { key: "empty", class: "nx-tp-empty" }, [st.waitingForNext ? txt(s, "textWaiting") : txt(s, "textEmpty")])])
        ])
      ]);
    },

    cpi: {
      refresh(c) { return c._requery(); }
    }
  });
});

// Composer support. The browser pack editor only generates a builder for the first
// component in the pack (this one), and the composer loads this file to back it.
// Without a builder a component has no property panel in the composer, so register
// a simple builder for every other NX Kit component here. On live pages
// skuid.builder does not exist and this block does nothing.
try {
  const bc = skuid.builder && skuid.builder.core;
  if (bc && bc.registerBuilder && bc.Builder) {
    // The composer loads only this file's bundle, so pull every other component in here
    // too. That registers each component and its schema, which the property panel is built from.
    try { skuidRequire("processmap.js"); } catch (e) { }
    try { skuidRequire("kpi.js"); } catch (e) { }
    try { skuidRequire("trend.js"); } catch (e) { }
    try { skuidRequire("chips.js"); } catch (e) { }
    try { skuidRequire("timeline.js"); } catch (e) { }
    try { skuidRequire("aisuggest.js"); } catch (e) { }
    try { skuidRequire("roadmap.js"); } catch (e) { }
    try { skuidRequire("actions.js"); } catch (e) { }
    try { skuidRequire("esign.js"); } catch (e) { }
    try { skuidRequire("connect.js"); } catch (e) { }
    try { skuidRequire("stages.js"); } catch (e) { }
    try { skuidRequire("kanban.js"); } catch (e) { }
    try { skuidRequire("comments.js"); } catch (e) { }
    try { skuidRequire("sla.js"); } catch (e) { }
    try { skuidRequire("people.js"); } catch (e) { }
    try { skuidRequire("signature.js"); } catch (e) { }
    try { skuidRequire("scanner.js"); } catch (e) { }
    try { skuidRequire("calendar.js"); } catch (e) { }
    try { skuidRequire("map.js"); } catch (e) { }
    try { skuidRequire("address.js"); } catch (e) { }
    try { skuidRequire("rating.js"); } catch (e) { }
    try { skuidRequire("progress.js"); } catch (e) { }
    try { skuidRequire("docfill.js"); } catch (e) { }
    try { skuidRequire("share.js"); } catch (e) { }
    [["processmap", "NX Kit - Process map"], ["kpi", "NX Kit - KPI tile"], ["trend", "NX Kit - Trend chart"], ["chips", "NX Kit - Chip filter"], ["timeline", "NX Kit - Timeline"], ["aisuggest", "NX Kit - AI suggestion card"], ["roadmap", "NX Kit - Roadmap"], ["actions", "NX Kit - Action bar"], ["esign", "NX Kit - eSign launcher"], ["connect", "NX Kit - Connect card"], ["stages", "NX Kit - Stage tracker"], ["kanban", "NX Kit - Kanban board"], ["comments", "NX Kit - Comments thread"], ["sla", "NX Kit - SLA countdown"], ["people", "NX Kit - People"], ["signature", "NX Kit - Signature pad"], ["scanner", "NX Kit - Barcode scanner"], ["calendar", "NX Kit - Calendar"], ["map", "NX Kit - Map"], ["address", "NX Kit - Address finder"], ["rating", "NX Kit - Rating"], ["progress", "NX Kit - Progress ring"], ["docfill", "NX Kit - Fill from a document"], ["share", "NX Kit - Share access"], ["gallery", "NX Kit - File gallery"]].forEach(pair => {
      const id = "nxkit__" + pair[0], label = pair[1];
      try {
        bc.registerBuilder(new bc.Builder({
          id: id,
          name: label,
          icon: "sk-webicon-ink:components",
          description: label,
          render(builderComponent) { return builderComponent.h("h3", [label]); },
          defaultStateGenerator: function () { return skuid.utils.makeXMLDoc("<" + id + "/>"); }
        }));
      } catch (e) { }
    });
  }
} catch (e) { }
