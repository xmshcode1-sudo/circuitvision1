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

// no capacitor: the lab's measurements on 230 V (I ≈ 0.33 A, P ≈ 32.9 W, PF ≈ 0.45, so Q ≈ 68.4 var)
let m = read(K.stateFor(L0, {}, false));
ok(near(m.v, 230, 0.01) && near(m.i, 0.33, 0.01) && near(m.p, 32.9, 0.2) && near(m.pf, 0.45, 0.03), "no capacitor: 230 V, ≈0.33 A, ≈32.9 W, PF ≈ 0.45");
ok(near(68.4 / (230 * 230 * 2 * Math.PI * 60) * 1e6, 3.43, 0.01), "pre-lab: C = Q / (ω V²) = 3.43 µF");
const sweep = p.tables[0].rows.map((r) => ({ c: r.c, m: read(K.stateFor(K.layoutOf(e, r.L, p), r.set, false)) }));
const best = sweep.reduce((a, b) => (b.m.pf > a.m.pf ? b : a));
ok(best.m.pf > 0.94 && best.m.pf < 0.99 && best.c >= 3 && best.c <= 3.8, "a real lamp: PF tops out near 0.97 around 3.2–3.6 µF, never 1");
const ps = sweep.map((x) => x.m.p);
ok(ps.every((x, i) => i === 0 || x < ps[i - 1]) && near(ps[ps.length - 1], 29.9, 0.3), "P is not constant: it drifts down from 32.9 W to ≈ 29.9 W as C goes up to 6 µF");
const iMin = sweep.reduce((a, b) => (b.m.i < a.m.i ? b : a));
ok(iMin.c >= 3 && iMin.c <= 4 && near(iMin.m.i, 0.14, 0.01) && near(sweep.find((x) => x.c === 6).m.i, 0.27, 0.02), "the line current is lowest (≈ 0.14 A) near 3.4 µF and reaches ≈ 0.27 A at 6 µF");
ok(near(sweep.find((x) => x.c === 1).m.i, 0.25, 0.015) && near(sweep.find((x) => x.c === 1).m.pf, 0.58, 0.04), "1 µF: ≈ 0.25 A, PF ≈ 0.58");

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
