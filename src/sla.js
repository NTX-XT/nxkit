// NX Kit: SLA countdown (nxkit__sla)
//
// Days until due, or days overdue, for open records; met or breached for
// closed ones (by the closed date when there is one). Business days skip
// Saturdays and Sundays. Badge and bar layouts use the model's first row; the
// list layout shows every row, most urgent first, with a summary line.
// Reads only. Every element carries a key (see nxcommon redraw note).

const styles = skuidRequire("sla.styles.js");
const schema = skuidRequire("sla.schema.js");
const nx = skuidRequire("nxcommon.js");
const P = nx.forSchema(schema);

// Whole days from a to b (b later = positive), calendar or Monday to Friday.
function diff(a, b, biz) {
  if (!biz) return nx.dayDiff(b, a);
  const sign = b >= a ? 1 : -1;
  let x = new Date(sign > 0 ? a : b), end = sign > 0 ? b : a, n = 0;
  while (x < end) { x = nx.addDays(x, 1); const d = x.getDay(); if (d !== 0 && d !== 6) n++; }
  return sign * n;
}

["nxkit__sla", "sla"].forEach(CID => {
  skuid.componentType.register(CID, {
    ...styles,
    schema,

    init(c) { c._sub = nx.subscribe("models.loaded", () => nx.redraw(c)); },
    destroy(c) { nx.unsubscribe(c._sub); },

    render(c, s, cpi, h) {
      const layout = P.prop(s, "layout") || "badge";
      const boxed = layout !== "badge";
      const wrap = kids => h("div", { key: "nx-sl-root", class: "nx-sl" + (boxed ? " nx-sl-boxed" : "") }, kids);
      const f = nx.findModel(s.model);
      const df = P.prop(s, "dueField");
      if (!f || !df) return wrap([h("div", { key: "err", class: "nx-sl-err" }, [P.txt(s, "textNoModel")])]);

      const biz = P.bool(s, "businessDays");
      const today = nx.asOf(P.prop(s, "asOfDate"));
      const warn = Math.max(0, P.num(s, "warnDays"));
      const unit = n => Math.abs(n) === 1 ? P.txt(s, biz ? "textBizDay" : "textDay") : P.txt(s, biz ? "textBizDays" : "textDays");
      const stf = P.prop(s, "statusField"), cf = P.prop(s, "closedField"), sf = P.prop(s, "startField");
      const closedVals = P.list(s, "closedValues").map(x => x.toLowerCase());

      // Work out one row's state: kind (ok, soon, late, met, breached, none), text, sort key.
      const judge = r => {
        const due = nx.toDay(r[df]);
        if (!due) return { kind: "none", text: P.txt(s, "textNoDue"), sort: 1e9, due: null };
        const closedDay = cf ? nx.toDay(r[cf]) : null;
        const closed = !!closedDay || (stf && closedVals.indexOf(String(r[stf] || "").toLowerCase()) >= 0);
        if (closed) {
          if (!closedDay) return { kind: "none", text: String(r[stf] || P.txt(s, "textMet")), sort: 1e8, due, closed: true };
          const d = diff(closedDay, due, biz);
          if (d > 0) return { kind: "met", text: P.txt(s, "textMetEarly", { n: d, unit: unit(d) }), sort: 1e8, due, closedDay, closed: true };
          if (d === 0) return { kind: "met", text: P.txt(s, "textMet"), sort: 1e8, due, closedDay, closed: true };
          return { kind: "breached", text: P.txt(s, "textBreached", { n: -d, unit: unit(d) }), sort: 1e8, due, closedDay, closed: true };
        }
        const d = diff(today, due, biz);
        if (d < 0) return { kind: "late", text: P.txt(s, "textOverdue", { n: -d, unit: unit(d) }), sort: d, due };
        if (d === 0) return { kind: "soon", text: P.txt(s, "textDueToday"), sort: d, due };
        return { kind: d <= warn ? "soon" : "ok", text: P.txt(s, "textDueIn", { n: d, unit: unit(d) }), sort: d, due };
      };
      const badge = (j, k) => h("span", { key: k, class: "nx-sl-badge nx-sl-" + j.kind }, [h("span", { key: "d", class: "nx-sl-dot" }, []), h("span", { key: "t" }, [j.text])]);

      const kids = [];
      const title = P.prop(s, "title");
      if (title) kids.push(h("p", { key: "t", class: "nx-sl-title" }, [title]));
      const rows = nx.rows(f);

      if (layout === "list") {
        const tf = P.prop(s, "titleField"), subf = P.prop(s, "subtitleField"), link = P.prop(s, "linkUrl");
        const judged = rows.map(r => ({ r, j: judge(r) }));
        const filter = P.prop(s, "listFilter") || "open";
        const shown = judged.filter(x => filter === "all" ? true : filter === "atrisk" ? (x.j.kind === "late" || x.j.kind === "soon") : !x.j.closed)
          .sort((a, b) => a.j.sort - b.j.sort);
        const count = k => judged.filter(x => x.j.kind === k).length;
        kids.push(h("div", { key: "sum", class: "nx-sl-summary" }, [P.txt(s, "textSummary", { late: count("late"), soon: count("soon"), ok: count("ok") })]));
        const max = Math.max(1, P.num(s, "maxRows") || 10);
        if (!shown.length) kids.push(h("div", { key: "empty", class: "nx-sl-note" }, [P.txt(s, "textEmpty")]));
        else kids.push(h("div", { key: "list", class: "nx-sl-list" }, shown.slice(0, max).map((x, i) => {
          const t = tf ? String(x.r[tf] == null ? "" : x.r[tf]) : "";
          const txt = [link ? h("a", { key: "a", class: "nx-sl-rtitle", href: link.replace(/\{\{?([A-Za-z0-9_.]+)\}?\}/g, (m, k) => encodeURIComponent(x.r[k] == null ? "" : x.r[k])) }, [t]) : h("span", { key: "a", class: "nx-sl-rtitle" }, [t])];
          if (subf && x.r[subf]) txt.push(h("span", { key: "s", class: "nx-sl-rsub" }, [String(x.r[subf])]));
          return h("div", { key: "r" + i + (x.r._id || ""), class: "nx-sl-row" }, [h("div", { key: "tx", class: "nx-sl-rtext" }, txt), badge(x.j, "b")]);
        })));
        return wrap(kids);
      }

      const row = rows[0];
      if (!row) return wrap(kids.concat([h("div", { key: "empty", class: "nx-sl-note" }, [P.txt(s, "textEmpty")])]));
      const j = judge(row);
      kids.push(badge(j, "badge"));
      if (layout === "bar") {
        const start = sf ? nx.toDay(row[sf]) : null;
        if (start && j.due) {
          const total = Math.max(1, diff(start, j.due, biz));
          const end = j.closedDay || today;
          const used = Math.max(0, diff(start, end, biz));
          const pct = Math.min(100, Math.round(used / total * 100));
          kids.push(h("div", { key: "track", class: "nx-sl-track" }, [h("div", { key: "fill", class: "nx-sl-fill nx-sl-fill-" + j.kind, styles: { width: pct + "%" } }, [])]));
          const fmt = d => { try { return d.toLocaleDateString(undefined, { day: "numeric", month: "short" }); } catch (e) { return ""; } };
          kids.push(h("div", { key: "cap", class: "nx-sl-caption" }, [
            h("span", { key: "s" }, [fmt(start)]),
            h("span", { key: "u" }, [P.txt(s, "textBar", { used: Math.min(used, 9999), total, unit: unit(total) })]),
            h("span", { key: "e" }, [fmt(j.due)])
          ]));
        }
      }
      return wrap(kids);
    }
  });
});
