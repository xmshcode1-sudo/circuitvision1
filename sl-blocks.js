/* CircuitVision — the block library of the Simulink section: the Specialized Power Systems blocks (and the Simulink blocks
   that go with them) with their ports, the parameters of their Block Parameters dialog (labels and defaults as in Simulink),
   their icons, and how each one enters the simulation (sl-engine.js): .elec stamps the electrical part, .sig computes the signals.
   CV.sl.blocks[type] and the Library Browser tree CV.sl.lib. */
(function () {
  "use strict";
  var root = typeof window !== "undefined" ? window : global;
  var CV = root.CV = root.CV || {};
  var SL = CV.sl = CV.sl || {};
  var PI2 = 2 * Math.PI, D2R = Math.PI / 180;
  function P(id, k, x, y, d, lab) { return { id: id, k: k, x: x, y: y, d: d, lab: lab }; }
  function num(l, k, d) { return { k: k, l: l, d: d, t: "n" }; }
  function vec(l, k, d) { return { k: k, l: l, d: d, t: "v" }; }
  function sel(l, k, d, o) { return { k: k, l: l, d: d, t: "s", o: o }; }
  function chk(l, k, d) { return { k: k, l: l, d: d, t: "b" }; }
  function txt(l, k, d) { return { k: k, l: l, d: d, t: "txt" }; }
  /* ---------- icon pieces (local coordinates, black on white like Simulink) ---------- */
  function L(pts) { return '<polyline points="' + pts.map(function (p) { return p.join(","); }).join(" ") + '"/>'; }
  function T(x, y, s, sz, a) { return '<text x="' + x + '" y="' + y + '" font-size="' + (sz || 9) + '" text-anchor="' + (a || "middle") + '">' + s + "</text>"; }
  function zig(x0, y, w) { var p = [[x0, y]], n = 6, s = w / n; for (var i = 0; i < n; i++) p.push([x0 + s * (i + 0.5), y + (i % 2 ? 4 : -4)]); p.push([x0 + w, y]); return L(p); }
  function coil(x0, y, w) { var n = 3, r = w / n / 2, d = "M" + x0 + "," + y; for (var i = 0; i < n; i++) d += " a" + r + "," + r + " 0 0 1 " + 2 * r + ",0"; return '<path d="' + d + '"/>'; }
  function cap(x0, y, w) { var m = x0 + w / 2; return L([[x0, y], [m - 2, y]]) + L([[m - 2, y - 6], [m - 2, y + 6]]) + L([[m + 2, y - 6], [m + 2, y + 6]]) + L([[m + 2, y], [x0 + w, y]]); }
  function vzig(x, y0, h) { var p = [[x, y0]], n = 6, s = h / n; for (var i = 0; i < n; i++) p.push([x + (i % 2 ? 4 : -4), y0 + s * (i + 0.5)]); p.push([x, y0 + h]); return L(p); }
  function vcoil(x, y0, h) { var n = 3, r = h / n / 2, d = "M" + x + "," + y0; for (var i = 0; i < n; i++) d += " a" + r + "," + r + " 0 0 1 0," + 2 * r; return '<path d="' + d + '"/>'; }
  function vcap(x, y0, h) { var m = y0 + h / 2; return L([[x, y0], [x, m - 2]]) + L([[x - 6, m - 2], [x + 6, m - 2]]) + L([[x - 6, m + 2], [x + 6, m + 2]]) + L([[x, m + 2], [x, y0 + h]]); }
  function sine(cx, cy, w, h) { var p = []; for (var i = 0; i <= 16; i++) p.push([+(cx - w / 2 + w * i / 16).toFixed(1), +(cy - h * Math.sin(PI2 * i / 16)).toFixed(1)]); return L(p); }
  function diode(x0, y, w) { var m = x0 + w / 2; return L([[x0, y], [m - 5, y]]) + '<polygon points="' + (m - 5) + "," + (y - 6) + " " + (m - 5) + "," + (y + 6) + " " + (m + 5) + "," + y + '" fill="#000"/>' + L([[m + 5, y - 6], [m + 5, y + 6]]) + L([[m + 5, y], [x0 + w, y]]); }
  function types(t) { return { R: /R/.test(t), L: /L/.test(t), C: /C/.test(t) && !/Open/.test(t) }; }
  /* ---------- helpers for the electrical part ---------- */
  function series(E, a, b, R, Lh, C, i0) {   // R, L, C in series from a to b (missing parts are skipped)
    var parts = [];
    if (R !== null && R !== undefined) parts.push(["R", R]); if (Lh !== null && Lh !== undefined) parts.push(["L", Lh]); if (C !== null && C !== undefined) parts.push(["C", C]);
    if (!parts.length) return;
    var x = a;
    parts.forEach(function (q, k) { var y = k === parts.length - 1 ? b : E.node(); if (q[0] === "R") E.R(x, y, q[1]); else if (q[0] === "L") E.L(x, y, q[1], i0); else E.C(x, y, q[1]); x = y; });
  }
  function snub(E, a, b, Rs, Cs) { if (Rs === Infinity || !(Rs >= 0)) return; if (Cs === Infinity) E.R(a, b, Rs); else if (Cs > 0) series(E, a, b, Rs > 0 ? Rs : null, null, Cs); }
  function winState(dt, F) { var n = Math.max(1, Math.round(1 / (F * dt))); return { n: n, k: 0, full: false }; }

  var B = {};
  /* ===== powergui ===== */
  B.powergui = { n: "powergui", w: 66, h: 40, ports: [], noName: false,
    par: [sel("Simulation type:", "type", "Discrete", ["Continuous", "Discrete", "Phasor"]), num("Sample time (s):", "Ts", "50e-6")],
    desc: "powergui (mask) (link)\nEnvironment block for Specialized Power Systems models. Discrete: the electrical model is discretized at the sample time Ts with the Tustin/Backward Euler method.",
    icon: function (p) { return T(33, p.type === "Discrete" ? 17 : 23, p.type || "Discrete", 10) + (p.type === "Discrete" ? T(33, 30, SL.fmt(+p.Ts || 0) + " s.", 9) : ""); },
    brief: ["بلوك البيئة: لازم يكون في كل نموذج Specialized Power Systems مرة واحدة، ومنه نختار نوع المحاكاة وزمن العينة Ts.", "The environment block: every Specialized Power Systems model needs exactly one; it sets the simulation type and the sample time Ts."] };
  /* ===== sources ===== */
  B.DCV = { n: "DC Voltage Source", w: 30, h: 50, ports: [P("+", "e", 15, 0, "t"), P("-", "e", 15, 50, "b")],
    par: [num("Amplitude (V):", "A", "100")], desc: "DC Voltage Source (mask) (link)\nIdeal DC voltage source.",
    icon: function () { return L([[15, 0], [15, 20]]) + L([[4, 20], [26, 20]]) + '<line x1="9" y1="27" x2="21" y2="27" stroke-width="2.4"/>' + L([[15, 27], [15, 50]]) + T(24, 14, "+", 10); },
    elec: function (b, p, E) { E.V(E.n("+"), E.n("-"), function () { return p.A; }, { w: 0, A: p.A }); },
    brief: ["مصدر جهد مستمر مثالي: قيمته Amplitude بالفولت، طرفه الموجب فوق.", "An ideal DC voltage source: Amplitude in volts, + terminal on top."] };
  B.ACV = { n: "AC Voltage Source", w: 36, h: 50, ports: [P("+", "e", 18, 0, "t"), P("-", "e", 18, 50, "b")],
    par: [num("Peak amplitude (V):", "A", "100"), num("Phase (deg):", "ph", "0"), num("Frequency (Hz):", "f", "60"), num("Sample time:", "Ts", "0")],
    desc: "AC Voltage Source (mask) (link)\nIdeal sinusoidal AC voltage source.",
    icon: function () { return L([[18, 0], [18, 11]]) + '<circle cx="18" cy="25" r="14" fill="#fff"/>' + sine(18, 25, 18, 5) + L([[18, 39], [18, 50]]) + T(30, 9, "+", 10); },
    elec: function (b, p, E) { var w = PI2 * p.f, ph = p.ph * D2R; E.V(E.n("+"), E.n("-"), function (t) { return p.A * Math.sin(w * t + ph); }, { w: w, A: p.A, ph: ph }); },
    brief: ["مصدر جهد متردد مثالي: v = Vm·sin(2πft + φ). انتبه: نكتب القيمة العظمى (Peak) وليست RMS.", "An ideal AC voltage source: v = Vm·sin(2πft + φ). Note: you enter the peak value, not the RMS."] };
  B.CVS = { n: "Controlled Voltage Source", w: 40, h: 50, ports: [P("s", "i", 0, 25, "l"), P("+", "e", 22, 0, "t"), P("-", "e", 22, 50, "b")],
    par: [sel("Source type:", "st", "AC", ["AC", "DC"]), num("Initial amplitude:", "A0", "0")], desc: "Controlled Voltage Source (mask) (link)\nThe output voltage is the Simulink signal s.",
    icon: function () { return L([[22, 0], [22, 13]]) + '<polygon points="22,13 34,25 22,37 10,25" fill="#fff"/>' + T(22, 23, "+", 8) + T(22, 33, "−", 8) + L([[22, 37], [22, 50]]) + L([[0, 25], [10, 25]]) + T(5, 21, "s", 8); },
    elec: function (b, p, E) { var g = E.inp("s"); E.V(E.n("+"), E.n("-"), function () { return g(); }); },
    brief: ["مصدر جهد قيمته إشارة Simulink تدخل من المنفذ s.", "A voltage source whose value is the Simulink signal at port s."] };
  B.Source3 = { n: "Three-Phase Source", w: 54, h: 66,
    ports: function (p) { var a = [P("A", "e", 54, 15, "r"), P("B", "e", 54, 33, "r"), P("C", "e", 54, 51, "r")]; if (p.conn === "Yn") a.push(P("N", "e", 27, 66, "b")); return a; },
    par: [num("Phase-to-phase voltage (Vrms):", "V", "25e3"), num("Phase angle of phase A (degrees):", "ph", "0"), num("Frequency (Hz):", "f", "60"), sel("Internal connection:", "conn", "Yg", ["Y", "Yn", "Yg"]), num("Source resistance (Ohms):", "R", "0.8929"), num("Source inductance (H):", "L", "16.58e-3")],
    gnd: function (p) { return p.conn === "Yg"; },
    desc: "Three-Phase Source (mask) (link)\nThree-phase voltage source in series with an RL branch.",
    icon: function (p) {
      var s = ""; [15, 33, 51].forEach(function (y) { s += '<circle cx="26" cy="' + y + '" r="7" fill="#fff"/>' + sine(26, y, 9, 2.5) + L([[33, y], [54, y]]) + L([[19, y], [10, y]]); });
      s += L([[10, 15], [10, 51]]) + T(47, 12, "A", 7) + T(47, 30, "B", 7) + T(47, 48, "C", 7);
      if (p.conn === "Yg") s += L([[10, 51], [10, 58]]) + L([[5, 58], [15, 58]]) + L([[7, 61], [13, 61]]);
      if (p.conn === "Yn") s += L([[10, 51], [10, 60], [27, 60], [27, 66]]) + T(33, 64, "N", 7);
      return s;
    },
    elec: function (b, p, E) {
      var nn = p.conn === "Yg" ? 0 : p.conn === "Yn" ? E.n("N") : E.node(), vp = p.V * Math.sqrt(2) / Math.sqrt(3), w = PI2 * p.f;
      ["A", "B", "C"].forEach(function (ph, k) {
        var m = E.node(), sh = p.ph * D2R - k * PI2 / 3;
        E.V(m, nn, function (t) { return vp * Math.sin(w * t + sh); }, { w: w, A: vp, ph: sh });
        series(E, m, E.n(ph), p.R > 0 ? p.R : null, p.L > 0 ? p.L : null, null);
        if (!(p.R > 0) && !(p.L > 0)) E.R(m, E.n(ph), 1e-6);
      });
    },
    brief: ["مصدر ثلاثي الطور: نكتب جهد الخط (بين طورين) RMS، والأطوار A وB وC بينها 120°، ومعه مقاومة وملف داخليان.", "A three-phase source: you enter the line (phase-to-phase) RMS voltage; phases A, B and C are 120° apart, with an internal R and L."] };
  /* ===== elements ===== */
  B.Ground = { n: "Ground", w: 20, h: 18, ports: [P("g", "e", 10, 0, "t")], par: [], desc: "Ground (link)\nConnection to the ground.",
    icon: function () { return L([[10, 0], [10, 8]]) + L([[1, 8], [19, 8]]) + L([[4, 12], [16, 12]]) + L([[7, 16], [13, 16]]); },
    brief: ["الأرضي: المرجع اللي تُقاس منه كل الجهود (0 V).", "Ground: the reference every voltage is measured from (0 V)."] };
  var BT = ["RLC", "R", "L", "C", "RL", "RC", "LC", "Open circuit"];
  B.SeriesRLC = { n: "Series RLC Branch", w: 60, h: 24, ports: [P("1", "e", 0, 12, "l"), P("2", "e", 60, 12, "r")],
    par: [sel("Branch type:", "type", "RLC", BT), num("Resistance (Ohms):", "R", "1"), num("Inductance (H):", "L", "1e-3"), num("Capacitance (F):", "C", "1e-6")],
    desc: "Series RLC Branch (mask) (link)\nImplements a series branch of RLC elements. Use the 'Branch type' parameter to add or remove elements from the branch.",
    icon: function (p) {
      var t = types(p.type || "RLC"), parts = []; if (t.R) parts.push(zig); if (t.L) parts.push(coil); if (t.C) parts.push(cap);
      if (!parts.length) return L([[0, 12], [22, 12]]) + L([[38, 12], [60, 12]]);
      var w = 52 / parts.length, s = L([[0, 12], [4, 12]]) + L([[56, 12], [60, 12]]);
      parts.forEach(function (f, k) { s += f(4 + k * w + 1, 12, w - 2) + (k ? L([[4 + k * w - 1, 12], [4 + k * w + 1, 12]]) : ""); });
      return s;
    },
    elec: function (b, p, E) { var t = types(p.type); if (!t.R && !t.L && !t.C) return; series(E, E.n("1"), E.n("2"), t.R ? p.R : null, t.L ? p.L : null, t.C ? p.C : null); },
    brief: ["فرع توالي: مقاومة وملف ومكثف على التوالي، ومن Branch type نختار أي العناصر موجودة (R فقط، RL، RC…).", "A series branch: R, L and C in series; Branch type chooses which elements are present (R only, RL, RC…)."] };
  B.ParallelRLC = { n: "Parallel RLC Branch", w: 60, h: 44, ports: [P("1", "e", 0, 22, "l"), P("2", "e", 60, 22, "r")],
    par: [sel("Branch type:", "type", "RLC", BT.slice(0, 7)), num("Resistance (Ohms):", "R", "1"), num("Inductance (H):", "L", "1e-3"), num("Capacitance (F):", "C", "1e-6")],
    desc: "Parallel RLC Branch (mask) (link)\nImplements a parallel branch of RLC elements.",
    icon: function (p) {
      var t = types(p.type || "RLC"), parts = []; if (t.R) parts.push(zig); if (t.L) parts.push(coil); if (t.C) parts.push(cap);
      var ys = parts.length === 1 ? [22] : parts.length === 2 ? [13, 31] : [8, 22, 36], s = L([[0, 22], [10, 22]]) + L([[50, 22], [60, 22]]) + L([[10, ys[0]], [10, ys[ys.length - 1]]]) + L([[50, ys[0]], [50, ys[ys.length - 1]]]);
      parts.forEach(function (f, k) { s += f(14, ys[k], 32) + L([[10, ys[k]], [14, ys[k]]]) + L([[46, ys[k]], [50, ys[k]]]); });
      return s;
    },
    elec: function (b, p, E) { var t = types(p.type), a = E.n("1"), c = E.n("2"); if (t.R) E.R(a, c, p.R); if (t.L) E.L(a, c, p.L); if (t.C) E.C(a, c, p.C); },
    brief: ["فرع توازي: R وL وC على التوازي بين الطرفين.", "A parallel branch: R, L and C in parallel between the two terminals."] };
  B.ParLoad = { n: "Parallel RLC Load", w: 36, h: 54, ports: [P("1", "e", 18, 0, "t"), P("2", "e", 18, 54, "b")],
    par: [num("Nominal voltage Vn (Vrms):", "Vn", "1000"), num("Nominal frequency fn (Hz):", "fn", "60"), num("Active power P (W):", "P", "10e3"), num("Inductive reactive power QL (positive var):", "QL", "0"), num("Capacitive reactive power QC (negative var):", "QC", "0")],
    desc: "Parallel RLC Load (mask) (link)\nImplements a parallel RLC load. The load is specified by the power it takes at the nominal voltage and frequency.",
    icon: function () { return L([[18, 0], [18, 10]]) + L([[6, 10], [30, 10]]) + L([[6, 44], [30, 44]]) + L([[18, 44], [18, 54]]) + vzig(6, 10, 34) + vcoil(18, 14, 26) + L([[18, 10], [18, 14]]) + L([[18, 40], [18, 44]]) + vcap(30, 10, 34); },
    elec: function (b, p, E) { var a = E.n("1"), c = E.n("2"), w = PI2 * p.fn; if (p.P > 0) E.R(a, c, p.Vn * p.Vn / p.P); if (p.QL > 0) E.L(a, c, p.Vn * p.Vn / (w * p.QL)); if (p.QC > 0) E.C(a, c, p.QC / (w * p.Vn * p.Vn)); },
    brief: ["حمل نعرّفه بالقدرة: P وQL وQC عند الجهد الاسمي Vn، والبلوك يحسب R وL وC بنفسه.", "A load given by its powers: P, QL and QC at the nominal voltage Vn; the block works out R, L and C."] };
  B.Breaker = { n: "Breaker", w: 50, h: 36,
    ports: function (p) { var a = [P("1", "e", 0, 22, "l"), P("2", "e", 50, 22, "r")]; if (p.ext === true || p.ext === "on") a.unshift(P("c", "i", 25, 0, "t")); return a; },
    par: [num("Breaker resistance Ron (Ohms):", "Ron", "0.01"), num("Initial status:", "init", "0"), num("Snubbers resistance Rs (Ohms):", "Rs", "1e6"), num("Snubbers capacitance Cs (F):", "Cs", "inf"), vec("Switching times (s):", "times", "[1/60 5/60]"), chk("External control of switching times", "ext", false)],
    desc: "Breaker (mask) (link)\nImplements a circuit breaker. Its state changes at the switching times, or follows the external control signal c (1 = closed).",
    icon: function () { return L([[0, 22], [12, 22]]) + '<circle cx="14" cy="22" r="2" fill="#000"/>' + L([[14, 22], [34, 12]]) + '<circle cx="36" cy="22" r="2" fill="#000"/>' + L([[36, 22], [50, 22]]) + '<rect x="6" y="6" width="38" height="26" fill="none" stroke-dasharray="2 2" stroke="#888"/>'; },
    elec: function (b, p, E) {
      var a = E.n("1"), c = E.n("2"), ext = p.ext === true || p.ext === "on", g = ext ? E.inp("c") : null, times = (p.times || []).slice().sort(function (x, y) { return x - y; });
      E.SW(a, c, { Ron: p.Ron, on: !!p.init, pre: function (o, t) { if (ext) { o.on = g() > 0; return; } var k = 0; times.forEach(function (x) { if (t >= x - 1e-12) k++; }); o.on = (!!p.init) !== (k % 2 === 1); } });
      snub(E, a, c, p.Rs, p.Cs);
    },
    brief: ["قاطع: يفتح ويغلق في الأزمنة اللي نكتبها في Switching times، يبدأ بحالة Initial status (0 مفتوح، 1 مغلق).", "A breaker: it opens and closes at the Switching times, starting from Initial status (0 open, 1 closed)."] };
  B.Xfmr = { n: "Linear Transformer", w: 50, h: 56, ports: [P("1+", "e", 0, 12, "l"), P("1-", "e", 0, 44, "l"), P("2+", "e", 50, 12, "r"), P("2-", "e", 50, 44, "r")],
    par: [vec("Nominal power and frequency [ Pn(VA) fn(Hz) ]:", "nom", "[250e6 60]"), vec("Winding 1 parameters [ V1(Vrms) R1(pu) L1(pu) ]:", "w1", "[735e3/sqrt(3) 0.002 0.08]"), vec("Winding 2 parameters [ V2(Vrms) R2(pu) L2(pu) ]:", "w2", "[315e3/sqrt(3) 0.002 0.08]"), vec("Magnetization resistance and inductance [ Rm(pu) Lm(pu) ]:", "mag", "[500 500]")],
    desc: "Linear Transformer (mask) (link)\nImplements a two-winding linear transformer. Click the Apply or OK button after a change to the Units popup to confirm the conversion of parameters.",
    icon: function () { return L([[0, 12], [14, 12], [14, 16]]) + vcoil(14, 16, 24) + L([[14, 40], [14, 44], [0, 44]]) + L([[50, 12], [36, 12], [36, 16]]) + '<path d="M36,16 a4,4 0 0 0 0,8 a4,4 0 0 0 0,8 a4,4 0 0 0 0,8"/>' + L([[36, 40], [36, 44], [50, 44]]) + L([[23, 14], [23, 42]]) + L([[27, 14], [27, 42]]) + T(6, 9, "1", 7) + T(44, 9, "2", 7); },
    elec: function (b, p, E) {
      var Pn = p.nom[0], fn = p.nom[1], w = PI2 * fn, V1 = p.w1[0], V2 = p.w2[0], Z1 = V1 * V1 / Pn, Z2 = V2 * V2 / Pn;
      var m = E.node(), s = E.node(), n1 = E.n("1-"), n2 = E.n("2-");
      series(E, E.n("1+"), m, p.w1[1] > 0 ? p.w1[1] * Z1 : null, p.w1[2] > 0 ? p.w1[2] * Z1 / w : null, null); if (!(p.w1[1] > 0) && !(p.w1[2] > 0)) E.R(E.n("1+"), m, 1e-9);
      series(E, s, E.n("2+"), p.w2[1] > 0 ? p.w2[1] * Z2 : null, p.w2[2] > 0 ? p.w2[2] * Z2 / w : null, null); if (!(p.w2[1] > 0) && !(p.w2[2] > 0)) E.R(s, E.n("2+"), 1e-9);
      if (p.mag[0] > 0 && p.mag[0] !== Infinity) E.R(m, n1, p.mag[0] * Z1); if (p.mag[1] > 0 && p.mag[1] !== Infinity) E.L(m, n1, p.mag[1] * Z1 / w);
      E.X(m, n1, s, n2, V1 / V2);
    },
    brief: ["محول خطي: نسبة التحويل V1/V2، ومقاومات وممانعات الملفين بالـ pu على أساس Pn، ومعها فرع المغنطة Rm وLm.", "A linear transformer: ratio V1/V2, winding R and L in pu of Pn, and the magnetizing branch Rm, Lm."] };
  B.RLC3 = { n: "Three-Phase Series RLC Branch", w: 46, h: 66, ports: [P("A", "e", 0, 15, "l"), P("B", "e", 0, 33, "l"), P("C", "e", 0, 51, "l"), P("a", "e", 46, 15, "r"), P("b", "e", 46, 33, "r"), P("c", "e", 46, 51, "r")],
    par: [sel("Branch type:", "type", "RL", BT), num("Resistance R (Ohms):", "R", "1"), num("Inductance L (H):", "L", "1e-3"), num("Capacitance C (F):", "C", "1e-6")],
    desc: "Three-Phase Series RLC Branch (mask) (link)\nImplements a three-phase series RLC branch.",
    icon: function () { var s = ""; [15, 33, 51].forEach(function (y) { s += L([[0, y], [8, y]]) + zig(8, y, 14) + coil(22, y, 16) + L([[38, y], [46, y]]); }); return s; },
    elec: function (b, p, E) { var t = types(p.type); [["A", "a"], ["B", "b"], ["C", "c"]].forEach(function (q) { if (!t.R && !t.L && !t.C) return; series(E, E.n(q[0]), E.n(q[1]), t.R ? p.R : null, t.L ? p.L : null, t.C ? p.C : null); }); },
    brief: ["ثلاثة فروع توالي متطابقة، واحد لكل طور، بين ABC و abc.", "Three identical series branches, one per phase, between ABC and abc."] };
  B.Load3 = { n: "Three-Phase Parallel RLC Load", w: 60, h: 54,
    ports: function (p) { var a = [P("A", "e", 12, 0, "t"), P("B", "e", 30, 0, "t"), P("C", "e", 48, 0, "t")]; if (p.conn === "Y (neutral)") a.push(P("N", "e", 30, 54, "b")); return a; },
    par: [sel("Configuration:", "conn", "Y (grounded)", ["Y (grounded)", "Y (floating)", "Y (neutral)", "Delta"]), num("Nominal phase-to-phase voltage Vn (Vrms):", "Vn", "1000"), num("Nominal frequency fn (Hz):", "fn", "60"), num("Active power P (W):", "P", "10e3"), num("Inductive reactive power QL (positive var):", "QL", "100"), num("Capacitive reactive power Qc (negative var):", "QC", "0")],
    gnd: function (p) { return p.conn === "Y (grounded)"; },
    desc: "Three-Phase Parallel RLC Load (mask) (link)\nImplements a three-phase parallel RLC load.",
    icon: function (p) {
      var s = "";
      [12, 30, 48].forEach(function (x) { s += L([[x, 0], [x, 10]]) + L([[x - 5, 10], [x + 5, 10]]) + vzig(x - 5, 10, 24) + vcoil(x + 5, 12, 20) + L([[x + 5, 10], [x + 5, 12]]) + L([[x + 5, 32], [x + 5, 34]]) + L([[x - 5, 34], [x + 5, 34]]) + L([[x, 34], [x, 40]]); });
      if (p.conn === "Delta") s += '<polygon points="22,44 38,44 30,52" fill="none"/>'; else s += L([[12, 40], [48, 40]]) + (p.conn === "Y (grounded)" ? L([[30, 40], [30, 46]]) + L([[24, 46], [36, 46]]) + L([[27, 50], [33, 50]]) : p.conn === "Y (neutral)" ? L([[30, 40], [30, 54]]) : "");
      return s;
    },
    elec: function (b, p, E) {
      var w = PI2 * p.fn, d = p.conn === "Delta", k = d ? 3 : 1, V2 = p.Vn * p.Vn, nn = p.conn === "Y (grounded)" ? 0 : p.conn === "Y (neutral)" ? E.n("N") : d ? null : E.node();
      var pairs = d ? [["A", "B"], ["B", "C"], ["C", "A"]] : [["A"], ["B"], ["C"]];
      pairs.forEach(function (q) {
        var a = E.n(q[0]), c = d ? E.n(q[1]) : nn;
        if (p.P > 0) E.R(a, c, k * V2 / p.P); if (p.QL > 0) E.L(a, c, k * V2 / (w * p.QL)); if (p.QC > 0) E.C(a, c, p.QC / (k * w * V2));
      });
    },
    brief: ["حمل ثلاثي الطور نعرّفه بالقدرة الكلية P وQL وQC عند جهد الخط Vn، موصّل نجمة (Y) أو دلتا (Δ).", "A three-phase load given by its total P, QL and QC at the line voltage Vn, connected in star (Y) or delta (Δ)."] };
  /* ===== measurements ===== */
  B.VMeas = { n: "Voltage Measurement", w: 32, h: 40, ports: [P("+", "e", 0, 10, "l"), P("-", "e", 0, 30, "l"), P("v", "o", 32, 20, "r")],
    par: [], desc: "Voltage Measurement (mask) (link)\nIdeal voltage measurement. The output is the voltage between the + and − terminals.",
    icon: function () { return T(7, 13, "+", 9) + T(7, 33, "−", 9) + T(22, 24, "v", 12); },
    elec: function (b, p, E) { var a = E.n("+"), c = E.n("-"); E.out(0, function (S) { return [S.v(a) - S.v(c)]; }); },
    brief: ["فولتميتر مثالي: يطلع إشارة Simulink تساوي v(+) − v(−). لا يُدخل أي حمل على الدائرة.", "An ideal voltmeter: outputs the Simulink signal v(+) − v(−). It does not load the circuit."] };
  B.CMeas = { n: "Current Measurement", w: 40, h: 32, ports: [P("+", "e", 0, 20, "l"), P("-", "e", 40, 20, "r"), P("i", "o", 20, 0, "t")],
    par: [], desc: "Current Measurement (mask) (link)\nIdeal current measurement. The output is the current flowing from the + terminal to the − terminal.",
    icon: function () { return L([[0, 20], [40, 20]]) + '<polygon points="24,20 18,17 18,23" fill="#000"/>' + T(7, 15, "+", 9) + T(33, 15, "−", 9) + T(20, 13, "i", 10); },
    elec: function (b, p, E) { var o = E.V(E.n("+"), E.n("-"), function () { return 0; }); E.out(0, function (S) { return [S.j(o)]; }); },
    brief: ["أميتر مثالي: يوصل على التوالي، ويطلع التيار الداخل من + والخارج من −.", "An ideal ammeter: goes in series and outputs the current entering + and leaving −."] };
  B.VI3 = { n: "Three-Phase V-I Measurement", w: 52, h: 66,
    ports: function (p) { var a = [P("A", "e", 0, 15, "l"), P("B", "e", 0, 33, "l"), P("C", "e", 0, 51, "l"), P("a", "e", 52, 15, "r"), P("b", "e", 52, 33, "r"), P("c", "e", 52, 51, "r")]; if (p.vm !== "no") a.push(P("Vabc", "o", 17, 0, "t")); if (p.im !== "no") a.push(P("Iabc", "o", 35, 0, "t")); return a; },
    par: [sel("Voltage measurement:", "vm", "phase-to-ground", ["no", "phase-to-ground", "phase-to-phase"]), sel("Current measurement:", "im", "yes", ["no", "yes"])],
    desc: "Three-Phase V-I Measurement (mask) (link)\nIdeal three-phase voltage and current measurements. The block outputs the phase-to-ground or phase-to-phase voltages and the line currents.",
    icon: function () { var s = ""; [15, 33, 51].forEach(function (y, k) { s += L([[0, y], [52, y]]) + T(6, y - 3, "ABC"[k], 7) + T(46, y - 3, "abc"[k], 7); }); return s + T(17, 9, "Vabc", 6.5) + T(36, 9, "Iabc", 6.5); },
    elec: function (b, p, E) {
      var A = E.n("A"), Bn = E.n("B"), C = E.n("C"), s = [[A, E.n("a")], [Bn, E.n("b")], [C, E.n("c")]].map(function (q) { return E.V(q[0], q[1], function () { return 0; }); }), k = 0;
      if (p.vm !== "no") E.out(k++, function (S) { var a = S.v(A), b2 = S.v(Bn), c = S.v(C); return p.vm === "phase-to-phase" ? [a - b2, b2 - c, c - a] : [a, b2, c]; });
      if (p.im !== "no") E.out(k++, function (S) { return s.map(function (o) { return S.j(o); }); });
    },
    brief: ["يقيس الثلاث جهود (طور–أرضي أو بين الأطوار) والثلاث تيارات معًا، ويطلعها كمتجهات Vabc وIabc.", "Measures the three voltages (phase-to-ground or phase-to-phase) and the three currents at once, as the vectors Vabc and Iabc."] };
  /* ===== power electronics ===== */
  function semi(n, extra) { return [num("Resistance Ron (Ohms):", "Ron", n.Ron), num("Inductance Lon (H):", "Lon", "0"), num("Forward voltage Vf (V):", "Vf", n.Vf)].concat(extra || [], [num("Snubber resistance Rs (Ohms):", "Rs", n.Rs), num("Snubber capacitance Cs (F):", "Cs", n.Cs)]); }
  B.Diode = { n: "Diode", w: 46, h: 28, ports: [P("a", "e", 0, 14, "l"), P("k", "e", 46, 14, "r")],
    par: semi({ Ron: "0.001", Vf: "0.8", Rs: "500", Cs: "250e-9" }), desc: "Diode (mask) (link)\nImplements a diode in parallel with a series RC snubber circuit. In on-state the Diode model has an internal resistance (Ron) and inductance (Lon).",
    icon: function () { return diode(0, 14, 46) + T(5, 10, "a", 7) + T(41, 10, "k", 7); },
    elec: function (b, p, E) { var a = E.n("a"), k = E.n("k"); E.SW(a, k, { Ron: p.Ron, Vf: p.Vf, upd: function (o, v, i) { if (o.on && i < 0) o.on = false; else if (!o.on && v > p.Vf) o.on = true; } }); snub(E, a, k, p.Rs, p.Cs); },
    brief: ["ثنائي: يوصل لما جهد الأنود يزيد عن الكاثود بـ Vf، ويقطع لما يحاول التيار يرجع. معه دائرة Snubber على التوازي.", "A diode: it conducts when the anode is Vf above the cathode and blocks when the current tries to reverse. A snubber sits across it."] };
  B.Thyristor = { n: "Thyristor", w: 46, h: 34, ports: [P("g", "i", 32, 0, "t"), P("a", "e", 0, 20, "l"), P("k", "e", 46, 20, "r")],
    par: semi({ Ron: "0.001", Vf: "0.8", Rs: "500", Cs: "250e-9" }, [num("Initial current Ic (A):", "Ic", "0")]), desc: "Thyristor (mask) (link)\nImplements a thyristor model. It is fired by a positive gate signal g when its anode-cathode voltage is positive, and turns off when its current falls to zero.",
    icon: function () { return diode(0, 20, 46) + L([[28, 20], [32, 12], [32, 0]]) + T(5, 16, "a", 7) + T(41, 16, "k", 7) + T(38, 8, "g", 7); },
    elec: function (b, p, E) { var a = E.n("a"), k = E.n("k"), g = E.inp("g"); E.SW(a, k, { Ron: p.Ron, Vf: p.Vf, upd: function (o, v, i) { if (o.on && i < 0) o.on = false; else if (!o.on && v > p.Vf && g() > 0) o.on = true; } }); snub(E, a, k, p.Rs, p.Cs); },
    brief: ["ثايرستور: مثل الثنائي لكنه ما يوصل إلا إذا جاءته نبضة على البوابة g وجهده موجب، ويبقى موصّلًا حتى يصفر تياره.", "A thyristor: like a diode, but it only turns on when gate g gets a pulse while it is forward biased, and stays on until its current falls to zero."] };
  B.IGBT = { n: "IGBT", w: 46, h: 36, ports: [P("g", "i", 16, 0, "t"), P("C", "e", 0, 22, "l"), P("E", "e", 46, 22, "r")],
    par: semi({ Ron: "1e-3", Vf: "1", Rs: "1e5", Cs: "inf" }, [num("Current 10% fall time Tf (s):", "Tf", "1e-6"), num("Current tail time Tt (s):", "Tt", "2e-6")]), desc: "IGBT (mask) (link)\nImplements an IGBT device. It conducts from C to E while its gate signal is positive (g > 0) and its collector-emitter voltage is positive.",
    icon: function () { return L([[0, 22], [14, 22], [20, 14]]) + L([[20, 14], [20, 30]]) + L([[16, 14], [16, 30]]) + L([[20, 26], [30, 22], [46, 22]]) + '<polygon points="30,22 24,22 27,26" fill="#000"/>' + L([[16, 0], [16, 14]]) + T(5, 18, "C", 7) + T(41, 18, "E", 7) + T(22, 8, "g", 7); },
    elec: function (b, p, E) { var c = E.n("C"), e = E.n("E"), g = E.inp("g"); E.SW(c, e, { Ron: p.Ron, Vf: p.Vf, pre: function (o) { if (g() <= 0) o.on = false; }, upd: function (o, v, i) { if (o.on && (i < 0 || g() <= 0)) o.on = false; else if (!o.on && g() > 0 && v > p.Vf) o.on = true; } }); snub(E, c, e, p.Rs, p.Cs); },
    brief: ["IGBT: مفتاح إلكتروني يوصل من C إلى E ما دامت البوابة g > 0، ونتحكم فيه بنبضات PWM.", "An IGBT: an electronic switch that conducts from C to E while gate g > 0; we drive it with PWM pulses."] };
  B.IdealSwitch = { n: "Ideal Switch", w: 50, h: 34, ports: [P("g", "i", 14, 0, "t"), P("1", "e", 0, 22, "l"), P("2", "e", 50, 22, "r")],
    par: [num("Internal resistance Ron (Ohms):", "Ron", "1e-3"), num("Initial state (0 for 'open', 1 for 'closed'):", "init", "0"), num("Snubber resistance Rs (Ohms):", "Rs", "1e5"), num("Snubber capacitance Cs (F):", "Cs", "inf")],
    desc: "Ideal Switch (mask) (link)\nImplements an ideal switch controlled by a gate signal g: closed when g > 0, open when g = 0.",
    icon: function () { return L([[0, 22], [12, 22]]) + '<circle cx="14" cy="22" r="2" fill="#fff"/>' + L([[15, 21], [34, 12]]) + '<circle cx="36" cy="22" r="2" fill="#fff"/>' + L([[38, 22], [50, 22]]) + L([[14, 0], [14, 8]]) + T(20, 8, "g", 7); },
    elec: function (b, p, E) { var a = E.n("1"), c = E.n("2"), g = E.inp("g"); E.SW(a, c, { Ron: p.Ron, on: !!p.init, pre: function (o) { o.on = g() > 0; } }); snub(E, a, c, p.Rs, p.Cs); },
    brief: ["مفتاح مثالي يُغلق لما الإشارة g أكبر من صفر ويفتح لما g = 0.", "An ideal switch: closed when signal g > 0, open when g = 0."] };
  /* ===== Simulink blocks ===== */
  function sOut(w, h) { return [P("o1", "o", w, h / 2, "r")]; }
  function sIn(n, w, h) { var a = []; for (var i = 0; i < n; i++) a.push(P("i" + (i + 1), "i", 0, h * (i + 1) / (n + 1), "l")); return a; }
  function bc(u, k) { return u.length === 1 ? u[0] : u[k] === undefined ? 0 : u[k]; }
  B.Constant = { n: "Constant", w: 40, h: 28, ports: sOut(40, 28), par: [vec("Constant value:", "V", "1")], pure: true, desc: "Constant\nOutput the constant specified by the 'Constant value' parameter.",
    icon: function (p) { return T(20, 18, String(Array.isArray(p.V) && p.V.length === 1 ? p.V[0] : p.V).slice(0, 7), 11); }, sig: { step: function (b, p) { return [p.V.slice()]; } },
    brief: ["ثابت: يطلع القيمة اللي نكتبها طول المحاكاة.", "Constant: outputs the value you type, for the whole run."] };
  B.Step = { n: "Step", w: 32, h: 32, ports: sOut(32, 32), par: [num("Step time:", "time", "1"), num("Initial value:", "a", "0"), num("Final value:", "b", "1")], pure: true, desc: "Step\nOutput a step.",
    icon: function () { return L([[5, 24], [16, 24], [16, 8], [27, 8]]); }, sig: { step: function (b, p, s, u, t) { return [[t >= p.time - 1e-12 ? p.b : p.a]]; } },
    brief: ["Step: يطلع Initial value، وعند Step time يقفز إلى Final value.", "Step: outputs the Initial value and jumps to the Final value at the Step time."] };
  B.Pulse = { n: "Pulse Generator", w: 36, h: 32, ports: sOut(36, 32), par: [num("Amplitude:", "A", "1"), num("Period (secs):", "per", "10"), num("Pulse Width (% of period):", "W", "5"), num("Phase delay (secs):", "D", "0")], pure: true,
    desc: "Pulse Generator\nOutput pulses: Y(t) = Amplitude while (t − Phase delay) is in the first Pulse Width % of each Period.",
    icon: function () { return L([[4, 24], [9, 24], [9, 8], [15, 8], [15, 24], [21, 24], [21, 8], [27, 8], [27, 24], [32, 24]]); },
    sig: { step: function (b, p, s, u, t) { if (t < p.D - 1e-12) return [[0]]; var x = (t - p.D) / p.per; x = x - Math.floor(x + 1e-9); return [[x < p.W / 100 - 1e-9 ? p.A : 0]]; } },
    brief: ["مولّد نبضات: نبضة ارتفاعها Amplitude كل Period، عرضها نسبة من الدورة، وتتأخر بـ Phase delay.", "Pulse Generator: a pulse of height Amplitude every Period, its width a % of the period, delayed by the Phase delay."] };
  B.Gain = { n: "Gain", w: 32, h: 30, ports: [P("i1", "i", 0, 15, "l")].concat(sOut(32, 30)), par: [num("Gain:", "K", "1")], pure: true, desc: "Gain\nElement-wise gain (y = K.*u).",
    icon: function (p) { return '<polygon points="2,2 30,15 2,28" fill="#fff"/>' + T(12, 18, String(p.K).slice(0, 5), 8); }, sig: { step: function (b, p, s, u) { return [u[0].map(function (x) { return p.K * x; })]; } },
    brief: ["Gain: يضرب الإشارة في ثابت K.", "Gain: multiplies the signal by a constant K."] };
  function signsOf(p) { return String(p.s || "++").replace(/[^+\-]/g, "").split(""); }
  B.Sum = { n: "Sum", w: 28, h: 28, ports: function (p) { return sIn(signsOf(p).length, 28, 28).concat(sOut(28, 28)); }, par: [txt("List of signs:", "s", "|++")], pure: true, desc: "Sum\nAdd or subtract inputs.",
    icon: function (p) { var g = signsOf(p), s = '<circle cx="14" cy="14" r="12" fill="#fff"/>'; g.forEach(function (c, k) { s += T(7, 28 * (k + 1) / (g.length + 1) + 3, c === "-" ? "−" : "+", 8); }); return s; },
    sig: { step: function (b, p, s, u) { var g = signsOf(p), n = Math.max.apply(null, u.map(function (x) { return x.length; })), o = []; for (var k = 0; k < n; k++) { var v = 0; u.forEach(function (x, j) { v += (g[j] === "-" ? -1 : 1) * bc(x, k); }); o.push(v); } return [o]; } },
    brief: ["Sum: يجمع أو يطرح الإشارات حسب List of signs.", "Sum: adds or subtracts its inputs as the List of signs says."] };
  B.Product = { n: "Product", w: 30, h: 30, ports: sIn(2, 30, 30).concat(sOut(30, 30)), par: [], pure: true, desc: "Product\nElement-wise product of the inputs.",
    icon: function () { return T(15, 20, "×", 16); }, sig: { step: function (b, p, s, u) { var n = Math.max(u[0].length, u[1].length), o = []; for (var k = 0; k < n; k++) o.push(bc(u[0], k) * bc(u[1], k)); return [o]; } },
    brief: ["Product: يضرب إشارتين ببعض (مثلًا v·i = القدرة اللحظية).", "Product: multiplies two signals (for example v·i, the instantaneous power)."] };
  B.Mux = { n: "Mux", w: 6, h: 44, ports: function (p) { return sIn(Math.max(1, Math.round(+p.n || 2)), 6, 44).concat(sOut(6, 44)); }, par: [num("Number of inputs:", "n", "2")], pure: true, desc: "Mux\nMultiplex scalar or vector signals into one vector.",
    icon: function () { return '<rect x="0" y="0" width="6" height="44" fill="#000"/>'; }, sig: { step: function (b, p, s, u) { var o = []; u.forEach(function (x) { o = o.concat(x); }); return [o]; } },
    brief: ["Mux: يجمع عدة إشارات في متجه واحد، عشان نرسمها على نفس محاور الـ Scope.", "Mux: bundles several signals into one vector so they share one set of Scope axes."] };
  B.Scope = { n: "Scope", w: 34, h: 34, ports: function (p) { return sIn(Math.max(1, Math.round(+p.n || 1)), 34, 34); }, par: [num("Number of input ports:", "n", "1"), num("Time range:", "tr", "inf")], rec: "scope", desc: "Scope\nDisplays the input signals against simulation time.",
    icon: function () { return '<rect x="5" y="6" width="24" height="18" rx="1" fill="#fff"/>' + L([[8, 18], [12, 11], [16, 19], [20, 10], [25, 16]]) + L([[11, 28], [23, 28]]); }, sig: { step: function () { return []; } },
    brief: ["Scope: يرسم الإشارات مع الزمن، وكل منفذ دخل له محاوره الخاصة.", "Scope: plots the signals against time; each input port gets its own axes."] };
  B.Display = { n: "Display", w: 74, h: 26, ports: [P("i1", "i", 0, 13, "l")], par: [sel("Format:", "fmt", "short", ["short", "long"])], rec: "display", desc: "Display\nNumeric display of the input value at the end of the simulation.",
    icon: function (p, b, live) { var v = live && live.length ? live.map(SL.fmt).join("  ") : "0"; return '<rect x="3" y="3" width="68" height="20" fill="#fff" stroke="#999"/>' + '<text x="68" y="17" font-size="10" text-anchor="end" font-family="Helvetica,Arial">' + v + "</text>"; }, sig: { step: function () { return []; } },
    brief: ["Display: يعرض قيمة الإشارة رقمًا (آخر قيمة في المحاكاة).", "Display: shows the signal as a number (its value at the end of the run)."] };
  /* ===== Control & Measurements ===== */
  function ring(st, x) { if (!st.buf) st.buf = new Float64Array(st.n); var old = st.full ? st.buf[st.k] : 0; st.buf[st.k] = x; st.k = (st.k + 1) % st.n; if (st.k === 0) st.full = true; return old; }
  B.RMS = { n: "RMS", w: 40, h: 30, ports: [P("i1", "i", 0, 15, "l")].concat(sOut(40, 30)), par: [num("Fundamental frequency (Hz):", "F", "60"), num("Initial RMS value:", "init", "0")], desc: "RMS (mask) (link)\nComputes the true RMS value of the input over a running window of one cycle of the fundamental frequency.",
    icon: function () { return T(20, 19, "RMS", 10); },
    sig: { init: function (b, p, dt) { return { dt: dt, F: p.F }; }, step: function (b, p, st, u) {
      if (!st.ch) st.ch = u[0].map(function () { var w = winState(st.dt, st.F); w.sum = 0; return w; });
      return [u[0].map(function (x, k) { var w = st.ch[k]; if (!w) return 0; var old = ring(w, x * x); w.sum += x * x - old; return w.full ? Math.sqrt(Math.max(0, w.sum / w.n)) : p.init; })]; } },
    brief: ["RMS: يحسب القيمة الفعالة للإشارة على نافذة طولها دورة واحدة من التردد الأساسي.", "RMS: the effective value of the signal over a running window of one fundamental cycle."] };
  B.Mean = { n: "Mean", w: 40, h: 30, ports: [P("i1", "i", 0, 15, "l")].concat(sOut(40, 30)), par: [num("Fundamental frequency (Hz):", "F", "60"), num("Initial input (DC component):", "init", "0")], desc: "Mean (mask) (link)\nComputes the mean value of the input over a running window of one cycle of the fundamental frequency.",
    icon: function () { return T(20, 19, "Mean", 10); },
    sig: { init: function (b, p, dt) { return { dt: dt, F: p.F }; }, step: function (b, p, st, u) {
      if (!st.ch) st.ch = u[0].map(function () { var w = winState(st.dt, st.F); w.sum = 0; return w; });
      return [u[0].map(function (x, k) { var w = st.ch[k]; if (!w) return 0; var old = ring(w, x); w.sum += x - old; return w.full ? w.sum / w.n : p.init; })]; } },
    brief: ["Mean: المتوسط (القيمة المستمرة DC) على نافذة دورة واحدة.", "Mean: the average (DC value) over a running one-cycle window."] };
  function phasor(st, x, t, n) {   // running fundamental (or harmonic n) phasor, sine reference: x = M sin(nωt + φ) → (re, im) = (M cos φ, M sin φ)
    var w = PI2 * st.F * n, a = x * Math.sin(w * t), c = x * Math.cos(w * t);
    var oa = ring(st.ra, a), oc = ring(st.rc, c); st.sa += a - oa; st.sc += c - oc;
    return st.ra.full ? [2 * st.sa / st.ra.n, 2 * st.sc / st.ra.n] : null;
  }
  function phState(dt, F) { return { F: F, ra: winState(dt, F), rc: winState(dt, F), sa: 0, sc: 0 }; }
  B.Fourier = { n: "Fourier", w: 50, h: 40, ports: [P("i1", "i", 0, 20, "l"), P("mag", "o", 50, 12, "r"), P("phase", "o", 50, 28, "r")], par: [num("Fundamental frequency f1 (Hz):", "F", "60"), num("Harmonic n (0 = DC):", "n", "1")],
    desc: "Fourier (mask) (link)\nComputes the magnitude and phase (degrees) of harmonic n of the input over a running window of one cycle of the fundamental frequency.",
    icon: function () { return T(22, 24, "Fourier", 9) + T(44, 15, "|u|", 6.5) + T(44, 31, "∠u", 6.5); },
    sig: { init: function (b, p, dt) { return phState(dt, p.F); }, step: function (b, p, st, u, t) {
      if (+p.n === 0) { var o = ring(st.ra, u[0][0]); st.sa += u[0][0] - o; return [[st.ra.full ? st.sa / st.ra.n : 0], [0]]; }
      var z = phasor(st, u[0][0], t, p.n); return z ? [[Math.hypot(z[0], z[1])], [Math.atan2(z[1], z[0]) / D2R]] : [[0], [0]]; } },
    brief: ["Fourier: يطلع مقدار (Peak) وزاوية التوافقية n للإشارة، والتوافقية 1 هي الأساسية.", "Fourier: outputs the magnitude (peak) and phase of harmonic n; harmonic 1 is the fundamental."] };
  B.Power = { n: "Power", w: 50, h: 40, ports: [P("V", "i", 0, 12, "l"), P("I", "i", 0, 28, "l"), P("PQ", "o", 50, 20, "r")], par: [num("Fundamental frequency (Hz):", "F", "60")],
    desc: "Power (mask) (link)\nComputes the active power P and reactive power Q of a pair of voltage and current, at the fundamental frequency, over a running window of one cycle.",
    icon: function () { return T(8, 15, "V", 8) + T(8, 31, "I", 8) + T(36, 24, "PQ", 9); },
    sig: { init: function (b, p, dt) { return { v: phState(dt, p.F), i: phState(dt, p.F) }; }, step: function (b, p, st, u, t) {
      var V = phasor(st.v, u[0][0], t, 1), I = phasor(st.i, u[1][0], t, 1); if (!V || !I) return [[0, 0]];
      return [[0.5 * (V[0] * I[0] + V[1] * I[1]), 0.5 * (V[1] * I[0] - V[0] * I[1])]]; } },
    brief: ["Power: من الجهد والتيار يحسب القدرة الفعالة P بالواط والقدرة غير الفعالة Q بالـ var (عند التردد الأساسي).", "Power: from a voltage and a current it computes the active power P in W and the reactive power Q in var (at the fundamental)."] };
  B.Power3 = { n: "Power (3ph, Instantaneous)", w: 60, h: 40, ports: [P("Vabc", "i", 0, 12, "l"), P("Iabc", "i", 0, 28, "l"), P("PQ", "o", 60, 20, "r")], par: [],
    desc: "Power (3ph, Instantaneous) (mask) (link)\nComputes the three-phase instantaneous active power P = va·ia + vb·ib + vc·ic and reactive power Q.",
    icon: function () { return T(14, 15, "Vabc", 7) + T(14, 31, "Iabc", 7) + T(46, 24, "PQ", 9); },
    sig: { step: function (b, p, s, u) { var v = u[0], i = u[1]; if (v.length < 3 || i.length < 3) return [[0, 0]];
      return [[v[0] * i[0] + v[1] * i[1] + v[2] * i[2], ((v[1] - v[2]) * i[0] + (v[2] - v[0]) * i[1] + (v[0] - v[1]) * i[2]) / Math.sqrt(3)]]; } },
    brief: ["القدرة اللحظية الثلاثية: P = va·ia + vb·ib + vc·ic، وفي النظام المتوازن تطلع ثابتة.", "Three-phase instantaneous power: P = va·ia + vb·ib + vc·ic; in a balanced system it is constant."] };
  B.PWM = { n: "PWM Generator (DC-DC)", w: 50, h: 34, ports: [P("D", "i", 0, 17, "l"), P("P", "o", 50, 17, "r")], par: [num("Switching frequency (Hz):", "F", "5000"), num("Sample time:", "Ts", "0")], pure: true,
    desc: "PWM Generator (DC-DC) (mask) (link)\nOutputs a pulse to the electronic switch of a one-quadrant DC-DC converter. The duty cycle D (0 to 1) is the input.",
    icon: function () { return T(7, 21, "D", 8) + L([[14, 24], [18, 24], [18, 10], [24, 10], [24, 24], [30, 24], [30, 10], [36, 10], [36, 24], [40, 24]]) + T(45, 21, "P", 8); },
    sig: { step: function (b, p, s, u, t) { var x = t * p.F; x = x - Math.floor(x + 1e-9); return [[x < (u[0][0] || 0) - 1e-9 ? 1 : 0]]; } },
    brief: ["PWM Generator (DC-DC): يحوّل نسبة التشغيل D (من 0 إلى 1) لنبضات بتردد التقطيع، تشغّل الـ IGBT.", "PWM Generator (DC-DC): turns the duty cycle D (0 to 1) into pulses at the switching frequency that drive the IGBT."] };

  /* the Library Browser */
  var SPS = "Simscape › Electrical › Specialized Power Systems";
  SL.lib = [
    ["Simulink", [["Sources", ["Constant", "Step", "Pulse"]], ["Sinks", ["Scope", "Display"]], ["Math Operations", ["Gain", "Sum", "Product"]], ["Signal Routing", ["Mux"]]]],
    ["Specialized Power Systems", [["Fundamental Blocks", ["powergui"]], ["Electrical Sources", ["DCV", "ACV", "CVS", "Source3"]], ["Elements", ["SeriesRLC", "ParallelRLC", "ParLoad", "Breaker", "Xfmr", "RLC3", "Load3", "Ground"]], ["Measurements", ["VMeas", "CMeas", "VI3"]], ["Power Electronics", ["Diode", "Thyristor", "IGBT", "IdealSwitch"]], ["Control & Measurements", ["RMS", "Mean", "Fourier", "Power", "Power3", "PWM"]]]]
  ];
  SL.lib.forEach(function (g) { g[1].forEach(function (sub) { sub[1].forEach(function (t) {
    B[t].path = g[0] === "Simulink" ? "Simulink › " + sub[0] : SPS + " › " + (sub[0] === "Control & Measurements" ? "Control & Measurements › " + (t === "PWM" ? "Pulse & Signal Generators" : "Measurements") : sub[0] === "Fundamental Blocks" ? "Fundamental Blocks" : "Fundamental Blocks › " + sub[0]);
  }); }); });
  SL.blocks = B;
})();
