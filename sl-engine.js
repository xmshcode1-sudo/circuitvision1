/* CircuitVision — the Simulink engine of the Simulink section (simulink.html).
   It runs a Simulink model built from Specialized Power Systems blocks (sl-blocks.js) the way powergui does in Discrete mode:
   the electrical network is solved by modified nodal analysis at a fixed sample time Ts, inductors and capacitors are replaced by
   their trapezoidal companion circuits, and the step right after a switch changes state is taken with backward Euler (Tustin /
   Backward Euler, "TBE"), so no numerical ringing follows a switching. Diodes, thyristors and IGBTs are a resistance Ron in series
   with Vf when on and an open circuit when off; their states are iterated within the step until they agree with the solution.
   The Simulink part (sources, Gain, Sum, Mux, RMS, Power, Scope, Display…) is evaluated in signal order every step.
   CV.sl.run(model) → results: the traces of every Scope, the last value of every Display, warnings. Works in the browser and in node. */
(function () {
  "use strict";
  var root = typeof window !== "undefined" ? window : global;
  var CV = root.CV = root.CV || {};
  var SL = CV.sl = CV.sl || {};
  var TH = 0.55;

  /* ---------- parameter values: numbers, expressions and vectors, as typed in a Block Parameters dialog ---------- */
  var FN = { floor: "Math.floor", ceil: "Math.ceil", round: "Math.round", mod: "SLmod", rem: "SLrem", min: "Math.min", max: "Math.max", pi: "Math.PI", sqrt: "Math.sqrt", sin: "Math.sin", cos: "Math.cos", tan: "Math.tan", exp: "Math.exp", log: "Math.log", log10: "Math.log10", abs: "Math.abs", inf: "Infinity", Inf: "Infinity", asin: "Math.asin", acos: "Math.acos", atan: "Math.atan" };
  function evalExpr(s) {
    if (typeof s === "number") return s;
    if (Array.isArray(s)) return s.map(evalExpr);
    s = String(s).trim(); if (!s) throw new Error("empty");
    if (/^\[.*\]$/.test(s)) {     // a vector [a b c] or [a, b, c]
      var body = s.slice(1, -1).trim(); if (!body) return [];
      var parts = [], depth = 0, cur = "";
      for (var i = 0; i < body.length; i++) {
        var c = body[i];
        if (c === "(") depth++; if (c === ")") depth--;
        if (depth === 0 && (c === "," || (c === " " && !/[+\-*/^(]\s*$/.test(cur) && !/^\s*[*/^)]/.test(body.slice(i + 1)) && !/^\s*[+\-]\s/.test(body.slice(i + 1))))) { if (cur.trim()) parts.push(cur); cur = ""; continue; }
        cur += c;
      }
      if (cur.trim()) parts.push(cur);
      return parts.map(function (p) { return evalExpr(p); });
    }
    if (!/^[\w\s.+\-*/^(),]*$/.test(s)) throw new Error("bad characters");
    var js = s.replace(/[A-Za-z_]\w*/g, function (w, at) {
      if (/[0-9.]e$/i.test(s.slice(Math.max(0, at - 2), at + 1)) && /^e$/i.test(w)) return w;
      if (/^e\d+$/i.test(w) && /[0-9.]$/.test(s.slice(0, at))) return w;
      if (FN[w]) return FN[w];
      throw new Error("unknown name " + w);
    }).replace(/\^/g, "**");
    var v = Function("return (" + js + ");")();
    if (typeof v !== "number" || isNaN(v)) throw new Error("not a number");
    return v;
  }
  root.SLmod = function (a, b) { return ((a % b) + b) % b; }; root.SLrem = function (a, b) { return a % b; };
  SL.evalExpr = evalExpr;
  SL.compileU = function (s) {   /* an expression in u (Fcn block) → function */
    s = String(s).trim(); if (!/^[\w\s.+\-*/^(),<>=]*$/.test(s)) throw new Error("bad characters");
    var js = s.replace(/[A-Za-z_]\w*/g, function (w, at) {
      if (/^e\d*$/i.test(w) && /[0-9.]$/.test(s.slice(0, at))) return w;
      if (w === "u") return "u"; if (FN[w]) return FN[w]; throw new Error("unknown name " + w);
    }).replace(/\^/g, "**").replace(/u\(1\)/g, "u");
    var f = Function("u", "return +(" + js + ");"); f(0); return f;
  };
  function fmt(x) {   // numbers as Simulink prints them in a Display (short g)
    if (!isFinite(x)) return String(x);
    if (x === 0) return "0";
    var a = Math.abs(x);
    if (a >= 1e5 || a < 1e-3) return x.toExponential(4).replace(/\.?0+e/, "e").replace(/e\+?(-?)0*(\d)/, "e$1$2");
    return String(+x.toPrecision(5));
  }
  SL.fmt = function (x) { if (x && typeof x === "object") { var r = fmt(Math.abs(x.re) < 1e-9 * Math.max(1, Math.abs(x.im)) ? 0 : x.re), i = Math.abs(x.im) < 1e-9 * Math.max(1, Math.abs(x.re)) ? 0 : x.im; return i === 0 ? r : (x.re === 0 && r === "0" ? "" : r + " ") + (i < 0 ? "- " : r === "0" && x.re === 0 ? "" : "+ ") + fmt(Math.abs(i)) + "i"; } return fmt(x); };

  /* ---------- dense LU with partial pivoting ---------- */
  function LU(A, n) {
    var p = new Int32Array(n);
    for (var i = 0; i < n; i++) p[i] = i;
    for (var k = 0; k < n; k++) {
      var m = k, big = Math.abs(A[k * n + k]);
      for (i = k + 1; i < n; i++) { var v = Math.abs(A[i * n + k]); if (v > big) { big = v; m = i; } }
      if (big < 1e-300) throw new Error("singular");
      if (m !== k) { for (var j = 0; j < n; j++) { var t = A[k * n + j]; A[k * n + j] = A[m * n + j]; A[m * n + j] = t; } var tp = p[k]; p[k] = p[m]; p[m] = tp; }
      var d = A[k * n + k];
      for (i = k + 1; i < n; i++) {
        var f = A[i * n + k] / d; if (f === 0) continue; A[i * n + k] = f;
        for (j = k + 1; j < n; j++) A[i * n + j] -= f * A[k * n + j];
      }
    }
    return p;
  }
  function solveLU(A, p, b, x, n) {
    var y = x;
    for (var i = 0; i < n; i++) { var s = b[p[i]]; for (var j = 0; j < i; j++) s -= A[i * n + j] * y[j]; y[i] = s; }
    for (i = n - 1; i >= 0; i--) { s = y[i]; for (j = i + 1; j < n; j++) s -= A[i * n + j] * y[j]; y[i] = s / A[i * n + i]; }
    return y;
  }

  /* ---------- compile a model ---------- */
  function T() { return SL.blocks; }
  function portsOf(B) { var d = T()[B.t]; return typeof d.ports === "function" ? d.ports(B.P || {}) : d.ports; }
  SL.portsOf = portsOf;
  function params(B) {   // evaluated parameters; a bad value is an error with the block's name
    var d = T()[B.t], P = {};
    (d.par || []).forEach(function (q) {
      var raw = B.p && B.p[q.k] !== undefined ? B.p[q.k] : q.d;
      if (q.t === "s" || q.t === "b" || q.t === "txt") { P[q.k] = raw; return; }
      try { P[q.k] = evalExpr(raw); } catch (e) { throw new Error("«" + (B.name || d.n) + "»: " + q.l + " " + raw); }
      if (q.t === "v" && !Array.isArray(P[q.k])) P[q.k] = [P[q.k]];
      if (q.t === "n" && Array.isArray(P[q.k])) throw new Error("«" + (B.name || d.n) + "»: " + q.l + " expects a number");
    });
    return P;
  }
  SL.params = params;
  function split(ref) { var i = ref.lastIndexOf(":"); return [ref.slice(0, i), ref.slice(i + 1)]; }
  function lineEnds(l) { return Array.isArray(l) ? [l[0], l[1]] : [l.a, l.b]; }

  function compile(model) {
    var byId = {}, warn = [], blocks = model.blocks.filter(function (B) { return T()[B.t]; });
    blocks.forEach(function (B) { byId[B.id] = B; B.P = params(B); B._ports = portsOf(B); });
    var pg = blocks.filter(function (B) { return B.t === "powergui"; });
    var elecAny = blocks.some(function (B) { var d = T()[B.t]; return d.elec && B.t !== "Node"; });
    if (!pg.length && elecAny) throw new Error("NO_POWERGUI");
    if (pg.length > 1) throw new Error("TWO_POWERGUI");
    /* electrical nets (union-find over ports) and signal links */
    var par = {};
    function f(x) { while (par[x] !== undefined && par[x] !== x) { par[x] = par[par[x]] === undefined ? par[x] : par[par[x]]; x = par[x]; } return x; }
    function u(a, b) { if (par[a] === undefined) par[a] = a; if (par[b] === undefined) par[b] = b; a = f(a); b = f(b); if (a !== b) par[a] = b; }
    var srcOf = {}, used = {};
    (model.lines || []).forEach(function (l) {
      var e = lineEnds(l), A = split(e[0]), Bp = split(e[1]), ba = byId[A[0]], bb = byId[Bp[0]];
      if (!ba || !bb) return;
      var pa = ba._ports.filter(function (p) { return p.id === A[1]; })[0], pb = bb._ports.filter(function (p) { return p.id === Bp[1]; })[0];
      if (!pa || !pb) return;
      used[e[0]] = used[e[1]] = 1;
      if (pa.k === "e" && pb.k === "e") { u(e[0], e[1]); return; }
      if (pa.k === "e" || pb.k === "e") { warn.push("MIX " + e[0] + " " + e[1]); return; }
      var o = pa.k === "o" ? e[0] : pb.k === "o" ? e[1] : null, i = pa.k === "i" ? e[0] : pb.k === "i" ? e[1] : null;
      if (!o || !i) { warn.push("SIG " + e[0] + " " + e[1]); return; }
      if (srcOf[i]) warn.push("TWO_SRC " + i);
      srcOf[i] = o;
    });
    blocks.forEach(function (B) {
      B._ports.forEach(function (p) {
        var r = B.id + ":" + p.id;
        if (p.k === "e" && par[r] === undefined) par[r] = r;
        if (!used[r] && B.t !== "powergui") warn.push("OPEN " + r);
      });
      if (B.t === "Ground") B._ports.forEach(function (p) { u(B.id + ":" + p.id, "__gnd"); });
    });
    var hasGnd = par.__gnd !== undefined || blocks.some(function (B) { var d = T()[B.t]; return d.gnd && d.gnd(B.P); }), nodeOf = {}, N = 0, roots = {};
    if (par.__gnd === undefined && hasGnd) par.__gnd = "__gnd";
    if (!hasGnd) { var anyE = Object.keys(par)[0]; if (anyE) { u(anyE, "__gnd"); warn.push("NO_GROUND"); } else par.__gnd = "__gnd"; }
    var gr = f("__gnd");
    Object.keys(par).forEach(function (k) { var r = f(k); if (r === gr) nodeOf[k] = 0; else { if (roots[r] === undefined) roots[r] = ++N; nodeOf[k] = roots[r]; } });
    return { blocks: blocks, byId: byId, nodeOf: nodeOf, N: N, srcOf: srcOf, warn: warn, pg: pg[0] || null, hasGnd: hasGnd };
  }
  SL.compile = compile;

  /* ---------- run ---------- */
  SL.run = function (model, opt) {
    opt = opt || {};
    var C;
    try { C = compile(model); } catch (e) { return { ok: false, err: e.message, warn: [] }; }
    var pg = C.pg ? C.pg.P : { type: "Fixed" }, mode = pg.type || "Discrete", phasor = mode === "Phasor";
    var stop = evalSafe(model.stop, 0.1), dt = mode === "Discrete" ? pg.Ts : mode === "Fixed" ? evalSafe(model.dt, stop / 2000) : Math.min(stop / 40000, 2e-5);   // a pure Simulink model: fixed-step solver, step model.dt
    if (phasor) { dt = 1e-6; if (!(pg.f > 0)) return { ok: false, err: "BAD_TIME", warn: C.warn }; }
    else if (!(dt > 0) || !(stop > 0)) return { ok: false, err: "BAD_TIME", warn: C.warn };
    var steps = phasor ? 0 : Math.round(stop / dt);
    if (steps > (opt.maxSteps || 400000)) return { ok: false, err: "TOO_MANY_STEPS", steps: steps, warn: C.warn };

    /* electrical elements */
    var N = C.N, nodes = N, R = [], Ls = [], Cs = [], Vs = [], Xs = [], SWs = [], Is = [], Ms = [], outs = [], deps = [], meas = {};
    var cur = null, fixed = false;
    var E = {
      n: function (p) { var k = cur.id + ":" + p; return C.nodeOf[k] === undefined ? 0 : C.nodeOf[k]; },
      node: function () { return ++nodes; },
      R: function (a, b, r) { if (r === Infinity) return; if (!(r > 0)) r = 1e-9; R.push([a, b, 1 / r]); },
      L: function (a, b, l, i0) { if (!(l > 0)) { E.R(a, b, 1e-9); return; } if (l === Infinity) return; var o = { a: a, b: b, L: l, i: i0 && i0.v !== undefined ? i0.v : 0, v: 0, fix: !!(i0 && i0.v !== undefined) }; if (o.fix) fixed = true; Ls.push(o); return o; },
      C: function (a, b, c, v0) { if (c === Infinity) { E.R(a, b, 1e-9); return; } if (!(c > 0)) return; var o = { a: a, b: b, C: c, v: v0 && v0.v !== undefined ? v0.v : 0, i: 0, fix: !!(v0 && v0.v !== undefined) }; if (o.fix) fixed = true; Cs.push(o); return o; },
      V: function (a, b, fn, ac) { var o = { a: a, b: b, f: fn, k: 0, ac: ac || null }; Vs.push(o); return o; },
      I: function (a, b, fn, ac) { var o = { a: a, b: b, f: fn, ac: ac || null }; Is.push(o); return o; },   // current a → b through the source (it comes out at b)
      X: function (p1, n1, p2, n2, ratio) { var o = { p1: p1, n1: n1, p2: p2, n2: n2, r: ratio, k: 0 }; Xs.push(o); return o; },
      M: function (a1, b1, a2, b2, L1, L2, M) { var d = L1 * L2 - M * M; if (!(d > 0)) throw new Error("«" + (cur.name || cur.id) + "»: L1·L2 must be larger than M²"); var o = { a1: a1, b1: b1, a2: a2, b2: b2, G: [L2 / d, -M / d, -M / d, L1 / d], i1: 0, i2: 0, v1: 0, v2: 0 }; Ms.push(o); return o; },
      SW: function (a, b, o) { o.a = a; o.b = b; o.on = !!o.on; o.Ron = o.Ron > 0 ? o.Ron : 1e-6; o.Vf = o.Vf || 0; SWs.push(o); return o; },
      out: function (k, fn) { outs.push({ B: cur, k: k, f: fn }); },
      inp: function (k) { var B = cur; return function () { var v = sigIn(B, k)[0]; return typeof v === "number" ? v : 0; }; },
      meas: function (info) { meas[cur.id] = info; },
      /* a controlled source whose input is a measurement (through Gains): stamped into the matrix as a linear dependent source */
      dep: function (o, kind, port) { var ch = chain(cur, port); if (ch) { o.dep = { kind: kind, src: ch.src, K: ch.K }; deps.push(o); return true; } return false; }
    };
    function chain(B, port) {   // measurement → Gain → … → this input: { src: measurement block id, K }
      var K = 1, ref = C.srcOf[B.id + ":" + port], guard = 0;
      while (ref && guard++ < 10) {
        var s = split(ref), b2 = C.byId[s[0]];
        if (!b2) return null;
        if (b2.t === "Gain") { K *= b2.P.K; ref = C.srcOf[b2.id + ":i1"]; continue; }
        if (b2.t === "CMeas" || b2.t === "VMeas") return { src: b2.id, K: K };
        return null;
      }
      return null;
    }
    /* signal values */
    var val = {};
    function sigIn(B, port) {
      var src = C.srcOf[B.id + ":" + port]; if (!src) return [0];
      var s = split(src), v = val[s[0]]; if (!v) return [0];
      var ps = C.byId[s[0]]._ports.filter(function (p) { return p.k === "o"; }), idx = ps.map(function (p) { return p.id; }).indexOf(s[1]);
      return v[idx] || [0];
    }
    try {
      C.blocks.forEach(function (B) { var d = T()[B.t]; if (d.elec) { cur = B; d.elec(B, B.P, E); } });
    } catch (e) { return { ok: false, err: e.message, warn: C.warn }; }
    N = nodes;
    var nv = Vs.length + Xs.length, n = N + nv;
    Vs.forEach(function (o, k) { o.k = N + k; }); Xs.forEach(function (o, k) { o.k = N + Vs.length + k; });
    if (n === 0 && !C.blocks.some(function (B) { return T()[B.t].sig; })) return { ok: false, err: "NO_CIRCUIT", warn: C.warn };
    deps.forEach(function (o) { o.dep.m = meas[o.dep.src]; });
    deps = deps.filter(function (o) { return o.dep.m; });

    /* stamping shared by the real (time) and the complex (phasor) matrix: st(i, j, re, im) adds at row i, column j (1-based; 0 = ground) */
    function stampAll(st, w, real) {
      function Y(a, c, gr, gi) { st(a, a, gr, gi); st(c, c, gr, gi); st(a, c, -gr, -gi); st(c, a, -gr, -gi); }
      Vs.forEach(function (o) { var k = o.k + 1; st(o.a, k, 1, 0); st(o.b, k, -1, 0); st(k, o.a, 1, 0); st(k, o.b, -1, 0); });
      Xs.forEach(function (o) { var k = o.k + 1; st(o.p1, k, 1, 0); st(o.n1, k, -1, 0); st(o.p2, k, -o.r, 0); st(o.n2, k, o.r, 0); st(k, o.p1, 1, 0); st(k, o.n1, -1, 0); st(k, o.p2, -o.r, 0); st(k, o.n2, o.r, 0); });
      R.forEach(function (r) { Y(r[0], r[1], r[2], 0); });
      deps.forEach(function (o) {
        var m = o.dep.m, K = o.dep.K;
        function ctrl(row, f) { if (m.j) st(row, m.j.k + 1, f * K, 0); else { st(row, m.p, f * K, 0); st(row, m.q, -f * K, 0); } }
        if (o.k !== undefined && o.f) ctrl(o.k + 1, -1);   // controlled voltage source: v(a) − v(b) − K·x = 0
        else { ctrl(o.a, 1); ctrl(o.b, -1); }               // controlled current source: K·x from a to b
      });
      return Y;
    }
    function isDep(o) { return !!o.dep; }

    /* the complex solution at angular frequency w with the sources of that frequency (phasor mode, and the steady state at t = 0) */
    function csolve(w) {
      var Ar = new Float64Array(n * n), Ai = new Float64Array(n * n), br = new Float64Array(n), bi = new Float64Array(n);
      function st(i, j, gr, gi) { if (i > 0 && j > 0) { Ar[(i - 1) * n + j - 1] += gr; Ai[(i - 1) * n + j - 1] += gi; } }
      for (var i = 1; i <= N; i++) st(i, i, 1e-12, 0);
      var Y = stampAll(st, w);
      Ls.forEach(function (o) { if (w === 0) Y(o.a, o.b, 1e9, 0); else Y(o.a, o.b, 0, -1 / (w * o.L)); });
      Cs.forEach(function (o) { if (w > 0) Y(o.a, o.b, 0, w * o.C); });
      SWs.forEach(function (o) { if (o.on) Y(o.a, o.b, 1 / o.Ron, 0); });
      Ms.forEach(function (o) {
        var g = o.G, s = w === 0 ? [1e9, 0, 0, 1e9] : g.map(function (x) { return -x / w; }), re = w === 0, A = [[o.a1, o.b1], [o.a2, o.b2]];
        for (var p = 0; p < 2; p++) for (var q = 0; q < 2; q++) { var y = s[p * 2 + q]; if (!y) continue; st(A[p][0], A[q][0], re ? y : 0, re ? 0 : y); st(A[p][0], A[q][1], re ? -y : 0, re ? 0 : -y); st(A[p][1], A[q][0], re ? -y : 0, re ? 0 : -y); st(A[p][1], A[q][1], re ? y : 0, re ? 0 : y); }
      });
      Vs.forEach(function (o) { if (!isDep(o) && o.ac && o.ac.w === w) { br[o.k] = o.ac.A * Math.cos(o.ac.ph || 0); bi[o.k] = o.ac.A * Math.sin(o.ac.ph || 0); } });
      Is.forEach(function (o) { if (o.ac && o.ac.w === w) { var cr = o.ac.A * Math.cos(o.ac.ph || 0), ci = o.ac.A * Math.sin(o.ac.ph || 0); if (o.a > 0) { br[o.a - 1] -= cr; bi[o.a - 1] -= ci; } if (o.b > 0) { br[o.b - 1] += cr; bi[o.b - 1] += ci; } } });
      for (var c = 0; c < n; c++) {
        var m = c, big = 0; for (var r2 = c; r2 < n; r2++) { var mg = Math.hypot(Ar[r2 * n + c], Ai[r2 * n + c]); if (mg > big) { big = mg; m = r2; } }
        if (big < 1e-300) throw new Error("singular");
        if (m !== c) { for (var j = 0; j < n; j++) { var t1 = Ar[c * n + j]; Ar[c * n + j] = Ar[m * n + j]; Ar[m * n + j] = t1; t1 = Ai[c * n + j]; Ai[c * n + j] = Ai[m * n + j]; Ai[m * n + j] = t1; } var t2 = br[c]; br[c] = br[m]; br[m] = t2; t2 = bi[c]; bi[c] = bi[m]; bi[m] = t2; }
        var pr = Ar[c * n + c], pi = Ai[c * n + c], pd = pr * pr + pi * pi;
        for (r2 = c + 1; r2 < n; r2++) {
          var xr = Ar[r2 * n + c], xi = Ai[r2 * n + c]; if (!xr && !xi) continue;
          var fr = (xr * pr + xi * pi) / pd, fi = (xi * pr - xr * pi) / pd;
          for (j = c; j < n; j++) { var ur = Ar[c * n + j], ui = Ai[c * n + j]; Ar[r2 * n + j] -= fr * ur - fi * ui; Ai[r2 * n + j] -= fr * ui + fi * ur; }
          br[r2] -= fr * br[c] - fi * bi[c]; bi[r2] -= fr * bi[c] + fi * br[c];
        }
      }
      var zr = new Float64Array(n), zi = new Float64Array(n);
      for (c = n - 1; c >= 0; c--) { var sr = br[c], si = bi[c]; for (j = c + 1; j < n; j++) { sr -= Ar[c * n + j] * zr[j] - Ai[c * n + j] * zi[j]; si -= Ar[c * n + j] * zi[j] + Ai[c * n + j] * zr[j]; } var dr = Ar[c * n + c], di = Ai[c * n + c], dd = dr * dr + di * di; zr[c] = (sr * dr + si * di) / dd; zi[c] = (si * dr - sr * di) / dd; }
      return { zr: zr, zi: zi };
    }

    /* signal blocks: order, and which run before the electrical solve (time-only sources feeding gates) */
    var sigB = C.blocks.filter(function (B) { return T()[B.t].sig; });
    var sdeps = {}; sigB.forEach(function (B) { sdeps[B.id] = []; (B._ports || []).forEach(function (p) { if (p.k === "i") { var s = C.srcOf[B.id + ":" + p.id]; if (s) sdeps[B.id].push(split(s)[0]); } }); });
    var order = [], seen = {}, onstack = {};
    function visit(id) { if (seen[id]) return; if (onstack[id]) return; onstack[id] = 1; (sdeps[id] || []).forEach(function (d) { if (sdeps[d]) visit(d); }); onstack[id] = 0; seen[id] = 1; order.push(C.byId[id]); }
    sigB.forEach(function (B) { visit(B.id); });
    var pre = {};
    order.forEach(function (B) { var d = T()[B.t]; pre[B.id] = !!d.pure && sdeps[B.id].every(function (x) { return pre[x]; }); });
    var preList = order.filter(function (B) { return pre[B.id]; }), postList = order.filter(function (B) { return !pre[B.id]; });
    order.forEach(function (B) { var d = T()[B.t]; B._st = d.sig.init ? d.sig.init(B, B.P, dt) : {}; val[B.id] = []; });
    function inputs(B) { return B._ports.filter(function (p) { return p.k === "i"; }).map(function (p) { return sigIn(B, p.id); }); }
    outs.forEach(function (o) { if (!val[o.B.id]) val[o.B.id] = []; val[o.B.id][o.k] = [0]; });
    var res0 = { warn: C.warn, mode: mode, scopes: {}, displays: {}, byName: {} };
    C.blocks.forEach(function (B) { res0.byName[B.name || B.id] = B.id; });
    res0.disp = function (id, k) { var id2 = res0.displays[id] ? id : res0.byName[id]; var d = res0.displays[id2]; if (!d) throw new Error("no display " + id); return d[k || 0]; };

    /* ---------- Phasor: one complex solution at the powergui frequency; the signals are complex ---------- */
    if (phasor) {
      var z;
      try { SWs.forEach(function (o) { if (o.pre) o.pre(o, 0); }); z = csolve(2 * Math.PI * pg.f); } catch (e) { res0.ok = false; res0.err = e.message; return res0; }
      var Sc = { v: function (i) { return i > 0 ? { re: z.zr[i - 1], im: z.zi[i - 1] } : { re: 0, im: 0 }; }, j: function (o) { return { re: z.zr[o.k], im: z.zi[o.k] }; } };
      outs.forEach(function (o) { val[o.B.id][o.k] = o.f(Sc, true); });
      order.forEach(function (B) { var d = T()[B.t]; val[B.id] = d.phasor ? d.phasor(B, B.P, inputs(B)) : []; if (d.rec === "display") res0.displays[B.id] = inputs(B)[0].slice(); });
      res0.ok = true; res0.phasor = true; res0.f = pg.f;
      return res0;
    }

    /* recording: every Scope input, every Display */
    var NB = Math.min(opt.buckets || 2400, steps + 1), rec = {};
    function recFor(B, k, len) {
      var key = B.id + ":" + k; if (rec[key]) return rec[key];
      var r = { B: B, k: k, ch: [] };
      for (var c = 0; c < len; c++) r.ch.push({ mn: new Float64Array(NB).fill(NaN), mx: new Float64Array(NB).fill(NaN), ls: new Float64Array(NB).fill(NaN) });
      return (rec[key] = r);
    }

    /* the time-domain matrix */
    var A = new Float64Array(n * n), Af = new Float64Array(n * n), piv = null, b = new Float64Array(n), x = new Float64Array(n), dirty = true, be = false;
    function stamp(i, j, g) { if (i > 0 && j > 0) A[(i - 1) * n + (j - 1)] += g; }
    function stR(i, j, g) { stamp(i, j, g); }
    function G2(a, b2, g) { stamp(a, a, g); stamp(b2, b2, g); stamp(a, b2, -g); stamp(b2, a, -g); }
    function build() {
      A.fill(0);
      for (var i = 1; i <= N; i++) stamp(i, i, 1e-9);   // gmin
      stampAll(stR, 0, true);
      var th = be ? 1 : TH;   // θ-method: 1 = backward Euler, ½ = trapezoidal (Tustin); TH a little above ½ damps the numerical ringing as TBE does
      Ls.forEach(function (o) { o.g = th * dt / o.L; G2(o.a, o.b, o.g); });
      Cs.forEach(function (o) { o.g = o.C / (th * dt); G2(o.a, o.b, o.g); });
      SWs.forEach(function (o) { o.g = o.on ? 1 / o.Ron : 1e-9; G2(o.a, o.b, o.g); });
      Ms.forEach(function (o) {
        var f = th * dt, A2 = [[o.a1, o.b1], [o.a2, o.b2]]; o.gm = o.G.map(function (y) { return y * f; });
        for (var p = 0; p < 2; p++) for (var q = 0; q < 2; q++) { var y = o.gm[p * 2 + q]; stamp(A2[p][0], A2[q][0], y); stamp(A2[p][0], A2[q][1], -y); stamp(A2[p][1], A2[q][0], -y); stamp(A2[p][1], A2[q][1], y); }
      });
      Af.set(A); piv = LU(Af, n); dirty = false;
    }
    function V(i) { return i > 0 ? x[i - 1] : 0; }
    function inj(i, c) { if (i > 0) b[i - 1] += c; }
    var S = { v: V, j: function (o) { return x[o.k]; } };
    function rhs(t) {
      b.fill(0);
      var th = be ? 1 : TH, k1 = (1 - th) / th;
      Ls.forEach(function (o) { o.h = o.i + k1 * o.g * o.v; inj(o.a, -o.h); inj(o.b, o.h); });
      Cs.forEach(function (o) { o.h = -(o.g * o.v + k1 * o.i); inj(o.a, -o.h); inj(o.b, o.h); });
      SWs.forEach(function (o) { o.h = o.on && o.Vf ? -o.Vf / o.Ron : 0; inj(o.a, -o.h); inj(o.b, o.h); });
      Ms.forEach(function (o) { var g = o.gm; o.h1 = o.i1 + k1 * (g[0] * o.v1 + g[1] * o.v2); o.h2 = o.i2 + k1 * (g[2] * o.v1 + g[3] * o.v2); inj(o.a1, -o.h1); inj(o.b1, o.h1); inj(o.a2, -o.h2); inj(o.b2, o.h2); });
      Vs.forEach(function (o) { b[o.k] = isDep(o) ? 0 : o.f(t); });
      Is.forEach(function (o) { if (isDep(o)) return; var c = o.f(t); inj(o.a, -c); inj(o.b, c); });
    }
    function solve(t) {
      for (var it = 0; it < 30; it++) {
        if (dirty) build();
        rhs(t); solveLU(Af, piv, b, x, n);
        var ch = false;
        SWs.forEach(function (o) {
          if (!o.upd) return;
          var v = V(o.a) - V(o.b), i = o.g * v + o.h, was = o.on;
          o.upd(o, v, i, t);
          if (o.on !== was) ch = true;
        });
        if (!ch) return;
        dirty = true; if (!be) { be = true; }
      }
    }
    /* start the linear part in its sinusoidal (and DC) steady state, each switch in its initial state, as powergui does */
    function steady() {
      var freqs = {};
      Vs.concat(Is).forEach(function (o) { if (!isDep(o) && o.ac && o.ac.A) freqs[o.ac.w] = 1; });
      Object.keys(freqs).forEach(function (wk) {
        var w = +wk, z = csolve(w);
        if (w > 0) { var c0 = Math.cos(w * dt), s0 = Math.sin(w * dt); for (var q = 0; q < z.zr.length; q++) { var a = z.zr[q], b2 = z.zi[q]; z.zr[q] = a * c0 + b2 * s0; z.zi[q] = b2 * c0 - a * s0; } }   // the history is the state at t = −Ts
        function v0(i) { return i > 0 ? (w === 0 ? z.zr[i - 1] : z.zi[i - 1]) : 0; }   // value at t = 0 of M sin(wt + φ) is Im of the phasor
        function vc(i) { return i > 0 ? [z.zr[i - 1], z.zi[i - 1]] : [0, 0]; }
        function dv(a, c) { var p = vc(a), q = vc(c); return [p[0] - q[0], p[1] - q[1]]; }
        Ls.forEach(function (o) { if (o.fix) return; var d = dv(o.a, o.b); o.v += v0(o.a) - v0(o.b); o.i += w === 0 ? 1e9 * d[0] : -d[0] / (w * o.L); });
        Cs.forEach(function (o) { if (o.fix) return; var d = dv(o.a, o.b); o.v += w === 0 ? d[0] : d[1]; if (w > 0) o.i += w * o.C * d[0]; });
        Ms.forEach(function (o) {
          var d1 = dv(o.a1, o.b1), d2 = dv(o.a2, o.b2), g = o.G; o.v1 += w === 0 ? d1[0] : d1[1]; o.v2 += w === 0 ? d2[0] : d2[1];
          if (w === 0) { o.i1 += 1e9 * d1[0]; o.i2 += 1e9 * d2[0]; }
          else { /* I = (G/(jw)) V → value at 0 = Im(I) = −(G·Vre)/w */ o.i1 += -(g[0] * d1[0] + g[1] * d2[0]) / w; o.i2 += -(g[2] * d1[0] + g[3] * d2[0]) / w; }
        });
      });
    }
    try {
      preList.forEach(function (B) { val[B.id] = T()[B.t].sig.step(B, B.P, B._st, inputs(B), 0, dt) || []; });
      SWs.forEach(function (o) { if (o.pre) o.pre(o, -dt); });
      steady();
    } catch (e) { /* start from zero */ }
    var buckets = new Float64Array(NB);
    for (var q = 0; q < NB; q++) buckets[q] = (q + 1) * stop / NB;
    var disp = {}, t = 0, failed = null;
    try {
      for (var s = 0; s <= steps; s++) {
        t = s * dt;
        preList.forEach(function (B) { val[B.id] = T()[B.t].sig.step(B, B.P, B._st, inputs(B), t, dt) || []; });
        SWs.forEach(function (o) { if (o.pre) { var was = o.on; o.pre(o, t); if (o.on !== was) { dirty = true; be = true; } } });
        if (s === 0) { dirty = true; if (fixed) be = true; }
        solve(t);
        Ls.forEach(function (o) { var v = V(o.a) - V(o.b); o.i = o.g * v + o.h; o.v = v; });
        Cs.forEach(function (o) { var v = V(o.a) - V(o.b); o.i = o.g * v + o.h; o.v = v; });
        Ms.forEach(function (o) { var v1 = V(o.a1) - V(o.b1), v2 = V(o.a2) - V(o.b2), g = o.gm; o.i1 = g[0] * v1 + g[1] * v2 + o.h1; o.i2 = g[2] * v1 + g[3] * v2 + o.h2; o.v1 = v1; o.v2 = v2; });
        SWs.forEach(function (o) { var v = V(o.a) - V(o.b); o.cur = o.g * v + o.h; o.vv = v; });
        if (be) { be = false; dirty = true; }
        outs.forEach(function (o) { val[o.B.id][o.k] = o.f(S); });
        postList.forEach(function (B) { val[B.id] = T()[B.t].sig.step(B, B.P, B._st, inputs(B), t, dt) || []; });
        order.forEach(function (B) { var d = T()[B.t]; if (d.sig.update) d.sig.update(B, B.P, B._st, inputs(B), t, dt); });   // states latch their inputs after the whole step (Unit Delay, Integrator…)
        var bi = Math.min(NB - 1, Math.floor(t / stop * NB - 1e-9));
        if (bi < 0) bi = 0;
        order.forEach(function (B) {
          var d = T()[B.t];
          if (d.rec === "scope") inputs(B).forEach(function (u, k) { var r = recFor(B, k, u.length); for (var c = 0; c < r.ch.length; c++) { var ch = r.ch[c], y = u[c] === undefined ? 0 : u[c]; if (typeof y !== "number") y = 0; if (!isFinite(y)) throw new Error("NUMERIC"); if (isNaN(ch.mn[bi]) || y < ch.mn[bi]) ch.mn[bi] = y; if (isNaN(ch.mx[bi]) || y > ch.mx[bi]) ch.mx[bi] = y; ch.ls[bi] = y; } });
          if (d.rec === "display") disp[B.id] = inputs(B)[0].slice();
        });
      }
    } catch (e) { failed = e.message; }
    /* results */
    var res = res0; res.ok = !failed; res.err = failed; res.stop = stop; res.dt = dt; res.steps = steps; res.tb = buckets;
    Object.keys(rec).forEach(function (k) { var r = rec[k]; (res.scopes[r.B.id] = res.scopes[r.B.id] || [])[r.k] = r.ch; });
    Object.keys(disp).forEach(function (k) { res.displays[k] = disp[k]; });
    function sc(id, p, c) { var id2 = res.scopes[id] ? id : res.byName[id]; var s = res.scopes[id2]; if (!s || !s[p || 0]) throw new Error("no trace " + id + ":" + p); return s[p || 0][c || 0]; }
    res.at = function (id, p, c, tt) {
      var ch = sc(id, p, c), k = tt / stop * NB - 1;
      if (k <= 0) return ch.ls[0]; if (k >= NB - 1) return ch.ls[NB - 1];
      var k0 = Math.floor(k), w = k - k0; return ch.ls[k0] * (1 - w) + ch.ls[k0 + 1] * w;
    };
    res.range = function (id, p, c, t0, t1, what) {
      var ch = sc(id, p, c), a = Math.max(0, Math.floor(t0 / stop * NB)), z = Math.min(NB - 1, Math.ceil(t1 / stop * NB) - 1), m = what === "min" ? Infinity : -Infinity, s2 = 0, nn = 0;
      for (var k = a; k <= z; k++) { if (what === "max") m = Math.max(m, ch.mx[k]); else if (what === "min") m = Math.min(m, ch.mn[k]); else { s2 += ch.ls[k]; nn++; } }
      return what === "max" || what === "min" ? m : s2 / nn;
    };
    return res;
  };
  function evalSafe(v, d) { try { var x = evalExpr(v); return isFinite(x) ? x : d; } catch (e) { return d; } }
})();
