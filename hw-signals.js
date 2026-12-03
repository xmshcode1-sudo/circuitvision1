/* CircuitVision — homework-style generators for Signals & Systems (EE 3010): HW#1–4 and Tutorials 1, 2, 3, 5, 7.
   Every answer below is computed here, and tests/hwbank.test.js re-checks the heavy ones numerically (quadrature, DFT, simulation). */
(function (G) {
  "use strict";
  var HW = G.CV.hw, u = HW.u, m = u.m, n = u.n, ri = u.ri, pick = u.pick, C = u.c, SS = "signals-systems";
  var PI = Math.PI;
  function kk(K) { return K === 1 ? "" : String(K); }
  function sgn(k) { return k < 0 ? "−" + (-k) : String(k); }
  function sh(v, name) { return v === 0 ? name : name + (v > 0 ? "+" : "−") + Math.abs(v); }   // t+2, t−3

  /* ================= Chapter 1 ================= */
  HW.add("ss-energy", SS, "ss-ch1-3", "Tutorial 1 · Q1 (1.3)", function (r) {
    var v = ri(r, 0, 3);
    if (v === 0) { var a = pick(r, [0.5, 1, 2, 3, 4]);
      return HW.num("احسب طاقة الإشارة " + m("x(t) = e^(-" + n(a) + "t) u(t)") + " أي " + m("E∞ = ∫ |x(t)|² dt") + ".", 1 / (2 * a),
        ["|x(t)|² = " + m("e^(-" + n(2 * a) + "t)") + " لـ t ≥ 0", m("E∞ = ∫₀^∞ e^(-" + n(2 * a) + "t) dt = 1/" + n(2 * a) + " = " + n(1 / (2 * a)))]); }
    if (v === 1) { var f = pick(r, [[1, 2], [1, 3], [2, 3], [3, 4], [1, 4], [4, 5]]), q = f[0] / f[1];
      return HW.num("احسب طاقة الإشارة المتقطعة " + m("x[n] = (" + f[0] + "/" + f[1] + ")^n u[n]") + ".", 1 / (1 - q * q),
        [m("E∞ = Σ_{n=0}^{∞} |x[n]|² = Σ (" + f[0] + "/" + f[1] + ")^(2n)"), "مجموع متسلسلة هندسية: " + m("1/(1−r²) = 1/(1−" + n(q * q) + ") = " + n(1 / (1 - q * q)))]); }
    if (v === 2) { var A = ri(r, 1, 6), w = pick(r, [1, 2, 3, 5]), ph = pick(r, ["0", "π/4", "π/3", "π/6"]);
      return HW.num("احسب القدرة المتوسطة " + m("P∞") + " للإشارة " + m("x(t) = " + A + " cos(" + w + "t + " + ph + ")") + ".", A * A / 2,
        ["الإشارة دورية، والقدرة المتوسطة لجيبية سعتها A تساوي " + m("A²/2"), m("P∞ = " + A + "²/2 = " + n(A * A / 2))]); }
    var A2 = ri(r, 1, 5), w2 = pick(r, [2, 3, 4]);
    return HW.num("احسب القدرة المتوسطة " + m("P∞") + " للإشارة " + m("x(t) = " + A2 + " e^(j(" + w2 + "t + π/4))") + ".", A2 * A2,
      ["|x(t)| = " + A2 + " ثابت لكل t، فالقدرة اللحظية " + m(A2 + "² = " + A2 * A2), "إذن " + m("P∞ = " + A2 * A2) + " (والطاقة غير منتهية)."]);
  });

  HW.add("ss-period", SS, "ss-ch1-2", "Tutorial 1 · Q4 (1.10, 1.11)", function (r) {
    if (r() < 0.5) {
      var w1, w2; do { w1 = ri(r, 2, 15); w2 = ri(r, 2, 15); } while (w1 === w2 || [1, 2].indexOf(u.gcd(w1, w2)) < 0);
      var g = u.gcd(w1, w2);
      return HW.num("ما الدور الأساسي " + m("T") + " للإشارة " + m("x(t) = 2cos(" + w1 + "t + 1) − sin(" + w2 + "t − 1)") + "؟ أجب بقيمة " + m("T/π") + ".", 2 / g,
        ["دور كل جيبية: " + m("2π/" + w1) + " و " + m("2π/" + w2) + ".", "التردد الأساسي للمجموع = القاسم المشترك الأكبر للترددين = " + m("gcd(" + w1 + "," + w2 + ") = " + g), m("T = 2π/" + g + "  ⇒  T/π = " + n(2 / g))], { tol: 0.01 });
    }
    var N = [4, 5, 6, 7, 8, 9, 10, 12], q1 = pick(r, N), q2; do { q2 = pick(r, N); } while (q2 === q1);
    function pp(q) { var c = []; for (var p = 1; p < q; p++) if (u.gcd(p, q) === 1) c.push(p); return pick(r, c); }
    var p1 = pp(q1), p2 = pp(q2), L = u.lcm(q1, q2);
    return HW.num("ما الدور الأساسي " + m("N") + " للإشارة المتقطعة " + m("x[n] = 1 + e^(j2π·" + p1 + "n/" + q1 + ") − e^(j2π·" + p2 + "n/" + q2 + ")") + "؟", L,
      ["الحد الثاني: " + m("ω = 2π·" + p1 + "/" + q1) + " والكسر مختزل، فدوره " + m("N₁ = " + q1), "الحد الثالث: دوره " + m("N₂ = " + q2), "الدور الأساسي للمجموع = المضاعف المشترك الأصغر: " + m("lcm(" + q1 + "," + q2 + ") = " + L)]);
  });

  HW.add("ss-period-test", SS, "ss-ch1-2", "HW#1 · P5 · Tutorial 1 · Q8 (1.26)", function (r) {
    var kind = ri(r, 0, 2), html, right, wrong, st;
    if (kind === 0) {
      var p = ri(r, 1, 9), q = ri(r, 3, 12), g = u.gcd(p, 2 * q), N = 2 * q / g;
      html = "هل الإشارة " + m("x[n] = cos(" + p + "π n/" + q + ")") + " دورية؟ وما دورها الأساسي؟";
      right = "دورية، N = " + N; wrong = ["غير دورية", "دورية، N = " + (N * 2), "دورية، N = " + (N + 1), "دورية، N = " + q];
      st = [m("ω = " + p + "π/" + q) + "، ونسبة " + m("ω/2π = " + u.frac(p, 2 * q)) + " عدد كسري، فالإشارة دورية.", "الدور = مقام الكسر المختزل = " + N];
    } else {
      var k = pick(r, [6, 8, 5, 10]), integer = kind === 2;
      html = "هل الإشارة " + m(integer ? "x[n] = cos(" + k + "n)" : "x[n] = cos(n/" + k + ")") + " دورية؟";
      right = "غير دورية"; wrong = ["دورية، N = " + (2 * k), "دورية، N = " + k, "دورية، N = " + (integer ? 2 * k : Math.round(2 * PI * k))];
      st = [m("ω/2π = " + (integer ? k + "/2π" : "1/(2π·" + k + ")")) + " عدد غير كسري (يحوي π)، فلا يوجد N صحيح يعيد الإشارة."];
    }
    return HW.mc(html, right, wrong, st);
  });

  HW.add("ss-zero", SS, "ss-ch1-5", "Tutorial 1 · Q2, Q3 (1.4, 1.5)", function (r) {
    if (r() < 0.55) {
      var L = ri(r, -4, -1), U = ri(r, 2, 6), kind = ri(r, 0, 1), big = r() < 0.5, ans, f, st;
      if (kind === 0) { var k = pick(r, [-4, -3, -2, 2, 3, 4, 5]); f = "x[n" + (k > 0 ? "−" + k : "+" + (-k)) + "]"; ans = big ? U + k : L + k;
        st = [m(f) + " ≠ 0 فقط عندما " + m(L + " ≤ n" + (k > 0 ? "−" + k : "+" + (-k)) + " ≤ " + U), "أي " + m((L + k) + " ≤ n ≤ " + (U + k)), "الجواب " + (big ? "الأكبر" : "الأصغر") + " = " + ans]; }
      else { var c = pick(r, [-2, 1, 2, 3, 4]); f = "x[" + (c >= 0 ? "−n+" + c : "−n−" + (-c)) + "]"; ans = big ? c - L : c - U;
        st = [m(f) + " ≠ 0 فقط عندما " + m(L + " ≤ " + c + "−n ≤ " + U), "أي " + m((c - U) + " ≤ n ≤ " + (c - L)), "الجواب " + (big ? "الأكبر" : "الأصغر") + " = " + ans]; }
      return HW.num("الإشارة " + m("x[n]") + " تساوي صفرًا لكل " + m("n < " + L) + " ولكل " + m("n > " + U) + ". ما " + (big ? "أكبر" : "أصغر") + " قيمة لـ " + m("n") + " قد تكون عندها " + m(f) + " غير صفرية؟", ans, st);
    }
    var T0 = ri(r, 1, 4), v = ri(r, 0, 2), ans2, f2, st2, ask;
    if (v === 0) { var a = ri(r, 1, 3); f2 = "x(" + a + "−t)"; ans2 = a - T0; ask = "أكبر"; st2 = [m("x(" + a + "−t) ≠ 0") + " عندما " + m(a + "−t ≥ " + T0) + " أي " + m("t ≤ " + (a - T0)), "الجواب " + ans2]; }
    else if (v === 1) { var k2 = ri(r, 2, 4); f2 = "x(t/" + k2 + ")"; ans2 = k2 * T0; ask = "أصغر"; st2 = [m("t/" + k2 + " ≥ " + T0) + " أي " + m("t ≥ " + ans2), "الجواب " + ans2]; }
    else { var k3 = ri(r, 2, 4); f2 = "x(" + k3 + "t)"; ans2 = T0 / k3; ask = "أصغر"; st2 = [m(k3 + "t ≥ " + T0) + " أي " + m("t ≥ " + n(ans2)), "الجواب " + n(ans2)]; }
    return HW.num("الإشارة " + m("x(t)") + " تساوي صفرًا لكل " + m("t < " + T0) + ". ما " + ask + " قيمة لـ " + m("t") + " قد تكون عندها " + m(f2) + " غير صفرية؟", ans2, st2);
  });

  /* system properties */
  var SYS = [
    ["y(t) = x(t−2) + x(2−t)", 0, 0, 1, 0, 1], ["y(t) = cos(3t)·x(t)", 1, 0, 1, 1, 1], ["y(t) = ∫_{−∞}^{2t} x(τ)dτ", 0, 0, 1, 0, 0],
    ["y[n] = x[−n]", 0, 0, 1, 0, 1], ["y[n] = x[n−2] − 2x[n−8]", 0, 1, 1, 1, 1], ["y[n] = n·x[n]", 1, 0, 1, 1, 0], ["y[n] = x[4n+1]", 0, 0, 1, 0, 1],
    ["y(t) = x(t/3)", 0, 0, 1, 0, 1], ["y(t) = dx(t)/dt", 0, 1, 1, 1, 0], ["y(t) = x²(t)", 1, 1, 0, 1, 1], ["y[n] = x[n]·x[n−1]", 0, 1, 0, 1, 1],
    ["y(t) = x(t) + 3", 1, 1, 0, 1, 1], ["y[n] = x[n] + x[n+1]", 0, 1, 1, 0, 1], ["y(t) = e^{x(t)}", 1, 1, 0, 1, 1], ["y(t) = ∫_{t−1}^{t} x(τ)dτ", 0, 1, 1, 1, 1],
    ["y[n] = Σ_{k=−∞}^{n} x[k]", 0, 1, 1, 1, 0]];
  var PROP = [["بلا ذاكرة", "له ذاكرة", "ss-ch1-8"], ["لا متغير مع الزمن", "متغير مع الزمن", "ss-ch1-9"], ["خطي", "غير خطي", "ss-ch1-9"], ["سببي", "غير سببي", "ss-ch1-8"], ["مستقر", "غير مستقر", "ss-ch1-9"]];
  var WHY = ["لا ذاكرة: الخرج عند لحظة يعتمد على الدخل عند نفس اللحظة فقط.", "عدم التغير مع الزمن: إزاحة الدخل تزيح الخرج بنفس المقدار.", "الخطية: التراكب والتجانس.", "السببية: الخرج لا يعتمد على قيم مستقبلية من الدخل.", "الاستقرار: دخل محدود يعطي خرجًا محدودًا."];
  HW.add("ss-sysprop", SS, "ss-ch1-8", "Tutorial 1 · Q9–10 · Tutorial 2 · Q1–2 (1.27, 1.28)", function (r) {
    var S = pick(r, SYS), k = ri(r, 0, 4), lines = [];
    var right = "النظام " + PROP[k][S[k + 1] ? 0 : 1], wrong = [];
    for (var j = 0; j < 5; j++) if (j !== k) wrong.push("النظام " + PROP[j][S[j + 1] ? 1 : 0]);
    wrong = u.shuffle(wrong, r).slice(0, 3);
    for (j = 0; j < 5; j++) lines.push(PROP[j][S[j + 1] ? 0 : 1]);
    var q = HW.mc("أي العبارات التالية <b>صحيحة</b> للنظام " + m(S[0]) + "؟", right, wrong, ["خصائص هذا النظام: " + lines.join("، ") + ".", WHY[k]]);
    if (q) q.lesson = PROP[k][2];
    return q;
  });

  /* ================= Chapter 2 ================= */
  function conv(x, h) { var y = []; for (var i = 0; i < x.length + h.length - 1; i++) { var s = 0; for (var j = 0; j < x.length; j++) if (i - j >= 0 && i - j < h.length) s += x[j] * h[i - j]; y.push(s); } return y; }
  HW.conv = conv;
  HW.add("ss-conv-dt", SS, "ss-ch2-2", "Tutorial 2 · Q4–Q5 (2.1, 2.4) · HW#2 · P6", function (r) {
    if (r() < 0.6) {
      var lx = ri(r, 3, 4), lh = ri(r, 3, 4), V = [-2, -1, 1, 2, 3], x = [], h = [], i;
      for (i = 0; i < lx; i++) x.push(pick(r, V)); for (i = 0; i < lh; i++) h.push(pick(r, V));
      var y = conv(x, h), k = ri(r, 1, y.length - 2);
      return HW.num("لدينا " + m("x[n] = {" + x.join(", ") + "}") + " و " + m("h[n] = {" + h.join(", ") + "}") + " (القيمة الأولى عند n = 0 والباقي أصفار). احسب " + m("y[" + k + "]") + " حيث " + m("y[n] = x[n] * h[n]") + ".", y[k],
        ["مجموع الالتفاف: " + m("y[n] = Σ x[k] h[n−k]"), "نعكس h ونزيحها ونجمع الضرب: " + m("y[" + k + "] = " + (function () { var t = []; for (var j = 0; j < lx; j++) if (k - j >= 0 && k - j < lh) t.push("(" + x[j] + ")(" + h[k - j] + ")"); return t.join(" + "); })() + " = " + y[k])]);
    }
    var a = ri(r, 0, 3), b = a + ri(r, 2, 6), c = ri(r, 0, 4), d = c + ri(r, 3, 9), asked = ri(r, 0, 1), k2 = ri(r, a + c, b + d);
    var lenx = b - a + 1, lenh = d - c + 1, v = Math.max(0, Math.min(k2 - a - c + 1, b - a + 1, d - c + 1, b + d - k2 + 1));
    if (asked === 0) return HW.num("لدينا " + m("x[n] = 1") + " لـ " + m(a + " ≤ n ≤ " + b) + " و " + m("h[n] = 1") + " لـ " + m(c + " ≤ n ≤ " + d) + " (وصفر خلاف ذلك). ما أكبر قيمة لـ " + m("y[n] = x[n]*h[n]") + "؟", Math.min(lenx, lenh),
      ["التفاف نبضتين مستطيلتين يعطي شبه منحرف أو مثلثًا.", "أكبر قيمة = عدد العينات المتداخلة الأقصى = " + m("min(" + lenx + "," + lenh + ") = " + Math.min(lenx, lenh))]);
    return HW.num("لدينا " + m("x[n] = 1") + " لـ " + m(a + " ≤ n ≤ " + b) + " و " + m("h[n] = 1") + " لـ " + m(c + " ≤ n ≤ " + d) + " (وصفر خلاف ذلك). احسب " + m("y[" + k2 + "]") + " حيث " + m("y = x*h") + ".", v,
      ["" + m("y[n]") + " = عدد قيم k التي تحقق " + m(a + " ≤ k ≤ " + b) + " و " + m(c + " ≤ n−k ≤ " + d), "عند n = " + k2 + " عدد التداخل = " + v]);
  });

  HW.add("ss-conv-ct", SS, "ss-ch2-3", "HW#2 · P2 · Tutorial 2 · Q11 (2.11)", function (r) {
    var a = pick(r, [1, 2, 3]), pr = pick(r, [[1, 4], [0, 2], [3, 5], [1, 3], [2, 5]]), t1 = pr[0], t2 = pr[1], t0 = pick(r, [t1 + 0.5, t1 + 1, (t1 + t2) / 2, t2 + 0.5, t2 + 1, t2 + 2]);
    function y(t) { var s = 0; if (t >= t1) s += 1 - Math.exp(-a * (t - t1)); if (t >= t2) s -= 1 - Math.exp(-a * (t - t2)); return s / a; }
    var inpulse = r() < 0.5;
    var qd = inpulse ? "x(t) = e^(-" + a + "t) u(t)" : "h(t) = e^(-" + a + "t) u(t)", pd = inpulse ? "h(t) = u(t−" + t1 + ") − u(t−" + t2 + ")" : "x(t) = u(t−" + t1 + ") − u(t−" + t2 + ")";
    var q = HW.num("نظام LTI فيه " + m(pd) + " والدخل/الاستجابة الأخرى " + m(qd) + ". احسب " + m("y(t) = x(t)*h(t)") + " عند " + m("t = " + n(t0)) + ".", y(t0),
      ["الالتفاف تبديلي، ونكتب النبضة كفرق خطوتين: كل خطوة تعطي " + m("(1 − e^(-" + a + "(t−t₀)))/" + a) + " لـ t ≥ t₀.", m("y(t) = [(1−e^(-" + a + "(t−" + t1 + ")))u(t−" + t1 + ") − (1−e^(-" + a + "(t−" + t2 + ")))u(t−" + t2 + ")]/" + a), "بالتعويض عند t = " + n(t0) + ": " + n(y(t0))]);
    q.dbg = { a: a, t1: t1, t2: t2, t0: t0, y: y }; return q;
  });

  HW.add("ss-delta", SS, "ss-ch2-4", "HW#2 · P1", function (r) {
    var c = ri(r, 1, 3), t0 = c + pick(r, [-1, 1, 2]), two = r() < 0.5;
    var f = function (t) { return two ? t * (t + 0.5) * (t + 0.5) : t * t; };
    return HW.num("احسب " + m("y(t) = x(t) * δ(t−" + c + ")") + " عند " + m("t = " + t0) + " حيث " + m(two ? "x(t) = t(t+0.5)²" : "x(t) = t²") + ".", f(t0 - c),
      ["الالتفاف مع نبضة مزاحة يزيح الإشارة: " + m("x(t)*δ(t−" + c + ") = x(t−" + c + ")"), m("y(" + t0 + ") = x(" + (t0 - c) + ") = " + n(f(t0 - c)))]);
  });

  HW.add("ss-cascade", SS, "ss-ch2-4", "HW#2 · P4", function (r) {
    var A = ri(r, 1, 4), B = ri(r, 1, 5), a = ri(r, 1, 3), b = a + ri(r, 1, 3), t0 = pick(r, [0.5, 1, 1.5, 2]), casc = r() < 0.6, ans;
    ans = casc ? A * B * (Math.exp(-a * t0) - Math.exp(-b * t0)) / (b - a) : A * Math.exp(-a * t0) + B * Math.exp(-b * t0);
    return HW.num("نظامان " + m("h₁(t) = " + A + "e^(-" + a + "t)u(t)") + " و " + m("h₂(t) = " + B + "e^(-" + b + "t)u(t)") + " موصولان على " + (casc ? "التوالي (Cascade)" : "التوازي (Parallel)") + ". احسب الاستجابة النبضية الكلية " + m("h(t)") + " عند " + m("t = " + t0) + ".", ans,
      casc ? ["على التوالي: " + m("h = h₁ * h₂"), m("h(t) = " + A * B + "·(e^(-" + a + "t) − e^(-" + b + "t))/(" + b + "−" + a + ")  ، t ≥ 0"), "عند t = " + t0 + ": " + n(ans)] : ["على التوازي: " + m("h = h₁ + h₂"), "عند t = " + t0 + ": " + n(ans)]);
  });

  HW.add("ss-step", SS, "ss-ch2-5", "HW#2 · P9", function (r) {
    if (r() < 0.6) {
      var A = ri(r, 1, 4), a = pick(r, [1, 2, 3, 4]), t0 = pick(r, [0.25, 0.5, 1, 1.5]), ask = r() < 0.7;
      if (ask) return HW.num("استجابته النبضية " + m("h(t) = " + A + "e^(-" + a + "t) u(t)") + ". احسب استجابة الخطوة " + m("s(t)") + " عند " + m("t = " + t0) + ".", A * (1 - Math.exp(-a * t0)) / a,
        ["استجابة الخطوة = تكامل الاستجابة النبضية: " + m("s(t) = ∫₀^t h(τ)dτ = " + A + "(1 − e^(-" + a + "t))/" + a), "عند t = " + t0 + ": " + n(A * (1 - Math.exp(-a * t0)) / a)]);
      return HW.num("استجابته النبضية " + m("h(t) = " + A + "e^(-" + a + "t) u(t)") + ". ما القيمة النهائية لاستجابة الخطوة " + m("s(∞)") + "؟", A / a,
        [m("s(∞) = ∫₀^∞ h(τ)dτ = " + A + "/" + a + " = " + n(A / a)) + " (وهو أيضًا كسب التيار المستمر H(0))."]);
    }
    var f = pick(r, [[1, 2], [1, 3], [2, 3], [3, 4]]), q = f[0] / f[1], k = ri(r, 2, 6);
    return HW.num("استجابته النبضية " + m("h[n] = (" + f[0] + "/" + f[1] + ")^n u[n]") + ". احسب استجابة الخطوة " + m("s[" + k + "]") + ".", (1 - Math.pow(q, k + 1)) / (1 - q),
      [m("s[n] = Σ_{k=0}^{n} h[k] = (1 − r^(n+1))/(1 − r)") + "، r = " + f[0] + "/" + f[1], "عند n = " + k + ": " + n((1 - Math.pow(q, k + 1)) / (1 - q))]);
  });

  HW.add("ss-ode", SS, "ss-ch2-6", "HW#2 · P11–P12 · Tutorial 2 · Q7, Q10, Q14", function (r) {
    var v = ri(r, 0, 4), t0 = pick(r, [0.5, 1, 1.5, 2]);
    if (v === 0) { var a = ri(r, 2, 5), b = ri(r, 1, a - 1), y = (Math.exp(-b * t0) - Math.exp(-a * t0)) / (a - b);
      return HW.num("نظام LTI عند السكون الابتدائي: " + m("dy/dt + " + a + "y = x(t)") + ". إذا كان " + m("x(t) = e^(-" + b + "t) u(t)") + " فاحسب " + m("y(" + t0 + ")") + ".", y,
        ["نحل بالتحويل أو بالتعويض: " + m("y(t) = (e^(-" + b + "t) − e^(-" + a + "t))/(" + a + "−" + b + ")  ، t ≥ 0"), "عند t = " + t0 + ": " + n(y)]); }
    if (v === 1) { var ps = u.shuffle([1, 2, 3, 4, 5], r).slice(0, 3), p = ps[0], q = ps[1], s = ps[2];
      var A = 1 / ((q - p) * (s - p)), B = 1 / ((p - q) * (s - q)), Cc = 1 / ((p - s) * (q - s)), yy = A * Math.exp(-p * t0) + B * Math.exp(-q * t0) + Cc * Math.exp(-s * t0);
      var ret = HW.num("نظام LTI سببي: " + m("y'' + " + (p + q) + "y' + " + p * q + "y = e^(-" + s + "t) u(t)") + ". احسب " + m("y(" + t0 + ")") + ".", yy,
        ["H(s) = " + m("1/((s+" + p + ")(s+" + q + "))") + "، والدخل " + m("1/(s+" + s + ")"), "Y(s) = " + m("1/((s+" + p + ")(s+" + q + ")(s+" + s + "))") + " ثم نفكك لكسور جزئية:", m("y(t) = " + n(A) + "e^(-" + p + "t) + " + n(B) + "e^(-" + q + "t) + " + n(Cc) + "e^(-" + s + "t)"), "عند t = " + t0 + ": " + n(yy)]);
      ret.dbg = { p: p, q: q, s: s, t0: t0, y: yy }; return ret; }
    if (v === 2) { var aa = pick(r, [0.25, 0.5, 1 / 3, 0.75, -0.5]), mm = ri(r, 0, 2), k = mm + ri(r, 1, 4);
      var as = aa === 0.25 ? "1/4" : aa === 0.5 ? "1/2" : aa === 0.75 ? "3/4" : aa === -0.5 ? "−1/2" : "1/3";
      return HW.num("نظام سببي: " + m("y[n] = (" + as + ")·y[n−1] + x[n]") + ". إذا كان " + m("x[n] = δ[n−" + mm + "]") + " فما قيمة " + m("y[" + k + "]") + "؟", Math.pow(aa, k - mm),
        ["الخرج لنبضة هو الاستجابة النبضية المزاحة: " + m("h[n] = (" + as + ")^n u[n]"), m("y[n] = h[n−" + mm + "]"), m("y[" + k + "] = (" + as + ")^" + (k - mm) + " = " + n(Math.pow(aa, k - mm)))]); }
    if (v === 3) { var c = pick(r, [2, 3, 0.5]), kk = ri(r, 1, 5);
      return HW.num("نظام سببي عند السكون الابتدائي: " + m("y[n] + " + n(c) + "·y[n−1] = x[n]") + ". ما قيمة الاستجابة النبضية " + m("h[" + kk + "]") + "؟", Math.pow(-c, kk),
        [m("h[n] = −" + n(c) + "·h[n−1]") + " مع " + m("h[0] = 1"), m("h[n] = (−" + n(c) + ")^n u[n]  ⇒  h[" + kk + "] = " + n(Math.pow(-c, kk))), "(النظام غير مستقر لأن |−" + n(c) + "| " + (c > 1 ? ">" : "<") + " 1)" ]); }
    var xs = [pick(r, [1, 2, 3, -1]), pick(r, [1, 2, -1, 3]), pick(r, [1, -2, 2]), pick(r, [1, 2, -1])], y2 = [];
    for (var i = 0; i < 4; i++) y2.push(-2 * (i > 0 ? y2[i - 1] : 0) + xs[i] + 2 * (i >= 2 ? xs[i - 2] : 0));
    return HW.num("نظام عند السكون الابتدائي: " + m("y[n] + 2y[n−1] = x[n] + 2x[n−2]") + ". الدخل " + m("x[n] = {" + xs.join(", ") + "}") + " (من n = 0، وأصفار بعدها). احسب " + m("y[3]") + " بالحل التكراري.", y2[3],
      [m("y[n] = −2y[n−1] + x[n] + 2x[n−2]"), "نحسب بالترتيب: " + m("y[0] = " + y2[0] + "، y[1] = " + y2[1] + "، y[2] = " + y2[2] + "، y[3] = " + y2[3])]);
  });

  HW.add("ss-stab", SS, "ss-ch2-4", "HW#2 · P7–P8 · Tutorial 2 · Q6, Q9, Q12, Q13", function (r) {
    var ct = r() < 0.5, right = r() < 0.6, a, c, desc, causal, stable, st;
    if (ct) {
      a = pick(r, [-6, -4, -2, -1, 1, 2]);
      if (right) { c = pick(r, [-50, -2, 0, 2]); desc = "h(t) = e^(" + a + "t)·u(t" + (c === 0 ? "" : c > 0 ? " − " + c : " + " + (-c)) + ")"; causal = c >= 0; stable = a < 0; }
      else { c = pick(r, [3, -1, 5]); desc = "h(t) = e^(" + a + "t)·u(" + c + " − t)"; causal = false; stable = a > 0; }
      st = ["السببية: h(t) = 0 لكل t < 0؟ " + (causal ? "نعم" : "لا") + (right ? "" : " (الإشارة ممتدة إلى −∞)"), "الاستقرار: " + m("∫|h(t)|dt") + " " + (stable ? "منتهٍ" : "غير منتهٍ") + (right ? " (الأسّ " + (a < 0 ? "يتضاءل" : "ينمو") + " نحو +∞)" : " (الأسّ " + (a > 0 ? "يتضاءل" : "ينمو") + " نحو −∞)")];
    } else {
      var base = pick(r, [[1, 5], [4, 5], [-1, 2], [1, 2], [101, 100], [2, 1], [5, 1], [-1, 3]]), rr = base[0] / base[1], rs = base[1] === 1 ? String(base[0]) : "(" + base[0] + "/" + base[1] + ")";
      if (right) { c = pick(r, [-2, 0, 1]); desc = "h[n] = " + rs + "^n·u[n" + (c === 0 ? "" : c > 0 ? " − " + c : " + " + (-c)) + "]"; causal = c >= 0; stable = Math.abs(rr) < 1; }
      else { c = pick(r, [3, 1, 10]); desc = "h[n] = " + rs + "^n·u[" + c + " − n]"; causal = false; stable = Math.abs(rr) > 1; }
      st = ["السببية: h[n] = 0 لكل n < 0؟ " + (causal ? "نعم" : "لا"), "الاستقرار: " + m("Σ|h[n]|") + " " + (stable ? "منتهٍ" : "غير منتهٍ") + " لأن |" + n(rr) + "| " + (Math.abs(rr) < 1 ? "< 1" : "> 1") + (right ? " والمجموع نحو +∞" : " والمجموع نحو −∞")];
    }
    var lab = function (c2, s2) { return (c2 ? "سببي" : "غير سببي") + " و" + (s2 ? "مستقر" : "غير مستقر"); };
    var wrong = [lab(!causal, stable), lab(causal, !stable), lab(!causal, !stable)];
    return HW.mc("حدّد سببية واستقرار نظام LTI ذي الاستجابة النبضية " + m(desc) + ".", lab(causal, stable), wrong, st);
  });

  /* ================= Chapter 3 : Fourier series ================= */
  HW.add("ss-fs-square", SS, "ss-ch3-2", "HW#3 · P1(a)", function (r) {
    var A = ri(r, 1, 8), Bv = A + ri(r, 2, 9), kind = ri(r, 0, 2), d = Bv - A;
    var sig = m("x(t) = " + A + "  (0<t<π)،  " + Bv + "  (π<t<2π)،  x(t+2π) = x(t)");
    if (kind === 0) return HW.num("أوجد القيمة المتوسطة (DC) " + m("a₀ = c₀") + " للإشارة الدورية: " + sig + ".", (A + Bv) / 2, ["المتوسط على دور واحد: " + m("(1/2π)[" + A + "π + " + Bv + "π] = " + n((A + Bv) / 2))]);
    if (kind === 1) return HW.num("أوجد " + m("|c₁|") + " (معامل الأسّية المركبة للتوافقية الأولى) للإشارة: " + sig + ".", d / PI,
      [m("c_k = (1/2π)∫ x(t)e^(-jkt)dt") + "، بعد التكامل: " + m("c_k = (A−B)(1−(−1)^k)/(j2πk)"), "للمعامل k = 1: " + m("|c₁| = |A−B|/π = " + d + "/π = " + n(d / PI))]);
    return HW.num("أوجد سعة التوافقية الأولى " + m("A₁") + " في الصيغة المثلثية " + m("x(t) = a₀ + Σ A_k cos(kt+θ_k)") + " للإشارة: " + sig + ".", 2 * d / PI,
      [m("|c₁| = " + d + "/π") + " و " + m("A₁ = 2|c₁|"), m("A₁ = " + 2 * d + "/π = " + n(2 * d / PI))]);
  });

  HW.add("ss-fs-saw", SS, "ss-ch3-2", "Tutorial 3 · Q1", function (r) {
    var A = ri(r, 1, 6), k = ri(r, 1, 4), tri = r() < 0.5;
    var sawq = HW.num("موجة سنّ المنشار الدورية ترتفع خطيًا من " + m("−" + A) + " إلى " + m("+" + A) + " خلال كل دور (ثم تقفز)، متوسطها صفر. احسب " + m("|c_" + k + "|") + " (اتساع " + (k === 1 ? "التوافقية الأولى" : "التوافقية " + k) + " بالأسّية المركبة).", A / (PI * k),
      [m("x(t) = (2A/T)·t") + " على (−T/2, T/2) والتكامل بالتجزئة يعطي " + m("c_k = jA(−1)^k/(πk)"), m("|c_" + k + "| = A/(πk) = " + A + "/(" + k + "π) = " + n(A / (PI * k)))]);
    sawq.dbg = { A: A, k: k, val: A / (PI * k) }; return sawq;
  });

  HW.add("ss-fs-pulse", SS, "ss-ch3-2", "Tutorial 3 · Q2", function (r) {
    var A = ri(r, 2, 8), T = pick(r, [4, 6, 8, 10]), tau = pick(r, [1, 2, T / 2]), ask = ri(r, 0, 1);
    if (T === 6 && tau === 2) tau = 3;
    var d = A * tau / T;
    var head = "قطار نبضات مستطيلة دوري: اتساع " + m(A) + " وعرض " + m("τ = " + n(tau)) + " ودور " + m("T = " + T) + "، والنبضة متمركزة عند t = 0.";
    if (ask === 0) { var q0 = HW.num(head + " ما القيمة المتوسطة (DC) " + m("c₀") + "؟", d, [m("c₀ = Aτ/T = " + A + "·" + n(tau) + "/" + T + " = " + n(d))]); q0.dbg = { A: A, T: T, tau: tau, k: 0, val: d }; return q0; }
    var k = pick(r, [1, 2, 3]), ck = A * Math.sin(PI * k * tau / T) / (PI * k);
    var q1 = HW.num(head + " احسب المعامل " + m("c_" + k) + " (عدد حقيقي).", ck,
      [m("c_k = (A/(πk))·sin(πkτ/T)"), m("c_" + k + " = (" + A + "/(" + k + "π))·sin(" + k + "π·" + n(tau) + "/" + T + ") = " + n(ck))]);
    q1.dbg = { A: A, T: T, tau: tau, k: k, val: ck }; return q1;
  });

  HW.add("ss-fs-trig", SS, "ss-ch3-1", "HW#3 · P2–P3 · Tutorial 3 · Q3", function (r) {
    var v = ri(r, 0, 2);
    if (v === 0) { var w0 = pick(r, [1, 2, 3, 5]), a0 = ri(r, 1, 5), a1 = ri(r, 1, 6), a2 = ri(r, 1, 6), ask = ri(r, 0, 1);
      var x = m("x(t) = " + a0 + " + " + a1 + "cos(" + w0 + "t) + " + a2 + "cos(" + 2 * w0 + "t)");
      if (ask === 0) return HW.num("إشارة دورية: " + x + ". ما معامل الأسّية المركبة " + m("c₂") + "؟", a2 / 2, ["cos(kω₀t) = (e^(jkω₀t) + e^(−jkω₀t))/2 ، فالمعامل نصف السعة:", m("c₂ = " + a2 + "/2 = " + n(a2 / 2))]);
      return HW.num("إشارة دورية: " + x + ". احسب قدرتها المتوسطة " + m("P = (1/T)∫|x|²dt") + " بنظرية بارسفال.", a0 * a0 + (a1 * a1 + a2 * a2) / 2,
        [m("P = Σ|c_k|² = a₀² + (A₁² + A₂²)/2"), m("P = " + a0 * a0 + " + (" + a1 * a1 + " + " + a2 * a2 + ")/2 = " + n(a0 * a0 + (a1 * a1 + a2 * a2) / 2))]); }
    if (v === 1) { var A = ri(r, 1, 8), ph = pick(r, [30, 45, 60]), w = pick(r, [1, 2, 3]);
      return HW.num("أوجد " + m("|c₁|") + " للإشارة " + m("x(t) = " + A + "cos(" + w + "t + " + ph + "°)") + ".", A / 2, [m("cos(θ) = (e^(jθ)+e^(−jθ))/2") + " ⇒ " + m("c₁ = (A/2)e^(j" + ph + "°)"), m("|c₁| = " + n(A / 2))]); }
    var A3 = pick(r, [1, 2, 3, 4]), ph3 = pick(r, [30, 45, 60, -30]);
    return HW.num("أوجد زاوية المعامل " + m("c₁") + " (بالدرجات) للإشارة " + m("x(t) = " + A3 + "sin(2πt + " + ph3 + "°)") + ".", ph3 - 90,
      [m("sin(θ) = cos(θ − 90°)") + "، فالإشارة " + m(A3 + "cos(2πt + " + (ph3 - 90) + "°)"), m("c₁ = (" + n(A3 / 2) + ")e^(j" + (ph3 - 90) + "°)") + " ⇒ الزاوية " + (ph3 - 90) + "°"]);
  });

  HW.add("ss-fs-dt", SS, "ss-ch3-3", "HW#3 · P4", function (r) {
    var N = pick(r, [8, 10, 12]), M = ri(r, 2, N - 2), ask = ri(r, 0, 1);
    var sig = m("x[n] = 1  لـ 0 ≤ n ≤ " + (M - 1)) + " و " + m("0  لـ " + M + " ≤ n ≤ " + (N - 1)) + " (دورية بدور N = " + N + ")";
    if (ask === 0) return HW.num("إشارة متقطعة: " + sig + ". احسب معامل " + m("a₀") + ".", M / N, [m("a₀ = (1/N)Σx[n] = " + M + "/" + N + " = " + n(M / N))]);
    var k = ri(r, 1, 3), re = 0, im = 0; for (var i = 0; i < M; i++) { re += Math.cos(2 * PI * k * i / N); im -= Math.sin(2 * PI * k * i / N); }
    var ak = Math.hypot(re, im) / N;
    var q = HW.num("إشارة متقطعة: " + sig + ". احسب " + m("|a_" + k + "|") + ".", ak,
      [m("a_k = (1/N)Σ x[n]e^(-j2πkn/N) = (1/" + N + ")Σ_{n=0}^{" + (M - 1) + "} e^(-j2π" + k + "n/" + N + ")"), "مجموع هندسي ⇒ " + m("|a_k| = |sin(πkM/N)|/(N·|sin(πk/N)|)"), "= " + n(ak)]);
    q.dbg = { N: N, M: M, k: k, ak: ak }; return q;
  });

  /* ================= Chapter 4 : Fourier transform ================= */
  HW.add("ss-ft-pulses", SS, "ss-ch4-1", "HW#4 · P1–P2", function (r) {
    var A1 = ri(r, 1, 3), A2 = pick(r, [-1, -2, 1, 2]), t2 = ri(r, 1, 2), t3 = t2 + ri(r, 0, 1) + 1, t4 = t3 + ri(r, 1, 2), w0 = pick(r, [1, 2, 3]);
    function X(w) { function e(t) { return C.exp(-w * t); } var num = C.add(C.sc(A1, C.sub(e(0), e(t2))), C.sc(A2, C.sub(e(t3), e(t4)))); return C.div(num, [0, w]); }
    var v = C.abs(X(w0)); if (v < 0.05) return null;
    var q = HW.num("أوجد " + m("|X(jω)|") + " عند " + m("ω = " + w0 + " rad/s") + " للإشارة: " + m("x(t) = " + A1 + "  (0<t<" + t2 + ")،  " + A2 + "  (" + t3 + "<t<" + t4 + ")،  0  خلاف ذلك") + ".", v,
      ["نبضة مستطيلة بين a و b باتساع A لها " + m("A(e^(-jωa) − e^(-jωb))/(jω)") + "، ونجمع النبضتين:", m("X(jω) = [" + A1 + "(1 − e^(-jω" + t2 + ")) + " + A2 + "(e^(-jω" + t3 + ") − e^(-jω" + t4 + "))]/(jω)"), "بالتعويض عند ω = " + w0 + ": " + m("|X| = " + n(v))]);
    q.dbg = { A1: A1, A2: A2, t2: t2, t3: t3, t4: t4, w0: w0, v: v }; return q;
  });

  function Fr(K, z, p, q) { return function (w) { return C.div(C.sc(K, [z, w]), C.mul([p, w], [q, w])); }; }
  HW.add("ss-ft-props", SS, "ss-ch4-5", "HW#4 · P3–P5", function (r) {
    var K = pick(r, [1, 2, 5, 10]), pq = pick(r, [[2, 4], [1, 3], [2, 3], [1, 2], [3, 5]]), p = pq[0], q = pq[1], z = 1, F = Fr(K, z, p, q), w0 = pick(r, [1, 2, 3]);
    var Fs = m("F(jω) = " + kk(K) + "(1+jω)/((jω+" + p + ")(jω+" + q + "))"), v = ri(r, 0, 5), ans, d, st;
    if (v === 0) { var t0 = pick(r, [2, 3, 5]); ans = C.abs(F(w0)); d = m("f(t − " + t0 + ")"); st = ["الإزاحة الزمنية تضرب بـ " + m("e^(-jωt₀)") + " وطويلتها 1، فلا تغيّر المقدار.", m("|Y(jω)| = |F(jω)|") + " = " + n(ans)]; }
    else if (v === 1) { var a = pick(r, [2, 4, 0.5]); ans = C.abs(F(w0 / a)) / a; d = m("f(" + n(a) + "t)"); st = [m("f(at) ↔ (1/|a|)F(jω/a)"), m("|Y(jω)| = (1/" + n(a) + ")|F(j" + n(w0 / a) + ")| = " + n(ans))]; }
    else if (v === 2) { var w1 = pick(r, [1, 2]); ans = C.abs(F(w0 + w1)); d = m("e^(-j" + w1 + "t)·f(t)"); st = [m("e^(-jω₁t)f(t) ↔ F(j(ω+ω₁))"), m("|Y(j" + w0 + ")| = |F(j" + (w0 + w1) + ")| = " + n(ans))]; }
    else if (v === 3) { var w2 = pick(r, [1, 2]); ans = C.abs(C.sc(0.5, C.add(F(w0 - w2), F(w0 + w2)))); d = m("f(t)·cos(" + w2 + "t)"); st = [m("f(t)cos(ω₁t) ↔ ½[F(j(ω−ω₁)) + F(j(ω+ω₁))]"), "نحسب القيمتين المركبتين عند " + m("ω = " + (w0 - w2) + "،  " + (w0 + w2)) + " ونجمعهما: " + n(ans)]; }
    else if (v === 4) { ans = w0 * C.abs(F(w0)); d = m("df(t)/dt"); st = [m("df/dt ↔ jω·F(jω)"), m("|Y| = ω|F| = " + w0 + "·" + n(C.abs(F(w0))) + " = " + n(ans))]; }
    else { var h = 1e-6, dF = C.sc(1 / (2 * h), C.sub(F(w0 + h), F(w0 - h))); ans = C.abs(dF); d = m("t·f(t)"); st = [m("t·f(t) ↔ j·dF(jω)/dω"), "نشتق " + m("F(jω)") + " بالنسبة لـ ω ونحسب مقداره عند " + m("ω = " + w0) + ": " + n(ans)]; }
    return HW.num("إذا كان لإشارة " + m("f(t)") + " التحويل " + Fs + "، فبدون إيجاد " + m("f(t)") + " احسب " + m("|Y(jω)|") + " عند " + m("ω = " + w0) + " للإشارة " + m("y(t) = ") + " " + d + ".", ans, st);
  });

  HW.add("ss-ft-inverse", SS, "ss-ch4-1", "HW#4 · P6", function (r) {
    var K = pick(r, [1, 2, 5, 10]), z = pick(r, [1, 2, 3]), pq = pick(r, [[2, 4], [1, 3], [2, 5], [1, 4], [3, 6]]), p = pq[0], q = pq[1];
    if (z === p || z === q) return null;
    var A = K * (z - p) / (q - p), Bb = K * (z - q) / (p - q), t0 = pick(r, [0.25, 0.5, 1, 1.5]);
    var f = A * Math.exp(-p * t0) + Bb * Math.exp(-q * t0);
    var qq = HW.num("أوجد الإشارة " + m("f(t)") + " التي تحويلها " + m("F(jω) = " + kk(K) + "(" + z + "+jω)/((jω+" + p + ")(jω+" + q + "))") + "، ثم احسب " + m("f(" + t0 + ")") + ".", f,
      ["نفكك إلى كسور جزئية: " + m("F = A/(jω+" + p + ") + B/(jω+" + q + ")"), m("A = " + n(A) + "،  B = " + n(Bb)), m("f(t) = (" + n(A) + "e^(-" + p + "t) + " + n(Bb) + "e^(-" + q + "t))u(t)"), "عند t = " + t0 + ": " + n(f)]);
    qq.dbg = { K: K, z: z, p: p, q: q, t0: t0, f: f }; return qq;
  });

  HW.add("ss-ft-sinc", SS, "ss-ch4-1", "Tutorial 3 · Q8", function (r) {
    var A = pick(r, [1, 2, 3, 4]), W = pick(r, [2, 5, 10]);
    return HW.num("أوجد " + m("x(0)") + " للإشارة التي تحويلها " + m("X(jω) = " + A + "  لـ |ω| < " + W + "،  و 0 خلاف ذلك") + ".", A * W / PI,
      [m("x(t) = (1/2π)∫_{−W}^{W} A e^(jωt)dω = (A/π)·sin(Wt)/t"), m("x(0) = AW/π = " + A + "·" + W + "/π = " + n(A * W / PI))]);
  });

  HW.add("ss-freq-resp", SS, "ss-ch4-6", "Tutorial 3 · Q6, Q11 · HW#3 · P5 · HW#4 · P7", function (r) {
    var v = ri(r, 0, 4);
    if (v <= 2) { var K = pick(r, [1, 2, 5, 10]), a = pick(r, [0.5, 1, 2, 4]), w = pick(r, [1, 2, 3, 5, 10]), H = C.div([K, 0], [a, w]);
      var base = "نظام استجابته الترددية " + m("H(jω) = " + (K === 1 ? "1" : K) + "/(" + n(a) + " + jω)") + ".";
      if (v === 0) return HW.num(base + " احسب المقدار " + m("|H(jω)|") + " عند " + m("ω = " + w) + ".", C.abs(H), [m("|H| = " + K + "/√(" + n(a * a) + " + " + w * w + ")") + " = " + n(C.abs(H))]);
      if (v === 1) return HW.num(base + " احسب زاوية " + m("H(jω)") + " (بالدرجات) عند " + m("ω = " + w) + ".", -Math.atan2(w, a) * 180 / PI, [m("∠H = −arctan(ω/" + n(a) + ") = −arctan(" + n(w / a) + ")") + " = " + n(-Math.atan2(w, a) * 180 / PI) + "°"]);
      var A = ri(r, 2, 8); return HW.num(base + " الدخل " + m("x(t) = " + A + "cos(" + w + "t)") + ". ما سعة الخرج في الحالة المستقرة؟", A * C.abs(H), ["السعة تتضاعف بمقدار " + m("|H(jω)|") + ": " + m(A + "·" + n(C.abs(H)) + " = " + n(A * C.abs(H)))]); }
    if (v === 3) { var K2 = pick(r, [1, 2, 3]), a2 = pick(r, [1 / 4, 1 / 3, 1 / 2, -1 / 2]), as = a2 === 1 / 4 ? "1/4" : a2 === 1 / 3 ? "1/3" : a2 === 1 / 2 ? "1/2" : "−1/2";
      return HW.num("نظام متقطع " + m("y[n] = " + K2 + "x[n] + (" + as + ")y[n−1]") + ". احسب كسب التيار المستمر " + m("H(e^(j0))") + ".", K2 / (1 - a2), [m("H(e^(jω)) = " + K2 + "/(1 − (" + as + ")e^(-jω))"), m("H(e^(j0)) = " + K2 + "/(1 − (" + as + ")) = " + n(K2 / (1 - a2)))]); }
    var a3 = pick(r, [0.25, 0.5, -0.5]), w3 = pick(r, [PI / 4, PI / 2, PI]), wl = { 0.7853981633974483: "π/4", 1.5707963267948966: "π/2", 3.141592653589793: "π" }[w3];
    var mag = 1 / Math.hypot(1 - a3 * Math.cos(w3), a3 * Math.sin(w3));
    return HW.num("نظام سببي " + m("y[n] − (" + n(a3) + ")y[n−1] = x[n]") + ". احسب " + m("|H(e^(jω))|") + " عند " + m("ω = " + wl) + " (أي سعة الخرج لدخل " + m("cos(" + wl + "·n)") + ").", mag,
      [m("H(e^(jω)) = 1/(1 − " + n(a3) + "e^(-jω))"), m("|H| = 1/√(1 − 2(" + n(a3) + ")cos ω + " + n(a3 * a3) + ")") + " = " + n(mag)]);
  });

  HW.add("ss-lti-out", SS, "ss-ch4-6", "HW#4 · P7 (iii) · Tutorial 5 · Q5", function (r) {
    var K = pick(r, [1, 2, 5, 10]), a = ri(r, 1, 4), b = a + ri(r, 1, 3), t0 = pick(r, [0.25, 0.5, 1, 2]), y = K * (Math.exp(-a * t0) - Math.exp(-b * t0)) / (b - a);
    return HW.num("نظام " + m("H(jω) = " + K + "/(" + a + " + jω)") + ". دخله " + m("x(t) = e^(-" + b + "t) u(t)") + ". احسب " + m("y(" + t0 + ")") + ".", y,
      [m("Y(jω) = H·X = " + K + "/((" + a + "+jω)(" + b + "+jω))"), "كسور جزئية ثم عكس التحويل: " + m("y(t) = " + K + "(e^(-" + a + "t) − e^(-" + b + "t))/(" + b + "−" + a + ")"), "عند t = " + t0 + ": " + n(y)]);
  });

  HW.add("ss-dtft", SS, "ss-ch4-3", "Tutorial 3 · Q12–Q13", function (r) {
    var wl = pick(r, [["π/2", PI / 2], ["π/3", PI / 3], ["π", PI]]);
    if (r() < 0.6) { var x = [pick(r, [1, 2, 3]), pick(r, [1, 2, -1]), pick(r, [-1, -2, 1]), pick(r, [-1, -2, 1])], X = [0, 0];
      x.forEach(function (v, i) { X = C.add(X, C.sc(v, C.exp(-wl[1] * i))); });
      return HW.num("أوجد " + m("|X(e^(jω))|") + " عند " + m("ω = " + wl[0]) + " للإشارة " + m("x[n] = " + x[0] + "δ[n] + " + x[1] + "δ[n−1] + " + x[2] + "δ[n−2] + " + x[3] + "δ[n−3]") + ".", C.abs(X) < 1e-9 ? 0 : C.abs(X),
        [m("X(e^(jω)) = Σ x[n]e^(-jωn) = " + x[0] + " + " + x[1] + "e^(-jω) + " + x[2] + "e^(-j2ω) + " + x[3] + "e^(-j3ω)"), "عند ω = " + wl[0] + " نجمع الأعداد المركبة ونأخذ المقدار: " + n(C.abs(X))]); }
    var a = pick(r, [0.5, 0.6, 0.8, 0.9, -0.5]), mag = a * a / Math.hypot(1 - a * Math.cos(wl[1]), a * Math.sin(wl[1]));
    return HW.num("أوجد " + m("|X(e^(jω))|") + " عند " + m("ω = " + wl[0]) + " للإشارة " + m("x[n] = (" + a + ")^n u[n−2]") + ".", mag,
      [m("X(e^(jω)) = a²e^(-j2ω)/(1 − ae^(-jω))") + " (إزاحة بمقدار 2 تضرب بـ " + m("e^(-j2ω)") + " وتحفظ المقدار)", m("|X| = a²/|1 − ae^(-jω)| = " + n(mag))]);
  });

  /* ================= Chapter 5 : Laplace ================= */
  HW.add("ss-lap-basic", SS, "ss-ch5-1", "Tutorial 5 · Q1 (9.2)", function (r) {
    var a = pick(r, [1, 2, 3, 5]), t0 = pick(r, [1, 2]), s0 = pick(r, [0, 1, 2]), X = Math.exp(-(s0 + a) * t0) / (s0 + a);
    return HW.num("إشارة " + m("x(t) = e^(-" + a + "t) u(t − " + t0 + ")") + ". احسب تحويل لابلاس " + m("X(s)") + " عند " + m("s = " + s0) + ".", X,
      [m("x(t) = e^(-" + a + t0 + ")·e^(-" + a + "(t−" + t0 + "))u(t−" + t0 + ")"), m("X(s) = e^(-" + a + t0 + ")e^(-" + t0 + "s)/(s+" + a + ")  ،  ROC: Re{s} > −" + a), "عند s = " + s0 + ": " + n(X)]);
  });

  function sfac(p) { return p < 0 ? "(s+" + (-p) + ")" : p === 0 ? "s" : "(s−" + p + ")"; }
  HW.add("ss-lap-roc-count", SS, "ss-ch5-2", "Tutorial 5 · Q2 (9.7)", function (r) {
    var cp = [{ b: 1, c: 1, re: -0.5 }, { b: 2, c: 2, re: -1 }, { b: -2, c: 2, re: 1 }, { b: 4, c: 5, re: -2 }], reals = u.shuffle([-3, -2, -1, 1, 2], r).slice(0, ri(r, 1, 3)), res = reals.slice(), den = reals.map(sfac).join("");
    if (r() < 0.6) { var P = pick(r, cp); den += "(s² " + (P.b < 0 ? "− " + (-P.b) : "+ " + P.b) + "s + " + P.c + ")"; res.push(P.re); }
    var uniq = res.filter(function (v, i) { return res.indexOf(v) === i; }).length;
    return HW.num("كم إشارة مختلفة (حسب منطقة التقارب) يمكن أن يكون تحويل لابلاس لها " + m("X(s) = (s−1)/(" + den + ")") + "؟", uniq + 1,
      ["كل منطقة تقارب هي شريط رأسي بين قطبين متتاليين (أو قبل أول قطب وبعد آخر قطب).", "الأجزاء الحقيقية المختلفة للأقطاب: " + uniq + "، فعدد المناطق = " + uniq + " + 1 = " + (uniq + 1)]);
  });

  HW.add("ss-lap-inverse", SS, "ss-ch5-4", "Tutorial 5 · Q4 (9.22)", function (r) {
    var pq = pick(r, [[1, 2], [1, 3], [2, 3], [2, 4], [3, 4], [1, 4], [2, 5]]), p = pq[0], q = pq[1], z = pick(r, [1, 2, 3, 4]);
    if (z === p || z === q) return null;
    var K = pick(r, [1, 2, 3]), A = K * (z - p) / (q - p), Bq = K * (z - q) / (p - q), roc = ri(r, 0, 2), t0, val, rocS, st;
    if (roc === 0) { rocS = "Re{s} > −" + p; t0 = pick(r, [0.5, 1]); val = A * Math.exp(-p * t0) + Bq * Math.exp(-q * t0); st = ["ROC على يمين القطبين ⇒ الإشارة سببية: " + m("x(t) = (" + n(A) + "e^(-" + p + "t) + " + n(Bq) + "e^(-" + q + "t))u(t)")]; }
    else if (roc === 1) { rocS = "Re{s} < −" + q; t0 = -pick(r, [0.5, 1]); val = -(A * Math.exp(-p * t0) + Bq * Math.exp(-q * t0)); st = ["ROC على يسار القطبين ⇒ الإشارة معاكسة السببية: " + m("x(t) = −(" + n(A) + "e^(-" + p + "t) + " + n(Bq) + "e^(-" + q + "t))u(−t)")]; }
    else { rocS = "−" + q + " < Re{s} < −" + p; t0 = pick(r, [-1, -0.5, 0.5, 1]); val = t0 > 0 ? Bq * Math.exp(-q * t0) : -A * Math.exp(-p * t0); st = ["ROC بين القطبين: القطب " + m("s = −" + q) + " على يسار المنطقة فحدّه يمين الزمن، والقطب " + m("s = −" + p) + " على يمينها فحدّه يسار الزمن:", m("x(t) = " + n(Bq) + "e^(-" + q + "t)u(t) − " + n(A) + "e^(-" + p + "t)u(−t)")]; }
    var qq = HW.num("أوجد " + m("x(t)") + " المقابلة لـ " + m("X(s) = " + kk(K) + "(s+" + z + ")/((s+" + p + ")(s+" + q + "))") + " مع منطقة التقارب " + m(rocS) + "، ثم احسب " + m("x(" + t0 + ")") + ".", val,
      ["كسور جزئية: " + m("A = " + n(A) + " (للقطب −" + p + ")،  B = " + n(Bq) + " (للقطب −" + q + ")")].concat(st).concat(["عند t = " + t0 + ": " + n(val)]));
    qq.dbg = { K: K, z: z, p: p, q: q, roc: roc, t0: t0, val: val }; return qq;
  });

  HW.add("ss-lap-sysfn", SS, "ss-ch5-5", "Tutorial 5 · Q6 (9.31)", function (r) {
    var a = ri(r, 1, 4), b = ri(r, 1, 4), kind = ri(r, 0, 2), lab = function (c2, s2) { return (c2 ? "سببي" : "غير سببي") + " و" + (s2 ? "مستقر" : "غير مستقر"); };
    var poles = [a, -b], roc, causal, stable;
    if (kind === 0) { roc = "Re{s} > " + a; causal = true; stable = false; }
    else if (kind === 1) { roc = "Re{s} < −" + b; causal = false; stable = false; }
    else { roc = "−" + b + " < Re{s} < " + a; causal = false; stable = true; }
    var H = "H(s) = 1/((s−" + a + ")(s+" + b + "))";
    return HW.mc("لنظام " + m(H) + " وكانت منطقة التقارب " + m(roc) + "، ما خصائصه؟", lab(causal, stable), [lab(!causal, stable), lab(causal, !stable), lab(!causal, !stable)],
      ["الأقطاب: " + m("s = " + a + " ،  s = −" + b), "السببية: ROC يمين أقصى قطب؟ " + (causal ? "نعم" : "لا"), "الاستقرار: ROC تحوي المحور التخيلي " + m("Re{s}=0") + "؟ " + (stable ? "نعم" : "لا")]);
  });

  HW.add("ss-lap-theorems", SS, "ss-ch5-3", "Laplace properties (initial / final value)", function (r) {
    var K = pick(r, [1, 2, 3, 6]), z = pick(r, [1, 2, 3]), p = pick(r, [1, 2, 3, 4]), init = r() < 0.5;
    return HW.num("إشارة سببية " + m("X(s) = " + K + "(s+" + z + ")/(s(s+" + p + "))") + ". " + (init ? "احسب القيمة الابتدائية " + m("x(0⁺)") + "." : "احسب القيمة النهائية " + m("x(∞)") + "."), init ? K : K * z / p,
      init ? ["نظرية القيمة الابتدائية: " + m("x(0⁺) = lim_{s→∞} sX(s) = lim " + K + "(s+" + z + ")/(s+" + p + ") = " + K)] : ["نظرية القيمة النهائية (القطب الوحيد على المحور هو s=0): " + m("x(∞) = lim_{s→0} sX(s) = " + K + "·" + z + "/" + p + " = " + n(K * z / p))]);
  });

  HW.add("ss-lap-uni", SS, "ss-ch5-6", "Unilateral Laplace with initial conditions", function (r) {
    var a = pick(r, [1, 2, 3, 4]), y0 = pick(r, [-2, -1, 1, 2, 3]), t0 = pick(r, [0.25, 0.5, 1]), y = y0 * Math.exp(-a * t0) + (1 - Math.exp(-a * t0)) / a;
    return HW.num("نظام " + m("dy/dt + " + a + "y = x(t)") + " والدخل " + m("x(t) = u(t)") + " والشرط الابتدائي " + m("y(0⁻) = " + y0) + ". احسب " + m("y(" + t0 + ")") + ".", y,
      [m("sY − y(0⁻) + " + a + "Y = 1/s  ⇒  Y = " + y0 + "/(s+" + a + ") + 1/(s(s+" + a + "))"), m("y(t) = " + y0 + "e^(-" + a + "t) + (1 − e^(-" + a + "t))/" + a), "عند t = " + t0 + ": " + n(y)]);
  });

  /* ================= Chapter 7 : sampling ================= */
  HW.add("ss-nyquist", SS, "ss-ch7-1", "Tutorial 7 · Q1, Q3, Q4 (7.1, 7.3, 7.4)", function (r) {
    var v = ri(r, 0, 3), U = "الجواب بوحدة " + m("π rad/s");
    if (v === 0) { var b = pick(r, [2, 4, 6, 8]) * 1000, a = b / 2;
      return HW.num("أوجد معدل نايكويست للإشارة " + m("x(t) = 1 + cos(" + a + "πt) + sin(" + b + "πt)") + ". " + U + " (مثلًا 8000 تعني " + m("8000π") + ").", 2 * b, ["أعلى تردد زاوي في الإشارة " + m("ω_max = " + b + "π"), m("ω_N = 2ω_max = " + 2 * b + "π")]); }
    if (v === 1) { var W = pick(r, [1, 2, 3, 4, 5]) * 1000, sq = r() < 0.5;
      return HW.num("إشارة " + m("x(t)") + " طيفها " + m("X(jω) = 0") + " لكل " + m("|ω| > " + W + "π") + ". أوجد معدل نايكويست للإشارة " + (sq ? m("x²(t)") : m("x(t)")) + ". " + U + ".", sq ? 4 * W : 2 * W,
        sq ? ["تربيع الإشارة = التفاف طيفها مع نفسه فيتضاعف عرض الحزمة إلى " + m(2 * W + "π"), "ω_N = 2·" + 2 * W + "π = " + 4 * W + "π"] : [m("ω_N = 2·" + W + "π = " + 2 * W + "π")]); }
    if (v === 2) { var W2 = pick(r, [1, 2, 3, 4]) * 1000, wc = pick(r, [1, 2, 3, 5]) * 1000;
      return HW.num("إشارة " + m("x(t)") + " عرض حزمتها " + m("W = " + W2 + "π rad/s") + ". أوجد معدل نايكويست للإشارة " + m("x(t)cos(" + wc + "πt)") + ". " + U + ".", 2 * (W2 + wc),
        ["الضرب في جيب التمام يزيح الطيف ± " + m(wc + "π") + " فتصبح أعلى قيمة " + m((W2 + wc) + "π"), m("ω_N = 2(" + W2 + " + " + wc + ")π = " + 2 * (W2 + wc) + "π")]); }
    var s = pick(r, [6, 8, 10, 12, 20]) * 1000;
    return HW.num("إشارة حقيقية تتحدد بشكل وحيد بعيناتها عند " + m("ω_s = " + s + "π") + ". أصغر قيمة " + m("ω") + " بعدها (بوحدة " + m("π") + ") يُضمن أن " + m("X(jω) = 0") + "؟", s / 2, [m("ω_s > 2W  ⇒  W < ω_s/2 = " + s / 2 + "π"), "فالطيف صفر لكل " + m("|ω| > " + s / 2 + "π")]);
  });

  function sci(x) { var e = Math.floor(Math.log10(x)), mm = x / Math.pow(10, e); return n(+mm.toPrecision(3)) + " × 10^" + e + " s"; }
  HW.add("ss-recover", SS, "ss-ch7-1", "Tutorial 7 · Q2 (7.2)", function (r) {
    var c = pick(r, [500, 1000, 2000, 4000]), Tmax = 1 / c;
    var ok = Tmax * pick(r, [0.2, 0.5, 0.8]), bad = [pick(r, [1.2, 1.5]), pick(r, [2, 3]), pick(r, [4, 5])].map(function (k) { return sci(Tmax * k); });
    return HW.mc("مرشح تمرير منخفض مثالي بتردد قطع " + m("ω_c = " + c + "π rad/s") + " يعطي الإشارة " + m("x(t)") + ". أي فترة أخذ عينات " + m("T") + " تضمن استرجاع " + m("x(t)") + "؟", sci(ok), bad,
      [m("ω_s = 2π/T > 2ω_c = " + 2 * c + "π"), "أي " + m("T < 1/" + c + " = " + sci(Tmax)), "والخيار الصحيح أصغر من هذا الحد."]);
  });

  HW.add("ss-alias", SS, "ss-ch7-3", "Sampling theory: aliasing", function (r) {
    var fs = pick(r, [8, 10, 12, 20, 40]), f0 = fs * pick(r, [0.6, 0.7, 0.8, 1.2, 1.3, 1.7, 1.8, 2.2]), k = Math.round(f0 / fs), fa = Math.abs(f0 - k * fs);
    return HW.num("إشارة جيبية ترددها " + m(n(f0) + " kHz") + " أُخذت عيناتها بتردد " + m(fs + " kHz") + ". ما التردد الظاهر (بعد التداخل الطيفي) بالـ kHz؟", fa,
      ["التردد الظاهر = أقرب انعكاس إلى المجال " + m("[0, fs/2]") + ": " + m("|f₀ − k·fs|") + " حيث k أقرب عدد صحيح لـ " + m("f₀/fs"), m("|" + n(f0) + " − " + k + "·" + fs + "| = " + n(fa) + " kHz")]);
  });
})(typeof window !== "undefined" ? window : globalThis);
