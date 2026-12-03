/* CircuitVision — homework-style generators for Circuits 1 and Circuits 2 (Nilsson ch. 2–4, 6–11, 14–18 tutorials).
   Same idea as hw-signals.js: new numbers on every attempt, the answer computed here, a worked solution for the review.
   Circuits are described in words (no figure); tests/hwbank.test.js re-solves the network generators with an independent solver. */
(function (G) {
  "use strict";
  var HW = G.CV.hw, u = HW.u, m = u.m, n = u.n, ri = u.ri, pick = u.pick, C = u.c, C1 = "circuits-1", C2 = "circuits-2";
  var PI = Math.PI, D2R = PI / 180;
  function deg(a) { return a / D2R; }
  function R(x) { return n(x) + " Ω"; }
  function dbg(q, d) { q.dbg = d; return q; }
  function cs(z) { var a = n(z[0]), b = n(Math.abs(z[1])); return a + (z[1] < 0 ? " − j" : " + j") + b; }
  function polar(z) { return n(C.abs(z)) + "∠" + n(deg(C.arg(z))) + "°"; }
  /* real Gaussian elimination, A·x = b */
  function solve(A, b) {
    var N = b.length, M = A.map(function (r, i) { return r.concat([b[i]]); }), i, j, k, p, t, f;
    for (i = 0; i < N; i++) {
      p = i; for (j = i + 1; j < N; j++) if (Math.abs(M[j][i]) > Math.abs(M[p][i])) p = j;
      t = M[i]; M[i] = M[p]; M[p] = t;
      for (j = i + 1; j < N; j++) { f = M[j][i] / M[i][i]; for (k = i; k <= N; k++) M[j][k] -= f * M[i][k]; }
    }
    var x = new Array(N);
    for (i = N - 1; i >= 0; i--) { t = M[i][N]; for (j = i + 1; j < N; j++) t -= M[i][j] * x[j]; x[i] = t / M[i][i]; }
    return x;
  }
  function par(a, b) { return a * b / (a + b); }
  var RV = [10, 12, 15, 18, 20, 22, 24, 25, 30, 36, 40, 45, 50, 60, 75, 80, 100, 120, 150, 200];   // Ω, friendly values

  /* ================= Circuits 1 · chapter 1: circuit variables ================= */
  HW.add("c1-power-sign", C1, "c1-variables-4", "Nilsson ch. 1–2 · Tutorial (power and the passive sign convention)", function (r) {
    var v = ri(r, 2, 40) * pick(r, [1, -1]), i = ri(r, 1, 20) * pick(r, [1, -1]) / 2, passive = r() < 0.5, P = passive ? v * i : -v * i;
    return HW.num("عنصر جهده " + m("v = " + v + " V") + " وتياره " + m("i = " + n(i) + " A") + ". " + (passive ? "التيار يدخل من الطرف الموجب (اصطلاح الإشارة السالبة للمستقبِل passive)." : "التيار يدخل من الطرف السالب (أي يخرج من الطرف الموجب).") + " ما القدرة التي <b>يمتصها</b> العنصر؟ (القيمة السالبة تعني أنه يولّد قدرة)", P,
      [passive ? "التيار يدخل من الطرف الموجب ⇒ " + m("p = v·i") : "التيار يدخل من الطرف السالب ⇒ " + m("p = −v·i"), m("p = " + (passive ? "" : "−") + "(" + v + ")(" + n(i) + ") = " + n(P) + " W"), P >= 0 ? "القدرة موجبة: العنصر يمتص." : "القدرة سالبة: العنصر يولّد."], { unit: "W" });
  });

  /* ================= chapter 2: circuit elements ================= */
  HW.add("c1-kvl", C1, "c1-elements-3", "Nilsson ch. 2 · Tutorial Chapter 2 (KVL on a series loop)", function (r) {
    var r1 = pick(r, RV), r2 = pick(r, RV), r3 = pick(r, RV), v1 = ri(r, 20, 90), v2 = ri(r, 5, 18), i = (v1 - v2) / (r1 + r2 + r3), vr2 = i * r2;
    return HW.num("حلقة واحدة تحوي مصدر جهد " + m(v1 + " V") + " ومصدر جهد " + m(v2 + " V") + " يعاكسه في الاتجاه، ومقاومات " + m(R(r1)) + " و " + m(R(r2)) + " و " + m(R(r3)) + " على التوالي. ما الجهد على المقاومة " + m(R(r2)) + "؟", vr2,
      ["نطبّق KVL: " + m(v1 + " − " + v2 + " = i(" + r1 + "+" + r2 + "+" + r3 + ")"), m("i = " + n(v1 - v2) + "/" + (r1 + r2 + r3) + " = " + n(i) + " A"), m("v = i·" + r2 + " = " + n(vr2) + " V")], { unit: "V" });
  });
  HW.add("c1-dep", C1, "c1-elements-4", "Nilsson ch. 2 · Tutorial Chapter 2 (dependent sources)", function (r) {
    if (r() < 0.5) {
      var vs = ri(r, 10, 60), r1 = pick(r, RV), r2 = pick(r, RV), k = ri(r, 2, 30), i = vs / (r1 + r2 + k);
      return HW.num("حلقة تحوي مصدر جهد " + m(vs + " V") + " و " + m(R(r1)) + " و " + m(R(r2)) + " ومصدر جهد تابع " + m(k + "·i") + " (يهبط بالجهد في اتجاه التيار " + m("i") + " ويقاس بالفولت عندما i بالأمبير). أوجد " + m("i") + " بالأمبير.", i,
        ["KVL: " + m(vs + " = " + r1 + "i + " + r2 + "i + " + k + "i"), m("i = " + vs + "/" + (r1 + r2 + k) + " = " + n(i) + " A")], { unit: "A" });
    }
    var is = ri(r, 2, 20), rr = pick(r, RV), a = ri(r, 1, 6), v = is * rr / (1 + a);
    return HW.num("مصدر تيار " + m(is + " A") + " يغذي عقدة متصلة بمقاومة " + m(R(rr)) + " إلى الأرض ومصدر تيار تابع يسحب " + m(a + "·i_x") + " من نفس العقدة حيث " + m("i_x") + " هو التيار في المقاومة. أوجد جهد العقدة.", v,
      ["KCL: " + m(is + " = v/" + rr + " + " + a + "·v/" + rr), m("v = " + is + "·" + rr + "/(1+" + a + ") = " + n(v) + " V")], { unit: "V" });
  });

  /* ================= chapter 3: resistive circuits ================= */
  HW.add("c1-req", C1, "c1-resistive-2", "Tutorial Chapter 3 · Q 3.7, 3.9 (equivalent resistance)", function (r) {
    var r1 = pick(r, RV), r2 = pick(r, RV), r3 = pick(r, RV), r4 = pick(r, RV), kind = ri(r, 0, 1), req, st;
    if (kind === 0) { var s = r3 + r4; req = r1 + par(r2, s);
      st = [m(R(r3) + " و " + R(r4) + " على التوالي: " + s + " Ω"), "تتوازى مع " + m(R(r2)) + ": " + m(n(par(r2, s)) + " Ω"), "ثم تتسلسل مع " + m(R(r1)) + ": " + m("Req = " + n(req) + " Ω")];
      return HW.num("المقاومة " + m(R(r1)) + " على التوالي مع مجموعة: " + m(R(r2)) + " موصولة على التوازي مع (" + m(R(r3)) + " على التوالي مع " + m(R(r4)) + "). ما المقاومة المكافئة بين الطرفين؟", req, st, { unit: "Ω" }); }
    var a = par(r1, r2), b = par(r3, r4); req = a + b;
    return HW.num("مجموعتان على التوالي: الأولى " + m(R(r1)) + " على التوازي مع " + m(R(r2)) + "، والثانية " + m(R(r3)) + " على التوازي مع " + m(R(r4)) + ". ما المقاومة المكافئة الكلية؟", req,
      [m("R₁₂ = " + r1 + "‖" + r2 + " = " + n(a) + " Ω"), m("R₃₄ = " + r3 + "‖" + r4 + " = " + n(b) + " Ω"), m("Req = " + n(req) + " Ω")], { unit: "Ω" });
  });
  HW.add("c1-divider", C1, "c1-resistive-3", "Tutorial Chapter 3 · Q 3.13 (divider with a load)", function (r) {
    if (r() < 0.6) {
      var vs = ri(r, 6, 120), r1 = pick(r, RV), r2 = pick(r, RV), rl = pick(r, RV), rp = par(r2, rl), vo = vs * rp / (r1 + rp);
      return HW.num("مقسّم جهد: مصدر " + m(vs + " V") + " ثم " + m(R(r1)) + " على التوالي، ثم " + m(R(r2)) + " إلى الأرض. وُصل حِمل " + m(R(rl)) + " على التوازي مع " + m(R(r2)) + ". ما جهد الخرج على الحِمل؟", vo,
        [m(R(r2) + " ‖ " + R(rl) + " = " + n(rp) + " Ω"), "قاعدة مقسّم الجهد: " + m("vo = " + vs + "·" + n(rp) + "/(" + r1 + "+" + n(rp) + ") = " + n(vo) + " V")], { unit: "V" });
    }
    var is = ri(r, 2, 40), a = pick(r, RV), b = pick(r, RV), ia = is * b / (a + b);
    return HW.num("تيار " + m(is + " A") + " يتفرع إلى مقاومتين على التوازي " + m(R(a)) + " و " + m(R(b)) + ". ما التيار المار في " + m(R(a)) + "؟", ia,
      ["قاعدة مقسّم التيار: التيار في الفرع = التيار الكلي × (المقاومة الأخرى)/(مجموع المقاومتين)", m("i = " + is + "·" + b + "/(" + a + "+" + b + ") = " + n(ia) + " A")], { unit: "A" });
  });
  HW.add("c1-delta-wye", C1, "c1-resistive-5", "Tutorial Chapter 3 · Δ–Y transformation", function (r) {
    var ab = pick(r, RV), bc = pick(r, RV), ca = pick(r, RV), S = ab + bc + ca, which = ri(r, 0, 2),
      names = [["Ra", "Rab·Rca", ab * ca, "a"], ["Rb", "Rab·Rbc", ab * bc, "b"], ["Rc", "Rbc·Rca", bc * ca, "c"]], w = names[which], ans = w[2] / S;
    return HW.num("شبكة دلتا مقاوماتها " + m("Rab = " + ab + " Ω, Rbc = " + bc + " Ω, Rca = " + ca + " Ω") + ". حوّلها إلى نجمة (Y) وأوجد المقاومة " + m(w[0]) + " المتصلة بالعقدة " + m(w[3]) + ".", ans,
      ["مجموع مقاومات الدلتا: " + m("ΣR = " + S + " Ω"), m(w[0] + " = (" + w[1] + ")/ΣR = " + w[2] + "/" + S + " = " + n(ans) + " Ω")], { unit: "Ω" });
  });

  /* ================= chapter 4: circuit analysis techniques ================= */
  HW.add("c1-node", C1, "c1-techniques-1", "Node-voltage problems (Ch. 4 · Node Method)", function (r) {
    var g1 = pick(r, RV), g2 = pick(r, RV), g3 = pick(r, RV), i1 = ri(r, 1, 12), i2 = ri(r, 1, 12), which = ri(r, 1, 2);
    var G = [[1 / g1 + 1 / g2, -1 / g2], [-1 / g2, 1 / g2 + 1 / g3]], b = [i1, -i2], v = solve(G, b);
    return dbg(HW.num("عقدتان 1 و 2 وعقدة مرجعية: " + m(R(g1)) + " من العقدة 1 إلى المرجع، " + m(R(g2)) + " بين العقدتين، " + m(R(g3)) + " من العقدة 2 إلى المرجع. مصدر تيار " + m(i1 + " A") + " يدخل العقدة 1، ومصدر تيار " + m(i2 + " A") + " يخرج من العقدة 2. أوجد " + m("v" + which) + ".", v[which - 1],
      ["KCL عند العقدة 1: " + m("v₁/" + g1 + " + (v₁−v₂)/" + g2 + " = " + i1), "KCL عند العقدة 2: " + m("(v₂−v₁)/" + g2 + " + v₂/" + g3 + " = −" + i2), "حل المعادلتين: " + m("v₁ = " + n(v[0]) + " V, v₂ = " + n(v[1]) + " V")], { unit: "V" }), { G: G, b: b, ans: v[which - 1] });
  });
  HW.add("c1-mesh", C1, "c1-techniques-4", "Lecture 13 · mesh-current problems", function (r) {
    var r1 = pick(r, RV), r2 = pick(r, RV), r3 = pick(r, RV), v1 = ri(r, 10, 80), v2 = ri(r, 10, 80), which = ri(r, 0, 1);
    var A = [[r1 + r3, -r3], [-r3, r2 + r3]], b = [v1, -v2], i = solve(A, b), ans = which === 0 ? i[1] : (i[0] - i[1]) * r3;
    return dbg(HW.num("شبكة بعروتين (mesh). العروة 1 فيها مصدر " + m(v1 + " V") + " و " + m(R(r1)) + "؛ العروة 2 فيها مصدر " + m(v2 + " V") + " (يعاكس اتجاه الدوران) و " + m(R(r2)) + "؛ والمقاومة المشتركة " + m(R(r3)) + ". الاتجاه المختار للتيارين " + m("i₁, i₂") + " مع عقارب الساعة. " + (which === 0 ? "أوجد " + m("i₂") + " بالأمبير." : "أوجد الجهد على المقاومة المشتركة بالاتجاه " + m("i₁ − i₂") + "."), ans,
      ["عروة 1: " + m("(" + r1 + "+" + r3 + ")i₁ − " + r3 + "i₂ = " + v1), "عروة 2: " + m("−" + r3 + "i₁ + (" + r2 + "+" + r3 + ")i₂ = −" + v2), "الحل: " + m("i₁ = " + n(i[0]) + " A, i₂ = " + n(i[1]) + " A"), which === 0 ? "" : m("v = (i₁ − i₂)·" + r3 + " = " + n(ans) + " V")].filter(Boolean), { unit: which === 0 ? "A" : "V" }), { A: A, b: b, ans: ans, which: which, r3: r3 });
  });
  HW.add("c1-source-transform", C1, "c1-techniques-8", "Ch. 4 solved problems · source transformation", function (r) {
    var vs = ri(r, 6, 90), rs = pick(r, RV), rl = pick(r, RV), isc = vs / rs, il = vs / (rs + rl);
    return HW.num("مصدر جهد " + m(vs + " V") + " على التوالي مع " + m(R(rs)) + ". حوّله إلى مصدر تيار (تحويل المصدر) ثم أوجد التيار في حِمل " + m(R(rl)) + " موصول بالطرفين.", il,
      ["تيار المصدر المكافئ: " + m("Is = Vs/Rs = " + vs + "/" + rs + " = " + n(isc) + " A") + " على التوازي مع " + m(R(rs)), "مقسّم التيار: " + m("iL = Is·Rs/(Rs+RL) = " + n(il) + " A")], { unit: "A" });
  });
  HW.add("c1-thevenin", C1, "c1-techniques-9", "Ch. 4 solved problems · Thévenin / Norton equivalents", function (r) {
    var vs = ri(r, 10, 100), r1 = pick(r, RV), r2 = pick(r, RV), r3 = pick(r, RV), rl = pick(r, RV), vth = vs * r2 / (r1 + r2), rth = par(r1, r2) + r3, which = ri(r, 0, 2);
    var ans = which === 0 ? vth : which === 1 ? rth : vth / (rth + rl);
    var q = HW.num("مصدر " + m(vs + " V") + " ثم " + m(R(r1)) + " على التوالي، ثم " + m(R(r2)) + " موصولة على التوازي بين العقدة والأرض، ثم " + m(R(r3)) + " على التوالي مع الطرف a. طرفا الخروج a و b (b هو الأرض). " +
      (which === 0 ? "أوجد جهد ثيفنن " + m("Vth") + "." : which === 1 ? "أوجد مقاومة ثيفنن " + m("Rth") + "." : "إذا وُصل حِمل " + m(R(rl)) + " بين a و b فما التيار المار فيه؟"), ans,
      ["الجهد المفتوح: مقسّم جهد " + m("Vth = " + vs + "·" + r2 + "/(" + r1 + "+" + r2 + ") = " + n(vth) + " V") + " (لا يمر تيار في " + m(R(r3)) + ")", "نُخمد المصدر (دائرة قصر): " + m("Rth = (" + r1 + "‖" + r2 + ") + " + r3 + " = " + n(rth) + " Ω"), which === 2 ? m("iL = Vth/(Rth+RL) = " + n(ans) + " A") : ""].filter(Boolean), { unit: which === 0 ? "V" : which === 1 ? "Ω" : "A" });
    return dbg(q, { vs: vs, r1: r1, r2: r2, r3: r3, rl: rl, which: which, ans: ans });
  });
  HW.add("c1-maxpower", C1, "c1-techniques-11", "Lecture 13 · maximum power transfer", function (r) {
    var vth = ri(r, 6, 120), rth = pick(r, RV), kind = ri(r, 0, 1), pm = vth * vth / (4 * rth);
    if (kind === 0) return HW.num("دائرة مكافئها ثيفنن: " + m("Vth = " + vth + " V") + " و " + m("Rth = " + rth + " Ω") + ". ما أكبر قدرة يمكن نقلها إلى حِمل مقاومي؟", pm, [m("RL = Rth = " + rth + " Ω"), m("Pmax = Vth²/(4Rth) = " + vth + "²/(4·" + rth + ") = " + n(pm) + " W")], { unit: "W" });
    var rl = pick(r, RV), p = Math.pow(vth * rl / (rth + rl), 2) / rl;
    return HW.num("دائرة مكافئها ثيفنن: " + m("Vth = " + vth + " V") + " و " + m("Rth = " + rth + " Ω") + " تغذي حِملًا " + m(R(rl)) + ". ما القدرة المستهلكة في الحِمل؟", p,
      [m("i = Vth/(Rth+RL) = " + n(vth / (rth + rl)) + " A"), m("P = i²·RL = " + n(p) + " W")], { unit: "W" });
  });
  HW.add("c1-superposition", C1, "c1-techniques-12", "Lecture 13 · superposition", function (r) {
    var vs = ri(r, 10, 90), is = ri(r, 1, 10), r1 = pick(r, RV), r2 = pick(r, RV), va = vs * r2 / (r1 + r2), vb = is * par(r1, r2), v = va + vb;
    return dbg(HW.num("مصدر جهد " + m(vs + " V") + " موصول عبر " + m(R(r1)) + " بعقدة x، وبالعقدة x مصدر تيار " + m(is + " A") + " يدخلها، ومقاومة " + m(R(r2)) + " من x إلى الأرض. استخدم مبدأ التراكب لإيجاد جهد العقدة x.", v,
      ["بمصدر الجهد وحده (مصدر التيار مفتوح): " + m("v′ = " + vs + "·" + r2 + "/(" + r1 + "+" + r2 + ") = " + n(va) + " V"), "بمصدر التيار وحده (مصدر الجهد قصر): " + m("v″ = " + is + "·(" + r1 + "‖" + r2 + ") = " + n(vb) + " V"), m("v = v′ + v″ = " + n(v) + " V")], { unit: "V" }), { vs: vs, is: is, r1: r1, r2: r2, ans: v });
  });

  /* ================= chapter 9: sinusoidal steady state ================= */
  HW.add("c1-phasor", C1, "c1-sinusoidal-2", "Ch. 9 solved problems · sinusoids and phasors", function (r) {
    if (r() < 0.5) {
      var vm = ri(r, 5, 200), w = pick(r, [100, 200, 314, 400, 500, 1000, 2000, 5000]), f = w / (2 * PI);
      return HW.num("الجهد " + m("v(t) = " + vm + " cos(" + w + "t + 30°) V") + ". ما التردد " + m("f") + " بالهرتز؟", f, [m("ω = 2πf  ⇒  f = " + w + "/(2π) = " + n(f) + " Hz")], { unit: "Hz" });
    }
    var a = ri(r, 3, 30), b = ri(r, 3, 30), pa = pick(r, [0, 30, 45, -30, 60]), pb = pick(r, [90, 60, -60, 120, -90, 0]);
    if (pa === pb) pb += 90;
    var z = C.add(C.sc(a, C.exp(pa * D2R)), C.sc(b, C.exp(pb * D2R)));
    return HW.num("أوجد سعة الجيبية الناتجة عن جمع " + m("x₁ = " + a + " cos(ωt + " + pa + "°)") + " و " + m("x₂ = " + b + " cos(ωt + " + pb + "°)") + " (اجمع الفازورين).", C.abs(z),
      [m("X₁ = " + a + "∠" + pa + "° = " + cs(C.sc(a, C.exp(pa * D2R)))), m("X₂ = " + b + "∠" + pb + "° = " + cs(C.sc(b, C.exp(pb * D2R)))), m("X = X₁+X₂ = " + cs(z) + " = " + polar(z)), "السعة = " + m(n(C.abs(z)))]);
  });
  HW.add("c1-impedance", C1, "c1-sinusoidal-3", "Ch. 9 solved problems · impedance in the frequency domain", function (r) {
    var w = pick(r, [100, 200, 500, 1000, 2000, 5000]), rr = pick(r, RV), L = pick(r, [10, 20, 50, 100, 200]) / 1000, Cc = pick(r, [5, 10, 20, 50, 100]) / 1e6;
    if (r() < 0.55) {
      var x = w * L - 1 / (w * Cc), z = [rr, x];
      return HW.num("دائرة RLC على التوالي: " + m("R = " + rr + " Ω, L = " + n(L * 1000) + " mH, C = " + n(Cc * 1e6) + " μF") + " عند " + m("ω = " + w + " rad/s") + ". ما مقدار المعاوقة " + m("|Z|") + "؟", C.abs(z),
        [m("ZL = jωL = j" + n(w * L) + " Ω") + "، " + m("ZC = 1/(jωC) = −j" + n(1 / (w * Cc)) + " Ω"), m("Z = " + cs(z) + " Ω"), m("|Z| = " + n(C.abs(z)) + " Ω")], { unit: "Ω" });
    }
    var zl = [0, w * L], zp = C.div(C.mul([rr, 0], zl), C.add([rr, 0], zl));
    return HW.num("مقاومة " + m(R(rr)) + " على التوازي مع ملف " + m("L = " + n(L * 1000) + " mH") + " عند " + m("ω = " + w + " rad/s") + ". ما مقدار المعاوقة المكافئة؟", C.abs(zp),
      [m("ZL = j" + n(w * L) + " Ω"), m("Z = R·ZL/(R+ZL) = " + cs(zp) + " Ω"), m("|Z| = " + n(C.abs(zp)) + " Ω")], { unit: "Ω" });
  });
  HW.add("c1-ac-ohm", C1, "c1-sinusoidal-4", "Ch. 9 solved problems · phasor KVL / Ohm", function (r) {
    var vm = ri(r, 10, 200), rr = pick(r, RV), x = pick(r, [-1, 1]) * pick(r, RV), pv = pick(r, [0, 30, -30, 45, 60]), z = [rr, x], I = C.div(C.sc(vm, C.exp(pv * D2R)), z), ang = deg(C.arg(I)), kind = ri(r, 0, 1);
    return HW.num("مصدر " + m("v = " + vm + " cos(ωt + " + pv + "°) V") + " يغذي معاوقة " + m("Z = " + rr + (x < 0 ? " − j" : " + j") + Math.abs(x) + " Ω") + ". " + (kind === 0 ? "ما سعة التيار " + m("Im") + " بالأمبير؟" : "ما زاوية طور التيار بالدرجات؟"), kind === 0 ? C.abs(I) : ang,
      [m("I = V/Z = " + vm + "∠" + pv + "° / " + polar(z)), m("I = " + polar(I) + " A"), kind === 0 ? "السعة = " + m(n(C.abs(I)) + " A") : "الزاوية = " + m(n(ang) + "°")], { unit: kind === 0 ? "A" : "°", tol: kind === 0 ? undefined : Math.max(1, Math.abs(ang) * 0.01) });
  });
  HW.add("c1-ac-divider", C1, "c1-sinusoidal-7", "Ch. 9 solved problems · phasor circuit analysis", function (r) {
    var vs = ri(r, 5, 100), w = pick(r, [500, 1000, 2000, 5000]), rr = pick(r, RV) * 10, Cc = pick(r, [0.1, 0.2, 0.5, 1]) * 1e-6, zc = [0, -1 / (w * Cc)], vo = C.div(C.mul([vs, 0], zc), C.add([rr, 0], zc));
    return HW.num("مصدر " + m(vs + "∠0° V") + " ثم مقاومة " + m(R(rr)) + " على التوالي مع مكثف " + m("C = " + n(Cc * 1e6) + " μF") + " عند " + m("ω = " + w + " rad/s") + ". ما مقدار جهد المكثف " + m("|Vo|") + "؟", C.abs(vo),
      [m("ZC = 1/(jωC) = −j" + n(-zc[1]) + " Ω"), m("Vo = Vs·ZC/(R+ZC) = " + polar(vo) + " V"), m("|Vo| = " + n(C.abs(vo)) + " V")], { unit: "V" });
  });

  /* ================= chapter 10: power ================= */
  HW.add("c1-avg-power", C1, "c1-power-2", "Ch. 9–10 · average and reactive power", function (r) {
    var vm = ri(r, 10, 200), im = ri(r, 1, 20), tv = pick(r, [0, 30, 45, 60, -30]), ti = pick(r, [-30, -45, 15, 0, 20, -60]), th = tv - ti, P = vm * im / 2 * Math.cos(th * D2R), Q = vm * im / 2 * Math.sin(th * D2R), askQ = r() < 0.5;
    return HW.num("عنصر جهده " + m("v = " + vm + " cos(ωt + " + tv + "°) V") + " وتياره " + m("i = " + im + " cos(ωt + " + ti + "°) A") + ". أوجد " + (askQ ? "القدرة المتفاعلة Q (VAR)." : "القدرة المتوسطة P (W)."), askQ ? Q : P,
      [m("θv − θi = " + tv + "° − (" + ti + "°) = " + th + "°"), m("P = ½·Vm·Im·cos(" + th + "°) = " + n(P) + " W"), m("Q = ½·Vm·Im·sin(" + th + "°) = " + n(Q) + " VAR")], { unit: askQ ? "VAR" : "W" });
  });
  HW.add("c1-rms", C1, "c1-power-3", "Ch. 10 · rms value", function (r) {
    var kind = ri(r, 0, 2), vm = ri(r, 2, 60);
    if (kind === 0) return HW.num("ما القيمة الفعالة (rms) للجهد " + m("v(t) = " + vm + " cos(ωt + φ) V") + "؟", vm / Math.SQRT2, [m("Vrms = Vm/√2 = " + vm + "/1.414 = " + n(vm / Math.SQRT2) + " V")], { unit: "V" });
    if (kind === 1) { var d = pick(r, [0.25, 0.5, 0.2, 0.4]); return HW.num("موجة مربعة تأخذ القيمة " + m(vm + " V") + " لمدة " + m(n(d * 100) + "%") + " من الدورة وصفرًا في الباقي. ما قيمتها الفعالة؟", vm * Math.sqrt(d),
      [m("Vrms² = (1/T)∫v²dt = " + vm + "²·" + d), m("Vrms = " + vm + "·√" + d + " = " + n(vm * Math.sqrt(d)) + " V")], { unit: "V" }); }
    return HW.num("موجة مثلثية تصعد خطيًا من 0 إلى " + m(vm + " V") + " ثم تعود إلى 0 (وتتكرر). ما قيمتها الفعالة؟", vm / Math.sqrt(3), [m("لمثلثية تتغير بين 0 و Vm: Vrms = Vm/√3"), m("Vrms = " + vm + "/1.732 = " + n(vm / Math.sqrt(3)) + " V")], { unit: "V" });
  });
  HW.add("c1-complex-power", C1, "c1-power-4", "Ch. 10 solved problems · complex power", function (r) {
    var P = ri(r, 2, 80) * 10, pf = pick(r, [0.6, 0.7, 0.8, 0.85, 0.9, 0.95]), lag = r() < 0.5, S = P / pf, Q = Math.sqrt(S * S - P * P) * (lag ? 1 : -1), askQ = r() < 0.5;
    return HW.num("حِمل يمتص " + m(P + " kW") + " بمعامل قدرة " + m(pf) + " " + (lag ? "متأخر (lagging)" : "متقدم (leading)") + ". أوجد " + (askQ ? "القدرة المتفاعلة Q بالـ kVAR (موجبة للحِمل الحثي)." : "مقدار القدرة الظاهرية |S| بالـ kVA."), askQ ? Q : S,
      [m("|S| = P/pf = " + P + "/" + pf + " = " + n(S) + " kVA"), m("Q = ±√(S² − P²) = " + n(Q) + " kVAR") + " (" + (lag ? "الحِمل حثي فالإشارة +" : "الحِمل سعوي فالإشارة −") + ")"], { unit: askQ ? "kVAR" : "kVA" });
  });
  HW.add("c1-pf-correction", C1, "c1-power-7", "Ch. 10 solved problems · power-factor correction", function (r) {
    var P = ri(r, 5, 60) * 10, V = pick(r, [120, 220, 230, 240, 380]), f = pick(r, [50, 60]), pf1 = pick(r, [0.6, 0.7, 0.75, 0.8]), pf2 = pick(r, [0.95, 0.98, 1]), w = 2 * PI * f,
      t1 = Math.tan(Math.acos(pf1)), t2 = Math.tan(Math.acos(pf2)), Cc = P * 1000 * (t1 - t2) / (w * V * V);
    return HW.num("حِمل " + m(P + " kW") + " عند " + m(V + " V rms") + " و " + m(f + " Hz") + " بمعامل قدرة متأخر " + m(pf1) + ". ما سعة المكثف الموصول على التوازي لرفع معامل القدرة إلى " + m(pf2) + " بالميكروفاراد؟", Cc * 1e6,
      [m("Q₁ = P·tan(cos⁻¹ " + pf1 + ") = " + n(P * t1) + " kVAR"), m("Q₂ = P·tan(cos⁻¹ " + pf2 + ") = " + n(P * t2) + " kVAR"), m("C = (Q₁−Q₂)/(ωV²) = " + n(P * 1000 * (t1 - t2)) + "/(" + n(w) + "·" + V + "²) = " + n(Cc * 1e6) + " μF")], { unit: "μF" });
  });
  HW.add("c1-maxpower-ac", C1, "c1-power-6", "Ch. 10 · maximum power transfer (AC)", function (r) {
    var vm = ri(r, 10, 200), rt = pick(r, RV), xt = pick(r, [-1, 1]) * pick(r, [10, 20, 30, 40, 50]), P = vm * vm / (8 * rt);
    return HW.num("مكافئ ثيفنن لدائرة جيبية: " + m("Vth = " + vm + "∠0° V") + " (قيمة قصوى) و " + m("Zth = " + rt + (xt < 0 ? " − j" : " + j") + Math.abs(xt) + " Ω") + ". أقصى قدرة متوسطة تُسلَّم إلى حِمل معاوقته قابلة للتغيير؟", P,
      ["الحِمل الأمثل: " + m("ZL = Zth* = " + rt + (xt < 0 ? " + j" : " − j") + Math.abs(xt) + " Ω"), "عندها المفاعلة الكلية صفر والتيار " + m("Im = Vm/(2R) = " + n(vm / (2 * rt)) + " A"), m("Pmax = ½·Im²·R = Vm²/(8R) = " + n(P) + " W")], { unit: "W" });
  });

  /* ================= Circuits 2 · inductors and capacitors ================= */
  HW.add("c2-inductor", C2, "c2-lc-1", "Nilsson ch. 6 · the inductor", function (r) {
    var L = pick(r, [10, 20, 50, 100, 200, 500]) / 1000, a = ri(r, 2, 20), t0 = ri(r, 1, 5), k = ri(r, 0, 1);
    if (k === 0) return HW.num("التيار في ملف " + m("L = " + n(L * 1000) + " mH") + " هو " + m("i(t) = " + a + "t² A") + ". ما الجهد على الملف عند " + m("t = " + t0 + " s") + "؟", L * 2 * a * t0,
      [m("v = L·di/dt = " + n(L) + "·(" + 2 * a + "t)"), m("v(" + t0 + ") = " + n(L * 2 * a * t0) + " V")], { unit: "V" });
    var I = ri(r, 1, 10);
    return HW.num("ما الطاقة المخزنة في ملف " + m("L = " + n(L * 1000) + " mH") + " يمر فيه تيار " + m(I + " A") + "؟", 0.5 * L * I * I, [m("W = ½·L·i² = ½·" + n(L) + "·" + I + "² = " + n(0.5 * L * I * I) + " J")], { unit: "J" });
  });
  HW.add("c2-capacitor", C2, "c2-lc-2", "Nilsson ch. 6 · the capacitor", function (r) {
    var Cc = pick(r, [1, 2, 5, 10, 20, 50]) / 1e6, a = ri(r, 2, 20), t0 = ri(r, 1, 5), k = ri(r, 0, 1);
    if (k === 0) return HW.num("جهد مكثف " + m("C = " + n(Cc * 1e6) + " μF") + " هو " + m("v(t) = " + a + "t³ V") + ". ما التيار عند " + m("t = " + t0 + " s") + " بالميكروأمبير؟", Cc * 3 * a * t0 * t0 * 1e6,
      [m("i = C·dv/dt = C·" + 3 * a + "t²"), m("i(" + t0 + ") = " + n(Cc * 3 * a * t0 * t0 * 1e6) + " μA")], { unit: "μA" });
    var V = ri(r, 5, 100);
    return HW.num("ما الطاقة المخزنة في مكثف " + m("C = " + n(Cc * 1e6) + " μF") + " مشحون إلى " + m(V + " V") + " بالملّي جول؟", 0.5 * Cc * V * V * 1000, [m("W = ½·C·v² = ½·" + n(Cc) + "·" + V + "² = " + n(0.5 * Cc * V * V * 1000) + " mJ")], { unit: "mJ" });
  });
  HW.add("c2-lc-combo", C2, "c2-lc-3", "Nilsson ch. 6 · series–parallel combinations", function (r) {
    var a = pick(r, [2, 4, 5, 6, 10, 12, 20]), b = pick(r, [3, 6, 8, 10, 15, 20, 30]), c = pick(r, [4, 5, 12, 20, 24, 40]);
    if (r() < 0.5) { var L = a + par(b, c); return HW.num("ملفات: " + m(a + " H") + " على التوالي مع مجموعة " + m(b + " H") + " موصولة على التوازي مع " + m(c + " H") + ". ما الحث المكافئ؟", L,
      ["الملفات تُجمَع كالمقاومات: " + m("b‖c = " + n(par(b, c)) + " H"), m("Leq = " + a + " + " + n(par(b, c)) + " = " + n(L) + " H")], { unit: "H" }); }
    var Ce = par(a, par(b, c)); return HW.num("ثلاثة مكثفات " + m(a + ", " + b + ", " + c + " μF") + " على التوالي. ما السعة المكافئة بالميكروفاراد؟", 1 / (1 / a + 1 / b + 1 / c),
      [m("1/Ceq = 1/" + a + " + 1/" + b + " + 1/" + c), m("Ceq = " + n(1 / (1 / a + 1 / b + 1 / c)) + " μF") + " (المكثفات على التوالي تُجمَع كالمقاومات على التوازي)"], { unit: "μF" });
  });

  /* ================= coupled coils and transformers ================= */
  HW.add("c2-mutual", C2, "c2-coupled-2", "Nilsson ch. 6 · mutual inductance and coupling", function (r) {
    var L1 = pick(r, [4, 9, 16, 25, 36]), L2 = pick(r, [4, 9, 16, 25, 36]), k = pick(r, [0.25, 0.4, 0.5, 0.6, 0.8]), M = k * Math.sqrt(L1 * L2), kind = ri(r, 0, 1);
    if (kind === 0) return HW.num("ملفان " + m("L₁ = " + L1 + " H, L₂ = " + L2 + " H") + " ومعامل الاقتران " + m("k = " + k) + ". ما الحث المتبادل " + m("M") + "؟", M, [m("M = k√(L₁L₂) = " + k + "·√(" + L1 + "·" + L2 + ") = " + n(M) + " H")], { unit: "H" });
    var i1 = ri(r, 1, 6), i2 = ri(r, 1, 6), aid = r() < 0.5, W = 0.5 * L1 * i1 * i1 + 0.5 * L2 * i2 * i2 + (aid ? 1 : -1) * M * i1 * i2;
    return HW.num("ملفان " + m("L₁ = " + L1 + " H, L₂ = " + L2 + " H, M = " + n(M) + " H") + ". التياران " + m("i₁ = " + i1 + " A") + " و " + m("i₂ = " + i2 + " A") + " " + (aid ? "يدخلان النقطتين (dots) معًا، أي تدفقاهما متعاونان." : "أحدهما يدخل نقطة والآخر يخرج من نقطة، أي تدفقاهما متعاكسان.") + " ما الطاقة المخزنة؟", W,
      [m("W = ½L₁i₁² + ½L₂i₂² " + (aid ? "+" : "−") + " M·i₁·i₂"), m("W = " + n(0.5 * L1 * i1 * i1) + " + " + n(0.5 * L2 * i2 * i2) + (aid ? " + " : " − ") + n(M * i1 * i2) + " = " + n(W) + " J")], { unit: "J" });
  });
  HW.add("c2-linear-tr", C2, "c2-coupled-3", "Nilsson ch. 9 · linear transformer (reflected impedance)", function (r) {
    var w = pick(r, [100, 200, 400, 500]), r1 = pick(r, [2, 4, 5, 10]), L1 = pick(r, [0.1, 0.2, 0.05]), L2 = pick(r, [0.05, 0.1, 0.2]), M = Math.min(pick(r, [0.5, 0.6, 0.8]) * Math.sqrt(L1 * L2), 0.9 * Math.sqrt(L1 * L2)), r2 = pick(r, [2, 5, 10]), rl = pick(r, [10, 20, 40]);
    var z2 = [r2 + rl, w * L2], zr = C.div([w * w * M * M, 0], z2), zin = C.add([r1, w * L1], zr);
    return HW.num("محوّل خطي: " + m("R₁ = " + r1 + " Ω, L₁ = " + n(L1) + " H, L₂ = " + n(L2) + " H, M = " + n(M) + " H, R₂ = " + r2 + " Ω") + " والحِمل " + m(R(rl)) + " على الملف الثانوي عند " + m("ω = " + w + " rad/s") + ". ما مقدار معاوقة الدخل " + m("|Zin|") + "؟", C.abs(zin),
      [m("Z₂ = R₂ + RL + jωL₂ = " + cs(z2) + " Ω"), m("Zr = (ωM)²/Z₂ = " + cs(zr) + " Ω") + " (المعاوقة المنعكسة)", m("Zin = R₁ + jωL₁ + Zr = " + cs(zin) + " Ω"), m("|Zin| = " + n(C.abs(zin)) + " Ω")], { unit: "Ω" });
  });
  HW.add("c2-ideal-tr", C2, "c2-coupled-4", "Nilsson ch. 9 · ideal transformer", function (r) {
    var N1 = pick(r, [100, 200, 500, 1000]), a = pick(r, [0.1, 0.2, 0.25, 0.5, 2, 4, 5, 10]), N2 = N1 * a, V1 = pick(r, [120, 220, 240, 110]), zl = pick(r, RV), v2 = V1 * a, i2 = v2 / zl, i1 = i2 * a, zin = zl / (a * a), kind = ri(r, 0, 1);
    return HW.num("محوّل مثالي عدد لفاته " + m("N₁ = " + N1) + " و " + m("N₂ = " + N2) + ". الجهد الابتدائي " + m(V1 + " V rms") + " والحِمل الثانوي " + m(R(zl)) + ". " + (kind === 0 ? "ما التيار الابتدائي " + m("I₁") + " بالأمبير؟" : "ما المعاوقة المرئية من الابتدائي بالأوم؟"), kind === 0 ? i1 : zin,
      [m("a = N₂/N₁ = " + n(a)), m("V₂ = a·V₁ = " + n(v2) + " V") + "، " + m("I₂ = V₂/RL = " + n(i2) + " A"), kind === 0 ? m("I₁ = a·I₂ = " + n(i1) + " A") : m("Zin = RL/a² = " + n(zin) + " Ω")], { unit: kind === 0 ? "A" : "Ω" });
  });

  /* ================= first-order response ================= */
  HW.add("c2-rl-natural", C2, "c2-first-order-1", "Nilsson ch. 7 · natural response of an RL circuit", function (r) {
    var R_ = pick(r, [2, 4, 5, 10, 20, 25, 50]), L = pick(r, [10, 20, 50, 100, 200]) / 1000, I0 = ri(r, 2, 20), tau = L / R_, t0 = tau * pick(r, [0.5, 1, 2, 3]), k = ri(r, 0, 1);
    if (k === 0) return HW.num("ملف " + m("L = " + n(L * 1000) + " mH") + " فيه تيار ابتدائي " + m(I0 + " A") + " ويفرّغ على مقاومة " + m(R(R_)) + ". ما التيار بعد " + m(n(t0 * 1000) + " ms") + " بالأمبير؟", I0 * Math.exp(-t0 / tau),
      [m("τ = L/R = " + n(L) + "/" + R_ + " = " + n(tau * 1000) + " ms"), m("i(t) = " + I0 + "·e^(−t/τ)"), m("i(" + n(t0 * 1000) + " ms) = " + n(I0 * Math.exp(-t0 / tau)) + " A")], { unit: "A" });
    var frac = pick(r, [0.5, 0.2, 0.1, 0.05]), t = -tau * Math.log(frac);
    return HW.num("نفس الدائرة: " + m("L = " + n(L * 1000) + " mH, R = " + R_ + " Ω") + ". بعد كم ملّي ثانية يهبط التيار إلى " + m(n(frac * 100) + "%") + " من قيمته الابتدائية؟", t * 1000,
      [m("τ = L/R = " + n(tau * 1000) + " ms"), m("e^(−t/τ) = " + frac + "  ⇒  t = −τ·ln(" + frac + ") = " + n(t * 1000) + " ms")], { unit: "ms" });
  });
  HW.add("c2-rc-natural", C2, "c2-first-order-2", "Nilsson ch. 7 · natural response of an RC circuit", function (r) {
    var R_ = pick(r, [1, 2, 5, 10, 20, 50]) * 1000, Cc = pick(r, [1, 2, 5, 10, 20]) / 1e6, V0 = ri(r, 5, 100), tau = R_ * Cc, t0 = tau * pick(r, [0.5, 1, 2, 3]), k = ri(r, 0, 1);
    if (k === 0) return HW.num("مكثف " + m("C = " + n(Cc * 1e6) + " μF") + " مشحون إلى " + m(V0 + " V") + " يفرغ عبر " + m("R = " + n(R_ / 1000) + " kΩ") + ". ما جهده بعد " + m(n(t0 * 1000) + " ms") + "؟", V0 * Math.exp(-t0 / tau),
      [m("τ = RC = " + n(tau * 1000) + " ms"), m("v(t) = " + V0 + "·e^(−t/τ) = " + n(V0 * Math.exp(-t0 / tau)) + " V")], { unit: "V" });
    var W = 0.5 * Cc * V0 * V0 * 1000;
    return HW.num("المكثف " + m("C = " + n(Cc * 1e6) + " μF") + " المشحون إلى " + m(V0 + " V") + " يفرغ بالكامل في المقاومة. ما إجمالي الطاقة المبددة في المقاومة بالملّي جول؟", W,
      ["كل الطاقة المخزنة تتبدد في المقاومة: " + m("W = ½CV₀² = ½·" + n(Cc) + "·" + V0 + "² = " + n(W) + " mJ")], { unit: "mJ" });
  });
  HW.add("c2-step", C2, "c2-first-order-4", "Nilsson ch. 7 · step response (RL and RC) and the general solution", function (r) {
    var rc = r() < 0.5, x0 = ri(r, 0, 10), xf = ri(r, 1, 30), tau = pick(r, [1, 2, 5, 10, 20]), t0 = tau * pick(r, [0.5, 1, 2, 3]), k = ri(r, 0, 1);
    if (xf === x0) xf += 3;
    var nm = rc ? "جهد المكثف" : "تيار الملف", un = rc ? "V" : "A", unit = rc ? "ms" : "ms";
    if (k === 0) { var x = xf + (x0 - xf) * Math.exp(-t0 / tau);
      return HW.num("في دائرة " + (rc ? "RC" : "RL") + " عند تطبيق خطوة، " + nm + " الابتدائي " + m(x0 + " " + un) + " وقيمته النهائية " + m(xf + " " + un) + " وثابت الزمن " + m("τ = " + tau + " ms") + ". ما قيمته عند " + m("t = " + n(t0) + " ms") + "؟", x,
        ["الحل العام: " + m("x(t) = x_f + (x₀ − x_f)e^(−t/τ)"), m("x(" + n(t0) + ") = " + xf + " + (" + x0 + " − " + xf + ")e^(−" + n(t0 / tau) + ") = " + n(x) + " " + un)], { unit: un }); }
    var target = x0 + (xf - x0) * pick(r, [0.5, 0.632, 0.9]), t = -tau * Math.log((target - xf) / (x0 - xf));
    return HW.num("في دائرة " + (rc ? "RC" : "RL") + " بخطوة: " + nm + " الابتدائي " + m(x0 + " " + un) + " والنهائي " + m(xf + " " + un) + " و " + m("τ = " + tau + " ms") + ". بعد كم ملّي ثانية يصل إلى " + m(n(target) + " " + un) + "؟", t,
      [m("x(t) = x_f + (x₀−x_f)e^(−t/τ)  ⇒  e^(−t/τ) = (" + n(target) + "−" + xf + ")/(" + x0 + "−" + xf + ")"), m("t = −τ·ln(...) = " + n(t) + " ms")], { unit: unit });
  });

  /* ================= RLC ================= */
  HW.add("c2-rlc-params", C2, "c2-rlc-1", "Tutorial RLC (Nilsson ch. 8 · 8.5, 8.7)", function (r) {
    var R_ = pick(r, [50, 100, 125, 200, 250, 500, 1000]), L = pick(r, [10, 20, 50, 100]) / 1000, Cc = pick(r, [0.1, 0.2, 0.5, 1, 2, 5]) / 1e6, al = 1 / (2 * R_ * Cc), w0 = 1 / Math.sqrt(L * Cc), k = ri(r, 0, 2);
    var intro = "دائرة RLC على التوازي: " + m("R = " + R_ + " Ω, L = " + n(L * 1000) + " mH, C = " + n(Cc * 1e6) + " μF") + ". ";
    if (k === 0) return HW.num(intro + "ما معامل التخميد " + m("α") + " بـ rad/s؟", al, [m("α = 1/(2RC) = 1/(2·" + R_ + "·" + n(Cc) + ") = " + n(al) + " rad/s")], { unit: "rad/s" });
    if (k === 1) return HW.num(intro + "ما التردد الرنيني " + m("ω₀") + " بـ rad/s؟", w0, [m("ω₀ = 1/√(LC) = 1/√(" + n(L) + "·" + n(Cc) + ") = " + n(w0) + " rad/s")], { unit: "rad/s" });
    var right = al > w0 * 1.0001 ? "فوق مخمدة (overdamped)" : al < w0 * 0.9999 ? "تحت مخمدة (underdamped)" : "مخمدة حرجًا (critically damped)";
    return HW.mc(intro + "ما نوع الاستجابة الطبيعية؟", right, ["فوق مخمدة (overdamped)", "تحت مخمدة (underdamped)", "مخمدة حرجًا (critically damped)"].filter(function (s) { return s !== right; }),
      [m("α = " + n(al) + " rad/s, ω₀ = " + n(w0) + " rad/s"), al > w0 ? "α > ω₀ ⇒ جذران حقيقيان مختلفان: فوق مخمدة" : al < w0 ? "α < ω₀ ⇒ جذران مركبان: تحت مخمدة" : "α = ω₀ ⇒ جذر مكرر: مخمدة حرجًا"]);
  });
  HW.add("c2-rlc-roots", C2, "c2-rlc-2", "Tutorial RLC (Nilsson ch. 8 · the forms of the response)", function (r) {
    var s1, s2; do { s1 = -ri(r, 1, 9) * 1000; s2 = -ri(r, 1, 9) * 1000; } while (s1 === s2);
    var al = -(s1 + s2) / 2, w02 = s1 * s2, which = ri(r, 0, 1), big = Math.max(s1, s2);
    if (which === 0) { var Lh = pick(r, [0.1, 0.2, 0.5, 1]), Cc = 1 / (Lh * w02), R_ = 1 / (2 * al * Cc);
      return HW.num("دائرة RLC توازٍ فيها " + m("L = " + n(Lh) + " H") + " وجذراها " + m("s₁ = " + s1 + ", s₂ = " + s2 + " s⁻¹") + ". أوجد المقاومة " + m("R") + " بالأوم.", R_,
        [m("α = −(s₁+s₂)/2 = " + n(al)), m("ω₀² = s₁s₂ = " + n(w02) + "  ⇒  C = 1/(L·ω₀²) = " + n(Cc * 1e6) + " μF"), m("α = 1/(2RC)  ⇒  R = 1/(2αC) = " + n(R_) + " Ω")], { unit: "Ω" }); }
    var R2 = pick(r, [100, 200, 500, 1000]), Cc2 = 1 / (2 * R2 * al), L2 = 1 / (w02 * Cc2), D = Math.sqrt(al * al - w02);
    return HW.num("دائرة RLC توازٍ: " + m("R = " + R2 + " Ω") + " و " + m("C = " + n(1 / (2 * R2 * al) * 1e6) + " μF") + " و " + m("L = " + n(L2 * 1000) + " mH") + ". أوجد الجذر الأقرب إلى الصفر " + m("s₁") + " (قيمته سالبة).", -al + D,
      [m("α = 1/(2RC) = " + n(al)), m("ω₀² = 1/(LC) = " + n(1 / (L2 * Cc2))), m("s₁,₂ = −α ± √(α² − ω₀²) = −" + n(al) + " ± " + n(D)), m("s₁ = " + n(-al + D) + " s⁻¹")], { unit: "s⁻¹" });
  });
  HW.add("c2-rlc-design", C2, "c2-rlc-2", "Tutorial RLC · 8.17 (critical damping design)", function (r) {
    var L = pick(r, [10, 20, 50, 100, 250]) / 1000, Cc = pick(r, [0.1, 0.5, 1, 2, 5]) / 1e6, R_ = 0.5 * Math.sqrt(L / Cc);
    return HW.num("صمّم مقاومة " + m("R") + " على التوازي مع " + m("L = " + n(L * 1000) + " mH") + " و " + m("C = " + n(Cc * 1e6) + " μF") + " لتكون الاستجابة الطبيعية مخمدة حرجًا. ما قيمة " + m("R") + "؟", R_,
      [m("حرجًا: α = ω₀  ⇒  1/(2RC) = 1/√(LC)"), m("R = ½·√(L/C) = ½·√(" + n(L) + "/" + n(Cc) + ") = " + n(R_) + " Ω")], { unit: "Ω" });
  });
  HW.add("c2-rlc-step", C2, "c2-rlc-3", "Tutorial RLC · 8.27–8.35 (step response, initial conditions)", function (r) {
    var R_ = pick(r, [8, 12.5, 25, 50, 100]), L = pick(r, [10, 20, 50]) / 1000, Cc = pick(r, [1, 2, 5, 10]) / 1e6, Idc = ri(r, 2, 20), V0 = ri(r, 0, 20), I0 = ri(r, 0, 5), dv = (Idc - V0 / R_ - I0) / Cc, kind = ri(r, 0, 1);
    var intro = "في دائرة RLC توازٍ (" + m("R = " + R_ + " Ω, L = " + n(L * 1000) + " mH, C = " + n(Cc * 1e6) + " μF") + ") طُبّق مصدر تيار ثابت " + m(Idc + " A") + " عند " + m("t = 0") + " والشروط الابتدائية " + m("v(0) = " + V0 + " V, i_L(0) = " + I0 + " A") + ". ";
    if (kind === 0) return HW.num(intro + "ما قيمة " + m("i_L(∞)") + " بالأمبير؟", Idc, ["في الحالة المستقرة للتيار الثابت الملف قصر والمكثف مفتوح: " + m("v(∞) = 0") + "، فكل التيار يمر في الملف: " + m("i_L(∞) = " + Idc + " A")], { unit: "A" });
    return dbg(HW.num(intro + "ما قيمة " + m("dv/dt(0⁺)") + " بالفولت/الثانية؟", dv,
      ["KCL عند العقدة لحظة 0⁺: " + m(Idc + " = v/R + i_L + C·dv/dt"), m("C·dv/dt = " + Idc + " − " + n(V0 / R_) + " − " + I0 + " = " + n(Idc - V0 / R_ - I0)), m("dv/dt(0⁺) = " + n(dv) + " V/s")], { unit: "V/s" }), { R: R_, L: L, C: Cc, Idc: Idc, V0: V0, I0: I0, ans: dv });
  });

  /* ================= three-phase ================= */
  function ph(deg_) { return C.exp(deg_ * D2R); }
  HW.add("c2-3ph-yy", C2, "c2-three-phase-2", "Solved examples on three-phase systems · Nilsson 11.10 (Y–Y with line impedance)", function (r) {
    var vp = pick(r, [120, 208, 220, 240, 277]), zl = [pick(r, [0.1, 0.2, 0.5, 1]), pick(r, [0.2, 0.5, 1, 2])], zL = [pick(r, [8, 10, 12, 15, 20]), pick(r, [4, 6, 8, 10, -4, -6])], kind = ri(r, 0, 1);
    var zt = C.add(zl, zL), Ia = C.div([vp, 0], zt), Vl = C.sc(Math.sqrt(3) * C.abs(Ia), [C.abs(zL), 0]);
    var ans = kind === 0 ? C.abs(Ia) : Math.sqrt(3) * C.abs(Ia) * C.abs(zL);
    return dbg(HW.num("نظام ثلاثي الأطوار متزن Y–Y: جهد الطور للمصدر " + m(vp + " V rms") + "، معاوقة الخط " + m(cs(zl) + " Ω") + " والحِمل " + m(cs(zL) + " Ω") + " لكل طور. " + (kind === 0 ? "ما مقدار تيار الخط " + m("|I_aA|") + " بالأمبير؟" : "ما مقدار جهد الخط (بين طورين) عند الحِمل بالفولت؟"), ans,
      ["نستخدم دائرة الطور الواحد المكافئة (المعاوقة المتصلة بالنقطة المحايدة لا تحمل تيارًا): " + m("Z_T = Zl + ZL = " + cs(zt) + " Ω"), m("I_aA = V_an/Z_T = " + polar(Ia) + " A"), kind === 0 ? "المقدار = " + m(n(C.abs(Ia)) + " A") : m("V_AN = |I|·|ZL| = " + n(C.abs(Ia) * C.abs(zL)) + " V") + " ثم جهد الخط " + m("V_L = √3·V_ph = " + n(ans) + " V")], { unit: kind === 0 ? "A" : "V" }), { vp: vp, zl: zl, zL: zL, kind: kind, ans: ans });
  });
  HW.add("c2-3ph-yd", C2, "c2-three-phase-3", "Solved examples on three-phase systems · Nilsson 11.18 (Y–Δ)", function (r) {
    var vp = pick(r, [120, 208, 220, 240]), zl = [pick(r, [0.2, 0.5, 1]), pick(r, [0.5, 1, 2])], zd = [pick(r, [30, 45, 60, 90]), pick(r, [15, 30, 45, -30])], zy = C.sc(1 / 3, zd), zt = C.add(zl, zy), Ia = C.div([vp, 0], zt), Ip = C.abs(Ia) / Math.sqrt(3), kind = ri(r, 0, 1);
    return HW.num("مصدر Y متزن بجهد طور " + m(vp + " V rms") + " يغذّي حِمل Δ معاوقته " + m(cs(zd) + " Ω") + " لكل ضلع عبر خط معاوقته " + m(cs(zl) + " Ω") + " لكل طور. " + (kind === 0 ? "ما مقدار تيار الخط؟" : "ما مقدار التيار في ضلع الدلتا (تيار الطور)؟"), kind === 0 ? C.abs(Ia) : Ip,
      ["نحوّل Δ إلى Y: " + m("Z_Y = Z_Δ/3 = " + cs(zy) + " Ω"), m("I_L = V_an/(Zl + Z_Y) = " + n(vp) + "/|" + cs(zt) + "| = " + n(C.abs(Ia)) + " A"), kind === 0 ? "" : "في Δ: " + m("I_φ = I_L/√3 = " + n(Ip) + " A")].filter(Boolean), { unit: "A" });
  });
  HW.add("c2-3ph-power", C2, "c2-three-phase-4", "Solved examples on three-phase systems · power in balanced systems", function (r) {
    var VL = pick(r, [208, 380, 400, 480, 600]), IL = ri(r, 5, 80), pf = pick(r, [0.7, 0.8, 0.85, 0.9, 0.95]), kind = ri(r, 0, 2), S = Math.sqrt(3) * VL * IL, P = S * pf;
    if (kind === 0) return HW.num("حِمل ثلاثي الأطوار متزن: جهد الخط " + m(VL + " V") + " وتيار الخط " + m(IL + " A") + " ومعامل القدرة " + m(pf) + " متأخر. ما القدرة الفعلية الكلية بالكيلووات؟", P / 1000,
      [m("S = √3·V_L·I_L = " + n(S) + " VA"), m("P = S·pf = " + n(P) + " W = " + n(P / 1000) + " kW")], { unit: "kW" });
    if (kind === 1) return HW.num("حِمل ثلاثي الأطوار متزن: " + m("P = " + n(P / 1000) + " kW") + " عند جهد خط " + m(VL + " V") + " ومعامل قدرة " + m(pf) + ". ما تيار الخط بالأمبير؟", IL,
      [m("P = √3·V_L·I_L·pf"), m("I_L = P/(√3·V_L·pf) = " + n(P) + "/(1.732·" + VL + "·" + pf + ") = " + n(IL) + " A")], { unit: "A" });
    return HW.num("حِمل ثلاثي الأطوار متزن: " + m("V_L = " + VL + " V, I_L = " + IL + " A, pf = " + pf) + " متأخر. ما القدرة المتفاعلة الكلية بالـ kVAR؟", S * Math.sin(Math.acos(pf)) / 1000,
      [m("S = √3·V_L·I_L = " + n(S) + " VA"), m("Q = S·sin(cos⁻¹ " + pf + ") = " + n(S * Math.sin(Math.acos(pf))) + " VAR")], { unit: "kVAR" });
  });
  HW.add("c2-3ph-unbal", C2, "c2-three-phase-5", "Solved examples on three-phase systems · Nilsson 11.6 (unbalanced Y–Y)", function (r) {
    var vp = pick(r, [120, 208, 220]), ra = pick(r, [10, 20, 40]), rb = pick(r, [20, 25, 50]), rc = pick(r, [10, 30, 60]);
    if (ra === rb && rb === rc) rc += 5;
    var Ia = C.sc(vp / ra, ph(0)), Ib = C.sc(vp / rb, ph(-120)), Ic = C.sc(vp / rc, ph(120)), In = C.add(Ia, C.add(Ib, Ic));
    return dbg(HW.num("نظام ثلاثي الأطوار 4 أسلاك (Y مع محايد بمعاوقة صفر) وحِمل غير متزن مقاوماته " + m("R_a = " + ra + " Ω, R_b = " + rb + " Ω, R_c = " + rc + " Ω") + " وجهد الطور " + m(vp + " V rms") + " (تسلسل abc). ما مقدار تيار المحايد " + m("|I_N|") + "؟", C.abs(In),
      ["مع محايد مثالي كل طور مستقل: " + m("I_a = " + n(vp / ra) + "∠0°") + "، " + m("I_b = " + n(vp / rb) + "∠−120°") + "، " + m("I_c = " + n(vp / rc) + "∠120°"), m("I_N = I_a + I_b + I_c = " + cs(In) + " A"), m("|I_N| = " + n(C.abs(In)) + " A")], { unit: "A" }), { vp: vp, ra: ra, rb: rb, rc: rc, ans: C.abs(In) });
  });

  /* ================= frequency response ================= */
  HW.add("c2-decibel", C2, "c2-frequency-1", "Nilsson ch. 14 · transfer function and decibels", function (r) {
    var g = pick(r, [0.01, 0.05, 0.1, 0.5, 2, 5, 10, 20, 50, 100, 200]), kind = ri(r, 0, 1);
    if (kind === 0) return HW.num("مرشح مقدار دالة تحويله عند ترددٍ ما " + m("|H| = " + g) + ". ما قيمته بالديسيبل؟", 20 * Math.log10(g), [m("dB = 20·log₁₀|H| = 20·log₁₀(" + g + ") = " + n(20 * Math.log10(g)) + " dB")], { unit: "dB" });
    var db = pick(r, [-40, -20, -6, -3, 6, 14, 20, 26, 40]); return HW.num("كسب مقداره " + m(db + " dB") + ". ما قيمة " + m("|H|") + " (نسبة الجهد)؟", Math.pow(10, db / 20), [m("|H| = 10^(dB/20) = 10^(" + db + "/20) = " + n(Math.pow(10, db / 20)))]);
  });
  HW.add("c2-bode", C2, "c2-frequency-2", "Nilsson ch. 14 · Bode plots", function (r) {
    var K = pick(r, [1, 2, 5, 10, 100]), wc = pick(r, [100, 500, 1000, 5000]), mult = pick(r, [0.1, 1, 2, 5, 10, 100]), w = mult * wc, mag = K / Math.sqrt(1 + mult * mult), db = 20 * Math.log10(mag);
    return HW.num("مرشح تمرير منخفض " + m("H(s) = " + K + "/(1 + s/" + wc + ")") + ". ما كسبه بالديسيبل عند " + m("ω = " + w + " rad/s") + "؟", db,
      [m("|H(jω)| = " + K + "/√(1 + (ω/" + wc + ")²) = " + K + "/√(1+" + n(mult * mult) + ") = " + n(mag)), m("dB = 20·log₁₀(" + n(mag) + ") = " + n(db) + " dB"), "(الرسم التقريبي: " + m("20log₁₀" + K + " = " + n(20 * Math.log10(K)) + " dB") + " قبل التردد الركني ثم ميل −20 dB/decade)"], { unit: "dB", tol: Math.max(0.05, Math.abs(db) * 0.01) });
  });
  HW.add("c2-resonance", C2, "c2-frequency-3", "Nilsson ch. 14 · series resonance", function (r) {
    var R_ = pick(r, [5, 10, 20, 50, 100]), L = pick(r, [10, 20, 50, 100]) / 1000, Cc = pick(r, [0.1, 0.2, 0.5, 1, 2]) / 1e6, w0 = 1 / Math.sqrt(L * Cc), Q = w0 * L / R_, bw = R_ / L, k = ri(r, 0, 2);
    var intro = "دائرة RLC توالٍ: " + m("R = " + R_ + " Ω, L = " + n(L * 1000) + " mH, C = " + n(Cc * 1e6) + " μF") + ". ";
    if (k === 0) return HW.num(intro + "ما تردد الرنين " + m("f₀") + " بالهرتز؟", w0 / (2 * PI), [m("ω₀ = 1/√(LC) = " + n(w0) + " rad/s"), m("f₀ = ω₀/2π = " + n(w0 / (2 * PI)) + " Hz")], { unit: "Hz" });
    if (k === 1) return HW.num(intro + "ما معامل الجودة " + m("Q") + "؟", Q, [m("ω₀ = " + n(w0) + " rad/s"), m("Q = ω₀L/R = " + n(w0 * L) + "/" + R_ + " = " + n(Q))]);
    return HW.num(intro + "ما عرض نطاق التمرير " + m("β") + " بـ rad/s؟", bw, [m("β = R/L = " + R_ + "/" + n(L) + " = " + n(bw) + " rad/s") + "  (ويساوي " + m("ω₀/Q") + ")"], { unit: "rad/s" });
  });
  HW.add("c2-filter", C2, "c2-frequency-4", "Nilsson ch. 14 · passive filters", function (r) {
    var R_ = pick(r, [1, 2, 5, 10, 20]) * 1000, Cc = pick(r, [10, 22, 47, 100]) / 1e9, fc = 1 / (2 * PI * R_ * Cc), f = fc * pick(r, [0.1, 0.5, 2, 5, 10]), kind = ri(r, 0, 1);
    if (kind === 0) return HW.num("مرشح RC تمرير منخفض: " + m("R = " + n(R_ / 1000) + " kΩ, C = " + n(Cc * 1e9) + " nF") + ". ما تردد القطع " + m("f_c") + " بالهرتز؟", fc, [m("f_c = 1/(2πRC) = 1/(2π·" + n(R_) + "·" + n(Cc) + ") = " + n(fc) + " Hz")], { unit: "Hz" });
    var g = 1 / Math.sqrt(1 + Math.pow(f / fc, 2));
    return HW.num("مرشح RC تمرير منخفض له " + m("f_c = " + n(fc) + " Hz") + ". ما مقدار " + m("|H|") + " عند " + m("f = " + n(f) + " Hz") + "؟", g, [m("|H| = 1/√(1+(f/f_c)²) = 1/√(1+" + n(Math.pow(f / fc, 2)) + ") = " + n(g))]);
  });

  /* ================= two-port networks ================= */
  function twoPort(fam) {
    return function (r) {
      var r1 = pick(r, RV), r2 = pick(r, RV), r3 = pick(r, RV), z11 = r1 + r3, z12 = r3, z22 = r2 + r3, dz = z11 * z22 - z12 * z12, par_, ans, unit, st;
      var desc = "شبكة منفذين على شكل T: مقاومة " + m(R(r1)) + " في الذراع الأول، " + m(R(r2)) + " في الذراع الثاني، و " + m(R(r3)) + " مشتركة (الذراع الشاقول إلى المرجع). ";
      var zst = [m("z₁₁ = R₁+R₃ = " + z11 + " Ω, z₁₂ = z₂₁ = R₃ = " + z12 + " Ω, z₂₂ = R₂+R₃ = " + z22 + " Ω")];
      if (fam === "z") { var c = pick(r, [["z11", z11], ["z12", z12], ["z22", z22]]); par_ = m(c[0].replace("z", "z") + "") ; ans = c[1]; unit = "Ω"; st = zst.concat(["ببساطة: " + m(c[0] + " = " + n(ans) + " Ω")]); par_ = c[0]; }
      if (fam === "y") { var cy = pick(r, [["y11", z22 / dz], ["y12", -z12 / dz], ["y22", z11 / dz]]); par_ = cy[0]; ans = cy[1] * 1000; unit = "mS"; st = zst.concat([m("Δz = z₁₁z₂₂ − z₁₂² = " + dz), m("y₁₁ = z₂₂/Δz, y₁₂ = −z₁₂/Δz, y₂₂ = z₁₁/Δz"), m(cy[0] + " = " + n(ans) + " mS")]); }
      if (fam === "h") { var ch = pick(r, [["h11", dz / z22], ["h12", z12 / z22], ["h21", -z12 / z22], ["h22", 1 / z22]]); par_ = ch[0]; ans = ch[1]; unit = ch[0] === "h22" ? "mS" : ch[0] === "h11" ? "Ω" : ""; if (ch[0] === "h22") ans *= 1000; st = zst.concat([m("h₁₁ = Δz/z₂₂, h₁₂ = z₁₂/z₂₂, h₂₁ = −z₂₁/z₂₂, h₂₂ = 1/z₂₂"), m(ch[0] + " = " + n(ans) + (unit ? " " + unit : ""))]); }
      if (fam === "g") { var cg = pick(r, [["g11", 1 / z11], ["g12", -z12 / z11], ["g21", z12 / z11], ["g22", dz / z11]]); par_ = cg[0]; ans = cg[1]; unit = cg[0] === "g11" ? "mS" : cg[0] === "g22" ? "Ω" : ""; if (cg[0] === "g11") ans *= 1000; st = zst.concat([m("g₁₁ = 1/z₁₁, g₁₂ = −z₁₂/z₁₁, g₂₁ = z₂₁/z₁₁, g₂₂ = Δz/z₁₁"), m(cg[0] + " = " + n(ans) + (unit ? " " + unit : ""))]); }
      return HW.num(desc + "أوجد المعامل " + m(par_.replace(/(\d)(\d)/, "$1$2")) + (unit ? " بالوحدة " + unit + "." : "."), ans, st, { unit: unit });
    };
  }
  HW.add("c2-twoport-z", C2, "c2-two-port-1", "Nilsson ch. 18 · z parameters", twoPort("z"));
  HW.add("c2-twoport-y", C2, "c2-two-port-2", "Nilsson ch. 18 · y parameters", twoPort("y"));
  HW.add("c2-twoport-h", C2, "c2-two-port-3", "Nilsson ch. 18 · h parameters", twoPort("h"));
  HW.add("c2-twoport-g", C2, "c2-two-port-4", "Nilsson ch. 18 · g parameters", twoPort("g"));
})(typeof window !== "undefined" ? window : global);
