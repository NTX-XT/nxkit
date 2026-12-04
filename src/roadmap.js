// NX Kit: roadmap (nxkit__roadmap)
//
// Slide-style views of any page model:
// - Roadmap: one column per period (or per value of a column field such as
//   Now, Next, Later), one band per lane, items spanning start to end period,
//   today's column marked. Items in a lane are packed into rows so they never
//   overlap.
// - History: a line across the middle, a big year or period label at each
//   milestone, cards alternating above and below, optional images.
// - Gantt: one row per item, a task list on the left (sticky when the chart
//   scrolls sideways) grouped under collapsible lane headers, bars on a day,
//   week, month or quarter scale with a two-level heading, progress, milestones,
//   planned dates (baseline) and finish-to-start dependency arrows. Selecting an
//   item can list its details and filter another model (as the heat table does).
// Redraws when the model reloads, so chip filters and conditions drive it.

const styles = skuidRequire("roadmap.styles.js");
const schema = skuidRequire("roadmap.schema.js");
const nx = skuidRequire("nxcommon.js");
const P = nx.forSchema(schema);
// Numbered slot properties and the text property each one fills (see nxcommon withSlots).
const SLOT_RULES = [{"p":"status","m":8,"k":["Value","Colour","Icon"],"o":[["statusColours","map:Colour"],["statusIcons","map:Icon"]]},{"p":"lane","m":8,"k":["Value","Colour"],"o":[["laneOrder","list"],["laneColours","map:Colour"]]}];

const VALID = ["primary", "success", "warning", "error", "neutral"];
const PALS = ["ds", "ocean", "sunset", "forest", "vivid", "pastel", "mono"];
// Roadmap themes: which colour role an item takes, and whether it is a
// one-line pill or a Gantt bar (label above a thin coloured bar).
const RTHEMES = {
  standard: { role: "tint" }, blocks: { role: "fill" }, chevron: { role: "fill" }, pill: { role: "tint", oneLine: true },
  outline: { role: "line" }, bars: { role: null, bar: true }, midnight: { role: "fill", dark: true }
};
// History themes: marker role and shape, where the year label goes, the card,
// and whether the line takes each milestone's colour.
const HTHEMES = {
  standard: { marker: "fill", label: "big", card: "standard", top: true },
  metro: { marker: "ring", label: "metro", card: "metro", lineColour: true },
  badges: { marker: "fill", label: "marker", card: "badges" },
  cards: { marker: "bg", label: "header", card: "cards" },
  minimal: { marker: "bg", label: "ink", card: "minimal" },
  midnight: { marker: "fill", label: "big", card: "midnight", top: true, dark: true }
};
// Colour role class, e.g. role(s, "fill", "success") -> "nx-rm-fill-ocean-success".
function role(s, r, k) {
  const pal = PALS.includes(P.prop(s, "palette")) ? P.prop(s, "palette") : "ds";
  return "nx-rm-" + r + "-" + pal + "-" + (VALID.includes(k) ? k : "primary");
}
const MAX_COLUMNS = 36;

// "Done=success, At risk=warning" -> { done: "success", "at risk": "warning" }
function mapProp(s, key) {
  const out = Object.create(null); // keyed by data values: no prototype
  String(P.prop(s, key) || "").split(",").forEach(pair => {
    const i = pair.indexOf("="); if (i < 1) return;
    out[pair.slice(0, i).trim().toLowerCase()] = pair.slice(i + 1).trim();
  });
  return out;
}
// Date or date-time to a Date; date-only values stay on their calendar day.
function toTime(v) {
  if (v == null || v === "") return null;
  if (/^\d{4}-\d{2}-\d{2}$/.test(String(v))) return nx.toDay(v);
  if (typeof v === "string" && /^\d{10,13}$/.test(v.trim())) v = Number(v.trim()) * (v.trim().length === 10 ? 1000 : 1); // epoch seconds or ms
  const d = new Date(v); return isNaN(d) ? null : d;
}
function fmt(d, o) { try { return new Intl.DateTimeFormat(undefined, o).format(d); } catch (e) { return d.toDateString(); } }

// ---------- periods ----------
// One number per month, quarter, half or year, counted in financial years when
// the year starts in a month other than January. A financial year is named for
// the calendar year it ends in (with July starts, FY27 = Jul 2026 to Jun 2027).
function periodIndex(d, period, fyStart) {
  const y = d.getFullYear(), m = d.getMonth();
  if (period === "month") return y * 12 + m;
  const shift = ((m - (fyStart - 1)) + 12) % 12;
  const fy = fyStart === 1 ? y : (m >= fyStart - 1 ? y + 1 : y);
  if (period === "year") return fy;
  if (period === "half") return fy * 2 + Math.floor(shift / 6);
  return fy * 4 + Math.floor(shift / 3);
}
function periodLabel(s, idx, period) {
  const yy = n => String(n % 100).padStart(2, "0");
  if (period === "month") {
    const y = Math.floor(idx / 12), m = idx % 12;
    return P.txt(s, "textMonth", { mmm: fmt(new Date(y, m, 1), { month: "short" }), yyyy: y, yy: yy(y) });
  }
  if (period === "year") return P.txt(s, "textYear", { yyyy: idx, yy: yy(idx) });
  if (period === "half") { const y = Math.floor(idx / 2); return P.txt(s, "textHalf", { h: idx % 2 + 1, yyyy: y, yy: yy(y) }); }
  const y = Math.floor(idx / 4); return P.txt(s, "textQuarter", { q: idx % 4 + 1, yyyy: y, yy: yy(y) });
}
function fyStartOf(s) { return Math.min(12, Math.max(1, P.num(s, "fiscalYearStart") || 1)); }

