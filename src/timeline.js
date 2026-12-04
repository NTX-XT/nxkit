// NX Kit: timeline (nxkit__timeline)
//
// Draws any page model's rows as a timeline in one of five layouts: vertical
// rail, alternating, cards, compact list or horizontal strip. Event types map
// to design-system colours and icons through properties. Typical sources: an
// audit or activity table that workflows append to, task history, comments.
// Point the model's conditions at one record to show that record's history.
// Redraws when the model reloads.

const styles = skuidRequire("timeline.styles.js");
const schema = skuidRequire("timeline.schema.js");
const nx = skuidRequire("nxcommon.js");
const P = nx.forSchema(schema);
// Numbered slot properties and the text property each one fills (see nxcommon withSlots).
const SLOT_RULES = [{"p":"type","m":8,"k":["Value","Colour","Icon"],"o":[["typeColours","map:Colour"],["typeIcons","map:Icon"]]}];

// "Approved=success, Rejected=error" -> { approved: "success", rejected: "error" }
function mapProp(s, key) {
  const out = {};
  String(P.prop(s, key) || "").split(",").forEach(pair => {
    const i = pair.indexOf("="); if (i < 1) return;
    out[pair.slice(0, i).trim().toLowerCase()] = pair.slice(i + 1).trim();
  });
  return out;
}
// Parse a date or date-time, keeping the time when there is one.
function toTime(v) {
  if (v == null || v === "") return null;
  if (/^\d{4}-\d{2}-\d{2}$/.test(String(v))) { const d = nx.toDay(v); return d; }
  const d = new Date(v); return isNaN(d) ? null : d;
}
function hasTime(v) { return !/^\d{4}-\d{2}-\d{2}$/.test(String(v || "")); }

