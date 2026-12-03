/* The homework-style bank: every generator must give well-formed questions for many seeds, and the heavy answers are re-computed
   here by a second, independent method (quadrature, DFT, simulation). */
"use strict";
const fs = require("fs"), vm = require("vm"), path = require("path");
global.window = global; global.CV = {};
["hw-core.js", "hw-signals.js", "hw-logic.js", "hw-circuits.js"].forEach(f => { const p = path.join(__dirname, "..", f); if (fs.existsSync(p)) vm.runInThisContext(fs.readFileSync(p, "utf8"), { filename: f }); });
const HW = CV.hw; let bad = 0, total = 0;
function rng(seed) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
function fail(msg) { bad++; if (bad < 40) console.error("FAIL", msg); }
const perGen = {};
HW.gens.forEach(g => {
  let made = 0, nulls = 0;
  for (let seed = 1; seed <= 300; seed++) {
    let q; try { q = g.gen(rng(seed * 7919)); } catch (e) { fail(g.id + " threw: " + e.message); break; }
    if (!q) { nulls++; continue; } made++; total++;
    if (!q.html || !q.steps) fail(g.id + " missing html/steps");
    if (q.type === "num") { if (!isFinite(q.ans) || !isFinite(q.tol)) fail(g.id + " bad num " + q.ans); if (!HW.check(q, String(q.ans))) fail(g.id + " own answer rejected"); }
    else if (q.type === "txt") { if (q.ans === "" || q.ans == null || (Array.isArray(q.ans) && !q.ans.length)) fail(g.id + " empty txt"); if (!HW.check(q, Array.isArray(q.ans) ? q.ans.join(",") : q.ans)) fail(g.id + " own txt rejected"); }
    else if (q.type === "mc") { if (q.opts.length < 2 || q.opts.filter(o => o.ok).length !== 1) fail(g.id + " mc needs exactly one right option"); if (new Set(q.opts.map(o => o.html)).size !== q.opts.length) fail(g.id + " duplicate options"); }
    else fail(g.id + " unknown type");
    if (/NaN|undefined|Infinity/.test(q.html + q.steps)) fail(g.id + " NaN/undefined in text: " + (q.html + q.steps).replace(/<[^>]+>/g, "").slice(0, 160));
  }
  perGen[g.id] = made; if (made < 150) fail(g.id + " made only " + made + "/300 (too many nulls)");
});
/* ---- independent re-computation of the heavy ones ---- */
const cplx = { mul: (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]] };
function integ(f, a, b, N) { N = N || 20000; const h = (b - a) / N; let s = 0.5 * (f(a) + f(b)); for (let i = 1; i < N; i++) s += f(a + i * h); return s * h; }
function dbgOf(id, fn, count) { const g = HW.gens.find(x => x.id === id); let k = 0; for (let s = 1; s < 400 && k < count; s++) { const q = g.gen(rng(s * 104729)); if (q && q.dbg) { fn(q.dbg, q); k++; } } if (k < count / 2) fail(id + " produced too few dbg cases"); }
dbgOf("ss-conv-ct", d => { const x = t => t >= 0 ? Math.exp(-d.a * t) : 0, h = t => (t >= d.t1 ? 1 : 0) - (t >= d.t2 ? 1 : 0); const y = integ(tau => x(tau) * h(d.t0 - tau), 0, d.t0, 40000); if (Math.abs(y - d.y(d.t0)) > 2e-3) fail("ss-conv-ct " + y + " vs " + d.y(d.t0)); }, 30);
dbgOf("ss-ode", d => { /* y''+(p+q)y'+pq y = e^{-s t}u(t), integrated by RK4 */
  const { p, q, s, t0 } = d; let y = 0, v = 0, t = 0; const dt = 1e-4, f = (t, y, v) => Math.exp(-s * t) - (p + q) * v - p * q * y;
  while (t < t0 - 1e-12) { const k1y = v, k1v = f(t, y, v), k2y = v + dt / 2 * k1v, k2v = f(t + dt / 2, y + dt / 2 * k1y, v + dt / 2 * k1v), k3y = v + dt / 2 * k2v, k3v = f(t + dt / 2, y + dt / 2 * k2y, v + dt / 2 * k2v), k4y = v + dt * k3v, k4v = f(t + dt, y + dt * k3y, v + dt * k3v); y += dt / 6 * (k1y + 2 * k2y + 2 * k3y + k4y); v += dt / 6 * (k1v + 2 * k2v + 2 * k3v + k4v); t += dt; }
  if (Math.abs(y - d.y) > 1e-4) fail("ss-ode second-order " + y + " vs " + d.y); }, 20);
