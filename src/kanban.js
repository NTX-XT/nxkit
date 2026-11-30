// NX Kit: kanban board (nxkit__kanban)
//
// Records as cards in columns by a status field. Drag a card to a column, or
// pick a column from the card's Move menu (works with a keyboard too). The
// record updates and, by default, saves at once; if the save fails the card
// goes back. Allowed moves and work-in-progress limits are checked first.
// Read-only when the user can't edit the probe field, or with ?nxRO=1.
//
// Publishes nxkit.kanban.moved { id, from, to } after a successful move.
// Every element carries a key (see nxcommon redraw note).

const styles = skuidRequire("kanban.styles.js");
const schema = skuidRequire("kanban.schema.js");
const nx = skuidRequire("nxcommon.js");
const P = nx.forSchema(schema);
// Numbered slot properties and the text property each one fills (see nxcommon withSlots).
const SLOT_RULES = [{"p":"col","m":8,"k":["Value","Label","Colour","Limit","Moves"],"o":[["columns","list"],["columnLabels","map:Label"],["columnColours","map:Colour"],["wipLimits","map:Limit"],["allowedMoves","moves:Moves"]]},{"p":"meta","m":3,"k":["Field"],"o":[["metaFields","list"]]},{"p":"badge","m":6,"k":["Value","Colour"],"o":[["badgeColours","map:Colour"]]}];
const KINDS = ["primary", "success", "warning", "error", "neutral"];

function pairs(text, sep) {
  const m = {};
  String(text || "").split(sep || ",").forEach(p => {
    const i = p.indexOf("="); if (i < 1) return;
    m[p.slice(0, i).trim().toLowerCase()] = p.slice(i + 1).trim();
  });
  return m;
}
// "New>In Review|Cancelled; In Review>Approved" -> { new: ["in review","cancelled"], ... }
function moves(text) {
  const m = {};
  String(text || "").split(";").forEach(p => {
    const i = p.indexOf(">"); if (i < 1) return;
    m[p.slice(0, i).trim().toLowerCase()] = p.slice(i + 1).split("|").map(x => x.trim().toLowerCase()).filter(Boolean);
  });
  return m;
}
const keyOf = (r, i) => String(r._id != null ? r._id : r.Id != null ? r.Id : r.id != null ? r.id : "i" + i);
const kind = v => (KINDS.indexOf(String(v || "").toLowerCase()) >= 0 ? String(v).toLowerCase() : null);

