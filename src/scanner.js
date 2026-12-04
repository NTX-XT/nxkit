// NX Kit: barcode and QR scanner (nxkit__scanner)
//
// Scan with the device camera, from a photo, or type the code. What happens
// with the value is a property:
//   filter   - set a condition on the model (field = value) and re-query, then
//              say how many records matched (and the first one's title);
//   set      - write the value to a field on the model's first row;
//   sequence - run a page action sequence by name, with input "value";
//   link     - open a URL with {value} filled in.
// The camera uses the browser's built-in BarcodeDetector where there is one,
// else the ZXing library loaded from the URL in the properties (self-host it
// if the page can't reach unpkg). Cameras need HTTPS and the user's permission.
//
// Publishes nxkit.scanner.scanned { value, format }.
// Every element carries a key (see nxcommon redraw note).

const styles = skuidRequire("scanner.styles.js");
const schema = skuidRequire("scanner.schema.js");
const nx = skuidRequire("nxcommon.js");
const P = nx.forSchema(schema);

let zxingLoad = null;
function loadZxing(url) {
  if (window.ZXing) return Promise.resolve(window.ZXing);
  if (zxingLoad) return zxingLoad;
  zxingLoad = new Promise((res, rej) => {
    const sc = document.createElement("script");
    nx.withSri(sc, url); sc.src = url; sc.async = true;
    sc.onload = () => window.ZXing ? res(window.ZXing) : rej(new Error("ZXing did not load"));
    sc.onerror = () => { zxingLoad = null; rej(new Error("Couldn't load the scanning library")); };
    document.head.appendChild(sc);
  });
  return zxingLoad;
}
const NATIVE_FORMATS = ["qr_code", "code_128", "code_39", "code_93", "ean_13", "ean_8", "upc_a", "upc_e", "itf", "data_matrix", "pdf417", "codabar", "aztec"];
async function nativeDetector() {
  if (!("BarcodeDetector" in window)) return null;
  try {
    const supported = await window.BarcodeDetector.getSupportedFormats();
    const formats = NATIVE_FORMATS.filter(f => supported.indexOf(f) >= 0);
    return formats.length ? new window.BarcodeDetector({ formats }) : null;
  } catch (e) { return null; }
}
function beep() {
  try {
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
    const a = new A(), o = a.createOscillator(), g = a.createGain();
    o.frequency.value = 1200; g.gain.value = 0.08; o.connect(g); g.connect(a.destination);
    o.start(); o.stop(a.currentTime + 0.09); setTimeout(() => a.close(), 300);
  } catch (e) { }
  try { navigator.vibrate && navigator.vibrate(60); } catch (e) { }
}
function conditionFor(model, field, name) {
  let cond = null;
  try { cond = model.getConditionByName(name); } catch (e) { }
  if (!cond) {
    model.addCondition({ type: "fieldvalue", field, operator: "=", value: "", name, encloseValueInQuotes: true, inactive: true });
    try { cond = model.getConditionByName(name); } catch (e) { }
  }
  return cond;
}