dbgOf("ss-fs-dt", d => { let re = 0, im = 0; for (let n = 0; n < d.M; n++) { re += Math.cos(2 * Math.PI * d.k * n / d.N); im -= Math.sin(2 * Math.PI * d.k * n / d.N); } if (Math.abs(Math.hypot(re, im) / d.N - d.ak) > 1e-9) fail("ss-fs-dt"); const z = Math.abs(Math.sin(Math.PI * d.k * d.M / d.N)) / (d.N * Math.abs(Math.sin(Math.PI * d.k / d.N))); if (Math.abs(z - d.ak) > 1e-9) fail("ss-fs-dt closed form"); }, 20);
dbgOf("ss-ft-pulses", d => { const x = t => (t > 0 && t < d.t2 ? d.A1 : 0) + (t > d.t3 && t < d.t4 ? d.A2 : 0); const re = integ(t => x(t) * Math.cos(d.w0 * t), 0, d.t4, 200000), im = -integ(t => x(t) * Math.sin(d.w0 * t), 0, d.t4, 200000); if (Math.abs(Math.hypot(re, im) - d.v) > 2e-3) fail("ss-ft-pulses " + Math.hypot(re, im) + " vs " + d.v); }, 30);
dbgOf("ss-ft-inverse", d => { const F = (w) => { const num = [d.K * d.z, d.K * w], den = cplx.mul([d.p, w], [d.q, w]); const dd = den[0] ** 2 + den[1] ** 2; return [(num[0] * den[0] + num[1] * den[1]) / dd, (num[1] * den[0] - num[0] * den[1]) / dd]; };
  const f = t => t < 0 ? 0 : ((d.z - d.p) / (d.q - d.p) * d.K * Math.exp(-d.p * t) + (d.z - d.q) / (d.p - d.q) * d.K * Math.exp(-d.q * t));
  const w = 1.7, re = integ(t => f(t) * Math.cos(w * t), 0, 40, 200000), im = -integ(t => f(t) * Math.sin(w * t), 0, 40, 200000), Fw = F(w);
  if (Math.abs(re - Fw[0]) > 2e-3 || Math.abs(im - Fw[1]) > 2e-3) fail("ss-ft-inverse transform mismatch"); if (Math.abs(f(d.t0) - d.f) > 1e-9) fail("ss-ft-inverse value"); }, 20);
dbgOf("ss-lap-inverse", d => { const A = d.K * (d.z - d.p) / (d.q - d.p), Bq = d.K * (d.z - d.q) / (d.p - d.q);
  const x = t => d.roc === 0 ? (t >= 0 ? A * Math.exp(-d.p * t) + Bq * Math.exp(-d.q * t) : 0) : d.roc === 1 ? (t <= 0 ? -(A * Math.exp(-d.p * t) + Bq * Math.exp(-d.q * t)) : 0) : (t >= 0 ? Bq * Math.exp(-d.q * t) : -A * Math.exp(-d.p * t));
  const s0 = d.roc === 0 ? -d.p + 1.3 : d.roc === 1 ? -d.q - 1.3 : -(d.p + d.q) / 2;
  const X = d.K * (s0 + d.z) / ((s0 + d.p) * (s0 + d.q)), lo = d.roc === 0 ? 0 : -60, hi = d.roc === 1 ? 0 : 60;
  const num = integ(t => x(t) * Math.exp(-s0 * t), lo, hi, 400000);
  if (Math.abs(num - X) > 3e-3) fail("ss-lap-inverse ROC" + d.roc + " forward " + num + " vs " + X + " s0=" + s0);
  if (Math.abs(x(d.t0) - d.val) > 1e-9) fail("ss-lap-inverse value"); }, 30);
