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

// no capacitor: the numbers of the pre-lab (220 V, I = 0.338 A, P = 26 W, PF = 0.35)
let m = read(K.stateFor(L0, {}, false));
ok(near(m.v, 220, 0.01) && near(m.i, 0.338, 0.001) && near(m.p, 26, 0.1) && near(m.pf, 0.35, 0.005), "no capacitor: 220 V, 0.338 A, 26 W, PF 0.35");
// the best capacitor is 3.82 µF: the current is lowest and PF is 1; P does not change
const sweep = p.tables[0].rows.map((r) => ({ c: r.c, m: read(K.stateFor(K.layoutOf(e, r.L, p), r.set, false)) }));
const best = sweep.reduce((a, b) => (b.m.pf > a.m.pf ? b : a));
ok(best.c === 3.8 && best.m.pf > 0.999, "PF is highest (≈ 1) at 3.8 µF");
ok(sweep.every((x) => near(x.m.p, 26, 0.1)), "the real power does not change with the capacitor");
ok(sweep.every((x) => x.m.i >= best.m.i - 1e-9), "the line current is lowest at the best capacitor");
ok(sweep.find((x) => x.c === 6).m.q < 0 && sweep.find((x) => x.c === 1).m.q > 0, "below the best C the load is inductive, above it capacitive");

// the control panel: breaker, key
let st = K.stateFor(L1, {}, false); st.inst.mn.brk = false; ok(read(st) === null, "breaker down: nothing reaches the meter");
st = K.stateFor(L1, {}, false); st.inst.mn.on = false; ok(read(st) === null, "key not turned to ON: no supply");
// wiring mistakes show on the meter
st = K.stateFor(L1, {}, false); st.leads = st.leads.filter((l) => l[0] !== "lp.a" && l[0] !== "lp.b"); m = read(st);
ok(m.p < 0.01, "lamp not connected: no real power, only the capacitor's reactive current");
st = K.stateFor(L1, {}, false); st.leads = st.leads.filter((l) => l[0] !== "mn.N"); ok(read(st).v < 1, "N not connected to the meter: no voltage across L1–N");
st = K.stateFor(L1, {}, false); st.leads = st.leads.filter((l) => l[0] !== "pm.1'"); ok(read(st).i < 1e-6, "meter output not connected: no current");
// the lamp's lit only when it takes real power
st = K.stateFor(L0, {}, false); ok(read(st).p > 5, "lamp lit with the supply on");
console.log(bad ? bad + " of " + n + " checks FAILED" : "power factor lab: " + n + " checks passed");
process.exit(bad ? 1 : 0);
