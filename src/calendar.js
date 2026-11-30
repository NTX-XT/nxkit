// NX Kit: calendar (nxkit__calendar)
//
// Records with a start (and optional end) as a calendar: month, week, day or
// agenda view, with Today / previous / next. Colour by a field. Click an event
// to open its link; click an empty day or time slot to run a "create" action
// sequence with inputs start, end and date. Drag an event to another day (month)
// or time (week, day) to reschedule it: the start and end move together and the
// record saves straight away by default. Read-only when the user can't edit the
// start field (or the probe field), or with ?nxRO=1.
//
// Shows the rows the model has loaded: give the model a date condition or a
// sensible limit for big tables. Times show in the browser's time zone.
// Publishes nxkit.calendar.moved { id, start, end } and nxkit.calendar.range { from, to }.
// Every element carries a key (see nxcommon redraw note).

const styles = skuidRequire("calendar.styles.js");
const schema = skuidRequire("calendar.schema.js");
const nx = skuidRequire("nxcommon.js");
const P = nx.forSchema(schema);
// Numbered slot properties and the text property each one fills (see nxcommon withSlots).
const SLOT_RULES = [{"p":"colour","m":8,"k":["Value","Colour"],"o":[["colours","map:Colour"]]}];
const KINDS = ["primary", "success", "warning", "error", "neutral"];

function pairs(text) {
  const m = {};
  String(text || "").split(",").forEach(p => { const i = p.indexOf("="); if (i > 0) m[p.slice(0, i).trim().toLowerCase()] = p.slice(i + 1).trim().toLowerCase(); });
  return m;
}
const keyOf = (r, i) => String(r._id != null ? r._id : r.Id != null ? r.Id : r.id != null ? r.id : "i" + i);
const dateOnly = v => /^\d{4}-\d{2}-\d{2}$/.test(String(v || ""));
function parse(v) {
  if (v == null || v === "") return null;
  if (v instanceof Date) return new Date(v.getTime());
  if (dateOnly(v)) { const m = String(v).split("-"); return new Date(+m[0], +m[1] - 1, +m[2]); }
  const d = new Date(v); return isNaN(d) ? null : d;
}
const day0 = d => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const addD = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const addMin = (d, n) => new Date(d.getTime() + n * 60000);
const sameDay = (a, b) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
const iso = d => d.toISOString();
const ymd = d => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
const fmt = (d, o) => { try { return d.toLocaleString(undefined, o); } catch (e) { return d.toDateString(); } };
const timeTxt = d => fmt(d, { hour: "numeric", minute: "2-digit" });
function weekStartOf(d, ws) { const x = day0(d); const diff = (x.getDay() - ws + 7) % 7; return addD(x, -diff); }

