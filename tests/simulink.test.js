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
/* the lesson examples in Simulink: every Circuits 1 and Circuits 2 lesson has its examples, and every one reproduces the lesson's answers */
for (const f of ["sl-grid", "sl-examples", "sl-examples2", "sl-examples-ss", "sl-examples-ld"]) require(path.join(__dirname, "..", f + ".js"));
{
  const X = SL.examples, ids = Object.keys(X); let ne = 0;
  ok(ids.filter(i => /^c1-/.test(i)).length === 41 && ids.filter(i => /^c2-/.test(i)).length === 27, "every Circuits 1 and 2 lesson has examples (" + ids.length + ")");
  ok(ids.filter(i => /^ss-/.test(i)).length === 39 && ids.filter(i => /^ld-/.test(i)).length === 25, "the Signals and Logic lessons have examples");
  const close = (v, x, n) => Math.abs(v - x) <= 0.015 * Math.max(Math.abs(x), n) + (n === 0 ? 1e-4 : 0);
  for (const id of ids) X[id].forEach((E, k) => {
    const M = E.model ? clone(E.model) : SL.fromGrid(E.ex), r = SL.run(clone(M)), tag = id + " example " + (k + 1);
    ok(r.ok, tag + ": runs (" + r.err + ")"); ne++;
    ok(E.t && E.t.length === 2 && E.txt && E.txt.length, tag + ": text in Arabic and English");
    ok(SL.drawModel(M, { live: r.displays }).indexOf("<svg") === 0, tag + ": draws");
    for (const q of Object.keys(E.exp || {})) { let v = r.displays[M._meas[q].disp]; if (v && typeof v[0] === "object") v = [v[0].re, v[0].im]; const x = [].concat(E.exp[q]), n = Math.hypot(...x); ok(v && x.every((y, i) => close(v[i] || 0, y, n)), tag + ": " + q + " = " + x + " (got " + v + ")"); }
    const sc = (E.ex && E.ex.el || []).find(e => e[0] === "SC");
    for (const a of E.at || []) { if (a[3]) { const v = r.at(a[3], a[4] || 0, a[5] || 0, a[1]); ok(Math.abs(v - a[2]) <= 0.015 * Math.max(Math.abs(a[2]), 0.05) + 1e-6, tag + ": " + a[0] + " = " + a[2] + " (got " + v + ")"); continue; } const p = sc ? sc[4].in.indexOf(a[0]) : 0, v = r.at(E.scope, p, 0, a[1]); ok(Math.abs(v - a[2]) <= 0.015 * Math.max(Math.abs(a[2]), 0.02 * Math.abs(r.range(E.scope, p, 0, 0, r.stop, "max"))), tag + ": " + a[0] + "(" + a[1] + ") = " + a[2] + " (got " + v + ")"); }
    for (const q of Object.keys(E.disp || {})) { const d = E.disp[q], v = r.displays[d[0]][d[2] || 0]; ok(close(v, d[1], Math.abs(d[1])), tag + ": " + q); }
  });
  console.log("simulink examples: " + ids.length + " lessons, " + ne + " models");
}
