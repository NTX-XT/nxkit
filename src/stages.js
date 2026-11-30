// NX Kit: stage tracker (nxkit__stages)
//
// Where is this record in its process? One step per stage: finished stages
// are ticked, the current stage is highlighted, later stages are grey. An end
// status (say Rejected) takes the last step in its own colour.
// Optional history: each stage's start date and person come from the first
// history row whose text matches that stage ("In Review=Sent for manager
// review"). With a target per stage, the current stage shows days used against
// the target, amber when at risk and red when late.
//
// Publishes nothing; reads only. Every element carries a key (see nxcommon).

const styles = skuidRequire("stages.styles.js");
const schema = skuidRequire("stages.schema.js");
const nx = skuidRequire("nxcommon.js");
const P = nx.forSchema(schema);
// Numbered slot properties and the text property each one fills (see nxcommon withSlots).
const SLOT_RULES = [{"p":"stage","m":8,"k":["Value","Label","Match","Match2","Target"],"o":[["stages","list"],["stageLabels","map:Label"],["stageMatch","match:Match,Match2"],["targets","map:Target"]]},{"p":"end","m":4,"k":["Value","Colour"],"o":[["outcomes","mapd:Colour,neutral"]]}];
const DAY = 86400000;

// "A=x, B=y" -> { a: "x", b: "y" } (keys lower-cased)
function pairs(text, sep) {
  const m = {};
  String(text || "").split(sep || ",").forEach(p => {
    const i = p.indexOf("="); if (i < 1) return;
    m[p.slice(0, i).trim().toLowerCase()] = p.slice(i + 1).trim();
  });
  return m;
}
function toTime(v) {
  if (v == null || v === "") return null;
  if (/^\d{4}-\d{2}-\d{2}$/.test(String(v))) { const d = nx.toDay(v); return d ? d.getTime() : null; }
  const d = new Date(v); return isNaN(d) ? null : d.getTime();
}
function fmtDate(ms) {
  try { return new Date(ms).toLocaleDateString(undefined, { day: "numeric", month: "short" }); } catch (e) { return ""; }
}

