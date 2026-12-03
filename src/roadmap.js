// NX Kit: roadmap (nxkit__roadmap)
//
// Slide-style views of any page model:
// - Roadmap: one column per period (or per value of a column field such as
//   Now, Next, Later), one band per lane, items spanning start to end period,
//   today's column marked. Items in a lane are packed into rows so they never
//   overlap.
// - History: a line across the middle, a big year or period label at each
//   milestone, cards alternating above and below, optional images.
// Redraws when the model reloads, so chip filters and conditions drive it.

const styles = skuidRequire("roadmap.styles.js");
const schema = skuidRequire("roadmap.schema.js");
const nx = skuidRequire("nxcommon.js");
const P = nx.forSchema(schema);
// Numbered slot properties and the text property each one fills (see nxcommon withSlots).
const SLOT_RULES = [{"p":"status","m":8,"k":["Value","Colour","Icon"],"o":[["statusColours","map:Colour"],["statusIcons","map:Icon"]]},{"p":"lane","m":8,"k":["Value"],"o":[["laneOrder","list"]]}];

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
  const out = {};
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
    const from = toTime(P.prop(s, "rangeFrom")), to = toTime(P.prop(s, "rangeTo"));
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

["nxkit__roadmap", "roadmap"].forEach(CID => {
  skuid.componentType.register(CID, {
    ...styles,
    schema,

    init(c) { c._sub = nx.subscribe("models.loaded", () => nx.redraw(c)); },
    destroy(c) { nx.unsubscribe(c._sub); },

    // Every element carries a key (see nxcommon redraw note).
    render(c, s, cpi, h) {
      s = nx.withSlots(s, SLOT_RULES);
      const lay = P.prop(s, "layout");
      const dark = (lay === "history" ? HTHEMES[P.prop(s, "historyTheme")] : RTHEMES[P.prop(s, "roadmapTheme")]) || {};
      const wrap = kids => h("div", { key: "nx-rm-root", class: "nx-rm" + (dark.dark ? " nx-rm-dark" : "") }, kids);
      const fm = nx.findModel(s.model);
      if (!s.model || !fm) return wrap([h("div", { key: "err", class: "nx-rm-err" }, [P.txt(s, "textNoModel")])]);
      const tf = P.prop(s, "titleField"), df = P.prop(s, "dateField");
      const f = { end: P.prop(s, "endDateField"), status: P.prop(s, "statusField"), lane: P.prop(s, "laneField"), col: P.prop(s, "columnField"),
        detail: P.prop(s, "detailField"), owner: P.prop(s, "ownerField"), img: P.prop(s, "imageField"), link: P.prop(s, "linkField") };
      const layout = P.prop(s, "layout");
      // Value columns don't need dates; everything else does.
      if (!tf || (!df && !(layout === "roadmap" && f.col))) return wrap([h("div", { key: "err", class: "nx-rm-err" }, [P.txt(s, "textNoFields")])]);

      const colours = mapProp(s, "statusColours"), icons = mapProp(s, "statusIcons");
      const str = (r, k) => k && r[k] != null && r[k] !== "" ? String(r[k]) : "";
      let items = nx.rows(fm).map((r, i) => {
        const d = toTime(df ? r[df] : null) || (f.col ? new Date() : null); if (!d) return null;
        const status = str(r, f.status), ck = colours[status.toLowerCase()];
        return {
          key: String(r._id || r.id || i), d, end: f.end ? toTime(r[f.end]) : null, status,
          title: str(r, tf), detail: str(r, f.detail), owner: str(r, f.owner), lane: str(r, f.lane), col: str(r, f.col),
          img: str(r, f.img), link: nx.safeUrl(str(r, f.link)) || "", // http(s) only: a javascript: value in data must not become a link
          colour: VALID.includes(ck) ? ck : P.prop(s, "defaultColour"),
          icon: icons[status.toLowerCase()] != null ? icons[status.toLowerCase()] : (P.prop(s, "defaultIcon") || "")
        };
      }).filter(Boolean).sort((a, b) => a.d - b.d);

      const title = P.prop(s, "title");
      const head = title ? h("p", { key: "title", class: "nx-rm-title" }, [title]) : null;
      if (!items.length) return wrap([head, h("div", { key: "empty", class: "nx-rm-empty" }, [P.txt(s, "textEmpty")])]);
      return wrap([head, layout === "history" ? history(s, h, items) : roadmap(s, h, items, f)]);
    }
  });
});
