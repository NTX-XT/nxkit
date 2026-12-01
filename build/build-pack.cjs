#!/usr/bin/env node
// NX Kit: build the component pack zip from src/ without the Extension Editor.
//
// Nintex Apps runs a pack from its bundled runtime file (.skuidDist/nxkit.js),
// not from the source files. The Extension Editor's Publish button makes that
// bundle; this script makes the same thing locally, so a change can be built,
// checked into the repo and imported as nxkit.zip.
//
// The bundle: every module from runtime.json, in dependency order (each
// component's styles, schema, then the component; nxcommon.js before the first
// component that needs it; the nxkit.js entry file last), each wrapped as
//   ((skuidModule, skuidRequire) => { ...source... })(modules["x.js"], e => skuidRequire("x.js", e))
// inside skuid.runtime.registerApi("v2", "pack/<id>/.skuidDist/runtime", ...).
// Schemas and styles are also shipped as plain files, which the composer reads.
//
// Usage: node build/build-pack.cjs [--no-minify]
//   needs `terser` (npm i -g terser, or NODE_PATH pointing at it) unless --no-minify.
//   writes dist/nxkit.zip (needs the `zip` command).

const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");

const root = path.resolve(__dirname, "..");
const src = path.join(root, "src");
const out = path.join(root, "dist", "nxkit.zip");
const minify = !process.argv.includes("--no-minify");

const manifest = JSON.parse(fs.readFileSync(path.join(src, "runtime.json"), "utf8"));
const id = manifest.id;
const apiName = "pack/" + id + "/.skuidDist/runtime";

// Module order: for each component, styles, schema, (nxcommon.js once), component.
const order = [];
const add = f => { if (!order.includes(f)) order.push(f); };
manifest.components.forEach(c => {
  add(c.id + ".styles.js");
  add(c.id + ".schema.js");
  const code = fs.readFileSync(path.join(src, c.id + ".js"), "utf8");
  if (/skuidRequire\(\s*["']nxcommon\.js["']\s*\)/.test(code)) add("nxcommon.js");
  add(c.id + ".js");
});
const entry = manifest.js[0].path; // nxkit.js
add(entry);
order.forEach(f => { if (!fs.existsSync(path.join(src, f))) throw new Error("missing " + f); });

let terser = null;
if (minify) {
  try { terser = require("terser"); } catch (e) { throw new Error("terser isn't installed: run `npm i -g terser` or use --no-minify"); }
}

async function wrap(file) {
  let code = fs.readFileSync(path.join(src, file), "utf8");
  // The source refers to skuidModule / skuidRequire as free names; the wrapper provides them.
  const call = "((skuidModule,skuidRequire)=>{" + code + "\n})(modules[" + JSON.stringify(file) + "],e=>skuidRequire(" + JSON.stringify(file) + ",e))";
  if (!terser) return call;
  // Minify the call, not just the function, or the unused function gets dropped.
  const r = await terser.minify(call, { compress: { side_effects: false }, mangle: { reserved: ["modules", "skuidRequire", "skuid"] }, format: { comments: false }, ecma: 2020, toplevel: false });
  return r.code.replace(/;\s*$/, "");
}

(async () => {
  const head = 'skuid.runtime.registerApi("v2", "' + apiName + '", function(skuid) {'
    + 'const absolutePathFromRelative=function(e="",t){if("/"===t[0])return t.substring(1);"./"===t.substring(0,2)&&(t=t.substring(2));let a=e.split("/"),r=t.split("/");a=a.slice(0,a.length-1);for(let e of r)".."===e?a.pop():a.push(e);return a.join("/")};'
    + "let modules={" + order.map(f => JSON.stringify(f) + ":{}").join(",") + "};"
    + "const skuidRequire=(e,t)=>modules[absolutePathFromRelative(e,t)].exports;";
  const parts = [];
  for (const f of order) parts.push(await wrap(f));
  const bundle = head + parts.join(",") + ";})";

  // Check it parses, then write it.
  new Function("skuid", bundle);
  const distDir = path.join(src, ".skuidDist");
  fs.mkdirSync(distDir, { recursive: true });
  // Publish writes the bundle once per file in runtime.json "js", and the pack
  // service asks for every one of them: a missing file makes the composer report
  // "Missing component pack". The runtime only runs the first.
  manifest.js.forEach(j => fs.writeFileSync(path.join(distDir, path.basename(j.path)), bundle));

  // Generated manifest, as Publish writes it.
  const gen = Object.assign({}, manifest, {
    js: manifest.js.map(j => ({ path: ".skuidDist/" + path.basename(j.path), preprocess: true })),
    __comment: 'THIS IS A GENERATED FILE. IF USING THE BROWSER BASED SKUID EXTENSION EDITOR, MAKE CHANGES IN THE CORRESPONDING "runtime.json" MANIFEST.',
    apiName: apiName
  });
  fs.writeFileSync(path.join(src, "skuid_runtime.json"), JSON.stringify(gen));

  // Zip: everything in src, dot folders included. The file name must stay nxkit.zip.
  fs.mkdirSync(path.dirname(out), { recursive: true });
  if (fs.existsSync(out)) fs.unlinkSync(out);
  execFileSync("zip", ["-q", "-r", "-X", out, "."], { cwd: src });
  const kb = Math.round(fs.statSync(out).size / 1024);
  console.log("built " + path.relative(root, out) + " (" + kb + " KB): " + order.length + " modules, bundle " + Math.round(bundle.length / 1024) + " KB" + (minify ? "" : " (not minified)"));
})().catch(e => { console.error(e.message || e); process.exit(1); });
