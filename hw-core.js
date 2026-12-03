/* CircuitVision — homework-style question bank: the core (hw-core.js).
   The bank (hw-signals.js, hw-logic.js) is a list of GENERATORS. Each one is modelled on a problem type from the course
   assignments / tutorials and, given a random source, builds a fresh variant of it: new numbers, the answer COMPUTED by code
   (never typed by hand), and a step-by-step solution for the review page.
   A question is one of
     · num — the student types a number (tolerance: 1 % or 0.0006),
     · txt — the student types a string (a binary number, a code word, a set of minterms…),
     · mc  — pick one option.
   Everything here is plain JS with no DOM so that tests/hwbank.test.js can run it in node. */
(function (G) {
  "use strict";
  var CV = G.CV = G.CV || {}, HW = CV.hw = { gens: [], u: {} }, u = HW.u;

  /* ---------- small helpers ---------- */
  u.esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  u.m = function (s) { return '<bdi dir="ltr">' + u.esc(s) + "</bdi>"; };           // inline maths / code, always left-to-right
  u.n = function (v) {                                                              // a number as the student will see it
    if (!isFinite(v)) return String(v);
    if (Math.abs(v - Math.round(v)) < 1e-9) return String(Math.round(v));
    var s = String(+(+v).toPrecision(4)); return s;
  };
  u.ri = function (r, a, b) { return a + Math.floor(r() * (b - a + 1)); };
  u.pick = function (r, arr) { return arr[Math.floor(r() * arr.length)]; };
  u.shuffle = function (a, r) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
  u.gcd = function (a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a; };
  u.lcm = function (a, b) { return a / u.gcd(a, b) * b; };
  u.frac = function (p, q) { var g = u.gcd(p, q) || 1; p /= g; q /= g; return q === 1 ? String(p) : p + "/" + q; };
  u.fix = function (h) { return String(h).replace(/<(?![a-zA-Z\/])/g, "&lt;"); };   // a bare "<" in text must not open a tag
  u.steps = function (lines) { return '<div class="hw-steps">' + u.fix(lines.join("<br>")) + "</div>"; };
  /* complex numbers as [re, im] */
  u.c = { add: function (a, b) { return [a[0] + b[0], a[1] + b[1]]; }, sub: function (a, b) { return [a[0] - b[0], a[1] - b[1]]; },
    mul: function (a, b) { return [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]]; },
    div: function (a, b) { var d = b[0] * b[0] + b[1] * b[1]; return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; },
    abs: function (a) { return Math.hypot(a[0], a[1]); }, arg: function (a) { return Math.atan2(a[1], a[0]); },
    exp: function (th) { return [Math.cos(th), Math.sin(th)]; }, sc: function (k, a) { return [k * a[0], k * a[1]]; } };

  /* ---------- how a generator is registered ---------- */
  HW.add = function (id, course, lesson, src, gen) { HW.gens.push({ id: id, course: course, lesson: lesson, src: src, gen: gen }); };
  HW.num = function (html, ans, steps, o) { o = o || {}; return { type: "num", html: u.fix(html), ans: ans, tol: o.tol != null ? o.tol : Math.max(0.01 * Math.abs(ans), 0.0006), unit: o.unit || "", steps: u.steps(steps) }; };
  HW.txt = function (html, ans, steps, o) { o = o || {}; return { type: "txt", html: u.fix(html), ans: ans, norm: o.norm || "bits", hint: o.hint || "", steps: u.steps(steps) }; };   // norm: bits | fixed | set
  HW.mc = function (html, right, wrongs, steps) {
    var seen = {}, opts = [], bad = false;
    seen[right] = 1; opts.push({ html: right, ok: true });
    wrongs.forEach(function (w) { if (!seen[w]) { seen[w] = 1; opts.push({ html: w, ok: false }); } });
    if (opts.length < 2) return null;
    return { type: "mc", html: u.fix(html), opts: opts.slice(0, 4), steps: u.steps(steps) };
  };

  /* ---------- grading ---------- */
  HW.parseNum = function (s) {
    s = String(s == null ? "" : s).trim().replace(/[−–]/g, "-").replace(/×/g, "*").replace(/÷/g, "/").replace(/\^/g, "**").replace(/،/g, ".").replace(/(\d),(\d)/g, "$1.$2");
    if (!s) return NaN;
    s = s.replace(/π|\bpi\b/gi, "(3.141592653589793)").replace(/√/g, "sqrt").replace(/\bsqrt\b/gi, "Math.sqrt");
    if (/[^0-9eE+\-*\/().\s]/.test(s.replace(/Math\.sqrt/g, ""))) return NaN;
    try { var v = Function('"use strict";return (' + s + ")")(); return typeof v === "number" && isFinite(v) ? v : NaN; } catch (e) { return NaN; }
  };
  function normTxt(s, mode) {
    s = String(s == null ? "" : s).replace(/[\s,_]+/g, "").toUpperCase();
    if (mode === "bits") s = s.replace(/^0+(?=.)/, "");
    return s;
  }
  HW.setOf = function (s) { var o = {}, a = []; String(s).split(/[^0-9]+/).forEach(function (x) { if (x !== "" && !o[x]) { o[x] = 1; a.push(+x); } }); return a.sort(function (p, q) { return p - q; }); };
  /* answer: for num a string typed by the student; for txt a string; returns true/false */
  HW.check = function (q, s) {
    if (q.type === "num") { var v = HW.parseNum(s); return isFinite(v) && Math.abs(v - q.ans) <= q.tol + 1e-12; }
    if (q.type === "txt") {
      if (q.norm === "set") { var a = HW.setOf(s), b = q.ans; return a.length === b.length && a.every(function (x, i) { return x === b[i]; }); }
      return normTxt(s, q.norm) === normTxt(q.ans, q.norm);
    }
    return false;
  };
  HW.showAns = function (q) {
    if (q.type === "num") return u.n(q.ans) + (q.unit ? " " + q.unit : "");
    if (q.type === "txt") return q.norm === "set" ? "{" + q.ans.join(", ") + "}" : q.ans;
    return "";
  };

  /* ---------- Boolean functions: Quine–McCluskey with a minimal cover ---------- */
  var B = HW.bool = {};
  function pc(x) { var c = 0; while (x) { c += x & 1; x >>= 1; } return c; }
  B.pc = pc;
  function covers(p, x) { return ((x ^ p.v) & ~p.m) === 0; }
  B.primes = function (ones, dc, nv) {
    var cur = {}, all = {};
    ones.concat(dc).forEach(function (x) { cur[x + "|0"] = { v: x, m: 0 }; });
    while (Object.keys(cur).length) {
      var arr = Object.keys(cur).map(function (k) { return cur[k]; }), used = {}, next = {};
      for (var i = 0; i < arr.length; i++) for (var j = i + 1; j < arr.length; j++) {
        var a = arr[i], b = arr[j];
        if (a.m !== b.m) continue;
        var d = a.v ^ b.v; if (!d || (d & (d - 1)) || (d & a.m)) continue;
        var m = a.m | d, v = a.v & ~m; next[v + "|" + m] = { v: v, m: m }; used[i] = used[j] = 1;
      }
      arr.forEach(function (p, i) { if (!used[i]) all[p.v + "|" + p.m] = p; });
      cur = next;
    }
    return Object.keys(all).map(function (k) { return all[k]; });
  };
  function lits(p, nv) { return nv - pc(p.m); }
  /* minimal cover; order = "terms" (fewest terms, then fewest literals) or "lits" */
  B.cover = function (ones, dc, nv, order) {
    if (!ones.length) return [];
    var pis = B.primes(ones, dc, nv), chosen = [], left = ones.slice(), pool = pis.slice();
    function cost(sel) { var l = 0; sel.forEach(function (p) { l += lits(p, nv); }); return order === "lits" ? l * 100 + sel.length : sel.length * 100 + l; }
    for (;;) {
      var ess = null;
      for (var i = 0; i < left.length && !ess; i++) { var c = pool.filter(function (p) { return covers(p, left[i]); }); if (c.length === 1) ess = c[0]; }
      if (!ess) break;
      chosen.push(ess); left = left.filter(function (x) { return !covers(ess, x); }); pool = pool.filter(function (p) { return p !== ess; });
    }
    if (left.length) {
      var best = null;
      (function dfs(i, sel, rem) {
        if (!rem.length) { var cc = cost(sel); if (!best || cc < best.c) best = { c: cc, sel: sel.slice() }; return; }
        if (i >= pool.length || (best && cost(sel) >= best.c)) return;
        var p = pool[i], r2 = rem.filter(function (x) { return !covers(p, x); });
        if (r2.length < rem.length) dfs(i + 1, sel.concat([p]), r2);
        dfs(i + 1, sel, rem);
      })(0, [], left);
      chosen = chosen.concat(best ? best.sel : []);
    }
    return chosen;
  };
  B.term = function (p, names, nv) {
    var s = "";
    for (var i = nv - 1; i >= 0; i--) { if (p.m & (1 << i)) continue; s += names[nv - 1 - i] + ((p.v >> i) & 1 ? "" : "'"); }
    return s || "1";
  };
  /* minimal SOP: {str, terms, lits, amb} (amb: the two orders disagree on the literal count — such a function is not used for a count question) */
  B.min = function (ones, dc, nv, names) {
    dc = dc || [];
    if (!ones.length) return { str: "0", terms: 0, lits: 0, amb: false, imps: [] };
    var a = B.cover(ones, dc, nv, "terms"), b = B.cover(ones, dc, nv, "lits");
    function L(sel) { return sel.reduce(function (s, p) { return s + lits(p, nv); }, 0); }
    a = a.slice().sort(function (p, q) { return p.v - q.v || p.m - q.m; });
    return { str: a.map(function (p) { return B.term(p, names, nv); }).join(" + "), terms: a.length, lits: L(a), amb: L(a) !== L(b), imps: a };
  };
  /* minimal POS of the function (zeros), as a string of sums */
  B.minPOS = function (ones, dc, nv, names) {
    dc = dc || []; var zeros = [];
    for (var x = 0; x < (1 << nv); x++) if (ones.indexOf(x) < 0 && dc.indexOf(x) < 0) zeros.push(x);
    var r = B.min(zeros, dc, nv, names);
    if (!zeros.length) return { str: "1", lits: 0, terms: 0, amb: false };
    var str = r.imps.map(function (p) {
      var parts = [];
      for (var i = nv - 1; i >= 0; i--) { if (p.m & (1 << i)) continue; parts.push(names[nv - 1 - i] + ((p.v >> i) & 1 ? "'" : "")); }
      return "(" + parts.join(" + ") + ")";
    }).join("");
    return { str: str, lits: r.lits, terms: r.terms, amb: r.amb };
  };
  B.minList = function (f, nv) { var a = []; for (var x = 0; x < (1 << nv); x++) if (f(x)) a.push(x); return a; };
})(typeof window !== "undefined" ? window : globalThis);
