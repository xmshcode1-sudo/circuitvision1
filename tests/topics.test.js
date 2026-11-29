/* Topic generators (topics*.js): every problem must be well formed, and for the generators that carry their raw
   parameters (p.chk) the stated answer is re-derived here by an INDEPENDENT method (nodal solve, loop equations,
   numerical integration, complex arithmetic), not by the formula the generator itself used. */
const path = require("path"), R = path.join(__dirname, "..");
globalThis.window = globalThis;
["topics.js", "topics-c1.js", "topics-c2.js", "feedback.js"].forEach((f) => require(path.join(R, f)));
const CV = globalThis.CV, T = CV.topics;
let fail = 0, checks = 0;
const bad = (m) => { fail++; if (fail < 40) console.error("✗ " + m); };
const near = (a, b, rel) => Math.abs(a - b) <= (rel || 1e-6) * Math.abs(b) + 1e-9;

/* ---------- small independent solvers ---------- */
function gauss(A, b) {                       // real linear system
  const n = b.length, M = A.map((r, i) => r.concat([b[i]]));
  for (let k = 0; k < n; k++) { let p = k; for (let i = k + 1; i < n; i++) if (Math.abs(M[i][k]) > Math.abs(M[p][k])) p = i; [M[k], M[p]] = [M[p], M[k]]; for (let i = k + 1; i < n; i++) { const f = M[i][k] / M[k][k]; for (let j = k; j <= n; j++) M[i][j] -= f * M[k][j]; } }
  const x = new Array(n).fill(0); for (let i = n - 1; i >= 0; i--) { let s = M[i][n]; for (let j = i + 1; j < n; j++) s -= M[i][j] * x[j]; x[i] = s / M[i][i]; } return x;
}
/* nodal analysis: nodes 1..n (0 = ground); res = [a, b, R]; inj = [node, amps into node] */
function nodal(n, res, inj) {
  const G = Array.from({ length: n }, () => new Array(n).fill(0)), I = new Array(n).fill(0);
  res.forEach(([a, b, r]) => { const g = 1 / r; if (a) G[a - 1][a - 1] += g; if (b) G[b - 1][b - 1] += g; if (a && b) { G[a - 1][b - 1] -= g; G[b - 1][a - 1] -= g; } });
  inj.forEach(([nd, i]) => { I[nd - 1] += i; });
  return gauss(G, I);
}
const C = { add: (a, b) => ({ re: a.re + b.re, im: a.im + b.im }), mul: (a, b) => ({ re: a.re * b.re - a.im * b.im, im: a.re * b.im + a.im * b.re }), div: (a, b) => { const d = b.re * b.re + b.im * b.im; return { re: (a.re * b.re + a.im * b.im) / d, im: (a.im * b.re - a.re * b.im) / d }; }, abs: (a) => Math.hypot(a.re, a.im), pol: (m, d) => ({ re: m * Math.cos(d * Math.PI / 180), im: m * Math.sin(d * Math.PI / 180) }), sub: (a, b) => ({ re: a.re - b.re, im: a.im - b.im }) };
function gaussC(A, b) {                      // complex linear system
  const n = b.length, M = A.map((r, i) => r.concat([b[i]]));
  for (let k = 0; k < n; k++) { let p = k; for (let i = k + 1; i < n; i++) if (C.abs(M[i][k]) > C.abs(M[p][k])) p = i; [M[k], M[p]] = [M[p], M[k]]; for (let i = k + 1; i < n; i++) { const f = C.div(M[i][k], M[k][k]); for (let j = k; j <= n; j++) M[i][j] = C.sub(M[i][j], C.mul(f, M[k][j])); } }
  const x = new Array(n); for (let i = n - 1; i >= 0; i--) { let s = M[i][n]; for (let j = i + 1; j < n; j++) s = C.sub(s, C.mul(M[i][j], x[j])); x[i] = C.div(s, M[i][i]); } return x;
}
function rk4(f, y0, t1, steps) { let y = y0, h = t1 / steps, t = 0; for (let i = 0; i < steps; i++) { const k1 = f(t, y), k2 = f(t + h / 2, y + h * k1 / 2), k3 = f(t + h / 2, y + h * k2 / 2), k4 = f(t + h, y + h * k3); y += h * (k1 + 2 * k2 + 2 * k3 + k4) / 6; t += h; } return y; }