["nxkit__calendar", "calendar"].forEach(CID => {
  skuid.componentType.register(CID, {
    ...styles,
    schema,

    init(c) {
      c._st = { view: null, cursor: null, drag: null, over: null, busy: null, msg: null, ok: false };
      c._sub = nx.subscribe("models.loaded", () => nx.redraw(c));
    },
    destroy(c) { nx.unsubscribe(c._sub); },

    render(c, s, cpi, h) {

      s = nx.withSlots(s, SLOT_RULES);
      const st = c._st;
      const wrap = kids => h("div", { key: "nx-ca-root", class: "nx-ca" }, kids);
      const f = nx.findModel(s.model);
      const sf = P.prop(s, "startField"), tf = P.prop(s, "titleField");
      if (!f || !sf || !tf) return wrap([h("div", { key: "err", class: "nx-ca-err" }, [P.txt(s, "textNoModel")])]);
      const m = f.model;
      const ef = P.prop(s, "endField"), adf = P.prop(s, "allDayField"), cf = P.prop(s, "colourField"), subf = P.prop(s, "subtitleField"), link = P.prop(s, "linkUrl");
      const colours = pairs(P.prop(s, "colours"));
      const views = (P.list(s, "views").length ? P.list(s, "views") : ["month", "week", "day", "agenda"]).map(v => v.toLowerCase());
      if (!st.view) st.view = views.indexOf(P.prop(s, "defaultView")) >= 0 ? P.prop(s, "defaultView") : views[0];
      if (!st.cursor) st.cursor = nx.asOf(P.prop(s, "asOfDate"));
      const today = nx.asOf(P.prop(s, "asOfDate"));
      const ws = Math.max(0, Math.min(6, P.num(s, "weekStart")));
      const weekends = P.bool(s, "showWeekends");
      const h0 = Math.max(0, Math.min(23, P.num(s, "startHour"))), h1 = Math.max(h0 + 1, Math.min(24, P.num(s, "endHour") || 19));
      const slot = [15, 30, 60].indexOf(P.num(s, "slotMinutes")) >= 0 ? P.num(s, "slotMinutes") : 30;
      const slotPx = Math.max(16, P.num(s, "slotHeight") || 22);

      // Read-only?
      const flag = String(P.prop(s, "roParam") || "").replace(/[^A-Za-z0-9_]/g, "");
      let canMove = P.bool(s, "allowDrag");
      if (canMove && flag && new RegExp("[?&]" + flag + "=1(&|$)").test(location.search)) canMove = false;
      if (canMove) { try { const fld = m.getField(P.prop(s, "probeField") || sf); if (fld && fld.editable === false) canMove = false; } catch (e) { } }
      const canCreate = !!P.prop(s, "createSequence") && !(flag && new RegExp("[?&]" + flag + "=1(&|$)").test(location.search));

      // Events.
      const evs = [];
      nx.rows(f).forEach((r, i) => {
        const start = parse(r[sf]); if (!start) return;
        let end = ef ? parse(r[ef]) : null;
        const allDay = adf ? (r[adf] === true || r[adf] === "true") : dateOnly(r[sf]);
        if (!end || end < start) end = allDay ? start : addMin(start, Number(P.num(s, "defaultMinutes")) || 60);
        const kindV = cf ? String(r[cf] == null ? "" : r[cf]).toLowerCase() : "";
        const k = colours[kindV] && KINDS.indexOf(colours[kindV]) >= 0 ? colours[kindV] : (cf ? "primary" : "primary");
        evs.push({ r, key: keyOf(r, i), start, end, allDay, kind: k, title: String(r[tf] == null ? "" : r[tf]), sub: subf ? String(r[subf] == null ? "" : r[subf]) : "" });
      });
      evs.sort((a, b) => (b.allDay - a.allDay) || (a.start - b.start) || a.title.localeCompare(b.title));
      const onDay = d => evs.filter(e => { const a = day0(e.start), b = day0(e.allDay ? e.end : addMin(e.end, -1)); return d >= a && d <= (b < a ? a : b); });
      const hrefOf = e => link ? link.replace(/\{\{?([A-Za-z0-9_.]+)\}?\}/g, (x, k) => encodeURIComponent(e.r[k] == null ? "" : e.r[k])) : null;

      // Move an event (keeps its length).
      const moveTo = (key, newStart) => {
        if (st.busy) return;
        const e = evs.find(x => x.key === key); if (!e || !newStart) return;
        if (newStart.getTime() === e.start.getTime()) return;
        const len = e.end - e.start;
        const ns = newStart, ne = new Date(ns.getTime() + len);
        const upd = {};
        upd[sf] = dateOnly(e.r[sf]) ? ymd(ns) : iso(ns);
        if (ef && e.r[ef] != null && e.r[ef] !== "") upd[ef] = dateOnly(e.r[ef]) ? ymd(ne) : iso(ne);
        const back = {}; back[sf] = e.r[sf]; if (ef) back[ef] = e.r[ef];
        try { m.updateRow(e.r, upd); } catch (x) { st.ok = false; st.msg = P.txt(s, "textError", { error: x.message || "error" }); nx.redraw(c); return; }
        if (!P.bool(s, "saveOnMove")) { st.ok = true; st.msg = P.txt(s, "textUnsaved"); nx.redraw(c); return; }
        st.busy = key; st.msg = null; nx.redraw(c);
        Promise.resolve(m.save()).then(r => {
          if (r && r.totalsuccess === false) throw new Error("save failed");
          st.busy = null; st.ok = true;
          st.msg = P.txt(s, "textMoved", { title: e.title, when: e.allDay ? fmt(ns, { weekday: "short", day: "numeric", month: "short" }) : fmt(ns, { weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }) });
          nx.publish("nxkit.calendar.moved", { id: key, start: upd[sf], end: upd[ef] });
          nx.redraw(c);
        }).catch(x => { try { m.updateRow(e.r, back); } catch (y) { } st.busy = null; st.ok = false; st.msg = P.txt(s, "textError", { error: nx.toError(x).message || "error" }); nx.redraw(c); });
      };
      const create = (start, end) => {
        if (!canCreate) return;
        st.msg = null;
        nx.runNamedSeq(P.prop(s, "createSequence"), { start: iso(start), end: iso(end), date: ymd(start) })
          .then(() => nx.redraw(c)).catch(x => { st.ok = false; st.msg = P.txt(s, "textError", { error: nx.toError(x).message || "error" }); nx.redraw(c); });
      };
      const dragProps = e => canMove ? {
        draggable: "true",
        ondragstart: ev => { st.drag = e.key; try { ev.dataTransfer.setData("text/plain", e.key); ev.dataTransfer.effectAllowed = "move"; } catch (x) { } ev.stopPropagation(); },
        ondragend: () => { st.drag = null; if (st.over) { st.over = null; nx.redraw(c); } }
      } : {};
      const dropProps = (id, when) => canMove ? {
        ondragover: ev => { if (!st.drag) return; ev.preventDefault(); if (st.over !== id) { st.over = id; nx.redraw(c); } },
        ondrop: ev => { ev.preventDefault(); let k = st.drag; try { k = ev.dataTransfer.getData("text/plain") || k; } catch (x) { } st.drag = null; st.over = null; moveTo(k, when()); }
      } : {};
      const chip = (e, k, extra, pos, more) => {
        const href = hrefOf(e);
        const label = (e.allDay || pos ? "" : timeTxt(e.start) + " ") + e.title;
        const props = Object.assign({ key: k, class: "nx-ca-ev nx-ca-" + e.kind + (st.busy === e.key ? " nx-ca-busy" : "") + (extra || ""), title: [(e.allDay ? "" : timeTxt(e.start) + " ") + e.title, e.sub].filter(Boolean).join(" · "), onclick: ev => ev.stopPropagation() }, href ? { href } : {}, dragProps(e));
        if (pos) props.styles = pos;
        return h(href ? "a" : "div", props, [
          h("span", { key: "t", class: "nx-ca-evt" }, [label])
        ].concat(e.sub && P.bool(s, "showSubtitle") ? [h("span", { key: "s", class: "nx-ca-evs" }, [e.sub])] : []).concat(more || []));
      };

      // Toolbar.
      const cur = st.cursor;
      const step = n => {
        if (st.view === "month") st.cursor = new Date(cur.getFullYear(), cur.getMonth() + n, 1);
        else if (st.view === "week") st.cursor = addD(cur, 7 * n);
        else if (st.view === "agenda") st.cursor = addD(cur, (P.num(s, "agendaDays") || 14) * n);
        else st.cursor = addD(cur, n);
        st.msg = null; nx.redraw(c);
      };
      let rangeLabel;
      if (st.view === "month") rangeLabel = fmt(cur, { month: "long", year: "numeric" });
      else if (st.view === "week") { const a = weekStartOf(cur, ws), b = addD(a, 6); rangeLabel = fmt(a, { day: "numeric", month: "short" }) + " – " + fmt(b, { day: "numeric", month: "short", year: "numeric" }); }
      else if (st.view === "agenda") { const b = addD(cur, (P.num(s, "agendaDays") || 14) - 1); rangeLabel = fmt(cur, { day: "numeric", month: "short" }) + " – " + fmt(b, { day: "numeric", month: "short", year: "numeric" }); }
      else rangeLabel = fmt(cur, { weekday: "long", day: "numeric", month: "long", year: "numeric" });
      const viewName = v => P.txt(s, "text" + v.charAt(0).toUpperCase() + v.slice(1));
      const kids = [];
      const title = P.prop(s, "title");
      kids.push(h("div", { key: "bar", class: "nx-ca-bar" }, [
        h("div", { key: "nav", class: "nx-ca-nav" }, [
          h("button", { key: "today", type: "button", class: "nx-ca-btn", onclick: () => { st.cursor = today; nx.redraw(c); } }, [P.txt(s, "textToday")]),
          h("button", { key: "prev", type: "button", class: "nx-ca-btn nx-ca-icon", "aria-label": P.txt(s, "textPrev"), onclick: () => step(-1) }, ["‹"]),
          h("button", { key: "next", type: "button", class: "nx-ca-btn nx-ca-icon", "aria-label": P.txt(s, "textNext"), onclick: () => step(1) }, ["›"]),
          h("span", { key: "lbl", class: "nx-ca-range" }, [(title ? title + " · " : "") + rangeLabel])
        ]),
        views.length > 1 ? h("div", { key: "views", class: "nx-ca-views", role: "tablist" }, views.map(v => h("button", { key: v, type: "button", role: "tab", "aria-selected": String(st.view === v), class: "nx-ca-vbtn" + (st.view === v ? " nx-ca-von" : ""), onclick: () => { st.view = v; st.msg = null; nx.redraw(c); } }, [viewName(v)]))) : h("span", { key: "views" }, [])
      ]));
      if (st.msg) kids.push(h("div", { key: "msg", class: st.ok ? "nx-ca-ok" : "nx-ca-errmsg" }, [st.msg]));

      const dayNames = [];
      for (let i = 0; i < 7; i++) { const d = (ws + i) % 7; if (weekends || (d !== 0 && d !== 6)) dayNames.push(d); }

      // ---- Month ----
      if (st.view === "month") {
        const first = new Date(cur.getFullYear(), cur.getMonth(), 1);
        const gridStart = weekStartOf(first, ws);
        const maxEv = Math.max(1, P.num(s, "maxPerDay") || 3);
        const head = h("div", { key: "head", class: "nx-ca-mhead", styles: { gridTemplateColumns: "repeat(" + dayNames.length + ", minmax(0, 1fr))" } },
          dayNames.map(d => h("div", { key: "d" + d, class: "nx-ca-dname" }, [fmt(addD(gridStart, (d - gridStart.getDay() + 7) % 7), { weekday: "short" })])));
        const cells = [];
        for (let i = 0; i < 42; i++) {
          const d = addD(gridStart, i);
          if (dayNames.indexOf(d.getDay()) < 0) continue;
          const list = onDay(d);
          const id = "m" + ymd(d);
          const inMonth = d.getMonth() === cur.getMonth();
          const shown = list.slice(0, maxEv);
          const cellKids = [h("div", { key: "n", class: "nx-ca-dnum" + (sameDay(d, today) ? " nx-ca-today" : "") }, [String(d.getDate())])]
            .concat(shown.map((e, j) => chip(e, "e" + j + e.key)));
          if (list.length > shown.length) cellKids.push(h("button", { key: "more", type: "button", class: "nx-ca-more", onclick: ev => { ev.stopPropagation(); st.view = views.indexOf("day") >= 0 ? "day" : st.view; st.cursor = d; nx.redraw(c); } }, [P.txt(s, "textMore", { n: list.length - shown.length })]));
          const dropDay = canMove ? {
            ondragover: ev => { if (!st.drag) return; ev.preventDefault(); if (st.over !== id) { st.over = id; nx.redraw(c); } },
            ondrop: ev => {
              ev.preventDefault(); let k = st.drag; try { k = ev.dataTransfer.getData("text/plain") || k; } catch (x) { }
              st.drag = null; st.over = null;
              const e = evs.find(x => x.key === k); if (!e) { nx.redraw(c); return; }
              const ns = new Date(d); ns.setHours(e.start.getHours(), e.start.getMinutes(), 0, 0);
              moveTo(k, ns);
            }
          } : {};
          cells.push(h("div", Object.assign({
            key: id, class: "nx-ca-cell" + (inMonth ? "" : " nx-ca-out") + (st.over === id ? " nx-ca-over" : "") + (canCreate ? " nx-ca-click" : ""),
            onclick: () => { if (canCreate) { const a = new Date(d); a.setHours(Math.max(9, h0), 0, 0, 0); create(a, addMin(a, 60)); } }
          }, dropDay), cellKids));
        }
        const weeks = Math.ceil(cells.length / dayNames.length);
        kids.push(h("div", { key: "month", class: "nx-ca-month" }, [head, h("div", { key: "grid", class: "nx-ca-mgrid", styles: { gridTemplateColumns: "repeat(" + dayNames.length + ", minmax(0, 1fr))", gridTemplateRows: "repeat(" + weeks + ", minmax(" + (P.num(s, "cellHeight") || 96) + "px, auto))" } }, cells)]));
        return wrap(kids);
      }

      // ---- Agenda ----
      if (st.view === "agenda") {
        const n = Math.max(1, P.num(s, "agendaDays") || 14);
        const groups = [];
        for (let i = 0; i < n; i++) {
          const d = addD(day0(cur), i); const list = onDay(d);
          if (!list.length) continue;
          groups.push(h("div", { key: "g" + ymd(d), class: "nx-ca-agroup" }, [
            h("div", { key: "d", class: "nx-ca-aday" + (sameDay(d, today) ? " nx-ca-today-t" : "") }, [fmt(d, { weekday: "long", day: "numeric", month: "long" })]),
            h("div", { key: "l", class: "nx-ca-alist" }, list.map((e, j) => {
              const href = hrefOf(e);
              const when = e.allDay ? P.txt(s, "textAllDay") : timeTxt(e.start) + " – " + timeTxt(e.end);
              return h(href ? "a" : "div", Object.assign({ key: "e" + j + e.key, class: "nx-ca-arow" }, href ? { href } : {}), [
                h("span", { key: "dot", class: "nx-ca-dot nx-ca-dot-" + e.kind }, []),
                h("span", { key: "w", class: "nx-ca-awhen" }, [when]),
                h("span", { key: "t", class: "nx-ca-atitle" }, [e.title]),
                e.sub ? h("span", { key: "s", class: "nx-ca-asub" }, [e.sub]) : h("span", { key: "s" }, [])
              ]);
            }))
          ]));
        }
        kids.push(h("div", { key: "agenda", class: "nx-ca-agenda" }, groups.length ? groups : [h("div", { key: "empty", class: "nx-ca-note" }, [P.txt(s, "textEmpty")])]));
        return wrap(kids);
      }

      // ---- Week / Day: time grid ----
      const days = st.view === "week" ? dayNames.map(d => addD(weekStartOf(cur, ws), (d - ws + 7) % 7)) : [day0(cur)];
      const cols = "repeat(" + days.length + ", minmax(0, 1fr))";
      const totalMin = (h1 - h0) * 60, slots = totalMin / slot, gridPx = slots * slotPx;
      const header = h("div", { key: "thead", class: "nx-ca-thead" }, [h("div", { key: "gut", class: "nx-ca-gut" }, [])].concat([h("div", { key: "days", class: "nx-ca-tdays", styles: { gridTemplateColumns: cols } }, days.map(d => h("div", { key: ymd(d), class: "nx-ca-tday" + (sameDay(d, today) ? " nx-ca-today-t" : "") }, [fmt(d, { weekday: "short", day: "numeric" })])))]));
      const allDayRow = h("div", { key: "allday", class: "nx-ca-allday" }, [h("div", { key: "gut", class: "nx-ca-gut nx-ca-gutlbl" }, [P.txt(s, "textAllDay")]),
        h("div", { key: "cells", class: "nx-ca-tdays", styles: { gridTemplateColumns: cols } }, days.map(d => h("div", { key: ymd(d), class: "nx-ca-adcell" }, onDay(d).filter(e => e.allDay).map((e, j) => chip(e, "e" + j + e.key)))))]);
      const gutter = [];
      for (let hh = h0; hh < h1; hh++) { const t = new Date(2000, 0, 1, hh); gutter.push(h("div", { key: "h" + hh, class: "nx-ca-hour", styles: { height: (60 / slot * slotPx) + "px" } }, [fmt(t, { hour: "numeric" })])); }
      const dayCols = days.map(d => {
        const slotEls = [];
        for (let i = 0; i < slots; i++) {
          const at = addMin(new Date(d.getFullYear(), d.getMonth(), d.getDate(), h0), i * slot);
          const id = "s" + ymd(d) + "-" + i;
          slotEls.push(h("div", Object.assign({ key: id, class: "nx-ca-slot" + ((i * slot) % 60 === 0 ? " nx-ca-slot-h" : "") + (st.over === id ? " nx-ca-over" : "") + (canCreate ? " nx-ca-click" : ""), styles: { height: slotPx + "px" }, onclick: () => create(at, addMin(at, Math.max(slot, 60))) }, dropProps(id, () => at)), []));
        }
        // Timed events, laid out side by side when they overlap.
        const timed = onDay(d).filter(e => !e.allDay).map(e => {
          const a = Math.max(0, ((sameDay(e.start, d) ? e.start.getHours() * 60 + e.start.getMinutes() : 0) - h0 * 60));
          const b = Math.min(totalMin, ((sameDay(e.end, d) ? e.end.getHours() * 60 + e.end.getMinutes() : 24 * 60) - h0 * 60));
          return { e, a, b: Math.max(b, a + Math.min(slot, 30)) };
        }).filter(x => x.b > 0 && x.a < totalMin).sort((x, y) => x.a - y.a || y.b - x.b);
        const lanes = [];
        timed.forEach(x => { let l = lanes.findIndex(end => end <= x.a); if (l < 0) { l = lanes.length; lanes.push(0); } lanes[l] = x.b; x.lane = l; });
        const n = Math.max(1, lanes.length);
        const blocks = timed.map((x, j) => chip(x.e, "t" + j + x.e.key, " nx-ca-block",
          { top: (x.a / slot * slotPx) + "px", height: Math.max(slotPx - 2, (x.b - x.a) / slot * slotPx - 2) + "px", left: "calc(" + (x.lane * 100 / n) + "% + 2px)", width: "calc(" + (100 / n) + "% - 4px)" },
          [h("span", { key: "w", class: "nx-ca-evs" }, [timeTxt(x.e.start) + " – " + timeTxt(x.e.end)])]));
        // Now line.
        const now = new Date();
        const nowEl = sameDay(now, d) && now.getHours() >= h0 && now.getHours() < h1 ? [h("div", { key: "now", class: "nx-ca-now", styles: { top: ((now.getHours() * 60 + now.getMinutes() - h0 * 60) / slot * slotPx) + "px" } }, [])] : [];
        return h("div", { key: ymd(d), class: "nx-ca-dcol", styles: { height: gridPx + "px" } }, slotEls.concat(blocks).concat(nowEl));
      });
      kids.push(h("div", { key: "time", class: "nx-ca-time" }, [
        header, allDayRow,
        h("div", { key: "body", class: "nx-ca-tbody", styles: { maxHeight: (P.num(s, "height") || 560) + "px" } }, [
          h("div", { key: "gut", class: "nx-ca-gut" }, gutter),
          h("div", { key: "cols", class: "nx-ca-tdays", styles: { gridTemplateColumns: cols } }, dayCols)
        ])
      ]));
      return wrap(kids);
    }
  });
});
