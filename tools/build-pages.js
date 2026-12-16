// Builds work/<slug>/index.html and for/<pitch>/index.html from projects.js, and removes pages that no longer exist.
// The editor does the same automatically when publishing; run this after editing projects.js by hand:
//   node tools/build-pages.js
const fs = require("fs"), path = require("path"), vm = require("vm");
const root = path.join(__dirname, "..");
const gen = require(path.join(root, "pagegen.js"));
const text = fs.readFileSync(path.join(root, "projects.js"), "utf8");
const data = JSON.parse(text.slice(text.indexOf("/*DATA-START*/") + 14, text.indexOf("/*DATA-END*/")));
const version = (fs.readFileSync(path.join(root, "index.html"), "utf8").match(/\?v=(\d+)/) || [])[1] || "1";
const pages = gen.pages(data, version);
const keep = new Set(pages.map((p) => p.path));
for (const dir of ["work", "for"]) {
  const d = path.join(root, dir);
  if (!fs.existsSync(d)) continue;
  for (const sub of fs.readdirSync(d)) {
    const f = `${dir}/${sub}/index.html`;
    if (!keep.has(f)) { fs.rmSync(path.join(d, sub), { recursive: true, force: true }); console.log("removed", f); }
  }
}
for (const p of pages) {
  const full = path.join(root, p.path);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, p.html);
}
console.log(`built ${pages.length} files (${data.projects.length} case studies, ${(data.pitches || []).length} pitch pages)`);