/* ---------- oracles by chk.kind: return the value the problem should have ---------- */
const oracle = {
  vdivL: (c) => nodal(1, [[1, 0, c.r1], [1, 0, c.r2], [1, 0, c.rl]], [[1, c.Vs / c.r1]])[0],
  thev: (c, p) => {
    const open = (rl) => nodal(1, [[1, 0, c.r1], [1, 0, c.r2], [1, 0, rl]], [[1, c.Vs / c.r1]])[0];
    if (c.mode === "Vth") return open(1e12);
    if (c.mode === "Rth") return nodal(1, [[1, 0, c.r1], [1, 0, c.r2]], [[1, 1]])[0];     // test current 1 A, source off
    if (c.mode === "In") return open(1e-9) / 1e-9;
    return open(c.RL) / c.RL;
  },
  sup: (c) => { const v = (V, I) => nodal(1, [[1, 0, c.r1], [1, 0, c.r2]], [[1, V / c.r1 + I]])[0]; return c.which === "V" ? v(c.V1, 0) : c.which === "I" ? v(0, c.I2) : v(c.V1, c.I2); },
  node2: (c) => nodal(2, [[1, 0, c.r1], [1, 0, c.r2], [1, 2, c.r3], [2, 0, c.r4]], [[1, c.Vs / c.r1], [2, c.Is]])[c.which],
  mesh2: (c) => { const X = nodal(1, [[1, 0, c.r1], [1, 0, c.r2], [1, 0, c.r3]], [[1, c.V1 / c.r1 + c.V2 / c.r3]])[0]; return c.which === 0 ? (c.V1 - X) / c.r1 : (X - c.V2) / c.r3; },
  seriespar: (c) => {
    const r = c.r, nets = [[[1, 2, r[0]], [2, 0, r[1]], [2, 0, r[2]]], [[1, 2, r[0]], [2, 0, r[1]], [1, 0, r[2]]], [[1, 2, r[0]], [1, 2, r[1]], [2, 0, r[2]], [2, 0, r[3]]], [[1, 2, r[0]], [2, 0, r[1]], [2, 3, r[2]], [3, 0, r[3]]]];
    const n = c.k === 3 ? 3 : 2; return nodal(n, nets[c.k], [[1, 1]])[0];
  },
  zmag: (c) => Math.sqrt(c.Rr * c.Rr + c.X * c.X),
  acI: (c) => { const I = C.div(C.pol(c.Vm, c.th), { re: c.Rr, im: c.X }); return c.mag ? C.abs(I) : Math.atan2(I.im, I.re) * 180 / Math.PI; },
  dy: (c) => {                                                        // the Y must present the same resistance between every pair of terminals
    const dAB = 1 / (1 / c.ab + 1 / (c.bc + c.ca)), dBC = 1 / (1 / c.bc + 1 / (c.ab + c.ca)), dCA = 1 / (1 / c.ca + 1 / (c.ab + c.bc));
    if (!near(dAB, c.Ra + c.Rb, 1e-9) || !near(dBC, c.Rb + c.Rc, 1e-9) || !near(dCA, c.Rc + c.Ra, 1e-9)) return NaN;
    return c.w === "a" ? c.Ra : c.w === "b" ? c.Rb : c.Rc;
  },
  yd: (c) => { const dAB = 1 / (1 / c.ab + 1 / (c.bc + c.ca)); return near(dAB, c.Ra + c.Rb, 1e-6) ? c.ab : NaN; },
  roots: (c) => { const a = 1 / (c.R * c.C), q = 1 / (c.L * c.C), d = Math.sqrt(a * a / 4 * 4 - 4 * q) / 2 * 1; const s1 = (-a + Math.sqrt(a * a - 4 * q)) / 2, s2 = (-a - Math.sqrt(a * a - 4 * q)) / 2; return c.which ? s1 : s2; },
  linx: (c) => { const jw = (x) => ({ re: 0, im: c.w * x }); const A = [[{ re: c.R1, im: c.w * c.L1 }, jw(c.M)], [jw(c.M), { re: c.R2 + c.ZL, im: c.w * c.L2 }]]; const x = gaussC(A, [{ re: 1, im: 0 }, { re: 0, im: 0 }]); return C.div({ re: 1, im: 0 }, x[0]); },
  tpgain: (c) => { const m = c.m, x = gauss([[m.z11, m.z12, -1, 0], [m.z21, m.z22, 0, -1], [0, 0, 1, 0], [0, c.RL, 0, 1]], [0, 0, 1, 0]); /* unknowns i1 i2 v1 v2, with v1 = 1 */ return x[3]; },
  tpzin: (c) => { const m = c.m, x = gauss([[m.z11, m.z12, -1, 0], [m.z21, m.z22, 0, -1], [0, 0, 1, 0], [0, c.RL, 0, 1]], [0, 0, 1, 0]); return 1 / x[0]; },
  unbal: (c) => { const s = C.add(C.add(C.pol(c.V / c.ra, 0), C.pol(c.V / c.rb, -120)), C.pol(c.V / c.rc, 120)); return C.abs(s); },
  ode: (c) => {
    if (c.kk === "rcstep") return rk4((t, v) => (c.Vs - v) / (c.R * c.C), 0, c.t, 4000);
    if (c.kk === "rcnat") return rk4((t, v) => -v / (c.R * c.C), c.V0, c.t, 4000);
    if (c.kk === "rlnat") return rk4((t, i) => -c.R * i / c.L, c.I0, c.t, 4000);
    return rk4((t, i) => (c.Vs - c.R * i) / c.L, 0, c.t, 4000);
  }
};


