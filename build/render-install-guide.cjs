// NX Kit: render docs/INSTALL.md to docs/nxkit-install-guide.pdf.
//
// Usage: node build/render-install-guide.cjs
//
// Needs `marked` and `playwright` (with its Chromium) to be resolvable from Node. If they are
// installed globally, run it with NODE_PATH pointing at the global node_modules.
// Relative links in the guide (COMPONENTS.md, ../LICENSE and so on) are turned into links to the
// repo on GitHub, so they still work in the PDF.

const fs = require("fs");
const path = require("path");
const { marked } = require("marked");
const { chromium } = require("playwright");

const root = path.resolve(__dirname, "..");
const src = path.join(root, "docs", "INSTALL.md");
const out = path.join(root, "docs", "nxkit-install-guide.pdf");
const repo = "https://github.com/NTX-XT/nxkit/blob/main/";

const md = fs.readFileSync(src, "utf8");
const version = (/^Version (\d+\.\d+\.\d+)/m.exec(md) || [])[1] || "";

function fixLink(href) {
  if (/^(https?:|mailto:|#)/.test(href)) return href;
  const abs = path.posix.normalize(path.posix.join("docs", href));
  return repo + abs;
}

const renderer = new marked.Renderer();
const baseLink = renderer.link.bind(renderer);
renderer.link = function (token) { token.href = fixLink(token.href); return baseLink(token); };
const body = marked.parse(md, { renderer, gfm: true });

const css = `
@page { size: Letter; margin: 0.8in 0.8in 0.9in; }
* { box-sizing: border-box; }
body { font-family: "Inter", "Segoe UI", Arial, sans-serif; font-size: 10pt; line-height: 1.5; color: #1f2937; margin: 0; }
h1 { font-size: 24pt; line-height: 1.2; color: #0b1f4b; margin: 0 0 18pt; padding-bottom: 10pt; border-bottom: 3pt solid #f26b5b; }
h2 { font-size: 14pt; color: #0b1f4b; margin: 22pt 0 8pt; break-after: avoid; }
h3 { font-size: 11pt; color: #0b1f4b; margin: 14pt 0 6pt; break-after: avoid; }
p { margin: 0 0 8pt; }
ul, ol { margin: 0 0 8pt; padding-left: 20pt; }
li { margin: 0 0 3pt; }
a { color: #1d6fd1; text-decoration: none; }
strong { color: #111827; }
code { font-family: "JetBrains Mono", "DejaVu Sans Mono", Consolas, monospace; font-size: 8.6pt; background: #eef1f6; border-radius: 3pt; padding: 1pt 3pt; }
table { width: 100%; border-collapse: collapse; margin: 6pt 0 12pt; font-size: 9pt; }
th { background: #0b1f4b; color: #fff; text-align: left; padding: 6pt 8pt; font-weight: 600; border: 1px solid #0b1f4b; }
td { padding: 6pt 8pt; vertical-align: top; border: 1px solid #d6dbe4; }
tr { break-inside: avoid; }
thead { display: table-header-group; }
tbody tr:nth-child(even) td { background: #f7f8fb; }
td code { white-space: nowrap; }
`;

(async () => {
  const html = `<!doctype html><html lang="en-AU"><head><meta charset="utf-8"><title>NX Kit install guide</title><style>${css}</style></head><body>${body}</body></html>`;
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: "load" });
    await page.pdf({
      path: out, format: "Letter", printBackground: true, preferCSSPageSize: true,
      displayHeaderFooter: true,
      headerTemplate: "<span></span>",
      footerTemplate: `<div style="width:100%;font-family:Arial,sans-serif;font-size:7.5pt;color:#6b7280;padding:0 0.8in;display:flex;justify-content:space-between"><span>NX Kit install guide${version ? ", version " + version : ""}</span><span><span class="pageNumber"></span> of <span class="totalPages"></span></span></div>`,
    });
  } finally { await browser.close(); }
  console.log("Wrote " + path.relative(root, out));
})().catch(e => { console.error(e); process.exit(1); });
