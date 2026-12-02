/* Simulink section: every lesson's model runs, every "theory vs simulation" row agrees, every step (and its variant) runs,
   every task's solution passes its own check while the lesson's model does not, and the drawings render. */
const path = require("path"), assert = require("assert");
global.window = global; window.CV = {};
for (const f of ["sl-engine", "sl-blocks", "sl-draw", "sl-lessons"]) require(path.join(__dirname, "..", f + ".js"));
const SL = window.CV.sl; let n = 0;
function ok(c, m) { assert.ok(c, m); n++; }
const clone = o => JSON.parse(JSON.stringify(o));
ok(SL.lessons.length >= 15, "15 lessons");
for (const L of SL.lessons) {
  const r = SL.run(clone(L.model));
  ok(r.ok, L.id + ": runs (" + r.err + ")");
  ok(!r.warn.some(w => /NO_GROUND|MIX|TWO_SRC/.test(w)), L.id + ": no wiring warnings " + r.warn);
  ok(!r.warn.some(w => /^OPEN/.test(w) && !/:(o1|v|i|mag|phase|PQ|Vabc|Iabc|P)$/.test(w)), L.id + ": every port wired " + r.warn);
  for (const t of L.theory) { const v = t.sim(r), tol = t.tol || 0.01; ok(t.abs ? Math.abs(v - t.th) <= tol : Math.abs(v - t.th) <= tol * Math.abs(t.th), L.id + ": " + t.l[1] + " th " + t.th + " sim " + v); }
  L.steps.forEach((s, k) => { const sm = SL.stepModel(L, k); ok(SL.drawModel(sm.M, { show: sm.show }).indexOf("<svg") === 0, L.id + " step " + k + ": draws"); if (s.run) { const r2 = SL.run(clone(sm.M)); ok(r2.ok, L.id + " step " + k + ": runs"); if (s.scope) ok(SL.drawScope(r2, s.scope, {}).indexOf("polyline") > 0, L.id + " step " + k + ": scope"); } if (s.dlg) ok(SL.dialog(sm.M.blocks.find(B => B.id === s.dlg)).indexOf("sl-dlg") > 0, L.id + ": dialog"); });
  let M = clone(L.model); const m2 = L.task.sol(M); if (m2) M = m2;
  const rs = SL.run(clone(M)); ok(rs.ok, L.id + ": solution runs");
  ok(L.task.check(rs, M).every(x => x.ok), L.id + ": solution passes " + JSON.stringify(L.task.check(rs, M)));
  ok(!L.task.check(r, L.model).every(x => x.ok), L.id + ": the lesson's model alone does not pass the task");
  for (const a of L.task.ask || []) ok(isFinite(a.ans), L.id + ": answer");
}
for (const t of Object.keys(SL.blocks)) { const d = SL.blocks[t]; if (d.hidden) continue; ok(d.path && d.brief && d.brief.length === 2, t + ": path and brief"); }
console.log("simulink: " + SL.lessons.length + " lessons, " + n + " checks passed");