const D2 = Math.PI / 180, cpol = (m, d) => C.pol(m, d);
Object.assign(oracle, {
  bridge: (c) => {
    // nodes: 1 = a (1 A in), 2 = top middle, 3 = bottom middle, ground = b
    const res = [[1, 2, c.r1], [1, 3, c.r2], [2, 0, c.r3], [3, 0, c.rx], [2, 3, c.r5]];
    const v = nodal(3, res, [[1, 1]]);
    if (c.mode === "req") return v[0];
    return Math.abs(v[1] - v[2]) < 1e-9 ? c.rx : NaN;                      // balanced ⇒ no voltage across R5
  },
  cdiv: (c) => { const v = c.Is / c.r.reduce((s, r) => s + 1 / r, 0); return v / c.r[c.k]; },
  acdiv: (c) => { const w = 2 * Math.PI * c.f, ZC = { re: 0, im: -1 / (w * c.Cf) }, I = C.div({ re: c.Vm, im: 0 }, C.add({ re: c.Rr, im: 0 }, ZC)), V = C.mul(I, ZC); return c.asked ? C.abs(V) : Math.atan2(V.im, V.re) / D2; },
  parz: (c) => { const Y = C.add({ re: 1 / c.Rr, im: 0 }, { re: 0, im: (c.cap ? 1 : -1) / c.X }); return 1 / C.abs(Y); },
  pfc: (c) => {                      // find the capacitor's reactive power by bisection on the resulting power factor
    const w = 2 * Math.PI * c.f, Q1 = c.P * Math.tan(Math.acos(c.p1)), pf = (Qc) => c.P / Math.hypot(c.P, Q1 - Qc);
    let lo = 0, hi = Q1; for (let i = 0; i < 200; i++) { const m = (lo + hi) / 2; if (pf(m) < c.p2) lo = m; else hi = m; }
    const Qc = (lo + hi) / 2; return c.ask ? Qc : Qc / (w * c.V * c.V);
  },
  mpt: (c) => {
    const pw = (RL) => c.Vth * c.Vth * RL / Math.pow(c.Rth + RL, 2);
    if (c.mode === "pk") return pw(c.RL);
    let best = 0, bp = 0; for (let RL = c.Rth * 0.01; RL < c.Rth * 20; RL += c.Rth * 0.0005) { const p = pw(RL); if (p > bp) { bp = p; best = RL; } }
    return c.mode === "RL" ? best : bp;
  },
  rmsmix: (c) => { let s = 0; const n = 200000; for (let i = 0; i < n; i++) { const v = c.Vd + c.Vm * Math.cos(2 * Math.PI * (i + 0.5) / n); s += v * v; } return Math.sqrt(s / n); },
  pq: (c) => {
    const n = 200000; let s = 0; for (let i = 0; i < n; i++) { const th = 2 * Math.PI * (i + 0.5) / n; s += c.Vm * Math.cos(th + c.tv * D2) * c.Im * Math.cos(th + c.ti * D2); }
    const P = s / n; if (c.ask === "P") return P;
    const S = 0.5 * c.Vm * c.Im; return Math.sign(c.tv - c.ti) * Math.sqrt(S * S - P * P);
  },
  taueq: (c) => (c.r1 + nodal(1, [[1, 0, c.r2], [1, 0, c.r3]], [[1, 1]])[0]) * c.C,
  swinit: (c) => { const V0 = nodal(1, [[1, 0, c.r1], [1, 0, c.r2]], [[1, c.Vs / c.r1]])[0]; return rk4((t, v) => -v / (c.r2 * c.C), V0, c.t, 4000); },
  gen: (c) => {
    const f = (t, x) => (c.xf - x) / c.tau;
    if (c.mode === "x") return rk4(f, c.x0, c.t, 4000);
    // time to reach xt: bisection on the integrated response
    let lo = 0, hi = 20 * c.tau; for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; const xm = rk4(f, c.x0, m, 2000); if ((xm - c.xt) * (c.xf - c.x0) < 0) lo = m; else hi = m; } return (lo + hi) / 2;
  },
  wdiss: (c) => { const R0 = 100, tau = R0 * c.C; let w = 0; const n = 400000, T = 12 * tau; for (let i = 0; i < n; i++) { const t = (i + 0.5) * T / n, v = c.V0 * Math.exp(-t / tau); w += v * v / R0 * T / n; } return w; },
  wd: (c) => { const a = 1 / (2 * c.R * c.C), q = 1 / (c.L * c.C), disc = a * a - q; return disc < 0 ? Math.sqrt(-disc) : NaN; },
  yy: (c) => c.V / Math.hypot(c.Zr, c.Zx),
  yd3: (c) => {
    const Z = { re: c.Rr, im: c.X }, Va = cpol(c.V, 0), Vb = cpol(c.V, -120), Vc = cpol(c.V, 120);
    const Vab = C.sub(Va, Vb), Vca = C.sub(Vc, Va), Iab = C.div(Vab, Z), Ica = C.div(Vca, Z), Ia = C.sub(Iab, Ica);
    return c.ask ? C.abs(Iab) : C.abs(Ia);
  },
  ang: (c) => { const Va = cpol(1, c.th), Vb = cpol(1, c.th + (c.abc ? -120 : 120)); const d = c.ask === "ab" ? C.sub(Va, Vb) : Vb; return Math.atan2(d.im, d.re) / D2; },
  bp: (c) => {
    // −3 dB points of |H| = R / |R + j(ωL − 1/ωC)|: find them by scanning, not by the closed formula
    const H = (w) => c.R / Math.hypot(c.R, w * c.L - 1 / (w * c.C)), w0 = 1 / Math.sqrt(c.L * c.C), tgt = 1 / Math.SQRT2;
    const root = (lo, hi, inc) => { for (let i = 0; i < 200; i++) { const m = (lo + hi) / 2; if ((H(m) < tgt) === inc) lo = m; else hi = m; } return (lo + hi) / 2; };
    return c.hi ? root(w0, w0 * 100, false) : root(w0 / 100, w0, true);
  },
  parbw: (c) => {
    const w0 = 1 / Math.sqrt(c.L * c.C), Y = (w) => Math.hypot(1 / c.R, w * c.C - 1 / (w * c.L)), lim = Math.SQRT2 / c.R;
    const root = (lo, hi, above) => { for (let i = 0; i < 200; i++) { const m = (lo + hi) / 2; if ((Y(m) > lim) === above) hi = m; else lo = m; } return (lo + hi) / 2; };
    const w2 = root(w0, w0 * 100, true), w1 = root(w0 / 100, w0, false), bw = w2 - w1;
    return c.ask === "Q" ? w0 / bw : bw;
  },
  serq: (c) => {
    const w0 = 1 / Math.sqrt(c.L * c.C), H = (w) => c.R / Math.hypot(c.R, w * c.L - 1 / (w * c.C)), tgt = 1 / Math.SQRT2;
    const root = (lo, hi, inc) => { for (let i = 0; i < 200; i++) { const m = (lo + hi) / 2; if ((H(m) < tgt) === inc) lo = m; else hi = m; } return (lo + hi) / 2; };
    const bw = root(w0, w0 * 100, false) - root(w0 / 100, w0, true);
    return c.ask === "Q" ? w0 / bw : bw;
  },
  tee: (c) => {   // drive each port with 1 A (the other open): the node voltages ARE the z parameters
    const res = [[1, 3, c.Ra], [2, 3, c.Rb], [3, 0, c.Rc]], d1 = nodal(3, res, [[1, 1]]), d2 = nodal(3, res, [[2, 1]]);
    return [d1[0], d2[0], d2[1]][c.ix];
  },
  pi: (c) => {    // z from two nodal solves, then y = z⁻¹
    const res = [[1, 0, c.Ra], [2, 0, c.Rb], [1, 2, c.Rc]], d1 = nodal(2, res, [[1, 1]]), d2 = nodal(2, res, [[2, 1]]), z11 = d1[0], z21 = d1[1], z12 = d2[0], z22 = d2[1], det = z11 * z22 - z12 * z21;
    return [z22 / det, -z12 / det, z11 / det][c.ix];
  },
  z2y: (c) => { const m = c.m, d = m.z11 * m.z22 - m.z12 * m.z21; return { y11: m.z22 / d, y12: -m.z12 / d, y21: -m.z21 / d, y22: m.z11 / d }[c.ix]; },
  z2h: (c) => { const m = c.m; const out = {}; { // h11,h21: v2 = 0 → solve i2 from the second equation
      const i1 = 1, i2 = -m.z21 * i1 / m.z22, v1 = m.z11 * i1 + m.z12 * i2; out.h11 = v1 / i1; out.h21 = i2 / i1; }
    { // h12,h22: i1 = 0, v2 = 1
      const i2 = 1 / m.z22, v1 = m.z12 * i2; out.h12 = v1 / 1; out.h22 = i2 / 1; }
    return out[c.ix]; }
});

