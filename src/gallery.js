// NX Kit: file gallery (nxkit__gallery)
//
// The files in a Tables file field (Nintex Apps 17.14.2+), shown as tiles with
// image thumbnails or as a list, with a preview in place for images, PDFs and
// text, and download.
//   Record mode:  the files on the model's first row. Optional drop zone to add
//                 files and a Remove button per file (with a confirm step).
//   Library mode: every row is a document: title, category, description, date
//                 and its files, as cards with search and category chips. For a
//                 help centre, policy library or resource hub kept in Tables.
// Files are read through the platform's file service (nxcommon file helpers):
// no tokens or URLs to configure. Thumbnails load only for the images shown.
// Publishes nxkit.gallery.changed { id, field, added, removed } after a save.
// Every element carries a key (see nxcommon redraw note).

const styles = skuidRequire("gallery.styles.js");
const schema = skuidRequire("gallery.schema.js");
const nx = skuidRequire("nxcommon.js");
const P = nx.forSchema(schema);

// SVG is treated as a plain file (icon and download only): it can carry script.
function kindOf(x) {
  const t = String(x.contentType || "").toLowerCase(), n = String(x.name || "").toLowerCase();
  if (/svg/.test(t) || /\.svg$/.test(n)) return "file";
  if (/^image\/(png|jpe?g|gif|webp|bmp)$/.test(t) || /\.(png|jpe?g|gif|webp|bmp)$/.test(n)) return "image";
  if (t === "application/pdf" || /\.pdf$/.test(n)) return "pdf";
  if (/^text\//.test(t) || /(json|xml)$/.test(t) || /\.(txt|csv|md|json|log|xml)$/.test(n)) return "text";
  return "file";
}
// The type the browser is told a stored file has. Never the uploader's own type: a file
// called invoice.pdf uploaded as text/html would otherwise run as a page in this app's
// origin when previewed or opened in a new tab. Images keep a raster image type, PDFs are
// always PDFs, text is always plain text, and anything else can only be downloaded.
const RASTER = { png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", gif: "image/gif", webp: "image/webp", bmp: "image/bmp" };
function safeType(x) {
  const k = kindOf(x);
  if (k === "pdf") return "application/pdf";
  if (k === "text") return "text/plain;charset=utf-8";
  if (k === "image") {
    const t = String(x.contentType || "").toLowerCase(), m = /\.([a-z]+)$/.exec(String(x.name || "").toLowerCase());
    if (/^image\/(png|jpeg|gif|webp|bmp)$/.test(t)) return t;
    return (m && RASTER[m[1]]) || "application/octet-stream";
  }
  return "application/octet-stream";
}
const safeBlob = (x, b) => new Blob([b], { type: safeType(x) });
function ext(x) { const m = /\.([a-z0-9]{1,5})$/i.exec(String(x.name || "")); return m ? m[1].toUpperCase() : (kindOf(x) === "pdf" ? "PDF" : "FILE"); }
function size(b) { b = Number(b) || 0; if (!b) return ""; if (b >= 1048576) return (b / 1048576).toFixed(1) + " MB"; return Math.max(1, Math.round(b / 1024)) + " KB"; }
// Conventional file-type colours, so a PDF looks like a PDF whatever the theme.
function typeColour(x) {
  const e = ext(x);
  if (e === "PDF") return "#C62828";
  if (/^(DOCX?|RTF|ODT)$/.test(e)) return "#2B579A";
  if (/^(XLSX?|CSV|ODS)$/.test(e)) return "#217346";
  if (/^(PPTX?|ODP)$/.test(e)) return "#B7472A";
  if (kindOf(x) === "image") return "#2E7D32";
  if (/^(ZIP|7Z|RAR)$/.test(e)) return "#6B7280";
  return "#1F4E79";
}
function icon(h, x, px, key) {
  const c = typeColour(x), e = ext(x).slice(0, 4);
  return h("svg", { key: key, class: "nx-fg-icon", width: String(px), height: String(Math.round(px * 1.25)), viewBox: "0 0 40 50", "aria-hidden": "true" }, [
    h("path", { key: "p", d: "M4 2h22l10 10v34a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z", fill: "#FFFFFF", stroke: c, "stroke-width": "2" }, []),
    h("path", { key: "f", d: "M26 2v10h10", fill: "none", stroke: c, "stroke-width": "2" }, []),
    h("rect", { key: "r", x: "2", y: "28", width: "36", height: "13", rx: "2", fill: c }, []),
    h("text", { key: "t", x: "20", y: "37.5", "text-anchor": "middle", "font-size": e.length > 3 ? "7.5" : "9", "font-weight": "700", "font-family": "Arial, sans-serif", fill: "#FFFFFF" }, [e])
  ]);
}

["nxkit__gallery", "gallery"].forEach(CID => {
  skuid.componentType.register(CID, {
    ...styles,
    schema,

    init(c) {
      c._st = { blobs: {}, loading: {}, texts: {}, preview: null, q: "", cat: "", busy: false, msg: null, ok: false, drag: false, confirm: null };
      c._sub = nx.subscribe("models.loaded", () => nx.redraw(c));
    },
    destroy(c) {
      nx.unsubscribe(c._sub);
      const st = c._st;
      if (st.keyFn) document.removeEventListener("keydown", st.keyFn);
      Object.keys(st.blobs).forEach(k => { try { URL.revokeObjectURL(st.blobs[k].url); } catch (e) { } });
    },

    render(c, s, cpi, h) {
      const st = c._st;
      const wrap = kids => h("div", { key: "nx-fg-root", class: "nx-fg" }, kids);
      const f = nx.findModel(s.model);
      const field = P.prop(s, "fileField");
      if (!f || !field) return wrap([h("div", { key: "err", class: "nx-fg-err" }, [P.txt(s, "textNoModel")])]);
      if (!nx.fileApi(f) || !nx.isFileField(f, field)) return wrap([h("div", { key: "err", class: "nx-fg-err" }, [P.txt(s, "textNoFileSupport")])]);
      const m = f.model;
      const rows = nx.rows(f);
      const mode = P.prop(s, "mode") || "record";
      const types = P.prop(s, "fileTypes") || "all";
      const keep = x => types === "all" || (types === "images" ? kindOf(x) === "image" : kindOf(x) !== "image");
      const max = Math.max(0, P.num(s, "maxFiles") || 0);
      const canPreview = P.bool(s, "preview");

      // Read-only?
      const flag = String(P.prop(s, "roParam") || "").replace(/[^A-Za-z0-9_]/g, "");
      let readOnly = !!(flag && new RegExp("[?&]" + flag + "=1(&|$)").test(location.search));
      if (!readOnly) { try { const fd = m.getField(field); if (fd && fd.editable === false) readOnly = true; } catch (e) { } }

      // Fetch a file once; keeps the Blob and an object URL.
      const ensure = (row, x) => {
        if (st.blobs[x.id] || st.loading[x.id]) return;
        st.loading[x.id] = true;
        nx.fileGet(f, row, field, x.id).then(b0 => {
          const b = safeBlob(x, b0);
          st.blobs[x.id] = { blob: b, url: URL.createObjectURL(b) };
          if (kindOf(x) === "text") return b.text().then(t => { st.texts[x.id] = t.slice(0, 200000); });
        }).catch(e => { st.ok = false; st.msg = P.txt(s, "textError", { error: nx.toError(e).message || "error" }); })
          .then(() => { delete st.loading[x.id]; nx.redraw(c); });
      };
      const download = (row, x) => {
        const go = () => { const a = document.createElement("a"); a.href = st.blobs[x.id].url; a.download = x.name || "file"; document.body.appendChild(a); a.click(); a.remove(); };
        if (st.blobs[x.id]) return go();
        nx.fileGet(f, row, field, x.id).then(b0 => { const b = safeBlob(x, b0); st.blobs[x.id] = { blob: b, url: URL.createObjectURL(b) }; go(); }, e => { st.ok = false; st.msg = P.txt(s, "textError", { error: nx.toError(e).message }); nx.redraw(c); });
      };
      const open = (row, files, i) => {
        if (!canPreview) return download(row, files[i]);
        st.preview = { row: row, files: files, i: i };
        if (!st.keyFn) {
          st.keyFn = e => {
            const pv = st.preview; if (!pv) return;
            if (e.key === "Escape") { st.preview = null; nx.redraw(c); }
            else if (e.key === "ArrowRight" && pv.i < pv.files.length - 1) { pv.i++; nx.redraw(c); }
            else if (e.key === "ArrowLeft" && pv.i > 0) { pv.i--; nx.redraw(c); }
          };
          document.addEventListener("keydown", st.keyFn);
        }
        nx.redraw(c);
      };
      const save = (row, info) => {
        if (!P.bool(s, "saveOnChange")) { st.busy = false; st.ok = true; st.msg = (st.msg ? st.msg + " " : "") + P.txt(s, "textUnsaved"); nx.redraw(c); return Promise.resolve(); }
        return Promise.resolve(m.save()).then(r => {
          if (r && r.totalsuccess === false) throw new Error("save failed");
          st.busy = false; st.ok = true; nx.publish("nxkit.gallery.changed", Object.assign({ id: row._id || row.id, field: field }, info)); nx.redraw(c);
        }).catch(e => { st.busy = false; st.ok = false; st.msg = P.txt(s, "textError", { error: nx.toError(e).message }); nx.redraw(c); });
      };

      const kids = [];
      const title = P.prop(s, "title");
      const head = [];
      if (title) head.push(h("p", { key: "t", class: "nx-fg-title" }, [title]));

      // ---------------- Library ----------------
      if (mode === "library") {
        const tF = P.prop(s, "titleField"), dF = P.prop(s, "descriptionField"), cF = P.prop(s, "categoryField"), daF = P.prop(s, "dateField");
        let loading = false;
        let cards = rows.map(r => {
          const all = nx.fileListOrLoad(f, r, field, c);
          if (!all) loading = true;
          const v = k => (k && r[k] != null ? (typeof r[k] === "object" ? (r[k].name || r[k].label || r[k].value || "") : String(r[k])) : "");
          return { row: r, files: (all || []).filter(keep), title: v(tF) || ((all || [])[0] || {}).name || "", desc: v(dF), cat: v(cF), date: v(daF) };
        });
        const cats = [];
        cards.forEach(x => { if (x.cat && cats.indexOf(x.cat) < 0) cats.push(x.cat); });
        cats.sort((a, b) => a.localeCompare(b));
        const q = st.q.trim().toLowerCase();
        if (st.cat) cards = cards.filter(x => x.cat === st.cat);
        if (q) cards = cards.filter(x => [x.title, x.desc, x.cat].concat(x.files.map(y => y.name || "")).join(" ").toLowerCase().indexOf(q) >= 0);
        if (max) cards = cards.slice(0, max);
        head.push(h("span", { key: "n", class: "nx-fg-count" }, [(cards.length === 1 ? P.txt(s, "textCardsOne", {}) : P.txt(s, "textCards", { n: cards.length }))]));
        kids.push(h("div", { key: "head", class: "nx-fg-head" }, head));
        const tools = [];
        if (P.bool(s, "showSearch")) tools.push(h("input", { key: "q", type: "search", class: "nx-fg-search", placeholder: P.txt(s, "textSearch"), value: st.q, oninput: e => { st.q = e.target.value; nx.redraw(c); } }, []));
        if (P.bool(s, "showCategories") && cats.length) {
          tools.push(h("button", { key: "c-all", type: "button", class: "nx-fg-chip" + (st.cat ? "" : " nx-fg-chip-on"), onclick: () => { st.cat = ""; nx.redraw(c); } }, [P.txt(s, "textAll")]));
          cats.forEach(x => tools.push(h("button", { key: "c-" + x, type: "button", class: "nx-fg-chip" + (st.cat === x ? " nx-fg-chip-on" : ""), onclick: () => { st.cat = st.cat === x ? "" : x; nx.redraw(c); } }, [x])));
        }
        if (tools.length) kids.push(h("div", { key: "tools", class: "nx-fg-tools" }, tools));
        if (loading && !cards.length) kids.push(h("div", { key: "ld", class: "nx-fg-note" }, [P.txt(s, "textLoading")]));
        else if (!cards.length) kids.push(h("div", { key: "none", class: "nx-fg-note" }, [rows.length ? P.txt(s, "textNoMatch") : P.txt(s, "textEmpty")]));
        else kids.push(h("div", { key: "cards", class: "nx-fg-cards", styles: { gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))" } }, cards.map((x, ci) => {
          const first = x.files[0];
          const isImg = first && kindOf(first) === "image";
          if (isImg) ensure(x.row, first);
          const thumb = isImg && st.blobs[first.id]
            ? h("img", { key: "thi", src: st.blobs[first.id].url, alt: "", styles: { width: "48px", height: "48px", objectFit: "cover", borderRadius: "6px", flex: "0 0 48px" } }, [])
            : (first ? icon(h, first, 36, "ths") : h("span", { key: "th0" }, []));
          const shown = x.files.slice(0, 4);
          return h("div", { key: "card-" + (x.row._id || x.row.id || ci), class: "nx-fg-card" }, [
            h("div", { key: "top", class: "nx-fg-cardtop" }, [
              thumb,
              h("div", { key: "tx", styles: { display: "flex", flexDirection: "column", gap: "4px", minWidth: 0 } }, [
                h("button", { key: "tt", type: "button", class: "nx-fg-cardtitle", disabled: !first, onclick: () => first && open(x.row, x.files, 0) }, [x.title || "-"]),
                x.cat ? h("span", { key: "cat", class: "nx-fg-cat" }, [x.cat]) : h("span", { key: "cat" }, [])
              ])
            ]),
            x.desc ? h("p", { key: "d", class: "nx-fg-desc" }, [x.desc]) : h("span", { key: "d" }, []),
            x.date ? h("span", { key: "dt", class: "nx-fg-size" }, [x.date]) : h("span", { key: "dt" }, []),
            h("div", { key: "fs", class: "nx-fg-files" }, shown.map((y, i) => h("button", { key: "f-" + y.id, type: "button", class: "nx-fg-filechip", title: y.name || "", onclick: () => open(x.row, x.files, i) }, [icon(h, y, 10, "i"), h("span", { key: "n" }, [y.name || y.id])]))
              .concat(x.files.length > shown.length ? [h("button", { key: "more", type: "button", class: "nx-fg-filechip", onclick: () => open(x.row, x.files, shown.length) }, [P.txt(s, "textMore", { n: x.files.length - shown.length })])] : []))
          ]);
        })));
      }

      // ---------------- Record ----------------
      else {
        const row = rows[0];
        if (!row) return wrap(head.length ? [h("div", { key: "head", class: "nx-fg-head" }, head), h("div", { key: "nr", class: "nx-fg-note" }, [P.txt(s, "textNoRecord")])] : [h("div", { key: "nr", class: "nx-fg-note" }, [P.txt(s, "textNoRecord")])]);
        const all = nx.fileListOrLoad(f, row, field, c);
        let files = (all || []).filter(keep).slice().reverse(); // newest first
        if (max) files = files.slice(0, max);
        head.push(h("span", { key: "n", class: "nx-fg-count" }, [all ? (files.length === 1 ? P.txt(s, "textCountOne", {}) : P.txt(s, "textCount", { n: files.length })) : ""]));
        kids.push(h("div", { key: "head", class: "nx-fg-head" }, head));

        // Add files
        const canAdd = P.bool(s, "allowUpload") && !readOnly;
        const addFiles = async list => {
          const arr = Array.prototype.slice.call(list || []); if (!arr.length || st.busy) return;
          st.busy = true; st.ok = true; st.msg = null; let n = 0;
          for (const file of arr) {
            st.msg = P.txt(s, "textUploading", { name: file.name }); nx.redraw(c);
            try { await nx.fileAdd(f, row, field, file); n++; }
            catch (e) { st.ok = false; st.msg = P.txt(s, "textError", { error: nx.toError(e).message }); break; }
          }
          if (n) { if (st.ok) st.msg = n === 1 ? P.txt(s, "textAddedOne", {}) : P.txt(s, "textAdded", { n: n }); await save(row, { added: n }); }
          else { st.busy = false; nx.redraw(c); }
        };
        if (canAdd) kids.push(h("div", {
          key: "drop", class: "nx-fg-drop" + (st.drag ? " nx-fg-drop-on" : ""),
          ondragover: e => { e.preventDefault(); if (!st.drag) { st.drag = true; nx.redraw(c); } },
          ondragleave: () => { st.drag = false; nx.redraw(c); },
          ondrop: e => { e.preventDefault(); st.drag = false; addFiles(e.dataTransfer && e.dataTransfer.files); }
        }, [
          h("span", { key: "t" }, [P.txt(s, "textAdd")]),
          h("label", { key: "pick", class: "nx-fg-pick" }, [
            h("span", { key: "t" }, [P.txt(s, "textChoose")]),
            h("input", { key: "f", type: "file", multiple: true, class: "nx-fg-file", disabled: st.busy, onchange: e => { const fl = e.target.files; addFiles(fl); e.target.value = ""; } }, [])
          ])
        ]));

        // Remove (confirm first)
        const canRemove = P.bool(s, "allowRemove") && !readOnly;
        if (st.confirm) kids.push(h("div", { key: "confirm", class: "nx-fg-confirm" }, [
          h("span", { key: "t", styles: { flex: "1 1 auto" } }, [P.txt(s, "textConfirmRemove", { name: st.confirm.name || "" })]),
          h("button", { key: "y", type: "button", class: "nx-fg-btn nx-fg-danger", disabled: st.busy, onclick: () => {
            const x = st.confirm; st.confirm = null; st.busy = true;
            const list = nx.fileList(f, row, field).filter(y => y.id !== x.id);
            const upd = {}; upd[field] = list.map(y => y.id).join(";"); upd[field + "__rel"] = list.filter(y => y.contentType);
            try { m.updateRow(row, upd); } catch (e) { st.busy = false; st.ok = false; st.msg = P.txt(s, "textError", { error: nx.toError(e).message }); nx.redraw(c); return; }
            st.ok = true; st.msg = P.txt(s, "textRemoved", { name: x.name || "" });
            save(row, { removed: 1 });
          } }, [P.txt(s, "textYes")]),
          h("button", { key: "n", type: "button", class: "nx-fg-btn", onclick: () => { st.confirm = null; nx.redraw(c); } }, [P.txt(s, "textNo")])
        ]));

        if (!all) kids.push(h("div", { key: "ld", class: "nx-fg-note" }, [P.txt(s, "textLoading")]));
        else if (!files.length) kids.push(h("div", { key: "none", class: "nx-fg-note" }, [P.txt(s, "textEmpty")]));
        else if ((P.prop(s, "layout") || "tiles") === "list") {
          kids.push(h("div", { key: "list", class: "nx-fg-list" }, files.map((x, i) => h("div", { key: "r-" + x.id, class: "nx-fg-row" }, [
            icon(h, x, 20, "i"),
            h("button", { key: "n", type: "button", class: "nx-fg-rowname", title: x.name || "", onclick: () => open(row, files, i) }, [x.name || x.id]),
            P.bool(s, "showSizes") ? h("span", { key: "z", class: "nx-fg-size" }, [size(x.size)]) : h("span", { key: "z" }, []),
            h("button", { key: "d", type: "button", class: "nx-fg-rowbtn", onclick: () => download(row, x) }, [P.txt(s, "textDownload")]),
            canRemove ? h("button", { key: "x", type: "button", class: "nx-fg-rowbtn", disabled: st.busy, onclick: () => { st.confirm = x; nx.redraw(c); } }, [P.txt(s, "textRemove")]) : h("span", { key: "x" }, [])
          ]))));
        } else {
          const w = Math.max(90, P.num(s, "tileSize") || 160);
          kids.push(h("div", { key: "tiles", class: "nx-fg-tiles", styles: { gridTemplateColumns: "repeat(auto-fill, minmax(" + w + "px, 1fr))" } }, files.map((x, i) => {
            const img = kindOf(x) === "image";
            if (img) ensure(row, x);
            const b = st.blobs[x.id];
            return h("div", { key: "t-" + x.id, class: "nx-fg-tile" }, [
              h("button", { key: "th", type: "button", class: "nx-fg-thumb", title: x.name || "", "aria-label": x.name || "", onclick: () => open(row, files, i) }, [
                img && b ? h("img", { key: "img", class: "nx-fg-img", src: b.url, alt: "" }, []) : icon(h, x, 44, "ic")
              ]),
              h("div", { key: "m", class: "nx-fg-meta" }, [
                h("button", { key: "n", type: "button", class: "nx-fg-name", title: x.name || "", onclick: () => open(row, files, i) }, [x.name || x.id]),
                P.bool(s, "showSizes") ? h("span", { key: "z", class: "nx-fg-size" }, [size(x.size)]) : h("span", { key: "z" }, [])
              ]),
              canRemove ? h("button", { key: "x", type: "button", class: "nx-fg-x", disabled: st.busy, onclick: () => { st.confirm = x; nx.redraw(c); } }, [P.txt(s, "textRemove")]) : h("span", { key: "x" }, [])
            ]);
          })));
        }
      }

      if (st.msg) kids.push(h("div", { key: "msg", class: st.ok ? "nx-fg-ok" : "nx-fg-err" }, [st.msg]));

      // ---------------- Preview ----------------
      const pv = st.preview;
      if (pv && pv.files[pv.i]) {
        const x = pv.files[pv.i], k = kindOf(x);
        ensure(pv.row, x);
        const b = st.blobs[x.id];
        let body;
        if (!b) body = h("div", { key: "ld", class: "nx-fg-mnote" }, [P.txt(s, "textLoading")]);
        else if (k === "image") body = h("img", { key: "img-" + x.id, class: "nx-fg-mimg", src: b.url, alt: x.name || "" }, []);
        else if (k === "pdf") body = h("iframe", { key: "pdf-" + x.id, class: "nx-fg-mframe", src: b.url, title: x.name || "" }, []);
        else if (k === "text") body = h("pre", { key: "txt-" + x.id, class: "nx-fg-mtext" }, [st.texts[x.id] == null ? P.txt(s, "textLoading") : st.texts[x.id]]);
        else body = h("div", { key: "np", class: "nx-fg-mnote" }, [P.txt(s, "textNoPreview")]);
        const close = () => { st.preview = null; nx.redraw(c); };
        kids.push(h("div", {
          key: "overlay", class: "nx-fg-overlay", role: "dialog", "aria-modal": "true", "aria-label": x.name || "",
          onclick: e => { if (e.target === e.currentTarget) close(); }
        }, [
          h("div", { key: "modal", class: "nx-fg-modal" }, [
            h("div", { key: "mh", class: "nx-fg-mhead" }, [
              icon(h, x, 16, "i"),
              h("span", { key: "t", class: "nx-fg-mtitle", title: x.name || "" }, [(x.name || x.id) + (pv.files.length > 1 ? "  (" + (pv.i + 1) + "/" + pv.files.length + ")" : "")]),
              pv.files.length > 1 ? h("button", { key: "pr", type: "button", class: "nx-fg-btn", disabled: pv.i === 0, onclick: () => { pv.i--; nx.redraw(c); } }, [P.txt(s, "textPrev")]) : h("span", { key: "pr0" }, []),
              pv.files.length > 1 ? h("button", { key: "nx", type: "button", class: "nx-fg-btn", disabled: pv.i >= pv.files.length - 1, onclick: () => { pv.i++; nx.redraw(c); } }, [P.txt(s, "textNext")]) : h("span", { key: "nx0" }, []),
              h("button", { key: "dl", type: "button", class: "nx-fg-btn", onclick: () => download(pv.row, x) }, [P.txt(s, "textDownload")]),
              b && (k === "pdf" || k === "image" || k === "text") ? h("button", { key: "nt", type: "button", class: "nx-fg-btn", onclick: () => { try { window.open(b.url, "_blank", "noopener"); } catch (e) { } } }, [P.txt(s, "textNewTab")]) : h("span", { key: "nt0" }, []),
              h("button", { key: "cl", type: "button", class: "nx-fg-btn", afterCreate: el => { try { el.focus(); } catch (e) { } }, onclick: close }, [P.txt(s, "textClose")])
            ]),
            h("div", { key: "mb", class: "nx-fg-mbody" }, [body])
          ])
        ]));
      }

      return wrap(kids);
    }
  });
});
