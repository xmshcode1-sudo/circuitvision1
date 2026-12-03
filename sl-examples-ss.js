/* CircuitVision — the examples of the Signals and Systems lessons, built in Simulink (pure Simulink: sources, Transfer Fcn,
   Integrator, Unit Delay, Zero-Order Hold, Discrete Transfer Fcn…, a fixed-step solver, no powergui).
   SL.diag(spec) lays a model out on columns and rows: b: [[id, type, col, row, params, name]], l: ["A>B", "A:2>B:3", "A:mag>B:i2"].
   Checks: disp { label: [displayId, value, index] }, at: [[label, t, value, scopeId, port]]. */
(function () {
  "use strict";
  var root = typeof window !== "undefined" ? window : global;
  var CV = root.CV = root.CV || {}, SL = CV.sl = CV.sl || {};
  var X = SL.examples = SL.examples || {};
  SL.diag = function (o) {
    var blocks = o.b.map(function (q) {
      var d = SL.blocks[q[1]], p = q[4] || {};
      var B = { id: q[0], t: q[1], x: 0, y: 0, p: {}, r: q[6] || 0, name: q[5] };
      Object.keys(p).forEach(function (k) { B.p[k] = typeof p[k] === "number" ? String(p[k]) : p[k]; });
      var g = SL.geo(B); B.x = Math.round(40 + q[2] * 130 - g.w / 2); B.y = Math.round(40 + q[3] * 80 - g.h / 2); return B;
    });
    var byId = {}; blocks.forEach(function (B) { byId[B.id] = B; });
    function port(ref, k) {
      var m = /^([^:]+)(?::(.+))?$/.exec(ref), B = byId[m[1]], ps = SL.geo(B).ports.filter(function (x) { return x.k === k; }), w = m[2];
      if (!w) return m[1] + ":" + ps[0].id;
      if (/^\d+$/.test(w)) return m[1] + ":" + ps[+w - 1].id;
      return m[1] + ":" + w;
    }
    var lines = (o.l || []).map(function (s) { var via = null; if (typeof s !== "string") { via = s[1]; s = s[0]; } var a = s.split(">"); var ln = { a: port(a[0].trim(), "o"), b: port(a[1].trim(), "i") }; if (via) ln.via = via; return via ? ln : [ln.a, ln.b]; });
    return { stop: String(o.stop), dt: String(o.dt), blocks: blocks, lines: lines };
  };
  var D = SL.diag, E1 = Math.exp(-1), PI = Math.PI;
  function ex(t, txt, model, chk) { var e = { t: t, txt: txt, model: model }; for (var k in chk) e[k] = chk[k]; return e; }
  function cabs(re, im) { return Math.hypot(re, im); }
  /* Sine → system → Fourier of the input and the output → |H| and ∠H (the measured frequency response at one ω) */
  function fr(sys, w, extra) {
    var f = +(w / (2 * PI)).toPrecision(10), T = 2 * PI / w;
    return D({ stop: +(12 * T).toPrecision(6), dt: +(T / 2000).toPrecision(4), b: [["Sin", "Sine", 0, 1, { A: 1, w: w }, "Sine Wave, ω = " + +w.toPrecision(4)], sys, ["Fi", "Fourier", 2, 3, { F: f, n: 1 }, "Fourier (in)"], ["Fo", "Fourier", 2.2, 1, { F: f, n: 1 }, "Fourier (out)"],
      ["Inv", "Fcn", 3.2, 3, { e: "1/u" }, "1/|Vin|"], ["Pr", "Product", 3.7, 0.8], ["Ph", "Sum", 3.7, 2, { s: "|+-" }], ["Dg", "Display", 4.8, 0.8, {}, "|H|"], ["Dp", "Display", 4.8, 2, {}, "angle of H (deg)"], ["Sc", "Scope", 2.2, -0.2, { n: 2 }]],
      l: ["Sin>H", "Sin>Fi", "H>Fo", "Fo:mag>Pr:1", "Fi:mag>Inv", "Inv>Pr:2", "Pr>Dg", "Fo:phase>Ph:1", "Fi:phase>Ph:2", "Ph>Dp", "Sin>Sc:1", "H>Sc:2"].concat(extra || []) });
  }
  function frC(num, den, w) { function ev(p) { var re = 0, im = 0; p.forEach(function (a) { var r2 = re * 0 - im * w, i2 = re * w + im * 0; re = r2 + a; im = i2; }); return [re, im]; } var n = ev(num), d = ev(den), dd = d[0] * d[0] + d[1] * d[1]; return [(n[0] * d[0] + n[1] * d[1]) / dd, (n[1] * d[0] - n[0] * d[1]) / dd]; }
  function frChk(num, den, w) { var h = frC(num, den, w); return { "|H|": ["Dg", cabs(h[0], h[1])], "∠H (deg)": ["Dp", Math.atan2(h[1], h[0]) * 180 / PI] }; }
  var STEP = function (t0) { return ["St", "Step", 0, 1, { time: t0 || 0, a: 0, b: 1 }, "Step"]; };
  var IMP = ["Im", "RSS", 0, 1, { v: "[1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0]", Ts: 1 }, "δ[n]"];

  /* ======================= chapter 1: signals and systems ======================= */
  X["ss-ch1-1"] = [ex(["أخذ العيّنات بـ Zero-Order Hold: x[n] = x(n Ts)", "Sampling with a Zero-Order Hold: x[n] = x(n Ts)"],
    [["الإشارة المستمرة x(t) = sin(πt/2) تمر في Zero-Order Hold بزمن عيّنة Ts = 0.5 s: كل 0.5 s يأخذ عيّنة ويثبّتها. العيّنة x[2] هي قيمة الإشارة عند t = 2Ts = 1 s.", "The continuous signal x(t) = sin(πt/2) goes through a Zero-Order Hold with Ts = 0.5 s: every 0.5 s it takes a sample and holds it. Sample x[2] is the signal at t = 2Ts = 1 s."]],
    D({ stop: 4, dt: 0.001, b: [["Sin", "Sine", 0, 1, { A: 1, w: PI / 2 }, "x(t) = sin(πt/2)"], ["Z", "ZOH", 1.3, 1.6, { Ts: 0.5 }, "Zero-Order Hold, Ts = 0.5"], ["Mx", "Mux", 2.5, 1], ["Sc", "Scope", 3.2, 1]], l: ["Sin>Mx:1", "Sin>Z", "Z>Mx:2", "Mx>Sc"] }),
    { scope: "Sc", labels: [["x(t)", "x[n] held"]], at: [["x[1] = x(0.5)", 0.7, Math.sin(PI / 4), "Sc", 0, 1], ["x[2] = x(1)", 1.2, 1, "Sc", 0, 1]] })];
  X["ss-ch1-2"] = [ex(["مجموع جيبين دوري: الدورة 0.2 s", "A sum of two sinusoids is periodic: period 0.2 s"],
    [["sin(10πt) دورتها 0.2 s وsin(20πt) دورتها 0.1 s. النسبة 2 عدد كسري، فالمجموع دوري بدورة 0.2 s: القيمة عند 0.05 s تعود نفسها عند 0.25 s و0.45 s.", "sin(10πt) has period 0.2 s and sin(20πt) 0.1 s. Their ratio 2 is rational, so the sum is periodic with period 0.2 s: the value at 0.05 s comes back at 0.25 s and 0.45 s."]],
    D({ stop: 0.6, dt: 1e-4, b: [["S1", "Sine", 0, 0.5, { w: 10 * PI }, "sin(10πt)"], ["S2", "Sine", 0, 1.7, { w: 20 * PI }, "sin(20πt)"], ["Ad", "Sum", 1.3, 1.1, { s: "|++" }], ["Sc", "Scope", 2.3, 1.1]], l: ["S1>Ad:1", "S2>Ad:2", "Ad>Sc"] }),
    { scope: "Sc", labels: [["x(t)"]], at: [["x(0.05)", 0.05, 1, "Sc", 0], ["x(0.25)", 0.25, 1, "Sc", 0], ["x(0.45)", 0.45, 1, "Sc", 0]] })];
  X["ss-ch1-3"] = [ex(["طاقة A e^(−at) u(t) بالتكامل", "The energy of A e^(−at) u(t) by integration"],
    [["Clock ثم Fcn تعطي x(t) = 2e^(−t)، وProduct يربّعها، وIntegrator يجمع ∫x² dt. القانون E = A²/(2a) = 4/2 = 2 J، وبعد 10 s يقرأ Display القيمة نفسها.", "A Clock and an Fcn give x(t) = 2e^(−t), a Product squares it, and an Integrator adds up ∫x² dt. The formula is E = A²/(2a) = 4/2 = 2 J, and after 10 s the Display reads the same."]],
    D({ stop: 10, dt: 1e-3, b: [["Ck", "Clock", 0, 1], ["F", "Fcn", 1, 1, { e: "2*exp(-u)" }, "x(t)"], ["Sq", "Product", 2, 1, {}, "x²"], ["In", "Integrator", 2.9, 1, {}, "∫x² dt"], ["De", "Display", 3.9, 1, {}, "E"]], l: ["Ck>F", "F>Sq:1", "F>Sq:2", "Sq>In", "In>De"] }),
    { disp: { "E": ["De", 2] } })];
  X["ss-ch1-4"] = [ex(["الجزء الزوجي والفردي", "The even and the odd part"],
    [["x(t) = cos t + sin t. Fcn ثانية تحسب x(−t) بتعويض −u، ثم xe = ½[x(t) + x(−t)] = cos t وxo = ½[x(t) − x(−t)] = sin t. عند t = 1: xe = 0.540 وxo = 0.841.", "x(t) = cos t + sin t. A second Fcn computes x(−t) by putting −u in, then xe = ½[x(t) + x(−t)] = cos t and xo = ½[x(t) − x(−t)] = sin t. At t = 1: xe = 0.540 and xo = 0.841."]],
    D({ stop: 6, dt: 1e-3, b: [["Ck", "Clock", 0, 1], ["Fx", "Fcn", 1.1, 0.4, { e: "cos(u)+sin(u)" }, "x(t)"], ["Fm", "Fcn", 1.1, 1.6, { e: "cos(-u)+sin(-u)" }, "x(−t)"], ["Se", "Sum", 2.2, 0.4, { s: "|++" }], ["So", "Sum", 2.2, 1.6, { s: "|+-" }], ["Ge", "Gain", 3, 0.4, { K: 0.5 }], ["Go", "Gain", 3, 1.6, { K: 0.5 }], ["Sc", "Scope", 4, 1, { n: 2 }]],
      l: ["Ck>Fx", "Ck>Fm", "Fx>Se:1", "Fm>Se:2", "Fx>So:1", "Fm>So:2", "Se>Ge", "So>Go", "Ge>Sc:1", "Go>Sc:2"] }),
    { scope: "Sc", labels: [["xe(t)"], ["xo(t)"]], at: [["xe(1)", 1, Math.cos(1), "Sc", 0], ["xo(1)", 1, Math.sin(1), "Sc", 1]] })];
  X["ss-ch1-5"] = [ex(["y(t) = x(−3t − 4)", "y(t) = x(−3t − 4)"],
    [["x(t) = 1 على (−1, 0) و1 − 0.5t على (0, 2). المحاكاة تبدأ من 0، فنعرض الزمن t = s − 3 (Clock ناقص 3) لنرى المجال السالب. Fcn الثانية تعوّض −3t − 4: عند t = −1.5 يكون −3t − 4 = 0.5 وy = x(0.5) = 0.75.", "x(t) = 1 on (−1, 0) and 1 − 0.5t on (0, 2). The simulation starts at 0, so we show t = s − 3 (the Clock minus 3) to reach negative times. The second Fcn substitutes −3t − 4: at t = −1.5, −3t − 4 = 0.5 and y = x(0.5) = 0.75."]],
    D({ stop: 4, dt: 1e-3, b: [["Ck", "Clock", 0, 1], ["C3", "Constant", 0, 2, { V: -3 }], ["T", "Sum", 1, 1.3, { s: "|++" }, "t = s − 3"], ["Fy", "Fcn", 2.3, 1.3, { e: "((-3*u-4)>=-1)*((-3*u-4)<0)+((-3*u-4)>=0)*((-3*u-4)<2)*(1-0.5*(-3*u-4))" }, "y = x(−3t − 4)"], ["Sc", "Scope", 3.6, 1.3]],
      l: ["Ck>T:1", "C3>T:2", "T>Fy", "Fy>Sc"] }),
    { scope: "Sc", labels: [["y (against s = t + 3)"]], at: [["y(t = −1.5)", 1.5, 0.75, "Sc", 0], ["y(t = −1.2)", 1.8, 1, "Sc", 0]] })];
  X["ss-ch1-6"] = [ex(["e^(j5t): الجزء الحقيقي cos 5t والتخيلي sin 5t", "e^(j5t): real part cos 5t, imaginary part sin 5t"],
    [["بصيغة أويلر e^(j5t) = cos 5t + j sin 5t. Sine Wave بطور π/2 يعطي cos 5t، وآخر بطور 0 يعطي sin 5t. الدورة T0 = 2π/5 = 1.257 s: عندها يعود cos إلى 1.", "By Euler's formula e^(j5t) = cos 5t + j sin 5t. A Sine Wave with phase π/2 gives cos 5t and one with phase 0 gives sin 5t. The period is T0 = 2π/5 = 1.257 s: there cos is back to 1."]],
    D({ stop: 3, dt: 1e-3, b: [["Re", "Sine", 0, 0.5, { w: 5, ph: PI / 2 }, "Re = cos 5t"], ["Im", "Sine", 0, 1.7, { w: 5 }, "Im = sin 5t"], ["Mx", "Mux", 1.3, 1.1], ["Sc", "Scope", 2, 1.1]], l: ["Re>Mx:1", "Im>Mx:2", "Mx>Sc"] }),
    { scope: "Sc", labels: [["cos 5t", "sin 5t"]], at: [["cos 5t at T0", 2 * PI / 5, 1, "Sc", 0, 0], ["sin 5t at T0/4", PI / 10, 1, "Sc", 0, 1]] })];
  X["ss-ch1-7"] = [ex(["u[n] − u[n − 4]: أربع عيّنات قيمتها 1", "u[n] − u[n − 4]: four samples equal to 1"],
    [["Step عند 0 ناقص Step عند 4 بعد Zero-Order Hold (Ts = 1) يعطي u[n] − u[n − 4] = δ[n] + δ[n−1] + δ[n−2] + δ[n−3]. مُراكِم (Discrete Transfer Fcn بمقام 1 − z⁻¹) يجمعها فيعطي 4.", "A Step at 0 minus a Step at 4, through a Zero-Order Hold (Ts = 1), gives u[n] − u[n − 4] = δ[n] + δ[n−1] + δ[n−2] + δ[n−3]. An accumulator (Discrete Transfer Fcn with denominator 1 − z⁻¹) adds them up to 4."]],
    D({ stop: 10, dt: 0.01, b: [["S0", "Step", 0, 0.5, { time: 0, a: 0, b: 1 }, "u[n]"], ["S4", "Step", 0, 1.7, { time: 4, a: 0, b: 1 }, "u[n − 4]"], ["Df", "Sum", 1.1, 1.1, { s: "|+-" }], ["Z", "ZOH", 2, 1.1, { Ts: 1 }], ["Ac", "DTF", 3.2, 1.1, { num: "[1 0]", den: "[1 -1]", Ts: 1 }, "accumulator"], ["Dc", "Display", 4.5, 1.1, {}, "Σ"], ["Sc", "Scope", 3.2, 0]],
      l: ["S0>Df:1", "S4>Df:2", "Df>Z", "Z>Ac", "Ac>Dc", "Z>Sc"] }),
    { scope: "Sc", labels: [["u[n] − u[n−4]"]], disp: { "Σ x[n]": ["Dc", 4] }, at: [["x[3]", 3.5, 1, "Sc", 0], ["x[4]", 4.5, 0, "Sc", 0]] })];
  X["ss-ch1-8"] = [ex(["ذاكرة وسببية: y[n] = x[n − 1] مقابل y[n] = 2x[n]", "Memory and causality: y[n] = x[n − 1] versus y[n] = 2x[n]"],
    [["الدخل نبضة عند n = 2. Unit Delay (1/z) يعطيها عند n = 3: له ذاكرة وهو سببي. Gain = 2 يردّ في نفس اللحظة n = 2: بلا ذاكرة.", "The input is a pulse at n = 2. The Unit Delay (1/z) gives it out at n = 3: it has memory and is causal. The Gain of 2 answers at the same instant n = 2: memoryless."]],
    D({ stop: 6, dt: 0.01, b: [["X", "RSS", 0, 1, { v: "[0 0 1 0 0 0 0 0]", Ts: 1 }, "x[n] = δ[n − 2]"], ["U", "UnitDelay", 1.3, 0.4, { Ts: 1 }], ["G", "Gain", 1.3, 1.6, { K: 2 }], ["Sc", "Scope", 2.6, 1, { n: 2 }]], l: ["X>U", "X>G", "U>Sc:1", "G>Sc:2"] }),
    { scope: "Sc", labels: [["x[n − 1]"], ["2x[n]"]], at: [["delay at n = 2", 2.5, 0, "Sc", 0], ["delay at n = 3", 3.5, 1, "Sc", 0], ["gain at n = 2", 2.5, 2, "Sc", 1]] })];
  X["ss-ch1-9"] = [ex(["y = 2x + 3 ليس خطيًا", "y = 2x + 3 is not linear"],
    [["نختبر الجمع: x1 = 1 وx2 = 2. النظام على المجموع T{x1 + x2} = 2·3 + 3 = 9، لكن T{x1} + T{x2} = 5 + 7 = 12. لا يتساويان، فالنظام غير خطي (الثابت 3 هو السبب).", "We test additivity with x1 = 1 and x2 = 2. The system on the sum gives T{x1 + x2} = 2·3 + 3 = 9, but T{x1} + T{x2} = 5 + 7 = 12. They differ, so the system is not linear (the constant 3 is why)."]],
    D({ stop: 1, dt: 0.01, b: [["X1", "Constant", 0, 0.4, { V: 1 }, "x1"], ["X2", "Constant", 0, 1.8, { V: 2 }, "x2"], ["Ad", "Sum", 1, 1.1, { s: "|++" }], ["Ts", "Fcn", 2, 1.1, { e: "2*u+3" }, "T{x1 + x2}"], ["T1", "Fcn", 1.6, 0, { e: "2*u+3" }, "T{x1}"], ["T2", "Fcn", 1.6, 2.4, { e: "2*u+3" }, "T{x2}"], ["Ad2", "Sum", 2.7, 1.9, { s: "|++" }], ["D1", "Display", 3.3, 1.1, {}, "T{x1 + x2}"], ["D2", "Display", 3.9, 1.9, {}, "T{x1} + T{x2}"]],
      l: ["X1>Ad:1", "X2>Ad:2", "Ad>Ts", "Ts>D1", "X1>T1", "X2>T2", "T1>Ad2:1", "T2>Ad2:2", "Ad2>D2"] }),
    { disp: { "T{x1 + x2}": ["D1", 9], "T{x1} + T{x2}": ["D2", 12] } })];

  /* ======================= chapter 2: LTI systems ======================= */
  X["ss-ch2-1"] = [ex(["الالتفاف: x = [0.5 2] مع h = [1 1 1]", "Convolution: x = [0.5 2] with h = [1 1 1]"],
    [["النظام h[n] = 1 عند n = 0, 1, 2 هو H(z) = 1 + z⁻¹ + z⁻² (البسط [1 1 1] والمقام [1 0 0]). الدخل من Repeating Sequence Stair، والخرج هو الالتفاف y = [0.5 2.5 2.5 2].", "The system h[n] = 1 at n = 0, 1, 2 is H(z) = 1 + z⁻¹ + z⁻² (numerator [1 1 1], denominator [1 0 0]). The input comes from a Repeating Sequence Stair, and the output is the convolution y = [0.5 2.5 2.5 2]."]],
    D({ stop: 8, dt: 0.01, b: [["X", "RSS", 0, 1, { v: "[0.5 2 0 0 0 0 0 0 0 0 0 0]", Ts: 1 }, "x[n]"], ["H", "DTF", 1.4, 1, { num: "[1 1 1]", den: "[1 0 0]", Ts: 1 }, "h = [1 1 1]"], ["Sc", "Scope", 2.7, 1, { n: 2 }]], l: ["X>H", "X>Sc:1", "H>Sc:2"] }),
    { scope: "Sc", labels: [["x[n]"], ["y[n] = x * h"]], at: [["y[0]", 0.5, 0.5, "Sc", 1], ["y[1]", 1.5, 2.5, "Sc", 1], ["y[2]", 2.5, 2.5, "Sc", 1], ["y[3]", 3.5, 2, "Sc", 1]] })];
  X["ss-ch2-2"] = [ex(["مثال 1: x = [1 2 1 2] مع h = [1 1]", "Example 1: x = [1 2 1 2] with h = [1 1]"],
    [["H(z) = 1 + z⁻¹. الناتج بطول 4 + 2 − 1 = 5: y = [1 3 3 3 2]. كل عيّنة خرج = الحالية + السابقة، وهذا هو «اعكس وأزِح واضرب واجمع».", "H(z) = 1 + z⁻¹. The output has length 4 + 2 − 1 = 5: y = [1 3 3 3 2]. Each output sample is the current one plus the previous one: that is flip, shift, multiply and add."]],
    D({ stop: 8, dt: 0.01, b: [["X", "RSS", 0, 1, { v: "[1 2 1 2 0 0 0 0 0 0]", Ts: 1 }, "x[n]"], ["H", "DTF", 1.4, 1, { num: "[1 1]", den: "[1 0]", Ts: 1 }, "h = [1 1]"], ["Sc", "Scope", 2.7, 1, { n: 2 }]], l: ["X>H", "X>Sc:1", "H>Sc:2"] }),
    { scope: "Sc", labels: [["x[n]"], ["y[n]"]], at: [["y[1]", 1.5, 3, "Sc", 1], ["y[3]", 3.5, 3, "Sc", 1], ["y[4]", 4.5, 2, "Sc", 1]] })];
  X["ss-ch2-3"] = [ex(["تكامل الالتفاف: نبضة في h(t) = e^(−2t)", "The convolution integral: a pulse into h(t) = e^(−2t)"],
    [["Transfer Fcn بـ 1/(s + 2) استجابته النبضية e^(−2t)u(t). الدخل نبضة من 0 إلى 1 (Step ناقص Step متأخر). الالتفاف: (1 − e^(−2t))/2 حتى t = 1، ثم يتلاشى: y(0.5) = 0.316 وy(1.5) = 0.159.", "A Transfer Fcn 1/(s + 2) has impulse response e^(−2t)u(t). The input is a pulse from 0 to 1 (a Step minus a delayed Step). The convolution is (1 − e^(−2t))/2 up to t = 1, then it dies away: y(0.5) = 0.316 and y(1.5) = 0.159."]],
    D({ stop: 4, dt: 1e-3, b: [["S0", "Step", 0, 0.5, { time: 0, a: 0, b: 1 }], ["S1", "Step", 0, 1.7, { time: 1, a: 0, b: 1 }], ["P", "Sum", 1, 1.1, { s: "|+-" }, "x(t): pulse"], ["H", "TF", 2.1, 1.1, { num: "[1]", den: "[1 2]" }, "h(t) = e^(−2t)"], ["Sc", "Scope", 3.4, 1.1, { n: 2 }]], l: ["S0>P:1", "S1>P:2", "P>H", "P>Sc:1", "H>Sc:2"] }),
    { scope: "Sc", labels: [["x(t)"], ["y = x * h"]], at: [["y(0.5)", 0.5, (1 - E1) / 2, "Sc", 1], ["y(1.5)", 1.5, (1 - Math.exp(-2)) / 2 * E1, "Sc", 1]] })];
  X["ss-ch2-4"] = [ex(["النظام العكسي: مُراكِم ثم فرق أول = δ", "The inverse system: an accumulator then a first difference = δ"],
    [["المُراكِم h1[n] = u[n] هو 1/(1 − z⁻¹)، والفرق الأول h2 = δ[n] − δ[n−1] هو 1 − z⁻¹. على التتالي يلغي أحدهما الآخر: الدخل δ يخرج δ كما هو.", "The accumulator h1[n] = u[n] is 1/(1 − z⁻¹) and the first difference h2 = δ[n] − δ[n−1] is 1 − z⁻¹. In cascade they cancel: the input δ comes out as δ."]],
    D({ stop: 6, dt: 0.01, b: [IMP, ["A", "DTF", 1.4, 1, { num: "[1 0]", den: "[1 -1]", Ts: 1 }, "u[n] (accumulator)"], ["F", "DTF", 2.9, 1, { num: "[1 -1]", den: "[1 0]", Ts: 1 }, "δ[n] − δ[n−1]"], ["Sc", "Scope", 4.2, 1, { n: 2 }]], l: ["Im>A", "A>F", "A>Sc:1", "F>Sc:2"] }),
    { scope: "Sc", labels: [["after the accumulator: u[n]"], ["after the inverse: δ[n]"]], at: [["u[3]", 3.5, 1, "Sc", 0], ["output at n = 0", 0.5, 1, "Sc", 1], ["output at n = 2", 2.5, 0, "Sc", 1]] })];
  X["ss-ch2-5"] = [ex(["الاستجابة الدرجية = تكامل h", "The step response = the running integral of h"],
    [["h(t) = e^(−2t)u(t) أي 1/(s + 2). نغذيه بـ Step فنحصل على s(t) = ∫h = (1 − e^(−2t))/2: عند 0.5 s تساوي 0.316 وتستقر عند 0.5.", "h(t) = e^(−2t)u(t), that is 1/(s + 2). Feeding it a Step gives s(t) = ∫h = (1 − e^(−2t))/2: 0.316 at 0.5 s, settling at 0.5."]],
    D({ stop: 4, dt: 1e-3, b: [STEP(0), ["H", "TF", 1.3, 1, { num: "[1]", den: "[1 2]" }, "h(t) = e^(−2t)"], ["Sc", "Scope", 2.6, 1]], l: ["St>H", "H>Sc"] }),
    { scope: "Sc", labels: [["s(t)"]], at: [["s(0.5)", 0.5, (1 - E1) / 2, "Sc", 0], ["s(3)", 3, (1 - Math.exp(-6)) / 2, "Sc", 0]] })];
  X["ss-ch2-6"] = [ex(["المعادلة التفاضلية dy/dt + 2y = 5e^(3t) بـ Integrator", "The differential equation dy/dt + 2y = 5e^(3t) with an Integrator"],
    [["نكتب dy/dt = 5e^(3t) − 2y: Sum يحسب الطرف الأيمن، وIntegrator يعطي y، وGain = 2 يرجعه. بسكون ابتدائي الحل y = e^(3t) − e^(−2t): عند t = 1 يساوي 19.95.", "We write dy/dt = 5e^(3t) − 2y: a Sum forms the right-hand side, the Integrator gives y, and a Gain of 2 feeds it back. From rest the solution is y = e^(3t) − e^(−2t): 19.95 at t = 1."]],
    D({ stop: 1, dt: 1e-4, b: [["Ck", "Clock", 0, 1], ["F", "Fcn", 1, 1, { e: "5*exp(3*u)" }, "x(t)"], ["Ad", "Sum", 2, 1, { s: "|+-" }], ["In", "Integrator", 2.9, 1, {}, "y"], ["G", "Gain", 2.5, 2.1, { K: 2 }, "2y", 180], ["Sc", "Scope", 4, 1], ["De", "Display", 4, 0.1, {}, "y(1)"]],
      l: ["Ck>F", "F>Ad:1", "Ad>In", "In>Sc", "In>De", ["In>G", [[3.5 * 130 + 40 - 20, 120], [3.5 * 130 + 40 - 20, 208]]], ["G>Ad:2", [[230, 208]]]] }),
    { disp: { "y(1)": ["De", Math.exp(3) - Math.exp(-2)] } }),
    ex(["معادلة الفروق y[n] − ½y[n − 1] = x[n]", "The difference equation y[n] − ½y[n − 1] = x[n]"],
      [["H(z) = 1/(1 − ½z⁻¹): البسط [1 0] والمقام [1 −0.5]. الدخل δ فالخرج h[n] = (½)ⁿ: 1، 0.5، 0.25، 0.125…", "H(z) = 1/(1 − ½z⁻¹): numerator [1 0], denominator [1 −0.5]. The input is δ, so the output is h[n] = (½)ⁿ: 1, 0.5, 0.25, 0.125…"]],
      D({ stop: 8, dt: 0.01, b: [IMP, ["H", "DTF", 1.4, 1, { num: "[1 0]", den: "[1 -0.5]", Ts: 1 }], ["Sc", "Scope", 2.7, 1]], l: ["Im>H", "H>Sc"] }),
      { scope: "Sc", labels: [["h[n]"]], at: [["h[1]", 1.5, 0.5, "Sc", 0], ["h[3]", 3.5, 0.125, "Sc", 0]] })];

  /* ======================= chapter 3: Fourier series ======================= */
  X["ss-ch3-1"] = [ex(["معاملات متسلسلة فورييه لقطار نبضات", "The Fourier-series coefficients of a pulse train"],
    [["Pulse Generator بدورة T0 = 4 وعرض 50% ومتأخر 3 s يعطي نبضة من −1 إلى 1 في كل دورة. بلوك Fourier بتردد 1/4 Hz يقيس c0 = T/T0·2… = 0.5 (التوافقية 0)، ومقدار التوافقية الأولى 2|c1| = 2/π = 0.637.", "A Pulse Generator with period T0 = 4, 50% width and a 3 s delay gives a pulse from −1 to 1 in every period. A Fourier block at 1/4 Hz measures c0 = 0.5 (harmonic 0) and the first harmonic's magnitude 2|c1| = 2/π = 0.637."]],
    D({ stop: 16, dt: 1e-3, b: [["P", "Pulse", 0, 1, { A: 1, per: 4, W: 50, D: 3 }, "pulse train, T0 = 4"], ["F0", "Fourier", 1.5, 0.3, { F: 0.25, n: 0 }, "Fourier, n = 0"], ["F1", "Fourier", 1.5, 1.7, { F: 0.25, n: 1 }, "Fourier, n = 1"], ["D0", "Display", 2.8, 0.2, {}, "c0"], ["D1", "Display", 2.8, 1.6, {}, "2|c1|"], ["Sc", "Scope", 1.5, -0.7]],
      l: ["P>F0", "P>F1", "F0:mag>D0", "F1:mag>D1", "P>Sc"] }),
    { disp: { "c0": ["D0", 0.5], "2|c1|": ["D1", 2 / PI] } })];
  X["ss-ch3-2"] = [ex(["مثال 1: |cos t|", "Example 1: |cos t|"],
    [["Sine Wave ثم Fcn = abs(u). الدورة صارت π فـ ω0 = 2. القانون ck = 2(−1)^k/(π(1 − 4k²)): c0 = 2/π = 0.637، ومقدار التوافقية الأولى 2|c1| = 4/(3π) = 0.424.", "A Sine Wave, then an Fcn abs(u). The period is now π, so ω0 = 2. The formula ck = 2(−1)^k/(π(1 − 4k²)) gives c0 = 2/π = 0.637 and the first harmonic's magnitude 2|c1| = 4/(3π) = 0.424."]],
    D({ stop: 4 * PI, dt: 1e-3, b: [["S", "Sine", 0, 1, { w: 1, ph: PI / 2 }, "cos t"], ["A", "Fcn", 1, 1, { e: "abs(u)" }, "|cos t|"], ["F0", "Fourier", 2.3, 0.3, { F: 1 / PI, n: 0 }, "Fourier, n = 0"], ["F1", "Fourier", 2.3, 1.7, { F: 1 / PI, n: 1 }, "Fourier, n = 1"], ["D0", "Display", 3.6, 0.2, {}, "c0"], ["D1", "Display", 3.6, 1.6, {}, "2|c1|"]],
      l: ["S>A", "A>F0", "A>F1", "F0:mag>D0", "F1:mag>D1"] }),
    { disp: { "c0": ["D0", 2 / PI], "2|c1|": ["D1", 4 / (3 * PI)] } })];
  X["ss-ch3-3"] = [ex(["DTFS: المعامل a0 هو متوسط الدورة", "DTFS: the coefficient a0 is the average over a period"],
    [["المتسلسلة الدورية N = 6: x[0] = 1 وx[1] = 2 وx[5] = x[−1] = 2 والباقي صفر. Repeating Sequence Stair يكررها، وبلوك Mean على دورة كاملة (6 s) يعطي a0 = (1 + 2 + 2)/6 = 0.833.", "The periodic sequence with N = 6: x[0] = 1, x[1] = 2, x[5] = x[−1] = 2 and the rest zero. A Repeating Sequence Stair repeats it, and a Mean block over one full period (6 s) gives a0 = (1 + 2 + 2)/6 = 0.833."]],
    D({ stop: 18, dt: 0.01, b: [["X", "RSS", 0, 1, { v: "[1 2 0 0 0 2]", Ts: 1 }, "x[n], N = 6"], ["M", "Mean", 1.4, 1, { F: 1 / 6 }, "Mean over N"], ["Da", "Display", 2.6, 1, {}, "a0"], ["Sc", "Scope", 1.4, 0]], l: ["X>M", "M>Da", "X>Sc"] }),
    { disp: { "a0": ["Da", 5 / 6] } })];

  /* ======================= chapter 4: Fourier transform ======================= */
  X["ss-ch4-1"] = [ex(["X(jω) = 1/(a + jω) عند ω = a", "X(jω) = 1/(a + jω) at ω = a"],
    [["تحويل e^(−at)u(t) هو 1/(a + jω)، وهو نفسه H(jω) لنظام 1/(s + a). مع a = 2 نقيس عند ω = 2: المقدار 1/(2√2) = 0.354 والزاوية −45°.", "The transform of e^(−at)u(t) is 1/(a + jω), the same as H(jω) of the system 1/(s + a). With a = 2 we measure at ω = 2: magnitude 1/(2√2) = 0.354 and angle −45°."]],
    fr(["H", "TF", 1, 2, { num: "[1]", den: "[1 2]" }, "1/(s + 2)"], 2), { disp: frChk([1], [1, 2], 2), scope: "Sc", labels: [["input", "output"]] })];
  X["ss-ch4-2"] = [ex(["الجيب له خطان فقط في الطيف", "A cosine has only two spectral lines"],
    [["cos(2πt) يدخل بلوك Fourier بتردد 1 Hz: التوافقية الأولى مقدارها 1، والثانية والثالثة صفر. طيفه خطان عند ±ω0 فقط.", "cos(2πt) goes into Fourier blocks at 1 Hz: the first harmonic has magnitude 1, the second and third are zero. Its spectrum is just two lines at ±ω0."]],
    D({ stop: 4, dt: 1e-3, b: [["S", "Sine", 0, 1, { w: 2 * PI, ph: PI / 2 }, "cos 2πt"], ["F1", "Fourier", 1.4, 0.2, { F: 1, n: 1 }, "n = 1"], ["F2", "Fourier", 1.4, 1.2, { F: 1, n: 2 }, "n = 2"], ["F3", "Fourier", 1.4, 2.2, { F: 1, n: 3 }, "n = 3"], ["D1", "Display", 2.7, 0.1, {}, "|X1|"], ["D2", "Display", 2.7, 1.1, {}, "|X2|"], ["D3", "Display", 2.7, 2.1, {}, "|X3|"]],
      l: ["S>F1", "S>F2", "S>F3", "F1:mag>D1", "F2:mag>D2", "F3:mag>D3"] }),
    { disp: { "|X1|": ["D1", 1], "|X2|": ["D2", 0], "|X3|": ["D3", 0] } })];
  X["ss-ch4-3"] = [ex(["DTFT لـ aⁿu[n] عند ω = 0 وω = π", "The DTFT of aⁿu[n] at ω = 0 and ω = π"],
    [["H(e^{jω}) = 1/(1 − a e^{−jω}) مع a = 0.5. الدخل الثابت (ω = 0) يخرج مضروبًا في 1/(1 − a) = 2، والدخل المتناوب (−1)ⁿ (ω = π) مضروبًا في 1/(1 + a) = 0.667.", "H(e^{jω}) = 1/(1 − a e^{−jω}) with a = 0.5. A constant input (ω = 0) comes out multiplied by 1/(1 − a) = 2, and the alternating input (−1)ⁿ (ω = π) by 1/(1 + a) = 0.667."]],
    D({ stop: 40, dt: 0.01, b: [["X0", "RSS", 0, 0.4, { v: "[1]", Ts: 1 }, "1 (ω = 0)"], ["Xp", "RSS", 0, 1.8, { v: "[1 -1]", Ts: 1 }, "(−1)ⁿ (ω = π)"], ["H0", "DTF", 1.4, 0.4, { num: "[1 0]", den: "[1 -0.5]", Ts: 1 }], ["Hp", "DTF", 1.4, 1.8, { num: "[1 0]", den: "[1 -0.5]", Ts: 1 }], ["D0", "Display", 2.7, 0.4, {}, "y (ω = 0)"], ["Sc", "Scope", 2.7, 1.8]],
      l: ["X0>H0", "Xp>Hp", "H0>D0", "Hp>Sc"] }),
    { scope: "Sc", labels: [["y[n] for (−1)ⁿ"]], disp: { "gain at ω = 0": ["D0", 2] }, at: [["|y| at ω = π (n = 30)", 30.5, 2 / 3, "Sc", 0]] })];
  X["ss-ch4-4"] = [ex(["الخطية: 4(−½)ⁿu[n] + (⅓)ⁿu[n]", "Linearity: 4(−½)ⁿu[n] + (⅓)ⁿu[n]"],
    [["كل حد نظام متقطع بقطب واحد: 4/(1 + ½z⁻¹) و1/(1 − ⅓z⁻¹)، على التوازي ويجمعهما Sum. الدخل δ فالخرج هو الإشارة نفسها: عند n = 2 يساوي 4·¼ + 1/9 = 1.111.", "Each term is a one-pole discrete system: 4/(1 + ½z⁻¹) and 1/(1 − ⅓z⁻¹), in parallel and added by a Sum. The input is δ, so the output is the signal itself: at n = 2, 4·¼ + 1/9 = 1.111."]],
    D({ stop: 8, dt: 0.01, b: [IMP, ["H1", "DTF", 1.4, 0.4, { num: "[4 0]", den: "[1 0.5]", Ts: 1 }], ["H2", "DTF", 1.4, 1.8, { num: "[1 0]", den: "[1 -1/3]", Ts: 1 }], ["Ad", "Sum", 2.6, 1.1, { s: "|++" }], ["Sc", "Scope", 3.5, 1.1]], l: ["Im>H1", "Im>H2", "H1>Ad:1", "H2>Ad:2", "Ad>Sc"] }),
    { scope: "Sc", labels: [["x[n]"]], at: [["x[0]", 0.5, 5, "Sc", 0], ["x[1]", 1.5, -2 + 1 / 3, "Sc", 0], ["x[2]", 2.5, 1 + 1 / 9, "Sc", 0]] })];
  X["ss-ch4-5"] = [ex(["بارسيفال: الطاقة في الزمن", "Parseval: the energy in time"],
    [["لـ e^(−at)u(t) مع a = 2: ∫|x|² dt = 1/(2a) = 0.25، وهي نفسها (1/2π)∫|X(jω)|² dω. Product يربّع وIntegrator يجمع.", "For e^(−at)u(t) with a = 2: ∫|x|² dt = 1/(2a) = 0.25, the same as (1/2π)∫|X(jω)|² dω. A Product squares and an Integrator adds up."]],
    D({ stop: 8, dt: 1e-3, b: [["Ck", "Clock", 0, 1], ["F", "Fcn", 1, 1, { e: "exp(-2*u)" }, "x(t)"], ["Sq", "Product", 2, 1, {}, "|x|²"], ["In", "Integrator", 2.9, 1], ["De", "Display", 3.9, 1, {}, "energy"]], l: ["Ck>F", "F>Sq:1", "F>Sq:2", "Sq>In", "In>De"] }),
    { disp: { "energy": ["De", 0.25] } })];
  X["ss-ch4-6"] = [ex(["H(jω) من المعادلة y'' + 4y' + 3y = x' + 2x", "H(jω) from y'' + 4y' + 3y = x' + 2x"],
    [["نستبدل d/dt بـ s: H(s) = (s + 2)/(s² + 4s + 3) في Transfer Fcn. عند ω = 1: H(j1) = (2 + j)/(2 + 4j) = 0.4 − j0.3، أي |H| = 0.5 والزاوية −36.87°.", "Replace d/dt with s: H(s) = (s + 2)/(s² + 4s + 3) in a Transfer Fcn. At ω = 1: H(j1) = (2 + j)/(2 + 4j) = 0.4 − j0.3, so |H| = 0.5 and the angle is −36.87°."]],
    fr(["H", "TF", 1, 2, { num: "[1 2]", den: "[1 4 3]" }, "H(s)"], 1), { disp: frChk([1, 2], [1, 4, 3], 1), scope: "Sc", labels: [["input", "output"]] })];

  /* ======================= chapter 5: Laplace ======================= */
  function stepTF(num, den, nm, stop, dt) { return D({ stop: stop, dt: dt || 1e-3, b: [STEP(0), ["H", "TF", 1.3, 1, { num: num, den: den }, nm], ["Sc", "Scope", 2.7, 1], ["De", "Display", 2.7, 0, {}, "value at the end"]], l: ["St>H", "H>Sc", "H>De"] }); }
  X["ss-ch5-1"] = [ex(["X(s) = (s − 1)/(s² + 3s + 2) ونظرية القيمة النهائية", "X(s) = (s − 1)/(s² + 3s + 2) and the final value"],
    [["x(t) = 3e^(−2t) − 2e^(−t) والـ ROC يمين −1. نضع X(s) في Transfer Fcn ونغذيه بـ Step: الخرج ∫x dt، وقيمته النهائية X(0) = −1/2 (القطبان −1 و−2 داخل النصف الأيسر).", "x(t) = 3e^(−2t) − 2e^(−t) with the ROC right of −1. We put X(s) in a Transfer Fcn and feed it a Step: the output is ∫x dt, and its final value is X(0) = −1/2 (the poles −1 and −2 are in the left half)."]],
    stepTF("[1 -1]", "[1 3 2]", "X(s)", 15), { disp: { "∫x dt at the end = X(0)": ["De", -0.5] }, scope: "Sc", labels: [["∫x dt"]], at: [["∫x dt at t = 1", 1, 1.5 * (1 - Math.exp(-2)) - 2 * (1 - E1), "Sc", 0]] })];
  X["ss-ch5-2"] = [ex(["1/((s + 1)(s + 2)) بالـ ROC اليميني", "1/((s + 1)(s + 2)) with the right-sided ROC"],
    [["الكسور الجزئية 1/(s + 1) − 1/(s + 2): مع ROC يمين −1 الإشارة يمينية x = e^(−t) − e^(−2t). Transfer Fcn سببي دائمًا (ROC يميني)، والخرج للـ Step هو ∫x: عند t = 1 يساوي 0.200 ويستقر عند 0.5.", "Partial fractions 1/(s + 1) − 1/(s + 2): with the ROC right of −1 the signal is right-sided, x = e^(−t) − e^(−2t). A Transfer Fcn is always causal (right-sided ROC), and its Step output is ∫x: 0.200 at t = 1, settling at 0.5."]],
    stepTF("[1]", "[1 3 2]", "1/((s+1)(s+2))", 12), { disp: { "∫x at the end": ["De", 0.5] }, scope: "Sc", labels: [["∫x dt"]], at: [["∫x at t = 1", 1, (1 - E1) - (1 - Math.exp(-2)) / 2, "Sc", 0]] })];
  X["ss-ch5-3"] = [ex(["الإزاحة في s: e^(−2t)cos(4t)u(t)", "Shift in s: e^(−2t)cos(4t)u(t)"],
    [["(s + 2)/((s + 2)² + 16) = (s + 2)/(s² + 4s + 20): القطبان −2 ± j4، فالإشارة تتذبذب وتتلاشى. خرج الـ Step هو ∫x: عند 0.5 s يساوي 0.182 ونهايته X(0) = 0.1.", "(s + 2)/((s + 2)² + 16) = (s + 2)/(s² + 4s + 20): poles at −2 ± j4, so the signal oscillates and decays. The Step output is ∫x: 0.182 at 0.5 s, ending at X(0) = 0.1."]],
    stepTF("[1 2]", "[1 4 20]", "(s+2)/(s²+4s+20)", 6), { disp: { "X(0)": ["De", 0.1] }, scope: "Sc", labels: [["∫x dt"]], at: [["∫x at t = 0.5", 0.5, (E1 * (-2 * Math.cos(2) + 4 * Math.sin(2)) + 2) / 20, "Sc", 0]] })];
  X["ss-ch5-4"] = [ex(["مثال 1: X = (s + 2)/(s(s + 1)(s + 3))", "Example 1: X = (s + 2)/(s(s + 1)(s + 3))"],
    [["البواقي تعطي x(t) = 2/3 − ½e^(−t) − (1/6)e^(−3t). بما أن X = G(s)/s فـ x هي استجابة الـ Step لـ G = (s + 2)/(s² + 4s + 3): عند t = 1 تساوي 0.474 وتستقر عند 2/3.", "The residues give x(t) = 2/3 − ½e^(−t) − (1/6)e^(−3t). Since X = G(s)/s, x is the Step response of G = (s + 2)/(s² + 4s + 3): 0.474 at t = 1, settling at 2/3."]],
    stepTF("[1 2]", "[1 4 3]", "G(s) = (s+2)/(s²+4s+3)", 10), { disp: { "x(∞)": ["De", 2 / 3] }, scope: "Sc", labels: [["x(t)"]], at: [["x(1)", 1, 2 / 3 - 0.5 * E1 - Math.exp(-3) / 6, "Sc", 0]] })];
  X["ss-ch5-5"] = [ex(["قطب في النصف الأيمن: السببي غير مستقر", "A pole in the right half: causal means unstable"],
    [["H = (s − 1)/((s + 1)(s − 2)) = (s − 1)/(s² − s − 2). Transfer Fcn سببي، والقطب عند +2 يجعل الخرج ينمو مثل e^(2t): للـ Step y = 0.5 − (2/3)e^(−t) + (1/6)e^(2t)، وعند t = 2 تجاوز 9.5.", "H = (s − 1)/((s + 1)(s − 2)) = (s − 1)/(s² − s − 2). A Transfer Fcn is causal, and the pole at +2 makes the output grow like e^(2t): for a Step, y = 0.5 − (2/3)e^(−t) + (1/6)e^(2t), already above 9.5 at t = 2."]],
    stepTF("[1 -1]", "[1 -1 -2]", "(s−1)/((s+1)(s−2))", 2.5), { scope: "Sc", labels: [["y(t) (grows)"]], at: [["y(2)", 2, 0.5 - (2 / 3) * Math.exp(-2) + Math.exp(4) / 6, "Sc", 0]] })];
  X["ss-ch5-6"] = [ex(["y'' + 3y' + 2y = 2u(t) مع y(0) = 3 وy'(0) = −5", "y'' + 3y' + 2y = 2u(t) with y(0) = 3 and y'(0) = −5"],
    [["Integratorان متتاليان: الأول يعطي y' (شرطه الابتدائي −5) والثاني y (شرطه 3)، وy'' = 2 − 3y' − 2y. الحل الكامل y = 1 − e^(−t) + 3e^(−2t): عند t = 1 يساوي 1.038.", "Two Integrators in a row: the first gives y' (initial condition −5) and the second y (initial condition 3), with y'' = 2 − 3y' − 2y. The complete solution is y = 1 − e^(−t) + 3e^(−2t): 1.038 at t = 1."]],
    D({ stop: 6, dt: 1e-4, b: [["St", "Step", 0, 1, { time: 0, a: 0, b: 2 }, "2u(t)"], ["Ad", "Sum", 1.1, 1, { s: "|+--" }, "y''"], ["I1", "Integrator", 2, 1, { x0: -5 }, "y' (y'(0) = −5)"], ["I2", "Integrator", 3.1, 1, { x0: 3 }, "y (y(0) = 3)"], ["G3", "Gain", 2.4, 2.2, { K: 3 }, "3y'", 180], ["G2", "Gain", 2.4, 3, { K: 2 }, "2y", 180], ["Sc", "Scope", 4.2, 1]],
      l: ["St>Ad:1", "Ad>I1", "I1>I2", "I2>Sc", ["I1>G3", [[2.5 * 130 + 40 - 10, 120], [2.5 * 130 + 40 - 10, 216]]], ["G3>Ad:2", [[160, 216]]], ["I2>G2", [[3.6 * 130 + 40, 120], [3.6 * 130 + 40, 280]]], ["G2>Ad:3", [[150, 280]]]] }),
    { scope: "Sc", labels: [["y(t)"]], at: [["y(1)", 1, 1 - E1 + 3 * Math.exp(-2), "Sc", 0], ["y(3)", 3, 1 - Math.exp(-3) + 3 * Math.exp(-6), "Sc", 0]] })];

  /* ======================= chapter 6: Z transform ======================= */
  X["ss-ch6-1"] = [ex(["متسلسلة منتهية: X(z) كثيرة حدود في z⁻¹", "A finite sequence: X(z) is a polynomial in z⁻¹"],
    [["x = [1 2 5 7 0 1] تحويلها X(z) = 1 + 2z⁻¹ + 5z⁻² + 7z⁻³ + z⁻⁵: نكتبها Discrete Transfer Fcn ونغذيها بـ δ فتخرج المتسلسلة نفسها. الـ ROC كل المستوى ما عدا z = 0.", "x = [1 2 5 7 0 1] transforms to X(z) = 1 + 2z⁻¹ + 5z⁻² + 7z⁻³ + z⁻⁵: we write it as a Discrete Transfer Fcn and feed it δ, and the sequence itself comes out. The ROC is the whole plane except z = 0."]],
    D({ stop: 8, dt: 0.01, b: [IMP, ["H", "DTF", 1.5, 1, { num: "[1 2 5 7 0 1]", den: "[1 0 0 0 0 0]", Ts: 1 }, "X(z)"], ["Sc", "Scope", 2.9, 1]], l: ["Im>H", "H>Sc"] }),
    { scope: "Sc", labels: [["x[n]"]], at: [["x[2]", 2.5, 5, "Sc", 0], ["x[3]", 3.5, 7, "Sc", 0], ["x[5]", 5.5, 1, "Sc", 0]] })];
  X["ss-ch6-2"] = [ex(["الالتفاف يصير ضربًا", "Convolution becomes multiplication"],
    [["نظامان متتاليان X1(z) = 1 + 2z⁻¹ + 3z⁻² وX2(z) = 1 + z⁻¹ + z⁻²: حاصل ضربهما 1 + 3z⁻¹ + 6z⁻² + 5z⁻³ + 3z⁻⁴، والاستجابة لـ δ هي هذه المعاملات = x1 * x2.", "Two systems in cascade, X1(z) = 1 + 2z⁻¹ + 3z⁻² and X2(z) = 1 + z⁻¹ + z⁻²: their product is 1 + 3z⁻¹ + 6z⁻² + 5z⁻³ + 3z⁻⁴, and the response to δ is those coefficients = x1 * x2."]],
    D({ stop: 8, dt: 0.01, b: [IMP, ["H1", "DTF", 1.4, 1, { num: "[1 2 3]", den: "[1 0 0]", Ts: 1 }, "X1(z)"], ["H2", "DTF", 2.8, 1, { num: "[1 1 1]", den: "[1 0 0]", Ts: 1 }, "X2(z)"], ["Sc", "Scope", 4.1, 1]], l: ["Im>H1", "H1>H2", "H2>Sc"] }),
    { scope: "Sc", labels: [["x1 * x2"]], at: [["n = 1", 1.5, 3, "Sc", 0], ["n = 2", 2.5, 6, "Sc", 0], ["n = 3", 3.5, 5, "Sc", 0]] })];
  X["ss-ch6-3"] = [ex(["y[n] = 0.5y[n − 1] + 2x[n]: القطب داخل دائرة الوحدة", "y[n] = 0.5y[n − 1] + 2x[n]: the pole inside the unit circle"],
    [["H(z) = 2/(1 − 0.5z⁻¹) قطبه 0.5 داخل الدائرة فهو مستقر: h[n] = 2(0.5)ⁿ تتلاشى. غيّر المقام في المعمل إلى [1 −1.5] لترى قطبًا خارج الدائرة وخرجًا ينفجر.", "H(z) = 2/(1 − 0.5z⁻¹) has its pole at 0.5, inside the circle, so it is stable: h[n] = 2(0.5)ⁿ dies away. Change the denominator to [1 −1.5] in the lab to see a pole outside the circle and an output that blows up."]],
    D({ stop: 8, dt: 0.01, b: [IMP, ["H", "DTF", 1.4, 1, { num: "[2 0]", den: "[1 -0.5]", Ts: 1 }], ["Sc", "Scope", 2.7, 1]], l: ["Im>H", "H>Sc"] }),
    { scope: "Sc", labels: [["h[n]"]], at: [["h[0]", 0.5, 2, "Sc", 0], ["h[3]", 3.5, 0.25, "Sc", 0]] })];
  X["ss-ch6-4"] = [ex(["المعكوس بالكسور الجزئية", "The inverse by partial fractions"],
    [["X(z) = 1/((1 − 0.5z⁻¹)(1 − 0.25z⁻¹)) = 2/(1 − 0.5z⁻¹) − 1/(1 − 0.25z⁻¹)، فـ x[n] = 2(0.5)ⁿ − (0.25)ⁿ. المقام المضروب [1 −0.75 0.125] في Discrete Transfer Fcn، والخرج لـ δ عند n = 2 يساوي 0.4375.", "X(z) = 1/((1 − 0.5z⁻¹)(1 − 0.25z⁻¹)) = 2/(1 − 0.5z⁻¹) − 1/(1 − 0.25z⁻¹), so x[n] = 2(0.5)ⁿ − (0.25)ⁿ. The multiplied-out denominator [1 −0.75 0.125] goes in a Discrete Transfer Fcn, and its δ response at n = 2 is 0.4375."]],
    D({ stop: 8, dt: 0.01, b: [IMP, ["H", "DTF", 1.5, 1, { num: "[1 0 0]", den: "[1 -0.75 0.125]", Ts: 1 }], ["Sc", "Scope", 2.9, 1]], l: ["Im>H", "H>Sc"] }),
    { scope: "Sc", labels: [["x[n]"]], at: [["x[1]", 1.5, 1 - 0.25, "Sc", 0], ["x[2]", 2.5, 0.5 - 0.0625, "Sc", 0], ["x[4]", 4.5, 2 / 16 - 1 / 256, "Sc", 0]] })];

  /* ======================= chapter 7: sampling ======================= */
  X["ss-ch7-1"] = [ex(["تحت معدل نايكويست: 1 Hz بعيّنة كل 0.8 s", "Below the Nyquist rate: 1 Hz sampled every 0.8 s"],
    [["fs = 1.25 Hz أقل من 2f = 2 Hz. العيّنات sin(2π·0.8n) = −sin(2π·0.2n): كأنها إشارة 0.25 Hz معكوسة. العيّنة الأولى x(0.8) = −0.951.", "fs = 1.25 Hz is below 2f = 2 Hz. The samples sin(2π·0.8n) = −sin(2π·0.2n): they look like an inverted 0.25 Hz signal. The first sample is x(0.8) = −0.951."]],
    D({ stop: 8, dt: 1e-3, b: [["S", "Sine", 0, 1, { w: 2 * PI }, "1 Hz"], ["Z", "ZOH", 1.3, 1.6, { Ts: 0.8 }, "Ts = 0.8 s"], ["Mx", "Mux", 2.5, 1], ["Sc", "Scope", 3.2, 1]], l: ["S>Mx:1", "S>Z", "Z>Mx:2", "Mx>Sc"] }),
    { scope: "Sc", labels: [["x(t)", "samples"]], at: [["x(0.8)", 1.0, Math.sin(1.6 * PI), "Sc", 0, 1], ["x(1.6)", 1.8, Math.sin(3.2 * PI), "Sc", 0, 1]] })];
  X["ss-ch7-2"] = [ex(["خرج Zero-Order Hold: درجات", "The Zero-Order Hold output: stairs"],
    [["ZOH بـ Ts = 0.25 على جيب 1 Hz: كل عيّنة تبقى ثابتة ربع دورة. عند t = 0.3 الخرج ما زال x(0.25) = 1. هذا التثبيت يضعف الترددات العالية (|H0| ينزل من Ts عند 0).", "A ZOH with Ts = 0.25 on a 1 Hz sine: each sample is held for a quarter cycle. At t = 0.3 the output is still x(0.25) = 1. This holding weakens high frequencies (|H0| falls from Ts at 0)."]],
    D({ stop: 3, dt: 1e-3, b: [["S", "Sine", 0, 1, { w: 2 * PI }, "1 Hz"], ["Z", "ZOH", 1.3, 1.6, { Ts: 0.25 }, "Ts = 0.25 s"], ["Mx", "Mux", 2.5, 1], ["Sc", "Scope", 3.2, 1]], l: ["S>Mx:1", "S>Z", "Z>Mx:2", "Mx>Sc"] }),
    { scope: "Sc", labels: [["x(t)", "ZOH"]], at: [["ZOH at t = 0.3", 0.3, 1, "Sc", 0, 1], ["ZOH at t = 0.55", 0.55, 0, "Sc", 0, 1]] })];
  X["ss-ch7-3"] = [ex(["7 Hz بعيّنات 10 Hz يرجع 3 Hz", "7 Hz sampled at 10 Hz comes back as 3 Hz"],
    [["cos(2π·7t) وcos(2π·3t) بنفس ZOH (Ts = 0.1): العيّنات متطابقة تمامًا لأن 7 = 10 − 3. بعد أخذ العيّنات لا يمكن التمييز بينهما: هذا التداخل (Aliasing).", "cos(2π·7t) and cos(2π·3t) through the same ZOH (Ts = 0.1): the samples are identical because 7 = 10 − 3. After sampling they cannot be told apart: that is aliasing."]],
    D({ stop: 1, dt: 1e-4, b: [["S7", "Sine", 0, 0.4, { w: 14 * PI, ph: PI / 2 }, "7 Hz"], ["S3", "Sine", 0, 1.8, { w: 6 * PI, ph: PI / 2 }, "3 Hz"], ["Z7", "ZOH", 1.3, 0.4, { Ts: 0.1 }], ["Z3", "ZOH", 1.3, 1.8, { Ts: 0.1 }], ["Sc", "Scope", 2.6, 1.1, { n: 2 }]], l: ["S7>Z7", "S3>Z3", "Z7>Sc:1", "Z3>Sc:2"] }),
    { scope: "Sc", labels: [["7 Hz sampled"], ["3 Hz sampled"]], at: [["7 Hz, n = 1", 0.15, Math.cos(1.4 * PI), "Sc", 0], ["3 Hz, n = 1", 0.15, Math.cos(0.6 * PI), "Sc", 1]] })];
  X["ss-ch7-4"] = [ex(["المفاضِل الرقمي y[n] = (x[n] − x[n−1])/Ts", "The digital differentiator y[n] = (x[n] − x[n−1])/Ts"],
    [["Ramp بميل 2 يُؤخذ منه عيّنات كل 0.1 s، ثم Discrete Transfer Fcn بالبسط [10 −10] (أي (1 − z⁻¹)/Ts): الخرج 2، وهو الميل dx/dt.", "A Ramp of slope 2 is sampled every 0.1 s, then a Discrete Transfer Fcn with numerator [10 −10] (that is (1 − z⁻¹)/Ts): the output is 2, the slope dx/dt."]],
    D({ stop: 2, dt: 1e-3, b: [["R", "Ramp", 0, 1, { a: 2 }, "x(t) = 2t"], ["Z", "ZOH", 1.1, 1, { Ts: 0.1 }], ["Df", "DTF", 2.3, 1, { num: "[10 -10]", den: "[1 0]", Ts: 0.1 }, "(1 − z⁻¹)/Ts"], ["De", "Display", 3.6, 1, {}, "dx/dt"]], l: ["R>Z", "Z>Df", "Df>De"] }),
    { disp: { "dx/dt": ["De", 2] } })];
  X["ss-ch7-5"] = [ex(["الاختزال بعامل 2: y[n] = x[2n]", "Downsampling by 2: y[n] = x[2n]"],
    [["x[n] = n بعيّنة كل 1 s، ثم Zero-Order Hold بزمن 2 s يأخذ كل عيّنة ثانية: y[n] = x[2n]. عند t = 4.5 وt = 5.5 القيمة x[4] = 4.", "x[n] = n with one sample per second, then a Zero-Order Hold at 2 s keeps every second sample: y[n] = x[2n]. At t = 4.5 and t = 5.5 the value is x[4] = 4."]],
    D({ stop: 8, dt: 0.01, b: [["X", "RSS", 0, 1, { v: "[0 1 2 3 4 5 6 7]", Ts: 1 }, "x[n] = n"], ["Z", "ZOH", 1.3, 1.6, { Ts: 2 }, "keep every 2nd"], ["Mx", "Mux", 2.5, 1], ["Sc", "Scope", 3.2, 1]], l: ["X>Mx:1", "X>Z", "Z>Mx:2", "Mx>Sc"] }),
    { scope: "Sc", labels: [["x[n]", "x[2n]"]], at: [["y at t = 4.5", 4.5, 4, "Sc", 0, 1], ["y at t = 5.5", 5.5, 4, "Sc", 0, 1]] })];
})();