// ---------- roadmap ----------
function roadmap(s, h, items, f) {
  const byField = !!f.col, laneOn = !!f.lane;
  const tn = RTHEMES[P.prop(s, "roadmapTheme")] ? P.prop(s, "roadmapTheme") : "standard", th = RTHEMES[tn];
  const dk = th.dark ? " nx-rm-dark-" : null;
  const period = P.prop(s, "period"), fy = fyStartOf(s);
  let cols = [], first = 0, nowCol = -1;
  if (byField) {
    const seen = P.list(s, "columnOrder");
    items.forEach(e => { if (e.col && !seen.includes(e.col)) seen.push(e.col); });
    cols = seen.map(v => ({ key: "c-" + v, label: v }));
  } else {
    const fixedRange = P.prop(s, "rangeMode") === "dates";
    const from = fixedRange ? toTime(P.prop(s, "rangeFrom")) : null, to = fixedRange ? toTime(P.prop(s, "rangeTo")) : null;
    const idx = []; items.forEach(e => { idx.push(periodIndex(e.d, period, fy)); if (e.end) idx.push(periodIndex(e.end, period, fy)); });
    first = from ? periodIndex(from, period, fy) : Math.min.apply(null, idx);
    let last = to ? periodIndex(to, period, fy) : Math.max.apply(null, idx);
    last = Math.min(Math.max(last, first), first + MAX_COLUMNS - 1);
    for (let i = first; i <= last; i++) cols.push({ key: "p-" + i, label: periodLabel(s, i, period) });
    if (P.bool(s, "showToday")) { const t = periodIndex(new Date(), period, fy) - first; if (t >= 0 && t < cols.length) nowCol = t; }
  }
  // Column span per item (0-based, inclusive); items outside the range are dropped.
  const placed = [];
  items.forEach(e => {
    let a, b;
    if (byField) { a = b = cols.findIndex(c => c.label === e.col); if (a < 0) return; }
    else {
      a = periodIndex(e.d, period, fy) - first; b = periodIndex(e.end || e.d, period, fy) - first;
      if (b < a) { const t = a; a = b; b = t; }
      if (b < 0 || a >= cols.length) return;
      a = Math.max(0, a); b = Math.min(cols.length - 1, b);
    }
    placed.push({ e, a, b, lane: laneOn ? (e.lane || P.txt(s, "textNoLane")) : "" });
  });
  const order = P.list(s, "laneOrder"), lanes = laneOn ? order.slice() : [""];
  if (laneOn) placed.forEach(p => { if (!lanes.includes(p.lane)) lanes.push(p.lane); });
  placed.sort((x, y) => x.a - y.a || x.e.d - y.e.d);

  const offset = laneOn ? 2 : 1, bands = [], kids = [];
  let row = 2;
  lanes.forEach((ln, li) => {
    const mine = placed.filter(p => p.lane === ln);
    if (!mine.length && laneOn && !order.includes(ln)) return;
    // Greedy packing: first row whose last item ends before this one starts.
    const ends = [];
    mine.forEach(p => { let r = ends.findIndex(end => end < p.a); if (r < 0) { r = ends.length; ends.push(-1); } ends[r] = p.b; p.row = r; });
    const n = Math.max(1, ends.length);
    bands.push(h("div", { key: "band-" + li, class: "nx-rm-r-band nx-rm-r-band" + (li % 2) + (dk && li % 2 === 0 ? dk + "band" : ""), styles: { gridColumn: "1 / -1", gridRow: row + " / span " + n } }, []));
    if (laneOn) kids.push(h("div", { key: "lane-" + li, class: "nx-rm-r-lane" + (dk ? dk + "meta" : ""), styles: { gridColumn: "1", gridRow: row + " / span " + n } }, [ln]));
    mine.forEach(p => {
      const e = p.e;
      let dates = "";
      if (P.bool(s, "showDates") && !byField) {
        const a = fmt(e.d, { month: "short", year: "numeric" }), b = e.end ? fmt(e.end, { month: "short", year: "numeric" }) : a;
        dates = a === b ? a : a + " – " + b;
      }
      const sub = [dates, P.bool(s, "showStatus") ? e.status : "", P.bool(s, "showOwner") ? e.owner : ""].filter(Boolean).join(" · ");
      const cls = "nx-rm-r-item nx-rm-rt-" + tn + (th.role ? " " + role(s, th.role, e.colour) : "");
      kids.push(h("div", { key: "it-" + e.key, class: cls, title: e.title + (e.detail ? "\n" + e.detail : ""), styles: { gridColumn: (p.a + offset) + " / " + (p.b + offset + 1), gridRow: String(row + p.row) } }, [
        e.link ? h("a", { key: "t", class: "nx-rm-r-title", href: e.link, target: "_blank", rel: "noopener", styles: { color: "inherit", display: "block" } }, [e.title])
               : h("div", { key: "t", class: "nx-rm-r-title" }, [e.title]),
        !th.oneLine && sub ? h("div", { key: "s", class: "nx-rm-r-sub" + (dk && th.bar ? dk + "meta" : "") }, [sub]) : null,
        !th.oneLine && !th.bar && P.bool(s, "showDetail") && e.detail ? h("div", { key: "d", class: "nx-rm-r-sub" }, [e.detail]) : null,
        th.bar ? h("div", { key: "bar", class: "nx-rm-r-bar " + role(s, "bg", e.colour) }, []) : null
      ]));
    });
    row += n;
  });
  const head = cols.map((c, i) => h("div", { key: "h-" + c.key, class: "nx-rm-r-head" + (dk ? dk + "head" : "") + (i === nowCol ? " nx-rm-r-headnow " + role(s, "ink", "primary") : ""), styles: { gridColumn: String(i + offset), gridRow: "1" } }, [
    c.label, i === nowCol ? h("span", { key: "b", class: "nx-rm-r-badge " + role(s, "fill", "primary") }, [P.txt(s, "textToday")]) : null
  ]));
  const now = nowCol >= 0 ? [h("div", { key: "now", class: "nx-rm-r-now " + (dk ? "nx-rm-dark-now" : role(s, "tint", "primary")), styles: { gridColumn: String(nowCol + offset), gridRow: "1 / " + Math.max(row, 3) } }, [])] : [];
  const tmpl = (laneOn ? "minmax(100px, max-content) " : "") + "repeat(" + cols.length + ", minmax(" + (P.prop(s, "columnMinWidth") || "140px") + ", 1fr))";
  return h("div", { key: "body", class: "nx-rm-r" }, [
    h("div", { key: "grid", class: "nx-rm-r-grid", styles: { gridTemplateColumns: tmpl } }, bands.concat(now, head, kids))
  ]);
}

// ---------- history ----------
function history(s, h, items) {
  const how = P.prop(s, "historyLabel"), period = P.prop(s, "period"), fy = fyStartOf(s);
  const tn = HTHEMES[P.prop(s, "historyTheme")] ? P.prop(s, "historyTheme") : "standard", th = HTHEMES[tn];
  const alt = P.bool(s, "alternate"), w = P.prop(s, "itemWidth") || "220px";
  const label = e => how === "date" ? fmt(e.d, { day: "numeric", month: "short", year: "numeric" })
    : how === "period" ? periodLabel(s, periodIndex(e.d, period, fy), period) : String(e.d.getFullYear());
  return h("div", { key: "body", class: "nx-rm-y" }, [h("div", { key: "track", class: "nx-rm-y-track" }, items.map((e, i) => {
    const up = alt && i % 2 === 0;
    const meta = [P.bool(s, "showStatus") ? e.status : "", P.bool(s, "showOwner") ? e.owner : ""].filter(Boolean).join(" · ");
    // The year label: big in the primary colour, small caps in the item colour,
    // in the item colour, inside the marker or inside the card header.
    let big = null;
    if (th.label === "big") big = h("div", { key: "big", class: "nx-rm-y-big " + role(s, "ink", "primary") }, [label(e)]);
    else if (th.label === "metro") big = h("div", { key: "big", class: "nx-rm-y-big nx-rm-ht-metro-big " + role(s, "ink", e.colour) }, [label(e)]);
    else if (th.label === "ink") big = h("div", { key: "big", class: "nx-rm-y-big " + role(s, "ink", e.colour) }, [label(e)]);
    const body = [
      e.img ? h("img", { key: "img", class: "nx-rm-y-img", src: e.img, alt: "" }, []) : null,
      e.link ? h("a", { key: "name", class: "nx-rm-link", href: e.link, target: "_blank", rel: "noopener" }, [e.title]) : h("div", { key: "name", class: "nx-rm-name" }, [e.title]),
      meta ? h("div", { key: "meta", class: "nx-rm-meta" + (th.dark ? " nx-rm-dark-meta" : "") }, [meta]) : null,
      P.bool(s, "showDetail") && e.detail ? h("div", { key: "detail", class: "nx-rm-detail" }, [e.detail]) : null
    ];
    const cardCls = "nx-rm-y-card nx-rm-ht-" + th.card + "-card" + (th.top ? " " + role(s, "top", e.colour) : "") + (th.dark ? " nx-rm-dark-card" : "");
    const card = th.label === "header"
      ? h("div", { key: "card", class: cardCls }, [h("div", { key: "hd", class: "nx-rm-y-head " + role(s, "fill", e.colour) }, [label(e)]), h("div", { key: "bd", class: "nx-rm-y-body" }, body)])
      : h("div", { key: "card", class: cardCls }, body);
    const above = up ? [card, big] : (alt ? [] : [big]);
    const below = up ? [] : (alt ? [big, card] : [card]);
    const mkText = th.label === "marker" ? label(e) : (P.bool(s, "showIcons") ? e.icon : "");
    return h("div", { key: e.key, class: "nx-rm-y-col", styles: { width: w } }, [
      h("div", { key: "top", class: "nx-rm-y-top" }, above.filter(Boolean)),
      h("div", { key: "mid", class: "nx-rm-y-mid nx-rm-ht-" + tn + "-mid" }, [
        h("div", { key: "line", class: "nx-rm-y-line nx-rm-ht-" + tn + "-line" + (th.lineColour ? " " + role(s, "bg", e.colour) : "") + (th.dark ? " nx-rm-dark-line" : "") }, []),
        h("div", { key: "mk", class: "nx-rm-mk nx-rm-ht-" + tn + "-mk " + role(s, th.marker, e.colour), title: e.status || "" }, [mkText])
      ]),
      h("div", { key: "bot", class: "nx-rm-y-bot" }, below.filter(Boolean))
    ]);
  }))]);
}

