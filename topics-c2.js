/* CircuitVision — topic generators for Circuits 2 (chapters 7 to 13).
   See topics.js for the problem format. */
(function (root) {
  "use strict";
  var CV = root.CV, TP = CV.topics, H = TP.h, def = TP.def;
  var L = H.L, EQ = H.EQ, E = H.E, N = H.N, A = H.A, W = H.W, PH = H.PH, CHOICE = H.CHOICE, fmt = H.fmt, eng = H.eng, Cx = H.Cx, fx = H.fx, svg = H.svg, par = H.par, D2R = H.D2R, norm180 = H.norm180;
  var S = function (s) { return "<sub>" + s + "</sub>"; };
  var SQ3 = Math.sqrt(3);
  var dot = function (x, y) { return "<circle class='jd' cx='" + x + "' cy='" + y + "' r='3.6'/>"; };

  /* ================= 7. Inductance and Capacitance ================= */
  var LS = [1, 2, 5, 10, 20, 50, 100].map(function (x) { return x * 1e-3; }).concat([0.5, 1, 2]);
  def("c2-lc", "ind-vi", 1, "جهد الملف", function (R) {
    var Lh = R.pick(LS);
    if (R.chance()) {
      var dI = R.pick([1, 2, 4, 5]), dt = R.pick([1, 2, 5, 10]) * 1e-3, v = Lh * dI / dt;
      return { html: "يزداد تيار ملف " + E(Lh, "H") + " خطيًا من 0 إلى " + N(dI, "A") + " خلال " + E(dt, "s") + ". أوجد الجهد على الملف خلال هذه الفترة.", sym: "v =", ans: A(v, "V"), steps: [EQ("di/dt = " + dI + " / " + fmt(dt) + " = " + fmt(dI / dt) + " A/s"), EQ("v = L·di/dt = " + fmt(Lh) + " × " + fmt(dI / dt) + " = " + fmt(v) + " V")], hints: ["جهد الملف يتناسب مع معدل تغير التيار: " + L("v = L di/dt") + "."], wrong: [W(Lh * dI, "formula", "ضربت الحث في التغير في التيار دون القسمة على الزمن. المطلوب " + L("L·(di/dt)") + ".")] };
    }
    var Im = R.pick([0.5, 1, 2, 5]), f = R.pick([50, 60, 100, 1000]), w = 2 * Math.PI * f, vp = w * Lh * Im;
    return { html: "تيار " + L("i(t) = " + Im + " sin(2π·" + f + "·t) A") + " يمر في ملف " + E(Lh, "H") + ". أوجد القيمة العظمى لجهد الملف.", sym: "Vmax =", ans: A(vp, "V"), steps: [EQ("v = L·di/dt = ωL·I_m cos(ωt)"), EQ("V_max = ωL·I_m = " + fmt(w) + " × " + fmt(Lh) + " × " + Im + " = " + fmt(vp) + " V")], hints: ["مشتقة " + L("sin(ωt)") + " هي " + L("ω cos(ωt)") + " فتظهر " + L("ω") + " في النتيجة."], wrong: [W(Lh * Im, "conceptual", "نسيت أن مشتقة الجيب تضرب في " + L("ω = 2πf") + ".")] };
  });

  var CS = [0.1, 0.5, 1, 2.2, 4.7, 10, 100].map(function (x) { return x * 1e-6; });
  def("c2-lc", "cap-iv", 1, "تيار المكثف", function (R) {
    var C = R.pick(CS);
    if (R.chance()) {
      var dV = R.pick([2, 5, 10, 20]), dt = R.pick([1, 2, 5, 10]) * 1e-3, i = C * dV / dt;
      return { html: "يزداد جهد مكثف " + E(C, "F") + " خطيًا من 0 إلى " + N(dV, "V") + " خلال " + E(dt, "s") + ". أوجد التيار المار فيه.", sym: "i =", ans: A(i, "A", "mA"), steps: [EQ("dv/dt = " + dV + " / " + fmt(dt) + " = " + fmt(dV / dt) + " V/s"), EQ("i = C·dv/dt = " + fmt(C) + " × " + fmt(dV / dt) + " = " + fmt(i * 1e3) + " mA")], hints: ["تيار المكثف يتناسب مع معدل تغير الجهد: " + L("i = C dv/dt") + "."], wrong: [W(C * dV, "formula", "ضربت السعة في تغير الجهد دون القسمة على الزمن. " + L("i = C·dv/dt") + ".")] };
    }
    var Vm = R.pick([5, 10, 12, 24]), f = R.pick([50, 60, 100, 1000]), w = 2 * Math.PI * f, ip = w * C * Vm;
    return { html: "جهد " + L("v(t) = " + Vm + " sin(2π·" + f + "·t) V") + " على مكثف " + E(C, "F") + ". أوجد القيمة العظمى لتياره.", sym: "Imax =", ans: A(ip, "A", "mA"), steps: [EQ("i = C·dv/dt = ωC·V_m cos(ωt)"), EQ("I_max = ωC·V_m = " + fmt(w) + " × " + fmt(C) + " × " + Vm + " = " + fmt(ip * 1e3) + " mA")], hints: ["مشتقة " + L("sin(ωt)") + " هي " + L("ω cos(ωt)") + "."], wrong: [W(C * Vm, "conceptual", "نسيت " + L("ω = 2πf") + " الذي يظهر عند اشتقاق الجيب.")] };
  });

  def("c2-lc", "ind-exp", 2, "جهد الملف مع تيار أسي", function (R) {
    var Lh = R.pick([0.1, 0.2, 0.5, 1]), I0 = R.pick([2, 5, 10]), tau = R.pick([0.1, 0.2, 0.5]), k = R.pick([0, 1, 2]), t = k * tau, v = -Lh * I0 / tau * Math.exp(-k);
    return { html: "تيار ملف " + E(Lh, "H") + " هو " + L("i(t) = " + I0 + " e^(−t/" + tau + ") A") + ". أوجد جهد الملف عند " + L("t = " + fmt(t) + " s") + " (بقطبية اصطلاح الإشارة المنفعلة).", sym: "v =", ans: A(v, "V"), steps: [EQ("di/dt = −(" + I0 + "/" + tau + ") e^(−t/" + tau + ")"), EQ("v = L·di/dt = " + fmt(v) + " V")], hints: ["اشتق التيار بالنسبة للزمن ثم اضرب في " + L("L") + ". مشتقة " + L("e^(−t/τ)") + " هي " + L("−(1/τ)e^(−t/τ)") + "."], wrong: [W(-v, "sign", "الإشارة سالبة لأن التيار متناقص: " + L("di/dt < 0") + ".")] };
  });

  def("c2-lc", "lc-energy", 1, "الطاقة المخزنة", function (R) {
    if (R.chance()) { var Lh = R.pick(LS), i = R.pick([0.5, 1, 2, 3, 5]), w = 0.5 * Lh * i * i; return { html: "ملف " + E(Lh, "H") + " يمر فيه تيار " + N(i, "A") + ". أوجد الطاقة المخزنة في مجاله المغناطيسي.", sym: "w =", ans: A(w, "J", "mJ"), steps: [EQ("w = ½ L i² = ½ × " + fmt(Lh) + " × " + i + "² = " + fmt(w * 1e3) + " mJ")], hints: ["طاقة الملف " + L("w = ½Li²") + "."], wrong: [W(Lh * i * i, "formula", "نسيت العامل ½. " + L("w = ½Li²") + ".")] }; }
    var C = R.pick(CS), v = R.pick([5, 10, 12, 24, 50, 100]), w2 = 0.5 * C * v * v; return { html: "مكثف " + E(C, "F") + " مشحون إلى " + N(v, "V") + ". أوجد الطاقة المخزنة في مجاله الكهربائي.", sym: "w =", ans: A(w2, "J", "mJ"), steps: [EQ("w = ½ C v² = ½ × " + fmt(C) + " × " + v + "² = " + fmt(w2 * 1e3) + " mJ")], hints: ["طاقة المكثف " + L("w = ½Cv²") + "."], wrong: [W(C * v * v, "formula", "نسيت العامل ½. " + L("w = ½Cv²") + "."), W(0.5 * C * v, "formula", "نسيت تربيع الجهد. " + L("w = ½Cv²") + ".")] };
  });

  def("c2-lc", "lc-integral", 3, "التيار أو الجهد بالتكامل", function (R) {
    if (R.chance()) { var Lh = R.pick([0.1, 0.2, 0.5, 1]), V = R.pick([2, 5, 10]), T = R.pick([0.1, 0.2, 0.5]), i0 = R.pick([0, 1, 2]), i = i0 + V * T / Lh; return { html: "جهد ثابت " + N(V, "V") + " يُطبَّق على ملف " + E(Lh, "H") + " خلال " + E(T, "s") + "، والتيار الابتدائي " + N(i0, "A") + ". أوجد التيار في نهاية الفترة.", sym: "i =", ans: A(i, "A"), steps: [EQ("i(T) = i(0) + (1/L)∫v dt = " + i0 + " + (" + V + " × " + T + ") / " + Lh + " = " + fmt(i) + " A")], hints: ["التيار في الملف يتجمع مع الزمن: " + L("i(t) = i(0) + (1/L)∫v dt") + "."], wrong: [W(i0 + V * T, "formula", "نسيت القسمة على " + L("L") + ". " + L("i = i₀ + (1/L)∫v dt") + ".")] }; }
    var C = R.pick([1, 2, 5, 10]) * 1e-6, I = R.pick([1, 2, 5]) * 1e-3, T2 = R.pick([1, 2, 5, 10]) * 1e-3, v0 = R.pick([0, 2, 5]), v = v0 + I * T2 / C;
    return { html: "تيار ثابت " + E(I, "A") + " يشحن مكثف " + E(C, "F") + " خلال " + E(T2, "s") + "، والجهد الابتدائي " + N(v0, "V") + ". أوجد الجهد في نهاية الفترة.", sym: "v =", ans: A(v, "V"), steps: [EQ("v(T) = v(0) + (1/C)∫i dt = " + v0 + " + (" + fmt(I) + " × " + fmt(T2) + ") / " + fmt(C) + " = " + fmt(v) + " V")], hints: ["جهد المكثف " + L("v(t) = v(0) + (1/C)∫i dt") + "."], wrong: [W(v0 + I * T2, "formula", "نسيت القسمة على " + L("C") + ". " + L("v = v₀ + (1/C)∫i dt") + ".")] };
  });

  def("c2-lc", "lc-series-parallel", 1, "التوالي والتوازي في L و C", function (R) {
    var ind = R.chance(), x = ind ? [R.pick([10, 20, 30, 60]), R.pick([10, 20, 30, 60]), R.pick([5, 10, 15, 40])] : [R.pick([2, 4, 6, 12]), R.pick([3, 6, 12]), R.pick([1, 2, 4])], k = R.pick([0, 1]), u = ind ? "mH" : "µF", unit = ind ? 1e-3 : 1e-6;
    // inductors: series add, parallel product/sum.  capacitors: parallel add, series product/sum.
    var ser = function (a, b) { return ind ? a + b : par(a, b); }, pr = function (a, b) { return ind ? par(a, b) : a + b; };
    var nm = ind ? "L" : "C", v, d;
    if (k === 0) { v = ser(pr(x[0], x[1]), x[2]); d = nm + "₁ على التوازي مع " + nm + "₂، وهذه المجموعة على التوالي مع " + nm + "₃"; }
    else { v = pr(ser(x[0], x[1]), x[2]); d = nm + "₁ على التوالي مع " + nm + "₂، وهذه المجموعة على التوازي مع " + nm + "₃"; }
    return { html: "أوجد المكافئ " + L(nm + "_eq") + " لشبكة فيها " + d + ": " + L(nm + "₁ = " + x[0] + " " + u) + " و " + L(nm + "₂ = " + x[1] + " " + u) + " و " + L(nm + "₃ = " + x[2] + " " + u) + ".", sym: nm + "eq =", ans: A(v * unit, ind ? "H" : "F", u), steps: [ind ? "الملفات تتصرف كالمقاومات: التوالي يجمع، والتوازي " + L("L₁L₂/(L₁+L₂)") + "." : "المكثفات عكس المقاومات: التوازي يجمع، والتوالي " + L("C₁C₂/(C₁+C₂)") + ".", EQ(nm + "_eq = " + fmt(v) + " " + u)], hints: [ind ? "الملفات تُجمع كالمقاومات." : "المكثفات: التوازي يجمع، والتوالي كالمقاومات على التوازي."], wrong: [W((x[0] + x[1] + x[2]) * unit, "conceptual", "جمعت القيم كلها. راعِ أي المجموعات على التوالي وأيها على التوازي.")] };
  });

  def("c2-lc", "dc-steady", 2, "الملف والمكثف في الحالة المستقرة DC", function (R) {
    var V = R.pick([12, 24, 36, 48]), r1 = R.pick([2, 4, 6, 8]), r2 = R.pick([4, 6, 12]);
    if (R.chance()) { var vC = V * r2 / (r1 + r2); return { html: "مصدر مستمر " + N(V, "V") + " يغذّي " + L("R₁ = " + r1 + " Ω") + " على التوالي مع " + L("R₂ = " + r2 + " Ω") + "، ومكثف موصول على التوازي مع " + Rn(2) + ". بعد زمن طويل من التوصيل، ما جهد المكثف؟", sym: "vC =", ans: A(vC, "V"), steps: ["في الحالة المستقرة DC يتصرف المكثف كدائرة مفتوحة فلا يمر فيه تيار.", EQ("v_C = V·R₂/(R₁+R₂) = " + fmt(vC) + " V")], hints: ["المكثف في DC المستقر دائرة مفتوحة: احذفه وحل الدائرة المتبقية."], wrong: [W(V, "conceptual", "هذا جهد المصدر. المكثف يوازي " + Rn(2) + " فجهده جهدها (جزء من المصدر).")] }; }
    var iL = V / r1; return { html: "مصدر مستمر " + N(V, "V") + " يغذّي " + L("R₁ = " + r1 + " Ω") + " على التوالي مع مجموعة تتكون من ملف موصول على التوازي مع " + L("R₂ = " + r2 + " Ω") + ". بعد زمن طويل من التوصيل، ما تيار الملف؟", sym: "iL =", ans: A(iL, "A"), steps: ["في الحالة المستقرة DC يتصرف الملف كسلك (قصر)، فيقصر " + Rn(2) + ".", EQ("i_L = V / R₁ = " + V + " / " + r1 + " = " + fmt(iL) + " A")], hints: ["الملف في DC المستقر سلك: يقصر المقاومة الموازية له."], wrong: [W(V / (r1 + r2), "conceptual", "جمعت المقاومتين. الملف سلك في DC فيقصر " + Rn(2) + " ولا يمر تيار فيها.")] };
    function Rn(n) { return L("R" + S(n)); }
  });

  /* ================= 8. Coupled coils and transformers ================= */
  function figCoils(dotTop2) {
    return svg(340, 200, fx.w("M100 50V70") + fx.ind(100, 70, 90) + fx.w("M100 130V150") + fx.w("M240 50V70") + fx.ind(240, 70, 90) + fx.w("M240 130V150") + dot(80, 76) + dot(260, dotTop2 ? 76 : 124) + fx.arrow(60, 52, 0, "i₁", 74, 40).replace("M0 0h26", "M0 0h26") + fx.tx(150, 104, "M", "acc") + fx.tx(300, 60, "+", "sg") + fx.tx(300, 150, "−", "sg") + fx.tx(322, 106, "v₂", "acc") + fx.tx(100, 180, "ملف 1") + fx.tx(240, 180, "ملف 2"));
  }
  def("c2-coupled", "mutual-v", 2, "الجهد المتبادل", function (R) {
    var M = R.pick([2, 5, 10, 20, 50]) * 1e-3, dI = R.pick([1, 2, 4, 5]), dt = R.pick([1, 2, 5, 10]) * 1e-3, same = R.chance(), v = (same ? 1 : -1) * M * dI / dt;
    return { fig: figCoils(same), html: "ملفان مقترنان حثهما المتبادل " + E(M, "H") + ". يزداد " + L("i₁") + " خطيًا من 0 إلى " + N(dI, "A") + " خلال " + E(dt, "s") + " ويدخل من الطرف المنقّط للملف 1، والملف 2 مفتوح. قطبية " + L("v₂") + " المرسومة موجبة في الأعلى، والنقطة على الملف 2 " + (same ? "<b>في الأعلى</b>" : "<b>في الأسفل</b>") + ". أوجد " + L("v₂") + " (بإشارتها).", sym: "v₂ =", ans: A(v, "V"),
      steps: [same ? "التيار يدخل الطرف المنقّط في ملف 1 والقطبية + عند الطرف المنقّط في ملف 2: الإشارة <b>موجبة</b>." : "القطبية + عند الطرف <b>غير</b> المنقّط في ملف 2: الإشارة <b>سالبة</b>.", EQ("v₂ = " + (same ? "+" : "−") + "M·di₁/dt = " + (same ? "" : "−") + fmt(M) + " × " + fmt(dI / dt) + " = " + fmt(v) + " V")], hints: ["قاعدة النقطة: التيار الداخل إلى الطرف المنقّط في ملف يولّد في الملف الآخر جهدًا موجبًا عند طرفه المنقّط."], wrong: [W(-v, "sign", "الإشارة معكوسة. طبّق قاعدة النقطة: " + (same ? "القطبية + عند الطرف المنقّط تعني إشارة موجبة." : "القطبية + عند الطرف غير المنقّط تعني إشارة سالبة."))] };
  });

  var KSETS = [[40, 10, 20], [20, 5, 10], [80, 20, 40], [45, 5, 15], [27, 3, 9], [50, 2, 10]];
  def("c2-coupled", "coupling-k", 1, "معامل الاقتران", function (R) {
    var s = R.pick(KSETS), k = R.pick([0.25, 0.5, 0.6, 0.8]), M = k * s[2];
    if (R.chance()) return { html: "ملفان " + L("L₁ = " + s[0] + " mH") + " و " + L("L₂ = " + s[1] + " mH") + " وحثهما المتبادل " + L("M = " + fmt(M) + " mH") + ". أوجد معامل الاقتران " + L("k") + ".", sym: "k =", ans: A(k, "none"), steps: [EQ("k = M / √(L₁L₂) = " + fmt(M) + " / √(" + s[0] + " × " + s[1] + ") = " + fmt(k))], hints: [L("k = M/√(L₁L₂)") + " وقيمته بين 0 و 1."], wrong: [W(M / (s[0] + s[1]), "formula", "قسمت على مجموع الحثين. الصيغة الصحيحة تستخدم الجذر التربيعي لحاصل ضربهما.")] };
    return { html: "ملفان " + L("L₁ = " + s[0] + " mH") + " و " + L("L₂ = " + s[1] + " mH") + " ومعامل اقترانهما " + L("k = " + k) + ". أوجد الحث المتبادل " + L("M") + ".", sym: "M =", ans: A(M * 1e-3, "H", "mH"), steps: [EQ("M = k√(L₁L₂) = " + k + " × √(" + s[0] + " × " + s[1] + ") = " + fmt(M) + " mH")], hints: [L("M = k√(L₁L₂)") + "."], wrong: [W(k * (s[0] + s[1]) * 1e-3, "formula", "جمعت الحثين. الصيغة تستخدم الجذر التربيعي لحاصل ضربهما.")] };
  });

  def("c2-coupled", "coupled-energy", 2, "طاقة الملفات المقترنة", function (R) {
    var s = R.pick(KSETS), L1 = s[0] * 1e-3, L2 = s[1] * 1e-3, k = R.pick([0.5, 0.8]), M = k * s[2] * 1e-3, i1 = R.pick([1, 2, 3]), i2 = R.pick([1, 2, 4]), add = R.chance();
    var w = 0.5 * L1 * i1 * i1 + 0.5 * L2 * i2 * i2 + (add ? 1 : -1) * M * i1 * i2;
    return { html: "ملفان مقترنان " + L("L₁ = " + s[0] + " mH") + " و " + L("L₂ = " + s[1] + " mH") + " و " + L("M = " + fmt(M * 1e3) + " mH") + ". التياران " + L("i₁ = " + i1 + " A") + " و " + L("i₂ = " + i2 + " A") + " " + (add ? "يدخلان كلاهما من الطرفين المنقّطين." : "أحدهما يدخل الطرف المنقّط والآخر يدخل الطرف غير المنقّط.") + " أوجد الطاقة المخزنة الكلية.", sym: "w =", ans: A(w, "J", "mJ"), steps: [EQ("w = ½L₁i₁² + ½L₂i₂² " + (add ? "+" : "−") + " M·i₁·i₂ = " + fmt(w * 1e3) + " mJ")], hints: ["طاقة الملفين مع حد التقارن: " + L("±M i₁ i₂") + ". الإشارة + إذا دخل التياران الطرفين المنقّطين معًا أو خرجا معًا."], wrong: [W(0.5 * L1 * i1 * i1 + 0.5 * L2 * i2 * i2, "conceptual", "أهملت حد الاقتران " + L("±M i₁ i₂") + ".")] };
  });

  function figXfmr() {
    return svg(380, 210, fx.acs(46, 105, "V" + S("1"), 18, 109) + fx.w("M46 89V45H130V70") + fx.ind(130, 70, 90) + fx.w("M130 130V165H46V121") + "<path d='M168 62V138M176 62V138'/>" + fx.ind(214, 70, 90) + fx.w("M214 70V45H300V65") + fx.res(300, 65, 90, "Z" + S("L"), 336, 104) + fx.w("M300 135V165H214V130") + fx.tx(130, 190, "N₁") + fx.tx(214, 190, "N₂") + fx.arrow(76, 45, 0, "I₁", 90, 33));
  }
  def("c2-coupled", "ideal-xfmr", 1, "المحول المثالي", function (R) {
    var n1 = R.pick([1, 2, 5, 10]), n2 = R.pick([2, 5, 10, 20, 50]), V1 = R.pick([12, 24, 120, 220]), I1 = R.pick([1, 2, 5, 10]), ask = R.pick(["V2", "I2", "P"]), n = n2 / n1;
    if (n === 1) return null;
    var base = "محول مثالي عدد لفات الابتدائي " + L("N₁ = " + n1) + " والثانوي " + L("N₂ = " + n2) + ". جهد الابتدائي " + N(V1, "V") + " (rms) وتياره " + N(I1, "A") + ". ";
    if (ask === "V2") return { fig: figXfmr(), html: base + "أوجد جهد الثانوي.", sym: "V2 =", ans: A(V1 * n, "V"), steps: [EQ("V₂ = V₁·N₂/N₁ = " + V1 + " × " + n2 + "/" + n1 + " = " + fmt(V1 * n) + " V")], hints: ["الجهود تتناسب مع عدد اللفات: " + L("V₂/V₁ = N₂/N₁") + "."], wrong: [W(V1 / n, "conceptual", "قلبت النسبة. الجهد الأعلى في الملف الأكثر لفات: " + L("V₂ = V₁ N₂/N₁") + ".")] };
    if (ask === "I2") return { fig: figXfmr(), html: base + "أوجد تيار الثانوي.", sym: "I2 =", ans: A(I1 / n, "A"), steps: [EQ("I₂ = I₁·N₁/N₂ = " + I1 + " × " + n1 + "/" + n2 + " = " + fmt(I1 / n) + " A")], hints: ["التيارات تتناسب عكسيًا مع عدد اللفات: " + L("I₂/I₁ = N₁/N₂") + "."], wrong: [W(I1 * n, "conceptual", "التيارات عكس الجهود في المحول المثالي: الجهد الأعلى يقابله تيار أقل.")] };
    return { fig: figXfmr(), html: base + "ما القدرة التي يسلمها الثانوي للحمل (المحول مثالي)؟", sym: "P2 =", ans: A(V1 * I1, "W", "W"), steps: ["المحول المثالي لا يستهلك قدرة: " + EQ("P₂ = P₁ = V₁I₁ = " + V1 + " × " + I1 + " = " + fmt(V1 * I1) + " W") + " (بفرض الحمل مقاوميًا)."], hints: ["القدرة الداخلة = القدرة الخارجة في المحول المثالي."], wrong: [W(V1 * I1 * n, "conceptual", "القدرة لا تتضاعف. الجهد يزيد والتيار يقل بنفس النسبة فتبقى القدرة ثابتة.")] };
  });

  def("c2-coupled", "ideal-reflect", 2, "الممانعة المنعكسة والمواءمة", function (R) {
    var a = R.pick([2, 3, 4, 5, 10]), RL = R.pick([4, 8, 16, 50]), Rs = a * a * RL, ask = R.chance();
    return ask ? { fig: figXfmr(), html: "محول مثالي نسبة لفاته " + L("N₁:N₂ = " + a + ":1") + " وحمله على الثانوي " + N(RL, "Ω") + ". ما المقاومة التي يراها المصدر عند الابتدائي؟", sym: "Rin =", ans: A(Rs, "Ohm"), steps: [EQ("R_in = (N₁/N₂)² · R_L = " + a + "² × " + RL + " = " + fmt(Rs) + " Ω")], hints: ["الحمل ينعكس على الابتدائي مضروبًا في مربع نسبة اللفات " + L("(N₁/N₂)²") + "."], wrong: [W(RL / (a * a), "conceptual", "قلبت النسبة. الابتدائي ذو اللفات الأكثر يرى مقاومة أكبر: " + L("R_in = (N₁/N₂)² R_L") + ".")] }
      : { fig: figXfmr(), html: "مصدر مقاومته الداخلية " + N(Rs, "Ω") + " يغذّي حملًا " + N(RL, "Ω") + " عبر محول مثالي. ما نسبة اللفات " + L("a = N₁/N₂") + " التي تجعل المحول يطابق الحمل مع المصدر (لنقل أقصى قدرة)؟", sym: "a =", ans: A(a, "none"), steps: [EQ("a²·R_L = R_s → a = √(R_s / R_L) = √(" + Rs + " / " + RL + ") = " + a)], hints: ["للمواءمة تُجعل المقاومة المنعكسة على الابتدائي مساوية لمقاومة المصدر: " + L("a²R_L = R_s") + "."], wrong: [W(Rs / RL, "formula", "نسيت الجذر التربيعي. النسبة " + L("a = √(R_s/R_L)") + ".")] };
  });

  def("c2-coupled", "linear-xfmr", 3, "المحول الخطي (الممانعة المنعكسة)", function (R) {
    var s = R.pick([[40, 10, 20], [20, 5, 10], [80, 20, 40]]), k = R.pick([0.5, 0.6, 0.8]), w = 1000, L1 = s[0] * 1e-3, L2 = s[1] * 1e-3, M = k * s[2] * 1e-3, R1 = R.pick([2, 5, 10]), R2 = R.pick([2, 5, 10]), ZL = R.pick([10, 20, 30]);
    var Z22 = Cx.c(R2 + ZL, w * L2), Zr = Cx.div(Cx.c(w * w * M * M, 0), Z22), Zin = Cx.add(Cx.c(R1, w * L1), Zr);
    return { chk: { kind: "linx", R1: R1, R2: R2, L1: L1, L2: L2, M: M, ZL: ZL, w: w }, html: "محول خطي: " + L("R₁ = " + R1 + " Ω") + " و " + L("L₁ = " + s[0] + " mH") + " و " + L("R₂ = " + R2 + " Ω") + " و " + L("L₂ = " + s[1] + " mH") + " و " + L("M = " + fmt(M * 1e3) + " mH") + "، والحمل على الثانوي مقاومة " + N(ZL, "Ω") + "، والتردد " + L("ω = 1000 rad/s") + ". أوجد الممانعة التي يراها المصدر عند الابتدائي " + L("Z_in") + ".", sym: "Zin =", ans: PH(Zin.re, Zin.im, "Ohm"),
      steps: [EQ("Z₂₂ = R₂ + Z_L + jωL₂ = " + Cx.rect(Z22, "Ω")), EQ("Z_r = (ωM)² / Z₂₂ = " + Cx.rect(Zr, "Ω")), EQ("Z_in = R₁ + jωL₁ + Z_r = " + Cx.rect(Zin, "Ω") + " = " + Cx.polar(Zin, "Ω"))], hints: ["الممانعة المنعكسة من الثانوي: " + L("Z_r = (ωM)² / (R₂ + Z_L + jωL₂)") + " وتُضاف إلى ممانعة الابتدائي الذاتية."], wrong: [W(Cx.c(R1, w * L1), "conceptual", "أخذت ممانعة الابتدائي وحدها وأهملت الممانعة المنعكسة من الثانوي.")] };
  });

  /* ================= 9. First-order RL and RC circuits ================= */
  function figFirst(kind, label) {
    var el = kind === "RC" ? fx.cap(300, 65, 90, "C", 330, 104) : fx.ind(300, 65, 90, "L", 330, 104);
    return svg(380, 200, fx.vs(60, 100, "V" + S("s")) + fx.w("M60 84V40H100") + "<circle cx='100' cy='40' r='3'/>" + fx.w("M100 40l32-17") + "<circle cx='140' cy='40' r='3'/>" + fx.w("M140 40H165") + fx.res(165, 40, 0, "R", 200, 24) + fx.w("M235 40H300V65") + el + fx.w("M300 125V160H60V116") + fx.tx(124, 14, label || "t = 0"));
  }
  def("c2-first-order", "tau", 1, "ثابت الزمن", function (R) {
    var rc = R.chance();
    if (rc) { var Rr = R.pick([1, 2, 5, 10, 20, 100]) * 1e3, C = R.pick([0.1, 0.5, 1, 2, 10]) * 1e-6, t = Rr * C; return { fig: figFirst("RC"), html: "في دائرة RC: " + L("R = " + eng(Rr, "Ω")) + " و " + L("C = " + eng(C, "F")) + ". أوجد ثابت الزمن.", sym: "τ =", ans: A(t, "s", "ms"), steps: [EQ("τ = RC = " + Rr + " × " + fmt(C) + " = " + fmt(t * 1e3) + " ms")], hints: [L("τ = RC") + " لدائرة RC."], wrong: [W(Rr / C, "formula", "قسمت بدل الضرب. " + L("τ = RC") + ".")] }; }
    var Rr2 = R.pick([5, 10, 20, 50, 100]), Lh = R.pick([10, 20, 50, 100, 500]) * 1e-3, t2 = Lh / Rr2; return { fig: figFirst("RL"), html: "في دائرة RL: " + L("R = " + Rr2 + " Ω") + " و " + L("L = " + eng(Lh, "H")) + ". أوجد ثابت الزمن.", sym: "τ =", ans: A(t2, "s", "ms"), steps: [EQ("τ = L/R = " + fmt(Lh) + " / " + Rr2 + " = " + fmt(t2 * 1e3) + " ms")], hints: [L("τ = L/R") + " لدائرة RL."], wrong: [W(Lh * Rr2, "formula", "ضربت بدل القسمة. " + L("τ = L/R") + ".")] };
  });

  def("c2-first-order", "tau-eq", 2, "ثابت الزمن بمقاومة مكافئة", function (R) {
    var r1 = R.pick([2, 4, 6, 10]) * 1e3, r2 = R.pick([6, 12, 20]) * 1e3, r3 = R.pick([6, 12, 30]) * 1e3, C = R.pick([0.1, 0.5, 1, 2]) * 1e-6, Req = r1 + par(r2, r3), t = Req * C;
    return { chk: { kind: "taueq", r1: r1, r2: r2, r3: r3, C: C }, html: "بعد فتح المفتاح يرى مكثف " + E(C, "F") + " المقاومة " + L("R₁ = " + eng(r1, "Ω")) + " على التوالي مع المجموعة المتوازية " + L("R₂ = " + eng(r2, "Ω")) + " و " + L("R₃ = " + eng(r3, "Ω")) + ". أوجد ثابت زمن التفريغ.", sym: "τ =", ans: A(t, "s", "ms"), steps: [EQ("R_eq = R₁ + R₂‖R₃ = " + fmt(Req) + " Ω"), EQ("τ = R_eq·C = " + fmt(t * 1e3) + " ms")], hints: ["ثابت الزمن يستخدم المقاومة المكافئة التي يراها المكثف من طرفيه بعد فتح المفتاح."], wrong: [W((r1 + r2 + r3) * C, "conceptual", "جمعت المقاومات الثلاث على التوالي. استخدم المقاومة المكافئة الحقيقية (توالي وتوازي).")] };
  });

  def("c2-first-order", "natural-rc", 2, "الاستجابة الطبيعية لـ RC", function (R) {
    var V0 = R.pick([10, 12, 24, 50, 100]), Rr = R.pick([1, 2, 5, 10]) * 1e3, C = R.pick([1, 2, 5, 10]) * 1e-6, tau = Rr * C, k = R.pick([0.5, 1, 2, 3]), t = k * tau, v = V0 * Math.exp(-k);
    return { chk: { kind: "ode", kk: "rcnat", V0: V0, R: Rr, C: C, t: t }, fig: figFirst("RC", "تفريغ"), html: "مكثف " + E(C, "F") + " مشحون إلى " + N(V0, "V") + " يُفرَّغ عبر مقاومة " + E(Rr, "Ω") + " عند " + L("t = 0") + ". أوجد جهد المكثف عند " + L("t = " + eng(t, "s")) + ".", sym: "v(t) =", ans: A(v, "V"), steps: [EQ("τ = RC = " + fmt(tau * 1e3) + " ms"), EQ("v(t) = V₀ e^(−t/τ) = " + V0 + " e^(−" + k + ") = " + fmt(v) + " V")], hints: ["الاستجابة الطبيعية: " + L("v(t) = V₀ e^(−t/τ)") + " و " + L("τ = RC") + "."], wrong: [W(V0 * (1 - Math.exp(-k)), "conceptual", "هذه معادلة الشحن. التفريغ يبدأ من " + L("V₀") + " ويتناقص أسيًا.")] };
  });

  def("c2-first-order", "natural-rl", 2, "الاستجابة الطبيعية لـ RL", function (R) {
    var I0 = R.pick([1, 2, 4, 5]), Rr = R.pick([5, 10, 20, 50]), Lh = R.pick([50, 100, 200, 500]) * 1e-3, tau = Lh / Rr, k = R.pick([0.5, 1, 2, 3]), t = k * tau, i = I0 * Math.exp(-k);
    return { chk: { kind: "ode", kk: "rlnat", I0: I0, R: Rr, L: Lh, t: t }, fig: figFirst("RL", "طبيعية"), html: "ملف " + E(Lh, "H") + " يمر فيه تيار ابتدائي " + N(I0, "A") + " ثم يُوصل بمقاومة " + N(Rr, "Ω") + " فقط عند " + L("t = 0") + ". أوجد التيار عند " + L("t = " + eng(t, "s")) + ".", sym: "i(t) =", ans: A(i, "A"), steps: [EQ("τ = L/R = " + fmt(tau * 1e3) + " ms"), EQ("i(t) = I₀ e^(−t/τ) = " + I0 + " e^(−" + k + ") = " + fmt(i) + " A")], hints: [L("i(t) = I₀ e^(−t/τ)") + " و " + L("τ = L/R") + "."], wrong: [W(I0 * Math.exp(-t * Lh / Rr), "formula", "قلبت ثابت الزمن واستخدمت " + L("LR") + " في الأس. " + L("τ = L/R") + ".")] };
  });

  def("c2-first-order", "step-rc", 2, "استجابة RC للدرجة", function (R) {
    var Vs = R.pick([5, 10, 12, 24]), Rr = R.pick([1, 2, 5, 10]) * 1e3, C = R.pick([1, 2, 5, 10]) * 1e-6, tau = Rr * C;
    if (R.chance()) { var k = R.pick([0.5, 1, 2, 3]), v = Vs * (1 - Math.exp(-k)); return { chk: { kind: "ode", kk: "rcstep", Vs: Vs, R: Rr, C: C, t: k * tau }, fig: figFirst("RC", "t = 0 (إغلاق)"), html: "مكثف " + E(C, "F") + " فارغ يُوصل عند " + L("t = 0") + " بمصدر " + N(Vs, "V") + " عبر " + E(Rr, "Ω") + ". أوجد جهد المكثف عند " + L("t = " + eng(k * tau, "s")) + ".", sym: "v(t) =", ans: A(v, "V"), steps: [EQ("τ = RC = " + fmt(tau * 1e3) + " ms"), EQ("v(t) = V_s(1 − e^(−t/τ)) = " + Vs + "(1 − e^(−" + k + ")) = " + fmt(v) + " V")], hints: ["الشحن من الصفر: " + L("v(t) = V_s(1 − e^(−t/τ))") + "."], wrong: [W(Vs * Math.exp(-k), "conceptual", "هذه معادلة التفريغ. المكثف الفارغ يبدأ من 0 ويقترب من " + L("V_s") + ".")] }; }
    var pct = R.pick([0.5, 0.9, 0.95, 0.99]), t = -tau * Math.log(1 - pct); return { fig: figFirst("RC", "t = 0 (إغلاق)"), html: "مكثف " + E(C, "F") + " فارغ يُوصل عند " + L("t = 0") + " بمصدر " + N(Vs, "V") + " عبر " + E(Rr, "Ω") + ". بعد كم من الزمن يصل جهده إلى " + L(Math.round(pct * 100) + "%") + " من قيمته النهائية؟", sym: "t =", ans: A(t, "s", "ms"), steps: [EQ("1 − e^(−t/τ) = " + pct + " → t = −τ ln(" + fmt(1 - pct) + ") = " + fmt(t * 1e3) + " ms")], hints: ["ضع " + L("v(t)/V_s = " + pct) + " وحل لـ " + L("t") + " باللوغاريتم الطبيعي."], wrong: [W(tau * pct, "conceptual", "ضربت ثابت الزمن في النسبة. المعادلة أسية فتحتاج " + L("−τ ln(1−p)") + ".")] };
  });

  def("c2-first-order", "step-rl", 2, "استجابة RL للدرجة", function (R) {
    var Vs = R.pick([12, 24, 48]), Rr = R.pick([4, 6, 8, 12]), Lh = R.pick([50, 100, 200]) * 1e-3, tau = Lh / Rr, k = R.pick([0.5, 1, 2, 3]), If = Vs / Rr, i = If * (1 - Math.exp(-k));
    return { chk: { kind: "ode", kk: "rlstep", Vs: Vs, R: Rr, L: Lh, t: k * tau }, fig: figFirst("RL", "t = 0 (إغلاق)"), html: "ملف " + E(Lh, "H") + " بتيار ابتدائي صفر يُوصل عند " + L("t = 0") + " بمصدر " + N(Vs, "V") + " عبر مقاومة " + N(Rr, "Ω") + ". أوجد التيار عند " + L("t = " + eng(k * tau, "s")) + ".", sym: "i(t) =", ans: A(i, "A"), steps: [EQ("I_f = V_s/R = " + fmt(If) + " A ، τ = L/R = " + fmt(tau * 1e3) + " ms"), EQ("i(t) = I_f(1 − e^(−t/τ)) = " + fmt(i) + " A")], hints: ["التيار النهائي (الملف سلك) " + L("V_s/R") + "، والاستجابة " + L("i = I_f(1 − e^(−t/τ))") + "."], wrong: [W(Vs / Rr * Math.exp(-k), "conceptual", "هذه معادلة التناقص. الملف يبدأ بتيار صفر ويقترب من " + L("V_s/R") + ".")] };
  });

  def("c2-first-order", "general-solution", 3, "الحل العام للرتبة الأولى", function (R) {
    var x0 = R.pick([0, 2, 5, 10]), xf = R.pick([-4, 0, 6, 12, 20]), tau = R.pick([1, 2, 5, 10]) * 1e-3;
    if (x0 === xf) return null;
    if (R.chance()) { var k = R.pick([0.5, 1, 2]), x = xf + (x0 - xf) * Math.exp(-k); return { chk: { kind: "gen", mode: "x", x0: x0, xf: xf, tau: tau, t: k * tau }, html: "كمية في دائرة رتبة أولى: قيمتها الابتدائية " + L("x(0⁺) = " + x0) + " وقيمتها النهائية " + L("x(∞) = " + xf) + " وثابت زمنها " + E(tau, "s") + ". أوجد " + L("x(t)") + " عند " + L("t = " + eng(k * tau, "s")) + ".", sym: "x(t) =", ans: A(x, "none"), steps: [EQ("x(t) = x_f + (x₀ − x_f) e^(−t/τ) = " + xf + " + (" + (x0 - xf) + ") e^(−" + k + ") = " + fmt(x) + "")], hints: ["الصيغة العامة: " + L("x(t) = x_f + [x(0⁺) − x_f] e^(−t/τ)") + "."], wrong: [W(x0 * Math.exp(-k), "conceptual", "استخدمت صيغة الاستجابة الطبيعية التي تتجه إلى الصفر. القيمة النهائية هنا " + L(xf) + " وليست صفرًا.")] }; }
    var tg = R.pick([0.2, 0.5, 0.8]), xt = x0 + (xf - x0) * tg, t = tau * Math.log((x0 - xf) / (xt - xf));
    return { chk: { kind: "gen", mode: "t", x0: x0, xf: xf, tau: tau, xt: xt }, html: "كمية في دائرة رتبة أولى: " + L("x(0⁺) = " + x0) + " و " + L("x(∞) = " + xf) + " وثابت زمنها " + E(tau, "s") + ". بعد كم من الزمن تصل إلى القيمة " + L(fmt(xt)) + "؟", sym: "t =", ans: A(t, "s", "ms"), steps: [EQ("t = τ ln[(x₀ − x_f)/(x(t) − x_f)] = " + fmt(tau * 1e3) + " ms × ln(" + fmt((x0 - xf) / (xt - xf)) + ") = " + fmt(t * 1e3) + " ms")], hints: ["حل " + L("x(t) = x_f + (x₀ − x_f)e^(−t/τ)") + " لـ " + L("t") + " باللوغاريتم الطبيعي."], wrong: [W(tau * (xt - x0) / (xf - x0), "conceptual", "افترضت أن التغير خطي. الاستجابة أسية فاستخدم اللوغاريتم الطبيعي.")] };
  });

  def("c2-first-order", "switch-initial", 3, "القيمة الابتدائية قبل فتح المفتاح", function (R) {
    var Vs = R.pick([12, 24, 36, 48]), r1 = R.pick([2, 4, 6]) * 1e3, r2 = R.pick([4, 6, 12]) * 1e3, C = R.pick([1, 2, 5]) * 1e-6, V0 = Vs * r2 / (r1 + r2), tau = r2 * C, k = R.pick([0.5, 1, 2]), v = V0 * Math.exp(-k);
    return { chk: { kind: "swinit", Vs: Vs, r1: r1, r2: r2, C: C, t: k * tau }, html: "مصدر " + N(Vs, "V") + " و " + L("R₁ = " + eng(r1, "Ω")) + " على التوالي، ومكثف " + E(C, "F") + " على التوازي مع " + L("R₂ = " + eng(r2, "Ω")) + ". المفتاح مغلق منذ زمن طويل. عند " + L("t = 0") + " يُفصل المصدر و" + Rn1() + " فيتفرغ المكثف عبر " + Rn2() + " فقط. أوجد جهد المكثف عند " + L("t = " + eng(k * tau, "s")) + ".", sym: "v(t) =", ans: A(v, "V"),
      steps: ["قبل المفتاح (DC مستقر): المكثف مفتوح فيمثل مقسّم جهد: " + EQ("V₀ = Vs R₂/(R₁+R₂) = " + fmt(V0) + " V"), "بعد الفتح: " + EQ("τ = R₂C = " + fmt(tau * 1e3) + " ms") + " و " + EQ("v(t) = V₀ e^(−t/τ) = " + fmt(v) + " V")], hints: ["أوجد الجهد الابتدائي من الحالة المستقرة قبل الفتح (مكثف = دائرة مفتوحة)، ثم طبّق الاستجابة الطبيعية."], wrong: [W(Vs * Math.exp(-k), "conceptual", "افترضت أن الجهد الابتدائي يساوي جهد المصدر. قبل الفتح المكثف على " + L("R₂") + " فجهده جزء من " + L("V_s") + ".")] };
    function Rn1() { return " " + L("R₁"); }
    function Rn2() { return L("R₂"); }
  });

  def("c2-first-order", "tau-percent", 1, "النسبة المئوية بعد عدد من τ", function (R) {
    var k = R.pick([1, 2, 3, 4, 5]), v = (1 - Math.exp(-k)) * 100;
    return { html: "في استجابة دائرة رتبة أولى للدرجة تقترب الكمية من قيمتها النهائية. كم تبلغ نسبتها من القيمة النهائية بعد " + L(k + "τ") + " من بدء الاستجابة؟", sym: "نسبة =", ans: A(v, "pct"), steps: [EQ("1 − e^(−" + k + ") = " + fmt(v / 100) + " → " + fmt(v) + "%")], hints: ["النسبة المقطوعة " + L("1 − e^(−t/τ)") + "."], wrong: [W(Math.exp(-k) * 100, "conceptual", "هذه النسبة المتبقية. المطلوب النسبة التي تحققت.")] };
  });

  def("c2-first-order", "energy-dissipated", 3, "الطاقة المبددة", function (R) {
    if (R.chance()) { var C = R.pick([1, 2, 5, 10]) * 1e-6, V0 = R.pick([10, 20, 50, 100]), w = 0.5 * C * V0 * V0; return { chk: { kind: "wdiss", C: C, V0: V0 }, html: "مكثف " + E(C, "F") + " مشحون إلى " + N(V0, "V") + " يُفرَّغ كليًا عبر مقاومة. ما إجمالي الطاقة التي تبددها المقاومة؟", sym: "w =", ans: A(w, "J", "mJ"), steps: ["كل الطاقة المخزنة تتحول حرارة في المقاومة: " + EQ("w = ½CV₀² = " + fmt(w * 1e3) + " mJ")], hints: ["الطاقة المبددة تساوي الطاقة الابتدائية المخزنة في المكثف (لا تتعلق بقيمة المقاومة)."], wrong: [W(C * V0 * V0, "formula", "نسيت العامل ½. " + L("w = ½CV₀²") + ".")] }; }
    var Lh = R.pick([0.1, 0.2, 0.5, 1]), I0 = R.pick([1, 2, 5]), w2 = 0.5 * Lh * I0 * I0; return { html: "ملف " + E(Lh, "H") + " يمر فيه " + N(I0, "A") + " ثم يُوصل بمقاومة فقط. ما إجمالي الطاقة التي تبددها المقاومة؟", sym: "w =", ans: A(w2, "J"), steps: [EQ("w = ½LI₀² = " + fmt(w2) + " J")], hints: ["الطاقة المبددة تساوي الطاقة المخزنة في الملف."], wrong: [W(Lh * I0 * I0, "formula", "نسيت العامل ½. " + L("w = ½LI₀²") + ".")] };
  });

  /* ================= 10. Natural and step response of RLC ================= */
  var RLC = [[0.4, 10e-6, 100, 500], [0.25, 1e-6, 250, 2000], [1, 1e-6, 500, 1000], [0.1, 10e-6, 50, 1000], [10e-3, 1e-6, 50, 1e4]];   // L, C, Rcritical, w0
  function pick(R, fs) { var s = R.pick(RLC), f = R.pick(fs); return { L: s[0], C: s[1], Rc: s[2], w0: s[3], f: f, R: s[2] * f, a: s[3] / f }; }
  function figParRLC(idc) {
    return svg(380, 200, fx.w("M80 40H340M80 160H340") + fx.w("M80 40V84") + (idc ? fx.cs(80, 100, "I" + S("dc")) : fx.cs(80, 100, "i")) + fx.w("M80 116V160") +
      fx.w("M160 40V65") + fx.res(160, 65, 90, "R", 192, 104) + fx.w("M160 125V160") + fx.w("M240 40V65") + fx.ind(240, 65, 90, "L", 270, 104) + fx.w("M240 125V160") + fx.w("M320 40V65") + fx.cap(320, 65, 90, "C", 350, 104) + fx.w("M320 125V160") + dot(160, 40) + dot(240, 40) + dot(160, 160) + dot(240, 160) + fx.tx(120, 104, "v", "acc"));
  }
  var RLCtxt = function (p) { return "دائرة RLC متوازية: " + L("R = " + eng(p.R, "Ω")) + " و " + L("L = " + eng(p.L, "H")) + " و " + L("C = " + eng(p.C, "F")) + ". "; };

  def("c2-rlc", "rlc-alpha-w0", 1, "α و ω₀", function (R) {
    var p = pick(R, [0.5, 0.8, 1, 1.25, 2, 4]), ask = R.chance();
    return { fig: figParRLC(false), html: RLCtxt(p) + "أوجد " + (ask ? "معامل التخميد " + L("α") + " (rad/s)." : "تردد الرنين " + L("ω₀") + " (rad/s)."), sym: ask ? "α =" : "ω₀ =", ans: A(ask ? p.a : p.w0, "rads"), steps: [ask ? EQ("α = 1/(2RC) = 1 / (2 × " + fmt(p.R) + " × " + fmt(p.C) + ") = " + fmt(p.a) + " rad/s") : EQ("ω₀ = 1/√(LC) = 1/√(" + fmt(p.L) + " × " + fmt(p.C) + ") = " + fmt(p.w0) + " rad/s")], hints: ["للدائرة المتوازية: " + L("α = 1/(2RC)") + " و " + L("ω₀ = 1/√(LC)") + "."], wrong: ask ? [W(1 / (p.R * p.C), "formula", "نسيت العامل 2 في المقام. " + L("α = 1/(2RC)") + " (وليس " + L("1/RC") + ").")] : [W(1 / (p.L * p.C), "formula", "نسيت الجذر التربيعي. " + L("ω₀ = 1/√(LC)") + ".")] };
  });

  def("c2-rlc", "rlc-type", 2, "نوع الاستجابة", function (R) {
    var p = pick(R, [0.5, 0.8, 1, 1.25, 2, 4]), kind = p.f < 1 ? "over" : p.f === 1 ? "crit" : "under", names = { over: "فوق التخميد (Overdamped)", crit: "تخميد حرج (Critically damped)", under: "تحت التخميد (Underdamped)" };
    var why = { over: L("α = " + fmt(p.a) + " > ω₀ = " + fmt(p.w0)) + ": الجذران حقيقيان مختلفان.", crit: L("α = ω₀ = " + fmt(p.w0)) + ": جذر حقيقي مكرر.", under: L("α = " + fmt(p.a) + " < ω₀ = " + fmt(p.w0)) + ": جذران مركّبان." };
    return { fig: figParRLC(false), html: RLCtxt(p) + "ما نوع الاستجابة الطبيعية؟", sym: "", ans: CHOICE(names[kind], why[kind], ["over", "crit", "under"].filter(function (k) { return k !== kind; }).map(function (k) { return [names[k], "قارن " + L("α") + " مع " + L("ω₀") + ": " + why[kind], "conceptual"]; })), steps: [EQ("α = " + fmt(p.a) + " ، ω₀ = " + fmt(p.w0))], hints: ["احسب " + L("α = 1/(2RC)") + " و " + L("ω₀ = 1/√(LC)") + ". إذا كان " + L("α > ω₀") + " فوق التخميد، ومتساويان حرج، وإن كان " + L("α < ω₀") + " فتحت التخميد."] };
  });

  def("c2-rlc", "rlc-roots", 2, "جذور المعادلة المميزة", function (R) {
    var p = pick(R, [0.5, 0.8]), d = Math.sqrt(p.a * p.a - p.w0 * p.w0), s1 = -p.a + d, s2 = -p.a - d, which = R.chance();
    return { chk: { kind: "roots", R: p.R, L: p.L, C: p.C, which: which }, fig: figParRLC(false), html: RLCtxt(p) + "الاستجابة فوق التخميد. أوجد الجذر " + L(which ? "s₁" : "s₂") + " (" + (which ? "الأقرب إلى الصفر" : "الأبعد عن الصفر") + ") بـ rad/s.", sym: which ? "s1 =" : "s2 =", ans: A(which ? s1 : s2, "rads"), steps: [EQ("α = " + fmt(p.a) + " ، ω₀ = " + fmt(p.w0)), EQ("s₁,₂ = −α ± √(α² − ω₀²) = " + fmt(-p.a) + " ± " + fmt(d)), EQ("s₁ = " + fmt(s1) + " ، s₂ = " + fmt(s2) + " rad/s")], hints: [L("s₁,₂ = −α ± √(α² − ω₀²)") + "."], wrong: [W(which ? s2 : s1, "substitution", "هذا هو الجذر الآخر. " + L("s₁") + " بإشارة + أمام الجذر، و " + L("s₂") + " بإشارة −.")] };
  });

  def("c2-rlc", "rlc-wd", 2, "التردد المخمد ω_d", function (R) {
    var p = pick(R, [1.25, 2, 4]), wd = Math.sqrt(p.w0 * p.w0 - p.a * p.a);
    return { chk: { kind: "wd", R: p.R, L: p.L, C: p.C }, fig: figParRLC(false), html: RLCtxt(p) + "الاستجابة تحت التخميد. أوجد التردد المخمد " + L("ω_d") + " (rad/s).", sym: "ωd =", ans: A(wd, "rads"), steps: [EQ("α = " + fmt(p.a) + " ، ω₀ = " + fmt(p.w0)), EQ("ω_d = √(ω₀² − α²) = " + fmt(wd) + " rad/s")], hints: [L("ω_d = √(ω₀² − α²)") + "."], wrong: [W(p.w0, "conceptual", "هذا تردد الرنين غير المخمد. التخميد يخفض التردد إلى " + L("ω_d = √(ω₀² − α²)") + ".")] };
  });

  def("c2-rlc", "rlc-critical-R", 2, "المقاومة للتخميد الحرج", function (R) {
    var s = R.pick(RLC), Rc = s[2];
    return { fig: figParRLC(false), html: "في دائرة RLC متوازية " + L("L = " + eng(s[0], "H")) + " و " + L("C = " + eng(s[1], "F")) + ". ما قيمة " + L("R") + " التي تجعل الاستجابة بتخميد حرج؟", sym: "R =", ans: A(Rc, "Ohm"), steps: [EQ("α = ω₀ → 1/(2RC) = 1/√(LC)"), EQ("R = ½√(L/C) = ½√(" + fmt(s[0]) + " / " + fmt(s[1]) + ") = " + fmt(Rc) + " Ω")], hints: ["ساوِ " + L("α") + " مع " + L("ω₀") + " وحل لـ " + L("R") + "."], wrong: [W(Math.sqrt(s[0] / s[1]), "formula", "نسيت العامل ½. " + L("R = ½√(L/C)") + ".")] };
  });

  def("c2-rlc", "rlc-form", 3, "شكل الاستجابة", function (R) {
    var p = pick(R, [0.5, 1, 2]), kind = p.f < 1 ? "over" : p.f === 1 ? "crit" : "under";
    var F = { over: "v(t) = A₁e^(s₁t) + A₂e^(s₂t)", crit: "v(t) = (D₁t + D₂)e^(−αt)", under: "v(t) = e^(−αt)(B₁cos ω_d t + B₂ sin ω_d t)" };
    return { fig: figParRLC(false), html: RLCtxt(p) + "أي صيغة تمثل الاستجابة الطبيعية لـ " + L("v(t)") + "؟", sym: "", ans: CHOICE(F[kind], "قيمتا " + L("α = " + fmt(p.a)) + " و " + L("ω₀ = " + fmt(p.w0)) + " تعطيان هذا النوع.", ["over", "crit", "under"].filter(function (k) { return k !== kind; }).map(function (k) { return [F[k], "هذه صيغة نوع آخر من التخميد. قارن " + L("α") + " و " + L("ω₀") + " أولًا.", "conceptual"]; })), steps: [EQ("α = " + fmt(p.a) + " ، ω₀ = " + fmt(p.w0))], hints: ["حدّد النوع بمقارنة " + L("α") + " و " + L("ω₀") + " ثم اختر الشكل المقابل."] };
  });

  def("c2-rlc", "rlc-step-initial", 3, "المشتقة الابتدائية في استجابة الدرجة", function (R) {
    var s = R.pick(RLC), I = R.pick([1, 2, 5, 10]) * 1e-3, d = I / s[1];
    return { fig: figParRLC(true), html: "في دائرة RLC متوازية " + L("C = " + eng(s[1], "F")) + " و " + L("L = " + eng(s[0], "H")) + " ومصدر تيار مستمر " + N(I * 1e3, "mA") + " يُوصَل عند " + L("t = 0") + "، والطاقة الابتدائية صفر. أوجد " + L("dv/dt") + " عند " + L("t = 0⁺") + ".", sym: "dv/dt =", ans: A(d, "Vs"), steps: ["عند " + L("0⁺") + ": " + L("v = 0") + " فلا يمر تيار في " + L("R") + "، و" + L("i_L = 0") + " فكل التيار يمر في المكثف.", EQ("C·dv/dt = I_dc → dv/dt = " + fmt(I) + " / " + fmt(s[1]) + " = " + fmt(d) + " V/s")], hints: ["اللحظة " + L("0⁺") + ": جهد المكثف وتيار الملف مستمران (صفر)، فكل تيار المصدر يشحن المكثف."], wrong: [W(I / (s[1] * 1e3), "unit", "تحقق من وحدة التيار: حوّل mA إلى A.")] };
  });

  /* ================= 11. Three-phase circuits ================= */
  function figWye() {
    return svg(360, 220, fx.vs(70, 60, "Van", 28, 64) + fx.vs(70, 110, "Vbn", 28, 114) + fx.vs(70, 160, "Vcn", 28, 164) + fx.w("M86 60H200M86 110H200M86 160H200") + fx.w("M54 60V30H40M54 110V110M54 160V190H40") + "<text x='215' y='64'>a</text><text x='215' y='114'>b</text><text x='215' y='164'>c</text>" + fx.res(240, 60, 0, "Z", 275, 44) + fx.res(240, 110, 0, "Z", 275, 94) + fx.res(240, 160, 0, "Z", 275, 144) + fx.w("M310 60H340V160H310M310 110H340") + dot(340, 110) + fx.tx(352, 114, "N"));
  }
  def("c2-three-phase", "3p-vline", 1, "علاقات الخط والطور", function (R) {
    var conn = R.pick(["Y", "D"]), ask = R.pick(["V", "I"]), x = R.pick([100, 120, 127, 220, 230]), i = R.pick([5, 10, 15, 20, 30]);
    if (conn === "Y" && ask === "V") { var v = x * SQ3; return { fig: figWye(), html: "في نظام ثلاثي الطور متزن موصول Y جهد الطور " + N(x, "V") + ". أوجد جهد الخط.", sym: "VL =", ans: A(v, "V"), steps: [EQ("V_L = √3·V_φ = 1.732 × " + x + " = " + fmt(v) + " V")], hints: ["في Y: " + L("V_L = √3 V_φ") + " و " + L("I_L = I_φ") + "."], wrong: [W(x, "conceptual", "هذا جهد الطور. في Y جهد الخط أكبر بـ " + L("√3") + ".")] }; }
    if (conn === "Y") return { html: "حمل متزن موصول Y يمر في كل طور منه " + N(i, "A") + ". ما تيار الخط؟", sym: "IL =", ans: A(i, "A"), steps: ["في Y يمر تيار الخط نفسه في الطور: " + EQ("I_L = I_φ = " + i + " A")], hints: ["في Y: تيار الخط = تيار الطور."], wrong: [W(i * SQ3, "conceptual", "الضرب في " + L("√3") + " ينطبق على Δ. في Y تيار الخط يساوي تيار الطور.")] };
    if (ask === "V") return { html: "حمل متزن موصول Δ جهد الخط " + N(x, "V") + ". ما الجهد على كل طور؟", sym: "Vφ =", ans: A(x, "V"), steps: ["في Δ كل طور موصول بين خطين: " + EQ("V_φ = V_L = " + x + " V")], hints: ["في Δ: جهد الطور = جهد الخط."], wrong: [W(x / SQ3, "conceptual", "القسمة على " + L("√3") + " تنطبق على Y. في Δ جهد الطور يساوي جهد الخط.")] };
    var il = i * SQ3; return { html: "حمل متزن موصول Δ يمر في كل طور منه " + N(i, "A") + ". أوجد تيار الخط.", sym: "IL =", ans: A(il, "A"), steps: [EQ("I_L = √3·I_φ = 1.732 × " + i + " = " + fmt(il) + " A")], hints: ["في Δ: " + L("I_L = √3 I_φ") + "."], wrong: [W(i, "conceptual", "هذا تيار الطور. في Δ تيار الخط أكبر بـ " + L("√3") + ".")] };
  });

  def("c2-three-phase", "3p-angle", 1, "زوايا الأطوار", function (R) {
    var th = R.pick([0, 30, -30, 20, 45]), seq = R.pick(["abc", "acb"]), ask = R.pick(["ab", "bn"]), abc = seq === "abc", ang;
    if (ask === "ab") ang = abc ? th + 30 : th - 30; else ang = abc ? th - 120 : th + 120;
    ang = norm180(ang);
    return { chk: { kind: "ang", th: th, abc: abc, ask: ask }, fig: figWye(), html: "نظام ثلاثي الطور متزن موصول Y بتسلسل " + L(seq) + " و " + L("V_an = V_φ∠" + th + "°") + ". أوجد زاوية " + L(ask === "ab" ? "V_ab" : "V_bn") + " بالدرجات بين " + L("−180°") + " و " + L("180°") + ".", sym: "θ =", ans: A(ang, "deg", "°"),
      steps: [ask === "ab" ? EQ("V_ab = √3·V_φ∠(θ " + (abc ? "+" : "−") + " 30°)") : EQ("V_bn = V_φ∠(θ " + (abc ? "−" : "+") + " 120°)"), EQ("الزاوية = " + fmt(ang) + "°")], hints: ["في تسلسل abc: " + L("V_bn = V_an∠−120°") + " و " + L("V_ab = √3 V_an∠30°") + ". في acb تنعكس الإشارات."], wrong: [W(norm180(ask === "ab" ? (abc ? th - 30 : th + 30) : (abc ? th + 120 : th - 120)), "sign", "عكست التسلسل: راجع إشارة الإزاحة " + (abc ? "للتسلسل abc" : "للتسلسل acb") + ".")] };
  });

  def("c2-three-phase", "3p-wye-wye", 2, "دائرة Y-Y متزنة", function (R) {
    var V = R.pick([100, 120, 127, 220]), Rr = R.pick([8, 10, 12, 20]), X = R.pick([6, 8, 10, 15]), Rl = R.pick([0, 1, 2]), Xl = R.pick([0, 1, 2]), Z = Cx.c(Rr + Rl, X + Xl), I = V / Cx.abs(Z);
    return { chk: { kind: "yy", V: V, Zr: Rr + Rl, Zx: X + Xl }, fig: figWye(), html: "نظام Y-Y متزن: جهد طور المصدر " + N(V, "V") + " (rms)، وممانعة الحمل في كل طور " + L(Cx.rect(Cx.c(Rr, X), "Ω")) + (Rl || Xl ? "، وممانعة كل خط " + L(Cx.rect(Cx.c(Rl, Xl), "Ω")) : "") + ". أوجد تيار الخط (rms).", sym: "IL =", ans: A(I, "A"),
      steps: ["في النظام المتزن يمكن تحليل طور واحد (الحياد له جهد صفر): " + EQ("I_a = V_an / (Z_l + Z_φ) = " + V + " / (" + Cx.rect(Z) + ")"), EQ("|I| = " + V + " / " + fmt(Cx.abs(Z)) + " = " + fmt(I) + " A")], hints: ["حلل طورًا واحدًا: جهد الطور ÷ مجموع ممانعة الخط والحمل."], wrong: [W(V * SQ3 / Cx.abs(Z), "conceptual", "استخدمت جهد الخط. في دائرة الطور الواحد (Y) يُطبَّق جهد الطور " + L("V_φ") + ".")] };
  });

  def("c2-three-phase", "3p-delta-load", 3, "حمل Δ على مصدر Y", function (R) {
    var V = R.pick([100, 120, 127, 220]), Rr = R.pick([30, 40, 60]), X = R.pick([40, 30, 80]), Z = Cx.abs(Cx.c(Rr, X)), Iphi = SQ3 * V / Z, Il = SQ3 * Iphi, ask = R.chance();
    return { chk: { kind: "yd3", V: V, Rr: Rr, X: X, ask: ask }, html: "مصدر ثلاثي الطور متزن موصول Y جهد طوره " + N(V, "V") + " (rms) يغذّي حملًا موصولًا Δ ممانعة كل طور منه " + L(Cx.rect(Cx.c(Rr, X), "Ω")) + " (بلا ممانعة خطوط). أوجد " + (ask ? "تيار الطور في الحمل." : "تيار الخط."), sym: ask ? "Iφ =" : "IL =", ans: A(ask ? Iphi : Il, "A"),
      steps: [EQ("V_L = √3·V_φ = " + fmt(SQ3 * V) + " V (هو جهد كل طور في Δ)"), EQ("I_φ = V_L / |Z_φ| = " + fmt(SQ3 * V) + " / " + fmt(Z) + " = " + fmt(Iphi) + " A")].concat(ask ? [] : [EQ("I_L = √3·I_φ = " + fmt(Il) + " A")]), hints: ["في Δ جهد الطور = جهد الخط = " + L("√3 V_φ(source)") + "، وتيار الخط = " + L("√3") + " × تيار الطور."], wrong: [W(V / Z, "conceptual", "استخدمت جهد طور المصدر على ممانعة Δ. الجهد على كل طور في Δ هو جهد الخط.")] };
  });

  def("c2-three-phase", "3p-power", 2, "القدرة في نظام ثلاثي الطور", function (R) {
    var VL = R.pick([208, 380, 400, 440, 480]), IL = R.pick([10, 15, 20, 30, 50]), pf = R.pick([0.7, 0.8, 0.85, 0.9]), ask = R.pick(["P", "Q", "S"]), S_ = SQ3 * VL * IL, P = S_ * pf, Q = S_ * Math.sqrt(1 - pf * pf);
    return { html: "حمل ثلاثي الطور متزن: جهد الخط " + N(VL, "V") + " وتيار الخط " + N(IL, "A") + " ومعامل القدرة " + L(pf + " متأخر") + ". أوجد " + (ask === "P" ? "القدرة الفعالة الكلية." : ask === "Q" ? "القدرة الردية الكلية." : "القدرة الظاهرية الكلية."), sym: ask + " =", ans: A(ask === "P" ? P : ask === "Q" ? Q : S_, ask === "P" ? "W" : ask === "Q" ? "VAR" : "VA", ask === "P" ? "kW" : ask === "Q" ? "kVAR" : "kVA"), steps: [EQ("S = √3·V_L·I_L = " + fmt(S_) + " VA"), EQ("P = S·pf = " + fmt(P) + " W ، Q = S·sinθ = " + fmt(Q) + " VAR")], hints: [L("S = √3 V_L I_L") + " و " + L("P = S cosθ") + " و " + L("Q = S sinθ") + " (لأي توصيل)."], wrong: [W(VL * IL * (ask === "P" ? pf : ask === "Q" ? Math.sqrt(1 - pf * pf) : 1), "formula", "نسيت العامل " + L("√3") + ". القدرة الكلية " + L("√3 V_L I_L") + " (أو 3 V_φ I_φ).")] };
  });

  def("c2-three-phase", "3p-load-power", 2, "قدرة حمل مقاومي", function (R) {
    var VL = R.pick([208, 380, 400, 440]), Rr = R.pick([10, 20, 40, 50]), conn = R.pick(["Y", "D"]), P = conn === "Y" ? VL * VL / Rr : 3 * VL * VL / Rr;
    return { html: "ثلاث مقاومات متساوية " + N(Rr, "Ω") + " موصولة على شكل " + L(conn === "Y" ? "Y" : "Δ") + " على نظام ثلاثي الطور جهد خطه " + N(VL, "V") + ". أوجد القدرة الكلية.", sym: "P =", ans: A(P, "W", "kW"), steps: [conn === "Y" ? EQ("V_φ = V_L/√3 → P = 3V_φ²/R = V_L²/R = " + fmt(P) + " W") : EQ("V_φ = V_L → P = 3V_L²/R = " + fmt(P) + " W")], hints: ["في Y جهد الطور " + L("V_L/√3") + "، وفي Δ جهد الطور " + L("V_L") + ". القدرة = 3 × (جهد الطور)²/R."], wrong: [W(conn === "Y" ? 3 * VL * VL / Rr : VL * VL / Rr, "conceptual", "عكست التوصيل: في Y جهد الطور أصغر من جهد الخط فتقل القدرة (3 مرات) عن Δ.")] };
  });

  def("c2-three-phase", "3p-delta-to-wye", 2, "تحويل Δ إلى Y في الحمل", function (R) {
    var Rr = R.pick([30, 60, 90, 120]), X = R.pick([0, 30, 45, 60]), Z = Cx.c(Rr, X), mag = Cx.abs(Z) / 3;
    return { html: "حمل متزن موصول Δ ممانعة كل طور منه " + L(Cx.rect(Z, "Ω")) + ". أوجد مقدار ممانعة الطور في المكافئ Y.", sym: "|ZY| =", ans: A(mag, "Ohm"), steps: [EQ("Z_Y = Z_Δ / 3 = " + Cx.rect(Cx.c(Rr / 3, X / 3), "Ω")), EQ("|Z_Y| = " + fmt(mag) + " Ω")], hints: ["في الحالة المتزنة " + L("Z_Y = Z_Δ/3") + "."], wrong: [W(Cx.abs(Z) * 3, "conceptual", "عكست النسبة. المكافئ Y أصغر بثلاث مرات.")] };
  });

  def("c2-three-phase", "3p-unbalanced", 3, "نظام غير متزن (تيار الحياد)", function (R) {
    var V = R.pick([100, 120, 220]), ra = R.pick([10, 20, 40]), rb = R.pick([10, 20, 40]), rc = R.pick([10, 20, 40]);
    if (ra === rb && rb === rc) return null;
    var Ia = Cx.pol(V / ra, 0), Ib = Cx.pol(V / rb, -120), Ic = Cx.pol(V / rc, 120), In = Cx.add(Cx.add(Ia, Ib), Ic), mag = Cx.abs(In);
    if (mag < 0.05) return null;
    return { chk: { kind: "unbal", V: V, ra: ra, rb: rb, rc: rc }, fig: figWye(), html: "نظام Y رباعي الأسلاك بتسلسل " + L("abc") + " وجهد الطور " + N(V, "V") + " (rms). الأحمال مقاومات: " + L("R_a = " + ra + " Ω") + " و " + L("R_b = " + rb + " Ω") + " و " + L("R_c = " + rc + " Ω") + ". أوجد مقدار تيار سلك الحياد " + L("I_N") + ".", sym: "IN =", ans: A(mag, "A"),
      steps: [EQ("I_a = " + fmt(V / ra) + "∠0° ، I_b = " + fmt(V / rb) + "∠−120° ، I_c = " + fmt(V / rc) + "∠120° A"), EQ("I_N = I_a + I_b + I_c = " + Cx.rect(In, "A")), EQ("|I_N| = " + fmt(mag) + " A")], hints: ["مع سلك الحياد يكون كل طور مستقلًا: " + L("I = V_φ/R") + " بالزاوية المناسبة، وتيار الحياد = مجموع التيارات الثلاثة كفيزورات."], wrong: [W(V / ra + V / rb + V / rc, "conceptual", "جمعت المقادير جمعًا حسابيًا. التيارات فيزورات بينها 120° فتُجمع جمعًا اتجاهيًا.")] };
  });

  /* ================= 12. Frequency response ================= */
  def("c2-frequency", "tf-db", 1, "مقياس الديسيبل", function (R) {
    var m = R.pick(["db", "ratio", "pow"]);
    if (m === "db") { var h = R.pick([0.01, 0.1, 0.5, 2, 5, 10, 20, 100]); return { html: "دالة تحويل مقدارها " + L("|H| = " + h) + ". أوجد المقدار بالديسيبل.", sym: "|H|dB =", ans: A(20 * Math.log10(h), "dB"), steps: [EQ("|H|_dB = 20 log₁₀(" + h + ") = " + fmt(20 * Math.log10(h)) + " dB")], hints: ["للجهد والتيار: " + L("20 log₁₀|H|") + "."], wrong: [W(10 * Math.log10(h), "formula", "استخدمت 10 بدل 20. للجهد والتيار المعامل 20 (10 للقدرة فقط).")] }; }
    if (m === "ratio") { var d = R.pick([-40, -20, -6, 6, 20, 40]); return { html: "مقدار دالة تحويل جهد " + L(d + " dB") + ". أوجد النسبة " + L("|H|") + " (بدون وحدة).", sym: "|H| =", ans: A(Math.pow(10, d / 20), "none"), steps: [EQ("|H| = 10^(dB/20) = 10^(" + d + "/20) = " + fmt(Math.pow(10, d / 20)))], hints: [L("|H| = 10^(dB/20)") + "."], wrong: [W(Math.pow(10, d / 10), "formula", "قسمت على 10 بدل 20. للجهد " + L("10^(dB/20)") + ".")] }; }
    var r = R.pick([2, 10, 100, 1000]); return { html: "نسبة قدرة الخرج إلى الدخل " + L(r) + ". أوجد الربح بالديسيبل.", sym: "G =", ans: A(10 * Math.log10(r), "dB"), steps: [EQ("G = 10 log₁₀(P_out/P_in) = " + fmt(10 * Math.log10(r)) + " dB")], hints: ["نسبة القدرة: " + L("10 log₁₀") + " (وليس 20)."], wrong: [W(20 * Math.log10(r), "formula", "استخدمت 20 بدل 10. للقدرة المعامل 10.")] };
  });

  def("c2-frequency", "rc-cutoff", 1, "تردد القطع", function (R) {
    var rc = R.chance(), askF = R.chance();
    if (rc) { var Rr = R.pick([1, 2, 5, 10, 100]) * 1e3, C = R.pick([1, 10, 100]) * 1e-9 * R.pick([1, 10]), wc = 1 / (Rr * C); return { html: "مرشح RC بسيط: " + L("R = " + eng(Rr, "Ω")) + " و " + L("C = " + eng(C, "F")) + ". أوجد " + (askF ? "تردد القطع " + L("f_c") + "." : "تردد القطع الزاوي " + L("ω_c") + "."), sym: askF ? "fc =" : "ωc =", ans: askF ? A(wc / (2 * Math.PI), "Hz", "Hz") : A(wc, "rads"), steps: [EQ("ω_c = 1/(RC) = " + fmt(wc) + " rad/s"), EQ("f_c = ω_c/2π = " + fmt(wc / (2 * Math.PI)) + " Hz")], hints: [L("ω_c = 1/RC") + " و " + L("f_c = 1/(2πRC)") + "."], wrong: askF ? [W(wc, "conceptual", "هذا " + L("ω_c") + " بوحدة rad/s. للتردد اقسم على " + L("2π") + ".")] : [W(wc / (2 * Math.PI), "conceptual", "هذا " + L("f_c") + " بالهرتز. السرعة الزاوية " + L("ω_c = 2πf_c = 1/RC") + ".")] }; }
    var Rr2 = R.pick([10, 100, 1000]), Lh = R.pick([1, 10, 100]) * 1e-3, wc2 = Rr2 / Lh; return { html: "مرشح RL: " + L("R = " + eng(Rr2, "Ω")) + " و " + L("L = " + eng(Lh, "H")) + ". أوجد " + (askF ? "تردد القطع " + L("f_c") + "." : "تردد القطع الزاوي " + L("ω_c") + "."), sym: askF ? "fc =" : "ωc =", ans: askF ? A(wc2 / (2 * Math.PI), "Hz", "Hz") : A(wc2, "rads"), steps: [EQ("ω_c = R/L = " + fmt(wc2) + " rad/s"), EQ("f_c = " + fmt(wc2 / (2 * Math.PI)) + " Hz")], hints: [L("ω_c = R/L") + " لدائرة RL."], wrong: [W(Rr2 * Lh, "formula", "ضربت " + L("R") + " في " + L("L") + ". " + L("ω_c = R/L") + ".")] };
  });

  def("c2-frequency", "lp-gain", 2, "مقدار المرشح عند تردد", function (R) {
    var k = R.pick([0.5, 1, 2, 5, 10]), hp = R.chance(), mag = hp ? (k / Math.sqrt(1 + k * k)) : 1 / Math.sqrt(1 + k * k), db = 20 * Math.log10(mag), ask = R.chance();
    return { html: "مرشح " + (hp ? "تمرير عالٍ" : "تمرير منخفض") + " من الرتبة الأولى تردد قطعه " + L("ω_c") + ". أوجد " + (ask ? "مقدار " + L("|H|") + " (نسبة) عند " + L("ω = " + k + "·ω_c") + "." : "المقدار بالديسيبل عند " + L("ω = " + k + "·ω_c") + "."), sym: ask ? "|H| =" : "dB =", ans: ask ? A(mag, "none") : A(db, "dB"), steps: [hp ? EQ("|H| = (ω/ω_c) / √(1 + (ω/ω_c)²) = " + fmt(mag)) : EQ("|H| = 1 / √(1 + (ω/ω_c)²) = " + fmt(mag)), EQ("|H|_dB = 20 log₁₀ " + fmt(mag) + " = " + fmt(db) + " dB")], hints: [hp ? L("|H| = (ω/ω_c)/√(1+(ω/ω_c)²)") + "." : L("|H| = 1/√(1+(ω/ω_c)²)") + "."], wrong: ask ? [W(1 / k, "conceptual", "هذا التقريب المقارب البعيد عن التردد. استخدم الصيغة الكاملة مع الجذر.")] : [W(10 * Math.log10(mag), "formula", "استخدمت 10 بدل 20. مقدار الجهد يستخدم " + L("20 log₁₀") + ".")] };
  });

  function figFilter(kind) {
    var top = 45, bot = 190, b = fx.vs(46, 117, "V" + S("in"), 14, 121) + fx.w("M46 101V" + top + "H70") + fx.w("M46 133V" + bot + "H300"), out = "<circle cx='300' cy='" + top + "' r='3.5'/><circle cx='300' cy='" + bot + "' r='3.5'/>" + fx.tx(332, 121, "V" + S("out"), "acc");
    if (kind === "LP") b += fx.res(70, top, 0, "R", 105, top - 16) + fx.w("M140 45H220V75") + fx.cap(220, 75, 90, "C", 250, 114) + fx.w("M220 135V190") + dot(220, 45) + fx.w("M220 45H300");
    if (kind === "HP") b += fx.cap(70, top, 0, "C", 100, top - 22) + fx.w("M130 45H220V75") + fx.res(220, 75, 90, "R", 250, 114) + fx.w("M220 145V190") + dot(220, 45) + fx.w("M220 45H300");
    if (kind === "BP") b += fx.ind(70, top, 0, "L", 100, top - 16) + fx.w("M130 45H140") + fx.cap(140, top, 0, "C", 170, top - 22) + fx.w("M200 45H240V75") + fx.res(240, 75, 90, "R", 270, 114) + fx.w("M240 145V190") + dot(240, 45) + fx.w("M240 45H300");
    if (kind === "BR") b += fx.res(70, top, 0, "R", 105, top - 16) + fx.w("M140 45H220V60") + fx.ind(220, 60, 90, "L", 250, 90) + fx.w("M220 120V125") + fx.cap(220, 125, 90, "C", 250, 156) + fx.w("M220 185V190") + dot(220, 45) + fx.w("M220 45H300");
    return svg(380, 215, b + out);
  }
  def("c2-frequency", "filter-type", 1, "نوع المرشح", function (R) {
    var k = R.pick(["LP", "HP", "BP", "BR"]), N_ = { LP: "تمرير منخفض (Low-pass)", HP: "تمرير عالٍ (High-pass)", BP: "تمرير نطاق (Band-pass)", BR: "إيقاف نطاق (Band-reject)" }, W_ = { LP: "المكثف يقصر الترددات العالية نحو الأرضي فتُحجب، وتمر المنخفضة.", HP: "المكثف على التوالي يحجب التيار المستمر والترددات المنخفضة، وتمر العالية.", BP: "عند رنين الملف والمكثف على التوالي تقل الممانعة فيمر التيار كاملًا إلى R، وبعيدًا عن الرنين يُحجب.", BR: "عند رنين الفرع LC تقل ممانعته جدًا فيقصر الخرج، وبعيدًا عنه يمر." };
    return { fig: figFilter(k), html: "الخرج مأخوذ كما في الشكل. ما نوع هذا المرشح السلبي؟", sym: "", ans: CHOICE(N_[k], W_[k], ["LP", "HP", "BP", "BR"].filter(function (x) { return x !== k; }).map(function (x) { return [N_[x], "تحقق من سلوك الدائرة عند التردد صفر وعند التردد اللانهائي. " + W_[k], "conceptual"]; })), steps: [], hints: ["اسأل: ماذا يحدث للخرج عند " + L("ω → 0") + " وعند " + L("ω → ∞") + "؟ المكثف مفتوح عند 0 وقصر عند ∞؛ والملف عكسه."] };
  });

  def("c2-frequency", "series-res", 2, "الرنين التوالي", function (R) {
    var Lh = R.pick([1, 10, 50, 100]) * 1e-3, C = R.pick([0.1, 1, 10, 100]) * 1e-6, w0 = 1 / Math.sqrt(Lh * C), askF = R.chance();
    return { html: "دائرة RLC توالي فيها " + L("L = " + eng(Lh, "H")) + " و " + L("C = " + eng(C, "F")) + ". أوجد " + (askF ? "تردد الرنين " + L("f₀") + "." : "تردد الرنين الزاوي " + L("ω₀") + "."), sym: askF ? "f0 =" : "ω0 =", ans: askF ? A(w0 / (2 * Math.PI), "Hz", "Hz") : A(w0, "rads"), steps: [EQ("ω₀ = 1/√(LC) = " + fmt(w0) + " rad/s"), EQ("f₀ = ω₀/2π = " + fmt(w0 / (2 * Math.PI)) + " Hz")], hints: ["عند الرنين " + L("ωL = 1/(ωC)") + " ومنه " + L("ω₀ = 1/√(LC)") + "."], wrong: askF ? [W(w0, "conceptual", "هذا " + L("ω₀") + " بوحدة rad/s. للتردد اقسم على " + L("2π") + ".")] : [W(1 / (Lh * C), "formula", "نسيت الجذر التربيعي. " + L("ω₀ = 1/√(LC)") + ".")] };
  });

  def("c2-frequency", "series-q", 2, "معامل الجودة وعرض النطاق", function (R) {
    var Lh = R.pick([10, 20, 50, 100]) * 1e-3, C = R.pick([1, 2, 5, 10]) * 1e-6, Rr = R.pick([5, 10, 20, 50]), w0 = 1 / Math.sqrt(Lh * C), Q = w0 * Lh / Rr, bw = Rr / Lh, ask = R.pick(["Q", "BW"]);
    return { chk: { kind: "serq", R: Rr, L: Lh, C: C, ask: ask }, html: "دائرة RLC توالي والخرج على المقاومة: " + L("R = " + Rr + " Ω") + " و " + L("L = " + eng(Lh, "H")) + " و " + L("C = " + eng(C, "F")) + ". أوجد " + (ask === "Q" ? "معامل الجودة " + L("Q") + "." : "عرض النطاق " + L("β") + " (rad/s)."), sym: ask === "Q" ? "Q =" : "β =", ans: ask === "Q" ? A(Q, "none") : A(bw, "rads"), steps: [EQ("ω₀ = " + fmt(w0) + " rad/s"), EQ("Q = ω₀L/R = " + fmt(Q) + " ، β = R/L = ω₀/Q = " + fmt(bw) + " rad/s")], hints: ["التوالي: " + L("Q = ω₀L/R") + " و " + L("β = R/L") + "."], wrong: ask === "Q" ? [W(Rr / (w0 * Lh), "formula", "قلبت النسبة. معامل الجودة " + L("Q = ω₀L/R") + " وهو كبير عندما تكون " + L("R") + " صغيرة.")] : [W(Rr * Lh, "formula", "ضربت بدل القسمة. " + L("β = R/L") + ".")] };
  });

  def("c2-frequency", "bode-asym", 2, "مخطط بود: الميل", function (R) {
    var k = R.pick([10, 100, 1000]), db = -20 * Math.log10(Math.sqrt(1 + k * k));
    return { html: "مرشح تمرير منخفض من الرتبة الأولى بربح 0 dB في النطاق المار. ما ربحه تقريبًا عند تردد " + L(k + "×") + " تردد القطع؟", sym: "dB =", ans: A(db, "dB"), steps: [EQ("الميل −20 dB/decade: " + Math.log10(k) + " decade → " + fmt(-20 * Math.log10(k)) + " dB"), "والقيمة الدقيقة " + EQ(fmt(db) + " dB")], hints: ["بعد تردد القطع ينخفض المقدار 20 dB مع كل decade (عشرة أضعاف التردد)."], wrong: [W(-3.01, "conceptual", "هذا الربح عند تردد القطع نفسه. بعده ينخفض 20 dB لكل decade.")] };
  });

  def("c2-frequency", "bode-tf", 2, "ربح دالة تحويل", function (R) {
    var K = R.pick([10, 100, 1000]), k = R.pick([1, 10, 100]), mag = K / Math.sqrt(1 + k * k), db = 20 * Math.log10(mag);
    return { html: "دالة تحويل " + L("H(jω) = " + K + " / (1 + jω/ω₁)") + ". أوجد مقدارها بالديسيبل عند " + L("ω = " + k + "·ω₁") + ".", sym: "dB =", ans: A(db, "dB"), steps: [EQ("|H| = " + K + " / √(1 + " + k + "²) = " + fmt(mag)), EQ("|H|_dB = 20 log₁₀(" + fmt(mag) + ") = " + fmt(db) + " dB")], hints: ["الربح عند التردد الصفري " + L("20 log₁₀ K") + " ثم يتناقص بحسب " + L("1/√(1+(ω/ω₁)²)") + "."], wrong: [W(20 * Math.log10(K), "conceptual", "هذا الربح عند التردد الصفري (النطاق المار). عند " + L(k + "·ω₁") + " يكون قد انخفض.")] };
  });

  def("c2-frequency", "parallel-res", 3, "الرنين التوازي", function (R) {
    var Lh = R.pick([10, 20, 50, 100]) * 1e-3, C = R.pick([1, 2, 5, 10]) * 1e-6, Rr = R.pick([200, 500, 1000, 2000]), w0 = 1 / Math.sqrt(Lh * C), Q = Rr / (w0 * Lh), bw = 1 / (Rr * C), ask = R.pick(["Q", "BW"]);
    return { chk: { kind: "parbw", R: Rr, L: Lh, C: C, ask: ask }, html: "دائرة RLC متوازية مثالية: " + L("R = " + Rr + " Ω") + " و " + L("L = " + eng(Lh, "H")) + " و " + L("C = " + eng(C, "F")) + ". أوجد " + (ask === "Q" ? "معامل الجودة " + L("Q") + "." : "عرض النطاق " + L("β") + " (rad/s)."), sym: ask === "Q" ? "Q =" : "β =", ans: ask === "Q" ? A(Q, "none") : A(bw, "rads"), steps: [EQ("ω₀ = " + fmt(w0) + " rad/s"), EQ("Q = R/(ω₀L) = ω₀RC = " + fmt(Q) + " ، β = 1/(RC) = " + fmt(bw) + " rad/s")], hints: ["التوازي: " + L("β = 1/(RC)") + " و " + L("Q = ω₀/β = R/(ω₀L)") + " (عكس التوالي)."], wrong: ask === "Q" ? [W(w0 * Lh / Rr, "formula", "هذه صيغة التوالي. في التوازي " + L("Q = R/(ω₀L)") + ".")] : [W(Rr / Lh, "formula", "هذه صيغة التوالي " + L("R/L") + ". في التوازي " + L("β = 1/(RC)") + ".")] };
  });

  def("c2-frequency", "bp-cutoffs", 3, "ترددا القطع للمرشح الممرِّر للنطاق", function (R) {
    var Lh = R.pick([10, 20, 50]) * 1e-3, C = R.pick([1, 2, 5]) * 1e-6, Rr = R.pick([5, 10, 20, 50]), w0 = 1 / Math.sqrt(Lh * C), al = Rr / (2 * Lh), wc1 = -al + Math.sqrt(al * al + w0 * w0), wc2 = al + Math.sqrt(al * al + w0 * w0), hi = R.chance();
    return { chk: { kind: "bp", R: Rr, L: Lh, C: C, hi: hi }, html: "مرشح RLC توالي ممرِّر للنطاق (الخرج على R): " + L("R = " + Rr + " Ω") + " و " + L("L = " + eng(Lh, "H")) + " و " + L("C = " + eng(C, "F")) + ". أوجد تردد القطع " + (hi ? "الأعلى " + L("ω_c2") : "الأدنى " + L("ω_c1")) + " (rad/s).", sym: hi ? "ωc2 =" : "ωc1 =", ans: A(hi ? wc2 : wc1, "rads"), steps: [EQ("α = R/(2L) = " + fmt(al) + " ، ω₀ = " + fmt(w0) + " rad/s"), EQ("ω_c1,2 = ∓α + √(α² + ω₀²) = " + fmt(wc1) + " ، " + fmt(wc2) + " rad/s")], hints: [L("ω_c1,2 = ∓R/(2L) + √((R/2L)² + 1/(LC))") + "."], wrong: [W(hi ? w0 + al : w0 - al, "conceptual", "قرّبت بجمع وطرح " + L("α") + " إلى " + L("ω₀") + ". الصيغة الدقيقة تتضمن الجذر " + L("√(α²+ω₀²)") + ".")] };
  });

  /* ================= 13. Two-port networks ================= */
  var TP_SETS = {
    z: { names: ["z11", "z12", "z21", "z22"], unit: "Ω", cond: ["i₂ = 0 (المنفذ 2 مفتوح)", "i₁ = 0 (المنفذ 1 مفتوح)", "i₂ = 0 (المنفذ 2 مفتوح)", "i₁ = 0 (المنفذ 1 مفتوح)"], rel: ["v₁ / i₁", "v₁ / i₂", "v₂ / i₁", "v₂ / i₂"], ukey: ["Ohm", "Ohm", "Ohm", "Ohm"] },
    y: { names: ["y11", "y12", "y21", "y22"], cond: ["v₂ = 0 (المنفذ 2 مقصور)", "v₁ = 0 (المنفذ 1 مقصور)", "v₂ = 0 (المنفذ 2 مقصور)", "v₁ = 0 (المنفذ 1 مقصور)"], rel: ["i₁ / v₁", "i₁ / v₂", "i₂ / v₁", "i₂ / v₂"], ukey: ["S", "S", "S", "S"] },
    h: { names: ["h11", "h12", "h21", "h22"], cond: ["v₂ = 0 (المنفذ 2 مقصور)", "i₁ = 0 (المنفذ 1 مفتوح)", "v₂ = 0 (المنفذ 2 مقصور)", "i₁ = 0 (المنفذ 1 مفتوح)"], rel: ["v₁ / i₁", "v₁ / v₂", "i₂ / i₁", "i₂ / v₂"], ukey: ["Ohm", "none", "none", "S"] },
    g: { names: ["g11", "g12", "g21", "g22"], cond: ["i₂ = 0 (المنفذ 2 مفتوح)", "v₁ = 0 (المنفذ 1 مقصور)", "i₂ = 0 (المنفذ 2 مفتوح)", "v₁ = 0 (المنفذ 1 مقصور)"], rel: ["i₁ / v₁", "i₁ / i₂", "v₂ / v₁", "v₂ / i₂"], ukey: ["S", "none", "none", "Ohm"] }
  };
  var VARS = { "v₁": "V", "v₂": "V", "i₁": "A", "i₂": "A" };
  def("c2-two-port", "tp-measure", 1, "تعريف بارامترات المنفذين", function (R) {
    var sb = function (t) { return t.replace(/\d/g, function (d) { return "₀₁₂₃₄₅₆₇₈₉"[d]; }); }, set = R.pick(["z", "y", "h", "g"]), idx = R.pick([0, 1, 2, 3]), D = TP_SETS[set], rel = D.rel[idx].split(" / "), num = rel[0], den = rel[1];
    var ans = R.pick([0.5, 2, 4, 5, 10, 20, 0.1, 0.25]), dv = R.pick([1, 2, 5, 10]);
    var numV = ans * dv, text = function (name, val) { var u = VARS[name]; return L(name + " = " + fmt(val) + " " + u); };
    return { html: "اختبار على شبكة منفذين عند الشرط " + L(D.cond[idx]) + " أعطى " + text(num, numV) + " و " + text(den, dv) + ". أوجد البارامتر " + L(sb(D.names[idx])) + " (من مجموعة " + L(set) + ").", sym: sb(D.names[idx]) + " =", ans: A(ans, D.ukey[idx]), steps: [EQ(sb(D.names[idx]) + " = " + D.rel[idx] + " = " + fmt(numV) + " / " + fmt(dv) + " = " + fmt(ans))], hints: ["بارامتر " + L(sb(D.names[idx])) + " = " + L(D.rel[idx]) + " عند الشرط " + L(D.cond[idx]) + "."], wrong: [W(dv / numV, "formula", "قلبت النسبة. " + L(sb(D.names[idx]) + " = " + D.rel[idx]) + ".")] };
  });

  function figTee(a, b, c) { return svg(380, 190, fx.w("M30 45H60") + fx.res(60, 45, 0, a, 95, 29) + fx.w("M130 45H150") + fx.res(150, 45, 0, b, 185, 29) + fx.w("M220 45H340") + fx.w("M142 45V70") + fx.res(142, 70, 90, c, 120, 104).replace("translate(142 70) rotate(90)", "translate(142 70) rotate(90)") + fx.w("M142 140V160M30 160H340") + dot(142, 45) + fx.tx(20, 49, "1") + fx.tx(352, 49, "2") + "<circle cx='30' cy='45' r='3.5'/><circle cx='30' cy='160' r='3.5'/><circle cx='340' cy='45' r='3.5'/><circle cx='340' cy='160' r='3.5'/>"); }
  def("c2-two-port", "tp-T", 2, "بارامترات z لشبكة T", function (R) {
    var Ra = R.pick([10, 20, 30]), Rb = R.pick([10, 20, 40]), Rc = R.pick([20, 30, 60]), ix = R.pick([0, 1, 2]), vals = [Ra + Rc, Rc, Rb + Rc], nm = ["z₁₁", "z₁₂ = z₂₁", "z₂₂"], f = ["R_a + R_c", "R_c", "R_b + R_c"];
    return { chk: { kind: "tee", Ra: Ra, Rb: Rb, Rc: Rc, ix: ix }, fig: figTee("R" + S("a"), "R" + S("b"), "R" + S("c")), html: "شبكة T مقاومية: " + L("R_a = " + Ra + " Ω") + " و " + L("R_b = " + Rb + " Ω") + " و " + L("R_c = " + Rc + " Ω") + " (المقاومة " + L("R_c") + " هي الفرع الجانبي المشترك). أوجد " + L(nm[ix]) + ".", sym: ["z11 =", "z12 =", "z22 ="][ix], ans: A(vals[ix], "Ohm"), steps: [ix === 1 ? "بفتح المنفذ 1 ثم 2 نجد أن الفرع المشترك فقط هو الذي يظهر: " + EQ("z₁₂ = z₂₁ = R_c = " + Rc + " Ω") : EQ(nm[ix] + " = " + f[ix] + " = " + vals[ix] + " Ω")], hints: ["z₁₁ = جهد المنفذ 1 ÷ تياره والمنفذ 2 مفتوح: ترى المقاومة التوالي " + L("R_a") + " مع الفرع المشترك " + L("R_c") + "."], wrong: [W(ix === 1 ? Ra + Rc : Rc, "conceptual", ix === 1 ? "هذه قيمة " + L("z₁₁") + ". " + L("z₁₂") + " هو الفرع المشترك " + L("R_c") + " فقط." : "نسيت إضافة الفرع المشترك " + L("R_c") + " أو أضفته مرتين.")] };
  });

  function figPi(a, b, c) { return svg(380, 190, fx.w("M30 45H80M80 45H110") + fx.dot(80, 45) + fx.res(110, 45, 0, c, 145, 29) + fx.w("M180 45H300M300 45H340") + fx.dot(300, 45) + fx.w("M80 45V70") + fx.res(80, 70, 90, a, 56, 104) + fx.w("M80 130V160M30 160H340M300 45V70") + fx.res(300, 70, 90, b, 332, 104) + fx.w("M300 130V160") + fx.dot(80, 160) + fx.dot(300, 160) + "<circle cx='30' cy='45' r='3.5'/><circle cx='30' cy='160' r='3.5'/><circle cx='340' cy='45' r='3.5'/><circle cx='340' cy='160' r='3.5'/>" + fx.tx(20, 49, "1") + fx.tx(352, 49, "2")); }
  def("c2-two-port", "tp-pi", 2, "بارامترات y لشبكة Π", function (R) {
    var Ra = R.pick([10, 20, 50]), Rb = R.pick([10, 25, 50]), Rc = R.pick([5, 10, 20]), ix = R.pick([0, 1, 2]), Ya = 1 / Ra, Yb = 1 / Rb, Yc = 1 / Rc, vals = [Ya + Yc, -Yc, Yb + Yc], nm = ["y₁₁", "y₁₂ = y₂₁", "y₂₂"], f = ["1/R_a + 1/R_c", "−1/R_c", "1/R_b + 1/R_c"];
    return { chk: { kind: "pi", Ra: Ra, Rb: Rb, Rc: Rc, ix: ix }, fig: figPi("R" + S("a"), "R" + S("b"), "R" + S("c")), html: "شبكة Π مقاومية: " + L("R_a = " + Ra + " Ω") + " (جانبية عند المنفذ 1) و " + L("R_b = " + Rb + " Ω") + " (جانبية عند المنفذ 2) و " + L("R_c = " + Rc + " Ω") + " (توالي بين المنفذين). أوجد " + L(nm[ix]) + " بوحدة mS.", sym: ["y11 =", "y12 =", "y22 ="][ix], ans: A(vals[ix], "S", "mS"), steps: [EQ(nm[ix] + " = " + f[ix] + " = " + fmt(vals[ix] * 1e3) + " mS")], hints: ["مع قصر أحد المنفذين: " + L("y₁₁") + " = موصلية ما يراه المنفذ 1، و" + L("y₁₂ = −1/R_c") + " (الإشارة سالبة بسبب اتجاه المرجع)."], wrong: [W(ix === 1 ? Yc : Ya + Yb + Yc, "sign", ix === 1 ? "الإشارة: " + L("y₁₂ = −y_c") + " لأن تيار المنفذ 1 مرجعه نحو الداخل." : "جمعت الموصليات الثلاث. كل منفذ يرى موصليته الجانبية مع الموصلية بين المنفذين فقط.")] };
  });

  function zmat(R) {
    for (var k = 0; k < 20; k++) {
      var z11 = R.pick([20, 30, 40, 50, 60]), z12 = R.pick([5, 10, 20]), z21 = R.pick([10, 20, 30, 40]), z22 = R.pick([10, 20, 30, 50]), d = z11 * z22 - z12 * z21;
      if (d > 50) return { z11: z11, z12: z12, z21: z21, z22: z22, d: d };
    }
    return { z11: 40, z12: 10, z21: 20, z22: 30, d: 1000 };
  }
  var zt = function (m) { return L("z₁₁ = " + m.z11 + " Ω") + " و " + L("z₁₂ = " + m.z12 + " Ω") + " و " + L("z₂₁ = " + m.z21 + " Ω") + " و " + L("z₂₂ = " + m.z22 + " Ω"); };
  def("c2-two-port", "tp-z-to-y", 3, "التحويل من z إلى y", function (R) {
    var m = zmat(R), ix = R.pick(["y11", "y12", "y21", "y22"]), v = { y11: m.z22 / m.d, y12: -m.z12 / m.d, y21: -m.z21 / m.d, y22: m.z11 / m.d }[ix], f = { y11: "z₂₂/Δz", y12: "−z₁₂/Δz", y21: "−z₂₁/Δz", y22: "z₁₁/Δz" }[ix];
    return { chk: { kind: "z2y", m: m, ix: ix }, html: "شبكة منفذين: " + zt(m) + ". أوجد " + L(ix) + " بوحدة mS.", sym: ix + " =", ans: A(v, "S", "mS"), steps: [EQ("Δz = z₁₁z₂₂ − z₁₂z₂₁ = " + m.d + " Ω²"), EQ(ix + " = " + f + " = " + fmt(v * 1e3) + " mS")], hints: ["مصفوفة y هي معكوس مصفوفة z: " + L("[y] = [z]⁻¹") + " أي " + L("y₁₁ = z₂₂/Δz") + " و " + L("y₁₂ = −z₁₂/Δz") + "."], wrong: [W(1 / ({ y11: m.z11, y12: m.z12, y21: m.z21, y22: m.z22 }[ix]), "conceptual", "قلبت كل عنصر على حدة. معكوس المصفوفة يعني " + L("[z]⁻¹") + " وليس معكوس كل عنصر.")] };
  });

  def("c2-two-port", "tp-z-to-h", 3, "التحويل من z إلى h", function (R) {
    var m = zmat(R), ix = R.pick(["h11", "h12", "h21", "h22"]), v = { h11: m.d / m.z22, h12: m.z12 / m.z22, h21: -m.z21 / m.z22, h22: 1 / m.z22 }[ix], f = { h11: "Δz/z₂₂", h12: "z₁₂/z₂₂", h21: "−z₂₁/z₂₂", h22: "1/z₂₂" }[ix], u = { h11: "Ohm", h12: "none", h21: "none", h22: "S" }[ix];
    return { chk: { kind: "z2h", m: m, ix: ix }, html: "شبكة منفذين: " + zt(m) + ". أوجد " + L(ix) + ".", sym: ix + " =", ans: A(v, u), steps: [EQ("Δz = " + m.d), EQ(ix + " = " + f + " = " + fmt(v))], hints: ["من المعادلة الثانية " + L("v₂ = z₂₁i₁ + z₂₂i₂") + " اعزل " + L("i₂") + " ثم عوّض في الأولى."], wrong: [W(ix === "h21" ? m.z21 / m.z22 : -v, "sign", "الإشارة: " + L("h₂₁ = −z₂₁/z₂₂") + " وبقية الأطراف حسب الصيغة.")] };
  });

  def("c2-two-port", "tp-gain", 3, "كسب الجهد لشبكة محمّلة", function (R) {
    var m = zmat(R), RL = R.pick([10, 20, 50, 100]), Av = m.z21 * RL / (m.z11 * RL + m.d);
    return { chk: { kind: "tpgain", m: m, RL: RL }, html: "شبكة منفذين: " + zt(m) + ". وُصل بالمنفذ 2 حمل " + N(RL, "Ω") + ". أوجد كسب الجهد " + L("A_v = v₂/v₁") + ".", sym: "Av =", ans: A(Av, "none"), steps: ["من " + L("v₂ = −i₂R_L") + " وعلاقتي z:", EQ("A_v = z₂₁R_L / (z₁₁R_L + Δz) = " + fmt(m.z21 * RL) + " / " + fmt(m.z11 * RL + m.d) + " = " + fmt(Av))], hints: ["عوّض " + L("i₂ = −v₂/R_L") + " في معادلتي z وأوجد " + L("v₂/v₁") + "."], wrong: [W(m.z21 / m.z11, "conceptual", "أهملت الحمل وتأثير " + L("z₂₂") + ". الكسب يعتمد على " + L("R_L") + " و " + L("Δz") + ".")] };
  });

  def("c2-two-port", "tp-zin", 3, "ممانعة الدخل لشبكة محمّلة", function (R) {
    var m = zmat(R), RL = R.pick([10, 20, 50, 100]), Zin = m.z11 - m.z12 * m.z21 / (m.z22 + RL);
    return { chk: { kind: "tpzin", m: m, RL: RL }, html: "شبكة منفذين: " + zt(m) + ". وُصل بالمنفذ 2 حمل " + N(RL, "Ω") + ". أوجد ممانعة الدخل " + L("Z_in = v₁/i₁") + ".", sym: "Zin =", ans: A(Zin, "Ohm"), steps: [EQ("Z_in = z₁₁ − z₁₂z₂₁/(z₂₂ + R_L) = " + m.z11 + " − " + m.z12 * m.z21 + " / " + (m.z22 + RL) + " = " + fmt(Zin) + " Ω")], hints: ["من " + L("v₂ = −i₂R_L") + " و " + L("v₂ = z₂₁i₁ + z₂₂i₂") + " نحصل على " + L("i₂ = −z₂₁i₁/(z₂₂+R_L)") + " ثم عوّض في معادلة " + L("v₁") + "."], wrong: [W(m.z11, "conceptual", "أخذت " + L("z₁₁") + " فقط (المنفذ 2 مفتوح). الحمل على المنفذ 2 يؤثر في ما يراه المنفذ 1.")] };
  });

  def("c2-two-port", "tp-reciprocal", 2, "التبادلية والتناظر", function (R) {
    var recip = R.chance(), sym = R.chance(), z11 = R.pick([20, 30, 40]), z22 = sym ? z11 : z11 + R.pick([10, 20]), z12 = R.pick([5, 10, 15]), z21 = recip ? z12 : z12 + R.pick([5, 10, 20]);
    var lab = recip ? (sym ? "تبادلية ومتناظرة" : "تبادلية وغير متناظرة") : (sym ? "غير تبادلية ومتناظرة (ظاهريًا)" : "غير تبادلية وغير متناظرة");
    var all = ["تبادلية ومتناظرة", "تبادلية وغير متناظرة", "غير تبادلية ومتناظرة (ظاهريًا)", "غير تبادلية وغير متناظرة"];
    var why = "التبادلية: " + L("z₁₂ = z₂₁") + " (" + (recip ? "متحققة" : "غير متحققة") + "). التناظر: " + L("z₁₁ = z₂₂") + " (" + (sym ? "متحقق" : "غير متحقق") + ").";
    return { html: "شبكة منفذين بارامتراتها " + L("z₁₁ = " + z11 + " Ω") + " و " + L("z₁₂ = " + z12 + " Ω") + " و " + L("z₂₁ = " + z21 + " Ω") + " و " + L("z₂₂ = " + z22 + " Ω") + ". أي وصف صحيح؟", sym: "", ans: CHOICE(lab, why, all.filter(function (x) { return x !== lab; }).map(function (x) { return [x, why, "conceptual"]; })), steps: [], hints: ["شبكة تبادلية إذا " + L("z₁₂ = z₂₁") + "، ومتناظرة إذا " + L("z₁₁ = z₂₂") + "."] };
  });
})(typeof window !== "undefined" ? window : globalThis);