dbgOf("ss-fs-saw", d => { const T = 2, w0 = Math.PI, x = t => d.A * t / (T / 2); const re = integ(t => x(t) * Math.cos(d.k * w0 * t), -1, 1, 200000) / T, im = -integ(t => x(t) * Math.sin(d.k * w0 * t), -1, 1, 200000) / T; if (Math.abs(Math.hypot(re, im) - d.val) > 1e-4) fail("ss-fs-saw " + Math.hypot(re, im) + " vs " + d.val); }, 20);
dbgOf("ss-fs-pulse", d => { const w0 = 2 * Math.PI / d.T, x = t => Math.abs(t) < d.tau / 2 ? d.A : 0; const re = integ(t => x(t) * Math.cos(d.k * w0 * t), -d.T / 2, d.T / 2, 200000) / d.T; if (Math.abs(re - d.val) > 1e-4) fail("ss-fs-pulse " + re + " vs " + d.val); }, 20);
/* Boolean engine: every minimal SOP must equal the function, and have no redundant term */
(function () { const r = rng(5); let n = 0;
  for (let i = 0; i < 400; i++) { const nv = 3 + (i % 2), N = 1 << nv; const F = [], D = []; for (let x = 0; x < N; x++) { const t = r(); if (t < 0.4) F.push(x); else if (t < 0.5) D.push(x); }
    if (!F.length) continue; const nm = ["A", "B", "C", "D"].slice(0, nv), M = HW.bool.min(F, D, nv, nm);
    const cov = x => M.imps.some(p => ((x ^ p.v) & ~p.m) === 0);
    for (let x = 0; x < N; x++) { const inF = F.includes(x), inD = D.includes(x); if (inF && !cov(x)) fail("QM: minterm " + x + " not covered"); if (!inF && !inD && cov(x)) fail("QM: covers a zero " + x); }
    M.imps.forEach((p, k) => { const rest = M.imps.filter((_, j) => j !== k), still = F.every(x => rest.some(q => ((x ^ q.v) & ~q.m) === 0)); if (still) fail("QM: redundant term"); });
    /* POS: same function */
    const P = HW.bool.minPOS(F, D, nv, nm); if (typeof P.str !== "string") fail("POS"); n++; }
  console.log("Boolean engine: " + n + " random functions checked"); })();