// ---------- gantt ----------
// One row per item. The scroller holds two columns side by side: the task list
// (sticky on the left) and the chart (bars placed in pixels on a time scale).
// Both use the same fixed row height, so their rows line up; both headings are
// sticky at the top. Dependency arrows are one SVG behind the bars.
const DAY = 86400000;
const LANE_KINDS = ["primary", "success", "warning", "neutral", "error"]; // lane colours in order (Ampler: four or five at most)
const AUTO_W = { day: 26, week: 34, month: 60, quarter: 84 };
const COARSER = { day: "week", week: "month", month: "quarter", quarter: "quarter" };
const MAX_GANTT_COLUMNS = 400;
const dayNo = d => Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / DAY);
const addD = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const cap = t => { const x = String(t || ""); return x.charAt(0).toUpperCase() + x.slice(1); };
const norm = v => String(v == null ? "" : v).trim().toLowerCase();
const truthy = v => v === true || v === 1 || /^(true|yes|y|1|x)$/i.test(String(v == null ? "" : v).trim());
function numOf(v) { if (v == null || v === "") return null; const n = typeof v === "number" ? v : Number(String(v).replace(/[%,\s]/g, "")); return isFinite(n) ? n : null; }
// First day of the column holding d. Quarters follow the financial year.
function colStart(d, sc, fy, ws) {
  if (sc === "day") return new Date(d.getFullYear(), d.getMonth(), d.getDate());
  if (sc === "week") return addD(d, -(ws === "sun" ? d.getDay() : (d.getDay() + 6) % 7));
  if (sc === "month") return new Date(d.getFullYear(), d.getMonth(), 1);
  const off = ((d.getMonth() - (fy - 1)) % 3 + 3) % 3;
  return new Date(d.getFullYear(), d.getMonth() - off, 1);
}
function colNext(d, sc) {
  if (sc === "day") return addD(d, 1);
  if (sc === "week") return addD(d, 7);
  return new Date(d.getFullYear(), d.getMonth() + (sc === "month" ? 1 : 3), 1);
}
// Automatic scale (Ampler: weekly for a few months, monthly for a year).
function autoScale(days) { return days <= 42 ? "day" : days <= 200 ? "week" : days <= 760 ? "month" : "quarter"; }

