/* The original-questions page: every item points to existing images and to a real lesson. */
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm");
global.window = global; global.CV = {};
["curriculum.js", "orig-data.js"].forEach(f => vm.runInThisContext(fs.readFileSync(path.join(__dirname, "..", f), "utf8"), { filename: f }));
const ids = new Set(); CV.allCourses.forEach(c => c.chapters.forEach(ch => ch.lessons.forEach(l => ids.add(l.id))));
let bad = 0; const seen = new Set();
CV.orig.forEach(q => {
  if (seen.has(q.id)) { bad++; console.error("duplicate id", q.id); } seen.add(q.id);
  if (!ids.has(q.lesson)) { bad++; console.error(q.id, "unknown lesson", q.lesson); }
  if (!q.q.length || !q.src) { bad++; console.error(q.id, "empty"); }
  q.q.concat(q.s).forEach(f => { if (!fs.existsSync(path.join(__dirname, "..", "hwimg", f))) { bad++; console.error(q.id, "missing image", f); } });
});
console.log("original questions: " + CV.orig.length + " items, " + CV.orig.filter(q => q.s.length).length + " with the file's solution");
if (bad) process.exit(1);
