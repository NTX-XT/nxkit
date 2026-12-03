// NX Kit: fill from a document (nxkit__docfill)
//
// Read a document and offer to fill the record's fields from it, the way an
// AI form-filler does, with a person deciding what goes in:
//   1. The user picks a PDF, an image or a text file, or pastes text. The text
//      is read in the browser (PDF text with pdf.js; images with Tesseract OCR,
//      if turned on). Nothing is uploaded by the component itself.
//   2. The text goes to an extraction step the builder supplies: a component
//      workflow (start variables for the text and the record key) or a page
//      action sequence (inputs text and key). That step, e.g. a workflow calling
//      an agentflow, writes a JSON object to the result field on the record.
//   3. The component re-reads the record until the result arrives, then shows
//      each proposed value beside the current one, with "Use" per field and
//      "Use all". Nothing changes until someone clicks; using saves the record.
//
// With a file field set, the documents already on the record (Tables file
// column, Apps 17.14.2+) are listed with a Read button; the file is fetched
// through the data source and read the same way. A document chosen from the
// device can be attached to that field when its values are used.
//
// Field map: "jsonKey=field|Label, ..." (Label optional).
// Publishes nxkit.docfill.applied { id, fields }.
// Every element carries a key (see nxcommon redraw note).

const styles = skuidRequire("docfill.styles.js");
const schema = skuidRequire("docfill.schema.js");
const nx = skuidRequire("nxcommon.js");
const P = nx.forSchema(schema);
// Numbered slot properties and the text property each one fills (see nxcommon withSlots).
const SLOT_RULES = [{"p":"detail","m":10,"k":["Key","Field","Label"],"o":[["fieldMap","fieldmap:Field,Label"]]}];

const loads = {};
function loadScript(url, globalName) {
  if (window[globalName]) return Promise.resolve(window[globalName]);
  if (loads[url]) return loads[url];
  loads[url] = new Promise((res, rej) => {
    const el = nx.withSri(document.createElement("script"), url); el.src = url; el.async = true;
    el.onload = () => window[globalName] ? res(window[globalName]) : rej(new Error(globalName + " did not load"));
    el.onerror = () => { delete loads[url]; rej(new Error("Couldn't load " + url)); };
    document.head.appendChild(el);
  });
  return loads[url];
}
function fieldMap(text) {
  return String(text || "").split(",").map(p => p.trim()).filter(Boolean).map(p => {
    const i = p.indexOf("="); if (i < 1) return null;
    const rest = p.slice(i + 1).split("|").map(x => x.trim());
    return { key: p.slice(0, i).trim(), field: rest[0], label: rest[1] || p.slice(0, i).trim() };
  }).filter(Boolean);
}
// Find a value in the result by key, case-insensitively, also one level down (e.g. { fields: {...} }).
function pick(obj, key) {
  if (!obj || typeof obj !== "object") return undefined;
  const k = Object.keys(obj).find(x => x.toLowerCase() === key.toLowerCase());
  if (k !== undefined) return obj[k];
  for (const x of Object.keys(obj)) if (obj[x] && typeof obj[x] === "object" && !Array.isArray(obj[x])) { const v = pick(obj[x], key); if (v !== undefined) return v; }
  return undefined;
}
function parseResult(v) {
  if (v == null || v === "") return null;
  if (typeof v === "object") return v;
  let t = String(v).trim();
  const m = /```(?:json)?\s*([\s\S]*?)```/.exec(t); if (m) t = m[1];
  const a = t.indexOf("{"), b = t.lastIndexOf("}");
  if (a < 0 || b <= a) return null;
  try { return JSON.parse(t.slice(a, b + 1)); } catch (e) { return null; }
}