["nxkit__kanban", "kanban"].forEach(CID => {
  skuid.componentType.register(CID, {
    ...styles,
    schema,

    init(c) {
      c._st = { drag: null, over: null, busy: null, msg: null, ok: false, open: {} };
      c._sub = nx.subscribe("models.loaded", () => nx.redraw(c));
    },
    destroy(c) { nx.unsubscribe(c._sub); },

    render(c, s, cpi, h) {

      s = nx.withSlots(s, SLOT_RULES);
      const st = c._st;
      const wrap = kids => h("div", { key: "nx-kb-root", class: "nx-kb" }, kids);
      const f = nx.findModel(s.model);
      const cf = P.prop(s, "columnField"), tf = P.prop(s, "titleField");
      if (!f || !cf || !tf) return wrap([h("div", { key: "err", class: "nx-kb-err" }, [P.txt(s, "textNoModel")])]);
      const m = f.model;
      const rows = nx.rows(f);

      // Columns: configured order, then any other values found.
      let cols = P.list(s, "columns");
      rows.forEach(r => { const v = r[cf] == null ? "" : String(r[cf]); if (v && cols.map(x => x.toLowerCase()).indexOf(v.toLowerCase()) < 0 && !P.list(s, "columns").length) cols.push(v); });
      const labels = pairs(P.prop(s, "columnLabels"));
      const colours = pairs(P.prop(s, "columnColours"));
      const badgeCols = pairs(P.prop(s, "badgeColours"));
      const limits = pairs(P.prop(s, "wipLimits"));
      const allowed = moves(P.prop(s, "allowedMoves"));
      const lab = v => labels[String(v).toLowerCase()] || v;

      // Read-only?
      const flag = String(P.prop(s, "roParam") || "").replace(/[^A-Za-z0-9_]/g, "");
      let canMove = P.bool(s, "allowMove");
      let readOnly = false;
      if (canMove) {
        if (flag && new RegExp("[?&]" + flag + "=1(&|$)").test(location.search)) readOnly = true;
        else {
          let fld = null;
          try { fld = m.getField(P.prop(s, "probeField") || cf); } catch (e) { fld = null; }
          if (fld && fld.editable === false) readOnly = true;
        }
        if (readOnly) canMove = false;
      }

      // Cards per column, sorted.
      const sfld = P.prop(s, "sortField"), desc = P.bool(s, "sortDesc");
      const byCol = {};
      cols.forEach(v => { byCol[v.toLowerCase()] = []; });
      rows.forEach((r, i) => { const v = String(r[cf] == null ? "" : r[cf]).toLowerCase(); if (byCol[v]) byCol[v].push({ r, key: keyOf(r, i) }); });
      if (sfld) Object.keys(byCol).forEach(k => byCol[k].sort((a, b) => {
        const x = a.r[sfld], y = b.r[sfld];
        const cmp = x == null ? 1 : y == null ? -1 : (typeof x === "number" && typeof y === "number" ? x - y : String(x).localeCompare(String(y)));
        return desc ? -cmp : cmp;
      }));

      const move = (key, to) => {
        if (st.busy) return;
        const item = rows.map((r, i) => ({ r, key: keyOf(r, i) })).find(x => x.key === key);
        if (!item) return;
        const from = String(item.r[cf] == null ? "" : item.r[cf]);
        if (!to || from.toLowerCase() === String(to).toLowerCase()) return;
        const title = String(item.r[tf] == null ? "" : item.r[tf]);
        const ok = !allowed[from.toLowerCase()] || allowed[from.toLowerCase()].indexOf(String(to).toLowerCase()) >= 0;
        if (Object.keys(allowed).length && !ok) { st.ok = false; st.msg = P.txt(s, "textNotAllowed", { from: lab(from), to: lab(to) }); nx.redraw(c); return; }
        const lim = Number(limits[String(to).toLowerCase()]);
        if (lim > 0 && (byCol[String(to).toLowerCase()] || []).length >= lim) { st.ok = false; st.msg = P.txt(s, "textOverLimit", { to: lab(to), limit: lim }); nx.redraw(c); return; }
        const upd = {}; upd[cf] = to;
        try { m.updateRow(item.r, upd); } catch (e) { st.ok = false; st.msg = P.txt(s, "textError", { error: e.message || "error" }); nx.redraw(c); return; }
        if (!P.bool(s, "saveOnMove")) { st.ok = true; st.msg = P.txt(s, "textUnsaved"); nx.redraw(c); return; }
        st.busy = key; st.msg = null; nx.redraw(c);
        Promise.resolve(m.save()).then(r => {
          if (r && r.totalsuccess === false) throw new Error("save failed");
          st.busy = null; st.ok = true; st.msg = P.txt(s, "textMoved", { title, to: lab(to) });
          nx.publish("nxkit.kanban.moved", { id: key, from, to });
          nx.redraw(c);
        }).catch(e => {
          // Put the card back.
          const back = {}; back[cf] = from;
          try { m.updateRow(item.r, back); } catch (x) { }
          st.busy = null; st.ok = false; st.msg = P.txt(s, "textError", { error: (nx.toError ? nx.toError(e) : e).message || "error" });
          nx.redraw(c);
        });
      };

      const metaF = P.list(s, "metaFields");
      const sub = P.prop(s, "subtitleField"), bf = P.prop(s, "badgeField"), df = P.prop(s, "dueField"), link = P.prop(s, "linkUrl");
      const today = nx.asOf();
      const card = (it, col) => {
        const r = it.r;
        const late = df && r[df] && nx.toDay(r[df]) && nx.toDay(r[df]) < today;
        const titleTxt = String(r[tf] == null ? "" : r[tf]);
        const kids = [link
          ? h("a", { key: "t", class: "nx-kb-ctitle", href: link.replace(/\{\{?([A-Za-z0-9_.]+)\}?\}/g, (x, k) => encodeURIComponent(r[k] == null ? "" : r[k])) }, [titleTxt])
          : h("div", { key: "t", class: "nx-kb-ctitle" }, [titleTxt])];
        if (sub && r[sub] != null && r[sub] !== "") kids.push(h("div", { key: "s", class: "nx-kb-sub" }, [String(r[sub])]));
        const metas = metaF.filter(k => r[k] != null && r[k] !== "").map((k, i) => h("span", { key: "m" + i }, [String(r[k])]));
        if (metas.length) kids.push(h("div", { key: "m", class: "nx-kb-meta" }, metas));
        const foot = [];
        if (bf && r[bf] != null && r[bf] !== "") foot.push(h("span", { key: "b", class: "nx-kb-badge" + (kind(badgeCols[String(r[bf]).toLowerCase()]) ? " nx-kb-b-" + kind(badgeCols[String(r[bf]).toLowerCase()]) : "") }, [String(r[bf])]));
        if (canMove) foot.push(h("select", {
          key: "mv", class: "nx-kb-select", value: "", "aria-label": P.txt(s, "textMove") + " " + titleTxt, disabled: !!st.busy,
          onchange: e => { const v = e.target.value; e.target.value = ""; move(it.key, v); }
        }, [h("option", { key: "o-", value: "" }, [P.txt(s, "textMove")])].concat(cols.filter(v => v.toLowerCase() !== col.toLowerCase()).map(v => h("option", { key: "o" + v, value: v }, [lab(v)])))));
        if (foot.length) kids.push(h("div", { key: "f", class: "nx-kb-foot" }, foot));
        return h("div", {
          key: "c" + it.key, class: "nx-kb-card" + (canMove ? " nx-kb-card-drag" : "") + (late ? " nx-kb-card-late" : "") + (st.busy === it.key ? " nx-kb-card-moving" : ""),
          draggable: canMove ? "true" : "false",
          ondragstart: e => { if (!canMove) return; st.drag = it.key; try { e.dataTransfer.setData("text/plain", it.key); e.dataTransfer.effectAllowed = "move"; } catch (x) { } },
          ondragend: () => { st.drag = null; if (st.over) { st.over = null; nx.redraw(c); } }
        }, kids);
      };

      const max = Math.max(1, P.num(s, "maxCards") || 8);
      const width = P.prop(s, "columnWidth") || "260px";
      const colEls = cols.filter(v => !(P.bool(s, "hideEmpty") && !byCol[v.toLowerCase()].length)).map(v => {
        const list = byCol[v.toLowerCase()] || [];
        const open = !!st.open[v];
        const shown = open ? list : list.slice(0, max);
        const lim = Number(limits[v.toLowerCase()]);
        const head = [h("span", { key: "n", class: "nx-kb-name" }, [lab(v)])];
        if (P.bool(s, "showCounts")) head.push(h("span", { key: "ct", class: "nx-kb-count" + (lim > 0 && list.length >= lim ? " nx-kb-count-over" : "") }, [lim > 0 ? list.length + " / " + lim : String(list.length)]));
        const body = [h("div", { key: "h", class: "nx-kb-head" }, head)];
        if (!list.length) body.push(h("div", { key: "e", class: "nx-kb-empty" }, [P.txt(s, "textEmptyColumn")]));
        shown.forEach(it => body.push(card(it, v)));
        if (list.length > max) body.push(h("button", { key: "more", type: "button", class: "nx-kb-more", onclick: () => { st.open[v] = !open; nx.redraw(c); } }, [open ? P.txt(s, "textLess") : P.txt(s, "textMore", { n: list.length - max })]));
        const k = kind(colours[v.toLowerCase()]);
        return h("div", {
          key: "col" + v, class: "nx-kb-col" + (k ? " nx-kb-top-" + k : "") + (st.over === v ? " nx-kb-col-over" : ""),
          styles: { width, minWidth: width },
          ondragover: e => { if (!canMove || !st.drag) return; e.preventDefault(); if (st.over !== v) { st.over = v; nx.redraw(c); } },
          ondrop: e => { if (!canMove) return; e.preventDefault(); let key = st.drag; try { key = e.dataTransfer.getData("text/plain") || key; } catch (x) { } st.drag = null; st.over = null; move(key, v); }
        }, body);
      });

      const kids = [];
      const title = P.prop(s, "title");
      if (title) kids.push(h("p", { key: "t", class: "nx-kb-title" }, [title]));
      if (readOnly) kids.push(h("div", { key: "ro", class: "nx-kb-note" }, [P.txt(s, "textReadOnly")]));
      if (st.msg) kids.push(h("div", { key: "msg", class: st.ok ? "nx-kb-ok" : "nx-kb-err" }, [st.msg]));
      const height = P.prop(s, "height");
      kids.push(h("div", { key: "board", class: "nx-kb-board", styles: height ? { height } : {} }, colEls));
      return wrap(kids);
    }
  });
});
