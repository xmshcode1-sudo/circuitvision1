/* CircuitVision — homework-style generators for Logic Design (EE 2111): Tutorials 1, 4 and 5, and the Chapter 2/3 problem sheet.
   Each answer is computed here (and for the Boolean ones by a Quine–McCluskey engine in hw-core.js); tests/hwbank.test.js re-checks them. */
(function (G) {
  "use strict";
  var HW = G.CV.hw, u = HW.u, m = u.m, n = u.n, ri = u.ri, pick = u.pick, B = HW.bool, LD = "logic-design";
  function bin(x, w) { var s = x.toString(2); while (s.length < (w || 0)) s = "0" + s; return s; }
  function pad(s, w) { s = String(s); while (s.length < w) s = "0" + s; return s; }
  var DIG = "0123456789ABCDEF";
  function ones(x) { return B.pc(x); }
  var NAMES = ["A", "B", "C", "D"];

  /* ================= Chapter 1 ================= */
  HW.add("ld-base-dec", LD, "ld-ch1-1", "Tutorial 1 · Q1", function (r) {
    var b = pick(r, [3, 4, 5, 6, 7, 8, 9, 11, 12, 16]), il = ri(r, 2, 4), fl = r() < 0.4 ? ri(r, 1, 2) : 0, d = [], i, val = 0, s = "";
    for (i = 0; i < il + fl; i++) d.push(i === 0 ? ri(r, 1, b - 1) : ri(r, 0, b - 1));
    for (i = 0; i < il; i++) { val = val * b + d[i]; s += DIG[d[i]]; }
    if (fl) { s += "."; for (i = 0; i < fl; i++) { val += d[il + i] / Math.pow(b, i + 1); s += DIG[d[il + i]]; } }
    var parts = []; for (i = 0; i < il; i++) parts.push(DIG[d[i]] + "×" + b + "^" + (il - 1 - i)); for (i = 0; i < fl; i++) parts.push(DIG[d[il + i]] + "×" + b + "^(−" + (i + 1) + ")");
    return HW.num("حوّل العدد " + m("(" + s + ")_" + b) + " إلى النظام العشري.", val, ["نضرب كل رقم في وزن موضعه: " + m(parts.join(" + ")), "المجموع = " + n(val)]);
  });

  HW.add("ld-dec-base", LD, "ld-ch1-2", "Tutorial 1 · Q2, Q4", function (r) {
    var v = ri(r, 60, 4090), b = pick(r, [2, 8, 16]), nm = { 2: "الثنائي", 8: "الثماني", 16: "السداسي عشر" }[b], ans = v.toString(b).toUpperCase(), st = [], x = v, t = 0;
    while (x > 0 && t < 14) { st.push(m(x + " ÷ " + b + " = " + Math.floor(x / b) + " باقي " + DIG[x % b])); x = Math.floor(x / b); t++; }
    return HW.txt("حوّل العدد العشري " + m(v) + " إلى النظام " + nm + ".", ans, ["القسمة المتكررة على " + b + " وقراءة البواقي من الأسفل إلى الأعلى:"].concat(st.slice(0, 7)).concat(["الناتج: " + m(ans)]), { hint: "اكتب الأرقام فقط" });
  });

  HW.add("ld-find-base", LD, "ld-ch1-1", "Tutorial 1 · Q3", function (r) {
    var base = ri(r, 5, 9), a0, b0, a1, b1, tries = 0;
    do { a0 = ri(r, 1, base - 1); b0 = ri(r, 1, base - 1); a1 = ri(r, 1, base - 2); b1 = ri(r, 1, base - 2); tries++; } while ((a0 + b0 < base || a1 + b1 + 1 >= base) && tries < 200);
    if (a0 + b0 < base || a1 + b1 + 1 >= base) return null;
    var c0 = a0 + b0 - base, c1 = a1 + b1 + 1, A = "" + a1 + a0, Bs = "" + b1 + b0, Cs = "" + c1 + c0;
    return HW.num("في أي أساس " + m("r") + " تكون العملية صحيحة؟ " + m(A + " + " + Bs + " = " + Cs), base,
      ["نكتب الأعداد بالأوزان: " + m("(" + a1 + "r+" + a0 + ") + (" + b1 + "r+" + b0 + ") = " + c1 + "r+" + c0), m((a1 + b1 - c1) + "r + " + (a0 + b0 - c0) + " = 0  ⇒  r = " + base), "وأكبر رقم مستخدم أصغر من " + base + " فالأساس مقبول."]);
  });

  HW.add("ld-bin-arith", LD, "ld-ch1-3", "Tutorial 1 · Q5", function (r) {
    var v = ri(r, 0, 2);
    if (v === 0) { var a = ri(r, 5, 63), b = ri(r, 5, 63);
      return HW.txt("اجمع العددين الثنائيين دون تحويلهما: " + m(bin(a) + " + " + bin(b)) + ".", bin(a + b), ["نجمع خانة بخانة مع الحمل (1+1 = 10).", "الناتج: " + m(bin(a + b)) + " (ويساوي " + (a + b) + " بالعشري للتحقق)."], { hint: "ثنائي" }); }
    if (v === 1) { var c = ri(r, 5, 15), d = ri(r, 3, 7);
      return HW.txt("اضرب العددين الثنائيين: " + m(bin(c) + " × " + bin(d)) + ".", bin(c * d), ["الضرب الثنائي = إزاحات وجمع للمضروب عند كل واحد في المضروب فيه.", "الناتج: " + m(bin(c * d)) + " (" + c * d + " بالعشري)."], { hint: "ثنائي" }); }
    var e = ri(r, 16, 250), f = ri(r, 16, 250);
    return HW.txt("اجمع العددين السداسي عشريين: " + m(e.toString(16).toUpperCase() + " + " + f.toString(16).toUpperCase()) + ".", (e + f).toString(16).toUpperCase(),
      ["نجمع كل خانة وإذا تجاوز 15 نطرح 16 ونحمل 1.", "الناتج: " + m((e + f).toString(16).toUpperCase())], { hint: "سداسي عشر" });
  });

  HW.add("ld-bin-div", LD, "ld-ch1-3", "Tutorial 1 · Q6", function (r) {
    var b = ri(r, 3, 7), a = ri(r, 30, 125); if (a % b === 0) a++;
    return HW.txt("اقسم ثنائيًا: " + m(bin(a) + " ÷ " + bin(b)) + ". اكتب ناتج القسمة (الخارج) بالثنائي.", bin(Math.floor(a / b)), ["نقسم كالقسمة الطويلة: " + a + " ÷ " + b + " = " + Math.floor(a / b) + " والباقي " + (a % b), "الخارج بالثنائي: " + m(bin(Math.floor(a / b)))], { hint: "ثنائي" });
  });

  HW.add("ld-complement", LD, "ld-ch1-3", "Tutorial 1 · Q7–Q9", function (r) {
    var v = ri(r, 0, 2);
    if (v === 0) { var x = ri(r, 1, 254), two = r() < 0.5, c1 = 255 - x, c2 = (256 - x) & 255;
      return HW.txt("أوجد " + (two ? "المتمم الثنائي (2's complement)" : "متمم الواحد (1's complement)") + " للعدد " + m(bin(x, 8)) + " (8 خانات).", bin(two ? c2 : c1, 8), ["متمم الواحد: نقلب كل خانة ⇒ " + m(bin(c1, 8)), two ? "متمم الاثنين = متمم الواحد + 1 ⇒ " + m(bin(c2, 8)) : ""].filter(Boolean), { norm: "fixed", hint: "8 خانات" }); }
    if (v === 1) { var N = ri(r, 0, 99999999), nine = r() < 0.5, s = pad(N, 8), c9 = s.split("").map(function (d) { return 9 - d; }).join(""), c10 = pad((100000000 - N) % 100000000, 8);
      return HW.txt("أوجد " + (nine ? "متمم التسعة" : "متمم العشرة") + " للعدد العشري " + m(s) + " (8 خانات).", nine ? c9 : c10, ["متمم التسعة: نطرح كل خانة من 9 ⇒ " + m(c9), nine ? "" : "متمم العشرة = متمم التسعة + 1 ⇒ " + m(c10)].filter(Boolean), { norm: "fixed", hint: "8 خانات" }); }
    var H = ri(r, 0x100, 0xFFFE), sx = pad(H.toString(16).toUpperCase(), 4), c16 = pad(((0x10000 - H) & 0xFFFF).toString(16).toUpperCase(), 4);
    return HW.txt("أوجد متمم الستة عشر (16's complement) للعدد السداسي عشري " + m(sx) + ".", c16, ["متمم الخمسة عشر: نطرح كل رقم من F ⇒ " + m(pad((0xFFFF - H).toString(16).toUpperCase(), 4)), "نضيف 1 ⇒ " + m(c16)], { norm: "fixed", hint: "4 خانات" });
  });

  HW.add("ld-subtract", LD, "ld-ch1-3", "Tutorial 1 · Q10–Q11", function (r) {
    if (r() < 0.5) { var a = ri(r, 5, 62), b = ri(r, 5, 62); if (a === b) b++;
      var w = Math.max(bin(a).length, bin(b).length), c2 = (1 << w) - b, sum = a + c2, carry = sum >= (1 << w);
      return HW.num("نفّذ الطرح للأعداد الثنائية بدون إشارة باستخدام المتمم الثنائي: " + m(bin(a) + " − " + bin(b)) + ". اكتب الناتج بالعشري (بإشارته).", a - b,
        ["متمم الاثنين للمطروح " + m(bin(b, w)) + " هو " + m(bin(c2 & ((1 << w) - 1), w)), "نجمع إلى " + m(bin(a, w)) + " ⇒ " + (carry ? "ظهر حمل نهائي: نتجاهله والناتج موجب = " + (a - b) : "لا حمل نهائي: الناتج سالب، مقداره المتمم الثنائي للمجموع ⇒ " + (a - b))]); }
    var A = ri(r, 100, 9999), Bv = ri(r, 100, 9999); if (A === Bv) Bv++;
    return HW.num("نفّذ الطرح العشري باستخدام متمم العشرة: " + m(A + " − " + Bv) + ". اكتب الناتج بإشارته.", A - Bv,
      ["نجمع " + m(A) + " إلى متمم العشرة للمطروح (بنفس عدد الخانات)", A > Bv ? "ظهر حمل نهائي فنتجاهله والناتج موجب = " + (A - Bv) : "لم يظهر حمل نهائي فالناتج سالب = −(متمم العشرة للمجموع) = " + (A - Bv)]);
  });

  var C2421 = ["0000", "0001", "0010", "0011", "0100", "1011", "1100", "1101", "1110", "1111"], C6311 = ["0000", "0001", "0011", "0100", "0101", "0111", "1000", "1001", "1011", "1100"];
  HW.add("ld-codes", LD, "ld-ch1-5", "Tutorial 1 · Q13", function (r) {
    var N = ri(r, 1000, 9999), ds = String(N).split("").map(Number), kind = ri(r, 0, 3), nm = ["BCD", "Excess-3", "2421", "6311"][kind];
    var enc = function (d) { return kind === 0 ? bin(d, 4) : kind === 1 ? bin(d + 3, 4) : kind === 2 ? C2421[d] : C6311[d]; };
    return HW.txt("مثّل العدد العشري " + m(N) + " في الشفرة " + m(nm) + " (4 خانات لكل رقم).", ds.map(enc).join(""), ["نشفّر كل رقم عشري على حدة:", ds.map(function (d) { return m(d + " → " + enc(d)); }).join("،  ")], { norm: "fixed", hint: "اكتب الخانات متصلة أو بفراغات" });
  });

  HW.add("ld-ascii", LD, "ld-ch1-5", "Tutorial 1 · Q14", function (r) {
    var ch = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789".charAt(ri(r, 0, 61)), code = ch.charCodeAt(0), even = r() < 0.5, c1 = ones(code), bit = even ? c1 % 2 : 1 - c1 % 2, byte = (bit << 7) | code;
    return HW.txt("الحرف " + m("'" + ch + "'") + " رمزه في ASCII (7 خانات) هو " + m(code.toString(16).toUpperCase()) + " سداسي عشري. أُضيف إليه في الخانة اليسرى بت تماثل " + (even ? "زوجي (even)" : "فردي (odd)") + ". ما البايت المرسل بالسداسي عشري؟", byte.toString(16).toUpperCase(),
      ["الرمز " + m(bin(code, 7)) + " فيه " + c1 + " من الآحاد.", "لنجعل العدد الكلي " + (even ? "زوجيًا" : "فرديًا") + " يكون بت التماثل " + bit, "البايت " + m(bin(byte, 8)) + " = " + m(byte.toString(16).toUpperCase())], { norm: "fixed", hint: "رقمان سداسي عشريان" });
  });

  HW.add("ld-signed", LD, "ld-ch1-4", "Tutorial 1 · Q15", function (r) {
    var rep = ri(r, 0, 4), p, label, val, st;
    if (rep === 4) { var d1 = ri(r, 1, 9), d2 = ri(r, 0, 9); p = d1 * 16 + d2; label = "BCD"; val = d1 * 10 + d2; st = ["كل 4 خانات رقم عشري: " + m(bin(d1, 4) + " = " + d1 + "،  " + bin(d2, 4) + " = " + d2), "القيمة " + val]; }
    else { p = ri(r, 130, 254); var rs = ["عدد ثنائي بدون إشارة", "عدد ثنائي بإشارة ومقدار (signed magnitude)", "عدد بمتمم الاثنين (2's complement)", "عدد بمتمم الواحد (1's complement)"];
      label = rs[rep]; val = rep === 0 ? p : rep === 1 ? -(p & 127) : rep === 2 ? p - 256 : -(255 - p);
      st = [rep === 0 ? "كل الخانات مقدار: " + p : rep === 1 ? "الخانة اليسرى 1 ⇒ سالب، والمقدار " + m(bin(p & 127, 7)) + " = " + (p & 127) : rep === 2 ? "الخانة اليسرى 1 ⇒ سالب: " + m("−(256 − " + p + ")") + " = " + val : "الخانة اليسرى 1 ⇒ سالب: " + m("−(255 − " + p + ")") + " = " + val]; }
    return HW.num("اكتب القيمة العشرية للعدد " + m(bin(p, 8)) + " إذا كان " + label + ".", val, st);
  });

  /* ================= Chapters 2–3 : Boolean algebra and K-maps ================= */
  function pickF(r, nv) {
    var N = 1 << nv, k = ri(r, 3, Math.min(N - 3, nv === 3 ? 6 : 9)), all = u.shuffle(Array.apply(null, Array(N)).map(function (_, i) { return i; }), r);
    return all.slice(0, k).sort(function (a, b) { return a - b; });
  }
  HW.add("ld-minimize", LD, "ld-ch3-1", "Chapter 3 · Q1 (K-map simplification) · Tutorial 4 · Q1", function (r) {
    var nv = r() < 0.5 ? 3 : 4, nm = NAMES.slice(0, nv), F, tries = 0, M;
    do { F = pickF(r, nv); M = B.min(F, [], nv, nm); tries++; } while (M.amb && tries < 50);
    if (M.amb) return null;
    var head = "الدالة " + m("F(" + nm.join(",") + ") = Σ(" + F.join(",") + ")");
    var lesson = nv === 3 ? "ld-ch3-1" : "ld-ch3-2", q;
    if (r() < 0.5) {
      q = HW.num(head + ". كم عدد الحروف (literals) في أبسط صيغة SOP لها؟", M.lits, ["نرسم خريطة كارنو ونجمّع أكبر المجموعات.", "أبسط صيغة: " + m("F = " + M.str), "عدد الحروف = " + M.lits + " في " + M.terms + (M.terms === 1 ? " حد" : " حدود")]);
    } else {
      var wrongs = [], seen = {}; seen[M.str] = 1; var guard = 0;
      while (wrongs.length < 3 && guard++ < 60) { var G2 = F.slice(), pos = ri(r, 0, (1 << nv) - 1), ix = G2.indexOf(pos); if (ix >= 0) G2.splice(ix, 1); else G2.push(pos); if (!G2.length || G2.length === (1 << nv)) continue; var s = B.min(G2, [], nv, nm).str; if (!seen[s]) { seen[s] = 1; wrongs.push(m("F = " + s)); } }
      q = HW.mc(head + ". ما أبسط صيغة SOP لها؟", m("F = " + M.str), wrongs, ["نرسم الخريطة ونجمّع أكبر المجموعات (قوى 2):", m("F = " + M.str)]);
    }
    if (q) q.lesson = lesson; return q;
  });

  var EXPR = [["(A + BC)(B + AD)", ["A", "B", "C", "D"], function (a, b, c, d) { return (a || (b && c)) && (b || (a && d)); }],
    ["xz' + wyz' + wx'y + w'y'", ["w", "x", "y", "z"], function (w, x, y, z) { return (x && !z) || (w && y && !z) || (w && !x && y) || (!w && !y); }],
    ["BC' + AB + ACD", ["A", "B", "C", "D"], function (a, b, c, d) { return (b && !c) || (a && b) || (a && c && d); }],
    ["x' + x(x + y')(y + z')", ["x", "y", "z"], function (x, y, z) { return !x || (x && (x || !y) && (y || !z)); }],
    ["A'B + AC' + BC", ["A", "B", "C"], function (a, b, c) { return (!a && b) || (a && !c) || (b && c); }],
    ["(A + B')(B + C)(A' + C')", ["A", "B", "C"], function (a, b, c) { return (a || !b) && (b || c) && (!a || !c); }],
    ["AB + A'C + BD'", ["A", "B", "C", "D"], function (a, b, c, d) { return (a && b) || (!a && c) || (b && !d); }]];
  HW.add("ld-minterms", LD, "ld-ch2-3", "Chapter 2 · Q7–Q9", function (r) {
    if (r() < 0.6) {
      var E = pick(r, EXPR), nv = E[1].length, mt = [];
      for (var x = 0; x < (1 << nv); x++) { var bits = E[1].map(function (_, i) { return (x >> (nv - 1 - i)) & 1; }); if (E[2].apply(null, bits)) mt.push(x); }
      if (!mt.length) return null;
      return HW.txt("حوّل التعبير " + m("F = " + E[0]) + " إلى الصيغة القانونية " + m("Σ(...)") + ". اكتب أرقام الـ minterms (المتغيّرات بالترتيب " + E[1].join("") + ").", mt, ["نكوّن جدول الحقيقة لكل التراكيب 0…" + ((1 << nv) - 1) + " ونعيّن الصفوف التي تعطي F = 1:", "Σ(" + mt.join(",") + ")"], { norm: "set", hint: "أرقام مفصولة بفواصل" });
    }
    var nv2 = r() < 0.5 ? 3 : 4, F = pickF(r, nv2), comp = []; for (var y = 0; y < (1 << nv2); y++) if (F.indexOf(y) < 0) comp.push(y);
    return HW.txt("لدينا " + m("F(" + NAMES.slice(0, nv2).join(",") + ") = Σ(" + F.join(",") + ")") + ". اكتب المتمم " + m("F'") + " بالصيغة " + m("Σ(...)") + ".", comp, ["المتمم يحوي كل الـ minterms غير الموجودة في F (من 0 إلى " + ((1 << nv2) - 1) + ")", "Σ(" + comp.join(",") + ")"], { norm: "set", hint: "أرقام مفصولة بفواصل" });
  });

  HW.add("ld-dc-pos", LD, "ld-ch3-3", "Chapter 3 · Q4–Q5", function (r) {
    var nv = r() < 0.5 ? 3 : 4, nm = NAMES.slice(0, nv), N = 1 << nv, ord = u.shuffle(Array.apply(null, Array(N)).map(function (_, i) { return i; }), r), k = ri(r, 3, nv === 3 ? 4 : 7), nd = ri(r, 1, 3), F = ord.slice(0, k).sort(function (a, b) { return a - b; }), D = ord.slice(k, k + nd).sort(function (a, b) { return a - b; });
    var pos = r() < 0.4, M = pos ? B.minPOS(F, D, nv, nm) : B.min(F, D, nv, nm);
    if (M.amb) return null;
    var q = HW.num("الدالة " + m("F(" + nm.join(",") + ") = Σ(" + F.join(",") + ")") + " مع شروط عدم الاهتمام " + m("d = Σ(" + D.join(",") + ")") + ". كم عدد الحروف في أبسط صيغة " + (pos ? "POS (ضرب مجاميع)" : "SOP (جمع حواصل)") + "؟", M.lits,
      ["نضع X في الخانات غير المهتم بها ونستعملها فقط إذا كبّرت المجموعة.", pos ? "للـ POS نجمّع الأصفار ثم نأخذ متمم المجاميع: " + m("F = " + M.str) : "أبسط SOP: " + m("F = " + M.str), "عدد الحروف = " + M.lits]);
    q.lesson = "ld-ch3-3"; return q;
  });

  HW.add("ld-nand", LD, "ld-ch3-4", "Chapter 3 · Q6–Q7 (NAND/NOR implementation)", function (r) {
    var nv = 4, F, M, tries = 0;
    do { F = pickF(r, nv); M = B.min(F, [], nv, NAMES); tries++; } while ((M.amb || M.imps.some(function (p) { return nv - B.pc(p.m) < 2; })) && tries < 80);
    if (M.amb || M.imps.some(function (p) { return nv - B.pc(p.m) < 2; })) return null;
    return HW.num("نريد تنفيذ " + m("F(A,B,C,D) = Σ(" + F.join(",") + ")") + " بأبسط صيغة SOP وبمستويين من بوابات NAND (المدخلات متوفرة بقيمها الأصلية ومتمماتها). كم عدد بوابات NAND المطلوبة؟", M.terms + 1,
      ["أبسط صيغة: " + m("F = " + M.str), "المستوى الأول: بوابة NAND لكل حد = " + M.terms + "، والمستوى الثاني بوابة NAND واحدة لجمعها.", "المجموع = " + (M.terms + 1)]);
  });

  /* ================= Chapter 4 : combinational ================= */
  function muxData(F, nsel, nv, names) {
    var rest = nv - nsel, out = [];
    for (var s = 0; s < (1 << nsel); s++) {
      var ones = [];
      for (var t = 0; t < (1 << rest); t++) if (F.indexOf(s * (1 << rest) + t) >= 0) ones.push(t);
      var nm = names.slice(nsel);
      out.push({ s: s, str: ones.length === 0 ? "0" : ones.length === (1 << rest) ? "1" : B.min(ones, [], rest, nm).str, ones: ones });
    }
    return out;
  }
  HW.add("ld-mux", LD, "ld-ch4-6", "Tutorial 4 · Q5–Q7", function (r) {
    var nv = r() < 0.5 ? 3 : 4, nsel = nv === 3 ? 2 : (r() < 0.6 ? 3 : 2), F = pickF(r, nv), D = muxData(F, nsel, nv, NAMES), k = ri(r, 0, (1 << nsel) - 1), cur = D[k];
    var sels = NAMES.slice(0, nsel).join(","), sz = (1 << nsel) + "×1";
    var opts = ["0", "1"].concat(nv - nsel === 1 ? [NAMES[nv - 1], NAMES[nv - 1] + "'"] : ["C", "D", "C + D", "CD", "C'D", "C + D'"].filter(function (x) { return true; }));
    var right = m("I" + k + " = " + cur.str), wr = u.shuffle(opts.filter(function (x) { return x !== cur.str; }), r).slice(0, 3).map(function (x) { return m("I" + k + " = " + x); });
    var q = HW.mc("نريد تنفيذ " + m("F(" + NAMES.slice(0, nv).join(",") + ") = Σ(" + F.join(",") + ")") + " بمُختار " + sz + " خطوط الاختيار فيه " + m(sels) + ". ما مدخل البيانات " + m("I" + k) + " (عندما " + NAMES.slice(0, nsel).join("") + " = " + bin(k, nsel) + ")؟", right, wr,
      ["عندما " + NAMES.slice(0, nsel).join("") + " = " + bin(k, nsel) + " تبقى الدالة في المتغيرات " + NAMES.slice(nsel, nv).join(",") + " فقط.", "الـ minterms المتبقية: " + (cur.ones.length ? "{" + cur.ones.join(",") + "}" : "لا شيء"), "⇒ " + m("I" + k + " = " + cur.str)]);
    if (q) q.lesson = "ld-ch4-6"; return q;
  });

  HW.add("ld-adder", LD, "ld-ch4-3", "Tutorial 4 · Q7", function (r) {
    var v = ri(r, 0, 3);
    if (v === 0) { var a = ri(r, 0, 1), b = ri(r, 0, 1), c = ri(r, 0, 1), s = a ^ b ^ c, co = (a & b) | (c & (a ^ b)), ask = r() < 0.5;
      return HW.num("جامع كامل بمدخلات " + m("A = " + a + "،  B = " + b + "،  C_in = " + c) + ". ما قيمة " + (ask ? m("Sum") : m("C_out")) + "؟", ask ? s : co,
        [m("Sum = A ⊕ B ⊕ C_in = " + s), m("C_out = AB + C_in(A ⊕ B) = " + co)]); }
    if (v === 1) { var x = ri(r, 3, 15), y = ri(r, 3, 15);
      return HW.txt("جامع ثنائي من 4 خانات يجمع " + m("A = " + bin(x, 4)) + " و " + m("B = " + bin(y, 4)) + " (بدون حمل دخل). اكتب الخرج (الحمل مع الجمع) بالثنائي.", bin(x + y), ["نجمع خانة بخانة مع الحمل المتتابع.", "الناتج " + m(bin(x + y)) + " (" + (x + y) + ")."], { hint: "ثنائي، 5 خانات كحد أقصى" }); }
    if (v === 2) { var p = ri(r, -8, 7), q = ri(r, -8, 7), sum = p + q, ov = sum < -8 || sum > 7;
      var qq = HW.mc("جامع من 4 خانات بمتمم الاثنين يجمع " + m("A = " + bin((p + 16) & 15, 4) + " (" + p + ")") + " و " + m("B = " + bin((q + 16) & 15, 4) + " (" + q + ")") + ". هل يحدث فيض (overflow)؟", ov ? "نعم، يحدث فيض" : "لا، لا يحدث فيض", [ov ? "لا، لا يحدث فيض" : "نعم، يحدث فيض"],
        ["المجال الممكن بـ 4 خانات بمتمم الاثنين هو من −8 إلى +7.", "المجموع الحقيقي " + sum + (ov ? " خارج المجال ⇒ فيض." : " داخل المجال ⇒ لا فيض.")]);
      return qq; }
    var chips = ri(r, 5, 20);
    var q3 = HW.num("كم شريحة مقارن " + m("74HC85") + " (4 بت لكل شريحة) تلزم لمقارنة عددين من " + chips + " بت بربطها على التتالي؟", Math.ceil(chips / 4), ["كل شريحة تقارن 4 خانات ونوصل خرجها كمدخل تتالي للشريحة الأعلى: " + m("⌈" + chips + "/4⌉ = " + Math.ceil(chips / 4))]);
    q3.lesson = "ld-ch4-4"; return q3;
  });

  HW.add("ld-decoder", LD, "ld-ch4-5", "Tutorial 4 · Q3–Q4, Q9", function (r) {
    var v = ri(r, 0, 2);
    if (v === 0) { var F = pickF(r, 3);
      return HW.num("نفّذ " + m("F(A,B,C) = Σ(" + F.join(",") + ")") + " بمفكّك شفرة 3×8 مخرجاته مفعّلة عند الصفر (من بوابات NAND) وبوابة NAND خارجية. كم عدد مداخل بوابة NAND الخارجية؟", F.length,
        ["مخرجات المفكك هي " + m("m_i'") + "، و " + m("NAND(m_i') = Σ m_i"), "نوصل مخارج الـ minterms الموجودة في F فقط ⇒ " + F.length + " مداخل."]); }
    if (v === 1) { var nv = ri(r, 2, 5);
      return HW.num("ما أصغر مفكك شفرة (عدد المخارج) يلزم لتنفيذ دالة من " + nv + " متغيرات مباشرة مع بوابة OR واحدة؟", 1 << nv, ["مفكك " + nv + "×" + (1 << nv) + " يولّد كل الـ minterms: " + m("2^" + nv + " = " + (1 << nv))]); }
    var sel = ri(r, 2, 5);
    return HW.num("لتنفيذ أي دالة من " + (sel + 1) + " متغيرات بمُختار (multiplexer) دون بوابات إضافية نستعمل " + m("2^" + sel + "×1") + ": كم عدد مداخل البيانات؟", 1 << sel, ["متغيرات الاختيار " + sel + " ومدخلات البيانات " + m("2^" + sel + " = " + (1 << sel)) + " (المتغير الأخير يدخل على خطوط البيانات)."]);
  });

  var WT = [0, 0b0111, 0b0110, 0b0101, 0b0100, 0b1011, 0b1010, 0b1001, 0b1000, 0b1111];
  HW.add("ld-codeconv", LD, "ld-ch4-1", "Tutorial 4 · Q2", function (r) {
    var d = ri(r, 0, 9), w = bin(WT[d], 4), v = ri(r, 0, 1);
    if (v === 0) return HW.num("في الشفرة الموزونة " + m("8, 4, −2, −1") + " كلمة الشفرة " + m(w) + ". ما الرقم العشري الذي تمثله؟", d, ["نجمع الأوزان حيث توجد 1: " + m("8·" + w[0] + " + 4·" + w[1] + " − 2·" + w[2] + " − 1·" + w[3] + " = " + d)]);
    return HW.txt("محوّل شفرة: الرقم العشري " + m(d) + " يُمثّل في الشفرة " + m("8, 4, −2, −1") + " بالكلمة " + m(w) + ". اكتب ما يقابله بشفرة " + m("BCD") + " (4 خانات).", bin(d, 4), ["نحوّل الكلمة إلى الرقم العشري " + d + " ثم نكتبه ثنائيًا: " + m(bin(d, 4))], { norm: "fixed", hint: "4 خانات" });
  });

  /* ================= Chapter 5 : sequential ================= */
  function exc(ff, q, qn) {
    if (ff === "D") return "D=" + qn; if (ff === "T") return "T=" + (q ^ qn);
    if (ff === "SR") return !q && !qn ? "S=0, R=X" : !q && qn ? "S=1, R=0" : q && !qn ? "S=0, R=1" : "S=X, R=0";
    return !q && !qn ? "J=0, K=X" : !q && qn ? "J=1, K=X" : q && !qn ? "J=X, K=1" : "J=X, K=0";
  }
  var POOL = { SR: ["S=0, R=X", "S=1, R=0", "S=0, R=1", "S=X, R=0"], JK: ["J=0, K=X", "J=1, K=X", "J=X, K=1", "J=X, K=0"] };
  function excQ(r, ff, q, qn, head, why) {
    var right = exc(ff, q, qn), pool = POOL[ff].filter(function (x) { return x !== right; });
    return HW.mc(head, m(right), u.shuffle(pool, r).slice(0, 3).map(m), why);
  }
  HW.add("ld-ff-excite", LD, "ld-ch5-2", "Tutorial 5 · Q1", function (r) {
    if (r() < 0.55) {
      var ff = pick(r, ["SR", "JK"]), q = ri(r, 0, 1), qn = ri(r, 0, 1), nm = ff === "SR" ? "SR" : "JK";
      var qq = excQ(r, ff, q, qn, "في قلاب " + m(nm) + ": ما المدخلات اللازمة لتحويل الحالة من " + m("Q(t) = " + q) + " إلى " + m("Q(t+1) = " + qn) + "؟ (X = لا يهم)",
        ["جدول الإثارة لقلاب " + nm + " (من الجدول المميِّز):", m(q + " → " + qn + " : " + exc(ff, q, qn))]);
      qq.lesson = ff === "SR" ? "ld-ch5-1" : "ld-ch5-2"; return qq;
    }
    var f = pick(r, ["SR", "JK", "D", "T"]), a, b, Q = ri(r, 0, 1), next, desc;
    if (f === "SR") { var pr = pick(r, [[0, 0], [0, 1], [1, 0]]); a = pr[0]; b = pr[1]; next = a ? 1 : (b ? 0 : Q); desc = "S = " + a + "،  R = " + b; if (a) next = 1; else if (b) next = 0; else next = Q; }
    else if (f === "JK") { a = ri(r, 0, 1); b = ri(r, 0, 1); next = a && b ? 1 - Q : a ? 1 : b ? 0 : Q; desc = "J = " + a + "،  K = " + b; }
    else if (f === "D") { a = ri(r, 0, 1); next = a; desc = "D = " + a; }
    else { a = ri(r, 0, 1); next = Q ^ a; desc = "T = " + a; }
    var q2 = HW.num("قلاب " + m(f) + " حالته الحالية " + m("Q(t) = " + Q) + " والمدخلات " + m(desc) + " عند حافة الساعة. ما قيمة " + m("Q(t+1)") + "؟", next,
      [f === "SR" ? m("Q⁺ = S + R'Q") : f === "JK" ? m("Q⁺ = JQ' + K'Q") : f === "D" ? m("Q⁺ = D") : m("Q⁺ = T ⊕ Q"), "بالتعويض ⇒ " + m("Q(t+1) = " + next)]);
    q2.lesson = f === "SR" ? "ld-ch5-1" : "ld-ch5-2"; return q2;
  });

  var BEH = {
    TR: { names: ["T", "R"], f: function (t, rr, Q) { return t === 0 && rr === 0 ? Q : t === 0 && rr === 1 ? 1 : t === 1 && rr === 0 ? 1 - Q : 0; }, tgt: "JK", txt: "قلاب TR (T=0,R=0 لا تغيير؛ 01 ضبط Set؛ 10 تبديل؛ 11 تصفير Reset)" },
    RD: { names: ["SD", "RD"], f: function (s, rr, Q) { return s === 0 && rr === 0 ? Q : s === 0 && rr === 1 ? 0 : s === 1 && rr === 0 ? 1 : 0; }, tgt: "SR", txt: "قلاب مهيمن التصفير (Reset-dominant): عند SD=RD=1 يُصفَّر القلاب" },
    SD: { names: ["SD", "RD"], f: function (s, rr, Q) { return s === 0 && rr === 0 ? Q : s === 0 && rr === 1 ? 0 : s === 1 && rr === 0 ? 1 : 1; }, tgt: null, txt: "قلاب مهيمن الضبط (Set-dominant): عند SD=RD=1 يُضبط القلاب" } };
  HW.add("ld-ff-convert", LD, "ld-ch5-2", "Tutorial 5 · Q2–Q4", function (r) {
    var key = pick(r, ["TR", "RD", "SD"]), Bh = BEH[key], tgt = Bh.tgt || pick(r, ["SR", "JK"]), a = ri(r, 0, 1), b = ri(r, 0, 1), Q = ri(r, 0, 1), qn = Bh.f(a, b, Q);
    var tn = tgt === "SR" ? "SR" : "JK";
    var q = excQ(r, tgt, Q, qn, "نريد تصميم " + Bh.txt + " باستعمال قلاب " + m(tn) + ". عندما " + m(Bh.names[0] + " = " + a + "،  " + Bh.names[1] + " = " + b + "،  Q(t) = " + Q) + " ما المدخلات " + m(tn === "SR" ? "S, R" : "J, K") + " اللازمة؟",
      ["من وصف القلاب: " + m("Q(t+1) = " + qn) + " لهذا الصف.", "جدول الإثارة لقلاب " + tn + " للانتقال " + m(Q + "→" + qn) + ": " + m(exc(tgt, Q, qn))]);
    if (q) q.lesson = tgt === "SR" ? "ld-ch5-1" : "ld-ch5-2"; return q;
  });

  var DAs = [["X'A + XY", function (X, Y, A, B) { return (!X && A) || (X && Y); }], ["A'X + BY", function (X, Y, A, B) { return (!A && X) || (B && Y); }], ["XA + X'Y'", function (X, Y, A, B) { return (X && A) || (!X && !Y); }]],
    DBs = [["X'B + XA", function (X, Y, A, B) { return (!X && B) || (X && A); }], ["B'Y + AX", function (X, Y, A, B) { return (!B && Y) || (A && X); }], ["XB' + YA'", function (X, Y, A, B) { return (X && !B) || (Y && !A); }]],
    Zs = [["XB", function (X, Y, A, B) { return X && B; }], ["X'A", function (X, Y, A, B) { return !X && A; }], ["A + B'Y", function (X, Y, A, B) { return A || (!B && Y); }]];
  HW.add("ld-seq-analysis", LD, "ld-ch5-3", "Tutorial 5 · Q6–Q7", function (r) {
    var da = pick(r, DAs), db = pick(r, DBs), z = pick(r, Zs), X = ri(r, 0, 1), Y = ri(r, 0, 1), A = ri(r, 0, 1), Bb = ri(r, 0, 1);
    var na = +!!da[1](X, Y, A, Bb), nb = +!!db[1](X, Y, A, Bb), zz = +!!z[1](X, Y, A, Bb);
    var head = "دائرة تتابعية بقلابَي D (A و B) ومدخلين X و Y: " + m("D_A = " + da[0]) + "،  " + m("D_B = " + db[0]) + "،  " + m("Z = " + z[0]) + ". الحالة الحالية " + m("AB = " + A + Bb) + " والمدخلات " + m("X = " + X + "،  Y = " + Y) + ". ";
    if (r() < 0.6) return HW.txt(head + "ما الحالة التالية " + m("A(t+1)B(t+1)") + "؟ (خانتان)", "" + na + nb, ["قلاب D يأخذ قيمة مدخله: " + m("A⁺ = D_A = " + na + "،  B⁺ = D_B = " + nb), "الحالة التالية " + m("" + na + nb)], { norm: "fixed", hint: "خانتان مثل 01" });
    return HW.num(head + "ما قيمة الخرج " + m("Z") + " (قبل أن تتغير الحالة)؟", zz, [m("Z = " + z[0] + " = " + zz) + " عند هذه الحالة والمدخلات."]);
  });

  var CYC = [[0, 2, 3, 1], [0, 1, 3, 2], [0, 1, 2, 3], [0, 2, 1, 3], [0, 3, 1, 2], [0, 3, 2, 1]];
  HW.add("ld-seq-design", LD, "ld-ch5-6", "Tutorial 5 · Q8–Q9", function (r) {
    var cy = pick(r, CYC), i = ri(r, 0, 3), s = cy[i], ns = cy[(i + 1) % 4], seq = cy.concat([cy[0]]).map(function (x) { return bin(x, 2); }).join(" → "), jk = r() < 0.5, ff = jk && r() < 0.5 ? "A" : "B";
    var head = "نصمم دائرة بقلابين A و B (A هي الخانة اليسرى) ومدخل X: عندما X=0 تبقى الحالة، وعندما X=1 تتحرك بالتتابع " + m(seq) + " ثم تكرر. ";
    if (!jk) return HW.txt(head + "عند الحالة " + m("AB = " + bin(s, 2)) + " و " + m("X = 1") + " ما قيمتا مدخلي قلابَي D (" + m("D_A D_B") + ")؟", bin(ns, 2), ["قلاب D يحتاج مدخلًا يساوي الحالة المطلوبة التالية: " + m(bin(s, 2) + " → " + bin(ns, 2)), m("D_A D_B = " + bin(ns, 2))], { norm: "fixed", hint: "خانتان" });
    var a = ff === "A" ? s >> 1 : s & 1, an = ff === "A" ? ns >> 1 : ns & 1, qq = excQ(r, "JK", a, an, head + "إذا استُعمل قلاب JK للخانة " + m(ff) + "، فما مدخلاه " + m("J_" + ff + ", K_" + ff) + " عند الحالة " + m("AB = " + bin(s, 2)) + " و " + m("X = 1") + "؟",
      ["الخانة " + ff + " تنتقل من " + m(a) + " إلى " + m(an) + " عند هذا الانتقال " + m(bin(s, 2) + "→" + bin(ns, 2)), "جدول إثارة JK: " + m(exc("JK", a, an))]);
    if (qq) qq.lesson = "ld-ch5-6"; return qq;
  });

  HW.add("ld-counter", LD, "ld-ch5-6", "Tutorial 5 · Q10–Q11", function (r) {
    var up = r() < 0.5, bit = pick(r, ["A", "B", "C", "D"]), UP = { D: "1", C: "D", B: "CD", A: "BCD" }, DN = { D: "1", C: "D'", B: "C'D'", A: "B'C'D'" }, right = (up ? UP : DN)[bit];
    var pool = ["1", "D", "CD", "BCD", "D'", "C'D'", "B'C'D'", "C + D", "B + C + D", "C'D"].filter(function (x) { return x !== right; });
    var q = HW.mc("عدّاد متزامن " + (up ? "تصاعدي" : "تنازلي") + " من 4 بت بقلابات JK (A هي الأعلى وزنًا و D الأدنى). ما قيمة " + m("J_" + bit + " = K_" + bit) + "؟", m("J_" + bit + " = K_" + bit + " = " + right), u.shuffle(pool, r).slice(0, 3).map(function (x) { return m("J_" + bit + " = K_" + bit + " = " + x); }),
      [up ? "في العدّ التصاعدي يتبدّل الـ bit عندما تكون كل الخانات الأدنى منه كلها 1." : "في العدّ التنازلي يتبدّل الـ bit عندما تكون كل الخانات الأدنى منه كلها 0.", "فتكون " + m("J = K = " + right) + " للخانة " + bit + "."]);
    if (q) q.lesson = "ld-ch5-6"; return q;
  });
})(typeof window !== "undefined" ? window : globalThis);