function gantt(c, s, h, items, f) {
  const st = c._st;
  const F = k => P.prop(s, k) || "";
  const tn = RTHEMES[P.prop(s, "roadmapTheme")] ? P.prop(s, "roadmapTheme") : "standard", dk = !!RTHEMES[tn].dark;
  const surf = dk ? " nx-rm-dark-surf" : "";
  const fy = fyStartOf(s), ws = F("weekStart") === "sun" ? "sun" : "mon";
  const str = (r, k) => k && r[k] != null && r[k] !== "" ? String(r[k]).trim() : "";
  const longDate = d => fmt(d, { day: "numeric", month: "short", year: "numeric" });
  const shortDate = d => fmt(d, { day: "numeric", month: "short", year: "2-digit" });
  const noun = n => P.txt(s, n === 1 ? "textTask" : "textTasks");

  // ---- tasks ----
  const pf = F("progressField"), mf = F("milestoneField"), kf = F("keyField"), psf = F("plannedStartField"), pef = F("plannedEndField");
  const rawP = pf ? items.map(e => numOf(e.r[pf])) : [];
  // The scale property, or automatic: 0 to 1 when every value is a fraction (and none is written
  // with %), otherwise 0 to 100.
  const pScale = F("progressScale");
  const fraction = pScale === "fraction" ? true : pScale === "percent" ? false : rawP.some(v => v != null && v > 0) && rawP.every(v => v == null || (v >= 0 && v <= 1)) && !items.some(e => /%/.test(str(e.r, pf)));
  const tasks = items.map(e => {
    const lo = e.end && e.end < e.d ? e.end : e.d, hi = e.end && e.end > e.d ? e.end : e.d;
    const p0 = pf ? numOf(e.r[pf]) : null;
    const prog = p0 == null ? null : Math.max(0, Math.min(100, Math.round(fraction ? p0 * 100 : p0)));
    const ps = psf ? toTime(e.r[psf]) : null, pe0 = pef ? toTime(e.r[pef]) : null;
    const pe = ps ? (pe0 && pe0 >= ps ? pe0 : ps) : null;
    return { e, id: "t:" + e.key, k: norm(kf ? str(e.r, kf) : e.title), start: lo, finish: hi,
      ms: (mf && truthy(e.r[mf])) || !e.end || dayNo(lo) === dayNo(hi), prog, ps, pe, deps: [], succ: [], kids: [], parent: null, late: [] };
  });
  const byKey = new Map();
  tasks.forEach(t => { if (t.k && !byKey.has(t.k)) byKey.set(t.k, t); });
  const df = F("dependsOnField");
  if (df) tasks.forEach(t => str(t.e.r, df).split(/[;\n]+/).map(norm).filter(Boolean).forEach(k => {
    const p = byKey.get(k); if (!p || p === t || t.deps.includes(p)) return;
    t.deps.push(p); p.succ.push(t);
  }));
  // Late: starts before something it depends on ends (only when the arrows are drawn).
  if (P.bool(s, "showDependencies")) tasks.forEach(t => { t.late = t.deps.filter(p => dayNo(t.start) < dayNo(p.finish)); });

  // ---- lanes and rows ----
  const laneOn = !!f.lane, groupsOn = laneOn && P.bool(s, "ganttGroups");
  const laneName = t => laneOn ? (t.e.lane || P.txt(s, "textNoLane")) : "";
  const lanes = laneOn ? P.list(s, "laneOrder") : [""];
  tasks.forEach(t => { if (!lanes.includes(laneName(t))) lanes.push(laneName(t)); });
  const laneCols = mapProp(s, "laneColours");
  const byLane = F("ganttColourBy") === "lane" && laneOn;
  const laneKind = ln => { const k = laneCols[norm(ln)]; return VALID.includes(k) ? k : LANE_KINDS[Math.max(0, lanes.indexOf(ln)) % LANE_KINDS.length]; };
  const kindOf = t => byLane ? laneKind(laneName(t)) : t.e.colour;
  // Parents (same lane only; a loop is ignored).
  const pa = F("parentField");
  if (pa) {
    tasks.forEach(t => { const p = byKey.get(norm(str(t.e.r, pa))); if (p && p !== t && laneName(p) === laneName(t)) t.parent = p; });
    tasks.forEach(t => { let x = t.parent, n = 0; while (x && n++ < tasks.length) { if (x === t) { t.parent = null; break; } x = x.parent; } });
    tasks.forEach(t => { if (t.parent) t.parent.kids.push(t); });
  }
  const cmp = F("ganttOrder") === "model" ? (a, b) => a.e.idx - b.e.idx : (a, b) => a.start - b.start || a.finish - b.finish || a.e.idx - b.e.idx;
  tasks.forEach(t => t.kids.sort(cmp));
  const groups = lanes.map(ln => ({ name: ln, id: "g:" + ln, all: tasks.filter(t => laneName(t) === ln) })).filter(g => g.all.length);
  groups.forEach(g => { g.roots = g.all.filter(t => !t.parent).sort(cmp); });
  // Ampler: 15 to 18 tasks read best. With more, start with every lane but the first collapsed.
  if (!st.autoDone) {
    st.autoDone = true;
    const lim = Math.round(P.num(s, "ganttCollapseAbove"));
    if (groupsOn && lim > 0 && tasks.length > lim) groups.slice(1).forEach(g => { st.collapsed[g.id] = true; });
  }
  const rows = [];
  const walk = (t, level) => { rows.push({ type: "task", id: t.id, t, level }); if (t.kids.length && !st.collapsed[t.id]) t.kids.forEach(k => walk(k, level + 1)); };
  groups.forEach(g => {
    if (groupsOn) { rows.push({ type: "group", id: g.id, g, level: 0 }); if (st.collapsed[g.id]) return; }
    g.roots.forEach(t => walk(t, groupsOn ? 1 : 0));
  });
  const rowIx = {}; rows.forEach((r, i) => { rowIx[r.id] = i; });

  // ---- time scale ----
  const dates = [];
  tasks.forEach(t => { dates.push(t.start, t.finish); if (t.ps) dates.push(t.ps, t.pe); });
  // Apps hands an unset date property over as today, so the dates count only when the range is fixed.
  const fixedRange = F("rangeMode") === "dates";
  let from = fixedRange ? toTime(F("rangeFrom")) : null, to = fixedRange ? toTime(F("rangeTo")) : null;
  const autoEnd = !to;
  if (!from) from = new Date(Math.min.apply(null, dates));
  if (!to) to = new Date(Math.max.apply(null, dates));
  if (to < from) { const x = from; from = to; to = x; }
  let scale = ["day", "week", "month", "quarter"].includes(F("ganttScale")) ? F("ganttScale") : autoScale(dayNo(to) - dayNo(from) + 1);
  let cols = [];
  for (let guard = 0; guard < 4; guard++) {
    cols = [];
    for (let d = colStart(from, scale, fy, ws); d <= to && cols.length <= MAX_GANTT_COLUMNS; d = colNext(d, scale)) cols.push({ d, n: colNext(d, scale) });
    if (cols.length <= MAX_GANTT_COLUMNS || scale === "quarter") break;
    scale = COARSER[scale];
  }
  cols = cols.slice(0, MAX_GANTT_COLUMNS);
  const fixedW = Math.round(P.num(s, "ganttColumnWidth"));
  let W = Math.max(12, fixedW || AUTO_W[scale]);
  const barLabel = ["none", "progress", "title", "both"].includes(F("ganttBarLabel")) ? F("ganttBarLabel") : "progress";
  // Room after the last bar for its label when the range is automatic.
  if (autoEnd && barLabel !== "none") { const want = Math.ceil((barLabel === "progress" ? 48 : 150) / W); for (let i = 0; i < want; i++) { const d = cols[cols.length - 1].n; cols.push({ d, n: colNext(d, scale) }); } }
  const GUT = 10; // room before the first column, so a milestone on the first day is whole
  // Automatic column width: widen the columns to fill the measured width beside the task list.
  // The width is measured on mount and on resize; while it is unknown or 0 (rendered before
  // layout, or in a hidden tab) the columns keep their standard width.
  if (!fixedW && st.gw > 0) {
    const NW0 = Math.max(80, Math.round(P.num(s, "ganttListWidth")) || 220);
    const list0 = NW0 + (P.bool(s, "listOwner") && !!f.owner ? 110 : 0) + (P.bool(s, "listDates") ? 176 : 0) + (P.bool(s, "listProgress") && !!pf ? 62 : 0);
    const room = st.gw - Math.min(list0, st.gw * 0.58) - 4;
    if (room > GUT + cols.length * W) W = Math.max(W, Math.floor((room - GUT) / cols.length));
  }
  const total = GUT + cols.length * W;
  const t0 = cols[0].d.getTime(), tEnd = cols[cols.length - 1].n.getTime();
  const xOf = d => {
    const t = d.getTime(); if (t <= t0) return GUT; if (t >= tEnd) return total;
    let lo = 0, hi = cols.length - 1;
    while (lo < hi) { const m = (lo + hi + 1) >> 1; if (cols[m].d.getTime() <= t) lo = m; else hi = m - 1; }
    const a = cols[lo].d.getTime(), b = cols[lo].n.getTime();
    return GUT + lo * W + (t - a) / (b - a) * W;
  };
  const xEnd = d => xOf(addD(d, 1)); // end dates are inclusive

  // ---- headings: a top band (month, quarter or year) over the columns ----
  const yy = n => String(n % 100).padStart(2, "0");
  const bottomLabel = d => {
    if (scale === "day") return P.txt(s, "textDay", { d: d.getDate(), ddd: fmt(d, { weekday: "short" }), mmm: fmt(d, { month: "short" }) });
    if (scale === "week") return P.txt(s, "textWeek", { d: d.getDate(), mmm: fmt(d, { month: "short" }) });
    if (scale === "month") return P.txt(s, "textMonthShort", { mmm: fmt(d, { month: "short" }), yyyy: d.getFullYear(), yy: yy(d.getFullYear()) });
    const qi = periodIndex(d, "quarter", fy), y = Math.floor(qi / 4);
    return P.txt(s, "textQuarterShort", { q: qi % 4 + 1, yyyy: y, yy: yy(y) });
  };
  const topOf = d => {
    if (scale === "day" || scale === "week") { const x = scale === "week" ? addD(d, 3) : d; const i = x.getFullYear() * 12 + x.getMonth(); return { k: i, label: periodLabel(s, i, "month") }; }
    if (scale === "month") { const i = periodIndex(d, "quarter", fy); return { k: i, label: periodLabel(s, i, "quarter") }; }
    const i = periodIndex(d, "year", fy); return { k: i, label: periodLabel(s, i, "year") };
  };
  const tops = [];
  cols.forEach((col, i) => { const t = topOf(col.d); if (tops.length && tops[tops.length - 1].k === t.k) tops[tops.length - 1].span++; else tops.push({ k: t.k, label: t.label, at: i, span: 1 }); });
  const bottoms = cols.map(col => bottomLabel(col.d));
  const longest = bottoms.reduce((m, x) => Math.max(m, String(x).length), 1);
  const every = Math.max(1, Math.ceil((longest * 7 + 8) / W));

  // ---- geometry ----
  const RH = Math.max(24, Math.min(80, Math.round(P.num(s, "ganttRowHeight")) || 36));
  const baseOn = P.bool(s, "showBaseline") && !!psf && tasks.some(t => t.ps);
  const BH = Math.max(8, Math.round(RH * (baseOn ? 0.34 : 0.44)));
  const barTop = i => i * RH + Math.round((RH - BH - (baseOn ? 6 : 0)) / 2);
  const MS = Math.min(BH + 4, 16); // milestone diamond, before rotation
  const geo = {};
  rows.forEach((r, i) => {
    if (r.type !== "task") return;
    const t = r.t;
    const g = { x1: xOf(t.start), x2: xEnd(t.finish) };
    if (t.ms) { g.cx = (xOf(t.start) + xEnd(t.start)) / 2; g.x1 = g.cx - MS * 0.71; g.x2 = g.cx + MS * 0.71; }
    g.y = barTop(i) + BH / 2; g.top = barTop(i);
    g.out = t.finish < cols[0].d || t.start >= cols[cols.length - 1].n; // nothing to draw in range
    geo[t.id] = g;
  });

  // ---- dependency arrows (finish to start), routed through gaps between bars where possible ----
  const deps = [];
  if (P.bool(s, "showDependencies") && df) rows.forEach((r, i) => {
    if (r.type !== "task") return;
    r.t.deps.forEach(p => {
      if (rowIx[p.id] == null) return; // collapsed out of view
      const a = geo[p.id], b = geo[r.t.id]; if (a.out || b.out) return;
      // Out of the underside (or top) of the predecessor's end, so the label after the bar stays clear,
      // along the row edge, then down (or up) a gap between bars and into the successor's start.
      const ip = rowIx[p.id], is = i, dir = is > ip ? 1 : -1;
      const xs = p.ms ? a.cx : Math.max(a.x1 + 2, a.x2 - 6), x2 = b.x1, y2 = b.y;
      const yEdge = p.ms ? a.y + dir * MS * 0.71 : (dir > 0 ? a.top + BH : a.top);
      const yA = dir > 0 ? (ip + 1) * RH : ip * RH;
      let d;
      if (x2 - 8 >= xs) {
        const between = rows.slice(Math.min(ip, is) + 1, Math.max(ip, is)).map(x => x.type === "task" ? geo[x.t.id] : null).filter(Boolean);
        let xv = x2 - 8;
        for (let x = x2 - 8; x >= xs; x -= 4) if (!between.some(g => !g.out && x >= g.x1 - 3 && x <= g.x2 + 3)) { xv = x; break; }
        d = "M" + xs + " " + yEdge + "V" + yA + "H" + xv + "V" + y2 + "H" + (x2 - 1);
      } else {
        // Starts too early (or too close): along the successor's row edge and in from the left.
        const yB = dir > 0 ? is * RH : (is + 1) * RH, xb = x2 - 10;
        d = "M" + xs + " " + yEdge + "V" + yB + "H" + xb + "V" + y2 + "H" + (x2 - 1);
      }
      deps.push({ key: p.id + ">" + r.t.id, d, late: r.t.late.includes(p), x2, y2, from: p.id, to: r.t.id });
    });
  });

  // ---- words ----
  const list = ts => ts.map(x => x.e.title).join(", ");
  const datesOf = t => t.ms ? P.txt(s, "textMilestone", { date: longDate(t.start) }) : P.txt(s, "textDates", { start: longDate(t.start), end: longDate(t.finish) });
  const ariaOf = t => [t.e.title, laneOn ? laneName(t) : "", datesOf(t),
    t.prog != null ? P.txt(s, "textComplete", { n: t.prog }) : "",
    t.deps.length ? P.txt(s, "textDependsOn", { list: list(t.deps) }) : "",
    t.late.length ? P.txt(s, "textLate", { list: list(t.late) }) : "",
    P.bool(s, "showStatus") ? t.e.status : ""].filter(Boolean).join(", ");
  const groupSpan = g => { const a = Math.min.apply(null, g.all.map(t => t.start.getTime())), b = Math.max.apply(null, g.all.map(t => t.finish.getTime())); return [new Date(a), new Date(b)]; };
  const groupAria = g => { const sp = groupSpan(g); return P.txt(s, "textGroupLabel", { group: g.name, n: g.all.length, noun: noun(g.all.length), start: longDate(sp[0]), end: longDate(sp[1]) }); };

  // ---- task list ----
  const NW = Math.max(80, Math.round(P.num(s, "ganttListWidth")) || 220);
  const showOwnerCol = P.bool(s, "listOwner") && !!f.owner, showDateCols = P.bool(s, "listDates"), showProgCol = P.bool(s, "listProgress") && !!pf;
  const colW = { owner: 110, date: 88, prog: 62 };
  const listW = NW + (showOwnerCol ? colW.owner : 0) + (showDateCols ? colW.date * 2 : 0) + (showProgCol ? colW.prog : 0);
  const HH = 44; // two heading rows of 22px
  const domId = i => "nx-rm-g-" + c._uid + "-" + i;
  if (st.focus && rowIx[st.focus] == null) st.focus = null;
  const tabStop = st.focus || (rows[0] && rows[0].id);
  const hotId = st.tip ? st.tip.id : null;
  // Row background: striped, or marked when selected or under the pointer or focus.
  const rowCls = (id, i) => st.sel === id ? " nx-rm-g-selrow" : hotId === id ? " nx-rm-g-hotrow" : i % 2 ? " nx-rm-g-odd" + (dk ? " nx-rm-dark-odd" : "") : "";
  const listRows = rows.map((r, i) => {
    const isG = r.type === "group", t = r.t, tog = isG || t.kids.length > 0, open = tog && !st.collapsed[r.id];
    const cls = "nx-rm-g-lrow" + rowCls(r.id, i);
    const bp = {
      key: "n", id: domId(i), type: "button", class: "nx-rm-g-name" + (isG ? " nx-rm-g-grp" : ""), tabindex: tabStop === r.id ? "0" : "-1",
      "aria-label": isG ? groupAria(r.g) : ariaOf(t),
      styles: { paddingLeft: (8 + r.level * 16) + "px" },
      onclick: ev => { if (isG || (ev && ev.target && String(ev.target.className || "").indexOf("nx-rm-g-chev") >= 0)) toggle(r.id); else choose(r.id); },
      onkeydown: ev => keyNav(ev, i),
      onfocus: ev => { st.focus = r.id; showTip(r.id, isG ? ev.currentTarget : (document.getElementById(domId(i) + "-bar") || ev.currentTarget)); },
      onblur: () => hideTip(r.id)
    };
    if (tog) bp["aria-expanded"] = open ? "true" : "false";
    if (!isG) bp["aria-pressed"] = st.sel === r.id ? "true" : "false";
    const nameKids = [h("button", bp, [
      tog ? h("span", { key: "chev", class: "nx-rm-g-chev", "aria-hidden": "true" }, [open ? "▾" : "▸"]) : null,
      isG && byLane ? h("span", { key: "sw", class: "nx-rm-g-sw " + role(s, "ink", laneKind(r.g.name)), "aria-hidden": "true" }, []) : null,
      h("span", { key: "t", class: "nx-rm-g-nametext" }, [isG ? r.g.name : t.e.title]),
      isG ? h("span", { key: "c", class: "nx-rm-g-count" }, [String(r.g.all.length)]) : null
    ])];
    if (!isG && t.e.link) nameKids.push(h("a", { key: "lk", class: "nx-rm-g-link", href: t.e.link, target: "_blank", rel: "noopener", "aria-label": P.txt(s, "textOpenLink", { title: t.e.title }), title: P.txt(s, "textOpenLink", { title: t.e.title }) }, ["↗"]));
    // The name (and its link) take a fixed width, so the columns after it line up.
    const kids = [h("div", { key: "nb", class: "nx-rm-g-namebox", styles: { width: NW + "px" } }, nameKids)];
    const cell = (key, w, text, extra) => h("span", { key, class: "nx-rm-g-cell" + (extra || ""), "aria-hidden": "true", styles: { width: w + "px" } }, [text]);
    if (showOwnerCol) kids.push(cell("ow", colW.owner, isG ? "" : t.e.owner));
    if (showDateCols) { kids.push(cell("ds", colW.date, isG ? "" : shortDate(t.start))); kids.push(cell("de", colW.date, isG || t.ms ? "" : shortDate(t.finish))); }
    if (showProgCol) kids.push(cell("pg", colW.prog, isG || t.prog == null ? "" : P.txt(s, "textProgress", { n: t.prog }), " nx-rm-g-num"));
    const rp = { key: "lr-" + r.id, class: cls, styles: { height: RH + "px" } };
    if (!isG) { rp.onmouseenter = ev => showTip(r.id, document.getElementById(domId(i) + "-bar") || ev.currentTarget); rp.onmouseleave = () => hideTip(r.id); }
    return h("div", rp, kids);
  });
  const lhead = [h("span", { key: "t", class: "nx-rm-g-lh nx-rm-g-lhname", styles: { width: NW + "px" } }, [P.txt(s, "textTaskHeader")])];
  if (showOwnerCol) lhead.push(h("span", { key: "ow", class: "nx-rm-g-lh", styles: { width: colW.owner + "px" } }, [P.txt(s, "textOwnerHeader")]));
  if (showDateCols) { lhead.push(h("span", { key: "ds", class: "nx-rm-g-lh", styles: { width: colW.date + "px" } }, [P.txt(s, "textStartHeader")])); lhead.push(h("span", { key: "de", class: "nx-rm-g-lh", styles: { width: colW.date + "px" } }, [P.txt(s, "textEndHeader")])); }
  if (showProgCol) lhead.push(h("span", { key: "pg", class: "nx-rm-g-lh nx-rm-g-num", styles: { width: colW.prog + "px" } }, [P.txt(s, "textProgressHeader")]));
  const listCol = h("div", { key: "list", class: "nx-rm-g-list" + surf, styles: { width: listW + "px" } }, [
    h("div", { key: "lh", class: "nx-rm-g-lhead" + surf, "aria-hidden": "true", styles: { height: HH + "px" } }, lhead),
    h("div", { key: "lb", class: "nx-rm-g-lbody", role: "group", "aria-label": F("title") || P.txt(s, "textChart") }, listRows)
  ]);

  // ---- chart ----
  const ch = [];
  tops.forEach(tp => ch.push(h("div", { key: "tp-" + tp.k, class: "nx-rm-g-top" + (dk ? " nx-rm-dark-head" : ""), title: tp.label, styles: { left: GUT + tp.at * W + "px", width: tp.span * W + "px" } }, [tp.span * W >= String(tp.label).length * 7 + 12 ? tp.label : ""])));
  cols.forEach((col, i) => ch.push(h("div", { key: "bt-" + i, class: "nx-rm-g-bot" + (dk ? " nx-rm-dark-head" : ""), styles: { left: GUT + i * W + "px", width: W + "px" } }, [i % every === 0 ? bottoms[i] : ""])));
  const today = nx.toDay(new Date());
  const todayOn = P.bool(s, "showToday") && today >= cols[0].d && today < cols[cols.length - 1].n;
  const tx = todayOn ? (xOf(today) + xEnd(today)) / 2 : 0;
  const chead = h("div", { key: "ch", class: "nx-rm-g-chead" + surf, "aria-hidden": "true", styles: { height: HH + "px", width: total + "px" } }, ch);

  const body = [h("div", { key: "grid", class: "nx-rm-g-grid" + (dk ? " nx-rm-dark-grid" : ""), styles: { backgroundSize: W + "px 100%", backgroundPosition: GUT + "px 0" } }, [])];
  rows.forEach((r, i) => { if (i % 2 || st.sel === r.id || hotId === r.id) body.push(h("div", { key: "st-" + r.id, class: "nx-rm-g-stripe" + rowCls(r.id, i), styles: { top: i * RH + "px", height: RH + "px" } }, [])); });
  if (scale === "day") cols.forEach((col, i) => { const wd = col.d.getDay(); if (wd === 0 || wd === 6) body.push(h("div", { key: "we-" + i, class: "nx-rm-g-weekend" + (dk ? " nx-rm-dark-odd" : ""), styles: { left: GUT + i * W + "px", width: W + "px" } }, [])); });
  if (todayOn) body.push(h("div", { key: "today", class: "nx-rm-g-today " + role(s, "bg", "primary"), styles: { left: tx + "px" } }, []));
  const focusTask = st.sel || hotId;
  if (deps.length) body.push(h("svg", { key: "deps", class: "nx-rm-g-svg", width: String(total), height: String(rows.length * RH), viewBox: "0 0 " + total + " " + (rows.length * RH), "aria-hidden": "true" },
    deps.map(x => {
      const hot = focusTask && (x.from === focusTask || x.to === focusTask);
      const cls = (x.late ? " nx-rm-g-deplate" : "") + (hot ? " nx-rm-g-dephot" : "");
      return h("g", { key: "d-" + x.key }, [
        h("path", { key: "l", d: x.d, class: "nx-rm-g-dep" + cls }, []),
        h("path", { key: "a", d: "M" + x.x2 + " " + x.y2 + "l-6 -4v8z", class: "nx-rm-g-arrow" + cls }, [])
      ]);
    })));
  rows.forEach((r, i) => {
    if (r.type === "group") {
      const sp = groupSpan(r.g), x1 = xOf(sp[0]), x2 = xEnd(sp[1]);
      if (x2 > x1) body.push(h("div", { key: "gs-" + r.id, class: "nx-rm-g-sum " + role(s, "ink", byLane ? laneKind(r.g.name) : "neutral"), "aria-hidden": "true", styles: { left: x1 + "px", width: Math.max(2, x2 - x1) + "px", top: (i * RH + Math.round(RH / 2) - 3) + "px" } }, []));
      return;
    }
    const t = r.t, g = geo[t.id]; if (g.out) return;
    const kind = kindOf(t), sel = st.sel === t.id, hot = hotId === t.id;
    const state = (t.late.length ? " nx-rm-g-late" : "") + (sel || hot ? " nx-rm-g-hot" : "");
    const events = {
      onclick: () => choose(t.id),
      onmouseenter: ev => showTip(t.id, ev.currentTarget), onmouseleave: () => hideTip(t.id)
    };
    if (baseOn && t.ps) {
      const b1 = xOf(t.ps), b2 = xEnd(t.pe);
      if (b2 > b1) body.push(h("div", { key: "bl-" + t.id, class: "nx-rm-g-base", "aria-hidden": "true", styles: { left: b1 + "px", width: Math.max(2, b2 - b1) + "px", top: (g.top + BH + 3) + "px" } }, []));
    }
    if (t.ms) {
      body.push(h("div", Object.assign({ key: "ms-" + t.id, id: domId(i) + "-bar", class: "nx-rm-g-ms " + role(s, "ink", kind) + state, "aria-hidden": "true",
        styles: { left: (g.cx - MS / 2) + "px", top: (g.y - MS / 2) + "px", width: MS + "px", height: MS + "px" } }, events), []));
    } else {
      const w = Math.max(3, g.x2 - g.x1);
      body.push(h("div", Object.assign({ key: "bar-" + t.id, id: domId(i) + "-bar", class: "nx-rm-g-bar nx-rm-gbt-" + tn + " " + role(s, "ink", kind) + state, "aria-hidden": "true",
        styles: { left: g.x1 + "px", width: w + "px", top: g.top + "px", height: BH + "px" } }, events), [
        h("div", { key: "r", class: "nx-rm-g-rest" + (t.prog == null ? " nx-rm-g-solid" : "") }, []),
        t.prog != null ? h("div", { key: "p", class: "nx-rm-g-done", styles: { width: t.prog + "%" } }, []) : null
      ]));
    }
    const lab = [barLabel === "title" || barLabel === "both" ? t.e.title : "", (barLabel === "progress" || barLabel === "both") && t.prog != null ? P.txt(s, "textProgress", { n: t.prog }) : ""].filter(Boolean).join(" · ");
    if (lab) body.push(h("div", { key: "lb-" + t.id, class: "nx-rm-g-lab" + (dk ? " nx-rm-dark-meta" : ""), "aria-hidden": "true", styles: { left: (g.x2 + 6) + "px", top: (g.y - 9) + "px" } }, [lab]));
  });
  const chart = h("div", { key: "chart", class: "nx-rm-g-chart", styles: { width: total + "px" } }, [
    chead, h("div", { key: "cb", class: "nx-rm-g-body", styles: { height: rows.length * RH + "px" } }, body)
  ]);
  const maxH = Math.round(P.num(s, "maxHeight")) || 0;
  // Measure the width the Gantt has (on mount, and again whenever it changes, such as a hidden tab
  // being shown). A width of 0 is ignored: the columns keep their standard width until it is known.
  function trackW(el) {
    if (!el) return;
    const measure = () => {
      let w = el.clientWidth || (el.getBoundingClientRect ? el.getBoundingClientRect().width : 0);
      if (!w && el.parentNode) w = el.parentNode.clientWidth || 0;
      if (w > 0 && Math.abs(w - (st.gw || 0)) > 1) { st.gw = w; nx.redraw(c); }
    };
    if (st.gEl !== el) {
      st.gEl = el;
      if (st.ro) { try { st.ro.disconnect(); } catch (x) { } st.ro = null; }
      if (st.onResize) { try { window.removeEventListener("resize", st.onResize); } catch (x) { } st.onResize = null; }
      try { st.ro = new ResizeObserver(measure); st.ro.observe(el); } catch (x) { st.onResize = measure; window.addEventListener("resize", measure); }
    }
    measure();
  }
  const out = [h("div", { key: "scroll", class: "nx-rm-g-scroll" + (dk ? " nx-rm-dark-frame" : ""), styles: maxH ? { maxHeight: maxH + "px" } : {}, afterCreate: trackW, afterUpdate: trackW, onscroll: () => { if (st.tip) { st.tip = null; nx.redraw(c); } } }, [
    h("div", { key: "inner", class: "nx-rm-g-inner" }, [listCol, chart])
  ])];

  // ---- legend and notes ----
  const lateAny = deps.some(x => x.late);
  if (P.bool(s, "showLegend")) {
    const lg = [];
    if (byLane) groups.forEach(g => lg.push(h("span", { key: "ln-" + g.id, class: "nx-rm-g-lg" }, [h("span", { key: "sw", class: "nx-rm-g-sw " + role(s, "ink", laneKind(g.name)), "aria-hidden": "true" }, []), h("span", { key: "t" }, [g.name])])));
    else if (f.status) {
      const seen = [];
      tasks.forEach(t => { if (t.e.status && !seen.some(x => x.status === t.e.status)) seen.push({ status: t.e.status, kind: t.e.colour }); });
      seen.forEach(x => lg.push(h("span", { key: "st-" + x.status, class: "nx-rm-g-lg" }, [h("span", { key: "sw", class: "nx-rm-g-sw " + role(s, "ink", x.kind), "aria-hidden": "true" }, []), h("span", { key: "t" }, [x.status])])));
    }
    // (Not when a status of the same name is already in the legend.)
    const msWord = norm(P.txt(s, "textLegendMilestone"));
    if (tasks.some(t => t.ms) && !(f.status && !byLane && tasks.some(t => norm(t.e.status) === msWord))) lg.push(h("span", { key: "ms", class: "nx-rm-g-lg" }, [h("span", { key: "sw", class: "nx-rm-g-swms", "aria-hidden": "true" }, []), h("span", { key: "t" }, [P.txt(s, "textLegendMilestone")])]));
    if (baseOn) lg.push(h("span", { key: "bl", class: "nx-rm-g-lg" }, [h("span", { key: "sw", class: "nx-rm-g-swbase", "aria-hidden": "true" }, []), h("span", { key: "t" }, [P.txt(s, "textLegendBaseline")])]));
    if (todayOn) lg.push(h("span", { key: "td", class: "nx-rm-g-lg" }, [h("span", { key: "sw", class: "nx-rm-g-swtoday " + role(s, "bg", "primary"), "aria-hidden": "true" }, []), h("span", { key: "t" }, [P.txt(s, "textToday")])]));
    if (lateAny) lg.push(h("span", { key: "lt", class: "nx-rm-g-lg" }, [h("span", { key: "sw", class: "nx-rm-g-swlate", "aria-hidden": "true" }, []), h("span", { key: "t" }, [P.txt(s, "textLegendLate")])]));
    if (lg.length) out.push(h("div", { key: "legend", class: "nx-rm-g-legend" + (dk ? " nx-rm-dark-meta" : "") }, lg));
  }
  if (st.skipped) out.push(h("div", { key: "skipped", class: "nx-rm-g-note" + (dk ? " nx-rm-dark-meta" : "") }, [P.txt(s, "textNoDates", { n: st.skipped, noun: noun(st.skipped) })]));
  if (st.err) out.push(h("div", { key: "ferr", class: "nx-rm-err" }, [st.err]));

  // ---- the selected item ----
  const byId = {}; tasks.forEach(t => { byId[t.id] = t; });
  if (st.sel && !byId[st.sel] && !st.busy) setTimeout(() => clear(true), 0);
  const selT = st.sel ? byId[st.sel] : null;
  if (selT && (P.bool(s, "showSelected") || nx.findModel(F("targetModel")))) {
    const fv = filterValue(selT);
    const filtered = !!nx.findModel(F("targetModel")) && fv !== "";
    const lines = [datesOf(selT), [P.bool(s, "showStatus") ? selT.e.status : "", selT.e.owner, laneOn ? laneName(selT) : ""].filter(Boolean).join(" · "),
      selT.prog != null ? P.txt(s, "textComplete", { n: selT.prog }) : "",
      selT.ps ? P.txt(s, "textPlanned", { start: longDate(selT.ps), end: longDate(selT.pe) }) : "",
      selT.deps.length ? P.txt(s, "textDependsOn", { list: list(selT.deps) }) : "",
      selT.succ.length ? P.txt(s, "textNeededBy", { list: list(selT.succ) }) : ""].filter(Boolean);
    const panel = [h("div", { key: "hd", class: "nx-rm-g-selhead" }, [
      h("span", { key: "t" }, [P.txt(s, filtered ? "textFilteredTask" : "textSelectedTask", { title: selT.e.title, value: fv })]),
      h("button", { key: "clear", type: "button", class: "nx-rm-g-clear", onclick: () => clear(true) }, [P.txt(s, "textClear")])
    ])];
    if (P.bool(s, "showSelected")) {
      lines.forEach((x, i) => panel.push(h("div", { key: "l" + i, class: "nx-rm-g-line" + (dk ? " nx-rm-dark-meta" : "") }, [cap(x)])));
      if (selT.late.length) panel.push(h("div", { key: "late", class: "nx-rm-g-warn" }, [cap(P.txt(s, "textLate", { list: list(selT.late) }))]));
      if (P.bool(s, "showDetail") && selT.e.detail) panel.push(h("div", { key: "det", class: "nx-rm-detail" }, [selT.e.detail]));
    }
    out.push(h("div", { key: "sel", class: "nx-rm-g-sel" }, panel));
  }
  // The tooltip is fixed to the screen so the scrolling chart never clips it.
  const tipT = st.tip ? byId[st.tip.id] : null;
  if (tipT) {
    const below = st.tip.top < 120;
    const tl = [[P.bool(s, "showStatus") ? tipT.e.status : "", P.bool(s, "showOwner") ? tipT.e.owner : ""].filter(Boolean).join(" · "),
      tipT.prog != null ? P.txt(s, "textComplete", { n: tipT.prog }) : "",
      tipT.ps ? P.txt(s, "textPlanned", { start: longDate(tipT.ps), end: longDate(tipT.pe) }) : "",
      tipT.deps.length ? P.txt(s, "textDependsOn", { list: list(tipT.deps) }) : ""].filter(Boolean);
    out.push(h("div", { key: "tip", role: "tooltip", class: "nx-rm-g-tip", styles: { left: Math.round(st.tip.x) + "px", top: Math.round(below ? st.tip.bottom + 8 : st.tip.top - 8) + "px", transform: below ? "translateX(-50%)" : "translate(-50%, -100%)" } }, [
      h("div", { key: "t1", class: "nx-rm-g-tip1" }, [tipT.e.title]),
      h("div", { key: "t2" }, [cap(datesOf(tipT))])
    ].concat(tl.map((x, i) => h("div", { key: "x" + i }, [cap(x)])),
      tipT.late.length ? [h("div", { key: "late", class: "nx-rm-g-tiplate" }, [cap(P.txt(s, "textLate", { list: list(tipT.late) }))])] : [])));
  }
  return h("div", { key: "body", class: "nx-rm-g" }, out);

  // ---------- helpers that need the render's values ----------
  function showTip(id, el) {
    if (st.tip && st.tip.id === id) return;
    let r = null; try { r = el.getBoundingClientRect(); } catch (e) { }
    st.tip = r && byId[id] ? { id, x: r.left + Math.min(r.width, 240) / 2, top: r.top, bottom: r.bottom } : null; nx.redraw(c);
  }
  function hideTip(id) { if (!st.tip || st.tip.id !== id) return; st.tip = null; nx.redraw(c); }
  function toggle(id) { st.collapsed[id] = !st.collapsed[id]; st.focus = id; nx.redraw(c); }
  // Up and Down move between rows, Home and End to the ends; Right opens and Left closes a lane
  // (or goes to the row it sits under); Enter or Space selects (the button's own click); Escape clears.
  function keyNav(ev, i) {
    const k = ev.key, r = rows[i]; if (!r) return;
    const tog = r.type === "group" || r.t.kids.length > 0;
    let j = null;
    if (k === "ArrowDown") j = Math.min(rows.length - 1, i + 1);
    else if (k === "ArrowUp") j = Math.max(0, i - 1);
    else if (k === "Home") j = 0;
    else if (k === "End") j = rows.length - 1;
    else if (k === "ArrowRight") { if (tog && st.collapsed[r.id]) { if (ev.preventDefault) ev.preventDefault(); return toggle(r.id); } j = i; }
    else if (k === "ArrowLeft") {
      if (tog && !st.collapsed[r.id]) { if (ev.preventDefault) ev.preventDefault(); return toggle(r.id); }
      j = i; for (let x = i - 1; x >= 0; x--) if (rows[x].level < r.level) { j = x; break; }
    } else if (k === "Escape") { if (st.sel) { if (ev.preventDefault) ev.preventDefault(); clear(true); } return; }
    else return;
    if (ev.preventDefault) ev.preventDefault();
    st.focus = rows[j].id;
    const el = document.getElementById(domId(j)); if (el) el.focus();
  }
  function choose(id) {
    if (st.busy) return;
    if (st.sel === id) return clear(true);
    st.sel = id; st.err = null; st.focus = id;
    filterTarget(); announce(); nx.redraw(c);
  }
  function clear(redraw) {
    const had = !!st.sel;
    st.sel = null; st.err = null;
    if (st.applied.length) filterTarget();
    if (had) announce();
    if (redraw) nx.redraw(c);
  }
  function announce() {
    const ev = F("clickEvent"), t = st.sel ? byId[st.sel] : null;
    if (ev) nx.publish(ev, { component: "roadmap", layout: "gantt", id: t ? t.e.key : null, key: t ? t.k : null, title: t ? t.e.title : null, value: t ? filterValue(t) : null });
  }
  function filterField() { return F("targetValueField") || F("keyField") || F("titleField"); }
  function filterValue(t) { return str(t.e.r, filterField()); }
  // Put the selected item's value on the model to filter as one condition, or take it off.
  function filterTarget() {
    const tm = nx.findModel(F("targetModel")); if (!tm) return;
    const m = tm.model, t = st.sel ? byId[st.sel] : null;
    const field = F("targetField") || filterField(), value = t ? filterValue(t) : "";
    const name = "nxkit_roadmap_" + field, touched = [];
    try {
      if (t && value !== "") {
        let cond = null;
        try { cond = m.getConditionByName(name); } catch (e) { }
        if (!cond) {
          m.addCondition({ type: "fieldvalue", field, operator: "=", value: "", name, encloseValueInQuotes: true, inactive: true });
          try { cond = m.getConditionByName(name); } catch (e) { }
        }
        if (!cond) throw new Error("condition");
        m.setCondition(cond, value); m.activateCondition(cond); touched.push(cond);
      }
      st.applied.forEach(cond => { if (touched.indexOf(cond) < 0) { try { m.deactivateCondition(cond); } catch (e) { } } });
      st.applied = touched; st.appliedModel = m;
    } catch (e) { st.err = P.txt(s, "textError"); return; }
    st.busy = true;
    Promise.resolve(m.updateData()).then(() => {
      st.busy = false; nx.redraw(c);
      nx.publish("nxkit.filter.changed", { field, value: touched.length ? value : null });
    }, () => { st.busy = false; st.err = P.txt(s, "textError"); nx.redraw(c); });
  }
}