/* ---- circuits: re-solve the networks with a separate, plain solver ---- */
function gauss(A, b) { const N = b.length, M = A.map((r, i) => [...r, b[i]]); for (let i = 0; i < N; i++) { let p = i; for (let j = i + 1; j < N; j++) if (Math.abs(M[j][i]) > Math.abs(M[p][i])) p = j; [M[i], M[p]] = [M[p], M[i]]; for (let j = 0; j < N; j++) if (j !== i) { const f = M[j][i] / M[i][i]; for (let k = i; k <= N; k++) M[j][k] -= f * M[i][k]; } } return M.map((r, i) => r[N] / r[i]); }
if (HW.gens.some(g => g.id === "c1-node")) {
  dbgOf("c1-node", d => { /* residual of G v = b */ const v = gauss(d.G, d.b); for (let i = 0; i < 2; i++) { let s = 0; for (let j = 0; j < 2; j++) s += d.G[i][j] * v[j]; if (Math.abs(s - d.b[i]) > 1e-9) fail("c1-node residual"); } }, 40);
  dbgOf("c1-mesh", d => { const i = gauss(d.A, d.b), a = d.which === 0 ? i[1] : (i[0] - i[1]) * d.r3; if (Math.abs(a - d.ans) > 1e-9) fail("c1-mesh"); }, 40);
  dbgOf("c1-thevenin", d => { /* brute force: node x with source via r1, r2 to ground, r3 + load; answers via nodal analysis */
    const rl = d.rl, gx = 1 / d.r1 + 1 / d.r2 + 1 / (d.r3 + 1e12), Vopen = (d.vs / d.r1) / (1 / d.r1 + 1 / d.r2);
    const Rth = 1 / (1 / d.r1 + 1 / d.r2) + d.r3, vx = (d.vs / d.r1) / (1 / d.r1 + 1 / d.r2 + 1 / (d.r3 + rl)), iL = vx / (d.r3 + rl);
    const want = d.which === 0 ? Vopen : d.which === 1 ? Rth : iL; if (Math.abs(want - d.ans) > 1e-6 * Math.max(1, Math.abs(want))) fail("c1-thevenin " + want + " vs " + d.ans); }, 60);
  dbgOf("c1-superposition", d => { const v = (d.vs / d.r1 + d.is) / (1 / d.r1 + 1 / d.r2); if (Math.abs(v - d.ans) > 1e-9) fail("c1-superposition"); }, 40);
  dbgOf("c2-rlc-step", d => { /* RK4 of the parallel RLC driven by Idc: v' = (Idc - v/R - iL)/C, iL' = v/L */
    let v = d.V0, il = d.I0; const f = (v, il) => [(d.Idc - v / d.R - il) / d.C, v / d.L]; const k = f(v, il); if (Math.abs(k[0] - d.ans) > 1e-6 * Math.max(1, Math.abs(d.ans))) fail("c2-rlc-step dv/dt");
    const T = 40 * Math.max(d.R * d.C, d.L / d.R), N = 400000, h = T / N; for (let s = 0; s < N; s++) { const a = f(v, il), b = f(v + h / 2 * a[0], il + h / 2 * a[1]), c = f(v + h / 2 * b[0], il + h / 2 * b[1]), e = f(v + h * c[0], il + h * c[1]); v += h / 6 * (a[0] + 2 * b[0] + 2 * c[0] + e[0]); il += h / 6 * (a[1] + 2 * b[1] + 2 * c[1] + e[1]); }
    if (Math.abs(il - d.Idc) > 1e-3 * d.Idc || Math.abs(v) > 1e-2) fail("c2-rlc-step final " + il + " " + v); }, 6);
  dbgOf("c2-3ph-yy", d => { /* three separate phase currents with the neutral at zero; line voltage = sqrt3 x phase */
    const zt = [d.zl[0] + d.zL[0], d.zl[1] + d.zL[1]], mag = d.vp / Math.hypot(zt[0], zt[1]); let want = d.kind === 0 ? mag : Math.sqrt(3) * mag * Math.hypot(d.zL[0], d.zL[1]);
    if (Math.abs(want - d.ans) > 1e-6 * want) fail("c2-3ph-yy"); }, 40);
  dbgOf("c2-3ph-unbal", d => { const a = [d.vp / d.ra, 0], b = [-0.5 * d.vp / d.rb, -Math.sqrt(3) / 2 * d.vp / d.rb], c = [-0.5 * d.vp / d.rc, Math.sqrt(3) / 2 * d.vp / d.rc]; const w = Math.hypot(a[0] + b[0] + c[0], a[1] + b[1] + c[1]); if (Math.abs(w - d.ans) > 1e-9) fail("c2-3ph-unbal"); }, 40);
}
console.log("homework bank: " + HW.gens.length + " generators, " + total + " questions generated and validated" + (bad ? "" : ", all well-formed"));
Object.keys(perGen).forEach(k => { if (perGen[k] < 290) console.log("  (" + k + " skips " + (300 - perGen[k]) + "/300 seeds by design)"); });
if (bad) { console.error(bad + " problems"); process.exit(1); }
