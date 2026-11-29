/* CircuitVision — topic problem generator (core).
   The circuit engine (gen.js) draws a random circuit and solves it by MNA. This module covers everything
   that is a formula or a short derivation rather than a drawn network: charge and energy, dividers,
   inductors and capacitors, transformers, first- and second-order responses, three-phase, frequency
   response, two-port parameters.
   Every problem is built from random parameters, carries its own answer, a worked solution, hints, and
   the wrong answers a student is likely to give (so Smart Feedback can name the mistake).
   Chapter files register generators with CV.topics.def(chapter, id, level, title, make).
   Answer kinds:  num { v (SI), u (unit set) }   choice { options }   ph { z {re,im}, u } */
(function (root) {
  "use strict";
  var CV = root.CV = root.CV || {};

  /* ---------- randomness ---------- */
  function rng(seed) {
    var s = seed >>> 0;
    var f = function () { s += 0x6D2B79F5; var t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    f.pick = function (a) { return a[Math.floor(f() * a.length)]; };
    f.chance = function (p) { return f() < (p === undefined ? 0.5 : p); };
    f.shuffle = function (a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(f() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
    return f;
  }

  /* ---------- formatting ---------- */
  function fmt(v) {
    if (!isFinite(v)) return "—";
    if (Math.abs(v) < 1e-12) return "0";
    var a = Math.abs(v), s = a >= 1e5 || a < 1e-3 ? Number(v.toPrecision(4)).toExponential().replace("e+", "×10^").replace("e-", "×10^-") : Number(v.toPrecision(4)).toString();
    return s.replace(/^-/, "−");
  }
  var PFX = [[1e9, "G"], [1e6, "M"], [1e3, "k"], [1, ""], [1e-3, "m"], [1e-6, "µ"], [1e-9, "n"], [1e-12, "p"]];
  function eng(v, u) {
    if (v === 0) return "0 " + u;
    var a = Math.abs(v);
    for (var i = 0; i < PFX.length; i++) if (a >= PFX[i][0] * 0.99995) return fmt(v / PFX[i][0]) + " " + PFX[i][1] + u;
    return fmt(v / 1e-12) + " p" + u;
  }
  var L = function (s) { return "<span class='ltr'>" + s + "</span>"; };
  var EQ = function (s) { return "<span class='eq-i'>" + s + "</span>"; };
  var E = function (v, u) { return L(eng(v, u)); };          // an engineering value inside Arabic text
  var N = function (v, u) { return L(fmt(v) + (u ? " " + u : "")); };

  /* ---------- units (factor to the SI base) ---------- */
  var UNITS = {
    A: [["mA", 1e-3], ["A", 1]], V: [["mV", 1e-3], ["V", 1], ["kV", 1e3]], W: [["mW", 1e-3], ["W", 1], ["kW", 1e3]],
    Ohm: [["Ω", 1], ["kΩ", 1e3]], VA: [["VA", 1], ["kVA", 1e3]], VAR: [["VAR", 1], ["kVAR", 1e3]],
    F: [["pF", 1e-12], ["nF", 1e-9], ["µF", 1e-6], ["mF", 1e-3], ["F", 1]], H: [["µH", 1e-6], ["mH", 1e-3], ["H", 1]],
    s: [["µs", 1e-6], ["ms", 1e-3], ["s", 1]], J: [["mJ", 1e-3], ["J", 1], ["kJ", 1e3], ["Wh", 3600], ["kWh", 3.6e6]],
    C: [["µC", 1e-6], ["mC", 1e-3], ["C", 1]], Hz: [["Hz", 1], ["kHz", 1e3]], rads: [["rad/s", 1], ["krad/s", 1e3]],
    S: [["mS", 1e-3], ["S", 1]], Vs: [["V/s", 1], ["kV/s", 1e3]], As: [["A/s", 1], ["kA/s", 1e3]],
    dB: [["dB", 1]], deg: [["°", 1]], none: [["بدون وحدة", 1]], pct: [["%", 1]], Wb: [["Wb", 1]]
  };
  Object.keys(UNITS).forEach(function (k) { UNITS[k] = UNITS[k].map(function (x) { return { l: x[0], f: x[1] }; }); });

  /* ---------- builders used by the chapter files ---------- */
  function A(v, u, def) { return { kind: "num", v: v, u: u, def: def }; }                       // numeric answer, def = unit label shown first
  function PH(re, im, u) { return { kind: "ph", z: { re: re, im: im }, u: u }; }
  function W(v, type, why, hint) { return { value: v, type: type, why: why, hint: hint }; }      // a likely wrong answer
  function CHOICE(right, whyRight, wrongs) {                                                     // multiple choice: wrongs = [[text, why, type]]
    var o = [{ t: right, correct: true, why: whyRight }];
    wrongs.forEach(function (w) { o.push({ t: w[0], correct: false, why: w[1], type: w[2] || "conceptual" }); });
    return { kind: "choice", options: o };
  }
  function norm180(d) { d = ((d % 360) + 540) % 360 - 180; return d === -180 ? 180 : d; }
  var D2R = Math.PI / 180;

  /* ---------- complex helpers (for the AC chapters) ---------- */
  var Cx = {
    c: function (re, im) { return { re: re, im: im || 0 }; },
    add: function (a, b) { return { re: a.re + b.re, im: a.im + b.im }; },
    sub: function (a, b) { return { re: a.re - b.re, im: a.im - b.im }; },
    mul: function (a, b) { return { re: a.re * b.re - a.im * b.im, im: a.re * b.im + a.im * b.re }; },
    div: function (a, b) { var d = b.re * b.re + b.im * b.im; return { re: (a.re * b.re + a.im * b.im) / d, im: (a.im * b.re - a.re * b.im) / d }; },
    abs: function (a) { return Math.hypot(a.re, a.im); },
    arg: function (a) { return Math.atan2(a.im, a.re) / D2R; },
    pol: function (m, deg) { return { re: m * Math.cos(deg * D2R), im: m * Math.sin(deg * D2R) }; },
    rect: function (z, u) { var r = fmt(z.re), i = fmt(Math.abs(z.im)); return r + (z.im < 0 ? " − j" : " + j") + i + (u ? " " + u : ""); },
    polar: function (z, u) { return fmt(Cx.abs(z)) + (u ? " " + u : "") + " ∠ " + fmt(Cx.arg(z)) + "°"; }
  };
  function solve2(a, b, c, d, e, f) { var det = a * d - b * c; return [(e * d - b * f) / det, (a * f - e * c) / det]; }
  function par(a, b) { return a * b / (a + b); }

  /* ---------- figures: a tiny schematic kit (strokes come from CSS, see practice.css .tf) ---------- */
  var g = function (x, y, rot, inner) { return "<g transform='translate(" + x + " " + y + ")" + (rot ? " rotate(" + rot + ")" : "") + "'>" + inner + "</g>"; };
  var P = function (d) { return "<path d='" + d + "'/>"; };
  var T = function (x, y, s, cls) { return "<text x='" + x + "' y='" + y + "' text-anchor='middle'" + (cls ? " class='" + cls + "'" : "") + ">" + s + "</text>"; };
  var fx = {
    res: function (x, y, rot, lab, lx, ly) { return g(x, y, rot, P("M0 0h5l6-9 12 18 12-18 12 18 12-18 6 9h5")) + (lab ? T(lx === undefined ? x + 35 : lx, ly === undefined ? y - 16 : ly, lab) : ""); },
    cap: function (x, y, rot, lab, lx, ly) { return g(x, y, rot, P("M0 0h26M26 -12v24M34 -12v24M34 0h26")) + (lab ? T(lx === undefined ? x + 30 : lx, ly === undefined ? y - 20 : ly, lab) : ""); },
    ind: function (x, y, rot, lab, lx, ly) { return g(x, y, rot, P("M0 0h2a7 7 0 0 1 14 0a7 7 0 0 1 14 0a7 7 0 0 1 14 0a7 7 0 0 1 14 0h2")) + (lab ? T(lx === undefined ? x + 30 : lx, ly === undefined ? y - 16 : ly, lab) : ""); },
    vs: function (x, y, lab, lx, ly, flip) { return "<circle cx='" + x + "' cy='" + y + "' r='16'/>" + T(x, y + (flip ? 14 : -5), "+", "sg") + T(x, y + (flip ? -5 : 14), "−", "sg") + (lab ? T(lx === undefined ? x - 30 : lx, ly === undefined ? y + 4 : ly, lab) : ""); },
    acs: function (x, y, lab, lx, ly) { return "<circle cx='" + x + "' cy='" + y + "' r='16'/>" + P("M" + (x - 9) + " " + y + "q4.5 -9 9 0t9 0") + (lab ? T(lx === undefined ? x - 30 : lx, ly === undefined ? y + 4 : ly, lab) : ""); },
    cs: function (x, y, lab, lx, ly) { return "<circle cx='" + x + "' cy='" + y + "' r='16'/>" + P("M" + x + " " + (y + 9) + "v-18m-5 7l5-7 5 7") + (lab ? T(lx === undefined ? x - 28 : lx, ly === undefined ? y + 4 : ly, lab) : ""); },
    dep: function (x, y, lab, lx, ly, horiz) {       // diamond; horiz = true puts + on the right and − on the left
      var sg = horiz ? T(x + 9, y + 4, "+", "sg") + T(x - 9, y + 4, "−", "sg") : T(x, y - 4, "+", "sg") + T(x, y + 14, "−", "sg");
      return P("M" + x + " " + (y - 18) + "l18 18-18 18-18-18z") + sg + (lab ? T(lx === undefined ? x - 36 : lx, ly === undefined ? y + 4 : ly, lab) : "");
    },
    w: function (d) { return P(d); },
    dot: function (x, y) { return "<circle class='jd' cx='" + x + "' cy='" + y + "' r='3.2'/>"; },
    arrow: function (x, y, rot, lab, lx, ly) { return g(x, y, rot, P("M0 0h26m-7 -5l7 5-7 5")) + (lab ? T(lx === undefined ? x + 13 : lx, ly === undefined ? y - 10 : ly, lab, "acc") : ""); },
    tx: function (x, y, s, cls) { return T(x, y, s, cls); }
  };
  function svg(w, h, body, label) { return "<svg class='tf' viewBox='0 0 " + w + " " + h + "' role='img' aria-label='" + (label || "شكل الدائرة") + "' xmlns='http://www.w3.org/2000/svg'>" + body + "</svg>"; }

  /* ---------- registry ---------- */
  var GENS = [];
  function def(ch, id, lv, title, make) { GENS.push({ ch: ch, id: id, lv: lv, title: title, make: make }); }

  var CHAPTERS = [
    { id: "c1-variables", course: "c1", ar: "متغيرات الدائرة", en: "Circuit Variables", engine: null },
    { id: "c1-elements", course: "c1", ar: "عناصر الدائرة", en: "Circuit Elements", engine: { label: "قوانين أوم وكيرشوف", cfg: { fam: "auto", type: "mix", dep: false } } },
    { id: "c1-resistive", course: "c1", ar: "دوائر المقاومات البسيطة", en: "Simple Resistive Circuits", engine: { label: "مقاومة مكافئة (توالي، توازي، Δ-Y)", cfg: { fam: "auto", type: "Req", dep: false } } },
    { id: "c1-techniques", course: "c1", ar: "طرق تحليل الدوائر", en: "Techniques of Circuit Analysis", engine: { label: "عقد، حلقات، ثيفنن، تراكب", cfg: { fam: "auto", type: "vN", dep: false } } },
    { id: "c1-sinusoidal", course: "c1", ar: "الحالة المستقرة الجيبية", en: "Sinusoidal Steady-State", engine: { label: "دوائر AC بالفيزورات", cfg: { fam: "auto", type: "acI", dep: false } } },
    { id: "c1-power", course: "c1", ar: "حسابات القدرة AC", en: "Sinusoidal Power", engine: { label: "قدرة AC على دائرة مرسومة", cfg: { fam: "auto", type: "acPow", dep: false } } },
    { id: "c2-lc", course: "c2", ar: "الملفات والمكثفات", en: "Inductance and Capacitance", engine: null },
    { id: "c2-coupled", course: "c2", ar: "الملفات المقترنة والمحولات", en: "Coupled Coils and Transformers", engine: null },
    { id: "c2-first-order", course: "c2", ar: "استجابة RL و RC", en: "First-Order Circuits", engine: null },
    { id: "c2-rlc", course: "c2", ar: "استجابة RLC", en: "Natural and Step Response of RLC", engine: null },
    { id: "c2-three-phase", course: "c2", ar: "الدوائر ثلاثية الطور", en: "Three-Phase Circuits", engine: null },
    { id: "c2-frequency", course: "c2", ar: "الاستجابة الترددية", en: "Frequency Response", engine: null },
    { id: "c2-two-port", course: "c2", ar: "شبكات المنفذين", en: "Two-Port Networks", engine: null }
  ];
  var LEVELS = { 1: "أساسي", 2: "متوسط", 3: "امتحان" };

  function list(ch) { return GENS.filter(function (x) { return !ch || x.ch === ch; }).map(function (x) { return { id: x.id, ch: x.ch, lv: x.lv, title: x.title }; }); }

  function valid(p) {
    if (!p || !p.html || !p.ans) return false;
    if (p.ans.kind === "num") return isFinite(p.ans.v) && Math.abs(p.ans.v) < 1e12 && (Math.abs(p.ans.v) > 1e-12 || p.ans.zero);
    if (p.ans.kind === "ph") return isFinite(p.ans.z.re) && isFinite(p.ans.z.im) && Cx.abs(p.ans.z) > 1e-12;
    if (p.ans.kind === "choice") return p.ans.options.length >= 3 && p.ans.options.filter(function (o) { return o.correct; }).length === 1;
    return false;
  }

  /* generate({ seed, ch, id, lv }) → a problem, or null when the filter matches nothing */
  function generate(o) {
    o = o || {};
    var pool = GENS.filter(function (x) { return (!o.ch || x.ch === o.ch) && (!o.id || x.id === o.id) && (!o.lv || x.lv === o.lv); });
    if (!pool.length) return null;
    var seed = (o.seed >>> 0) || (Math.floor(Math.random() * 900000) + 100000);
    for (var k = 0; k < 60; k++) {
      var s = seed + k * 7919, R = rng(s), gn = R.pick(pool), p = null;
      try { p = gn.make(R); } catch (e) { p = null; }
      if (!valid(p)) continue;
      p.seed = seed; p.gid = gn.id; p.ch = gn.ch; p.lv = gn.lv; p.title = gn.title;
      p.steps = p.steps || []; p.hints = p.hints || [];
      // a listed mistake only helps if it is a different number from the right answer
      p.wrong = (p.wrong || []).filter(function (w) {
        if (p.ans.kind === "ph") return w.value && isFinite(w.value.re) && isFinite(w.value.im) && Cx.abs(Cx.sub(w.value, p.ans.z)) > 0.02 * Cx.abs(p.ans.z);
        return isFinite(w.value) && Math.abs(w.value - p.ans.v) > 0.011 * Math.abs(p.ans.v);
      });
      if (p.ans.kind === "choice") { var R2 = rng(s + 1); p.ans.options = R2.shuffle(p.ans.options); }
      return p;
    }
    return null;
  }

  CV.topics = {
    def: def, generate: generate, list: list, CHAPTERS: CHAPTERS, LEVELS: LEVELS, UNITS: UNITS, rng: rng,
    h: { fmt: fmt, eng: eng, L: L, EQ: EQ, E: E, N: N, A: A, PH: PH, W: W, CHOICE: CHOICE, Cx: Cx, solve2: solve2, par: par, norm180: norm180, D2R: D2R, fx: fx, svg: svg },
    all: function () { return GENS; }
  };
})(typeof window !== "undefined" ? window : globalThis);
