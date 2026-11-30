// NX Kit: people (nxkit__people)
//
// Shows people as avatars: an overlapping stack, a list with roles, or chips.
// Two sources:
//   fields  - named fields on the model's first row ("Owner=assignee, Requester=requester"),
//             with an optional matching email field per person;
//   rows    - one person per row of the model (name, email, role, photo fields).
// Initials when there's no photo; colour picked from the design system by name,
// so the same person keeps the same colour. Optional mailto link.
// Reads only. Every element carries a key (see nxcommon redraw note).

const styles = skuidRequire("people.styles.js");
const schema = skuidRequire("people.schema.js");
const nx = skuidRequire("nxcommon.js");
const P = nx.forSchema(schema);
// Numbered slot properties and the text property each one fills (see nxcommon withSlots).
const SLOT_RULES = [{"p":"person","m":6,"k":["NameField","EmailField","Role"],"o":[["fields","people:Role,EmailField"]]}];
const TONES = ["primary", "success", "warning", "error", "neutral"];

const initials = n => String(n || "?").replace(/[()<>,.;:@]/g, " ").split(/\s+/).filter(Boolean).slice(0, 2).map(x => x[0].toUpperCase()).join("") || "?";
function tone(name) { let h = 0; String(name || "").split("").forEach(ch => { h = (h * 31 + ch.charCodeAt(0)) >>> 0; }); return TONES[h % TONES.length]; }
// "Owner=assignee|assigneeEmail, Requester=requester|requesterEmail" -> [{ role, nameField, emailField }]
function fieldSpec(text) {
  return String(text || "").split(",").map(p => p.trim()).filter(Boolean).map(p => {
    const i = p.indexOf("=");
    const role = i > 0 ? p.slice(0, i).trim() : "";
    const rest = (i > 0 ? p.slice(i + 1) : p).split("|").map(x => x.trim());
    return { role, nameField: rest[0], emailField: rest[1] || "" };
  });
}

["nxkit__people", "people"].forEach(CID => {
  skuid.componentType.register(CID, {
    ...styles,
    schema,

    init(c) { c._sub = nx.subscribe("models.loaded", () => nx.redraw(c)); },
    destroy(c) { nx.unsubscribe(c._sub); },

    render(c, s, cpi, h) {

      s = nx.withSlots(s, SLOT_RULES);
      const layout = P.prop(s, "layout") || "stack";
      const size = P.prop(s, "size") || "medium";
      const wrap = kids => h("div", { key: "nx-pp-root", class: "nx-pp" }, kids);
      const f = nx.findModel(s.model);
      if (!f) return wrap([h("div", { key: "err", class: "nx-pp-err" }, [P.txt(s, "textNoModel")])]);
      const rows = nx.rows(f);

      // Collect people.
      let people = [];
      if ((P.prop(s, "source") || "fields") === "rows") {
        const nf = P.prop(s, "nameField"), ef = P.prop(s, "emailField"), rf = P.prop(s, "roleField"), pf = P.prop(s, "photoField");
        if (!nf) return wrap([h("div", { key: "err", class: "nx-pp-err" }, [P.txt(s, "textNoModel")])]);
        rows.forEach(r => people.push({ name: r[nf], email: ef ? r[ef] : "", role: rf ? r[rf] : "", photo: pf ? r[pf] : "" }));
      } else {
        const r = rows[0] || {};
        fieldSpec(P.prop(s, "fields")).forEach(x => people.push({ name: r[x.nameField], email: x.emailField ? r[x.emailField] : "", role: x.role, photo: "" }));
      }
      people = people.filter(p => p.name != null && String(p.name).trim() !== "");
      if (P.bool(s, "dedupe")) {
        const seen = {};
        people = people.filter(p => { const k = String(p.email || p.name).toLowerCase(); if (seen[k]) { if (p.role) seen[k].role = seen[k].role ? seen[k].role + ", " + p.role : p.role; return false; } seen[k] = p; return true; });
      }

      const kids = [];
      const title = P.prop(s, "title");
      if (title) kids.push(h("p", { key: "t", class: "nx-pp-title" }, [title]));
      if (!people.length) return wrap(kids.concat([h("div", { key: "empty", class: "nx-pp-note" }, [P.txt(s, "textEmpty")])]));

      const mail = P.bool(s, "mailLinks");
      const avatar = (p, k, sz, ov) => {
        const tip = [p.name, p.role, p.email].filter(Boolean).join(" · ");
        const inner = p.photo
          ? [h("img", { key: "i", class: "nx-pp-img", src: String(p.photo), alt: String(p.name) }, [])]
          : [h("span", { key: "i" }, [initials(p.name)])];
        return h("span", { key: k, class: "nx-pp-av nx-pp-sz-" + (sz || size) + " nx-pp-tone-" + tone(p.name) + (ov ? " nx-pp-ov" : ""), title: tip, "aria-label": tip }, inner);
      };
      const nameEl = (p, k) => mail && p.email
        ? h("a", { key: k, class: "nx-pp-name", href: "mailto:" + String(p.email) }, [String(p.name)])
        : h("span", { key: k, class: "nx-pp-name" }, [String(p.name)]);

      if (layout === "list") {
        kids.push(h("div", { key: "list", class: "nx-pp-list" }, people.map((p, i) => h("div", { key: "p" + i, class: "nx-pp-row" }, [
          avatar(p, "av"),
          h("div", { key: "tx", class: "nx-pp-text" }, [nameEl(p, "n")].concat(p.role || (P.bool(s, "showEmail") && p.email) ? [h("span", { key: "r", class: "nx-pp-role" }, [[p.role, P.bool(s, "showEmail") ? p.email : ""].filter(Boolean).join(" · ")])] : []))
        ]))));
        return wrap(kids);
      }
      if (layout === "chips") {
        kids.push(h("div", { key: "chips", class: "nx-pp-chips" }, people.map((p, i) => h("span", { key: "p" + i, class: "nx-pp-chip", title: [p.role, p.email].filter(Boolean).join(" · ") }, [avatar(p, "av", "small"), nameEl(p, "n")]))));
        return wrap(kids);
      }
      // Stack.
      const max = Math.max(1, P.num(s, "maxShown") || 5);
      const shown = people.slice(0, max);
      const more = people.length - shown.length;
      const stack = shown.map((p, i) => avatar(p, "p" + i, size, i > 0));
      if (more > 0) stack.push(h("span", { key: "more", class: "nx-pp-av nx-pp-sz-" + size + " nx-pp-more nx-pp-ov", title: people.slice(max).map(p => p.name).join(", ") }, [P.txt(s, "textMore", { n: more })]));
      kids.push(h("div", { key: "stack", class: "nx-pp-stack" }, stack));
      if (P.bool(s, "showNames")) kids.push(h("div", { key: "names", class: "nx-pp-caption" }, [people.map(p => p.name).join(", ")]));
      return wrap(kids);
    }
  });
});