["nxkit__scanner", "scanner"].forEach(CID => {
  skuid.componentType.register(CID, {
    ...styles,
    schema,

    init(c) {
      c._st = { on: false, busy: false, msg: null, ok: false, last: null, manual: "", video: null, stream: null, timer: null, reader: null, recent: {} };
      c._sub = nx.subscribe("models.loaded", () => nx.redraw(c));
    },
    destroy(c) { nx.unsubscribe(c._sub); stop(c); },

    render(c, s, cpi, h) {
      const st = c._st;
      const wrap = kids => h("div", { key: "nx-sc-root", class: "nx-sc" }, kids);
      const mode = P.prop(s, "mode") || "filter";
      const f = nx.findModel(s.model);
      const field = P.prop(s, "field");
      const needsModel = mode === "filter" || mode === "set";
      if ((needsModel && (!f || !field)) || (mode === "sequence" && !P.prop(s, "sequenceName")) || (mode === "link" && !P.prop(s, "linkUrl")))
        return wrap([h("div", { key: "err", class: "nx-sc-err" }, [P.txt(s, "textNoModel")])]);

      const handle = (value, format) => {
        value = String(value || "").trim();
        if (!value) return;
        const pre = P.prop(s, "stripPrefix");
        if (pre && value.indexOf(pre) === 0) value = value.slice(pre.length);
        st.last = { value, format: format || "" };
        nx.publish("nxkit.scanner.scanned", st.last);
        if (P.bool(s, "beep")) beep();
        if (!P.bool(s, "continuous")) stop(c);
        st.busy = true; st.msg = null; nx.redraw(c);
        let work;
        if (mode === "filter") {
          const cond = conditionFor(f.model, field, P.prop(s, "conditionName") || ("nxkit_scanner_" + field));
          f.model.setCondition(cond, value); f.model.activateCondition(cond);
          work = Promise.resolve(f.model.updateData()).then(() => {
            const rows = nx.rows(f), tf = P.prop(s, "titleField");
            if (!rows.length) return { ok: false, msg: P.txt(s, "textNoMatch", { value }) };
            return { ok: true, msg: P.txt(s, rows.length === 1 ? "textFoundOne" : "textFoundMany", { value, n: rows.length, title: tf ? String(rows[0][tf] == null ? "" : rows[0][tf]) : value }) };
          });
        } else if (mode === "set") {
          const row = nx.rows(f)[0];
          if (!row) work = Promise.resolve({ ok: false, msg: P.txt(s, "textNoRecord") });
          else {
            const upd = {}; upd[field] = value; f.model.updateRow(row, upd);
            work = (P.bool(s, "saveOnScan") ? Promise.resolve(f.model.save()).then(r => { if (r && r.totalsuccess === false) throw new Error("save failed"); }) : Promise.resolve())
              .then(() => ({ ok: true, msg: P.txt(s, "textSet", { value }) }));
          }
        } else if (mode === "sequence") {
          work = nx.runNamedSeq(P.prop(s, "sequenceName"), { value }).then(() => ({ ok: true, msg: P.txt(s, "textDone", { value }) }));
        } else {
          const url = String(P.prop(s, "linkUrl")).split("{value}").join(encodeURIComponent(value));
          work = Promise.resolve({ ok: true, msg: P.txt(s, "textOpening", { value }) }).then(r => { setTimeout(() => { location.href = url; }, 50); return r; });
        }
        work.then(r => { st.busy = false; st.ok = r.ok; st.msg = r.msg; nx.redraw(c); })
          .catch(e => { st.busy = false; st.ok = false; st.msg = P.txt(s, "textError", { error: nx.toError(e).message || "error" }); nx.redraw(c); });
      };
      c._handle = handle;

      const start = async () => {
        if (st.on) return;
        st.msg = null; st.on = true; nx.redraw(c);
        try {
          if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw new Error(P.txt(s, "textNoCamera"));
          // The <video> is created by the render below; wait for it.
          for (let i = 0; i < 40 && !st.video; i++) await new Promise(r => setTimeout(r, 25));
          const video = st.video; if (!video) throw new Error("video");
          const det = P.bool(s, "preferNative") ? await nativeDetector() : null;
          if (det) {
            st.stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: "environment" } }, audio: false });
            video.srcObject = st.stream; await video.play();
            const tick = async () => {
              if (!st.on) return;
              try {
                const found = await det.detect(video);
                if (found && found.length) {
                  const v = found[0].rawValue, now = Date.now();
                  if (!st.recent[v] || now - st.recent[v] > 2500) { st.recent[v] = now; handle(v, found[0].format); }
                }
              } catch (e) { }
              if (st.on) st.timer = setTimeout(tick, 200);
            };
            tick();
          } else {
            const Z = await loadZxing(P.prop(s, "libraryUrl"));
            st.reader = new Z.BrowserMultiFormatReader();
            await st.reader.decodeFromConstraints({ video: { facingMode: { ideal: "environment" } }, audio: false }, video, (res) => {
              if (!res || !st.on) return;
              const v = res.getText(), now = Date.now();
              if (!st.recent[v] || now - st.recent[v] > 2500) { st.recent[v] = now; handle(v, String(res.getBarcodeFormat())); }
            });
          }
        } catch (e) {
          stop(c);
          st.ok = false;
          const msg = e && e.name === "NotAllowedError" ? P.txt(s, "textDenied") : e && e.name === "NotFoundError" ? P.txt(s, "textNoCamera") : (nx.toError(e).message || "error");
          st.msg = P.txt(s, "textCameraError", { error: msg });
          nx.redraw(c);
        }
      };

      const fromPhoto = async file => {
        if (!file) return;
        st.busy = true; st.msg = null; nx.redraw(c);
        const url = URL.createObjectURL(file);
        try {
          let value = null, format = "";
          const det = P.bool(s, "preferNative") ? await nativeDetector() : null;
          if (det) {
            const img = new Image(); img.src = url; await img.decode();
            const found = await det.detect(img);
            if (found && found.length) { value = found[0].rawValue; format = found[0].format; }
          }
          if (!value) {
            const Z = await loadZxing(P.prop(s, "libraryUrl"));
            try { const res = await new Z.BrowserMultiFormatReader().decodeFromImageUrl(url); value = res.getText(); format = String(res.getBarcodeFormat()); } catch (e) { value = null; }
          }
          st.busy = false;
          if (value) handle(value, format);
          else { st.ok = false; st.msg = P.txt(s, "textNoCode"); nx.redraw(c); }
        } catch (e) { st.busy = false; st.ok = false; st.msg = P.txt(s, "textError", { error: nx.toError(e).message || "error" }); nx.redraw(c); }
        finally { setTimeout(() => URL.revokeObjectURL(url), 1000); }
      };
      c._fromPhoto = fromPhoto;

      const kids = [];
      const title = P.prop(s, "title");
      if (title) kids.push(h("p", { key: "t", class: "nx-sc-title" }, [title]));
      const bar = [];
      if (P.bool(s, "allowCamera")) bar.push(st.on
        ? h("button", { key: "stop", type: "button", class: "nx-sc-btn", onclick: () => { stop(c); nx.redraw(c); } }, [P.txt(s, "textStop")])
        : h("button", { key: "scan", type: "button", class: "nx-sc-btn nx-sc-primary", disabled: st.busy, onclick: start }, [P.txt(s, "textScan")]));
      if (P.bool(s, "allowPhoto")) bar.push(h("label", { key: "photo", class: "nx-sc-btn" }, [
        h("span", { key: "t" }, [P.txt(s, "textPhoto")]),
        h("input", { key: "f", type: "file", accept: "image/*", class: "nx-sc-file", onchange: e => { const fl = e.target.files && e.target.files[0]; e.target.value = ""; fromPhoto(fl); } }, [])
      ]));
      if (bar.length) kids.push(h("div", { key: "bar", class: "nx-sc-bar" }, bar));

      if (st.on) kids.push(h("div", { key: "cam", class: "nx-sc-cam" }, [
        h("video", { key: "v", class: "nx-sc-video", autoplay: true, muted: true, playsinline: true, afterCreate: el => { st.video = el; el.setAttribute("playsinline", ""); el.muted = true; } }, []),
        h("div", { key: "aim", class: "nx-sc-aim" }, []),
        h("div", { key: "hint", class: "nx-sc-hint" }, [P.txt(s, "textAim")])
      ]));

      if (P.bool(s, "allowManual")) {
        const go = () => { const v = st.manual; st.manual = ""; handle(v, "manual"); };
        kids.push(h("div", { key: "man", class: "nx-sc-manual" }, [
          h("input", { key: "i", type: "text", class: "nx-sc-input", placeholder: P.txt(s, "textManualPlaceholder"), value: st.manual, "aria-label": P.txt(s, "textManualPlaceholder"), oninput: e => { st.manual = e.target.value; }, onkeydown: e => { if (e.key === "Enter") { e.preventDefault(); go(); } } }, []),
          h("button", { key: "go", type: "button", class: "nx-sc-btn", disabled: st.busy, onclick: go }, [P.txt(s, "textGo")])
        ]));
      }
      if (st.busy) kids.push(h("div", { key: "busy", class: "nx-sc-note" }, [P.txt(s, "textWorking")]));
      if (st.msg) kids.push(h("div", { key: "msg", class: st.ok ? "nx-sc-ok" : "nx-sc-err" }, [st.msg]));
      if (st.last && P.bool(s, "showLast")) kids.push(h("div", { key: "last", class: "nx-sc-last" }, [P.txt(s, "textLast", { value: st.last.value })]));
      if (mode === "filter" && st.last && P.bool(s, "allowReset")) kids.push(h("button", { key: "reset", type: "button", class: "nx-sc-link", onclick: () => {
        const cond = conditionFor(f.model, field, P.prop(s, "conditionName") || ("nxkit_scanner_" + field));
        try { f.model.deactivateCondition(cond); } catch (e) { }
        st.last = null; st.msg = null; Promise.resolve(f.model.updateData()).then(() => nx.redraw(c));
      } }, [P.txt(s, "textReset")]));
      return wrap(kids);
    }
  });
});

function stop(c) {
  const st = c._st; if (!st) return;
  st.on = false;
  if (st.timer) { clearTimeout(st.timer); st.timer = null; }
  try { if (st.reader) st.reader.reset(); } catch (e) { }
  st.reader = null;
  try { if (st.stream) st.stream.getTracks().forEach(t => t.stop()); } catch (e) { }
  st.stream = null;
  try { if (st.video) { st.video.srcObject = null; } } catch (e) { }
  st.video = null;
}
