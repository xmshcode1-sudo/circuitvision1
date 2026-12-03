/* CircuitVision — the examples of the Logic (digital logic design) lessons, built in Simulink: Logical Operator gates, Pulse
   Generators for the input combinations, Relational Operator, Multiport Switch, and the Simulink Extras flip-flops, on a fixed-step
   solver (no powergui). Laid out with SL.diag (sl-examples-ss.js). Checks: disp { label: [displayId, value, index] },
   at: [[label, t, value, scopeId, port, channel]].
   Truth tables: the inputs are Pulse Generators with periods 2^n, 2^(n−1)… so that during t ∈ [m, m+1) the inputs spell the
   binary number m; each row is checked at t = m + 0.5. */
(function () {
  "use strict";
  var root = typeof window !== "undefined" ? window : global;
  var CV = root.CV = root.CV || {}, SL = CV.sl = CV.sl || {};
  var X = SL.examples = SL.examples || {};
  var D = SL.diag;
  function ex(t, txt, model, chk) { var e = { t: t, txt: txt, model: model }; for (var k in chk) e[k] = chk[k]; return e; }
  function pul(id, col, row, per, name) { return [id, "Pulse", col, row, { A: 1, per: per, W: 50, D: per / 2 }, name]; }
  function ins(names, row0, gap) { var n = names.length; return names.map(function (nm, k) { return pul(nm.toUpperCase(), 0, row0 + k * (gap || 1), Math.pow(2, n - k), nm); }); }
  function G(id, op, col, row, n, name) { return [id, "Logic", col, row, { op: op, n: n || 2 }, name]; }
  function NOT(id, col, row, name) { return [id, "Logic", col, row, { op: "NOT" }, name]; }
  function bits(m, n) { var s = m.toString(2); while (s.length < n) s = "0" + s; return s; }
  function inList(L) { return function (m) { return L.indexOf(m) >= 0 ? 1 : 0; }; }
  /* the rows of a truth table, read off Scope "Sc" port p */
  function tt(n, f, p, lab, sc) { var r = []; for (var m = 0; m < 1 << n; m++) r.push([lab + " (" + bits(m, n) + ")", m + 0.5, f(m), sc || "Sc", p]); return r; }
  function SC(id, col, row, n) { return [id || "Sc", "Scope", col, row, { n: n || 1 }]; }

  /* ======================= chapter 1: number systems and codes ======================= */
  X["ld-ch1-1"] = [ex(["(1101.101)₂ إلى العشري بالأوزان", "(1101.101)₂ to decimal by the weights"],
    [["كل بت يُضرب في وزن خانته: Constant يحمل البتات [1 1 0 1 1 0 1] وConstant ثانٍ يحمل الأوزان [8 4 2 1 0.5 0.25 0.125]، وProduct يضربهما عنصرًا بعنصر، وSum بمدخل واحد يجمع عناصر المتجه: 8 + 4 + 1 + 0.5 + 0.125 = 13.625.", "Each bit is multiplied by the weight of its place: one Constant holds the bits [1 1 0 1 1 0 1], another the weights [8 4 2 1 0.5 0.25 0.125]; Product multiplies them element by element and a one-input Sum adds the elements: 8 + 4 + 1 + 0.5 + 0.125 = 13.625."]],
    D({ stop: 1, dt: 0.01, b: [["Bt", "Constant", 0.3, 0.5, { V: "[1 1 0 1 1 0 1]" }, "bits of 1101.101"], ["Wt", "Constant", 0.3, 1.6, { V: "[8 4 2 1 0.5 0.25 0.125]" }, "place weights"], ["Pr", "Product", 1.6, 1], ["Sm", "Sum", 2.5, 1, { s: "+" }, "sum of elements"], ["De", "Display", 3.6, 1, {}, "decimal value"]],
      l: ["Bt>Pr:1", "Wt>Pr:2", "Pr>Sm", "Sm>De"] }),
    { disp: { "(1101.101)₂ =": ["De", 13.625] } })];
  X["ld-ch1-2"] = [ex(["43 إلى الثنائي: بت k = mod(floor(43 / 2^k), 2)", "43 to binary: bit k = mod(floor(43 / 2^k), 2)"],
    [["القسمة المتكررة على 2 تعطي البواقي، وهذا نفسه mod(floor(u/2^k), 2) لكل خانة k. ست Fcn تطلع البتات من الأعلى للأدنى وMux يجمعها في Display: 43 = (101011)₂، وبالسداسي عشر floor(43/16) = 2 وmod(43,16) = 11 = B ⇐ 0x2B.", "Repeated division by 2 gives the remainders, which is mod(floor(u/2^k), 2) for each place k. Six Fcn blocks take the bits from the top down and a Mux gathers them into a Display: 43 = (101011)₂, and in hex floor(43/16) = 2 and mod(43,16) = 11 = B ⇒ 0x2B."]],
    D({ stop: 1, dt: 0.01, b: [["C", "Constant", 0.2, 2.3, { V: 43 }, "N = 43"]].concat([5, 4, 3, 2, 1, 0].map(function (k, i) { return ["F" + k, "Fcn", 1.5, 0.2 + i * 0.6, { e: "mod(floor(u/" + Math.pow(2, k) + "),2)" }, null]; })).concat([["Mx", "Mux", 2.4, 1.7, { n: 6 }], ["Db", "Display", 3.3, 1.7, {}, "b5 b4 b3 b2 b1 b0"], ["Hh", "Fcn", 1.5, 4.1, { e: "floor(u/16)" }], ["Hl", "Fcn", 1.5, 4.7, { e: "mod(u,16)" }], ["Mh", "Mux", 2.4, 4.4], ["Dh", "Display", 3.3, 4.4, {}, "hex digits"]]),
      l: ["C>F5", "C>F4", "C>F3", "C>F2", "C>F1", "C>F0", "F5>Mx:1", "F4>Mx:2", "F3>Mx:3", "F2>Mx:4", "F1>Mx:5", "F0>Mx:6", "Mx>Db", "C>Hh", "C>Hl", "Hh>Mh:1", "Hl>Mh:2", "Mh>Dh"] }),
    { disp: { "b5": ["Db", 1, 0], "b4": ["Db", 0, 1], "b3": ["Db", 1, 2], "b2": ["Db", 0, 3], "b1": ["Db", 1, 4], "b0": ["Db", 1, 5], "hex digit 1": ["Dh", 2, 0], "hex digit 0 (B)": ["Dh", 11, 1] } })];
  X["ld-ch1-3"] = [ex(["X − Y بمتمم 2: X = 1010100، Y = 1000011", "X − Y by 2's complement: X = 1010100, Y = 1000011"],
    [["X = 84 وY = 67 بسبع بتات. متمم 2 لـ Y هو 2⁷ − Y = 128 − 67 = 61 = 0111101. نجمع: 84 + 61 = 145 = 10010001، فيه حمل (floor(145/128) = 1) فنحذفه: mod(145, 128) = 17 = 0010001 = X − Y.", "X = 84 and Y = 67 on seven bits. The 2's complement of Y is 2⁷ − Y = 128 − 67 = 61 = 0111101. Adding: 84 + 61 = 145 = 10010001, with an end carry (floor(145/128) = 1) that we drop: mod(145, 128) = 17 = 0010001 = X − Y."]],
    D({ stop: 1, dt: 0.01, b: [["Cx", "Constant", 0.2, 0.5, { V: 84 }, "X = 1010100"], ["Cy", "Constant", 0.2, 1.7, { V: 67 }, "Y = 1000011"], ["C2", "Fcn", 1.3, 1.7, { e: "128-u" }, "2's complement of Y"], ["Ad", "Sum", 2.4, 1, { s: "|++" }], ["Ds", "Display", 3.5, 0.3, {}, "X + Y' (8 bits)"], ["Fr", "Fcn", 3.5, 1.2, { e: "mod(u,128)" }, "drop the end carry"], ["Fc", "Fcn", 3.5, 2.1, { e: "floor(u/128)" }, "end carry"], ["Dr", "Display", 4.7, 1.2, {}, "X − Y"], ["Dc", "Display", 4.7, 2.1, {}, "carry"]],
      l: ["Cx>Ad:1", "Cy>C2", "C2>Ad:2", "Ad>Ds", "Ad>Fr", "Ad>Fc", "Fr>Dr", "Fc>Dc"] }),
    { disp: { "84 + 61": ["Ds", 145], "end carry": ["Dc", 1], "X − Y": ["Dr", 17] } })];
  X["ld-ch1-4"] = [ex(["−9 بثماني بتات بالطرق الثلاث", "−9 on eight bits in the three ways"],
    [["المقدار والإشارة: بت الإشارة 1 ثم 9 ⇐ 128 + 9 = 137 = 10001001. متمم 1: 255 − 9 = 246 = 11110110. متمم 2: متمم 1 + 1 = 2⁸ − 9 = mod(−9, 256) = 247 = 11110111.", "Sign-magnitude: sign bit 1 then 9 ⇒ 128 + 9 = 137 = 10001001. 1's complement: 255 − 9 = 246 = 11110110. 2's complement: the 1's complement + 1 = 2⁸ − 9 = mod(−9, 256) = 247 = 11110111."]],
    D({ stop: 1, dt: 0.01, b: [["C", "Constant", 0.2, 1.2, { V: -9 }, "N = −9"], ["Fs", "Fcn", 1.5, 0.3, { e: "128+abs(u)" }, "sign-magnitude"], ["F1", "Fcn", 1.5, 1.2, { e: "255+u" }, "1's complement"], ["F2", "Fcn", 1.5, 2.1, { e: "mod(u,256)" }, "2's complement"], ["Ds", "Display", 2.8, 0.3], ["D1", "Display", 2.8, 1.2], ["D2", "Display", 2.8, 2.1]],
      l: ["C>Fs", "C>F1", "C>F2", "Fs>Ds", "F1>D1", "F2>D2"] }),
    { disp: { "sign-magnitude 10001001": ["Ds", 137], "1's complement 11110110": ["D1", 246], "2's complement 11110111": ["D2", 247] } })];
  X["ld-ch1-5"] = [ex(["جمع BCD: 8 + 9 مع التصحيح بـ 0110", "BCD addition: 8 + 9 with the 0110 correction"],
    [["1000 + 1001 = 1 0001 = 17 أكبر من 9، فنضيف 6: Fcn تحسب u + 6·(u > 9) = 23 = 1 0111، أي رقم العشرات floor(23/16) = 1 والآحاد mod(23,16) = 7 ⇐ 17 بـ BCD.", "1000 + 1001 = 1 0001 = 17, more than 9, so we add 6: a Fcn computes u + 6·(u > 9) = 23 = 1 0111, the tens digit floor(23/16) = 1 and the units mod(23,16) = 7 ⇒ 17 in BCD."]],
    D({ stop: 1, dt: 0.01, b: [["Ca", "Constant", 0.2, 0.5, { V: 8 }, "8 = 1000"], ["Cb", "Constant", 0.2, 1.5, { V: 9 }, "9 = 1001"], ["Ad", "Sum", 1.2, 1, { s: "|++" }], ["Fk", "Fcn", 2.3, 1, { e: "u+6*(u>9)" }, "add 0110 if > 9"], ["Ft", "Fcn", 3.5, 0.5, { e: "floor(u/16)" }, "tens"], ["Fu", "Fcn", 3.5, 1.5, { e: "mod(u,16)" }, "units"], ["Mx", "Mux", 4.4, 1], ["Dd", "Display", 5.2, 1, {}, "BCD digits"], ["Ds", "Display", 2.3, 2, {}, "binary sum"]],
      l: ["Ca>Ad:1", "Cb>Ad:2", "Ad>Fk", "Ad>Ds", "Fk>Ft", "Fk>Fu", "Ft>Mx:1", "Fu>Mx:2", "Mx>Dd"] }),
    { disp: { "binary sum": ["Ds", 17], "tens digit": ["Dd", 1, 0], "units digit": ["Dd", 7, 1] } }),
  ex(["بت التماثل الزوجي للحرف T = 1010100", "The even parity bit of T = 1010100"],
    [["Logical Operator من نوع XOR بمدخل واحد متجه يطبّق XOR على كل عناصره: T فيه ثلاثة آحاد (فردي) فبت التماثل الزوجي 1 ⇐ 1 1010100، والفردي (NXOR) يساوي 0.", "A Logical Operator set to XOR with one vector input applies XOR across all its elements: T has three ones (odd), so the even parity bit is 1 ⇒ 1 1010100, and the odd one (NXOR) is 0."]],
    D({ stop: 1, dt: 0.01, b: [["Ct", "Constant", 0.3, 1, { V: "[1 0 1 0 1 0 0]" }, "T = 1010100"], ["Xe", "Logic", 1.6, 0.5, { op: "XOR", n: 1 }, "even parity"], ["Xo", "Logic", 1.6, 1.5, { op: "NXOR", n: 1 }, "odd parity"], ["De", "Display", 2.8, 0.5], ["Do", "Display", 2.8, 1.5]],
      l: ["Ct>Xe", "Ct>Xo", "Xe>De", "Xo>Do"] }),
    { disp: { "even parity bit": ["De", 1], "odd parity bit": ["Do", 0] } })];

  /* ======================= chapter 2: Boolean algebra and gates ======================= */
  X["ld-ch2-1"] = [ex(["دي مورغان: (x + y)' = x'y'", "De Morgan: (x + y)' = x'y'"],
    [["Pulse Generators تمر على الحالات الأربع لـ x y (كل حالة ثانية). الطرف الأيسر بوابة NOR، والأيمن NOT على كل مدخل ثم AND. الـ Scope يرسمهما فوق بعض: متطابقان في الصفوف الأربعة، وكلاهما 1 فقط عند x = y = 0.", "Pulse Generators run through the four combinations of x y (one per second). The left side is a NOR gate, the right side a NOT on each input followed by an AND. The Scope draws both: identical in all four rows, and both 1 only when x = y = 0."]],
    D({ stop: 4, dt: 0.01, b: ins(["x", "y"], 0.6).concat([G("Nr", "NOR", 1.6, 0.3, 2, "(x + y)'"), NOT("Nx", 1.2, 1.3, "x'"), NOT("Ny", 1.2, 2.2, "y'"), G("An", "AND", 2.2, 1.8, 2, "x'y'"), SC("Sc", 3.3, 1, 2)]),
      l: ["X>Nr:1", "Y>Nr:2", "X>Nx", "Y>Ny", "Nx>An:1", "Ny>An:2", "Nr>Sc:1", "An>Sc:2"] }),
    { scope: "Sc", labels: [["(x + y)'"], ["x'y'"]], at: tt(2, inList([0]), 0, "(x + y)'").concat(tt(2, inList([0]), 1, "x'y'")) })];
  X["ld-ch2-2"] = [ex(["F2 = x'y'z + x'yz + xy' وتبسيطها x'z + xy'", "F2 = x'y'z + x'yz + xy' and its simplified form x'z + xy'"],
    [["الدالة الأصلية بثلاث AND وOR بثلاثة مداخل، والمبسطة x'z + xy' ببوابتي AND وOR. على الـ Scope الإشارتان متطابقتان: F2 = 1 في الصفوف 1 و3 و4 و5.", "The original function with three ANDs and a three-input OR, the simplified x'z + xy' with two ANDs and an OR. On the Scope the two signals coincide: F2 = 1 in rows 1, 3, 4 and 5."]],
    D({ stop: 8, dt: 0.01, b: ins(["x", "y", "z"], 0.6, 1.1).concat([NOT("Nx", 1, 0.2, "x'"), NOT("Ny", 1, 1.1, "y'"), G("A1", "AND", 2, 0.3, 3, "x'y'z"), G("A2", "AND", 2, 1.2, 3, "x'yz"), G("A3", "AND", 2, 2.1, 2, "xy'"), G("O1", "OR", 3, 1.2, 3, "F2"), G("B1", "AND", 2, 3.1, 2, "x'z"), G("O2", "OR", 3, 3.4, 2, "x'z + xy'"), SC("Sc", 4, 2.2, 2)]),
      l: ["X>Nx", "Y>Ny", "Nx>A1:1", "Ny>A1:2", "Z>A1:3", "Nx>A2:1", "Y>A2:2", "Z>A2:3", "X>A3:1", "Ny>A3:2", "A1>O1:1", "A2>O1:2", "A3>O1:3", "Nx>B1:1", "Z>B1:2", "B1>O2:1", "A3>O2:2", "O1>Sc:1", "O2>Sc:2"] }),
    { scope: "Sc", labels: [["F2"], ["x'z + xy'"]], at: tt(3, inList([1, 3, 4, 5]), 0, "F2").concat(tt(3, inList([1, 3, 4, 5]), 1, "x'z + xy'")) })];
  X["ld-ch2-3"] = [ex(["f1 = Σ(1, 4, 7) = x'y'z + xy'z' + xyz", "f1 = Σ(1, 4, 7) = x'y'z + xy'z' + xyz"],
    [["كل minterm بوابة AND بثلاثة مداخل (المتغير أو متممه)، وOR تجمعها. الـ Scope يعرض المداخل وf1: تساوي 1 فقط في الصفوف 1 و4 و7.", "Each minterm is a three-input AND (the variable or its complement), and an OR gathers them. The Scope shows the inputs and f1: 1 only in rows 1, 4 and 7."]],
    D({ stop: 8, dt: 0.01, b: ins(["x", "y", "z"], 0.6, 1.1).concat([NOT("Nx", 1, 0.3, "x'"), NOT("Ny", 1, 1.3, "y'"), NOT("Nz", 1, 2.3, "z'"), G("M1", "AND", 2.1, 0.5, 3, "m1 = x'y'z"), G("M4", "AND", 2.1, 1.5, 3, "m4 = xy'z'"), G("M7", "AND", 2.1, 2.5, 3, "m7 = xyz"), G("O", "OR", 3.1, 1.5, 3, "f1"), ["Mx", "Mux", 3.1, 3.2, { n: 3 }], SC("Sc", 4, 2, 2)]),
      l: ["X>Nx", "Y>Ny", "Z>Nz", "Nx>M1:1", "Ny>M1:2", "Z>M1:3", "X>M4:1", "Ny>M4:2", "Nz>M4:3", "X>M7:1", "Y>M7:2", "Z>M7:3", "M1>O:1", "M4>O:2", "M7>O:3", "X>Mx:1", "Y>Mx:2", "Z>Mx:3", "Mx>Sc:1", "O>Sc:2"] }),
    { scope: "Sc", labels: [["x", "y", "z"], ["f1"]], at: tt(3, inList([1, 4, 7]), 1, "f1") })];
  X["ld-ch2-4"] = [ex(["XOR بثلاثة مداخل: F = x ⊕ y ⊕ z", "Three-input XOR: F = x ⊕ y ⊕ z"],
    [["Logical Operator من نوع XOR بثلاثة مداخل: الخرج 1 عندما يكون عدد الآحاد فرديًا، أي في الصفوف 1 و2 و4 و7 (دالة الفردية).", "A three-input Logical Operator set to XOR: the output is 1 when the number of ones is odd, in rows 1, 2, 4 and 7 (the odd function)."]],
    D({ stop: 8, dt: 0.01, b: ins(["x", "y", "z"], 0.5).concat([G("Xr", "XOR", 1.5, 1.5, 3, "x ⊕ y ⊕ z"), ["Mx", "Mux", 1.5, 3.1, { n: 3 }], SC("Sc", 2.6, 2, 2)]),
      l: ["X>Xr:1", "Y>Xr:2", "Z>Xr:3", "X>Mx:1", "Y>Mx:2", "Z>Mx:3", "Mx>Sc:1", "Xr>Sc:2"] }),
    { scope: "Sc", labels: [["x", "y", "z"], ["F"]], at: tt(3, inList([1, 2, 4, 7]), 1, "F") })];

  /* ======================= chapter 3: K-maps, NAND/NOR, XOR ======================= */
  X["ld-ch3-1"] = [ex(["F = Σ(2, 3, 4, 5) = x'y + xy'", "F = Σ(2, 3, 4, 5) = x'y + xy'"],
    [["من الخريطة مجموعتان: x'y (الخليتان 2 و3) وxy' (4 و5)، وz لا يظهر. الدائرة المبسطة بوابتا AND وOR، والـ Scope يؤكد أن F = 1 في الصفوف 2 و3 و4 و5 فقط.", "The map gives two groups: x'y (cells 2 and 3) and xy' (4 and 5), and z drops out. The simplified circuit is two ANDs and an OR, and the Scope confirms F = 1 in rows 2, 3, 4 and 5 only."]],
    D({ stop: 8, dt: 0.01, b: ins(["x", "y", "z"], 0.5).concat([NOT("Nx", 1, 0.2, "x'"), NOT("Ny", 1, 1.2, "y'"), G("A1", "AND", 2, 0.5, 2, "x'y"), G("A2", "AND", 2, 1.5, 2, "xy'"), G("O", "OR", 3, 1, 2, "F"), ["Mx", "Mux", 3, 2.6, { n: 3 }], SC("Sc", 4, 1.6, 2)]),
      l: ["X>Nx", "Y>Ny", "Nx>A1:1", "Y>A1:2", "X>A2:1", "Ny>A2:2", "A1>O:1", "A2>O:2", "X>Mx:1", "Y>Mx:2", "Z>Mx:3", "Mx>Sc:1", "O>Sc:2"] }),
    { scope: "Sc", labels: [["x", "y", "z"], ["F"]], at: tt(3, inList([2, 3, 4, 5]), 1, "F") })];
  X["ld-ch3-2"] = [ex(["F(A, B, C, D) = Σ(3, 7, 11, 13, 14, 15) = CD + ABD + ABC", "F(A, B, C, D) = Σ(3, 7, 11, 13, 14, 15) = CD + ABD + ABC"],
    [["أربع Pulse Generators بفترات 16 و8 و4 و2 ثانية تمر على الصفوف الستة عشر. الحدود الأولية الأساسية من الخريطة CD وABD وABC، كل واحد بوابة AND، وOR تجمعها.", "Four Pulse Generators with periods 16, 8, 4 and 2 s run through the sixteen rows. The essential prime implicants from the map are CD, ABD and ABC, each an AND gate, gathered by an OR."]],
    D({ stop: 16, dt: 0.01, b: ins(["A", "B", "C", "D"], 0.4).concat([G("T1", "AND", 1.6, 0.6, 2, "CD"), G("T2", "AND", 1.6, 1.7, 3, "ABD"), G("T3", "AND", 1.6, 2.8, 3, "ABC"), G("O", "OR", 2.7, 1.7, 3, "F"), SC("Sc", 3.7, 1.7)]),
      l: ["C>T1:1", "D>T1:2", "A>T2:1", "B>T2:2", "D>T2:3", "A>T3:1", "B>T3:2", "C>T3:3", "T1>O:1", "T2>O:2", "T3>O:3", "O>Sc"] }),
    { scope: "Sc", labels: [["F"]], at: tt(4, inList([3, 7, 11, 13, 14, 15]), 0, "F") })];
  X["ld-ch3-3"] = [ex(["Σ(0, 1, 2, 5, 8, 9, 10) بصيغة POS: F = (A' + B')(C' + D')(B' + D)", "Σ(0, 1, 2, 5, 8, 9, 10) in POS form: F = (A' + B')(C' + D')(B' + D)"],
    [["تجميع الأصفار في الخريطة يعطي F' = AB + CD + BD'، وبدي مورغان F = (A' + B')(C' + D')(B' + D): ثلاث بوابات OR وAND بثلاثة مداخل. والـ SOP المقابلة F = B'D' + B'C' + A'C'D تعطي الجدول نفسه.", "Grouping the zeros of the map gives F' = AB + CD + BD', and by De Morgan F = (A' + B')(C' + D')(B' + D): three OR gates and a three-input AND. The matching SOP F = B'D' + B'C' + A'C'D gives the same table."]],
    D({ stop: 16, dt: 0.01, b: ins(["A", "B", "C", "D"], 0.4).concat([NOT("Na", 1.1, 0.2, "A'"), NOT("Nb", 1.1, 1.1, "B'"), NOT("Nc", 1.1, 2, "C'"), NOT("Nd", 1.1, 2.9, "D'"), G("O1", "OR", 2.2, 0.6, 2, "A' + B'"), G("O2", "OR", 2.2, 1.7, 2, "C' + D'"), G("O3", "OR", 2.2, 2.8, 2, "B' + D"), G("Af", "AND", 3.2, 1.7, 3, "F"), SC("Sc", 4.2, 1.7)]),
      l: ["A>Na", "B>Nb", "C>Nc", "D>Nd", "Na>O1:1", "Nb>O1:2", "Nc>O2:1", "Nd>O2:2", "Nb>O3:1", "D>O3:2", "O1>Af:1", "O2>Af:2", "O3>Af:3", "Af>Sc"] }),
    { scope: "Sc", labels: [["F"]], at: tt(4, inList([0, 1, 2, 5, 8, 9, 10]), 0, "F") })];
  X["ld-ch3-4"] = [ex(["F = AB + CD ببوابات NAND فقط", "F = AB + CD with NAND gates only"],
    [["SOP من مستويين تتحول مباشرة إلى NAND-NAND: (AB)' و(CD)' ثم NAND لهما = AB + CD بدي مورغان. الـ Scope يعطي 1 في الصفوف 3 و7 و11 و12 و13 و14 و15.", "A two-level SOP turns straight into NAND-NAND: (AB)' and (CD)', then a NAND of the two = AB + CD by De Morgan. The Scope shows 1 in rows 3, 7, 11, 12, 13, 14 and 15."]],
    D({ stop: 16, dt: 0.01, b: ins(["A", "B", "C", "D"], 0.4).concat([G("N1", "NAND", 1.6, 0.9, 2, "(AB)'"), G("N2", "NAND", 1.6, 2.4, 2, "(CD)'"), G("N3", "NAND", 2.7, 1.65, 2, "F = AB + CD"), SC("Sc", 3.7, 1.65)]),
      l: ["A>N1:1", "B>N1:2", "C>N2:1", "D>N2:2", "N1>N3:1", "N2>N3:2", "N3>Sc"] }),
    { scope: "Sc", labels: [["F"]], at: tt(4, inList([3, 7, 11, 12, 13, 14, 15]), 0, "F") })];
  X["ld-ch3-5"] = [ex(["مولّد التماثل الزوجي لرسالة 3 بت ومدققه", "Even parity generator for a 3-bit message, and its checker"],
    [["المولد P = x ⊕ y ⊕ z يجعل عدد الآحاد في الرسالة الأربعية زوجيًا. المدقق C = x ⊕ y ⊕ z ⊕ P يبقى 0 في كل الصفوف ما دام لا يوجد خطأ.", "The generator P = x ⊕ y ⊕ z makes the number of ones in the four-bit message even. The checker C = x ⊕ y ⊕ z ⊕ P stays 0 in every row as long as there is no error."]],
    D({ stop: 8, dt: 0.01, b: ins(["x", "y", "z"], 0.5).concat([G("P", "XOR", 1.5, 0.8, 3, "P (generator)"), G("C", "XOR", 2.7, 1.6, 4, "C (checker)"), SC("Sc", 3.8, 1.2, 2)]),
      l: ["X>P:1", "Y>P:2", "Z>P:3", "X>C:1", "Y>C:2", "Z>C:3", "P>C:4", "P>Sc:1", "C>Sc:2"] }),
    { scope: "Sc", labels: [["P"], ["C"]], at: tt(3, inList([1, 2, 4, 7]), 0, "P").concat([0.5, 3.5, 6.5, 7.5].map(function (t) { return ["C (" + bits(Math.floor(t), 3) + ")", t, 0, "Sc", 1]; })) })];

  /* ======================= chapter 4: combinational circuits ======================= */
  X["ld-ch4-1"] = [ex(["تحليل الدائرة: F2 = AB + AC + BC، F1 = F2'T1 + ABC", "Analysing the circuit: F2 = AB + AC + BC, F1 = F2'T1 + ABC"],
    [["T1 = A + B + C وT2 = ABC وT3 = F2'T1 وF1 = T3 + T2. بالمحاكاة نقرأ الجدول: F1 = 1 في الصفوف 1 و2 و4 و7 (مجموع بت) وF2 = 1 في 3 و5 و6 و7 (حمل) ⇐ الدائرة جامع كامل.", "T1 = A + B + C, T2 = ABC, T3 = F2'T1 and F1 = T3 + T2. The simulation gives the table: F1 = 1 in rows 1, 2, 4 and 7 (a sum bit) and F2 = 1 in 3, 5, 6 and 7 (a carry) ⇒ the circuit is a full adder."]],
    D({ stop: 8, dt: 0.01, b: ins(["A", "B", "C"], 0.6, 1.2).concat([G("G1", "AND", 1.2, 0.2, 2, "AB"), G("G2", "AND", 1.2, 1, 2, "AC"), G("G3", "AND", 1.2, 1.8, 2, "BC"), G("F2", "OR", 2.2, 1, 3, "F2"), G("T1", "OR", 1.2, 2.7, 3, "T1"), G("T2", "AND", 1.2, 3.6, 3, "T2"), NOT("Nf", 3.1, 1, "F2'"), G("T3", "AND", 3.1, 2.2, 2, "T3"), G("F1", "OR", 4.1, 2.8, 2, "F1"), SC("Sc", 5.1, 1.8, 2)]),
      l: ["A>G1:1", "B>G1:2", "A>G2:1", "C>G2:2", "B>G3:1", "C>G3:2", "G1>F2:1", "G2>F2:2", "G3>F2:3", "A>T1:1", "B>T1:2", "C>T1:3", "A>T2:1", "B>T2:2", "C>T2:3", "F2>Nf", "Nf>T3:1", "T1>T3:2", "T3>F1:1", "T2>F1:2", "F1>Sc:1", "F2>Sc:2"] }),
    { scope: "Sc", labels: [["F1"], ["F2"]], at: tt(3, inList([1, 2, 4, 7]), 0, "F1").concat(tt(3, inList([3, 5, 6, 7]), 1, "F2")) })];
  X["ld-ch4-2"] = [ex(["الجامع الكامل: S = z ⊕ (x ⊕ y)، C = (x ⊕ y)z + xy", "The full adder: S = z ⊕ (x ⊕ y), C = (x ⊕ y)z + xy"],
    [["نصفا جامع وبوابة OR: الأول x ⊕ y وxy، والثاني يجمع z فيعطي S والحد (x ⊕ y)z. الـ Scope يعطي S = 1 في 1 و2 و4 و7، وC = 1 في 3 و5 و6 و7.", "Two half adders and an OR gate: the first gives x ⊕ y and xy, the second adds z to give S and the term (x ⊕ y)z. The Scope gives S = 1 in 1, 2, 4 and 7, and C = 1 in 3, 5, 6 and 7."]],
    D({ stop: 8, dt: 0.01, b: ins(["x", "y", "z"], 0.5).concat([G("X1", "XOR", 1.3, 0.5, 2, "x ⊕ y"), G("A1", "AND", 1.3, 1.5, 2, "xy"), G("S", "XOR", 2.4, 0.9, 2, "S"), G("A2", "AND", 2.4, 2, 2, "(x ⊕ y)z"), G("C", "OR", 3.4, 1.8, 2, "C"), SC("Sc", 4.4, 1.3, 2)]),
      l: ["X>X1:1", "Y>X1:2", "X>A1:1", "Y>A1:2", "X1>S:1", "Z>S:2", "X1>A2:1", "Z>A2:2", "A2>C:1", "A1>C:2", "S>Sc:1", "C>Sc:2"] }),
    { scope: "Sc", labels: [["S"], ["C"]], at: tt(3, inList([1, 2, 4, 7]), 0, "S").concat(tt(3, inList([3, 5, 6, 7]), 1, "C")) })];
  (function () {
    var A = [1, 1, 0, 1], Bv = [1, 1, 0, 0], b = [], l = [];   // bit 0 first: A = 1011, B = 0011
    for (var k = 0; k < 4; k++) {
      var r = k * 1.3;
      b.push(["A" + k, "Constant", 0.2, r + 0.1, { V: A[k] }, "A" + k], ["B" + k, "Constant", 0.2, r + 0.65, { V: Bv[k] }, "B" + k], ["F" + k, "Sum", 1.3, r + 0.5, { s: "|+++" }, "FA" + k], ["S" + k, "Fcn", 2.3, r + 0.2, { e: "mod(u,2)" }, "S" + k], ["C" + (k + 1), "Fcn", 2.3, r + 0.85, { e: "u>=2" }, "C" + (k + 1)]);
      l.push("A" + k + ">F" + k + ":1", "B" + k + ">F" + k + ":2", "F" + k + ">S" + k, "F" + k + ">C" + (k + 1));
      if (k) l.push("C" + k + ">F" + k + ":3");
    }
    b.push(["C0", "Constant", 0.9, -0.3, { V: 0 }, "C0 = 0"], ["Mx", "Mux", 3.4, 2.4, { n: 4 }], ["Ds", "Display", 4.3, 2.4, {}, "S3 S2 S1 S0"], ["Dc", "Display", 3.4, 4.7, {}, "C4"]);
    l.push("C0>F0:3", "S3>Mx:1", "S2>Mx:2", "S1>Mx:3", "S0>Mx:4", "Mx>Ds", "C4>Dc");
    X["ld-ch4-3"] = [ex(["جامع متموج 4 بت: 1011 + 0011", "A 4-bit ripple-carry adder: 1011 + 0011"],
      [["كل جامع كامل هنا Sum للبتات الثلاثة ثم Fcn للمجموع mod(u, 2) وFcn للحمل u ≥ 2، والحمل يتموج من خانة لخانة. 1011 + 0011 = 1110 (11 + 3 = 14) وC4 = 0.", "Each full adder here is a Sum of the three bits, then a Fcn for the sum bit mod(u, 2) and a Fcn for the carry u ≥ 2; the carry ripples from stage to stage. 1011 + 0011 = 1110 (11 + 3 = 14) and C4 = 0."]],
      D({ stop: 1, dt: 0.01, b: b, l: l }),
      { disp: { "S3": ["Ds", 1, 0], "S2": ["Ds", 1, 1], "S1": ["Ds", 1, 2], "S0": ["Ds", 0, 3], "C4": ["Dc", 0] } })];
  })();
  X["ld-ch4-4"] = [ex(["المقارن: A = 1011 وB = 1001", "The magnitude comparator: A = 1011 and B = 1001"],
    [["Relational Operator يقارن العددين: A > B يعطي 1، وA = B وA < B يعطيان 0. بمعادلات المقارن: x3 = x2 = 1 ثم A1B1' = 1 ⇐ (A > B) = 1.", "Relational Operators compare the two numbers: A > B gives 1, A = B and A < B give 0. By the comparator equations: x3 = x2 = 1, then A1B1' = 1 ⇒ (A > B) = 1."]],
    D({ stop: 1, dt: 0.01, b: [["Ca", "Constant", 0.2, 0.6, { V: 11 }, "A = 1011"], ["Cb", "Constant", 0.2, 1.8, { V: 9 }, "B = 1001"], ["Gt", "Relational", 1.5, 0.3, { op: ">" }, "A > B"], ["Eq", "Relational", 1.5, 1.2, { op: "==" }, "A = B"], ["Lt", "Relational", 1.5, 2.1, { op: "<" }, "A < B"], ["Dg", "Display", 2.7, 0.3], ["De", "Display", 2.7, 1.2], ["Dl", "Display", 2.7, 2.1]],
      l: ["Ca>Gt:1", "Cb>Gt:2", "Ca>Eq:1", "Cb>Eq:2", "Ca>Lt:1", "Cb>Lt:2", "Gt>Dg", "Eq>De", "Lt>Dl"] }),
    { disp: { "(A > B)": ["Dg", 1], "(A = B)": ["De", 0], "(A < B)": ["Dl", 0] } }),
  ex(["جامع BCD: 8 + 9 مع حمل داخل 0", "BCD adder: 8 + 9 with a carry-in of 0"],
    [["الجامع الثنائي يعطي K Z8 Z4 Z2 Z1 = 1 0001 = 17. شرط التصحيح C = K + Z8Z4 + Z8Z2 = 1 ⇒ نضيف 0110: الناتج 1 0111، أي حمل خارج 1 ورقم 7.", "The binary adder gives K Z8 Z4 Z2 Z1 = 1 0001 = 17. The correction condition C = K + Z8Z4 + Z8Z2 = 1 ⇒ we add 0110: the result is 1 0111, an output carry of 1 and the digit 7."]],
    D({ stop: 1, dt: 0.01, b: [["Ca", "Constant", 0.2, 0.5, { V: 8 }, "8"], ["Cb", "Constant", 0.2, 1.5, { V: 9 }, "9"], ["Ad", "Sum", 1.2, 1, { s: "|++" }, "binary adder"], ["Rc", "Fcn", 2.3, 1.9, { e: "u>9" }, "correction C"], ["Fk", "Fcn", 2.3, 1, { e: "u+6*(u>9)" }, "add 0110 if C"], ["Fd", "Fcn", 3.5, 0.5, { e: "mod(u,16)" }, "BCD digit"], ["Dd", "Display", 4.7, 0.5], ["Dc", "Display", 3.5, 1.9, {}, "output carry"], ["Dk", "Display", 2.3, 0.1, {}, "K Z (binary)"]],
      l: ["Ca>Ad:1", "Cb>Ad:2", "Ad>Fk", "Ad>Rc", "Ad>Dk", "Fk>Fd", "Fd>Dd", "Rc>Dc"] }),
    { disp: { "binary sum": ["Dk", 17], "output carry": ["Dc", 1], "BCD digit": ["Dd", 7] } })];
  (function () {
    var b = ins(["x", "y", "z"], 1.5).concat([["Gx", "Gain", 1, 1.5, { K: 4 }], ["Gy", "Gain", 1, 2.5, { K: 2 }], ["Ad", "Sum", 1.8, 2.5, { s: "|+++" }, "code = 4x + 2y + z"]]), l = ["X>Gx", "Y>Gy", "Gx>Ad:1", "Gy>Ad:2", "Z>Ad:3"];
    for (var k = 0; k < 8; k++) { b.push(["D" + k, "Fcn", 2.9, 0.2 + k * 0.62, { e: "u==" + k }, "D" + k]); l.push("Ad>D" + k); }
    b.push(G("S", "OR", 4.1, 1.6, 4, "S = Σ(1, 2, 4, 7)"), G("C", "OR", 4.1, 3.4, 4, "C = Σ(3, 5, 6, 7)"), SC("Sc", 5.2, 2.5, 2));
    l.push("D1>S:1", "D2>S:2", "D4>S:3", "D7>S:4", "D3>C:1", "D5>C:2", "D6>C:3", "D7>C:4", "S>Sc:1", "C>Sc:2");
    X["ld-ch4-5"] = [ex(["الجامع الكامل بمفكّك 3 إلى 8 وبوابتي OR", "A full adder from a 3-to-8 decoder and two OR gates"],
      [["المفكّك يطلع 1 على خرج واحد Dk هو رقم الصف k = 4x + 2y + z (هنا Fcn للمقارنة u == k لكل خرج). S = Σ(1, 2, 4, 7) بوابة OR من D1 وD2 وD4 وD7، وC = Σ(3, 5, 6, 7) من D3 وD5 وD6 وD7.", "The decoder raises one output Dk, k being the row number 4x + 2y + z (here a Fcn testing u == k for each output). S = Σ(1, 2, 4, 7) is an OR of D1, D2, D4 and D7, and C = Σ(3, 5, 6, 7) of D3, D5, D6 and D7."]],
      D({ stop: 8, dt: 0.01, b: b, l: l }),
      { scope: "Sc", labels: [["S"], ["C"]], at: tt(3, inList([1, 2, 4, 7]), 0, "S").concat(tt(3, inList([3, 5, 6, 7]), 1, "C")) })];
  })();
  X["ld-ch4-6"] = [ex(["F(A, B, C) = Σ(1, 3, 5, 6) بـ MUX 8:1", "F(A, B, C) = Σ(1, 3, 5, 6) with an 8:1 MUX"],
    [["Multiport Switch يعمل مُختارًا: مدخل البيانات Constant يحمل عمود F في جدول الحقيقة [0 1 0 1 0 1 1 0]، ومدخل التحكم هو رقم الصف 4A + 2B + C (+1 لأن الترقيم يبدأ من 1). الخرج يتبع الجدول: 1 في الصفوف 1 و3 و5 و6.", "A Multiport Switch acts as the multiplexer: its data input, a Constant, holds the F column of the truth table [0 1 0 1 0 1 1 0], and its control input is the row number 4A + 2B + C (+1 since the indexing starts at 1). The output follows the table: 1 in rows 1, 3, 5 and 6."]],
    D({ stop: 8, dt: 0.01, b: ins(["A", "B", "C"], 0.5).concat([["Ga", "Gain", 1, 0.5, { K: 4 }], ["Gb", "Gain", 1, 1.5, { K: 2 }], ["One", "Constant", 1, 3.3, { V: 1 }, "1"], ["Ad", "Sum", 2, 1.6, { s: "|++++" }, "select = 4A + 2B + C + 1"], ["Dv", "Constant", 2, 3, { V: "[0 1 0 1 0 1 1 0]" }, "I0 … I7"], ["Mp", "MPSwitch", 3.2, 2.1, { n: 1 }, "MUX 8:1"], SC("Sc", 4.2, 2.1)]),
      l: ["A>Ga", "B>Gb", "Ga>Ad:1", "Gb>Ad:2", "C>Ad:3", "One>Ad:4", "Ad>Mp:1", "Dv>Mp:2", "Mp>Sc"] }),
    { scope: "Sc", labels: [["F"]], at: tt(3, inList([1, 3, 5, 6]), 0, "F") })];

  /* ======================= chapter 5: sequential circuits ======================= */
  function clk(col, row) { return ["Ck", "Pulse", col, row, { A: 1, per: 1, W: 50, D: 0.5 }, "Clock (edges at 0.5, 1.5, …)"]; }
  X["ld-ch5-1"] = [ex(["ماسك SR: ضبط ثم حفظ ثم مسح ثم حفظ", "The SR latch: set, hold, reset, hold"],
    [["S = 1 بين 1 و2 ثانية، وR = 1 بين 3 و4. البلوك S-R Flip-Flop: قبل S الحالة Q = 0، بعد S = 1 تصير 1 وتبقى 1 لما S = R = 0 (حفظ)، ثم R = 1 يمسحها إلى 0 وتبقى 0.", "S = 1 between 1 and 2 s, and R = 1 between 3 and 4. The S-R Flip-Flop block: before S, Q = 0; with S = 1 it becomes 1 and stays 1 while S = R = 0 (hold), then R = 1 clears it to 0 and it stays 0."]],
    D({ stop: 5, dt: 0.01, b: [["S", "Pulse", 0, 0.6, { A: 1, per: 10, W: 10, D: 1 }, "S"], ["R", "Pulse", 0, 1.6, { A: 1, per: 10, W: 10, D: 3 }, "R"], ["L", "SRFF", 1.4, 1.1, { q0: 0 }, "SR latch"], ["Mx", "Mux", 1.4, 2.4], SC("Sc", 2.6, 1.6, 2)],
      l: ["S>L:1", "R>L:2", "S>Mx:1", "R>Mx:2", "Mx>Sc:1", "L:1>Sc:2"] }),
    { scope: "Sc", labels: [["S", "R"], ["Q"]], at: [["Q (start)", 0.5, 0, "Sc", 1], ["Q (S = 1)", 1.5, 1, "Sc", 1], ["Q (hold)", 2.5, 1, "Sc", 1], ["Q (R = 1)", 3.5, 0, "Sc", 1], ["Q (hold)", 4.5, 0, "Sc", 1]] })];
  X["ld-ch5-2"] = [ex(["قلّاب D بحافة موجبة: D = 0، 1، 1، 0، 1", "A positive-edge D flip-flop: D = 0, 1, 1, 0, 1"],
    [["Repeating Sequence Stair يعطي D = 0، 1، 1، 0، 1 (قيمة كل ثانية)، والساعة ترتفع عند 0.5 و1.5 و… . عند كل حافة صاعدة يأخذ Q قيمة D ويثبت حتى الحافة التالية: Q = 0، 1، 1، 0، 1.", "A Repeating Sequence Stair gives D = 0, 1, 1, 0, 1 (one value per second), and the clock rises at 0.5, 1.5, … . At each rising edge Q takes the value of D and holds it until the next edge: Q = 0, 1, 1, 0, 1."]],
    D({ stop: 5.4, dt: 0.01, b: [["Dq", "RSS", 0, 0.6, { v: "[0 1 1 0 1]", Ts: 1 }, "D"], clk(0, 1.7), ["F", "DFF", 1.4, 1.1, { q0: 0 }, "D flip-flop"], ["Mx", "Mux", 1.4, 2.5], SC("Sc", 2.6, 1.6, 2)],
      l: ["Dq>F:1", "Ck>F:2", "Dq>Mx:1", "Ck>Mx:2", "Mx>Sc:1", "F:1>Sc:2"] }),
    { scope: "Sc", labels: [["D", "CLK"], ["Q"]], at: [1, 2, 3, 4, 5].map(function (t, k) { return ["Q after edge " + (k + 1), t, [0, 1, 1, 0, 1][k], "Sc", 1]; }) }),
  ex(["قلّاب JK مع J = K = 1: يقلب عند كل حافة", "A JK flip-flop with J = K = 1: it toggles at every edge"],
    [["Q(t+1) = JQ' + K'Q، ومع J = K = 1 تصير Q(t+1) = Q' ⇐ القلّاب يقلب حالته عند كل حافة صاعدة: 1، 0، 1، 0 (هذا قلّاب T).", "Q(t+1) = JQ' + K'Q, and with J = K = 1 it becomes Q(t+1) = Q' ⇒ the flip-flop toggles at every rising edge: 1, 0, 1, 0 (a T flip-flop)."]],
    D({ stop: 4.4, dt: 0.01, b: [["J", "Constant", 0, 0.6, { V: 1 }, "J = 1"], clk(0, 1.3), ["K", "Constant", 0, 2, { V: 1 }, "K = 1"], ["F", "JKFF", 1.4, 1.3, { q0: 0 }, "JK flip-flop"], SC("Sc", 2.6, 1.3)],
      l: ["J>F:1", "Ck>F:2", "K>F:3", "F:1>Sc"] }),
    { scope: "Sc", labels: [["Q"]], at: [1, 2, 3, 4].map(function (t, k) { return ["Q after edge " + (k + 1), t, (k + 1) % 2, "Sc", 0]; }) })];
  X["ld-ch5-3"] = [ex(["تحليل: DA = Ax + Bx، DB = A'x، y = (A + B)x'", "Analysis: DA = Ax + Bx, DB = A'x, y = (A + B)x'"],
    [["قلّابا D يبدآن من AB = 00، والمدخل x = 1، 1، 1، 0. من جدول الحالة: 00 ⇐ 01 ⇐ 11 ⇐ 10، ثم مع x = 0 تعود 00. الخرج y = 1 في الحالة 10 مع x = 0 (بين 3 و3.5 ثانية).", "Two D flip-flops start at AB = 00, with the input x = 1, 1, 1, 0. From the state table: 00 ⇒ 01 ⇒ 11 ⇒ 10, then with x = 0 back to 00. The output y = 1 in state 10 with x = 0 (between 3 and 3.5 s)."]],
    D({ stop: 4.4, dt: 0.01, b: [["Xi", "RSS", 0, 0.6, { v: "[1 1 1 0 0]", Ts: 1 }, "x"], clk(0, 3.4), G("G1", "AND", 1.2, 0.3, 2, "Ax"), G("G2", "AND", 1.2, 1.1, 2, "Bx"), G("Oa", "OR", 2.1, 0.7, 2, "DA"), G("G3", "AND", 1.2, 2, 2, "A'x"), ["FA", "DFF", 3.1, 0.9, { q0: 0 }, "A"], ["FB", "DFF", 3.1, 2.2, { q0: 0 }, "B"], G("Ob", "OR", 4.2, 3, 2, "A + B"), NOT("Nx", 4.2, 3.9, "x'"), G("Y", "AND", 5.1, 3.4, 2, "y"), SC("Sc", 5.3, 1.4, 3)],
      l: ["FA:1>G1:1", "Xi>G1:2", "FB:1>G2:1", "Xi>G2:2", "G1>Oa:1", "G2>Oa:2", "FA:2>G3:1", "Xi>G3:2", "Oa>FA:1", "Ck>FA:2", "G3>FB:1", "Ck>FB:2", "FA:1>Ob:1", "FB:1>Ob:2", "Xi>Nx", "Ob>Y:1", "Nx>Y:2", "FA:1>Sc:1", "FB:1>Sc:2", "Y>Sc:3"] }),
    { scope: "Sc", labels: [["A"], ["B"], ["y"]], at: [["A after edge 1", 1, 0, "Sc", 0], ["B after edge 1", 1, 1, "Sc", 1], ["A after edge 2", 2, 1, "Sc", 0], ["B after edge 2", 2, 1, "Sc", 1], ["A after edge 3", 3, 1, "Sc", 0], ["B after edge 3", 3, 0, "Sc", 1], ["y (AB = 10, x = 0)", 3.2, 1, "Sc", 2], ["A after edge 4", 4, 0, "Sc", 0], ["B after edge 4", 4, 0, "Sc", 1]] })];
  X["ld-ch5-4"] = [ex(["تحليل دائرة T: TA = Bx، TB = x، y = AB", "Analysing a T circuit: TA = Bx, TB = x, y = AB"],
    [["قلّاب T هو JK مع J = K = T. مع x = 1 دائمًا: TB = 1 فـ B يقلب كل حافة، وTA = B فـ A يقلب لما B = 1 ⇐ عداد ثنائي 00 ⇐ 01 ⇐ 10 ⇐ 11 ⇐ 00، والخرج y = AB = 1 في الحالة 11.", "A T flip-flop is a JK with J = K = T. With x = 1 throughout: TB = 1 so B toggles at every edge, and TA = B so A toggles when B = 1 ⇒ a binary counter 00 ⇒ 01 ⇒ 10 ⇒ 11 ⇒ 00, and the output y = AB = 1 in state 11."]],
    D({ stop: 5.4, dt: 0.01, b: [["Xi", "Constant", 0, 0.5, { V: 1 }, "x = 1"], clk(0, 1.6), G("Ta", "AND", 1.2, 0.7, 2, "TA = Bx"), ["FA", "JKFF", 2.4, 0.9, { q0: 0 }, "A"], ["FB", "JKFF", 2.4, 2.4, { q0: 0 }, "B"], G("Y", "AND", 3.6, 3.2, 2, "y = AB"), SC("Sc", 4.6, 1.6, 3)],
      l: ["FB:1>Ta:1", "Xi>Ta:2", "Ta>FA:1", "Ck>FA:2", "Ta>FA:3", "Xi>FB:1", "Ck>FB:2", "Xi>FB:3", "FA:1>Y:1", "FB:1>Y:2", "FA:1>Sc:1", "FB:1>Sc:2", "Y>Sc:3"] }),
    { scope: "Sc", labels: [["A"], ["B"], ["y"]], at: [1, 2, 3, 4].map(function (t, k) { var s = (k + 1) % 4; return ["AB after edge " + (k + 1) + " (A)", t, s >> 1, "Sc", 0]; }).concat([1, 2, 3, 4].map(function (t, k) { var s = (k + 1) % 4; return ["AB after edge " + (k + 1) + " (B)", t, s & 1, "Sc", 1]; })).concat([["y in state 11", 3.2, 1, "Sc", 2]]) })];
  X["ld-ch5-6"] = [ex(["كاشف ثلاثة آحاد متتالية بقلّابات D", "A detector of three consecutive ones with D flip-flops"],
    [["من التصميم: DA = Ax + Bx وDB = Ax + B'x وy = AB. المدخل x = 1 1 1 1 0 1 1 1 0: الحالة تتقدم 00 ⇐ 01 ⇐ 10 ⇐ 11 مع كل 1 وتعود 00 مع الصفر، فيصير y = 1 بعد ثالث 1 متتالٍ ويبقى ما دام x = 1.", "From the design: DA = Ax + Bx, DB = Ax + B'x and y = AB. With the input x = 1 1 1 1 0 1 1 1 0 the state advances 00 ⇒ 01 ⇒ 10 ⇒ 11 with each 1 and returns to 00 on a zero, so y = 1 after the third consecutive 1 and stays while x = 1."]],
    D({ stop: 9.4, dt: 0.01, b: [["Xi", "RSS", 0, 0.6, { v: "[1 1 1 1 0 1 1 1 0]", Ts: 1 }, "x"], clk(0, 3.4), G("G1", "AND", 1.2, 0.3, 2, "Ax"), G("G2", "AND", 1.2, 1.1, 2, "Bx"), G("Oa", "OR", 2.1, 0.7, 2, "DA"), G("G3", "AND", 1.2, 2.1, 2, "B'x"), G("Ob", "OR", 2.1, 2.1, 2, "DB"), ["FA", "DFF", 3.1, 0.9, { q0: 0 }, "A"], ["FB", "DFF", 3.1, 2.3, { q0: 0 }, "B"], G("Y", "AND", 4.2, 3.2, 2, "y = AB"), SC("Sc", 5.2, 1.6, 2)],
      l: ["FA:1>G1:1", "Xi>G1:2", "FB:1>G2:1", "Xi>G2:2", "G1>Oa:1", "G2>Oa:2", "FB:2>G3:1", "Xi>G3:2", "G1>Ob:1", "G3>Ob:2", "Oa>FA:1", "Ck>FA:2", "Ob>FB:1", "Ck>FB:2", "FA:1>Y:1", "FB:1>Y:2", "Xi>Sc:1", "Y>Sc:2"] }),
    { scope: "Sc", labels: [["x"], ["y"]], at: [["y after one 1", 1.2, 0, "Sc", 1], ["y after two 1s", 2.2, 0, "Sc", 1], ["y after three 1s", 3.2, 1, "Sc", 1], ["y after four 1s", 4.2, 1, "Sc", 1], ["y after the 0", 5.2, 0, "Sc", 1], ["y after 1 1 1 again", 8.2, 1, "Sc", 1]] }),
  ex(["عداد ثنائي 3 بت بقلّابات T", "A 3-bit binary counter with T flip-flops"],
    [["T0 = 1 وT1 = Q0 وT2 = Q1Q0 (كل بت يقلب لما تكون البتات الأدنى كلها 1). Gain وSum يحسبان قيمة العداد 4Q2 + 2Q1 + Q0: 1، 2، … ، 7 ثم 0.", "T0 = 1, T1 = Q0 and T2 = Q1Q0 (each bit toggles when all the lower bits are 1). Gains and a Sum compute the count 4Q2 + 2Q1 + Q0: 1, 2, … , 7 and then 0."]],
    D({ stop: 8.4, dt: 0.01, b: [["One", "Constant", 0, 0.5, { V: 1 }, "1"], clk(0, 1.6), ["F0", "JKFF", 1.4, 0.6, { q0: 0 }, "Q0"], ["F1", "JKFF", 1.4, 1.9, { q0: 0 }, "Q1"], G("T2", "AND", 1.4, 3.1, 2, "Q1Q0"), ["F2", "JKFF", 2.5, 3.1, { q0: 0 }, "Q2"], ["G2", "Gain", 3.5, 3.1, { K: 4 }], ["G1", "Gain", 3.5, 1.9, { K: 2 }], ["Ad", "Sum", 4.4, 1.9, { s: "|+++" }, "count"], SC("Sc", 5.3, 1.9)],
      l: ["One>F0:1", "Ck>F0:2", "One>F0:3", "F0:1>F1:1", "Ck>F1:2", "F0:1>F1:3", "F1:1>T2:1", "F0:1>T2:2", "T2>F2:1", "Ck>F2:2", "T2>F2:3", "F2:1>G2", "F1:1>G1", "F0:1>Ad:1", "G1>Ad:2", "G2>Ad:3", "Ad>Sc"] }),
    { scope: "Sc", labels: [["4Q2 + 2Q1 + Q0"]], at: [1, 2, 3, 4, 5, 6, 7, 8].map(function (t) { return ["count after edge " + t, t, t % 8, "Sc", 0]; }) })];
})();