let uid = 0; // makes DOM ids unique when a page has several Gantt charts
["nxkit__roadmap", "roadmap"].forEach(CID => {
  skuid.componentType.register(CID, {
    ...styles,
    schema,

    init(c) {
      // Gantt state. sel: selected item id. tip: { id, x, top, bottom }. focus: row holding the tab stop.
      // collapsed: lane or parent ids folded away. snap: rows seen while nothing was selected (when the
      // Gantt filters the model it reads). applied: conditions currently on the filtered model.
      c._uid = ++uid;
      c._st = { sel: null, tip: null, focus: null, collapsed: {}, autoDone: false, busy: false, err: null, snap: null, applied: [], skipped: 0 };
      c._sub = nx.subscribe("models.loaded", () => nx.redraw(c));
    },
    destroy(c) { nx.clearApplied(c._st); nx.unsubscribe(c._sub); try { if (c._st.ro) c._st.ro.disconnect(); } catch (e) { } try { if (c._st.onResize) window.removeEventListener("resize", c._st.onResize); } catch (e) { } },

    // Every element carries a key (see nxcommon redraw note).
    render(c, s, cpi, h) {
      s = nx.withSlots(s, SLOT_RULES);
      if (!c._st) this.init(c); // a composer preview can render before init
      const lay = P.prop(s, "layout");
      const dark = (lay === "history" ? HTHEMES[P.prop(s, "historyTheme")] : RTHEMES[P.prop(s, "roadmapTheme")]) || {};
      const wrap = kids => h("div", { key: "nx-rm-root", class: "nx-rm" + (dark.dark ? " nx-rm-dark" : "") }, kids);
      const fm = nx.findModel(s.model);
      if (!s.model || !fm) return wrap([h("div", { key: "err", class: "nx-rm-err" }, [P.txt(s, "textNoModel")])]);
      const tf = P.prop(s, "titleField"), df = P.prop(s, "dateField");
      const layout = P.prop(s, "layout");
      const f = { end: P.prop(s, "endDateField"), status: P.prop(s, "statusField"), lane: P.prop(s, "laneField"), col: layout === "gantt" ? "" : P.prop(s, "columnField"),
        detail: P.prop(s, "detailField"), owner: P.prop(s, "ownerField"), img: P.prop(s, "imageField"), link: P.prop(s, "linkField") };
      // Value columns don't need dates; everything else does.
      if (!tf || (!df && !(layout === "roadmap" && f.col))) return wrap([h("div", { key: "err", class: "nx-rm-err" }, [P.txt(s, "textNoFields")])]);

      const colours = mapProp(s, "statusColours"), icons = mapProp(s, "statusIcons");
      const str = (r, k) => k && r[k] != null && r[k] !== "" ? String(r[k]) : "";
      let data = nx.rows(fm);
      if (layout === "gantt") {
        // While the Gantt filters the model it reads, keep the unfiltered rows so the chart doesn't shrink to one item.
        const st = c._st, tm = nx.findModel(P.prop(s, "targetModel"));
        if (!st.sel && !st.busy) st.snap = data.length ? data.slice() : null;
        else if (tm && tm.model === fm.model && st.snap) data = st.snap;
      }
      let items = data.map((r, i) => {
        const d = toTime(df ? r[df] : null) || (f.col ? new Date() : null); if (!d) return null;
        const status = str(r, f.status), ck = colours[status.toLowerCase()];
        return {
          key: String(r._id || r.id || i), idx: i, r, d, end: f.end ? toTime(r[f.end]) : null, status,
          title: str(r, tf), detail: str(r, f.detail), owner: str(r, f.owner), lane: str(r, f.lane), col: str(r, f.col),
          img: str(r, f.img), link: nx.safeUrl(str(r, f.link)) || "", // http(s) only: a javascript: value in data must not become a link
          colour: VALID.includes(ck) ? ck : P.prop(s, "defaultColour"),
          icon: icons[status.toLowerCase()] != null ? icons[status.toLowerCase()] : (P.prop(s, "defaultIcon") || "")
        };
      }).filter(Boolean).sort((a, b) => a.d - b.d);

      const title = P.prop(s, "title");
      const head = title ? h("p", { key: "title", class: "nx-rm-title" }, [title]) : null;
      if (!items.length) return wrap([head, h("div", { key: "empty", class: "nx-rm-empty" }, [P.txt(s, "textEmpty")])]);
      if (layout === "gantt") { c._st.skipped = data.length - items.length; return wrap([head, gantt(c, s, h, items, f)]); }
      return wrap([head, layout === "history" ? history(s, h, items) : roadmap(s, h, items, f)]);
    }
  });
});