["nxkit__docfill", "docfill"].forEach(CID => {
  skuid.componentType.register(CID, {
    ...styles,
    schema,

    init(c) {
      c._st = { phase: "idle", text: "", paste: false, fileName: "", msg: null, ok: false, result: null, used: {}, poll: null, started: 0, prev: null, pending: null, opening: "" };
      c._sub = nx.subscribe("models.loaded", () => nx.redraw(c));
    },
    destroy(c) { nx.unsubscribe(c._sub); if (c._st.poll) clearTimeout(c._st.poll); },

    render(c, s, cpi, h) {

      s = nx.withSlots(s, SLOT_RULES);
      const st = c._st;
      const wrap = kids => h("div", { key: "nx-df-root", class: "nx-df" }, kids);
      const f = nx.findModel(s.model);
      const rf = P.prop(s, "resultField");
      const map = fieldMap(P.prop(s, "fieldMap"));
      const how = P.prop(s, "runWith") || "workflow";
      const target = how === "workflow" ? P.prop(s, "workflowId") : P.prop(s, "sequenceName");
      if (!f || !rf || !map.length || !target) return wrap([h("div", { key: "err", class: "nx-df-err" }, [P.txt(s, "textNoModel")])]);
      const m = f.model, row = nx.rows(f)[0];
      if (!row) return wrap([h("div", { key: "none", class: "nx-df-note" }, [P.txt(s, "textNoRecord")])]);
      const keyF = P.prop(s, "keyField");
      const recKey = keyF ? row[keyF] : (row._id || row.Id || row.id);
      const fail = e => { if (st.poll) clearTimeout(st.poll); st.phase = "idle"; st.ok = false; st.msg = P.txt(s, "textError", { error: nx.toError(e).message || "error" }); nx.redraw(c); };

      const fileF = P.prop(s, "fileField");
      const filesOk = !!fileF && !!nx.fileApi(f) && nx.isFileField(f, fileF);

      // ---- 1. Read the document ----
      const readFile = async (file, fromRecord) => {
        if (!file) return;
        st.pending = !fromRecord && filesOk && P.bool(s, "attachUpload") ? file : null;
        st.fileName = file.name; st.phase = "reading"; st.msg = null; st.result = null; nx.redraw(c);
        try {
          let text = "";
          const type = (file.type || "").toLowerCase(), name = file.name.toLowerCase();
          if (type === "application/pdf" || /\.pdf$/.test(name)) {
            const lib = await loadScript(P.prop(s, "pdfUrl"), "pdfjsLib");
            try { lib.GlobalWorkerOptions.workerSrc = P.prop(s, "pdfWorkerUrl"); } catch (e) { }
            // isEvalSupported: false closes the font path behind CVE-2024-4367 in pdf.js 3.x.
            const doc = await lib.getDocument({ data: await file.arrayBuffer(), isEvalSupported: false }).promise;
            const pages = Math.min(doc.numPages, Math.max(1, P.num(s, "maxPages") || 10));
            for (let i = 1; i <= pages; i++) { const pg = await doc.getPage(i); const tc = await pg.getTextContent(); text += tc.items.map(x => x.str + (x.hasEOL ? "\n" : " ")).join("") + "\n\n"; }
            if (!text.trim()) throw new Error(P.txt(s, "textScanned"));
          } else if (/^image\//.test(type)) {
            if (!P.bool(s, "allowOcr")) throw new Error(P.txt(s, "textNoOcr"));
            const T = await loadScript(P.prop(s, "ocrUrl"), "Tesseract");
            st.phase = "ocr"; nx.redraw(c);
            // Name every host Tesseract uses: by default it would fetch its worker and engine from jsDelivr.
            const ocrOpts = {};
            if (P.prop(s, "ocrWorkerUrl")) ocrOpts.workerPath = P.prop(s, "ocrWorkerUrl");
            if (P.prop(s, "ocrCoreUrl")) ocrOpts.corePath = P.prop(s, "ocrCoreUrl");
            if (P.prop(s, "ocrLangUrl")) ocrOpts.langPath = P.prop(s, "ocrLangUrl");
            const r = await T.recognize(file, P.prop(s, "ocrLang") || "eng", ocrOpts);
            text = (r && r.data && r.data.text) || "";
          } else {
            text = await file.text();
          }
          st.text = text.replace(/[ \t]+\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
          st.phase = "ready"; nx.redraw(c);
        } catch (e) { fail(e); }
      };

      const readable = x => {
        const t = String(x.contentType || "").toLowerCase(), n = String(x.name || "").toLowerCase();
        return t === "application/pdf" || /^text\//.test(t) || /\.(pdf|txt|csv|md)$/.test(n) || (P.bool(s, "allowOcr") && (/^image\//.test(t) || /\.(png|jpe?g|gif|webp|bmp|tiff?)$/.test(n)));
      };
      const readFromRecord = x => {
        st.opening = x.name || ""; st.phase = "opening"; st.msg = null; st.result = null; nx.redraw(c);
        nx.fileGet(f, row, fileF, x.id).then(b => readFile(new File([b], x.name || "document", { type: x.contentType || b.type || "" }), true), fail);
      };

      // ---- 2. Send for extraction, then wait ----
      const run = () => {
        const max = Math.max(500, P.num(s, "maxChars") || 20000);
        const text = st.text.length > max ? st.text.slice(0, max) : st.text;
        if (!text.trim()) return;
        // Only from the ready state: a double click would send the text for extraction twice.
        if (st.phase !== "ready") return;
        st.phase = "sending"; st.msg = null; st.used = {}; st.result = null; nx.redraw(c);
        // Clear the old result first so we can tell the new one arrived.
        st.prev = row[rf] == null ? "" : String(row[rf]);
        const clear = {}; clear[rf] = "";
        let p;
        try { m.updateRow(row, clear); p = Promise.resolve(m.save()); } catch (e) { p = Promise.reject(e); }
        p.then(() => {
          if (how === "workflow") {
            const vars = '<body name="se_' + nx.xesc(P.prop(s, "textVar") || "text") + '" value="{{$Input.text}}"/>' + (P.prop(s, "keyVar") ? '<body name="se_' + nx.xesc(P.prop(s, "keyVar")) + '" value="{{$Input.key}}"/>' : "");
            const xml = '<action type="datasource-action" actionname="start_a_specific_component_workflow" datasource="' + nx.xesc(P.prop(s, "dataSource") || "ntx__Automation") + '"><path name="workflow_id" value="' + nx.xesc(P.prop(s, "workflowId")) + '"/>' + vars + "</action>";
            const id = "nxkit-df-" + Date.now();
            const AS = (f.page || nx.anyPage()).actionSequences;
            AS.createReusableFromXml('<actionsequence id="' + id + '" label="' + id + '" type="reusable"><actions>' + xml + '</actions><inputs><input name="text" type="text"/><input name="key" type="text"/></inputs></actionsequence>');
            return Promise.resolve(AS.getById(id).run({ text, key: String(recKey == null ? "" : recKey) })).then(r => { if (r && r.status === "error") throw nx.toError(r); });
          }
          return nx.runNamedSeq(P.prop(s, "sequenceName"), { text, key: String(recKey == null ? "" : recKey) });
        }).then(() => {
          st.phase = "waiting"; st.started = Date.now(); nx.redraw(c);
          const limit = Math.max(10, P.num(s, "waitSeconds") || 120) * 1000;
          const tick = () => {
            Promise.resolve(m.updateData()).then(() => {
              const r2 = nx.rows(f)[0];
              const res = r2 ? parseResult(r2[rf]) : null;
              if (res) { st.result = res; st.phase = "review"; nx.redraw(c); return; }
              if (Date.now() - st.started > limit) { fail(new Error(P.txt(s, "textTimeout"))); return; }
              st.poll = setTimeout(tick, Math.max(2, P.num(s, "pollSeconds") || 4) * 1000);
              nx.redraw(c);
            }).catch(fail);
          };
          st.poll = setTimeout(tick, 1500);
        }).catch(fail);
      };

      // ---- 3. Review and apply ----
      const apply = async keys => {
        const r2 = nx.rows(f)[0]; if (!r2) return;
        const upd = {};
        keys.forEach(k => { const mm = map.find(x => x.key === k); const v = pick(st.result, k); if (mm && v !== undefined && v !== null) upd[mm.field] = typeof v === "object" ? JSON.stringify(v) : v; });
        if (!Object.keys(upd).length) return;
        let attached = "";
        if (st.pending && filesOk) {
          const pf = st.pending;
          try { await nx.fileAdd(f, r2, fileF, pf); attached = pf.name; st.pending = null; }
          catch (e) { st.ok = false; st.msg = P.txt(s, "textError", { error: nx.toError(e).message }); nx.redraw(c); return; }
        }
        try { m.updateRow(r2, upd); } catch (e) { fail(e); return; }
        keys.forEach(k => { st.used[k] = true; });
        st.msg = null; nx.redraw(c);
        if (!P.bool(s, "saveOnUse")) { st.ok = true; st.msg = P.txt(s, "textUnsaved"); nx.redraw(c); return; }
        Promise.resolve(m.save()).then(r => { if (r && r.totalsuccess === false) throw new Error("save failed"); st.ok = true; st.msg = P.txt(s, "textSaved", { n: Object.keys(upd).length }) + (attached ? " " + P.txt(s, "textAttached", { name: attached }) : ""); nx.publish("nxkit.docfill.applied", { id: recKey, fields: Object.keys(upd) }); nx.redraw(c); })
          .catch(e => { st.ok = false; st.msg = P.txt(s, "textError", { error: nx.toError(e).message }); nx.redraw(c); });
      };

      const kids = [];
      const title = P.prop(s, "title");
      if (title) kids.push(h("p", { key: "t", class: "nx-df-title" }, [title]));
      const intro = P.prop(s, "intro");
      if (intro && (st.phase === "idle" || st.phase === "ready")) kids.push(h("p", { key: "in", class: "nx-df-intro" }, [intro]));

      const busy = ["opening", "reading", "ocr", "sending", "waiting"].indexOf(st.phase) >= 0;
      if (fileF && !filesOk) kids.push(h("div", { key: "nofs", class: "nx-df-err" }, [P.txt(s, "textNoFileSupport")]));
      if (filesOk && (st.phase === "idle" || st.phase === "ready")) {
        const all = nx.fileListOrLoad(f, row, fileF, c);
        const docs = (all || []).filter(readable);
        kids.push(h("div", { key: "recdocs", class: "nx-df-recdocs" }, [
          h("div", { key: "h", class: "nx-df-rechead" }, [P.txt(s, "textOnRecord")]),
          !all ? h("div", { key: "lw", class: "nx-df-note" }, [P.txt(s, "textReading")]) : docs.length ? h("ul", { key: "l", class: "nx-df-reclist" }, docs.slice().reverse().map(x => h("li", { key: "d" + x.id, class: "nx-df-recitem" }, [
            h("span", { key: "n", class: "nx-df-recname" }, [x.name || x.id]),
            x.size ? h("span", { key: "z", class: "nx-df-recsize" }, [x.size >= 1048576 ? (x.size / 1048576).toFixed(1) + " MB" : Math.max(1, Math.round(x.size / 1024)) + " KB"]) : h("span", { key: "z" }, []),
            h("button", { key: "b", type: "button", class: "nx-df-btn nx-df-small", disabled: busy, onclick: () => readFromRecord(x) }, [P.txt(s, "textRead")])
          ]))) : h("div", { key: "l0", class: "nx-df-note" }, [P.txt(s, "textNoFiles")])
        ]));
      }
      kids.push(h("div", { key: "bar", class: "nx-df-bar" }, [
        P.bool(s, "allowUpload") ? h("label", { key: "file", class: "nx-df-btn" + (filesOk ? "" : " nx-df-primary") + (busy ? " nx-df-disabled" : "") }, [
          h("span", { key: "t" }, [P.txt(s, "textChoose")]),
          h("input", { key: "f", type: "file", class: "nx-df-file", disabled: busy, accept: ".pdf,.txt,.csv,.md" + (P.bool(s, "allowOcr") ? ",image/*" : ""), onchange: e => { const fl = e.target.files && e.target.files[0]; e.target.value = ""; readFile(fl); } }, [])
        ]) : h("span", { key: "file" }, []),
        P.bool(s, "allowPaste") ? h("button", { key: "paste", type: "button", class: "nx-df-btn", disabled: busy, onclick: () => { st.paste = !st.paste; nx.redraw(c); } }, [P.txt(s, "textPaste")]) : h("span", { key: "paste" }, [])
      ]));
      if (st.paste) kids.push(h("textarea", { key: "pastebox", class: "nx-df-text", rows: "6", placeholder: P.txt(s, "textPastePlaceholder"), value: st.text, oninput: e => { st.text = e.target.value; st.fileName = ""; if (st.phase === "idle" && st.text.trim()) { st.phase = "ready"; nx.redraw(c); } } }, []));

      const phaseMsg = { opening: "textOpening", reading: "textReading", ocr: "textOcr", sending: "textSending", waiting: "textWaiting" }[st.phase];
      if (phaseMsg) kids.push(h("div", { key: "ph", class: "nx-df-progress" }, [h("svg", { key: "sp", class: "nx-df-spin", width: "16", height: "16", viewBox: "0 0 16 16", "aria-hidden": "true" }, [h("circle", { key: "c", cx: "8", cy: "8", r: "6", fill: "none", "stroke-width": "2", class: "nx-df-spintrack" }, []), h("path", { key: "a", d: "M8 2a6 6 0 0 1 6 6", fill: "none", "stroke-width": "2", "stroke-linecap": "round", class: "nx-df-spinarc" }, [h("animateTransform", { key: "t", attributeName: "transform", type: "rotate", from: "0 8 8", to: "360 8 8", dur: "0.9s", repeatCount: "indefinite" }, [])])]), h("span", { key: "t" }, [P.txt(s, phaseMsg, { seconds: Math.round((Date.now() - (st.started || Date.now())) / 1000), name: st.opening })])]));

      if (st.phase === "ready" && st.text.trim()) {
        kids.push(h("div", { key: "rdy", class: "nx-df-ready" }, [
          h("span", { key: "t" }, [P.txt(s, "textReady", { name: st.fileName || P.txt(s, "textPasted"), chars: st.text.length.toLocaleString() })]),
          h("button", { key: "go", type: "button", class: "nx-df-btn nx-df-primary", onclick: run }, [P.txt(s, "textExtract")])
        ]));
        if (P.bool(s, "showText")) kids.push(h("details", { key: "txt", class: "nx-df-details" }, [h("summary", { key: "s" }, [P.txt(s, "textShowText")]), h("pre", { key: "p", class: "nx-df-pre" }, [st.text.slice(0, 4000)])]));
      }

      if (st.phase === "review" && st.result) {
        const r2 = nx.rows(f)[0] || {};
        const items = map.map(mm => ({ mm, v: pick(st.result, mm.key) })).filter(x => x.v !== undefined && x.v !== null && x.v !== "");
        const conf = pick(st.result, P.prop(s, "confidenceKey") || "confidence");
        kids.push(h("div", { key: "rev", class: "nx-df-review" }, [
          h("div", { key: "head", class: "nx-df-revhead" }, [
            h("span", { key: "t", class: "nx-df-revtitle" }, [P.txt(s, "textFound", { n: items.length })]),
            conf != null && isFinite(Number(conf)) ? h("span", { key: "c", class: "nx-df-conf" }, [P.txt(s, "textConfidence", { pct: Math.round(Number(conf) <= 1 ? Number(conf) * 100 : Number(conf)) })]) : h("span", { key: "c" }, [])
          ]),
          items.length ? h("div", { key: "rows", class: "nx-df-rows" }, items.map(x => {
            const cur = r2[x.mm.field];
            const same = String(cur == null ? "" : cur) === String(typeof x.v === "object" ? JSON.stringify(x.v) : x.v);
            return h("div", { key: "r" + x.mm.key, class: "nx-df-row" }, [
              h("span", { key: "l", class: "nx-df-lbl" }, [x.mm.label]),
              h("span", { key: "v", class: "nx-df-val" }, [typeof x.v === "object" ? JSON.stringify(x.v) : String(x.v)]),
              h("span", { key: "c", class: "nx-df-cur" }, [cur == null || cur === "" ? P.txt(s, "textEmptyNow") : P.txt(s, "textNow", { value: String(cur) })]),
              st.used[x.mm.key] || same ? h("span", { key: "b", class: "nx-df-used" }, [P.txt(s, "textInUse")]) : h("button", { key: "b", type: "button", class: "nx-df-btn nx-df-small", onclick: () => apply([x.mm.key]) }, [P.txt(s, "textUse")])
            ]);
          })) : h("div", { key: "rows", class: "nx-df-note" }, [P.txt(s, "textNothing")]),
          h("div", { key: "acts", class: "nx-df-bar" }, [
            items.some(x => !st.used[x.mm.key]) ? h("button", { key: "all", type: "button", class: "nx-df-btn nx-df-primary", onclick: () => apply(items.filter(x => !st.used[x.mm.key]).map(x => x.mm.key)) }, [P.txt(s, "textUseAll")]) : h("span", { key: "all" }, []),
            h("button", { key: "again", type: "button", class: "nx-df-btn", onclick: () => { st.phase = "idle"; st.result = null; st.text = ""; st.fileName = ""; st.msg = null; st.pending = null; nx.redraw(c); } }, [P.txt(s, "textAnother")])
          ])
        ]));
      }
      if (st.msg) kids.push(h("div", { key: "msg", class: st.ok ? "nx-df-ok" : "nx-df-err" }, [st.msg]));
      return wrap(kids);
    }
  });
});
