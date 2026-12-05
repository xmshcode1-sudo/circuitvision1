/* Logic lab (EE2111): every "build" and "sequence" exercise's ready solution, wired on the simulated IC trainer, must give exactly the
   function / sequence the exercise asks for. Needs jsdom (the trainer draws SVG); without it the test says so and skips. */
"use strict";
const fs = require("fs"), path = require("path"), root = path.join(__dirname, "..");
let JSDOM; try { JSDOM = require("jsdom").JSDOM; } catch (e) { console.log("logic lab: skipped (jsdom is not installed: npm i --no-save jsdom)"); process.exit(0); }
const dom = new JSDOM('<!doctype html><body><div id="h"></div></body>', { runScripts: "outside-only", pretendToBeVisual: true, url: "http://localhost/" });
const w = dom.window; w.CV = {}; w.matchMedia = () => ({ matches: false });
for (const f of ["chips.js", "trainer.js", "logic-exps.js"]) w.eval(fs.readFileSync(path.join(root, f), "utf8"));
const EXP = w.CV.logicLab.experiments, tr = w.CV.trainer.mount(w.document.getElementById("h"), { key: "t" });
function holesFor(wires) {   // same endpoint → hole mapping as logic.js
  const cnt = {};
  const pick = (ep) => { const k = cnt[ep] = (cnt[ep] || 0) + 1; let m;
    if (ep === "V5") return "p5t" + ((k * 2 + 1) % 41); if (ep === "G0") return "gnd" + (k * 2 % 37);
    if ((m = /^sw:([a-i])$/.exec(ep))) return "sw" + m[1] + (k % 2); if ((m = /^led:([a-h])$/.exec(ep))) return "led" + m[1] + (k % 2);
    if (ep === "pls") return "pls" + (k % 2); if ((m = /^(\d+)\.(\d+)$/.exec(ep))) return "s" + m[1] + "p" + m[2] + (k % 2 ? "a" : "b"); return ep; };
  return wires.map((x) => [pick(x[0]), pick(x[1])]);
}
let n = 0, bad = 0;
for (const e of EXP) for (const t of e.tasks || []) {
  if (t.type !== "build" && t.type !== "seq") continue;
  n++; tr.reset(); Object.keys(t.sol.chips).forEach((s) => (tr.state.chips[s] = t.sol.chips[s])); holesFor(t.sol.wires).forEach((x) => tr.addWire(x[0], x[1]));
  Object.keys(t.sol.chips).forEach((s) => tr.placeChip(s, t.sol.chips[s])); tr.update();
  const errs = tr.issues().filter((x) => x.sev === "err" || /مطفأ/.test(x.t)), outs = t.probes || (t.outputs || []).map((o) => o[0]); let why = "";
  if (errs.length) why = errs.map((x) => x.t).join("|");
  else if (t.type === "seq") { const got = tr.sequence(t.steps, outs); t.steps.some((s, k) => { if (!s.want.every((x, j) => x === got[k][j])) { why = "step " + (k + 1); return true; } }); }
  else { const rows = tr.table(t.inputs.map((x) => x[0]), outs, t.fn), b = rows.filter((r) => !r.ok); if (b.length) why = b.length + " rows differ"; }
  if (why) { bad++; console.log("FAIL:", e.id, t.id, why); }
}
console.log("logic lab: " + (n - bad) + "/" + n + " ready solutions behave as asked");
if (bad) process.exit(1);