["nxkit__stages", "stages"].forEach(CID => {
  skuid.componentType.register(CID, {
    ...styles,
    schema,

    init(c) { c._sub = nx.subscribe("models.loaded", () => nx.redraw(c)); },
    destroy(c) { nx.unsubscribe(c._sub); },

    render(c, s, cpi, h) {

      s = nx.withSlots(s, SLOT_RULES);
      const layout = P.prop(s, "layout") || "steps";
      const wrap = kids => h("div", { key: "nx-st-root", class: "nx-st" }, kids);
      const f = nx.findModel(s.model);
      const sf = P.prop(s, "statusField");
      const stages = P.list(s, "stages");
      if (!f || !sf || !stages.length) return wrap([h("div", { key: "err", class: "nx-st-err" }, [P.txt(s, "textNoModel")])]);
      const row = nx.rows(f)[0];
      const kids = [];
      const title = P.prop(s, "title");
      if (title) kids.push(h("p", { key: "t", class: "nx-st-title" }, [title]));
      if (!row) return wrap(kids.concat([h("div", { key: "empty", class: "nx-st-note" }, [P.txt(s, "textEmpty")])]));

      const labels = pairs(P.prop(s, "stageLabels"));
      const outcomes = pairs(P.prop(s, "outcomes"));
      const targets = pairs(P.prop(s, "targets"));
      const label = st => labels[st.toLowerCase()] || st;
      const status = String(row[sf] == null ? "" : row[sf]);
      const lower = stages.map(x => x.toLowerCase());
      let cur = lower.indexOf(status.toLowerCase());
      // An end status finishes the process: every stage done, last step takes its colour.
      const outKind = outcomes[status.toLowerCase()];
      const finished = !!outKind || cur === stages.length - 1;
      if (outKind) cur = stages.length - 1;
      const finalKind = outKind ? (["success", "error", "neutral"].indexOf(outKind.toLowerCase()) >= 0 ? outKind.toLowerCase() : "neutral") : (finished ? "success" : null);
      if (cur < 0) kids.push(h("div", { key: "unknown", class: "nx-st-note" }, [P.txt(s, "textUnknown", { status })]));

      // Start time and person per stage from the history rows.
      const starts = stages.map(() => null), actors = stages.map(() => null);
      const hf = s.historyModel ? nx.findModel(s.historyModel) : null;
      if (hf) {
        const hk = P.prop(s, "historyKeyField"), rk = P.prop(s, "recordKeyField");
        const mf = P.prop(s, "historyMatchField"), df = P.prop(s, "historyDateField"), af = P.prop(s, "historyActorField");
        const match = pairs(P.prop(s, "stageMatch"), ";");
        const hrows = nx.rows(hf).filter(r => !hk || !rk || String(r[hk]) === String(row[rk]))
          .map(r => ({ r, t: toTime(r[df]) })).filter(x => x.t != null).sort((a, b) => a.t - b.t);
        stages.forEach((st, i) => {
          const keys = String(match[st.toLowerCase()] || "").split("|").map(x => x.trim().toLowerCase()).filter(Boolean);
          if (!keys.length || !mf) return;
          const hit = hrows.find(x => keys.some(k => String(x.r[mf] || "").toLowerCase().indexOf(k) >= 0));
          if (hit) { starts[i] = hit.t; actors[i] = af ? hit.r[af] : null; }
        });
      }
      const sd = P.prop(s, "startField");
      if (starts[0] == null && sd) starts[0] = toTime(row[sd]);

      const now = toTime(P.prop(s, "asOfDate")) || Date.now();
      // Time spent in stage i: to the next known start, or to now if current.
      const spent = i => {
        if (starts[i] == null) return null;
        if (i === cur && !finished) return now - starts[i];
        const next = starts.slice(i + 1).find(x => x != null);
        return next != null ? next - starts[i] : null;
      };
      const daysTxt = ms => ms < DAY ? P.txt(s, "textToday") : P.txt(s, "textDays", { n: Math.floor(ms / DAY) });
      // SLA on the current stage only.
      let sla = null;
      if (cur >= 0 && !finished && starts[cur] != null) {
        const target = Number(targets[stages[cur].toLowerCase()]);
        if (target > 0) {
          const used = (now - starts[cur]) / DAY;
          const usedR = Math.floor(used * 10) / 10;
          const risk = Math.max(1, Math.min(100, P.num(s, "atRiskPercent") || 75)) / 100;
          if (used > target) sla = { cls: "late", text: P.txt(s, "textLate", { late: Math.ceil(used - target), used: usedR, target }) };
          else if (used >= target * risk) sla = { cls: "warning", text: P.txt(s, "textAtRisk", { used: usedR, target }) };
          else sla = { cls: "ok", text: P.txt(s, "textOnTrack", { used: usedR, target }) };
        }
      }

      const state = i => {
        if (cur < 0) return "todo";
        if (i < cur) return "done";
        if (i === cur) return finished ? "final" : "current";
        return "todo";
      };
      const dotClass = i => {
        const stt = state(i);
        if (stt === "done") return "nx-st-dot nx-st-dot-done";
        if (stt === "final") return "nx-st-dot nx-st-dot-" + finalKind;
        if (stt === "current") return "nx-st-dot nx-st-dot-current" + (sla && sla.cls === "warning" ? " nx-st-dot-warning" : sla && sla.cls === "late" ? " nx-st-dot-late" : "");
        return "nx-st-dot";
      };
      const dotText = i => {
        const stt = state(i);
        if (stt === "done") return "✓";
        if (stt === "final") return finalKind === "error" ? "✕" : finalKind === "neutral" ? "–" : "✓";
        return String(i + 1);
      };
      const stepLabel = i => (state(i) === "final" && outKind) ? (labels[status.toLowerCase()] || status) : label(stages[i]);
      const meta = i => {
        const out = [];
        if (P.bool(s, "showDates") && starts[i] != null) out.push(fmtDate(starts[i]));
        if (P.bool(s, "showActors") && actors[i]) out.push(String(actors[i]));
        const sp = spent(i);
        if (P.bool(s, "showDurations") && sp != null && state(i) !== "todo" && !(state(i) === "current" && sla)) out.push(daysTxt(sp));
        return out;
      };
      const extras = i => {
        const out = [];
        const m = meta(i);
        if (m.length) out.push(h("div", { key: "m", class: "nx-st-meta" }, [m.join(" · ")]));
        if (state(i) === "current" && sla) out.push(h("span", { key: "sla", class: "nx-st-sla nx-st-sla-" + sla.cls }, [sla.text]));
        return out;
      };

      if (layout === "compact") {
        const segCls = i => {
          const stt = state(i);
          if (stt === "done") return "nx-st-seg nx-st-seg-done";
          if (stt === "final") return "nx-st-seg nx-st-seg-" + (finalKind === "success" ? "success" : finalKind);
          if (stt === "current") return "nx-st-seg nx-st-seg-current";
          return "nx-st-seg";
        };
        const n = cur < 0 ? 0 : cur + 1;
        const parts = [h("span", { key: "ct", class: "nx-st-ctext" }, [P.txt(s, "textCompact", { n, total: stages.length, stage: cur < 0 ? status : stepLabel(cur) })]),
          h("div", { key: "bar", class: "nx-st-bar" }, stages.map((x, i) => h("div", { key: "s" + i, class: segCls(i) }, [])))];
        if (sla) parts.push(h("span", { key: "sla", class: "nx-st-sla nx-st-sla-" + sla.cls }, [sla.text]));
        kids.push(h("div", { key: "c", class: "nx-st-compact" }, parts));
        return wrap(kids);
      }
      if (layout === "vertical") {
        kids.push(h("div", { key: "v", class: "nx-st-v" }, stages.map((x, i) => h("div", { key: "r" + i, class: "nx-st-vrow" }, [
          i < stages.length - 1 ? h("div", { key: "ln", class: "nx-st-vline" + (state(i + 1) !== "todo" ? " nx-st-line-done" : "") }, []) : null,
          h("div", { key: "d", class: dotClass(i) }, [dotText(i)]),
          h("div", { key: "b", class: "nx-st-vbody" }, [h("div", { key: "l", class: "nx-st-label" + (state(i) === "todo" ? " nx-st-label-todo" : ""), styles: { marginTop: 0, padding: 0 } }, [stepLabel(i)])].concat(extras(i)))
        ].filter(Boolean)))));
        return wrap(kids);
      }
      kids.push(h("div", { key: "row", class: "nx-st-row" }, stages.map((x, i) => h("div", { key: "s" + i, class: "nx-st-step" }, [
        i > 0 ? h("div", { key: "ln", class: "nx-st-line" + (state(i) !== "todo" ? " nx-st-line-done" : "") }, []) : null,
        h("div", { key: "d", class: dotClass(i) }, [dotText(i)]),
        h("div", { key: "l", class: "nx-st-label" + (state(i) === "todo" ? " nx-st-label-todo" : "") }, [stepLabel(i)])
      ].concat(extras(i)).filter(Boolean)))));
      return wrap(kids);
    }
  });
});
