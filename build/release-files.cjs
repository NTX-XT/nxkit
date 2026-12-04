// NX Kit: assemble nxkit-all-files.zip, the "everything in one download" file for a release.
//
// Usage: node build/release-files.cjs [version]
//
// The version defaults to the first heading in CHANGELOG.md (for example "## 0.8.0 (unreleased)").
// It writes dist/nxkit-all-files.zip, a flat zip (no folders) with:
//   nxkit.zip                                  the component pack (dist/)
//   nxkit-showcase-v<major.minor>.<patch>.zip  the newest showcase solution package for this release (dist/)
//   nintex-textura-design-system.json          design-system/*
//   nxkit-share-access-connector-v*.json       connectors/*/ (the Xtension definitions)
//   LICENSE
//   INSTALL.md                                 docs/INSTALL.md
//   RISK-DASHBOARD.md                          docs/RISK-DASHBOARD.md
//   COMPONENTS.md                              docs/COMPONENTS.md (the two guides link to it)
//   nxkit-install-guide.pdf                    docs/nxkit-install-guide.pdf
//
// Build dist/nxkit.zip first (node build/build-pack.cjs) and render the PDF
// (node build/render-install-guide.cjs). The showcase package is exported from the tenant and
// copied into dist/ by hand, so the script stops with a clear message if it isn't there.
// Needs the `zip` command.

const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");

const root = path.resolve(__dirname, "..");
const dist = path.join(root, "dist");

function fail(msg) { console.error("release-files: " + msg); process.exit(1); }

let version = process.argv[2];
if (!version) {
  const m = /^##\s+v?(\d+\.\d+\.\d+)/m.exec(fs.readFileSync(path.join(root, "CHANGELOG.md"), "utf8"));
  if (!m) fail("couldn't read the version from CHANGELOG.md; pass it as an argument.");
  version = m[1];
}
version = version.replace(/^v/, "");

const files = [];
function add(rel, hint) {
  const p = path.join(root, rel);
  if (!fs.existsSync(p)) fail("missing " + rel + (hint ? ". " + hint : "."));
  files.push(p);
}
function addAll(dir, test, hint) {
  const d = path.join(root, dir);
  if (!fs.existsSync(d)) fail("missing folder " + dir + ".");
  const found = fs.readdirSync(d, { withFileTypes: true }).filter(e => e.isFile() && test(e.name));
  if (!found.length) fail("nothing to add from " + dir + (hint ? ". " + hint : "."));
  found.forEach(e => files.push(path.join(d, e.name)));
}

add("dist/nxkit.zip", "Build it with: node build/build-pack.cjs");
// The showcase package can move on a patch version without the pack (0.8.1 for pack 0.8.0, say),
// so take the newest nxkit-showcase-v<major.minor>.<patch>.zip in dist/ for this release.
const mm = version.split(".").slice(0, 2).join(".");
const showcases = fs.readdirSync(dist).map(n => /^nxkit-showcase-v(\d+\.\d+)\.(\d+)\.zip$/.exec(n)).filter(m => m && m[1] === mm).sort((a, b) => +b[2] - +a[2]);
if (!showcases.length) fail("missing dist/nxkit-showcase-v" + mm + ".x.zip. Export the showcase solution from the tenant and save it in dist/ with that name.");
add("dist/" + showcases[0][0], "");
addAll("design-system", n => n.endsWith(".json"));
fs.readdirSync(path.join(root, "connectors"), { withFileTypes: true })
  .filter(e => e.isDirectory())
  .forEach(e => addAll(path.join("connectors", e.name), n => n.endsWith(".json")));
add("LICENSE");
add("docs/INSTALL.md");
add("docs/RISK-DASHBOARD.md");
add("docs/COMPONENTS.md");
add("docs/nxkit-install-guide.pdf", "Render it with: node build/render-install-guide.cjs");

const out = path.join(dist, "nxkit-all-files.zip");
if (fs.existsSync(out)) fs.unlinkSync(out);
execFileSync("zip", ["-q", "-j", "-X", out].concat(files));
console.log("Wrote " + path.relative(root, out) + " (" + files.length + " files, version " + version + ")");
