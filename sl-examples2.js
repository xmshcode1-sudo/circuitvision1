/* CircuitVision — the examples of the Circuits 2 lessons, built in Simulink (Specialized Power Systems), like sl-examples.js.
   Transients use Breakers switching at t = 0 (the circuit starts in its steady state with every switch in its initial state, as powergui does)
   or the initial conditions of the Series RLC Branch; `at` lists values read off the Scope at given times: [measurement, t, value]. */
(function () {
  "use strict";
  var root = typeof window !== "undefined" ? window : global;
  var CV = root.CV = root.CV || {}, SL = CV.sl = CV.sl || {};
  var X = SL.examples = SL.examples || {};
  var S2 = Math.sqrt(2), S3 = Math.sqrt(3), D = Math.PI / 180, E1 = Math.exp(-1);
  function pol(m, a) { return [m * Math.cos(a * D), m * Math.sin(a * D)]; }
  function c(re, im) { return { re: re, im: im || 0 }; }
  function cp(m, a) { return c(m * Math.cos(a * D), m * Math.sin(a * D)); }
  function add(a, b) { return c(a.re + b.re, a.im + b.im); }
  function sub(a, b) { return c(a.re - b.re, a.im - b.im); }
  function mul(a, b) { return c(a.re * b.re - a.im * b.im, a.re * b.im + a.im * b.re); }
  function div(a, b) { var d = b.re * b.re + b.im * b.im; return c((a.re * b.re + a.im * b.im) / d, (a.im * b.re - a.re * b.im) / d); }
  function arr(z) { return [z.re, z.im]; }
  function fw(w) { return w / (2 * Math.PI); }

  /* ======================= inductors and capacitors ======================= */
  X["c2-lc-1"] = [{ t: ["مثالا 6.1 و6.2: i = 10t e^(−5t) في ملف 100 mH", "Examples 6.1 and 6.2: i = 10t e^(−5t) in a 100 mH inductor"],
    txt: [["Controlled Current Source يفرض التيار، ومدخله s من Clock ثم Fcn بالتعبير 10*u*exp(-5*u). Scope يعرض i وجهد الملف v = L di/dt والقدرة p = vi.", "A Controlled Current Source forces the current; its input s comes from a Clock and an Fcn with 10*u*exp(-5*u). The Scope shows i, the inductor voltage v = L di/dt and the power p = vi."],
      ["التيار أقصى عند t = 0.2 s (0.736 A) وهنا الجهد صفر. قبل 0.2 s القدرة موجبة (الملف يخزن) وبعدها سالبة (يعيد الطاقة)، وأقصى طاقة ½Li² = 27.1 mJ.", "The current peaks at t = 0.2 s (0.736 A), where the voltage is zero. Before 0.2 s the power is positive (the inductor stores), after it negative (it gives the energy back); the most energy stored is ½Li² = 27.1 mJ."]],
    ex: { mode: "time", stop: "1", Ts: "1e-4", gnd: [1, 0], el: [["I", [1, 0], [0, 0], null, "Is", { sig: { fcn: "10*u*exp(-5*u)", name: "i(t)" }, name: "i(t)" }], ["A", [0, 0], [0, 1], "i", { nodisp: true }], ["L", [0, 1], [1, 1], 0.1, "L", { name: "L = 100 mH" }], ["W", [1, 0], [1, 1]],
      ["VM", [0, 1], "g", "v", { at: [0.15, 1.7], nodisp: true }], ["PW", "v", "i", "p", { at: [1.4, 1.7], nodisp: true }], ["SC", null, null, "Scope", { in: ["i", "v", "p"], at: [-0.5, 2.6] }]] },
    exp: {}, at: [["i", 0.2, 2 * E1], ["v", 0.1, 0.5 * Math.exp(-0.5)], ["p", 0.3, 3 * Math.exp(-1.5) * (-0.5) * Math.exp(-1.5)]], scope: "Scope", labels: [["i (A)"], ["v (V)"], ["p (W)"]] }];
  X["c2-lc-2"] = [{ t: ["مثال 6.5: نبضة تيار مثلثية في مكثف 0.2 µF", "Example 6.5: a triangular current pulse into 0.2 µF"],
    txt: [["التيار 5000t حتى 20 µs ثم 0.2 − 5000t حتى 40 µs ثم صفر: في Fcn نكتبه 5000*max(0,min(u,4e-5-u)). جهد المكثف v = (1/C)∫i dt يصل 5 V عند 20 µs ويبقى 10 V بعد النبضة.", "The current is 5000t up to 20 µs, then 0.2 − 5000t up to 40 µs, then zero: in the Fcn it is 5000*max(0,min(u,4e-5-u)). The capacitor voltage v = (1/C)∫i dt reaches 5 V at 20 µs and stays at 10 V after the pulse."]],
    ex: { mode: "time", stop: "6e-5", Ts: "1e-8", gnd: [1, 0], el: [["I", [1, 0], [0, 0], null, "Is", { sig: { fcn: "5000*max(0,min(u,4e-5-u))", name: "triangle" }, name: "i(t)" }], ["A", [0, 0], [0, 1], "i", { nodisp: true }], ["C", [0, 1], [1, 1], 0.2e-6, "C", { name: "C = 0.2 µF" }], ["W", [1, 0], [1, 1]],
      ["VM", [0, 1], "g", "v", { at: [0.15, 1.7], nodisp: true }], ["SC", null, null, "Scope", { in: ["i", "v"], at: [-0.4, 2.4] }]] },
    exp: {}, at: [["v", 2e-5, 5], ["v", 5e-5, 10]], scope: "Scope", labels: [["i (A)"], ["v (V)"]] },
    { t: ["v = 4t على مكثف 0.5 µF", "v = 4t across a 0.5 µF capacitor"],
      txt: [["Controlled Voltage Source يفرض v = 4t (Clock ثم Fcn = 4*u)، والأميتر يقرأ i = C dv/dt = 0.5 µ × 4 = 2 µA ثابتًا.", "A Controlled Voltage Source forces v = 4t (a Clock, then Fcn = 4*u), and the ammeter reads i = C dv/dt = 0.5 µ × 4 = 2 µA, constant."]],
      ex: { mode: "time", stop: "1", Ts: "1e-4", gnd: [1, 0], el: [["V", [0, 0], [1, 0], null, "Vs", { sig: { fcn: "4*u", name: "v = 4t" }, name: "v(t)" }], ["A", [0, 0], [0, 1], "i", { dn: "i (A)" }], ["C", [0, 1], [1, 1], 0.5e-6, "C", { name: "C = 0.5 µF" }], ["W", [1, 0], [1, 1]]] },
      exp: { i: 2e-6 } }];
  X["c2-lc-3"] = [{ t: ["المحاثة المكافئة: 9 H + (3 H ∥ 6 H)", "Equivalent inductance: 9 H + (3 H ∥ 6 H)"],
    txt: [["نقيسها كما في المعمل: مصدر 11∠0° V عند ω = 1 rad/s والتيار I = V/(jωLeq). إذا كانت Leq = 9 + 2 = 11 H يقرأ الأميتر −j1 A بالضبط.", "We measure it as in a lab: an 11∠0° V source at ω = 1 rad/s, and the current is I = V/(jωLeq). If Leq = 9 + 2 = 11 H the ammeter reads exactly −j1 A."]],
    ex: { mode: "phasor", f: fw(1), gnd: [2, 0], el: [["V", [0, 0], [2, 0], 11, "Vs", { ph: 0, name: "11∠0° V, ω = 1" }], ["A", [0, 0], [0, 1], "I"], ["L", [0, 1], [0, 2], 9, "L9", { name: "9 H" }], ["L", [0, 2], [2, 2], 3, "L3", { name: "3 H" }], ["W", [0, 2], [0, 3]], ["L", [0, 3], [2, 3], 6, "L6", { name: "6 H" }], ["W", [2, 0], [2, 3]]] },
    exp: { I: [0, -1] } },
    { t: ["السعة المكافئة: 9 F على التوالي مع (3 F ∥ 6 F)", "Equivalent capacitance: 9 F in series with (3 F ∥ 6 F)"],
      txt: [["المكثفات عكس الملفات: 3 ∥ 6 = 9 F، ثم 9 F على التوالي مع 9 F = 4.5 F. مع 1∠0° V عند ω = 1 التيار I = jωCV = j4.5 A.", "Capacitors are the other way round: 3 ∥ 6 = 9 F, then 9 F in series with 9 F = 4.5 F. With 1∠0° V at ω = 1 the current is I = jωCV = j4.5 A."]],
      ex: { mode: "phasor", f: fw(1), gnd: [2, 0], el: [["V", [0, 0], [2, 0], 1, "Vs", { ph: 0, name: "1∠0° V, ω = 1" }], ["A", [0, 0], [0, 1], "I"], ["C", [0, 1], [0, 2], 9, "C9", { name: "9 F" }], ["C", [0, 2], [2, 2], 3, "C3", { name: "3 F" }], ["W", [0, 2], [0, 3]], ["C", [0, 3], [2, 3], 6, "C6", { name: "6 F" }], ["W", [2, 0], [2, 3]]] },
      exp: { I: [0, 4.5] } }];

  /* ======================= magnetically coupled coils ======================= */
  var I2_131 = div(c(12), c(4, -1)), I1_131 = mul(c(2, -4), I2_131);
  X["c2-coupled-1"] = [{ t: ["مثال 13-1: حلقتان مقترنتان", "Example 13-1: two coupled loops"],
    txt: [["عند ω = 1 rad/s: −j4 مكثف 0.25 F، وj5 وj6 ملفان 5 H و6 H، والتقارن j3 أي M = 3 H. بلوك Mutual Inductance يمثل الملفين والتقارن معًا (النقطتان عند الطرفين العلويين).", "At ω = 1 rad/s: −j4 is a 0.25 F capacitor, j5 and j6 are 5 H and 6 H coils, and the coupling j3 is M = 3 H. The Mutual Inductance block holds both coils and their coupling (the dots at the top terminals)."],
      ["المعادلتان j I1 − j3 I2 = 12 و−j3 I1 + (12 + j6) I2 = 0 تعطيان I2 = 12/(4 − j) = 2.82 + j0.71 A وI1 = 8.47 − j9.88 A، والأميتران يقرآن نفس الأعداد.", "The equations j I1 − j3 I2 = 12 and −j3 I1 + (12 + j6) I2 = 0 give I2 = 12/(4 − j) = 2.82 + j0.71 A and I1 = 8.47 − j9.88 A, and the ammeters read the same numbers."]],
    ex: { mode: "phasor", f: fw(1), gnd: [1, 0], el: [["V", [0, 0], [1, 0], 12, "Vs", { ph: 0, name: "12∠0° V" }], ["A", [0, 0], [0, 1], "I1"], ["C", [0, 1], [0, 2], 0.25, "C", { name: "−j4 (0.25 F)" }], ["MI", [[0, 2], [1, 2], [1, 3], [0, 3]], [5, 6, 3], "MI", { name: "j5, j6, M = j3" }], ["W", [1, 0], [1, 2]],
      ["A", [0, 4], [0, 3], "I2"], ["R", [0, 4], [1, 4], 12, "RL", { name: "12 Ω" }], ["W", [1, 3], [1, 4]]] },
    exp: { I1: arr(I1_131), I2: arr(I2_131) } },
    { t: ["ملفان على التوالي: L1 + L2 ± 2M", "Two coils in series: L1 + L2 ± 2M"],
      txt: [["L1 = 5 H وL2 = 4 H وM = 2.5 H، والتيار يدخل النقطتين معًا (تقوية): Leq = 5 + 4 + 5 = 14 H. مع 14∠0° V عند ω = 1 يقرأ الأميتر −j1 A. اعكس توصيل الملف الثاني في المعمل لتحصل على 4 H.", "L1 = 5 H, L2 = 4 H and M = 2.5 H, with the current entering both dots (aiding): Leq = 5 + 4 + 5 = 14 H. With 14∠0° V at ω = 1 the ammeter reads −j1 A. Reverse the second coil in the lab to get 4 H."]],
      ex: { mode: "phasor", f: fw(1), gnd: [2, 0], el: [["V", [0, 0], [2, 0], 14, "Vs", { ph: 0, name: "14∠0° V" }], ["A", [0, 0], [0, 1], "I"], ["W", [0, 1], [0, 2]], ["MI", [[0, 2], [1, 2], [0, 3], [1, 3]], [5, 4, 2.5], "MI", { name: "L1 = 5, L2 = 4, M = 2.5 H", dx: 40 }], ["W", [1, 2], [1, 2.5]], ["W", [1, 2.5], [0.5, 2.5]], ["W", [0.5, 2.5], [0.5, 3.5]], ["W", [0.5, 3.5], [0, 3.5]], ["W", [0, 3.5], [0, 3]], ["W", [1, 3], [2, 3]], ["W", [2, 0], [2, 3]]] },
      exp: { I: [0, -1] } }];
  var A132 = [c(10, 20), c(0, 10), c(0, 10), c(0, 16 - 4)], Vs132 = cp(60, 30), det132 = sub(mul(A132[0], A132[3]), mul(A132[1], A132[2]));
  var I1_132 = div(mul(Vs132, A132[3]), det132), I2_132 = div(mul(c(-1), mul(Vs132, A132[2])), det132);
  X["c2-coupled-2"] = [{ t: ["تيارا الحلقتين عند ω = 4 rad/s", "The loop currents at ω = 4 rad/s"],
    txt: [["10 Ω مع L1 = 5 H والمصدر 60∠30°، والملف L2 = 4 H مع مكثف 1/16 F، وM = 2.5 H (معامل الاقتران k = 2.5/√20 = 0.56). عند ω = 4: j20 وj16 وj10 و−j4.", "10 Ω with L1 = 5 H and the 60∠30° source, the coil L2 = 4 H with a 1/16 F capacitor, and M = 2.5 H (coupling coefficient k = 2.5/√20 = 0.56). At ω = 4: j20, j16, j10 and −j4."],
      ["الحل I1 = 3.905∠−19.4° A وI2 = 3.254∠160.6° A. powergui على Phasor بتردد 4/(2π) Hz.", "The solution: I1 = 3.905∠−19.4° A and I2 = 3.254∠160.6° A. powergui is on Phasor at 4/(2π) Hz."]],
    ex: { mode: "phasor", f: fw(4), gnd: [1, 0], el: [["V", [0, 0], [1, 0], 60, "Vs", { ph: 30, name: "60∠30° V" }], ["A", [0, 0], [0, 1], "I1"], ["R", [0, 1], [0, 2], 10, "R", { name: "10 Ω" }], ["MI", [[0, 2], [1, 2], [1, 3], [0, 3]], [5, 4, 2.5], "MI", { name: "L1 = 5, L2 = 4, M = 2.5 H" }], ["W", [1, 0], [1, 2]],
      ["A", [0, 3], [0, 4], "I2"], ["C", [0, 4], [1, 4], 1 / 16, "C", { name: "1/16 F" }], ["W", [1, 3], [1, 4]]] },
    exp: { I1: arr(I1_132), I2: arr(I2_132) } }];
  var Zin134 = add(add(c(60, -100), c(0, 20)), div(c(25), add(add(c(30, 40), c(0, 40)), c(80, 60)))), I1_134 = div(cp(50, 60), Zin134);
  X["c2-coupled-3"] = [{ t: ["مثال 13.4: معاوقة الدخل والمعاوقة المنعكسة", "Example 13.4: input impedance and the reflected impedance"],
    txt: [["عند ω = 1: Z1 = 60 − j100 (60 Ω ومكثف 0.01 F)، وL1 = 20 H وL2 = 40 H وM = 5 H، وZ2 = 30 + j40 والحمل 80 + j60. المصدر 50∠60° V.", "At ω = 1: Z1 = 60 − j100 (60 Ω and a 0.01 F capacitor), L1 = 20 H, L2 = 40 H, M = 5 H, Z2 = 30 + j40 and the load 80 + j60. The source is 50∠60° V."],
      ["Zin = Z1 + jωL1 + (ωM)²/(Z2 + jωL2 + ZL) = 60.09 − j80.11 Ω، فالتيار I1 = 0.5∠113.1° A. الجزء الأخير هو ما يعكسه الثانوي على الابتدائي.", "Zin = Z1 + jωL1 + (ωM)²/(Z2 + jωL2 + ZL) = 60.09 − j80.11 Ω, so I1 = 0.5∠113.1° A. The last term is what the secondary reflects into the primary."]],
    ex: { mode: "phasor", f: fw(1), gnd: [1, 0], el: [["V", [0, 0], [1, 0], 50, "Vs", { ph: 60, name: "50∠60° V" }], ["A", [0, 0], [0, 1], "I1"], ["Z", [0, 1], [0, 2], [60, -100], "Z1", { name: "Z1 = 60 − j100" }], ["MI", [[0, 2], [1, 2], [0, 3], [1, 3]], [20, 40, 5], "MI", { name: "L1 = 20, L2 = 40, M = 5 H" }], ["W", [1, 0], [1, 2]],
      ["Z", [0, 3], [0, 4], [30, 40], "Z2", { name: "Z2 = 30 + j40" }], ["Z", [0, 4], [1, 4], [80, 60], "ZL", { name: "ZL = 80 + j60" }], ["W", [1, 3], [1, 4]]] },
    exp: { I1: arr(I1_134) } }];
  var I1_138 = div(c(120), c(9, -6)), V1_138 = mul(c(5), I1_138);
  function idealX(V1, V2) { return { nom: "[1000 60]", w1: "[" + V1 + " 1e-9 1e-9]", w2: "[" + V2 + " 1e-9 1e-9]", mag: "[1e9 1e9]" }; }
  X["c2-coupled-4"] = [{ t: ["مثال 13.8: محول مثالي 1:2 والمعاوقة المنعكسة", "Example 13.8: a 1:2 ideal transformer and the reflected impedance"],
    txt: [["المحول المثالي نمثله بـ Linear Transformer بمقاومات وتسرب شبه صفرية وفرع مغنطة لا نهائي. الحمل 20 Ω ينعكس إلى الابتدائي ZL/n² = 5 Ω.", "We model the ideal transformer with a Linear Transformer with near-zero resistance and leakage and an infinite magnetizing branch. The 20 Ω load reflects into the primary as ZL/n² = 5 Ω."],
      ["مع 120∠0° V و4 − j6 Ω (عند 60 Hz): I1 = 120/(9 − j6) = 11.09∠33.69° A، وجهد الحمل |Vo| = 2 × 5 × 11.09 = 110.9 V.", "With 120∠0° V and 4 − j6 Ω (at 60 Hz): I1 = 120/(9 − j6) = 11.09∠33.69° A, and the load voltage |Vo| = 2 × 5 × 11.09 = 110.9 V."]],
    ex: { mode: "phasor", f: 60, gnd: [1, 0], el: [["V", [0, 0], [1, 0], 120, "Vs", { ph: 0, name: "120∠0° V" }], ["A", [0, 0], [0, 1], "I1"], ["Z", [0, 1], [0, 2], [4, -6], "Zs", { name: "4 − j6" }], ["XF", [[0, 2], [1, 2], [0, 3], [1, 3]], idealX(120, 240), "T", { name: "ideal 1:2" }], ["W", [1, 0], [1, 2]],
      ["R", [0, 3], [1, 3], 20, "RL", { name: "20 Ω" }], ["VM", [0, 3], [1, 3], "Vo", { at: [0.5, 3.55] }]] },
    exp: { I1: arr(I1_138), Vo: arr(mul(c(2), V1_138)) } },
    { t: ["مثال 13.7: محول 2400/120 V و9.6 kVA بالحمل الكامل", "Example 13.7: a 2400/120 V, 9.6 kVA transformer at full load"],
      txt: [["الحمل الكامل R = 120²/9600 = 1.5 Ω. التيار في الثانوي I2 = S/V2 = 80 A وفي الابتدائي I1 = S/V1 = 4 A، ونسبتهما n = 120/2400 = 0.05.", "Full load is R = 120²/9600 = 1.5 Ω. The secondary current is I2 = S/V2 = 80 A and the primary current I1 = S/V1 = 4 A; their ratio is n = 120/2400 = 0.05."]],
      ex: { mode: "phasor", f: 60, gnd: [1, 0], el: [["V", [0, 0], [1, 0], 2400, "Vs", { ph: 0, name: "2400 V" }], ["A", [0, 0], [0, 1], "I1"], ["W", [0, 1], [0, 2]], ["XF", [[0, 2], [1, 2], [0, 3], [1, 3]], idealX(2400, 120), "T", { name: "2400/120 V" }], ["W", [1, 0], [1, 2]], ["A", [0, 3], [0, 4], "I2"], ["R", [0, 4], [1, 4], 1.5, "RL", { name: "1.5 Ω" }], ["W", [1, 3], [1, 4]]] },
      exp: { I1: [4, 0], I2: [80, 0] } }];

  /* ======================= first-order RL and RC ======================= */
  X["c2-first-order-1"] = [{ t: ["مثال 2: المفتاح ينفتح والملف يفرّغ طاقته", "Example 2: the switch opens and the inductor gives up its energy"],
    txt: [["قبل t = 0 المفتاح مغلق طويلًا: الملف قصر، وpowergui يبدأ المحاكاة من هذه الحالة المستقرة، فـ i(0⁻) = 6 A. Breaker يبدأ مغلقًا (Initial status = 1) وينفتح عند 0.", "Before t = 0 the switch has been closed a long time: the inductor is a short, and powergui starts the simulation in that steady state, so i(0⁻) = 6 A. The Breaker starts closed (Initial status = 1) and opens at 0."],
      ["بعد الفتح يرى الملف (12 + 4) ∥ 16 = 8 Ω، فـ τ = 2/8 = 0.25 s وi = 6 e^(−4t): عند τ يبقى 2.21 A.", "After it opens the inductor sees (12 + 4) ∥ 16 = 8 Ω, so τ = 2/8 = 0.25 s and i = 6 e^(−4t): at τ, 2.21 A remain."]],
    ex: { mode: "time", stop: "1.5", Ts: "1e-4", gnd: [1, 0], el: [["V", [0, 0], [1, 0], 40, "Vs", { name: "40 V" }], ["R", [0, 0], [0, 1], 2, "R2", { name: "2 Ω" }], ["BRK", [0, 1], [0, 2], "SW", { times: "[0]", init: 1, name: "switch (opens at 0)" }], ["R", [0, 2], [1, 2], 12, "R12", { name: "12 Ω" }], ["R", [0, 2], [0, 3], 4, "R4", { name: "4 Ω" }], ["R", [0, 3], [1, 3], 16, "R16", { name: "16 Ω" }],
      ["W", [0, 3], [0, 4]], ["A", [0, 4], [0.5, 4], "i", { nodisp: true }], ["L", [0.5, 4], [1, 4], 2, "L", { name: "2 H" }], ["W", [1, 0], [1, 4]], ["SC", null, null, "Scope", { in: ["i"], at: [-0.4, 4.4] }]] },
    exp: {}, at: [["i", 0.0005, 6], ["i", 0.25, 6 * E1], ["i", 0.75, 6 * Math.exp(-3)]], scope: "Scope", labels: [["i (A)"]] }];
  X["c2-first-order-2"] = [{ t: ["مثال 1: مكثف 0.1 F مشحون إلى 15 V", "Example 1: a 0.1 F capacitor charged to 15 V"],
    txt: [["الجهد الابتدائي نضعه في Series RLC Branch: Set the initial capacitor voltage = 15 V. المكثف يفرّغ في 5 ∥ (8 + 12) = 4 Ω، فـ τ = 0.4 s.", "The initial voltage goes in the Series RLC Branch: Set the initial capacitor voltage = 15 V. The capacitor discharges into 5 ∥ (8 + 12) = 4 Ω, so τ = 0.4 s."],
      ["vx جهد 12 Ω بمقسم جهد: vx(0⁺) = 15 × 12/20 = 9 V، وعند t = τ يصير vC = 15 e^(−1) = 5.52 V.", "vx is the 12 Ω voltage by voltage division: vx(0⁺) = 15 × 12/20 = 9 V, and at t = τ, vC = 15 e^(−1) = 5.52 V."]],
    ex: { mode: "time", stop: "2", Ts: "1e-4", gnd: [1, 0], el: [["C", [0, 0], [1, 0], 0.1, "C", { ic: 15, name: "0.1 F, v(0) = 15 V" }], ["W", [0, 0], [0, 1]], ["R", [0, 1], [1, 1], 5, "R5", { name: "5 Ω" }], ["R", [0, 1], [0, 2], 8, "R8", { name: "8 Ω" }], ["R", [0, 2], [1, 2], 12, "R12", { name: "12 Ω" }], ["W", [1, 0], [1, 2]],
      ["VM", [0, 0], "g", "vC", { at: [-0.62, 0.2], nodisp: true }], ["VM", [0, 2], [1, 2], "vx", { at: [0.5, 2.55], nodisp: true }], ["SC", null, null, "Scope", { in: ["vC", "vx"], at: [-0.5, 3.4] }]] },
    exp: {}, at: [["vx", 0.0005, 9], ["vC", 0.4, 15 * E1]], scope: "Scope", labels: [["vC (V)"], ["vx (V)"]] },
    { t: ["مثال 2: الجهد الابتدائي من مقسم جهد", "Example 2: the initial voltage from a divider"],
      txt: [["قبل الفتح المكثف (عبر 1 Ω) على 9 Ω: vC(0) = 9/(3 + 9) × 20 = 15 V، وهذا ما يحسبه powergui. بعد الفتح يفرّغ في 1 + 9 = 10 Ω فـ τ = 10 × 20 mF = 0.2 s.", "Before the switch opens the capacitor (through 1 Ω) sits across 9 Ω: vC(0) = 9/(3 + 9) × 20 = 15 V, which is what powergui computes. Afterwards it discharges into 1 + 9 = 10 Ω, so τ = 10 × 20 mF = 0.2 s."]],
      ex: { mode: "time", stop: "1", Ts: "1e-4", gnd: [1, 0], el: [["V", [0, 0], [1, 0], 20, "Vs", { name: "20 V" }], ["R", [0, 0], [0, 1], 3, "R3", { name: "3 Ω" }], ["BRK", [0, 1], [0, 2], "SW", { times: "[0]", init: 1, name: "switch (opens at 0)" }], ["R", [0, 2], [1, 2], 9, "R9", { name: "9 Ω" }], ["R", [0, 2], [0, 3], 1, "R1", { name: "1 Ω" }], ["C", [0, 3], [1, 3], 0.02, "C", { name: "20 mF" }], ["W", [1, 0], [1, 3]],
        ["VM", [0, 3], "g", "vC", { at: [-0.62, 3.25], nodisp: true }], ["SC", null, null, "Scope", { in: ["vC"], at: [-0.5, 4.2] }]] },
      exp: {}, at: [["vC", 0.0005, 15], ["vC", 0.2, 15 * E1]], scope: "Scope", labels: [["vC (V)"]] }];
  X["c2-first-order-3"] = [{ t: ["مثال 1: من −8 A إلى 12 A", "Example 1: from −8 A to 12 A"],
    txt: [["الملف 200 mH يحمل −8 A (Set the initial inductor current)، وعند t = 0 يغلق Breaker على 24 V و2 Ω. i(∞) = 12 A وτ = 0.2/2 = 0.1 s: i = 12 − 20 e^(−10t).", "The 200 mH inductor carries −8 A (Set the initial inductor current), and at t = 0 a Breaker closes onto 24 V and 2 Ω. i(∞) = 12 A and τ = 0.2/2 = 0.1 s: i = 12 − 20 e^(−10t)."],
      ["جهد الملف يقفز إلى 24 − 2(−8) = 40 V ثم يتلاشى: v = 40 e^(−10t).", "The inductor voltage jumps to 24 − 2(−8) = 40 V, then dies away: v = 40 e^(−10t)."]],
    ex: { mode: "time", stop: "0.6", Ts: "1e-5", gnd: [1, 0], el: [["V", [0, 0], [1, 0], 24, "Vs", { name: "24 V" }], ["R", [0, 0], [0, 1], 2, "R2", { name: "2 Ω" }], ["BRK", [0, 1], [0, 2], "SW", { times: "[0]", init: 0, name: "switch (to b at 0)" }], ["A", [0, 2], [0.5, 2], "i", { nodisp: true }], ["L", [0.5, 2], [1, 2], 0.2, "L", { ic: -8, name: "200 mH, i(0) = −8 A" }], ["W", [1, 0], [1, 2]],
      ["VM", [0, 2], "g", "v", { at: [0.55, 2.75], nodisp: true }], ["SC", null, null, "Scope", { in: ["i", "v"], at: [-0.5, 3.4] }]] },
    exp: {}, at: [["i", 0.1, 12 - 20 * E1], ["v", 0.1, 40 * E1], ["i", 0.5, 12 - 20 * Math.exp(-5)]], scope: "Scope", labels: [["i (A)"], ["v (V)"]] },
    { t: ["مثال 2: المفتاح يفتح القصر عن 3 Ω", "Example 2: the switch stops shorting the 3 Ω"],
      txt: [["قبل t = 0 المفتاح يقصر 3 Ω: i(0⁻) = 10/2 = 5 A. بعد الفتح i(∞) = 10/5 = 2 A وτ = (1/3)/5 = 1/15 s: i = 2 + 3 e^(−15t).", "Before t = 0 the switch shorts the 3 Ω: i(0⁻) = 10/2 = 5 A. After it opens i(∞) = 10/5 = 2 A and τ = (1/3)/5 = 1/15 s: i = 2 + 3 e^(−15t)."]],
      ex: { mode: "time", stop: "0.4", Ts: "1e-5", gnd: [2, 0], el: [["V", [0, 0], [2, 0], 10, "Vs", { name: "10 V" }], ["R", [0, 0], [0, 1], 2, "R2", { name: "2 Ω" }], ["R", [0, 1], [0, 2], 3, "R3", { name: "3 Ω" }], ["BRK", [1, 1], [1, 2], "SW", { times: "[0]", init: 1, name: "switch (opens at 0)" }], ["W", [0, 1], [1, 1]], ["W", [0, 2], [1, 2]], ["W", [0, 2], [0, 3]], ["A", [0, 3], [1, 3], "i", { nodisp: true }], ["L", [1, 3], [2, 3], 1 / 3, "L", { name: "1/3 H" }], ["W", [2, 0], [2, 3]],
        ["SC", null, null, "Scope", { in: ["i"], at: [-0.4, 3.6] }]] },
      exp: {}, at: [["i", 0.0002, 5 - 3 * (1 - Math.exp(-15 * 0.0002))], ["i", 1 / 15, 2 + 3 * E1]], scope: "Scope", labels: [["i (A)"]] }];
  X["c2-first-order-4"] = [{ t: ["مثال 1: المفتاح من 1 إلى 2", "Example 1: the switch from 1 to 2"],
    txt: [["المفتاح ذو الوضعين نمثله بقاطعين: الأول مغلق وينفتح عند 0، والثاني مفتوح ويُغلق عند 0. في الوضع 1: v(0) = 40 × 60/80 = 30 V.", "The two-way switch is two Breakers: the first starts closed and opens at 0, the second starts open and closes at 0. In position 1: v(0) = 40 × 60/80 = 30 V."],
      ["في الوضع 2: Voc = −75 × 160/200 = −60 V وRth = 8 + 40 ∥ 160 = 40 kΩ، فـ τ = 40k × 0.25 µ = 10 ms وvo = −60 + 90 e^(−100t).", "In position 2: Voc = −75 × 160/200 = −60 V and Rth = 8 + 40 ∥ 160 = 40 kΩ, so τ = 40k × 0.25 µ = 10 ms and vo = −60 + 90 e^(−100t)."]],
    ex: { mode: "time", stop: "0.06", Ts: "1e-6", gnd: [2, 0], el: [["V", [0, 0], [2, 0], 40, "V40", { name: "40 V" }], ["R", [0, 0], [0, 1], 20e3, "R20k", { name: "20 kΩ" }], ["R", [0, 1], [2, 1], 60e3, "R60k", { name: "60 kΩ" }], ["BRK", [0, 1], [0, 2], "S1", { times: "[0]", init: 1, name: "position 1" }],
      ["C", [0, 2], [2, 2], 0.25e-6, "C", { name: "0.25 µF" }], ["BRK", [0, 2], [0, 3], "S2", { times: "[0]", init: 0, name: "position 2" }], ["R", [0, 3], [0, 4], 8e3, "R8k", { name: "8 kΩ" }], ["R", [0, 4], [2, 4], 160e3, "R160k", { name: "160 kΩ" }], ["R", [0, 4], [0, 5], 40e3, "R40k", { name: "40 kΩ" }], ["V", [2, 5], [0, 5], 75, "V75", { name: "−75 V" }], ["W", [2, 0], [2, 5]],
      ["VM", [0, 2], [2, 2], "vo", { at: [1.2, 2.45], nodisp: true }], ["SC", null, null, "Scope", { in: ["vo"], at: [-0.6, 3.3] }]] },
    exp: {}, at: [["vo", 0.00001, 30 - 90 * (1 - Math.exp(-0.001))], ["vo", 0.01, -60 + 90 * E1], ["vo", 0.05, -60 + 90 * Math.exp(-5)]], scope: "Scope", labels: [["vo (V)"]] },
    { t: ["مثال 3: مصدر تيار 7.5 mA ومكثف غير مشحون", "Example 3: a 7.5 mA source and an uncharged capacitor"],
      txt: [["عند t = 0 يتصل المصدر: المكثف قصر لحظيًا فـ i(0⁺) = 7.5 × 20/50 = 3 mA، وτ = 50k × 0.1 µ = 5 ms، وvC = 150(1 − e^(−200t)) V.", "At t = 0 the source connects: the capacitor is momentarily a short, so i(0⁺) = 7.5 × 20/50 = 3 mA, τ = 50k × 0.1 µ = 5 ms, and vC = 150(1 − e^(−200t)) V."]],
      ex: { mode: "time", stop: "0.03", Ts: "1e-6", gnd: [1, 0], el: [["I", [1, 0], [0, 0], null, "Is", { sig: { step: [0, 0, 7.5e-3], name: "7.5 mA at t = 0" }, name: "7.5 mA" }], ["W", [0, 0], [0, 1]], ["R", [0, 1], [1, 1], 20e3, "R20k", { name: "20 kΩ" }], ["A", [0, 1], [0, 2], "i", { nodisp: true }], ["R", [0, 2], [0, 3], 30e3, "R30k", { name: "30 kΩ" }], ["C", [0, 3], [1, 3], 0.1e-6, "C", { name: "0.1 µF" }], ["W", [1, 0], [1, 3]],
        ["VM", [0, 3], "g", "vC", { at: [-0.62, 3.25], nodisp: true }], ["SC", null, null, "Scope", { in: ["i", "vC"], at: [-0.6, 4.2] }]] },
      exp: {}, at: [["i", 0.000002, 3e-3 * Math.exp(-200 * 0.000002)], ["vC", 0.005, 150 * (1 - E1)], ["vC", 0.025, 150 * (1 - Math.exp(-5))]], scope: "Scope", labels: [["i (A)"], ["vC (V)"]] }];

  /* ======================= second-order RLC ======================= */
  function prlc(R, L, Cc, V0, I0, stop, Ts) {
    return { mode: "time", stop: stop, Ts: Ts, gnd: [1, 0], el: [["W", [0, 0], [0, 1]], ["R", [0, 0], [1, 0], R, "R", { name: "R = " + R + " Ω" }], ["L", [0, 1], [1, 1], L, "L", { ic: I0, name: "L, i(0) = " + +(I0 * 1e3).toFixed(2) + " mA" }], ["W", [0, 1], [0, 2]], ["C", [0, 2], [1, 2], Cc, "C", { ic: V0, name: "C, v(0) = " + V0 + " V" }], ["W", [1, 0], [1, 2]],
      ["VM", [0, 2], "g", "v", { at: [0.15, 2.7], nodisp: true }], ["SC", null, null, "Scope", { in: ["v"], at: [-0.3, 3.3] }]] };
  }
  X["c2-rlc-1"] = [{ t: ["تحت التخميد: R = 312.5 Ω", "Underdamped: R = 312.5 Ω"],
    txt: [["RLC متوازية: L = 50 mH وC = 0.2 µF وR = 312.5 Ω، والشروط الابتدائية v(0) = 12 V وiL(0) = 30 mA في الخانتين Set the initial... للفرعين.", "A parallel RLC: L = 50 mH, C = 0.2 µF and R = 312.5 Ω, with v(0) = 12 V and iL(0) = 30 mA in the two branches' Set the initial … fields."],
      ["α = 1/(2RC) = 8000 وω0 = 10⁴، فالجذران −8000 ± j6000 والاستجابة تتذبذب: v = e^(−8000t)(12 cos 6000t − 41 sin 6000t).", "α = 1/(2RC) = 8000 and ω0 = 10⁴, so the roots are −8000 ± j6000 and the response rings: v = e^(−8000t)(12 cos 6000t − 41 sin 6000t)."]],
    ex: prlc(312.5, 0.05, 0.2e-6, 12, 0.03, "0.0015", "1e-7"),
    exp: {}, at: [["v", 1e-4, Math.exp(-0.8) * (12 * Math.cos(0.6) - 41 * Math.sin(0.6))], ["v", 3e-4, Math.exp(-2.4) * (12 * Math.cos(1.8) - 41 * Math.sin(1.8))]], scope: "Scope", labels: [["v (V)"]] }];
  X["c2-rlc-2"] = [{ t: ["مثال 1: فوق التخميد", "Example 1: overdamped"],
    txt: [["R = 200 Ω وL = 50 mH وC = 0.2 µF وv(0) = 12 V وiL(0) = 30 mA. الجذران −5000 و−20000، والحل v = −14 e^(−5000t) + 26 e^(−20000t).", "R = 200 Ω, L = 50 mH, C = 0.2 µF, v(0) = 12 V and iL(0) = 30 mA. The roots are −5000 and −20000, and v = −14 e^(−5000t) + 26 e^(−20000t)."]],
    ex: prlc(200, 0.05, 0.2e-6, 12, 0.03, "0.0015", "1e-7"),
    exp: {}, at: [["v", 1e-4, -14 * Math.exp(-0.5) + 26 * Math.exp(-2)], ["v", 4e-4, -14 * Math.exp(-2) + 26 * Math.exp(-8)]], scope: "Scope", labels: [["v (V)"]] },
    { t: ["مثال 2: تحت التخميد", "Example 2: underdamped"],
      txt: [["C = 0.125 µF وL = 8 H وR = 20 kΩ وv(0) = 0 وiL(0) = −12.25 mA. α = 200 وωd = 979.8، والحل v = 100 e^(−200t) sin 979.8t.", "C = 0.125 µF, L = 8 H, R = 20 kΩ, v(0) = 0 and iL(0) = −12.25 mA. α = 200 and ωd = 979.8, and v = 100 e^(−200t) sin 979.8t."]],
      ex: prlc(20000, 8, 0.125e-6, 0, -12.25e-3, "0.03", "1e-6"),
      exp: {}, at: [["v", 0.001, 100 * Math.exp(-0.2) * Math.sin(0.9798)], ["v", 0.004, 100 * Math.exp(-0.8) * Math.sin(3.9192)]], scope: "Scope", labels: [["v (V)"]] },
    { t: ["مثال 3: التخميد الحرج R = 4 kΩ", "Example 3: critical damping, R = 4 kΩ"],
      txt: [["لنفس L وC: الحرج عند R = 1/(2ω0C) = 4000 Ω، والحل v = 98000 t e^(−1000t): أسرع رجوع للصفر بدون تذبذب.", "For the same L and C: critical at R = 1/(2ω0C) = 4000 Ω, and v = 98000 t e^(−1000t): the fastest return to zero with no ringing."]],
      ex: prlc(4000, 8, 0.125e-6, 0, -12.25e-3, "0.01", "1e-6"),
      exp: {}, at: [["v", 0.001, 98 * E1], ["v", 0.003, 98000 * 0.003 * Math.exp(-3)]], scope: "Scope", labels: [["v (V)"]] }];
  function srlc(R, V0, I0, stop) {
    return { mode: "time", stop: stop || "0.0003", Ts: "2e-8", gnd: [1, 0], el: [["I", [1, 0], [0, 0], null, "Is", { sig: { step: [0, 0, 0.024], name: "24 mA at t = 0" }, name: "24 mA" }], ["W", [0, 0], [0, 1]], ["R", [0, 1], [1, 1], R, "R", { name: "R = " + R + " Ω" }], ["W", [0, 1], [0, 2]], ["A", [0, 2], [0.5, 2], "iL", { nodisp: true }], ["L", [0.5, 2], [1, 2], 0.025, "L", { ic: I0, name: "25 mH" }], ["W", [0, 2], [0, 3]], ["C", [0, 3], [1, 3], 25e-9, "C", { ic: V0, name: "25 nF" }], ["W", [1, 0], [1, 3]],
      ["SC", null, null, "Scope", { in: ["iL"], at: [-0.4, 3.6] }]] };
  }
  X["c2-rlc-3"] = [{ t: ["مثال 1: الاستجابة الدرجية فوق التخميد (R = 400 Ω)", "Example 1: the overdamped step response (R = 400 Ω)"],
    txt: [["مصدر تيار 24 mA يتصل عند t = 0 (Step) بـ RLC متوازية بلا طاقة ابتدائية: C = 25 nF وL = 25 mH. الجذران −20000 و−80000 وiL = 24 − 32 e^(−20000t) + 8 e^(−80000t) mA.", "A 24 mA current source switches on at t = 0 (a Step) into a parallel RLC with no initial energy: C = 25 nF and L = 25 mH. The roots are −20000 and −80000, and iL = 24 − 32 e^(−20000t) + 8 e^(−80000t) mA."]],
    ex: srlc(400, 0, 0), exp: {}, at: [["iL", 5e-5, (24 - 32 * E1 + 8 * Math.exp(-4)) * 1e-3], ["iL", 2e-4, (24 - 32 * Math.exp(-4) + 8 * Math.exp(-16)) * 1e-3]], scope: "Scope", labels: [["iL (A)"]] },
    { t: ["مثال 2: تحت التخميد (R = 625 Ω)", "Example 2: underdamped (R = 625 Ω)"],
      txt: [["α = 32000 وωd = 24000: iL = 24 − e^(−32000t)(24 cos 24000t + 32 sin 24000t) mA. التيار يتجاوز 24 mA ثم يستقر.", "α = 32000 and ωd = 24000: iL = 24 − e^(−32000t)(24 cos 24000t + 32 sin 24000t) mA. The current overshoots 24 mA, then settles."]],
      ex: srlc(625, 0, 0), exp: {}, at: [["iL", 5e-5, (24 - Math.exp(-1.6) * (24 * Math.cos(1.2) + 32 * Math.sin(1.2))) * 1e-3], ["iL", 1.3e-4, (24 - Math.exp(-4.16) * (24 * Math.cos(3.12) + 32 * Math.sin(3.12))) * 1e-3]], scope: "Scope", labels: [["iL (A)"]] },
    { t: ["مثال 3: حرج مع طاقة ابتدائية (R = 500 Ω)", "Example 3: critical, with initial energy (R = 500 Ω)"],
      txt: [["iL(0) = 29 mA وv(0) = 50 V: iL = 24 + (2200 t + 5×10⁻³) e^(−40000t) A بالوحدات SI، أي 24 mA + (2.2t + 0.005)… والمحاكاة تبدأ من نفس الشروط.", "iL(0) = 29 mA and v(0) = 50 V: iL = 24 mA + (2200 t + 0.005) e^(−40000t) A, and the simulation starts from the same conditions."]],
      ex: srlc(500, 50, 0.029), exp: {}, at: [["iL", 2.5e-5, 0.024 + (2200 * 2.5e-5 + 0.005) * E1], ["iL", 1e-4, 0.024 + (2200 * 1e-4 + 0.005) * Math.exp(-4)]], scope: "Scope", labels: [["iL (A)"]] }];

  /* ======================= three-phase (Phasor mode, one row per phase) ======================= */
  function threeRows(ph, el, n) { return { mode: "phasor", f: 60, gnd: [6, 0], gy: 70, el: el.concat(ph) }; }
  function seqSrc(V, a0, seq, lab) {   // three phase sources between the neutral column (0) and column 1; rows 0, 2, 4
    var s = seq === "acb" ? [0, 120, -120] : [0, -120, 120], out = [];
    ["a", "b", "c"].forEach(function (p, k) { out.push(["V", [2 * k, 1], [2 * k, 0], V, "V" + p, { ph: a0 + s[k], name: "V" + p + " " + (lab || V) + "∠" + (a0 + s[k]) + "°" }]); });
    out.push(["W", [0, 0], [2, 0]], ["W", [2, 0], [4, 0]], ["W", [4, 0], [6, 0]]);
    return out;
  }
  function chain(k, list) {   // a row of series impedances after the source: columns 1 → 1 + list.length
    var out = [];
    list.forEach(function (z, j) { var p = [2 * k, 1 + j], q = [2 * k, 2 + j]; if (z === "A") out.push(["A", p, q, "I" + "abc"[k]]); else out.push(["Z", p, q, z[0], z[1] + "abc"[k], { name: z[2] }]); });
    return out;
  }
  var Iy = div(c(120), c(40, 30));
  X["c2-three-phase-1"] = [{ t: ["جهود متزنة بتتابع abc وجهد الخط", "Balanced voltages in abc sequence, and the line voltage"],
    txt: [["ثلاثة مصادر 120 V بزوايا 0° و−120° و120°، ونقطة النجمة (الحياد) هي الأرضي. فولتميتر بين a وb يقيس جهد الخط Vab = Va − Vb.", "Three 120 V sources at 0°, −120° and 120°, with the star point (neutral) as ground. A voltmeter between a and b measures the line voltage Vab = Va − Vb."],
      ["Vab = 120√3∠30° = 207.8∠30° V: أكبر من جهد الطور بـ √3 ويتقدم عليه بـ 30°. وفولتميتر الحياد يقرأ Va + Vb + Vc = 0 لو جمعناها.", "Vab = 120√3∠30° = 207.8∠30° V: √3 times the phase voltage and 30° ahead of it."]],
    ex: { mode: "phasor", f: 60, gnd: [6, 0], gy: 70, el: seqSrc(120, 0, "abc").concat([["W", [0, 1], [0, 2]], ["W", [2, 1], [2, 2]], ["W", [4, 1], [4, 2]], ["VM", [0, 2], [2, 2], "Vab", { at: [1, 2.5] }], ["VM", [2, 2], [4, 2], "Vbc", { at: [3, 2.5] }]]) },
    exp: { Vab: pol(120 * S3, 30), Vbc: pol(120 * S3, -90) } }];
  X["c2-three-phase-2"] = [{ t: ["مثال 1: دائرة Y-Y متزنة", "Example 1: a balanced Y-Y circuit"],
    txt: [["كل طور: مولد 120 V بمعاوقة داخلية 0.2 + j0.5، وخط 0.8 + j1.5، وحمل 39 + j28 Ω. المجموع 40 + j30 = 50∠36.87° فـ Ia = 2.4∠−36.87° A، والطوران الآخران مزاحان بـ ∓120°.", "Each phase: a 120 V generator with internal impedance 0.2 + j0.5, a line of 0.8 + j1.5 and a 39 + j28 Ω load. The total is 40 + j30 = 50∠36.87°, so Ia = 2.4∠−36.87° A, and the other two phases are shifted by ∓120°."],
      ["أميتر سلك الحياد يقرأ صفرًا: في الحمل المتزن Ia + Ib + Ic = 0.", "The ammeter in the neutral wire reads zero: in a balanced load Ia + Ib + Ic = 0."]],
    ex: { mode: "phasor", f: 60, gnd: [6, 0], gy: 70, el: seqSrc(120, 0, "abc").concat([0, 1, 2].reduce(function (a, k) { return a.concat(chain(k, [[[0.2, 0.5], "Zg", "0.2 + j0.5"], "A", [[0.8, 1.5], "Zl", "0.8 + j1.5"], [[39, 28], "ZL", "39 + j28"]])); }, []),
      [["W", [0, 5], [2, 5]], ["W", [2, 5], [4, 5]], ["W", [4, 5], [6, 5]], ["A", [6, 5], [6, 3], "In", { name: "neutral" }], ["W", [6, 3], [6, 0]]]) },
    exp: { Ia: arr(Iy), Ib: arr(mul(Iy, cp(1, -120))), Ic: arr(mul(Iy, cp(1, 120))), In: [0, 0] } }];
  var Id = div(c(120), c(40, 30)), Iab = div(Id, cp(S3, -30));
  X["c2-three-phase-3"] = [{ t: ["مثال 1: حمل دلتا Δ", "Example 1: a delta load"],
    txt: [["نفس المولد يغذي حمل Δ قدره 118.5 + j85.8 Ω للطور عبر خط 0.3 + j0.9. بالتحويل ZY = ZΔ/3 = 39.5 + j28.6، فالمجموع 40 + j30 وتيار الخط Ia = 2.4∠−36.87° A.", "The same generator feeds a 118.5 + j85.8 Ω per-phase delta load through a 0.3 + j0.9 line. Converting, ZY = ZΔ/3 = 39.5 + j28.6, so the total is 40 + j30 and the line current is Ia = 2.4∠−36.87° A."],
      ["تيار الطور داخل الدلتا IAB = Ia/(√3∠−30°) = 1.386∠−6.87° A: أصغر بـ √3. Simulink يحل الدلتا مباشرة بدون تحويل.", "The phase current inside the delta is IAB = Ia/(√3∠−30°) = 1.386∠−6.87° A: smaller by √3. Simulink solves the delta directly, with no conversion."]],
    ex: { mode: "phasor", f: 60, gnd: [6, 0], gy: 70, el: seqSrc(120, 0, "abc").concat([0, 1, 2].reduce(function (a, k) { return a.concat(chain(k, [[[0.2, 0.5], "Zg", "0.2 + j0.5"], "A", [[0.3, 0.9], "Zl", "0.3 + j0.9"]])); }, []),
      [["A", [0, 4], [1, 4], "IAB"], ["Z", [1, 4], [2, 4], [118.5, 85.8], "ZAB", { name: "ZΔ" }], ["Z", [2, 4], [4, 4], [118.5, 85.8], "ZBC", { name: "ZΔ" }], ["W", [0, 4], [0, 5]], ["Z", [0, 5], [4, 5], [118.5, 85.8], "ZCA", { name: "ZΔ" }], ["W", [4, 4], [4, 5]]]) },
    exp: { Ia: arr(Id), IAB: arr(Iab) } }];
  X["c2-three-phase-4"] = [{ t: ["مثال 1: أين تذهب القدرة", "Example 1: where the power goes"],
    txt: [["دائرة Y-Y نفسها بالتيار 2.4 A. بلوك Power على الطور a عند الحمل يعطي P = 2.4² × 39 = 224.6 W وQ = 2.4² × 28 = 161.3 var، والحمل الكلي 3 أضعاف: 673.9 W.", "The same Y-Y circuit at 2.4 A. A Power block on phase a at the load gives P = 2.4² × 39 = 224.6 W and Q = 2.4² × 28 = 161.3 var; the whole load is three times that: 673.9 W."],
      ["هنا المحاكاة زمنية (Discrete) لأن بلوك Power يحسب على موجات حقيقية؛ القيم RMS = القمة/√2.", "This one runs in time (Discrete) because the Power block works on real waveforms; RMS = peak/√2."]],
    ex: { mode: "time", ac: true, f: 60, stop: "0.1", Ts: "2e-6", gnd: [6, 0], gy: 70, el: seqSrc(120 * S2, 0, "abc", "120 V rms").concat([0, 1, 2].reduce(function (a, k) { return a.concat(chain(k, [[[0.2, 0.5], "Zg", "0.2 + j0.5"], [[0.8, 1.5], "Zl", "0.8 + j1.5"], "A", [[39, 28], "ZL", "39 + j28"]])); }, []),
      [["W", [0, 5], [2, 5]], ["W", [2, 5], [4, 5]], ["W", [4, 5], [6, 5]], ["W", [6, 5], [6, 0]], ["VM", [0, 4], [0, 5], "Van", { at: [-0.9, 4.5], nodisp: true }], ["PQ", "Van", "Ia", "PQ", { at: [-1.9, 5.3], dn: "phase a: P (W)  Q (var)" }]]) },
    exp: { PQ: [2.4 * 2.4 * 39, 2.4 * 2.4 * 28] } },
    { t: ["مثال 2: حمل 480 kW عبر خط 0.005 + j0.025", "Example 2: a 480 kW load through a 0.005 + j0.025 line"],
      txt: [["نحل طورًا واحدًا: Vφ = 600/√3 = 346.4 V والتيار 577.4∠−36.87° A. الحمل للطور Z = 0.48 + j0.36 Ω، وجهد الإرسال Van = 357.4 + j9.8 V، فجهد الخط عند المصدر 619.2 V.", "We solve one phase: Vφ = 600/√3 = 346.4 V and the current is 577.4∠−36.87° A. The per-phase load is Z = 0.48 + j0.36 Ω, the sending voltage Van = 357.4 + j9.8 V, so the source line voltage is 619.2 V."],
      ["في Simulink نضع جهد الإرسال على المصدر، فيقرأ الفولتميتر عند الحمل 346.4∠0° V بالضبط.", "In Simulink we put the sending voltage on the source, and the voltmeter at the load reads exactly 346.4∠0° V."]],
      ex: { mode: "phasor", f: 60, gnd: [1, 0], el: [["V", [0, 0], [1, 0], Math.hypot(357.38, 9.815), "Vs", { ph: Math.atan2(9.815, 357.38) / D, name: "Van (sending)" }], ["A", [0, 0], [0, 1], "I"], ["Z", [0, 1], [0, 2], [0.005, 0.025], "Zl", { name: "line 0.005 + j0.025" }], ["Z", [0, 2], [1, 2], [0.48, 0.36], "ZL", { name: "load 0.48 + j0.36" }], ["W", [1, 0], [1, 2]], ["VM", [0, 2], "g", "VL", { at: [0.5, 2.55] }]] },
      exp: { I: pol(577.35, -36.87), VL: pol(346.41, 0) } }];
  var Va5 = cp(100, 0), Vb5 = cp(100, 120), Vc5 = cp(100, -120), ZA = c(15), ZB = c(10, 5), ZC = c(6, -8);
  var Ia5 = div(Va5, ZA), Ib5 = div(Vb5, ZB), Ic5 = div(Vc5, ZC), In5 = c(-(Ia5.re + Ib5.re + Ic5.re), -(Ia5.im + Ib5.im + Ic5.im));
  var YA = div(c(1), ZA), YB = div(c(1), ZB), YC = div(c(1), ZC), VnN = div(add(add(mul(Va5, YA), mul(Vb5, YB)), mul(Vc5, YC)), add(add(YA, YB), YC));
  X["c2-three-phase-5"] = [{ t: ["حمل Y غير متزن مع سلك الحياد", "An unbalanced Y load with the neutral wire"],
    txt: [["جهود 100 V بتتابع acb، وZA = 15 Ω وZB = 10 + j5 وZC = 6 − j8 Ω. مع الحياد كل طور يرى جهده: Ia = 6.67∠0° وIb = 8.94∠93.4° وIc = 10∠−66.9° A.", "100 V in acb sequence, with ZA = 15 Ω, ZB = 10 + j5 and ZC = 6 − j8 Ω. With the neutral each phase sees its own voltage: Ia = 6.67∠0°, Ib = 8.94∠93.4° and Ic = 10∠−66.9° A."],
      ["تيارات الخط لا يلغي بعضها: أميتر الحياد يقرأ In = −(Ia + Ib + Ic).", "The line currents no longer cancel: the neutral ammeter reads In = −(Ia + Ib + Ic)."]],
    ex: { mode: "phasor", f: 60, gnd: [6, 0], gy: 70, el: seqSrc(100, 0, "acb").concat([["A", [0, 1], [0, 2], "Ia"], ["Z", [0, 2], [0, 3], [15, 0], "ZA", { name: "ZA = 15" }], ["A", [2, 1], [2, 2], "Ib"], ["Z", [2, 2], [2, 3], [10, 5], "ZB", { name: "ZB = 10 + j5" }], ["A", [4, 1], [4, 2], "Ic"], ["Z", [4, 2], [4, 3], [6, -8], "ZC", { name: "ZC = 6 − j8" }],
      ["W", [0, 3], [2, 3]], ["W", [2, 3], [4, 3]], ["W", [4, 3], [6, 3]], ["A", [6, 3], [6, 0], "In", { name: "neutral" }]]) },
    exp: { Ia: arr(Ia5), Ib: arr(Ib5), Ic: arr(Ic5), In: arr(c(-In5.re, -In5.im)) } },
    { t: ["نفس الحمل بدون سلك الحياد", "The same load without the neutral wire"],
      txt: [["بدون الحياد تنزاح نقطة النجمة للحمل: VnN = (Va YA + Vb YB + Vc YC)/(YA + YB + YC)، والفولتميتر بين نقطتي النجمة يقرأها، وجهود الأحمال لم تعد 100 V.", "Without the neutral the load's star point shifts: VnN = (Va YA + Vb YB + Vc YC)/(YA + YB + YC); the voltmeter between the two star points reads it, and the load voltages are no longer 100 V."]],
      ex: { mode: "phasor", f: 60, gnd: [6, 0], gy: 70, el: seqSrc(100, 0, "acb").concat([["A", [0, 1], [0, 2], "Ia"], ["Z", [0, 2], [0, 3], [15, 0], "ZA", { name: "ZA = 15" }], ["Z", [2, 1], [2, 3], [10, 5], "ZB", { name: "ZB = 10 + j5" }], ["Z", [4, 1], [4, 3], [6, -8], "ZC", { name: "ZC = 6 − j8" }],
        ["W", [0, 3], [2, 3]], ["W", [2, 3], [4, 3]], ["VM", [4, 3], [6, 0], "VnN", { at: [5.2, 2.5], v1: [[4, 3.6], [5, 3.6]], v2: [[6, 2.2]] }]]) },
      exp: { VnN: arr(VnN), Ia: arr(div(sub(Va5, VnN), ZA)) } }];

  /* ======================= frequency response ======================= */
  X["c2-frequency-1"] = [{ t: ["مثال 1: مرشح RC عند ω0 = 1/RC", "Example 1: the RC low-pass at ω0 = 1/RC"],
    txt: [["R = 1 kΩ وC = 1 µF فـ ω0 = 1000 rad/s. مع دخل 1∠0° V عند ω0 يكون الخرج على المكثف H(jω0) = 1/(1 + j) = 0.707∠−45° = 0.5 − j0.5.", "R = 1 kΩ and C = 1 µF, so ω0 = 1000 rad/s. With a 1∠0° V input at ω0 the capacitor output is H(jω0) = 1/(1 + j) = 0.707∠−45° = 0.5 − j0.5."],
      ["المقدار 1/√2 يعني −3 dB: هذا تعريف تردد القطع. غيّر تردد powergui في المعمل وشوف H تقترب من 1 في الترددات المنخفضة ومن 0 في العالية.", "A magnitude of 1/√2 is −3 dB: that is what the cutoff frequency means. Change the powergui frequency in the lab and watch H approach 1 at low frequency and 0 at high."]],
    ex: { mode: "phasor", f: fw(1000), gnd: [1, 0], el: [["V", [0, 0], [1, 0], 1, "Vi", { ph: 0, name: "1∠0° V at ω0" }], ["R", [0, 0], [0, 1], 1000, "R", { name: "1 kΩ" }], ["C", [0, 1], [1, 1], 1e-6, "C", { name: "1 µF" }], ["W", [1, 0], [1, 1]], ["VM", [0, 1], "g", "H", { at: [0.5, 1.6], dn: "H = Vo/Vi" }]] },
    exp: { H: [0.5, -0.5] } },
    { t: ["عند 10 ω0", "At 10 ω0"],
      txt: [["عند ω = 10 000 rad/s: H = 1/(1 + j10) = 0.0995∠−84.3°، أي −20 dB تقريبًا: الميل −20 dB لكل عقد بعد القطع.", "At ω = 10 000 rad/s: H = 1/(1 + j10) = 0.0995∠−84.3°, about −20 dB: the slope is −20 dB per decade past the cutoff."]],
      ex: { mode: "phasor", f: fw(10000), gnd: [1, 0], el: [["V", [0, 0], [1, 0], 1, "Vi", { ph: 0, name: "1∠0° V at 10 ω0" }], ["R", [0, 0], [0, 1], 1000, "R", { name: "1 kΩ" }], ["C", [0, 1], [1, 1], 1e-6, "C", { name: "1 µF" }], ["W", [1, 0], [1, 1]], ["VM", [0, 1], "g", "H", { at: [0.5, 1.6], dn: "H = Vo/Vi" }]] },
      exp: { H: arr(div(c(1), c(1, 10))) } }];
  function bode(num, den, w, A) {   // Sine Wave (ω) → Transfer Fcn → Fourier of the input and of the output → |H| and ∠H
    var f = String(+(w / (2 * Math.PI)).toPrecision(10));
    return { stop: String(+(20 * 2 * Math.PI / w + 0).toPrecision(6)), blocks: [
      { id: "pg", t: "powergui", x: 20, y: -60, p: { type: "Discrete", Ts: String(+(2 * Math.PI / w / 2000).toPrecision(4)) }, r: 0 },
      { id: "Sin", t: "Sine", x: 20, y: 40, p: { A: String(A || 1), w: String(w) }, r: 0, name: "Sine Wave, ω = " + w },
      { id: "H", t: "TF", x: 120, y: 36, p: { num: num, den: den }, r: 0, name: "Transfer Fcn" },
      { id: "Fi", t: "Fourier", x: 120, y: 120, p: { F: f, n: "1" }, r: 0, name: "Fourier (in)" },
      { id: "Fo", t: "Fourier", x: 260, y: 36, p: { F: f, n: "1" }, r: 0, name: "Fourier (out)" },
      { id: "Dv", t: "Product", x: 380, y: 10, p: {}, r: 0, name: "Product" }, { id: "Inv", t: "Fcn", x: 260, y: 190, p: { e: "1/u" }, r: 0, name: "1/|Vin|" },
      { id: "Ph", t: "Sum", x: 380, y: 90, p: { s: "|+-" }, r: 0 },
      { id: "Dg", t: "Display", x: 440, y: 12, p: {}, r: 0, name: "|H|" }, { id: "Dp", t: "Display", x: 440, y: 92, p: {}, r: 0, name: "angle of H (deg)" }, { id: "Sc", t: "Scope", x: 260, y: -50, p: { n: "1" }, r: 0 }, { id: "Mx", t: "Mux", x: 220, y: -55, p: { n: "2" }, r: 0 }],
      lines: [["Sin:o1", "H:i1"], { a: "Sin:o1", b: "Fi:i1", via: [[95, 56], [95, 140]] }, ["H:o1", "Fo:i1"], ["Fo:mag", "Dv:i1"], { a: "Fi:mag", b: "Inv:i1", via: [[190, 132], [190, 204]] }, { a: "Inv:o1", b: "Dv:i2", via: [[350, 204], [350, 30]] }, ["Dv:o1", "Dg:i1"],
        { a: "Fo:phase", b: "Ph:i1", via: [[330, 64], [330, 99.3]] }, { a: "Fi:phase", b: "Ph:i2", via: [[200, 148], [200, 170], [360, 170], [360, 108.7]] }, ["Ph:o1", "Dp:i1"], { a: "Sin:o1", b: "Mx:i1", via: [[95, 56], [95, -40.3]] }, { a: "H:o1", b: "Mx:i2", via: [[205, 56], [205, -25.7]] }, ["Mx:o1", "Sc:i1"]] };
  }
  function Hval(num, den, w) { function ev(p) { var s = c(0, w), r = c(0); p.forEach(function (a) { r = add(mul(r, s), c(a)); }); return r; } return div(ev(num), ev(den)); }
  var H1 = Hval([200, 0], [1, 12, 20], 5), H2 = Hval([1, 10], [1, 10, 25, 0], 2);
  X["c2-frequency-2"] = [{ t: ["مثال 1: H = 200 jω/((jω + 2)(jω + 10)) عند ω = 5", "Example 1: H = 200 jω/((jω + 2)(jω + 10)) at ω = 5"],
    txt: [["نكتب H(s) مباشرة في بلوك Transfer Fcn: البسط [200 0] والمقام (s + 2)(s + 10) = [1 12 20]. Sine Wave بتردد 5 rad/s يدخل، وبلوكا Fourier يقيسان مقدار وزاوية الدخل والخرج.", "We type H(s) straight into a Transfer Fcn block: numerator [200 0] and denominator (s + 2)(s + 10) = [1 12 20]. A 5 rad/s Sine Wave goes in, and two Fourier blocks measure the magnitude and angle of the input and the output."],
      ["|H(j5)| = 16.6 (24.4 dB) والزاوية 23.2°: بين القطبين 2 و10 المنحنى مسطح تقريبًا عند 20 dB كما يقول الرسم التقريبي، والفرق عند الأركان.", "|H(j5)| = 16.6 (24.4 dB) and the angle is 23.2°: between the poles at 2 and 10 the curve is roughly flat near 20 dB, as the asymptotes say, with the difference near the corners."]],
    model: bode("[200 0]", "[1 12 20]", 5), disp: { "|H|": ["Dg", cabs(H1)], "∠H": ["Dp", Math.atan2(H1.im, H1.re) / D] }, scope: "Sc", labels: [["input", "output"]] },
    { t: ["مثال 2: H = (jω + 10)/(jω (jω + 5)²) عند ω = 2", "Example 2: H = (jω + 10)/(jω (jω + 5)²) at ω = 2"],
      txt: [["البسط [1 10] والمقام s(s + 5)² = [1 10 25 0]. القطب عند الأصل يعني تكاملًا: الخرج يتراكم، لذلك نقرأ بعد عدة دورات. |H(j2)| = 0.183 (−14.8 dB).", "Numerator [1 10] and denominator s(s + 5)² = [1 10 25 0]. The pole at the origin is an integrator: the output builds up, so we read after several cycles. |H(j2)| = 0.183 (−14.8 dB)."]],
      model: bode("[1 10]", "[1 10 25 0]", 2), disp: { "|H|": ["Dg", cabs(H2)], "∠H": ["Dp", Math.atan2(H2.im, H2.re) / D] }, scope: "Sc", labels: [["input", "output"]] }];
  function cabs(z) { return Math.hypot(z.re, z.im); }
  var w1h = -1000 + Math.sqrt(1e6 + 2.5e9);
  X["c2-frequency-3"] = [{ t: ["مثال 1: الرنين في RLC توالي", "Example 1: resonance in a series RLC"],
    txt: [["R = 2 Ω وL = 1 mH وC = 0.4 µF ومصدر 20∠0° V. ω0 = 1/√(LC) = 50 000 rad/s وQ = ω0L/R = 25 وB = R/L = 2000 rad/s. عند الرنين I = 20/2 = 10 A بزاوية صفر.", "R = 2 Ω, L = 1 mH, C = 0.4 µF and a 20∠0° V source. ω0 = 1/√(LC) = 50 000 rad/s, Q = ω0L/R = 25 and B = R/L = 2000 rad/s. At resonance I = 20/2 = 10 A at zero angle."]],
    ex: { mode: "phasor", f: fw(50000), gnd: [1, 0], el: [["V", [0, 0], [1, 0], 20, "Vs", { ph: 0, name: "20∠0° V at ω0" }], ["A", [0, 0], [0, 1], "I"], ["R", [0, 1], [0, 2], 2, "R", { name: "2 Ω" }], ["L", [0, 2], [0, 3], 1e-3, "L", { name: "1 mH" }], ["C", [0, 3], [1, 3], 0.4e-6, "C", { name: "0.4 µF" }], ["W", [1, 0], [1, 3]]] },
    exp: { I: [10, 0] } },
    { t: ["عند تردد نصف القدرة ω1", "At the lower half-power frequency ω1"],
      txt: [["ω1 = −R/(2L) + √((R/2L)² + 1/LC) = 49 010 rad/s. هنا |I| = 10/√2 = 7.07 A بزاوية +45°: القدرة نصف قدرة الرنين.", "ω1 = −R/(2L) + √((R/2L)² + 1/LC) = 49 010 rad/s. Here |I| = 10/√2 = 7.07 A at +45°: half the resonant power."]],
      ex: { mode: "phasor", f: fw(w1h), gnd: [1, 0], el: [["V", [0, 0], [1, 0], 20, "Vs", { ph: 0, name: "20∠0° V at ω1" }], ["A", [0, 0], [0, 1], "I"], ["R", [0, 1], [0, 2], 2, "R", { name: "2 Ω" }], ["L", [0, 2], [0, 3], 1e-3, "L", { name: "1 mH" }], ["C", [0, 3], [1, 3], 0.4e-6, "C", { name: "0.4 µF" }], ["W", [1, 0], [1, 3]]] },
      exp: { I: pol(10 / S2, 45) } },
    { t: ["مثال 2: الرنين في RLC متوازية", "Example 2: resonance in a parallel RLC"],
      txt: [["R = 8 kΩ وL = 0.2 mH وC = 8 µF: ω0 = 25 000 rad/s. مصدر تيار 1.25 mA يعطي عند الرنين V = IR = 10 V (الملف والمكثف يلغي أحدهما الآخر)، والقدرة Vm²/(2R) = 6.25 mW.", "R = 8 kΩ, L = 0.2 mH and C = 8 µF: ω0 = 25 000 rad/s. A 1.25 mA current source gives V = IR = 10 V at resonance (L and C cancel), and the power is Vm²/(2R) = 6.25 mW."]],
      ex: { mode: "phasor", f: fw(25000), gnd: [1, 0], el: [["I", [1, 0], [0, 0], 1.25e-3, "Is", { ph: 0, name: "1.25 mA at ω0" }], ["W", [0, 0], [0, 1]], ["R", [0, 1], [1, 1], 8000, "R", { name: "8 kΩ" }], ["W", [0, 1], [0, 2]], ["L", [0, 2], [1, 2], 0.2e-3, "L", { name: "0.2 mH" }], ["W", [0, 2], [0, 3]], ["C", [0, 3], [1, 3], 8e-6, "C", { name: "8 µF" }], ["W", [1, 0], [1, 3]], ["VM", [0, 3], "g", "V", { at: [0.5, 3.55] }]] },
      exp: { V: [10, 0] } }];
  var wc4 = Math.sqrt(0.5509) * 1000, H4 = div(c(2000), c(2000 - wc4 * wc4 * 2000 * 2 * 2e-6, wc4 * 2)), Lbs = 150 / (2 * Math.PI * 100), Cbs = 1 / Math.pow(2 * Math.PI * 200, 2) / Lbs;
  X["c2-frequency-4"] = [{ t: ["مثال 1: مرشح تمرير منخفض L ثم R ∥ C عند تردد القطع", "Example 1: an L then R ∥ C low-pass at its cutoff"],
    txt: [["R = 2 kΩ وL = 2 H وC = 2 µF: H(s) = R/(s²RLC + sL + R). تردد القطع من 16ωc⁴ − 7ωc² − 1 = 0 (بالـ krad/s): ωc = 742.2 rad/s، وهناك |H| = 0.707.", "R = 2 kΩ, L = 2 H and C = 2 µF: H(s) = R/(s²RLC + sL + R). The cutoff from 16ωc⁴ − 7ωc² − 1 = 0 (in krad/s): ωc = 742.2 rad/s, where |H| = 0.707."]],
    ex: { mode: "phasor", f: fw(wc4), gnd: [1, 0], el: [["V", [0, 0], [1, 0], 1, "Vi", { ph: 0, name: "1∠0° V at ωc" }], ["L", [0, 0], [0, 1], 2, "L", { name: "2 H" }], ["W", [0, 1], [0, 2]], ["R", [0, 1], [1, 1], 2000, "R", { name: "2 kΩ" }], ["C", [0, 2], [1, 2], 2e-6, "C", { name: "2 µF" }], ["W", [1, 0], [1, 2]], ["VM", [0, 2], "g", "H", { at: [0.5, 2.55], dn: "H = Vo/Vi" }]] },
    exp: { H: arr(H4) } },
    { t: ["مثال 2: مرشح إيقاف نطاق يحجب 200 Hz", "Example 2: a band-stop filter that blocks 200 Hz"],
      txt: [["R = 150 Ω والخرج على L وC معًا. B = 2π·100 = R/L فـ L = 0.239 H، وC = 1/(ω0²L) = 2.65 µF. عند 200 Hz يصير L وC قصرًا مكافئًا فيقرأ الفولتميتر صفرًا تقريبًا.", "R = 150 Ω with the output across L and C together. B = 2π·100 = R/L gives L = 0.239 H, and C = 1/(ω0²L) = 2.65 µF. At 200 Hz L and C together are a short, so the voltmeter reads about zero."]],
      ex: { mode: "phasor", f: 200, gnd: [1, 0], el: [["V", [0, 0], [1, 0], 1, "Vi", { ph: 0, name: "1∠0° V at 200 Hz" }], ["R", [0, 0], [0, 1], 150, "R", { name: "150 Ω" }], ["L", [0, 1], [0.5, 1], +Lbs.toPrecision(5), "L", { name: "L = " + Lbs.toFixed(3) + " H" }], ["C", [0.5, 1], [1, 1], +Cbs.toPrecision(5), "C", { name: "C = " + (Cbs * 1e6).toFixed(2) + " µF" }], ["W", [1, 0], [1, 1]], ["VM", [0, 1], "g", "H", { at: [0.5, 1.6], dn: "H = Vo/Vi" }]] },
      exp: { H: [0, 0] } }];

  /* ======================= two-port networks ======================= */
  X["c2-two-port-1"] = [{ t: ["z11 وz21 لشبكة T: نفتح المنفذ 2", "z11 and z21 of a T network: port 2 open"],
    txt: [["مصدر تيار 1 A في المنفذ 1 والمنفذ 2 مفتوح (I2 = 0)، ففولتميترا المنفذين يقرآن مباشرة z11 = V1/I1 = 20 + 40 = 60 Ω وz21 = V2/I1 = 40 Ω.", "A 1 A current source into port 1 with port 2 open (I2 = 0), so the two port voltmeters read straight away z11 = V1/I1 = 20 + 40 = 60 Ω and z21 = V2/I1 = 40 Ω."],
      ["اقلب التجربة في المعمل (المصدر على المنفذ 2) لتجد z22 = 70 Ω وz12 = 40 Ω = z21: الشبكة متبادلة.", "Flip the test in the lab (source on port 2) to find z22 = 70 Ω and z12 = 40 Ω = z21: the network is reciprocal."]],
    ex: { mode: "dc", gnd: [1, 0], el: [["I", [1, 0], [0, 0], 1, "I1", { name: "I1 = 1 A" }], ["W", [0, 0], [0, 1]], ["R", [0, 1], [0, 2], 20, "Ra", { name: "20 Ω" }], ["R", [0, 2], [1, 2], 40, "Rc", { name: "40 Ω" }], ["R", [0, 2], [0, 3], 30, "Rb", { name: "30 Ω" }], ["W", [1, 0], [1, 3]],
      ["VM", [0, 1], "g", "z11", { at: [0.5, 1.15], dn: "V1 = z11" }], ["VM", [0, 3], "g", "z21", { at: [0.5, 3.3], dn: "V2 = z21" }]] },
    exp: { z11: 60, z21: 40 } }];
  X["c2-two-port-2"] = [{ t: ["y11 وy21 لشبكة π: نقصر المنفذ 2", "y11 and y21 of a π network: port 2 shorted"],
    txt: [["1 V على المنفذ 1 والمنفذ 2 مقصور بأميتر (V2 = 0): y11 = I1/V1 = 1/4 + 1/2 = 0.75 S، وy21 = I2/V1 = −0.5 S (التيار يخرج من المنفذ 2 فإشارته سالبة).", "1 V on port 1 with port 2 shorted by an ammeter (V2 = 0): y11 = I1/V1 = 1/4 + 1/2 = 0.75 S, and y21 = I2/V1 = −0.5 S (the current leaves port 2, so it is negative)."]],
    ex: { mode: "dc", gnd: [1, 0], el: [["V", [0, 0], [1, 0], 1, "V1", { name: "V1 = 1 V" }], ["A", [0, 0], [0, 1], "y11", { dn: "I1 = y11" }], ["R", [0, 1], [1, 1], 4, "R4", { name: "4 Ω" }], ["R", [0, 1], [0, 2], 2, "R2", { name: "2 Ω" }], ["R", [0, 2], [1, 2], 8, "R8", { name: "8 Ω" }], ["A", [0, 3], [0, 2], "y21", { dn: "I2 = y21" }], ["W", [0, 3], [1, 3]], ["W", [1, 0], [1, 3]]] },
    exp: { y11: 0.75, y21: -0.5 } }];
  X["c2-two-port-3"] = [{ t: ["h11 وh21 لشبكة T: نقصر المنفذ 2", "h11 and h21 of a T network: port 2 shorted"],
    txt: [["1 A في المنفذ 1 والمنفذ 2 مقصور (V2 = 0): h11 = V1/I1 = 2 + 3 ∥ 6 = 4 Ω، وh21 = I2/I1 = −6/9 = −0.667. اترك المنفذ 1 مفتوحًا في المعمل لتجد h12 وh22.", "1 A into port 1 with port 2 shorted (V2 = 0): h11 = V1/I1 = 2 + 3 ∥ 6 = 4 Ω, and h21 = I2/I1 = −6/9 = −0.667. Leave port 1 open in the lab to find h12 and h22."]],
    ex: { mode: "dc", gnd: [1, 0], el: [["I", [1, 0], [0, 0], 1, "I1", { name: "I1 = 1 A" }], ["W", [0, 0], [0, 1]], ["R", [0, 1], [0, 2], 2, "Ra", { name: "2 Ω" }], ["R", [0, 2], [1, 2], 6, "Rc", { name: "6 Ω" }], ["R", [0, 2], [0, 3], 3, "Rb", { name: "3 Ω" }], ["A", [0, 4], [0, 3], "h21", { dn: "I2 = h21" }], ["W", [0, 4], [1, 4]], ["W", [1, 0], [1, 4]], ["VM", [0, 1], "g", "h11", { at: [0.5, 1.15], dn: "V1 = h11" }]] },
    exp: { h11: 4, h21: -2 / 3 } }];
  X["c2-two-port-4"] = [{ t: ["g21 = 1/(1 + jω) عند ω = 1", "g21 = 1/(1 + jω) at ω = 1"],
    txt: [["شبكة T: ملف 1 H ومكثف 1 F في الذراعين و1 Ω في المنتصف. g21 = V2/V1 عندما I2 = 0: نطبق 1∠0° V على المنفذ 1 ونفتح المنفذ 2، فيقرأ الفولتميتر g21(j1) = 1/(1 + j) = 0.5 − j0.5.", "A T network: a 1 H inductor and a 1 F capacitor in the arms and 1 Ω in the middle. g21 = V2/V1 with I2 = 0: apply 1∠0° V to port 1 with port 2 open, and the voltmeter reads g21(j1) = 1/(1 + j) = 0.5 − j0.5."],
      ["والأميتر يقرأ g11 = I1/V1 = 1/(1 + j) أيضًا، كما تقول الصيغة g11 = g21 = 1/(s + 1).", "And the ammeter reads g11 = I1/V1 = 1/(1 + j) too, as the formula g11 = g21 = 1/(s + 1) says."]],
    ex: { mode: "phasor", f: fw(1), gnd: [1, 0], el: [["V", [0, 0], [1, 0], 1, "V1", { ph: 0, name: "1∠0° V, ω = 1" }], ["A", [0, 0], [0, 1], "g11", { dn: "I1 = g11" }], ["L", [0, 1], [0, 2], 1, "L", { name: "1 H" }], ["R", [0, 2], [1, 2], 1, "R", { name: "1 Ω" }], ["C", [0, 2], [0, 3], 1, "C", { name: "1 F" }], ["W", [1, 0], [1, 3]], ["VM", [0, 3], "g", "g21", { at: [0.5, 3.3], dn: "V2 = g21" }]] },
    exp: { g21: [0.5, -0.5], g11: [0.5, -0.5] } }];
})();