/* ---------- 1. every generator: well formed ---------- */
const list = T.list(), U = T.UNITS;
if (list.length < 90) bad("only " + list.length + " generators");
const chapters = new Set(T.CHAPTERS.map((c) => c.id));
list.forEach((g) => {
  if (!chapters.has(g.ch)) bad(g.id + ": unknown chapter " + g.ch);
  let made = 0, withChk = 0;
  for (let s = 1; s <= 120; s++) {
    const p = T.generate({ seed: s * 977, id: g.id });
    if (!p) continue;
    made++; checks++;
    const txt = JSON.stringify(p);
    if (/NaN|undefined|Infinity|\[object/.test(txt)) { bad(g.id + " seed " + s + ": bad text " + (txt.match(/.{0,30}(NaN|undefined|Infinity|\[object).{0,20}/) || [""])[0]); break; }
    if (p.fig && (!/^<svg/.test(p.fig) || /NaN/.test(p.fig))) bad(g.id + ": broken figure");
    if (!/[؀-ۿ]/.test(p.html)) bad(g.id + ": statement is not Arabic");
    if (!p.steps.length && p.ans.kind === "num") bad(g.id + ": numeric problem without a worked solution");
    if (!p.hints.length) bad(g.id + ": no hint");
    const a = p.ans;
    if (a.kind === "num") {
      if (!U[a.u]) bad(g.id + ": unit set " + a.u + " missing");
      else if (a.def && !U[a.u].some((u) => u.l === a.def)) bad(g.id + ": default unit " + a.def + " not in " + a.u);
      p.wrong.forEach((w) => { if (near(w.value, a.v, 0.011)) bad(g.id + " seed " + s + ": a 'wrong' answer equals the right one"); if (!w.why || !w.type) bad(g.id + ": wrong answer without explanation"); });
      // feedback: the right answer (typed in the default unit) is accepted, each listed mistake is named
      const unit = U[a.u].find((u) => u.l === a.def) || U[a.u].find((u) => u.f === 1);
      const typed = String(a.v / unit.f);
      const r = CV.feedback.evaluateNumber({ answer: a.v, tol: 0.01, diagnose: p.wrong }, typed, unit.f);
      if (r.status !== "correct") bad(g.id + " seed " + s + ": own answer rejected (" + typed + " " + unit.l + " vs " + a.v + ")");
      p.wrong.forEach((w) => { const q = CV.feedback.evaluateNumber({ answer: a.v, tol: 0.01, diagnose: p.wrong }, String(w.value), 1); if (q.status !== "wrong") bad(g.id + ": wrong answer " + w.value + " accepted"); });
    } else if (a.kind === "ph") {
      if (!U[a.u]) bad(g.id + ": unit set " + a.u + " missing");
      const r = CV.feedback.evaluatePhasor({ answer: a.z, tol: 0.01, diagnose: p.wrong }, { z: a.z, form: "rect" });
      if (r.status !== "correct") bad(g.id + ": own phasor answer rejected");
    } else if (a.kind === "choice") {
      if (a.options.filter((o) => o.correct).length !== 1) bad(g.id + ": choice needs exactly one correct option");
      if (new Set(a.options.map((o) => o.t)).size !== a.options.length) bad(g.id + ": duplicate options");
      a.options.forEach((o) => { if (!o.why) bad(g.id + ": option without explanation"); });
    }
    // determinism: the same seed gives the same problem
    if (s <= 3 && JSON.stringify(T.generate({ seed: s * 977, id: g.id }).html) !== JSON.stringify(p.html)) bad(g.id + ": not deterministic");
    // independent re-derivation
    if (p.chk) {
      withChk++;
      const f = oracle[p.chk.kind];
      if (!f) { bad(g.id + ": no oracle for " + p.chk.kind); continue; }
      const exp = f(p.chk, p);
      if (a.kind === "ph") { if (!(near(a.z.re, exp.re, 1e-6) && near(a.z.im, exp.im, 1e-6))) bad(g.id + " seed " + s + ": phasor " + JSON.stringify(a.z) + " ≠ " + JSON.stringify(exp)); }
      else if (!(near(a.v, exp, 1e-4) || (Math.abs(a.v) < 1e-9 && Math.abs(exp) < 1e-9))) bad(g.id + " seed " + s + " (" + p.chk.kind + "): answer " + a.v + " ≠ independent " + exp);
    }
  }
  if (made < 100) bad(g.id + ": produced only " + made + "/120 problems");
});

/* ---------- 2. the whole bank: spread over levels and chapters ---------- */
T.CHAPTERS.forEach((c) => {
  const lv = [1, 2, 3].map((l) => list.filter((g) => g.ch === c.id && g.lv === l).length);
  if (list.filter((g) => g.ch === c.id).length < 5) bad(c.id + ": fewer than 5 topics");
  if (lv.filter((n) => n > 0).length < 2) bad(c.id + ": only one difficulty level");
  for (let l = 1; l <= 3; l++) if (lv[l - 1] && !T.generate({ ch: c.id, lv: l })) bad(c.id + " level " + l + ": generate() returned nothing");
});
// every chapter's random draw returns something and varies
T.CHAPTERS.forEach((c) => { const seen = new Set(); for (let s = 1; s <= 40; s++) { const p = T.generate({ ch: c.id, seed: s * 31 }); if (p) seen.add(p.html); } if (seen.size < 25) bad(c.id + ": only " + seen.size + " distinct problems in 40 draws"); });

console.log(checks + " generated problems checked, " + list.length + " generators, " + (fail ? fail + " FAILED" : "all ok"));
process.exit(fail ? 1 : 0);
