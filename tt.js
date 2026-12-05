/* CircuitVision — truth-table maker (tt.js), on the Logic Design page (#tt).
   Three ways in: type one or more Boolean expressions, fill the outputs of a table by hand, or type the minterms Σm(…)+d(…).
   Out: the full truth table (with the expression's terms as helper columns if wanted), Σm and ΠM, canonical SOP/POS,
   and the minimum SOP and POS (Quine–McCluskey with an exact cover), copied as text or CSV.
   CV.tt.engine is the pure part, used by tests/tt.test.js. */
(function () {
  "use strict";
  var CV = window.CV = window.CV || {};
  var MAXV = 6;

  /* ---------- parse: + | ∨ OR · ⊕ ^ XOR · ⊙ XNOR · adjacency . * & ∧ AND · ' ~ ! ¬ NOT ---------- */
  function uerr(m) { var e = new Error(m); e.user = true; throw e; }
  function parse(src) {
    var s = String(src).replace(/[’`´′]/g, "'").replace(/\s+/g, ""), i = 0, vars = {};
    function node(op, a, b) { return { op: op, a: a, b: b }; }
    function orE() { var l = xorE(); while (s[i] === "+" || s[i] === "|" || s[i] === "∨") { i++; l = node("or", l, xorE()); } return l; }
    function xorE() { var l = andE(); for (;;) { if (s[i] === "⊕" || s[i] === "^") { i++; l = node("xor", l, andE()); } else if (s[i] === "⊙") { i++; l = node("xnor", l, andE()); } else break; } return l; }
    function starts() { return i < s.length && /[A-Za-z01(~!¬]/.test(s[i]); }
    function andE() { var l = notE(); for (;;) { if (s[i] && "·.*&∧".indexOf(s[i]) > -1) i++; else if (!starts()) break; l = node("and", l, notE()); } return l; }
    function notE() { if (s[i] === "~" || s[i] === "!" || s[i] === "¬") { i++; return node("not", notE()); } var p = prim(); while (s[i] === "'") { i++; p = node("not", p); } return p; }
    function prim() {
      if (s[i] === "(") { i++; var e = orE(); if (s[i] !== ")") uerr("قوس غير مغلق."); i++; return { op: "par", a: e }; }
      if (s[i] === "0" || s[i] === "1") return { op: "k", v: +s[i++] };
      var m = /^(?:[A-Z][a-z]+\d*|[A-Za-z]\d*)/.exec(s.slice(i));   // a, x1, A, A1, Cin, Cout
      if (m) { i += m[0].length; vars[m[0]] = 1; return { op: "v", n: m[0] }; }
      uerr(i >= s.length ? "التعبير ناقص." : "لم أفهم الرمز «" + s[i] + "».");
    }
    if (!s) uerr("اكتب التعبير أولًا.");
    var t = orE(); if (i < s.length) uerr(s[i] === ")" ? "قوس إغلاق زائد." : "لم أفهم الرمز «" + s[i] + "».");
    return { tree: t, vars: Object.keys(vars) };
  }
  function ev(t, v) {
    switch (t.op) {
      case "k": return t.v; case "v": return v[t.n]; case "par": return ev(t.a, v); case "not": return ev(t.a, v) ? 0 : 1;
      case "and": return ev(t.a, v) & ev(t.b, v); case "or": return ev(t.a, v) | ev(t.b, v);
      case "xor": return ev(t.a, v) ^ ev(t.b, v); case "xnor": return ev(t.a, v) ^ ev(t.b, v) ? 0 : 1;
    }
  }
  function show(t, top) { // the expression written back neatly
    switch (t.op) {
      case "k": return String(t.v); case "v": return t.n; case "par": return "(" + show(t.a) + ")";
      case "not": var a = show(t.a); return (t.a.op === "v" || t.a.op === "k" || t.a.op === "par" || t.a.op === "not") ? a + "'" : "(" + a + ")'";
      case "and": return show(t.a) + show(t.b);
      case "or": return show(t.a) + " + " + show(t.b);
      case "xor": return show(t.a) + " ⊕ " + show(t.b); case "xnor": return show(t.a) + " ⊙ " + show(t.b);
    }
  }
  function terms(t) { // the top-level OR terms (helper columns), each a subtree
    var out = [];
    (function walk(x) { if (x.op === "or") { walk(x.a); walk(x.b); } else out.push(x); })(t);
    return out.length > 1 ? out : [];
  }
  function sortVars(list) { // A B C … then a b c …, digits in order (A1 before A2)
    return list.slice().sort(function (x, y) {
      var X = /^([A-Za-z])([a-z]*)(\d*)$/.exec(x), Y = /^([A-Za-z])([a-z]*)(\d*)$/.exec(y);
      var cx = X[1].toUpperCase(), cy = Y[1].toUpperCase();
      if (cx !== cy) return cx < cy ? -1 : 1;
      if (X[1] !== Y[1]) return X[1] < Y[1] ? -1 : 1;
      if (X[2] !== Y[2]) return X[2] < Y[2] ? -1 : 1;
      return (+X[3] || 0) - (+Y[3] || 0);
    });
  }
  /* "F = a'b + c ; G = a ⊕ b" — several outputs, one per line or ; or , */
  function parseMany(text) {
    var lines = String(text).split(/[\n;،]+|,(?![^(]*\))/).map(function (x) { return x.trim(); }).filter(Boolean);
    if (!lines.length) uerr("اكتب تعبيرًا واحدًا على الأقل.");
    if (lines.length > 6) uerr("ستة مخارج على الأكثر في الجدول الواحد.");
    var outs = [], all = {}, auto = ["F", "G", "H", "K", "L", "M"];
    lines.forEach(function (ln, k) {
      var m = /^([A-Za-z][A-Za-z0-9_]*)\s*(?:\([^)]*\))?\s*=\s*(.+)$/.exec(ln), name = m ? m[1] : null, body = m ? m[2] : ln;
      var p; try { p = parse(body); } catch (e) { if (e.user) e.message = (lines.length > 1 ? "السطر " + (k + 1) + ": " : "") + e.message; throw e; }
      outs.push({ name: name, tree: p.tree, src: body });
      p.vars.forEach(function (v) { all[v] = 1; });
    });
    var used = {}; outs.forEach(function (o) { if (o.name) used[o.name] = 1; });
    outs.forEach(function (o) { if (!o.name) { o.name = auto.filter(function (n) { return !used[n] && !all[n]; })[0] || "F"; used[o.name] = 1; } });
    var vars = sortVars(Object.keys(all));
    if (vars.length > MAXV) uerr("المتغيرات " + vars.length + " (" + vars.join(", ") + ") — الحد " + MAXV + " متغيرات (" + (1 << MAXV) + " صفًا).");
    return { vars: vars, outs: outs };
  }
  function table(vars, fn) { // rows in Mano's order: first variable is the MSB
    var n = vars.length, rows = [];
    for (var m = 0; m < (1 << n); m++) {
      var v = {}; vars.forEach(function (x, j) { v[x] = (m >> (n - 1 - j)) & 1; });
      rows.push({ m: m, v: v, y: fn(v) });
    }
    return rows;
  }

  /* ---------- minimisation: Quine–McCluskey + exact cover (n ≤ 6) ---------- */
  function bits(x) { var c = 0; while (x) { c += x & 1; x >>= 1; } return c; }
  function primes(n, ones, dc) {
    var cur = {}, all = [];
    ones.concat(dc).forEach(function (m) { cur[m + ":0"] = { v: m, mask: 0 }; });
    for (;;) {
      var list = Object.keys(cur).map(function (k) { return cur[k]; }), nxt = {}, used = {};
      for (var a = 0; a < list.length; a++) for (var b = a + 1; b < list.length; b++) {
        var p = list[a], q = list[b];
        if (p.mask !== q.mask) continue;
        var d = p.v ^ q.v; if (bits(d) !== 1) continue;
        var v = p.v & ~d, mask = p.mask | d; nxt[v + ":" + mask] = { v: v, mask: mask };
        used[p.v + ":" + p.mask] = used[q.v + ":" + q.mask] = 1;
      }
      list.forEach(function (t) { if (!used[t.v + ":" + t.mask]) all.push(t); });
      if (!Object.keys(nxt).length) break;
      cur = nxt;
    }
    return all;
  }
  function covers(t, m) { return (m & ~t.mask) === t.v; }
  function lits(n, t) { return n - bits(t.mask); }
  function minCover(n, ones, dc) {
    if (!ones.length) return [];
    var full = (1 << n) - 1;
    if (ones.length + dc.length === (1 << n)) return [{ v: 0, mask: full }];
    var pis = primes(n, ones, dc).filter(function (t) { return ones.some(function (m) { return covers(t, m); }); });
    var best = null;
    function cost(sel) { return [sel.length, sel.reduce(function (s, t) { return s + lits(n, t); }, 0)]; }
    function better(a, b) { return !b || a[0] < b[0] || (a[0] === b[0] && a[1] < b[1]); }
    (function go(left, sel, cand) {
      if (best && sel.length > best.c[0]) return;
      if (!left.length) { var c = cost(sel); if (better(c, best && best.c)) best = { sel: sel.slice(), c: c }; return; }
      // the minterm with fewest covering implicants first (essentials fall out on their own)
      var pick = null, opts = null;
      left.forEach(function (m) { var o = cand.filter(function (t) { return covers(t, m); }); if (!opts || o.length < opts.length) { opts = o; pick = m; } });
      opts.sort(function (x, y) { return lits(n, x) - lits(n, y); });
      opts.forEach(function (t) { sel.push(t); go(left.filter(function (m) { return !covers(t, m); }), sel, cand.filter(function (u) { return u !== t; })); sel.pop(); });
    })(ones.slice(), [], pis);
    return best.sel.sort(function (x, y) { return lits(n, x) - lits(n, y) || y.v - x.v; });
  }
  function litName(vars, j, val, pos) { return vars[j] + ((pos ? val : !val) ? "'" : ""); }
  function sopTerm(vars, t) {
    var n = vars.length, s = "";
    for (var j = 0; j < n; j++) { var b = 1 << (n - 1 - j); if (t.mask & b) continue; s += litName(vars, j, (t.v & b) ? 1 : 0, false); }
    return s || "1";
  }
  function posTerm(vars, t) { // a cover of the zeros, written as a sum: a 0 bit gives the plain variable
    var n = vars.length, p = [];
    for (var j = 0; j < n; j++) { var b = 1 << (n - 1 - j); if (t.mask & b) continue; p.push(litName(vars, j, (t.v & b) ? 1 : 0, true)); }
    return p.length ? (p.length > 1 ? "(" + p.join(" + ") + ")" : p[0]) : "0";
  }
  function analyse(vars, col) { // col: array of 0 / 1 / "X", length 2^n
    var n = vars.length, ones = [], zeros = [], dc = [];
    col.forEach(function (y, m) { if (y === "X") dc.push(m); else if (y) ones.push(m); else zeros.push(m); });
    var sopC = minCover(n, ones, dc), posC = minCover(n, zeros, dc);
    var sop = !ones.length ? "0" : sopC.map(function (t) { return sopTerm(vars, t); }).join(" + ");
    var pos = !zeros.length ? "1" : posC.map(function (t) { return posTerm(vars, t); }).join("");
    var full = { v: 0, mask: 0 };
    var cSop = ones.map(function (m) { full.v = m; return sopTerm(vars, full); }).join(" + ") || "0";
    var cPos = zeros.map(function (m) { full.v = m; return posTerm(vars, full); }).join("") || "1";
    return { ones: ones, zeros: zeros, dc: dc, sop: sop, pos: pos, canSop: cSop, canPos: cPos,
      sopLits: sopC.reduce(function (s, t) { return s + lits(n, t); }, 0), posLits: posC.reduce(function (s, t) { return s + lits(n, t); }, 0) };
  }
  function parseMinterms(text, n) { // "1,3,5,7" or "Σm(1,3,7) + d(2,6)" or "m(…) d(…)"
    var s = String(text).replace(/\s+/g, ""), size = 1 << n, col = [], k;
    for (k = 0; k < size; k++) col.push(0);
    if (!s) uerr("اكتب أرقام الـ minterms.");
    var dm = /d\(([^)]*)\)/i.exec(s), main = s.replace(/[+,]?d\([^)]*\)/i, "");
    var mm = /\(([^)]*)\)/.exec(main), list = mm ? mm[1] : main.replace(/^(Σ|∑|sum)?m?/i, "");
    function nums(str, val) {
      str.split(/[,،]+/).filter(Boolean).forEach(function (x) {
        if (!/^\d+$/.test(x)) uerr("«" + x + "» ليس رقمًا.");
        var m = +x; if (m >= size) uerr("الرقم " + m + " أكبر من آخر صف (" + (size - 1) + ") لـ " + n + " متغيرات.");
        col[m] = val;
      });
    }
    nums(list, 1); if (dm) nums(dm[1], "X");
    return col;
  }

  var engine = { parse: parse, parseMany: parseMany, ev: ev, show: show, terms: terms, table: table, analyse: analyse, minCover: minCover, parseMinterms: parseMinterms, sortVars: sortVars, MAXV: MAXV };

  /* ---------- page ---------- */
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  var LS = "cv-tt";
  function ls(v) { try { if (v === undefined) return JSON.parse(localStorage.getItem(LS) || "{}"); localStorage.setItem(LS, JSON.stringify(v)); } catch (e) { return {}; } }
  var EXAMPLES = [
    ["a'b + ab'c", "مثال بسيط"], ["F = xy + x'z\nG = x ⊕ y ⊕ z", "مخرجان"], ["(A + B)(A' + C)", "حاصل ضرب"],
    ["S = A ⊕ B ⊕ Cin\nCout = AB + Cin(A ⊕ B)", "Full Adder"], ["(ab)' ⊙ c", "NAND و XNOR"]
  ];

  function render(root) {
    var st = ls();
    document.title = "صانع جدول الحقيقة — CircuitVision";
    root.innerHTML =
      '<div class="lg-head"><span class="code ltr">Truth Table Maker</span><h1>صانع جدول الحقيقة</h1>' +
      '<p>اكتب أي تعبير منطقي ويطلع لك جدول الحقيقة كاملًا، مع Σm و ΠM، والصيغة القانونية، وأبسط SOP و POS. أو عبّئ الجدول بيدك أو اكتب الـ minterms ويطلع لك التعبير.</p>' +
      '<div class="lg-cta"><a class="btn btn-ghost btn-sm" href="#">→ رجوع للمعمل</a></div></div>' +
      '<nav class="lg-tabs tt-tabs" role="tablist"><a href="#tt" data-m="expr" role="tab">✏️ من تعبير</a><a href="#tt" data-m="fill" role="tab">▦ من الجدول</a><a href="#tt" data-m="mins" role="tab">Σ من الـ minterms</a></nav>' +
      '<section class="card lg-sec" id="tt-in"></section><div id="tt-out" class="tt-out"></div>';
    var mode = st.mode || "expr", inEl = root.querySelector("#tt-in"), out = root.querySelector("#tt-out");
    root.querySelectorAll(".tt-tabs a").forEach(function (a) { a.addEventListener("click", function (ev) { ev.preventDefault(); mode = a.dataset.m; save({ mode: mode }); draw(); }); });
    function save(p) { var s = ls(); Object.keys(p).forEach(function (k) { s[k] = p[k]; }); ls(s); }
    function draw() {
      root.querySelectorAll(".tt-tabs a").forEach(function (a) { a.classList.toggle("cur", a.dataset.m === mode); a.setAttribute("aria-selected", a.dataset.m === mode); });
      out.innerHTML = "";
      if (mode === "expr") drawExpr(); else drawFill(mode === "mins");
    }

    /* --- from an expression --- */
    function drawExpr() {
      inEl.innerHTML = '<h2>اكتب التعبير</h2>' +
        '<textarea id="tt-x" class="input ltr tt-x" rows="3" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="a\'b + ab\'c">' + esc(st.expr || "") + '</textarea>' +
        '<div class="lg-keys tt-keys">' + ["'", "+", "⊕", "⊙", "(", ")", "·"].map(function (k) { return '<button type="button" class="btn btn-ghost btn-sm" data-k="' + esc(k) + '">' + esc(k) + '</button>'; }).join("") + '</div>' +
        '<ul class="tt-help"><li><code>\'</code> <code>~</code> نفي</li><li><code>ab</code> <code>·</code> AND</li><li><code>+</code> OR</li><li><code>⊕</code> <code>^</code> XOR</li><li><code>⊙</code> XNOR</li><li><code>A1</code> <code>Cin</code> أسماء متغيرات</li><li><code>F = …</code> مخرج في كل سطر</li></ul>' +
        '<label class="tt-opt"><input type="checkbox" id="tt-steps"' + (st.steps !== false ? " checked" : "") + '> أعمدة مساعدة لكل حدّ في التعبير (الحل خطوة بخطوة)</label>' +
        '<div class="lg-act"><button type="button" class="btn btn-primary" id="tt-go">اطلع الجدول</button></div>' +
        '<div class="tt-ex"><span class="muted small">أمثلة:</span>' + EXAMPLES.map(function (e, k) { return '<button type="button" class="btn btn-ghost btn-sm" data-ex="' + k + '"><span class="ltr">' + esc(e[1]) + '</span></button>'; }).join("") + '</div>';
      var x = inEl.querySelector("#tt-x");
      inEl.querySelectorAll("[data-k]").forEach(function (b) { b.addEventListener("click", function () { var p = x.selectionStart || x.value.length; x.value = x.value.slice(0, p) + b.dataset.k + x.value.slice(x.selectionEnd || p); x.focus(); x.selectionStart = x.selectionEnd = p + b.dataset.k.length; }); });
      inEl.querySelectorAll("[data-ex]").forEach(function (b) { b.addEventListener("click", function () { x.value = EXAMPLES[+b.dataset.ex][0]; go(); }); });
      inEl.querySelector("#tt-go").addEventListener("click", go);
      inEl.querySelector("#tt-steps").addEventListener("change", function () { if (x.value.trim()) go(); });
      x.addEventListener("keydown", function (e) { if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) { e.preventDefault(); go(); } });
      function go() {
        var steps = inEl.querySelector("#tt-steps").checked;
        st.expr = x.value; st.steps = steps; save({ expr: x.value, steps: steps });
        var P; try { P = parseMany(x.value); } catch (e) { if (!e.user) throw e; out.innerHTML = '<div class="lg-res bad">' + esc(e.message) + '</div>'; return; }
        var vars = P.vars, n = vars.length, rows = table(vars, function () { return 0; });
        var cols = vars.map(function (v) { return { h: v, inp: 1, f: function (r) { return r.v[v]; } }; });
        P.outs.forEach(function (o) {
          if (steps) terms(o.tree).forEach(function (t) { var h = show(t); if (!cols.some(function (c) { return c.h === h; })) cols.push({ h: h, mid: 1, f: function (r) { return ev(t, r.v); } }); });
          cols.push({ h: o.name, o: o, out: 1, f: function (r) { return ev(o.tree, r.v); } });
        });
        var data = rows.map(function (r) { return cols.map(function (c) { return c.f(r); }); });
        var res = P.outs.map(function (o) { var j = cols.findIndex(function (c) { return c.o === o; }); return { name: o.name, src: show(o.tree), a: analyse(vars, data.map(function (d) { return d[j]; })) }; });
        if (!n) { out.innerHTML = '<div class="lg-res">التعبير ثابت بدون متغيرات: قيمته <b class="ltr">' + data[0][data[0].length - 1] + '</b>.</div>'; return; }
        out.innerHTML = tableHtml(cols, rows, data) + results(vars, res) + tools();
        wireTools(cols, rows, data, res, vars);
      }
      if (x.value.trim()) go();
    }

    /* --- from a filled table / from minterms --- */
    function drawFill(mins) {
      var n = st.n || 3, names = (st.names || "A B C D E F").split(/[\s,]+/).filter(Boolean), col = st.col && st.col.length === (1 << n) ? st.col : null;
      inEl.innerHTML = '<h2>' + (mins ? "اكتب الـ minterms" : "عبّئ المخرج") + '</h2>' +
        '<div class="tt-row"><label class="md-f">عدد المتغيرات <select class="select" id="tt-n">' + [2, 3, 4, 5, 6].map(function (k) { return '<option' + (k === n ? " selected" : "") + '>' + k + '</option>'; }).join("") + '</select></label>' +
        '<label class="md-f">أسماء المتغيرات (الأول هو MSB) <input class="input ltr" id="tt-names" value="' + esc(names.slice(0, n).join(" ")) + '" autocomplete="off" spellcheck="false"></label>' +
        '<label class="md-f">اسم المخرج <input class="input ltr" id="tt-on" value="' + esc(st.oname || "F") + '" autocomplete="off" spellcheck="false" style="max-width:90px"></label></div>' +
        (mins ? '<label class="md-f">الـ minterms <input class="input ltr" id="tt-m" placeholder="Σm(1, 3, 5, 7) + d(2, 6)" value="' + esc(st.mins || "") + '" autocomplete="off" spellcheck="false"></label><p class="muted small">مثل <span class="ltr">1, 3, 5</span> أو <span class="ltr">Σm(1,3,5) + d(0,6)</span> — d للحالات اللي ما تهمّ (don\'t care).</p><div class="lg-act"><button type="button" class="btn btn-primary" id="tt-go">اطلع الجدول والتعبير</button></div>'
          : '<p class="muted small">اضغط خانة المخرج في الجدول تحت لتبدّل بين 0 و 1 و X (ما تهمّ). التعبير يتحدّث مباشرة.</p><div class="lg-act"><button type="button" class="btn btn-ghost btn-sm" id="tt-clr">كلّه 0</button><button type="button" class="btn btn-ghost btn-sm" id="tt-inv">اعكس</button></div>');
      function vars() {
        var raw = inEl.querySelector("#tt-names").value.split(/[\s,]+/).filter(Boolean), v = [];
        for (var k = 0; k < n; k++) { var nm = raw[k] && /^(?:[A-Z][a-z]+\d*|[A-Za-z]\d*)$/.test(raw[k]) && v.indexOf(raw[k]) < 0 ? raw[k] : "ABCDEF"[k]; v.push(nm); }
        return v;
      }
      function oname() { var o = inEl.querySelector("#tt-on").value.trim(); return /^[A-Za-z][A-Za-z0-9_]*$/.test(o) ? o : "F"; }
      inEl.querySelector("#tt-n").addEventListener("change", function () { n = +this.value; st.n = n; st.col = null; save({ n: n, col: null }); drawFill(mins); });
      inEl.querySelector("#tt-names").addEventListener("change", function () { st.names = this.value; save({ names: this.value }); paint(); });
      inEl.querySelector("#tt-on").addEventListener("change", function () { st.oname = this.value; save({ oname: this.value }); paint(); });
      if (!col) { col = []; for (var k = 0; k < (1 << n); k++) col.push(0); }
      if (mins) {
        var mi = inEl.querySelector("#tt-m");
        var goM = function () { st.mins = mi.value; save({ mins: mi.value }); try { col = parseMinterms(mi.value, n); } catch (e) { if (!e.user) throw e; out.innerHTML = '<div class="lg-res bad">' + esc(e.message) + '</div>'; return; } paint(); };
        inEl.querySelector("#tt-go").addEventListener("click", goM);
        mi.addEventListener("keydown", function (e) { if (e.key === "Enter") goM(); });
        if (mi.value.trim()) goM(); else out.innerHTML = "";
      } else {
        inEl.querySelector("#tt-clr").addEventListener("click", function () { col = col.map(function () { return 0; }); keep(); paint(); });
        inEl.querySelector("#tt-inv").addEventListener("click", function () { col = col.map(function (y) { return y === "X" ? "X" : 1 - y; }); keep(); paint(); });
        paint();
      }
      function keep() { st.col = col; save({ col: col }); }
      function paint() {
        var V = vars(), on = oname(), rows = table(V, function () { return 0; });
        var cols = V.map(function (v) { return { h: v, inp: 1, f: function (r) { return r.v[v]; } }; }).concat([{ h: on, out: 1, f: function (r) { return col[r.m]; } }]);
        var data = rows.map(function (r) { return cols.map(function (c) { return c.f(r); }); });
        var res = [{ name: on, a: analyse(V, col) }];
        out.innerHTML = tableHtml(cols, rows, data, !mins) + results(V, res) + tools();
        wireTools(cols, rows, data, res, V);
        if (!mins) out.querySelectorAll("button.tt-bit").forEach(function (b) {
          b.addEventListener("click", function () { var m = +b.dataset.m, cyc = [0, 1, "X"]; col[m] = cyc[(cyc.indexOf(col[m]) + 1) % 3]; keep(); paint(); var nb = out.querySelector('button.tt-bit[data-m="' + m + '"]'); if (nb) nb.focus(); });
        });
      }
    }

    /* --- shared views --- */
    function tableHtml(cols, rows, data, editable) {
      var nIn = cols.filter(function (c) { return c.inp; }).length;
      return '<section class="card lg-sec"><h2>جدول الحقيقة <span class="muted small ltr">' + rows.length + ' rows</span></h2><div class="lg-tw"><table class="lg-t ltr tt-t"><thead><tr><th class="tt-m">m</th>' +
        cols.map(function (c, j) { return '<th class="' + (c.out ? "o" : c.mid ? "tt-mid" : "") + (j === nIn ? " tt-sep" : "") + '">' + esc(c.h) + '</th>'; }).join("") + '</tr></thead><tbody>' +
        rows.map(function (r, i) {
          return '<tr class="' + ((data[i][data[i].length - 1] === 1) ? "tt-on" : "") + '"><td class="tt-m">' + r.m + '</td>' + data[i].map(function (v, j) {
            var c = cols[j], cls = (c.out ? "tt-o" : c.mid ? "tt-mid" : "") + (j === nIn ? " tt-sep" : "");
            if (editable && c.out) return '<td class="' + cls + '"><button type="button" class="bit tt-bit" data-m="' + r.m + '" aria-label="m' + r.m + '">' + v + '</button></td>';
            return '<td class="' + cls + (v === 1 && c.out ? " tt-1" : "") + '">' + v + '</td>';
          }).join("") + '</tr>';
        }).join("") + '</tbody></table></div></section>';
    }
    function results(vars, res) {
      return res.map(function (r) {
        var a = r.a, nm = esc(r.name), arg = "(" + vars.join(", ") + ")";
        var line = function (lbl, val, hl) { return '<div class="tt-l' + (hl ? " tt-hl" : "") + '"><span class="tt-k">' + lbl + '</span><code class="ltr">' + val + '</code><button type="button" class="btn btn-ghost btn-sm tt-cp" data-cp="' + esc(val.replace(/<[^>]+>/g, "")) + '" aria-label="نسخ">⧉</button></div>'; };
        var sig = nm + arg + " = Σm(" + a.ones.join(", ") + ")" + (a.dc.length ? " + d(" + a.dc.join(", ") + ")" : "");
        var pi = nm + arg + " = ΠM(" + a.zeros.join(", ") + ")" + (a.dc.length ? " · D(" + a.dc.join(", ") + ")" : "");
        var big = (1 << vars.length) > 16;
        return '<section class="card lg-sec tt-res"><h2><span class="ltr">' + nm + '</span>' + (r.src ? ' <span class="muted small ltr">= ' + esc(r.src) + '</span>' : "") + '</h2>' +
          line("أبسط SOP", esc(nm + " = " + a.sop), 1) + '<p class="muted small tt-cnt">' + a.sopLits + ' literal' + (a.sopLits === 1 ? "" : "s") + '</p>' +
          line("أبسط POS", esc(nm + " = " + a.pos), 1) + '<p class="muted small tt-cnt">' + a.posLits + ' literal' + (a.posLits === 1 ? "" : "s") + '</p>' +
          line("مجموع الـ minterms", esc(sig)) + line("ضرب الـ maxterms", esc(pi)) +
          '<details class="tt-can"><summary>الصيغة القانونية الكاملة (Canonical)' + (big ? ' <span class="muted small">طويلة</span>' : "") + '</summary>' + line("SOP", esc(nm + " = " + a.canSop)) + line("POS", esc(nm + " = " + a.canPos)) + '</details>' +
          (a.dc.length ? '<p class="muted small">الحالات X استُخدمت 1 أو 0 حسب ما يبسّط أكثر.</p>' : "") + '</section>';
      }).join("");
    }
    function tools() { return '<div class="lg-act tt-tools"><button type="button" class="btn btn-ghost btn-sm" id="tt-copy">نسخ الجدول نصًا</button><button type="button" class="btn btn-ghost btn-sm" id="tt-csv">تنزيل CSV (Excel)</button></div>'; }
    function wireTools(cols, rows, data) {
      function txt(sep) { return [["m"].concat(cols.map(function (c) { return c.h; }))].concat(rows.map(function (r, i) { return [r.m].concat(data[i]); })).map(function (l) { return l.map(function (x) { x = String(x); return sep === "," && /[",]/.test(x) ? '"' + x.replace(/"/g, '""') + '"' : x; }).join(sep); }).join("\n"); }
      out.querySelector("#tt-copy").addEventListener("click", function () { copy(txt("\t"), this); });
      out.querySelector("#tt-csv").addEventListener("click", function () {
        var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob(["﻿" + txt(",")], { type: "text/csv" })); a.download = "truth-table.csv"; document.body.appendChild(a); a.click(); a.remove();
      });
      out.querySelectorAll(".tt-cp").forEach(function (b) { b.addEventListener("click", function () { copy(b.dataset.cp, b); }); });
    }
    function copy(text, btn) {
      var done = function () { var o = btn.textContent; btn.textContent = "✓"; setTimeout(function () { btn.textContent = o; }, 1200); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, fallback); else fallback();
      function fallback() { var t = document.createElement("textarea"); t.value = text; document.body.appendChild(t); t.select(); try { document.execCommand("copy"); done(); } catch (e) {} t.remove(); }
    }
    draw();
  }

  CV.tt = { engine: engine, render: render };
})();