function when(s, raw, d) {
  const fmt = P.prop(s, "dateFormat");
  if (fmt === "relative") {
    const mins = Math.round((Date.now() - d.getTime()) / 60000);
    if (hasTime(raw)) {
      if (mins < 1) return P.txt(s, "textJustNow");
      if (mins < 60) return P.txt(s, "textMinutesAgo", { n: mins });
      if (mins < 60 * 24) return P.txt(s, "textHoursAgo", { n: Math.round(mins / 60) });
    }
    const days = nx.dayDiff(new Date(), d);
    if (days <= 0) return P.txt(s, "textToday");
    if (days === 1) return P.txt(s, "textYesterday");
    return P.txt(s, "textDaysAgo", { n: days });
  }
  try {
    const o = fmt === "date" || !hasTime(raw) ? { day: "numeric", month: "short", year: "numeric" } : { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" };
    return new Intl.DateTimeFormat(undefined, o).format(d);
  } catch (e) { return d.toISOString(); }
}
function dayHeading(s, d) {
  const days = nx.dayDiff(new Date(), d);
  if (days === 0) return P.txt(s, "textToday");
  if (days === 1) return P.txt(s, "textYesterday");
  try { return new Intl.DateTimeFormat(undefined, { weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(d); } catch (e) { return d.toDateString(); }
}

["nxkit__timeline", "timeline"].forEach(CID => {
  skuid.componentType.register(CID, {
    ...styles,
    schema,

    init(c) {
      c._st = { expanded: false };
      c._sub = nx.subscribe("models.loaded", () => nx.redraw(c));
    },
    destroy(c) { nx.unsubscribe(c._sub); },

    // Every element carries a key (see nxcommon redraw note).
    render(c, s, cpi, h) {
      s = nx.withSlots(s, SLOT_RULES);
      const st = c._st;
      const wrap = kids => h("div", { key: "nx-tl-root", class: "nx-tl" }, kids);
      const f = nx.findModel(s.model);
      if (!s.model || !f) return wrap([h("div", { key: "err", class: "nx-tl-err" }, [P.txt(s, "textNoModel")])]);
      const df = P.prop(s, "dateField"), tf = P.prop(s, "titleField");
      if (!df || !tf) return wrap([h("div", { key: "err", class: "nx-tl-err" }, [P.txt(s, "textNoFields")])]);

      const colours = mapProp(s, "typeColours"), icons = mapProp(s, "typeIcons");
      const typeF = P.prop(s, "typeField"), actF = P.prop(s, "actorField"), detF = P.prop(s, "detailField"), linkF = P.prop(s, "linkField");
      const showActor = P.bool(s, "showActor"), showDetail = P.bool(s, "showDetail"), showIcons = P.bool(s, "showIcons");
      const valid = ["primary", "success", "warning", "error", "neutral"];

      let events = nx.rows(f).map((r, i) => {
        const d = toTime(r[df]); if (!d) return null;
        const type = typeF ? String(r[typeF] == null ? "" : r[typeF]) : "";
        const cKey = colours[type.toLowerCase()];
        return {
          key: String(r._id || r.id || i), d, raw: r[df], type,
          title: String(r[tf] == null ? "" : r[tf]),
          detail: detF && r[detF] != null ? String(r[detF]) : "",
          actor: actF && r[actF] != null ? String(r[actF]) : "",
          link: linkF && r[linkF] ? (nx.safeUrl(r[linkF]) || "") : "", // http(s) only
          colour: valid.includes(cKey) ? cKey : P.prop(s, "defaultColour"),
          icon: icons[type.toLowerCase()] != null ? icons[type.toLowerCase()] : (P.prop(s, "defaultIcon") || "")
        };
      }).filter(Boolean);
      const newest = P.prop(s, "order") !== "oldest";
      events.sort((a, b) => newest ? b.d - a.d : a.d - b.d);

      const title = P.prop(s, "title");
      const head = title ? h("p", { key: "title", class: "nx-tl-title" }, [title]) : null;
      if (!events.length) return wrap([head, h("div", { key: "empty", class: "nx-tl-empty" }, [P.txt(s, "textEmpty")])]);

      const limit = P.num(s, "collapseAfter");
      const hidden = limit > 0 && !st.expanded ? Math.max(0, events.length - limit) : 0;
      const shown = hidden ? events.slice(0, limit) : events;

      // Shared pieces.
      const marker = (e, extra) => h("div", { key: "mk", class: "nx-tl-mk nx-tl-mk-" + e.colour + (extra ? " " + extra : ""), title: e.type || "" }, [showIcons ? e.icon : ""]);
      const name = e => e.link ? h("a", { key: "name", class: "nx-tl-link", href: e.link, target: "_blank", rel: "noopener" }, [e.title]) : h("div", { key: "name", class: "nx-tl-name" }, [e.title]);
      const meta = e => h("div", { key: "meta", class: "nx-tl-meta" }, [when(s, e.raw, e.d) + (showActor && e.actor ? " · " + P.txt(s, "textBy") + " " + e.actor : "") + (e.type ? " · " + e.type : "")]);
      const detail = e => showDetail && e.detail ? h("div", { key: "detail", class: "nx-tl-detail" }, [e.detail]) : null;

      // Day headings between events (vertical, cards, compact).
      const withDays = (items, build) => {
        if (!P.bool(s, "groupByDay")) return items.map(build);
        const out = []; let last = null;
        items.forEach(e => {
          const k = e.d.getFullYear() + "-" + e.d.getMonth() + "-" + e.d.getDate();
          if (k !== last) { out.push(h("div", { key: "day-" + k, class: "nx-tl-day" }, [dayHeading(s, e.d)])); last = k; }
          out.push(build(e));
        });
        return out;
      };

      const layout = P.prop(s, "layout");
      let body;
      if (layout === "alternating") {
        body = h("div", { key: "body", class: "nx-tl-a" }, [h("div", { key: "line", class: "nx-tl-a-line" }, [])].concat(shown.map((e, i) => {
          const content = [name(e), meta(e), detail(e)];
          const left = i % 2 === 0;
          return h("div", { key: e.key, class: "nx-tl-a-item" }, [
            h("div", { key: "l", class: "nx-tl-a-left" }, left ? content : []),
            marker(e, "nx-tl-a-mk"),
            h("div", { key: "r", class: "nx-tl-a-right" }, left ? [] : content)
          ]);
        })));
      } else if (layout === "cards") {
        body = h("div", { key: "body" }, withDays(shown, e => h("div", { key: e.key, class: "nx-tl-c-item nx-tl-edge-" + e.colour }, [
          h("div", { key: "head", class: "nx-tl-c-head" }, [name(e), h("span", { key: "w", class: "nx-tl-k-when" }, [when(s, e.raw, e.d)])]),
          showActor && e.actor || e.type ? h("div", { key: "meta", class: "nx-tl-meta" }, [(showActor && e.actor ? P.txt(s, "textBy") + " " + e.actor : "") + (showActor && e.actor && e.type ? " · " : "") + (e.type || "")]) : null,
          detail(e)
        ])));
      } else if (layout === "compact") {
        body = h("div", { key: "body" }, withDays(shown, e => h("div", { key: e.key, class: "nx-tl-k-item" }, [
          h("span", { key: "dot", class: "nx-tl-k-dot nx-tl-dot-" + e.colour, title: e.type || "" }, []),
          h("div", { key: "t" }, [name(e)]),
          h("span", { key: "w", class: "nx-tl-k-when" }, [when(s, e.raw, e.d)])
        ])));
      } else if (layout === "horizontal") {
        body = h("div", { key: "body", class: "nx-tl-h" }, [h("div", { key: "track", class: "nx-tl-h-track" },
          [h("div", { key: "line", class: "nx-tl-h-line" }, [])].concat(shown.map(e => h("div", { key: e.key, class: "nx-tl-h-item" }, [
            marker(e, "nx-tl-a-mk"),
            h("div", { key: "b", class: "nx-tl-h-body" }, [name(e), meta(e), detail(e)])
          ]))))]);
      } else {
        body = h("div", { key: "body", class: "nx-tl-v" }, withDays(shown, e => h("div", { key: e.key, class: "nx-tl-v-item" }, [
          marker(e),
          h("div", { key: "line", class: "nx-tl-v-line" }, []),
          h("div", { key: "b", class: "nx-tl-v-body" }, [name(e), meta(e), detail(e)])
        ])));
      }

      const maxH = P.prop(s, "maxHeight");
      const kids = [head, h("div", { key: "scroll", class: maxH ? "nx-tl-scroll" : "", styles: maxH ? { maxHeight: maxH } : {} }, [body])];
      if (limit > 0 && events.length > limit) kids.push(h("button", { key: "more", type: "button", class: "nx-tl-more", onclick: () => { st.expanded = !st.expanded; nx.redraw(c); } },
        [st.expanded ? P.txt(s, "textShowLess") : P.txt(s, "textShowMore", { n: hidden })]));
      return wrap(kids);
    }
  });
});
