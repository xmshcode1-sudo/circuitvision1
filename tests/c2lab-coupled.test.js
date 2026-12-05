/* Circuits 2 lab, the magnetically coupled coils (the manual's Experiment 4): the bench is read as a student would read it, and every
   reading is checked against the circuit theory written here independently of the simulator (complex numbers, the dot rule).
   Also checks that the tables of Experiments 1, 2 and 7 follow the manual (times of Tables 1.1 and 2.1, 5 Vpp in both filters). */
"use strict";
global.window = global; global.CV = {};
require("../clab-sim.js"); require("../clab-check.js"); require("../c2lab.js");
var S = CV.clabSim, K = CV.clabCheck, L = CV.c2lab.list, e3 = L.filter(function (e) { return e.id === "c2e3"; })[0];
var bad = 0, n = 0;
function ok(c, m) { n++; if (!c) { bad++; console.log("FAIL:", m); } }
function near(a, b, t, m) { ok(Math.abs(a - b) <= t * Math.max(Math.abs(b), 1e-3), m + " (bench " + +a.toPrecision(5) + ", theory " + +b.toPrecision(5) + ")"); }
function bench(pi, li) {
  var Lx = e3.procs[pi].layouts[li], st = K.stateFor(Lx, {}, false), opt = { only: e3.inst }, term = Lx.set.fgTerm;
  if (term) { st.inst.fg.vpp = 10; var s0 = S.solve(st, opt), a = S.mag(S.vBetween(s0, "fg.out", "fg.com").ac); st.inst.fg.vpp = 10 * (term / 2) / a; }
  return S.read(st, opt);
}
// theory, from the manual's own formulas
var R1d = 11.6, R2d = 3.1, L1 = 0.42, L2 = 0.105, k = 0.92, w = 2 * Math.PI * 60, M = k * Math.sqrt(L1 * L2), R1 = 1.15 * R1d, R2 = 1.15 * R2d;
var C = { abs: function (re, im) { return Math.hypot(re, im); } };
// procedure 1: DC, then AC self inductance (coil 2 open)
near(bench(0, 0).d1.val, 5 / R1d, 0.01, "I1 DC");
near(bench(0, 1).d1.val, 5 / R2d, 0.01, "I2 DC");
var I1 = 5 / C.abs(R1, w * L1), I2 = 5 / C.abs(R2, w * L2);
near(bench(1, 0).d1.val, I1, 0.01, "I1 AC");
near(bench(1, 1).d1.val, I2, 0.01, "I2 AC");
// procedure 2: V2 open circuit = wM I1, V1 stays 5 V
var b2 = bench(2, 0);
near(b2.d1.val, 5, 0.01, "V1 at 5 V"); near(b2.d2.val, w * M * I1, 0.015, "V2 = wM I1");
// procedure 3: 1' tied to B. With the dot of coil 2 at B the voltages ADD (V1 + V2); at A they would subtract
var b3 = bench(3, 0);
near(b3.d2.val, 5 + w * M * I1, 0.015, "VT = V1 + V2 (dot at B)");
ok(b3.d2.val > 5, "VT above V1, so the dot of coil 2 is at B, not A");
// procedure 4: series aiding (1'→B) and opposing (1'→A)
var Ra = R1 + R2, Ia = 5 / C.abs(Ra, w * (L1 + L2 + 2 * M)), Io = 5 / C.abs(Ra, w * (L1 + L2 - 2 * M));
var ba = bench(4, 0), bo = bench(4, 1);
near(ba.d1.val, Ia, 0.015, "I aiding"); near(bo.d1.val, Io, 0.015, "I opposing");
ok(ba.d1.val < bo.d1.val, "aiding draws less current than opposing (larger Leq)");
// what the student computes from those readings gives M and k back
var xa = Math.sqrt(Math.pow(5 / ba.d1.val, 2) - Ra * Ra), xo = Math.sqrt(Math.pow(5 / bo.d1.val, 2) - Ra * Ra);
near((xa - xo) / (4 * w), M, 0.03, "M from (Xeq1 - Xeq2)/4w");
near((xa - xo) / (4 * w) / Math.sqrt(L1 * L2), k, 0.03, "k from the series test");
ok(k > 0 && k < 1 && M < Math.sqrt(L1 * L2), "0 < k < 1");
// ready circuits: the aiding layout joins 1' to B (the dot terminals follow each other), the opposing one 1' to A
function has(Lx, a, b) { return Lx.leads.some(function (l) { return (l[0] === a && l[1] === b) || (l[0] === b && l[1] === a); }); }
ok(has(e3.procs[3].layouts[0], "cc.1'", "cc.B"), "polarity circuit ties 1' to B (manual Fig. 4.10)");
ok(has(e3.procs[4].layouts[0], "cc.1'", "cc.B") && has(e3.procs[4].layouts[1], "cc.1'", "cc.A"), "series layouts: aiding 1'-B, opposing 1'-A");
// the manual's tables
var E1 = L[0].procs[0].tables[0].rows, E2 = L[1].procs[0].tables[0].rows;
ok(JSON.stringify(E1) === JSON.stringify([0, 0.5, 0.75, 1, 1.25, 1.5, 2, 2.5]), "Table 1.1 times are the manual's");
ok(JSON.stringify(E2) === JSON.stringify([2.5, 2.75, 3, 3.25, 3.5, 3.75, 4, 4.25, 4.5, 5]), "Table 2.1 times are the manual's");
var f7 = L.filter(function (e) { return e.id === "c2e7"; })[0];
ok(f7.procs[0].tables[0].model(0.5).Vspp <= 5.001 && f7.procs[1].tables[0].model(0.5).Vspp <= 5.001, "both filters run on Vs = 5 Vpp (manual)");
console.log("Circuits 2 coupled coils + manual tables: " + (n - bad) + "/" + n + " checks passed");
if (bad) process.exit(1);
