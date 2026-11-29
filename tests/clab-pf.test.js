/* Lab 10 (power factor) on the real bench: 3-phase supply → MFA-2001 → plug-in board → lamp, with the capacitor box in parallel. */
const CV = require("./load.js"), S = CV.clabSim, K = CV.clabCheck;
let n = 0, bad = 0;
const ok = (c, msg) => { n++; if (!c) { bad++; console.log("✗ " + msg); } };
const near = (a, b, t) => Math.abs(a - b) <= t;
const e = CV.clabExps.list.find((x) => x.id === "exp10"), p = e.procs[0];
const read = (st) => S.read(st, { only: e.inst }).mn;
const L0 = p.layouts.find((l) => l.id === "L0"), L1 = p.layouts.find((l) => l.id === "L1");

ok(e.inst.join() === "mn,pm,lp,cb", "Lab 10 uses the supply, the MFA-2001, the lamp and the capacitor box");
// the knobs of the PeakTech 3275: ×0.1 nF, ×1 nF, ×10 nF, ×100 nF, ×1 µF
ok(near(S.cbValue({ cb: { d: [0, 0, 0, 8, 3] } }), 3.8e-6, 1e-12), "3.8 µF = 8 × 100 nF + 3 × 1 µF");
ok(near(S.cbValue({ cb: { d: [5, 4, 3, 2, 1] } }), 1.2345e-6, 1e-12), "all five knobs add up");

// no capacitor: the manual's lamp on 225 V (P ≈ 33.5 W, Q ≈ 64.4 var, I ≈ 0.33 A, PF ≈ 0.46)
let m = read(K.stateFor(L0, {}, false));
ok(near(m.v, 225, 0.01) && near(m.i, 0.33, 0.01) && near(m.p, 33.5, 0.2) && near(m.pf, 0.46, 0.015), "no capacitor: 225 V, ≈0.33 A, ≈33.5 W, PF ≈ 0.45");
// the pre-lab: C for PF = 1 from Q = 64.4 var is 3.37 µF
ok(near(64.4 / (225 * 225 * 2 * Math.PI * 60) * 1e6, 3.37, 0.01), "pre-lab: C = Q / (ω V²) = 3.37 µF");
const sweep = p.tables[0].rows.map((r) => ({ c: r.c, m: read(K.stateFor(K.layoutOf(e, r.L, p), r.set, false)) }));
const best = sweep.reduce((a, b) => (b.m.pf > a.m.pf ? b : a));
ok(best.m.pf > 0.88 && best.m.pf < 0.95 && best.c >= 3 && best.c <= 4.2, "a real lamp: PF tops out near 0.9 around 3–4 µF, never 1");
const ps = sweep.map((x) => x.m.p);
ok(Math.max(...ps) - Math.min(...ps) > 0.5 && ps.every((x) => near(x, 33.5, 1.2)), "P is not constant: it wanders ±3 % around 33.5 W");
const iMin = sweep.reduce((a, b) => (b.m.i < a.m.i ? b : a));
ok(iMin.c >= 3 && iMin.c <= 4 && sweep.find((x) => x.c === 6).m.i > iMin.m.i * 1.5, "the line current is lowest near the best capacitor and grows beyond it");
ok(sweep.find((x) => x.c === 1).m.i < sweep[0].m.i, "a capacitor lowers the line current at first");

// the control panel: breaker, key
let st = K.stateFor(L1, {}, false); st.inst.mn.brk = false; ok(read(st) === null, "breaker down: nothing reaches the meter");
st = K.stateFor(L1, {}, false); st.inst.mn.on = false; ok(read(st) === null, "key not turned to ON: no supply");
// wiring mistakes show on the meter
st = K.stateFor(L1, {}, false); st.leads = st.leads.filter((l) => l[0] !== "lp.a" && l[0] !== "lp.b"); m = read(st);
ok(m.p < 0.01 && m.i > 0.05, "lamp not connected: no real power, only the capacitor's reactive current");
st = K.stateFor(L1, {}, false); st.leads = st.leads.filter((l) => l[0] !== "mn.N"); ok(read(st).v < 1, "N not connected to the meter: no voltage across L1–N");
st = K.stateFor(L1, {}, false); st.leads = st.leads.filter((l) => l[0] !== "pm.1'"); ok(read(st).i < 1e-6, "meter output not connected: no current");
// the lamp's lit only when it takes real power
st = K.stateFor(L0, {}, false); ok(read(st).p > 5, "lamp lit with the supply on");
console.log(bad ? bad + " of " + n + " checks FAILED" : "power factor lab: " + n + " checks passed");
process.exit(bad ? 1 : 0);
