/* CircuitVision — the examples of every Circuits 1 and Circuits 2 lesson, built in Simulink (Specialized Power Systems).
   Each lesson gets its worked examples as Simulink models: the circuit is written on a grid (sl-grid.js turns it into the blocks and lines),
   the values are the lesson's own, and `exp` holds the lesson's answers, which the simulation must reproduce (tests/simulink.test.js).
   DC circuits run in Discrete mode, AC phasor examples in Phasor mode (complex Displays, as SPS shows phasors), power examples in
   Discrete mode with the Power block, and transients with Breakers and Scopes.
   CV.sl.examples[lessonId] = [{ t: [ar, en], txt: [[ar, en]…], ex: grid circuit, exp: { measurement: value | [re, im] | [P, Q] } }] */
(function () {
  "use strict";
  var root = typeof window !== "undefined" ? window : global;
  var CV = root.CV = root.CV || {}, SL = CV.sl = CV.sl || {};
  var X = SL.examples = SL.examples || {};
  var S2 = Math.sqrt(2), D = Math.PI / 180;
  function pol(m, a) { return [m * Math.cos(a * D), m * Math.sin(a * D)]; }
  var W1K = 1000 / (2 * Math.PI);   // f for ω = 1000 rad/s

  /* ======================= Circuits 1 · circuit variables ======================= */
  X["c1-variables-1"] = [{ t: ["مصدر 12 V وحمل 6 Ω: المتغيرات الأربعة", "A 12 V source and a 6 Ω load: the four variables"],
    txt: [["المصدر يعطي الطاقة والمقاومة تمثل الحمل. الأميتر يقيس التيار، والفولتميتر الجهد، وبلوك Product يضرب v × i فيعطي القدرة.", "The source supplies the energy and the resistor is the load. The ammeter reads the current, the voltmeter the voltage, and a Product block multiplies v × i to give the power."]],
    ex: { mode: "dc", gnd: [1, 0], el: [["V", [0, 0], [1, 0], 12, "Vs", { name: "12 V" }], ["A", [0, 0], [0, 1], "I"], ["R", [0, 1], [1, 1], 6, "R", { name: "R = 6 Ω" }], ["W", [1, 0], [1, 1]], ["VM", [0, 1], "g", "V", { at: [0.1, 1.65] }], ["PW", "V", "I", "P", { at: [-1.05, 1.55] }]] },
    exp: { I: 2, V: 12, P: 24 } }];
  X["c1-variables-2"] = [{ t: ["تيار ثابت 2 A في 6 Ω", "A steady 2 A through 6 Ω"],
    txt: [["120 C تمر خلال 60 s تعني تيارًا ثابتًا I = q/t = 2 A. نمثله بمصدر تيار 2 A (AC Current Source بتردد 0 وطور 90°)، فالجهد على 6 Ω هو 12 V = w/q.", "120 C passing in 60 s is a steady current I = q/t = 2 A. We model it with a 2 A current source (AC Current Source with frequency 0 and phase 90°), so the voltage across 6 Ω is 12 V = w/q."]],
    ex: { mode: "dc", gnd: [1, 0], el: [["I", [1, 0], [0, 0], 2, "Is", { name: "2 A" }], ["A", [0, 0], [0, 1], "I"], ["R", [0, 1], [1, 1], 6, "R", { name: "R = 6 Ω" }], ["W", [1, 0], [1, 1]], ["VM", [0, 1], "g", "V", { at: [0.1, 1.65] }]] },
    exp: { I: 2, V: 12 } }];
  X["c1-variables-3"] = [{ t: ["اصطلاح الإشارة السالبة: نفس التيار بمرجعين", "The passive sign convention: one current, two references"],
    txt: [["عنصر عليه 4 V ويمر فيه 3 A. الأميتر الأول يدخل التيار من طرفه + فيقرأ +3 A، والثاني موصول بالعكس فيقرأ −3 A: نفس التيار، والإشارة تعتمد على اتجاه المرجع.", "An element with 4 V across it and 3 A through it. The first ammeter takes the current in at its + terminal and reads +3 A; the second is connected the other way and reads −3 A: the same current, its sign set by the reference direction."]],
    ex: { mode: "dc", gnd: [1, 0], el: [["V", [0, 0], [1, 0], 4, "Vs", { name: "4 V" }], ["A", [0, 0], [0, 1], "ia", { name: "i (+ in)" }], ["A", [0, 2], [0, 1], "ib", { name: "i (reversed)" }], ["R", [0, 2], [1, 2], "4/3", "R", { name: "R = 4/3 Ω" }], ["W", [1, 0], [1, 2]]] },
    exp: { ia: 3, ib: -3 } }];
  X["c1-variables-4"] = [{ t: ["القدرة p = v·i موجبة: العنصر يمتص", "Power p = v·i is positive: the element absorbs"],
    txt: [["التيار 3 A يدخل من الطرف الموجب للعنصر وجهده 4 V، فـ p = vi = 12 W (يمتص). في دقيقتين الطاقة w = p·t = 1440 J.", "3 A enters the element's + terminal and its voltage is 4 V, so p = vi = 12 W (absorbed). In two minutes the energy is w = p·t = 1440 J."]],
    ex: { mode: "dc", gnd: [1, 0], el: [["V", [0, 0], [1, 0], 4, "Vs", { name: "4 V" }], ["A", [0, 0], [0, 1], "i"], ["R", [0, 1], [1, 1], "4/3", "R", { name: "element (4/3 Ω)" }], ["W", [1, 0], [1, 1]], ["VM", [0, 1], "g", "v", { at: [0.1, 1.65] }], ["PW", "v", "i", "p", { at: [-1.05, 1.55] }]] },
    exp: { i: 3, v: 4, p: 12 } }];

  /* ======================= circuit elements ======================= */
  X["c1-elements-1"] = [{ t: ["مثال 3: مصدر جهد تابع على التوازي مع مصدر تيار", "Example 3: a dependent voltage source in parallel with a current source"],
    txt: [["مصدر 8 A يمر تياره في المصدر التابع، والمرجع ib عكس اتجاهه فـ ib = −8 A. المصدر التابع قيمته ib/4، فبلوك Gain = 1/4 بين الأميتر وControlled Voltage Source، والنتيجة vg = −2 V.", "An 8 A source drives its current through the dependent source; the reference ib points the other way, so ib = −8 A. The dependent source is ib/4, so a Gain of 1/4 sits between the ammeter and the Controlled Voltage Source, and vg = −2 V."],
      ["مصدرا جهد مثاليان مختلفان على التوازي، أو مصدرا تيار مختلفان على التوالي، تتوقف عندهما المحاكاة لأن الدائرة مستحيلة.", "Two different ideal voltage sources in parallel, or two different current sources in series, stop the simulation: the circuit is impossible."]],
    ex: { mode: "dc", gnd: [1, 0], el: [["I", [1, 0], [0, 0], 8, "Is", { name: "8 A" }], ["A", [0, 1], [0, 0], "ib"], ["CCVS", [0, 1], [1, 1], 0.25, "Vg", { c: "ib", name: "ib/4" }], ["W", [1, 0], [1, 1]], ["VM", [0, 1], "g", "vg", { at: [0.15, 1.75] }]] },
    exp: { ib: -8, vg: -2 } }];
  X["c1-elements-2"] = [{ t: ["مثال 2.3 (a) و(d): قانون أوم", "Example 2.3 (a) and (d): Ohm's law"],
    txt: [["(a) مصدر تيار 1 A في 8 Ω فالجهد v = iR = 8 V. (d) 50 V على 25 Ω والتيار مرجعه في اتجاه ارتفاع الجهد، فالأميتر (معكوس) يقرأ −2 A.", "(a) a 1 A current source through 8 Ω, so v = iR = 8 V. (d) 50 V across 25 Ω with the current referenced in the direction of the voltage rise, so the (reversed) ammeter reads −2 A."]],
    ex: { mode: "dc", gnd: [1, 0], el: [["I", [1, 0], [0, 0], 1, "Ia", { name: "1 A" }], ["W", [0, 0], [0, 1]], ["R", [0, 1], [1, 1], 8, "R8", { name: "8 Ω" }], ["W", [1, 0], [1, 1]], ["VM", [0, 1], "g", "va", { at: [0.1, 1.6] }],
      ["V", [0, 3], [1, 3], 50, "Vd", { name: "50 V" }], ["A", [0, 4], [0, 3], "id"], ["R", [0, 4], [1, 4], 25, "R25", { name: "25 Ω" }], ["W", [1, 1], [1, 3]], ["W", [1, 3], [1, 4]]] },
    exp: { va: 8, id: -2 } }];
  X["c1-elements-3"] = [{ t: ["مثال 2.8: KCL وKVL", "Example 2.8: KCL and KVL"],
    txt: [["مصدر 120 V مع 10 Ω، والعقدة b يدخلها مصدر 6 A وتخرج منها 50 Ω. الحل i0 = −3 A (عكس السهم) وi1 = 3 A، وتحقق KCL: i1 − i0 = 6.", "A 120 V source with 10 Ω; node b is fed by a 6 A source and drained by 50 Ω. The answer is i0 = −3 A (against its arrow) and i1 = 3 A, and KCL holds: i1 − i0 = 6."]],
    ex: { mode: "dc", gnd: [2, 0], el: [["V", [0, 0], [2, 0], 120, "Vs", { name: "120 V" }], ["A", [0, 0], [0, 1], "i0"], ["R", [0, 1], [0, 2], 10, "R10", { name: "10 Ω" }], ["A", [0, 2], [1, 2], "i1"], ["R", [1, 2], [2, 2], 50, "R50", { name: "50 Ω" }], ["W", [0, 2], [0, 3]], ["I", [2, 3], [0, 3], 6, "Is", { name: "6 A" }], ["W", [2, 0], [2, 2]], ["W", [2, 2], [2, 3]]] },
    exp: { i0: -3, i1: 3 } }];
  X["c1-elements-4"] = [{ t: ["الشكل 2.22: مصدر تيار تابع 5 iΔ", "Fig. 2.22: a dependent current source 5 iΔ"],
    txt: [["المصدر التابع يعطي 5 أضعاف iΔ. في Simulink: Current Measurement يقيس iΔ، وGain = 5، وControlled Current Source. النتيجة iΔ = 4 A وi0 = 24 A وv0 = 480 V.", "The dependent source gives 5 times iΔ. In Simulink: Current Measurement reads iΔ, a Gain of 5, and a Controlled Current Source. The result: iΔ = 4 A, i0 = 24 A, v0 = 480 V."]],
    ex: { mode: "dc", gnd: [2, 0], el: [["V", [0, 0], [2, 0], 500, "Vs", { name: "500 V" }], ["R", [0, 0], [0, 1], 5, "R5", { name: "5 Ω" }], ["A", [0, 1], [0, 2], "iD", { name: "iΔ" }], ["A", [0, 2], [1, 2], "i0"], ["R", [1, 2], [2, 2], 20, "R20", { name: "20 Ω" }], ["W", [0, 2], [0, 3]], ["CCCS", [2, 3], [0, 3], 5, "Dep", { c: "iD", name: "5 iΔ" }], ["W", [2, 0], [2, 2]], ["W", [2, 2], [2, 3]], ["VM", [0, 3], "g", "v0", { at: [0.15, 3.75] }]] },
    exp: { iD: 4, i0: 24, v0: 480 } }];

  /* ======================= simple resistive circuits ======================= */
  X["c1-resistive-1"] = [{ t: ["سبع مقاومات على التوالي مع 140 V", "Seven resistors in series with 140 V"],
    txt: [["المقاومة المكافئة 2 + 3 + 5 + 10 + 4 + 6 + 5 = 35 Ω، فالتيار 140/35 = 4 A في كل المقاومات، وجهد كل مقاومة 4 × R: على 10 Ω مثلًا 40 V.", "The equivalent resistance is 2 + 3 + 5 + 10 + 4 + 6 + 5 = 35 Ω, so 140/35 = 4 A flows in every resistor, and each one's voltage is 4 × R: 40 V across the 10 Ω."]],
    ex: { mode: "dc", gnd: [1, 0], el: [["V", [0, 0], [1, 0], 140, "Vs", { name: "140 V" }], ["A", [0, 0], [0, 1], "is"], ["R", [0, 1], [0, 2], 2, "R1", { name: "2 Ω" }], ["R", [0, 2], [0, 3], 3, "R2", { name: "3 Ω" }], ["R", [0, 3], [0, 4], 5, "R3", { name: "5 Ω" }], ["R", [0, 4], [1, 4], 10, "R4", { name: "10 Ω" }],
      ["R", [1, 4], [1, 3], 4, "R5", { name: "4 Ω" }], ["R", [1, 3], [1, 2], 6, "R6", { name: "6 Ω" }], ["R", [1, 2], [1, 1], 5, "R7", { name: "5 Ω" }], ["W", [1, 1], [1, 0]], ["VM", [0, 4], [1, 4], "v4", { at: [0.5, 4.5], name: "v (10 Ω)" }]] },
    exp: { is: 4, v4: 40 } }];
  X["c1-resistive-2"] = [{ t: ["مثال 3.1: تبسيط توالي-توازي", "Example 3.1: series-parallel reduction"],
    txt: [["3 + 6 = 9 Ω، ثم 9 ∥ 18 = 6 Ω، ثم مع 4 Ω: Req = 10 Ω فـ is = 120/10 = 12 A، وv1 = 72 V، وينقسم التيار: i1 = 4 A في 18 Ω وi2 = 8 A في الفرع الآخر.", "3 + 6 = 9 Ω, then 9 ∥ 18 = 6 Ω, then with 4 Ω: Req = 10 Ω, so is = 120/10 = 12 A, v1 = 72 V, and the current splits: i1 = 4 A in the 18 Ω and i2 = 8 A in the other branch."]],
    ex: { mode: "dc", gnd: [2, 0], el: [["V", [0, 0], [2, 0], 120, "Vs", { name: "120 V" }], ["A", [0, 0], [0, 1], "is"], ["R", [0, 1], [0, 2], 4, "R4", { name: "4 Ω" }], ["A", [0, 2], [1, 2], "i1"], ["R", [1, 2], [2, 2], 18, "R18", { name: "18 Ω" }],
      ["A", [0, 2], [0, 3], "i2"], ["R", [0, 3], [0, 4], 3, "R3", { name: "3 Ω" }], ["R", [0, 4], [2, 4], 6, "R6", { name: "6 Ω" }], ["W", [2, 0], [2, 2]], ["W", [2, 2], [2, 4]], ["VM", [0, 2], [2, 2], "v1", { at: [1.25, 2.55] }]] },
    exp: { is: 12, i1: 4, i2: 8, v1: 72 } }];
  X["c1-resistive-3"] = [{ t: ["مثال 3.3: مقسم التيار ثم مقسم التيار", "Example 3.3: current division twice"],
    txt: [["4 ∥ 6 + 1.6 = 4 Ω على التوازي مع 16 Ω، فـ io = 16/(16 + 4) × 10 = 8 A، ثم i6 = 4/(6 + 4) × 8 = 3.2 A.", "4 ∥ 6 + 1.6 = 4 Ω in parallel with 16 Ω, so io = 16/(16 + 4) × 10 = 8 A, then i6 = 4/(6 + 4) × 8 = 3.2 A."]],
    ex: { mode: "dc", gnd: [2, 0], el: [["I", [2, 0], [0, 0], 10, "Is", { name: "10 A" }], ["W", [0, 0], [0, 1]], ["R", [0, 1], [2, 1], 16, "R16", { name: "16 Ω" }], ["A", [0, 1], [0, 2], "io"], ["R", [0, 2], [0, 3], 1.6, "R16b", { name: "1.6 Ω" }], ["R", [0, 3], [2, 3], 4, "R4", { name: "4 Ω" }], ["W", [0, 3], [0, 4]], ["A", [0, 4], [1, 4], "i6"], ["R", [1, 4], [2, 4], 6, "R6", { name: "6 Ω" }],
      ["W", [2, 0], [2, 1]], ["W", [2, 1], [2, 3]], ["W", [2, 3], [2, 4]]] },
    exp: { io: 8, i6: 3.2 } }];
  X["c1-resistive-4"] = [{ t: ["مثال 3.4: قسمة التيار ثم قسمة الجهد", "Example 3.4: current division, then voltage division"],
    txt: [["أربعة فروع على التوازي (80 و10 و80 و24 Ω) مقاومتها 6 Ω، فالجهد v = 8 × 6 = 48 V، وتيار 24 Ω هو io = 2 A، وجهد 30 Ω بمقسم الجهد vo = 30/80 × 48 = 18 V.", "Four parallel branches (80, 10, 80 and 24 Ω) make 6 Ω, so v = 8 × 6 = 48 V, the 24 Ω carries io = 2 A, and the 30 Ω gets vo = 30/80 × 48 = 18 V by voltage division."]],
    ex: { mode: "dc", gnd: [3, 0], el: [["I", [3, 0], [0, 0], 8, "Is", { name: "8 A" }], ["W", [0, 0], [0, 1]], ["R", [0, 1], [1, 1], 36, "R36", { name: "36 Ω" }], ["R", [1, 1], [3, 1], 44, "R44", { name: "44 Ω" }], ["W", [0, 1], [0, 2]], ["R", [0, 2], [3, 2], 10, "R10", { name: "10 Ω" }], ["W", [0, 2], [0, 3]],
      ["R", [0, 3], [1, 3], 40, "R40", { name: "40 Ω" }], ["R", [1, 3], [2, 3], 10, "R10b", { name: "10 Ω" }], ["R", [2, 3], [3, 3], 30, "R30", { name: "30 Ω" }], ["W", [0, 3], [0, 4]], ["A", [0, 4], [1, 4], "io"], ["R", [1, 4], [3, 4], 24, "R24", { name: "24 Ω" }],
      ["W", [3, 0], [3, 1]], ["W", [3, 1], [3, 2]], ["W", [3, 2], [3, 3]], ["W", [3, 3], [3, 4]], ["VM", [0, 4], "g", "v", { at: [-0.62, 4.2] }], ["VM", [2, 3], [3, 3], "vo", { at: [2.5, 3.5], v1: [[2, 3.3]], v2: [[3, 3.3]] }]] },
    exp: { io: 2, v: 48, vo: 18 } }];
  X["c1-resistive-5"] = [{ t: ["مثال 3.7: دائرة فيها دلتا", "Example 3.7: a circuit with a delta"],
    txt: [["الدلتا 100 و125 و25 Ω لا تُبسَّط بالتوالي والتوازي. بعد تحويلها إلى Y تصير Req = 80 Ω فالتيار 40/80 = 0.5 A. المحاكاة تحل الدائرة الأصلية مباشرة بدون أي تحويل وتعطي نفس التيار.", "The 100, 125 and 25 Ω delta cannot be reduced by series and parallel. After the delta-to-wye change Req = 80 Ω, so the current is 40/80 = 0.5 A. The simulation solves the original circuit directly, with no conversion, and gets the same current."]],
    ex: { mode: "dc", gnd: [2, 0], el: [["V", [0, 0], [2, 0], 40, "Vs", { name: "40 V" }], ["A", [0, 0], [0, 1], "i"], ["R", [0, 1], [0, 2], 5, "R5", { name: "5 Ω" }], ["R", [0, 2], [1, 2], 100, "Rab", { name: "100 Ω" }], ["W", [0, 2], [0, 3]], ["R", [0, 3], [1, 3], 125, "Rac", { name: "125 Ω" }], ["R", [1, 2], [1, 3], 25, "Rbc", { name: "25 Ω" }],
      ["R", [1, 2], [2, 2], 40, "R40", { name: "40 Ω" }], ["R", [1, 3], [2, 3], 37.5, "R37", { name: "37.5 Ω" }], ["W", [2, 0], [2, 2]], ["W", [2, 2], [2, 3]]] },
    exp: { i: 0.5 } }];

  /* ======================= circuit analysis techniques ======================= */
  X["c1-techniques-1"] = [{ t: ["الشكل 4.5: جهود العقد", "Fig. 4.5: node voltages"],
    txt: [["مصدر 10 V مع 1 Ω إلى العقدة 1، و5 Ω إلى الأرضي، و2 Ω إلى العقدة 2، والعقدة 2 فيها 10 Ω ومصدر 2 A. الحل v1 = 100/11 = 9.09 V وv2 = 120/11 = 10.91 V.", "A 10 V source with 1 Ω into node 1, 5 Ω to ground, 2 Ω to node 2, and node 2 has 10 Ω and a 2 A source. The solution: v1 = 100/11 = 9.09 V and v2 = 120/11 = 10.91 V."]],
    ex: { mode: "dc", gnd: [2, 0], el: [["V", [0, 0], [2, 0], 10, "Vs", { name: "10 V" }], ["R", [0, 0], [0, 1], 1, "R1", { name: "1 Ω" }], ["R", [0, 1], [2, 1], 5, "R5", { name: "5 Ω" }], ["R", [0, 1], [0, 2], 2, "R2", { name: "2 Ω" }], ["R", [0, 2], [2, 2], 10, "R10", { name: "10 Ω" }], ["W", [0, 2], [0, 3]], ["I", [2, 3], [0, 3], 2, "Is", { name: "2 A" }],
      ["W", [2, 0], [2, 1]], ["W", [2, 1], [2, 2]], ["W", [2, 2], [2, 3]], ["VM", [0, 1], "g", "v1"], ["VM", [0, 3], "g", "v2"]] },
    exp: { v1: 100 / 11, v2: 120 / 11 } }];
  X["c1-techniques-2"] = [{ t: ["مثال 4.3: عقد مع مصدر تابع 8 iφ", "Example 4.3: nodes with a dependent source 8 iφ"],
    txt: [["iφ هو تيار 5 Ω بين العقدتين، والمصدر التابع 8 iφ: أميتر يقيس iφ ثم Gain = 8 ثم Controlled Voltage Source. الحل v1 = 16 V وv2 = 10 V وiφ = 1.2 A.", "iφ is the current in the 5 Ω between the nodes, and the dependent source is 8 iφ: an ammeter reads iφ, then a Gain of 8, then a Controlled Voltage Source. The solution: v1 = 16 V, v2 = 10 V, iφ = 1.2 A."]],
    ex: { mode: "dc", gnd: [2, 0], el: [["V", [0, 0], [2, 0], 20, "Vs", { name: "20 V" }], ["R", [0, 0], [0, 1], 2, "R2", { name: "2 Ω" }], ["R", [0, 1], [2, 1], 20, "R20", { name: "20 Ω" }], ["R", [0, 1], [0, 2], 5, "R5", { name: "5 Ω" }], ["A", [0, 2], [0, 3], "iphi", { name: "iφ" }], ["R", [0, 3], [2, 3], 10, "R10", { name: "10 Ω" }], ["R", [0, 3], [0, 4], 2, "R2b", { name: "2 Ω" }],
      ["CCVS", [0, 4], [2, 4], 8, "Dep", { c: "iphi", name: "8 iφ" }], ["W", [2, 0], [2, 1]], ["W", [2, 1], [2, 3]], ["W", [2, 3], [2, 4]], ["VM", [0, 1], "g", "v1"], ["VM", [0, 3], "g", "v2", { at: [-0.62, 3.25], d: [0, -40] }]] },
    exp: { v1: 16, v2: 10, iphi: 1.2 } }];
  X["c1-techniques-3"] = [{ t: ["العقدة الفائقة", "The supernode"],
    txt: [["المصدر التابع 10 iφ بين العقدتين 2 و3 يجعلهما عقدة فائقة، وiφ هو تيار 5 Ω من العقدة 2 إلى العقدة 1. Simulink لا يحتاج أي حيلة: يحل الدائرة كما هي. الحل v2 = 60 V وv3 = 80 V وiφ = 2 A.", "The dependent source 10 iφ between nodes 2 and 3 makes them a supernode, and iφ is the 5 Ω current from node 2 to node 1. Simulink needs no trick: it solves the circuit as it is. The solution: v2 = 60 V, v3 = 80 V, iφ = 2 A."]],
    ex: { mode: "dc", gnd: [2, 0], el: [["V", [0, 0], [2, 0], 50, "Vs", { name: "50 V" }], ["W", [0, 0], [0, 1]], ["R", [0, 1], [2, 1], 40, "R40", { name: "40 Ω" }], ["R", [0, 1], [0, 2], 5, "R5", { name: "5 Ω" }], ["A", [0, 3], [0, 2], "iphi", { name: "iφ" }], ["R", [0, 3], [2, 3], 50, "R50", { name: "50 Ω" }], ["CCVS", [0, 4], [0, 3], 10, "Dep", { c: "iphi", name: "10 iφ" }], ["R", [0, 4], [2, 4], 100, "R100", { name: "100 Ω" }],
      ["W", [0, 4], [0, 5]], ["I", [2, 5], [0, 5], 4, "Is", { name: "4 A" }], ["W", [2, 0], [2, 5]], ["VM", [0, 3], "g", "v2", { at: [1.2, 3.4] }], ["VM", [0, 4], "g", "v3", { at: [1.2, 4.4] }]] },
    exp: { v2: 60, v3: 80, iphi: 2 } }];
  X["c1-techniques-4"] = [{ t: ["مثال 4.4: تيارات الحلقات", "Example 4.4: mesh currents"],
    txt: [["ثلاث حلقات: 40 V يسارًا و20 V يمينًا. أميتر في الفرع الخاص بكل حلقة يقرأ تيارها مباشرة: ia = 5.6 A وib = 2 A وic = −0.8 A، وvo = 8(ia − ib) = 28.8 V.", "Three meshes: 40 V on the left and 20 V on the right. An ammeter in each mesh's own branch reads its current directly: ia = 5.6 A, ib = 2 A, ic = −0.8 A, and vo = 8(ia − ib) = 28.8 V."]],
    ex: { mode: "dc", gnd: [1, 0], el: [["V", [0, 0], [1, 0], 40, "V40", { name: "40 V" }], ["A", [0, 0], [0, 1], "ia"], ["R", [0, 1], [0, 2], 2, "R2", { name: "2 Ω" }], ["R", [0, 2], [1, 2], 8, "R8", { name: "8 Ω" }], ["R", [0, 2], [0, 3], 6, "R6a", { name: "6 Ω" }], ["A", [0, 3], [0, 4], "ib"], ["R", [0, 4], [1, 4], 6, "R6b", { name: "6 Ω" }],
      ["R", [0, 4], [0, 5], 4, "R4", { name: "4 Ω" }], ["A", [0, 5], [0, 6], "ic"], ["V", [0, 6], [1, 6], 20, "V20", { name: "20 V" }], ["W", [1, 0], [1, 2]], ["W", [1, 2], [1, 4]], ["W", [1, 4], [1, 6]], ["VM", [0, 2], "g", "vo", { at: [0.5, 2.5] }]] },
    exp: { ia: 5.6, ib: 2, ic: -0.8, vo: 28.8 } }];
  X["c1-techniques-5"] = [{ t: ["مثال 4.5: حلقات مع مصدر تابع 15 iφ", "Example 4.5: meshes with a dependent source 15 iφ"],
    txt: [["iφ هو تيار 20 Ω (= i1 − i3) والمصدر التابع 15 iφ في الحلقة الثالثة. الأميترات تقرأ i1 = 29.6 A وi2 = 26 A وiφ = 1.6 A.", "iφ is the current in the 20 Ω (= i1 − i3) and the dependent source 15 iφ is in the third mesh. The ammeters read i1 = 29.6 A, i2 = 26 A and iφ = 1.6 A."]],
    ex: { mode: "dc", gnd: [3, 0], el: [["V", [0, 0], [3, 0], 50, "Vs", { name: "50 V" }], ["A", [0, 0], [0, 1], "i1"], ["R", [0, 1], [1, 1], 5, "R5", { name: "5 Ω" }], ["A", [0, 1], [0, 2], "i2"], ["R", [0, 2], [0, 3], 1, "R1", { name: "1 Ω" }], ["W", [0, 3], [1, 3]], ["R", [1, 1], [1, 3], 4, "R4", { name: "4 Ω" }],
      ["A", [1, 1], [2, 1], "iphi", { name: "iφ" }], ["R", [2, 1], [3, 1], 20, "R20", { name: "20 Ω" }], ["CCVS", [1, 3], [3, 3], 15, "Dep", { c: "iphi", name: "15 iφ" }], ["W", [3, 0], [3, 1]], ["W", [3, 1], [3, 3]]] },
    exp: { i1: 29.6, i2: 26, iphi: 1.6 } }];
  X["c1-techniques-6"] = [{ t: ["الحلقة الفائقة: مصدر تيار بين حلقتين", "The supermesh: a current source shared by two meshes"],
    txt: [["مصدر 5 A بين الحلقتين a وc، فـ ic − ia = 5. Simulink يحل الدائرة مباشرة: ia = 1.75 A وib = 1.25 A وic = 6.75 A.", "A 5 A source sits between meshes a and c, so ic − ia = 5. Simulink solves the circuit directly: ia = 1.75 A, ib = 1.25 A, ic = 6.75 A."]],
    ex: { mode: "dc", gnd: [3, 0], el: [["A", [0, 0], [0, 1], "ib"], ["R", [0, 1], [0, 2], 10, "R10", { name: "10 Ω" }], ["W", [0, 0], [1, 0]], ["W", [0, 2], [1, 2]], ["R", [1, 0], [1, 1], 3, "R3", { name: "3 Ω" }], ["R", [1, 1], [1, 2], 2, "R2", { name: "2 Ω" }],
      ["V", [1, 0], [2, 0], 100, "V100", { name: "100 V" }], ["A", [3, 0], [2, 0], "ia"], ["R", [3, 0], [3, 1], 6, "R6", { name: "6 Ω" }], ["I", [3, 1], [1, 1], 5, "Is", { name: "5 A" }], ["V", [1, 2], [2, 2], 50, "V50", { name: "50 V" }], ["A", [2, 2], [3, 2], "ic"], ["R", [3, 1], [3, 2], 4, "R4", { name: "4 Ω" }]] },
    exp: { ia: 1.75, ib: 1.25, ic: 6.75 } }];
  X["c1-techniques-7"] = [{ t: ["مسألة 4.13: معادلة عقدة واحدة", "Problem 4.13: one node equation"],
    txt: [["عقدة أساسية واحدة غير الأرضي فمعادلة واحدة: (v1 − 20)/15 − 2 + (v1 − 25)/10 = 0 فـ v1 = 35 V، ومصدر 2 A يعطي 70 W.", "One essential node besides ground, so one equation: (v1 − 20)/15 − 2 + (v1 − 25)/10 = 0, so v1 = 35 V, and the 2 A source delivers 70 W."]],
    ex: { mode: "dc", gnd: [2, 0], el: [["V", [0, 0], [2, 0], 20, "V20", { name: "20 V" }], ["R", [0, 0], [0, 1], 15, "R15", { name: "15 Ω" }], ["I", [2, 1], [0, 1], 2, "Is", { name: "2 A" }], ["W", [0, 1], [0, 2]], ["R", [0, 2], [0, 3], 10, "R10", { name: "10 Ω" }], ["V", [0, 3], [2, 3], 25, "V25", { name: "25 V" }], ["W", [2, 0], [2, 1]], ["W", [2, 1], [2, 3]], ["VM", [0, 2], "g", "v1"]] },
    exp: { v1: 35 } }];
  X["c1-techniques-8"] = [{ t: ["مثال 4.8: الدائرة الأصلية بدون تحويلات", "Example 4.8: the original circuit, no transformations"],
    txt: [["بالتحويلات المتتالية وصلنا إلى تيار 0.825 A يدخل مصدر 6 V. هنا الدائرة الأصلية كاملة في Simulink، والأميتر يقرأ نفس التيار: التحويل لا يغير ما تراه بقية الدائرة.", "Step-by-step source transformations gave 0.825 A into the 6 V source. Here is the full original circuit in Simulink, and the ammeter reads the same current: a transformation changes nothing the rest of the circuit sees."]],
    ex: { mode: "dc", gnd: [3, 1], el: [["R", [0, 0], [1, 0], 5, "R5", { name: "5 Ω" }], ["V", [1, 0], [2, 0], 40, "V40", { name: "40 V" }], ["W", [0, 0], [0, 1]], ["W", [2, 0], [2, 1]], ["R", [0, 1], [2, 1], 20, "R20", { name: "20 Ω" }], ["R", [2, 1], [3, 1], 10, "R10", { name: "10 Ω" }], ["R", [0, 1], [0, 2], 6, "R6", { name: "6 Ω" }],
      ["R", [0, 2], [3, 2], 30, "R30", { name: "30 Ω" }], ["W", [0, 2], [0, 3]], ["R", [0, 3], [0, 4], 4, "R4", { name: "4 Ω" }], ["A", [0, 4], [0, 5], "i"], ["V", [0, 5], [3, 5], 6, "V6", { name: "6 V" }], ["W", [3, 1], [3, 2]], ["W", [3, 2], [3, 5]]] },
    exp: { i: 0.825 } }];
  var TH = [["V", [0, 0], [1, 0], 25, "Vs", { name: "25 V" }], ["R", [0, 0], [0, 1], 5, "R5", { name: "5 Ω" }], ["R", [0, 1], [1, 1], 20, "R20", { name: "20 Ω" }], ["W", [0, 1], [0, 2]], ["I", [1, 2], [0, 2], 3, "Is", { name: "3 A" }], ["R", [0, 2], [0, 3], 4, "R4", { name: "4 Ω" }], ["W", [1, 0], [1, 1]], ["W", [1, 1], [1, 2]]];
  X["c1-techniques-9"] = [{ t: ["جهد الدائرة المفتوحة VTh", "The open-circuit voltage VTh"],
    txt: [["بين a وb فولتميتر فقط (دائرة مفتوحة): لا تيار في 4 Ω، فالقراءة هي VTh = 32 V.", "Only a voltmeter between a and b (open circuit): no current in the 4 Ω, so it reads VTh = 32 V."]],
    ex: { mode: "dc", gnd: [1, 0], el: TH.concat([["W", [1, 2], [1, 3]], ["VM", [0, 3], [1, 3], "vab", { at: [0.5, 3.45], name: "VTh" }]]) }, exp: { vab: 32 } },
    { t: ["تيار القصر isc وRTh", "The short-circuit current isc, and RTh"],
      txt: [["نقصر a وb بأميتر: isc = 4 A. إذن RTh = VTh/isc = 32/4 = 8 Ω، ومكافئ نورتن 4 A مع 8 Ω.", "Short a and b with an ammeter: isc = 4 A. So RTh = VTh/isc = 32/4 = 8 Ω, and the Norton equivalent is 4 A with 8 Ω."]],
      ex: { mode: "dc", gnd: [1, 0], el: TH.concat([["A", [0, 3], [1, 3], "isc"], ["W", [1, 2], [1, 3]]]) }, exp: { isc: 4 } }];
  X["c1-techniques-10"] = [{ t: ["مثال 4.10: VTh مع مصدرين تابعين", "Example 4.10: VTh with two dependent sources"],
    txt: [["المصدر 3 vab تابع لجهد الطرفين، ومصدر التيار 20 i تابع لتيار الحلقة اليسرى. Simulink يحل الاعتماد المتبادل مباشرة: VTh = −5 V وi = 10 mA، وRTh = 100 Ω.", "The 3 vab source depends on the terminal voltage and the 20 i current source on the left loop's current. Simulink solves the mutual dependence directly: VTh = −5 V, i = 10 mA, and RTh = 100 Ω."]],
    ex: { mode: "dc", gnd: [1, 0], el: [["V", [0, 0], [1, 0], 5, "Vs", { name: "5 V" }], ["A", [0, 0], [0, 1], "i"], ["R", [0, 1], [0, 2], 2000, "R2k", { name: "2 kΩ" }], ["VCVS", [0, 2], [1, 2], 3, "Dv", { c: "vab", name: "3 vab" }], ["W", [1, 0], [1, 2]],
      ["CCCS", [0, 3], [1, 3], 20, "Di", { c: "i", name: "20 i" }], ["W", [0, 3], [0, 4]], ["R", [0, 4], [1, 4], 25, "R25", { name: "25 Ω" }], ["W", [1, 2], [1, 3]], ["W", [1, 3], [1, 4]], ["VM", [0, 4], "g", "vab", { at: [-0.62, 4.2] }]] },
    exp: { vab: -5, i: 0.01 } }];
  X["c1-techniques-11"] = [{ t: ["مثال 4.12: أقصى قدرة عند RL = RTh = 25 Ω", "Example 4.12: maximum power at RL = RTh = 25 Ω"],
    txt: [["VTh = 300 V وRTh = 150 ∥ 30 = 25 Ω. مع RL = 25 Ω: الجهد 150 V والتيار 6 A والقدرة 900 W، وهي أكبر قدرة ممكنة. جرّب في المعمل قيمًا أخرى للحمل وشوف القدرة تنقص.", "VTh = 300 V and RTh = 150 ∥ 30 = 25 Ω. With RL = 25 Ω: 150 V, 6 A and 900 W, the largest possible. Try other load values in the lab and watch the power drop."]],
    ex: { mode: "dc", gnd: [1, 0], el: [["V", [0, 0], [1, 0], 360, "Vs", { name: "360 V" }], ["R", [0, 0], [0, 1], 30, "R30", { name: "30 Ω" }], ["R", [0, 1], [1, 1], 150, "R150", { name: "150 Ω" }], ["A", [0, 1], [0, 2], "iL"], ["R", [0, 2], [1, 2], 25, "RL", { name: "RL = 25 Ω" }], ["W", [1, 0], [1, 2]], ["VM", [0, 2], "g", "vab", { at: [0.1, 2.6] }], ["PW", "vab", "iL", "pL", { at: [-1.05, 2.6] }]] },
    exp: { iL: 6, vab: 150, pL: 900 } }];
  X["c1-techniques-12"] = [{ t: ["الدائرة كاملة: المصدران معًا", "The full circuit: both sources together"],
    txt: [["بالتراكب: تيارات المصدر 120 V وحده [15 10 5 5] + تيارات مصدر 12 A وحده [2 −4 6 −6] = [17 6 11 −1]. Simulink يحل الدائرة بالمصدرين معًا مباشرة ويعطي نفس المجموع.", "By superposition: the currents of the 120 V source alone [15 10 5 5] plus those of the 12 A source alone [2 −4 6 −6] = [17 6 11 −1]. Simulink solves the circuit with both sources at once and gets the same sum."],
      ["في المعمل احذف مصدر 12 A (مصدر تيار مطفأ = دائرة مفتوحة) وشوف الحالة الأولى، ثم استبدل مصدر 120 V بسلك (مصدر جهد مطفأ = قصر).", "In the lab delete the 12 A source (a killed current source is an open circuit) to see the first case, then replace the 120 V source with a wire (a killed voltage source is a short)."]],
    ex: { mode: "dc", gnd: [2, 0], el: [["V", [0, 0], [2, 0], 120, "Vs", { name: "120 V" }], ["R", [0, 0], [0, 1], 6, "R6", { name: "6 Ω" }], ["A", [0, 1], [0, 2], "i1"], ["A", [0, 2], [1, 2], "i2"], ["R", [1, 2], [2, 2], 3, "R3", { name: "3 Ω" }], ["A", [0, 2], [0, 3], "i3"], ["R", [0, 3], [0, 4], 2, "R2", { name: "2 Ω" }],
      ["A", [0, 4], [1, 4], "i4"], ["R", [1, 4], [2, 4], 4, "R4", { name: "4 Ω" }], ["W", [0, 4], [0, 5]], ["I", [0, 5], [2, 5], 12, "Is", { name: "12 A" }], ["W", [2, 0], [2, 2]], ["W", [2, 2], [2, 4]], ["W", [2, 4], [2, 5]]] },
    exp: { i1: 17, i2: 6, i3: 11, i4: -1 } }];

  /* ======================= sinusoidal steady state (Phasor mode) ======================= */
  X["c1-sinusoidal-1"] = [{ t: ["مثال 9.1: تيار جيبي 20 A بدورة 1 ms", "Example 9.1: a 20 A sinusoid with a 1 ms period"],
    txt: [["i = 20 cos(2000πt + 60°): f = 1000 Hz وقيمته عند t = 0 هي 10 A، وIrms = 20/√2 = 14.14 A. في SPS المصدر جيبي sin، فطور cos 60° يصير 150° في الخانة.", "i = 20 cos(2000πt + 60°): f = 1000 Hz, its value at t = 0 is 10 A, and Irms = 20/√2 = 14.14 A. SPS sources are sine-based, so a cosine phase of 60° is entered as 150°."]],
    ex: { mode: "time", ac: true, f: 1000, stop: "0.003", Ts: "1e-7", gnd: [1, 0], el: [["I", [1, 0], [0, 0], 20, "Is", { ph: 150, name: "20 A, 1 kHz" }], ["A", [0, 0], [0, 1], "i", { rms: true }], ["R", [0, 1], [1, 1], 1, "R", { name: "1 Ω" }], ["W", [1, 0], [1, 1]], ["SC", null, null, "Scope", { in: ["i"], at: [-0.3, 3] }]] },
    exp: { i: 20 / S2 }, scope: "Scope" }];
  X["c1-sinusoidal-2"] = [{ t: ["مثال 9.5: جمع جيبيين بالفيزورات", "Example 9.5: adding two sinusoids with phasors"],
    txt: [["مصدران على التوالي 20∠−30° و40∠60°. في وضع Phasor يطلع الفولتميتر عددًا مركبًا: 37.32 + 24.64i = 44.72∠33.43°.", "Two sources in series, 20∠−30° and 40∠60°. In Phasor mode the voltmeter outputs a complex number: 37.32 + 24.64i = 44.72∠33.43°."]],
    ex: { mode: "phasor", f: 60, gnd: [2, 0], el: [["V", [0, 0], [1, 0], 40, "V2", { ph: 60, name: "40∠60°" }], ["V", [1, 0], [2, 0], 20, "V1", { ph: -30, name: "20∠−30°" }], ["W", [0, 0], [0, 1]], ["R", [0, 1], [2, 1], 1000, "R", { name: "1 kΩ" }], ["W", [2, 0], [2, 1]], ["VM", [0, 1], "g", "y", { at: [0.6, 1.5] }]] },
    exp: { y: pol(44.72136, 33.4349) } }];
  X["c1-sinusoidal-3"] = [{ t: ["تقييم 9.3: جهد الملف", "Assessment 9.3: the inductor voltage"],
    txt: [["ملف 20 mH وتياره 10∠30° mA عند ω = 10⁴ rad/s: XL = 200 Ω، وVL = jXL·I = 2∠120° V = −1 + 1.732i.", "A 20 mH inductor carrying 10∠30° mA at ω = 10⁴ rad/s: XL = 200 Ω, and VL = jXL·I = 2∠120° V = −1 + 1.732i."]],
    ex: { mode: "phasor", f: 1e4 / (2 * Math.PI), gnd: [1, 0], el: [["I", [1, 0], [0, 0], 0.01, "Is", { ph: 30, name: "10∠30° mA" }], ["W", [0, 0], [0, 1]], ["L", [0, 1], [1, 1], 0.02, "L", { name: "20 mH" }], ["W", [1, 0], [1, 1]], ["VM", [0, 1], "g", "vL", { at: [0.5, 1.5] }]] },
    exp: { vL: pol(2, 120) } },
    { t: ["تقييم 9.4: تيار المكثف", "Assessment 9.4: the capacitor current"],
      txt: [["مكثف 5 µF وجهده 30∠25° V عند ω = 4000: XC = −50 Ω، وI = V/ZC = 0.6∠115° A.", "A 5 µF capacitor with 30∠25° V at ω = 4000: XC = −50 Ω, and I = V/ZC = 0.6∠115° A."]],
      ex: { mode: "phasor", f: 4000 / (2 * Math.PI), gnd: [1, 0], el: [["V", [0, 0], [1, 0], 30, "Vs", { ph: 25, name: "30∠25° V" }], ["A", [0, 0], [0, 1], "iC"], ["C", [0, 1], [1, 1], 5e-6, "C", { name: "5 µF" }], ["W", [1, 0], [1, 1]]] },
      exp: { iC: pol(0.6, 115) } }];
  X["c1-sinusoidal-4"] = [{ t: ["مثال 9.6: RLC توالي بالفيزورات", "Example 9.6: a series RLC with phasors"],
    txt: [["90 Ω و32 mH و5 µF مع 750∠30° V عند ω = 5000: Z = 90 + j120 = 150∠53.13° Ω، فـ I = 5∠−23.13° A. powergui على Phasor بتردد 5000/(2π) Hz.", "90 Ω, 32 mH and 5 µF with 750∠30° V at ω = 5000: Z = 90 + j120 = 150∠53.13° Ω, so I = 5∠−23.13° A. powergui is on Phasor at 5000/(2π) Hz."]],
    ex: { mode: "phasor", f: 5000 / (2 * Math.PI), gnd: [1, 0], el: [["V", [0, 0], [1, 0], 750, "Vs", { ph: 30, name: "750∠30° V" }], ["A", [0, 0], [0, 1], "I"], ["R", [0, 1], [0, 2], 90, "R", { name: "90 Ω" }], ["L", [0, 2], [0, 3], 0.032, "L", { name: "32 mH" }], ["C", [0, 3], [1, 3], 5e-6, "C", { name: "5 µF" }], ["W", [1, 0], [1, 3]]] },
    exp: { I: pol(5, -23.1301) } }];
  X["c1-sinusoidal-5"] = [{ t: ["مثال 9.7: ثلاثة فروع على التوازي", "Example 9.7: three branches in parallel"],
    txt: [["مصدر 8∠0° A يغذي 10 Ω و6 + j8 Ω و−j5 Ω (عند ω = 1000: 8 mH و200 µF). V = 40∠−36.87° V وتيارات الفروع 4∠−36.87° و4∠−90° و8∠53.13°.", "An 8∠0° A source feeds 10 Ω, 6 + j8 Ω and −j5 Ω (at ω = 1000: 8 mH and 200 µF). V = 40∠−36.87° V, and the branch currents are 4∠−36.87°, 4∠−90° and 8∠53.13°."]],
    ex: { mode: "phasor", f: W1K, gnd: [2, 0], el: [["I", [2, 0], [0, 0], 8, "Is", { ph: 0, name: "8∠0° A" }], ["W", [0, 0], [0, 1]], ["A", [0, 1], [1, 1], "I1"], ["R", [1, 1], [2, 1], 10, "R10", { name: "10 Ω" }], ["W", [0, 1], [0, 2]], ["A", [0, 2], [1, 2], "I2"], ["Z", [1, 2], [2, 2], [6, 8], "Z2", { name: "6 + j8 Ω" }], ["W", [0, 2], [0, 3]], ["A", [0, 3], [1, 3], "I3"], ["Z", [1, 3], [2, 3], [0, -5], "Z3", { name: "−j5 Ω" }],
      ["W", [2, 0], [2, 1]], ["W", [2, 1], [2, 2]], ["W", [2, 2], [2, 3]], ["VM", [0, 3], "g", "V", { at: [0.5, 3.55] }]] },
    exp: { V: pol(40, -36.8699), I1: pol(4, -36.8699), I2: pol(4, -90), I3: pol(8, 53.1301) } }];
  X["c1-sinusoidal-6"] = [{ t: ["مثال 9.9: الجهد على الحمل", "Example 9.9: the voltage across the load"],
    txt: [["40∠0° V مع 1 + j3، وعلى التوازي 9 − j3، ثم 0.2 + j0.6 والحمل 10 − j19 (عند ω = 1000). بتحويل المصادر وصلنا إلى Vo = 36.12 − j18.84 V، وSimulink يحل الدائرة الأصلية ويعطي نفسه.", "40∠0° V with 1 + j3, 9 − j3 across, then 0.2 + j0.6 and the 10 − j19 load (at ω = 1000). Source transformations gave Vo = 36.12 − j18.84 V; Simulink solves the original circuit and gets the same."]],
    ex: { mode: "phasor", f: W1K, gnd: [1, 0], el: [["V", [0, 0], [1, 0], 40, "Vs", { ph: 0, name: "40∠0° V" }], ["Z", [0, 0], [0, 1], [1, 3], "Z1", { name: "1 + j3" }], ["Z", [0, 1], [1, 1], [9, -3], "Z2", { name: "9 − j3" }], ["Z", [0, 1], [0, 2], [0.2, 0.6], "Z3", { name: "0.2 + j0.6" }], ["Z", [0, 2], [1, 2], [10, -19], "ZL", { name: "10 − j19" }], ["W", [1, 0], [1, 2]], ["VM", [0, 2], "g", "Vo", { at: [0.5, 2.55] }]] },
    exp: { Vo: [36.12, -18.84] } }];
  X["c1-sinusoidal-7"] = [{ t: ["مثال 9.11: جهود العقد مع مصدر تابع 20 Ix", "Example 9.11: node voltages with a dependent source 20 Ix"],
    txt: [["مصدر 10.6∠0° A، و10 Ω، و1 + j2 (فيها Ix)، و−j5، و5 Ω مع مصدر تابع 20 Ix. في وضع Phasor يعرض Display الجهدين مركبين: V1 = 68.4 − j16.8 وV2 = 68 − j26.", "A 10.6∠0° A source, 10 Ω, 1 + j2 (carrying Ix), −j5, and 5 Ω with a dependent source 20 Ix. In Phasor mode the Displays show both voltages as complex numbers: V1 = 68.4 − j16.8 and V2 = 68 − j26."]],
    ex: { mode: "phasor", f: W1K, gnd: [2, 0], el: [["I", [2, 0], [0, 0], 10.6, "Is", { ph: 0, name: "10.6∠0° A" }], ["W", [0, 0], [0, 1]], ["R", [0, 1], [2, 1], 10, "R10", { name: "10 Ω" }], ["A", [0, 1], [0, 2], "Ix"], ["Z", [0, 2], [0, 3], [1, 2], "Z12", { name: "1 + j2" }], ["Z", [0, 3], [2, 3], [0, -5], "Zc", { name: "−j5" }], ["W", [0, 3], [0, 4]], ["R", [0, 4], [1, 4], 5, "R5", { name: "5 Ω" }],
      ["CCVS", [1, 4], [2, 4], 20, "Dep", { c: "Ix", name: "20 Ix" }], ["W", [2, 0], [2, 1]], ["W", [2, 1], [2, 3]], ["W", [2, 3], [2, 4]], ["VM", [0, 1], "g", "V1", { at: [-0.62, 1.2], d: [0, -36] }], ["VM", [0, 3], "g", "V2"]] },
    exp: { V1: [68.4, -16.8], V2: [68, -26], Ix: [3.76, 1.68] } }];
  X["c1-sinusoidal-8"] = [{ t: ["مثال 9.12: تيارات الحلقات مع مصدر تابع 39 Ix", "Example 9.12: mesh currents with a dependent source 39 Ix"],
    txt: [["150∠0° V، و1 + j2، و12 − j16 بين الحلقتين (فيها Ix = I1 − I2)، و1 + j3، والمصدر التابع 39 Ix. الحل I1 = −26 − j52 وI2 = −24 − j58 وIx = −2 + j6 A.", "150∠0° V, 1 + j2, 12 − j16 shared by the meshes (carrying Ix = I1 − I2), 1 + j3, and the dependent source 39 Ix. The solution: I1 = −26 − j52, I2 = −24 − j58 and Ix = −2 + j6 A."]],
    ex: { mode: "phasor", f: W1K, gnd: [2, 0], el: [["V", [0, 0], [2, 0], 150, "Vs", { ph: 0, name: "150∠0° V" }], ["A", [0, 0], [0, 1], "I1"], ["Z", [0, 1], [0, 2], [1, 2], "Za", { name: "1 + j2" }], ["A", [0, 2], [1, 2], "Ix"], ["Z", [1, 2], [2, 2], [12, -16], "Zb", { name: "12 − j16" }], ["Z", [0, 2], [0, 3], [1, 3], "Zc", { name: "1 + j3" }], ["A", [0, 3], [0, 4], "I2"],
      ["CCVS", [0, 4], [2, 4], 39, "Dep", { c: "Ix", name: "39 Ix" }], ["W", [2, 0], [2, 2]], ["W", [2, 2], [2, 4]]] },
    exp: { I1: [-26, -52], I2: [-24, -58], Ix: [-2, 6] } }];
  X["c1-sinusoidal-9"] = [{ t: ["RL توالي: الفيزورات قبل الرسم", "A series RL: the phasors before the diagram"],
    txt: [["V = 100∠0°، وR = 6 Ω، وXL = 8 Ω: I = 10∠−53.13° وVR = 60∠−53.13° وVL = 80∠36.87°. هذه هي أسهم مخطط الفيزورات، وVR + VL = V.", "V = 100∠0°, R = 6 Ω and XL = 8 Ω: I = 10∠−53.13°, VR = 60∠−53.13° and VL = 80∠36.87°. These are the arrows of the phasor diagram, and VR + VL = V."]],
    ex: { mode: "phasor", f: W1K, gnd: [1, 0], el: [["V", [0, 0], [1, 0], 100, "Vs", { ph: 0, name: "100∠0° V" }], ["A", [0, 0], [0, 1], "I"], ["R", [0, 1], [0, 2], 6, "R", { name: "6 Ω" }], ["Z", [0, 2], [1, 2], [0, 8], "L", { name: "j8 Ω" }], ["W", [1, 0], [1, 2]], ["VM", [0, 1], [0, 2], "VR", { at: [-0.62, 1.5], v1: [[-0.5, 1.15]], v2: [[-0.4, 2]] }], ["VM", [0, 2], "g", "VL", { at: [0.5, 2.55] }]] },
    exp: { I: pol(10, -53.1301), VR: pol(60, -53.1301), VL: pol(80, 36.8699) } }];

  /* ======================= power (Discrete, Power block) ======================= */
  function pqx(el, f, stop) { return { mode: "time", ac: true, f: f || 60, stop: stop || "0.1", Ts: "2e-6", gnd: [1, 0], el: el }; }
  X["c1-power-1"] = [{ t: ["v = 100 cos(ωt + 15°) و i = 4 cos(ωt − 105°)", "v = 100 cos(ωt + 15°) and i = 4 cos(ωt − 105°)"],
    txt: [["الشبكة نمثلها بمصدر تيار يفرض i. بلوك Power يحسب P = (VmIm/2) cos(θv − θi) = −100 W (الشبكة تعطي قدرة)، وQ = 173.2 var (تمتص قدرة غير فعالة).", "The network is a current source forcing i. The Power block computes P = (VmIm/2) cos(θv − θi) = −100 W (the network delivers power) and Q = 173.2 var (it absorbs reactive power)."]],
    ex: pqx([["V", [0, 0], [1, 0], 100, "Vs", { ph: 15, name: "100∠15° V" }], ["A", [0, 0], [0, 1], "i"], ["W", [0, 1], [0, 2]], ["I", [0, 2], [1, 2], 4, "Net", { ph: -105, name: "network: 4∠−105° A" }], ["W", [1, 0], [1, 2]], ["VM", [0, 1], "g", "v", { at: [-0.62, 1.2], nodisp: true }], ["PQ", "v", "i", "PQ", { at: [-1.1, 2.1] }]]),
    exp: { PQ: [-100, 173.205] } }];
  X["c1-power-2"] = [{ t: ["مثال 10.1: P وQ وإشارتهما", "Example 10.1: P, Q and their signs"],
    txt: [["i = 4 sin(ωt − 15°) = 4 cos(ωt − 105°). نفس دائرة الدرس السابق: P سالبة فالشبكة تعطي قدرة متوسطة، وQ موجبة فتمتص قدرة غير فعالة.", "i = 4 sin(ωt − 15°) = 4 cos(ωt − 105°). The same circuit as before: P is negative, so the network delivers average power, and Q is positive, so it absorbs reactive power."]],
    ex: pqx([["V", [0, 0], [1, 0], 100, "Vs", { ph: 15, name: "100∠15° V" }], ["A", [0, 0], [0, 1], "i"], ["W", [0, 1], [0, 2]], ["I", [0, 2], [1, 2], 4, "Net", { ph: -105, name: "4 sin(ωt − 15°) A" }], ["W", [1, 0], [1, 2]], ["VM", [0, 1], "g", "v", { at: [-0.62, 1.2], nodisp: true }], ["PQ", "v", "i", "PQ", { at: [-1.1, 2.1] }]]),
    exp: { PQ: [-100, 173.205] } }];
  X["c1-power-3"] = [{ t: ["مثال 10.3: 625 V على 50 Ω", "Example 10.3: 625 V across 50 Ω"],
    txt: [["Vrms = 625/√2 = 441.9 V وIrms = 8.84 A، فـ P = Vrms²/R = 3906.25 W. بلوكات RMS وPower تعطي نفس الأرقام.", "Vrms = 625/√2 = 441.9 V and Irms = 8.84 A, so P = Vrms²/R = 3906.25 W. The RMS and Power blocks give the same numbers."]],
    ex: pqx([["V", [0, 0], [1, 0], 625, "Vs", { ph: 0, name: "625 V peak" }], ["A", [0, 0], [0, 1], "i", { rms: true }], ["R", [0, 1], [1, 1], 50, "R", { name: "50 Ω" }], ["W", [1, 0], [1, 1]], ["VM", [0, 1], "g", "v", { at: [0.35, 1.6], rms: true }], ["PQ", "v", "i", "PQ", { at: [1.3, 0] }]]),
    exp: { i: 625 / 50 / S2, v: 625 / S2, PQ: [3906.25, 0] } }];
  X["c1-power-4"] = [{ t: ["مثال 10.4: حمل 8 kW بمعامل قدرة 0.8 متأخر", "Example 10.4: an 8 kW load at 0.8 lagging"],
    txt: [["على 240 V rms: |S| = 10 kVA، وQ = 6 kvar، والتيار 41.67 A، والممانعة Z = 4.608 + j3.456 Ω (عند 60 Hz: 9.167 mH).", "At 240 V rms: |S| = 10 kVA, Q = 6 kvar, the current is 41.67 A, and Z = 4.608 + j3.456 Ω (at 60 Hz: 9.167 mH)."]],
    ex: pqx([["V", [0, 0], [1, 0], 240 * S2, "Vs", { ph: 0, name: "240 V rms" }], ["A", [0, 0], [0, 1], "i", { rms: true }], ["Z", [0, 1], [1, 1], [4.608, 3.456], "Z", { name: "4.608 + j3.456 Ω" }], ["W", [1, 0], [1, 1]], ["VM", [0, 1], "g", "v", { at: [-0.62, 1.2], nodisp: true }], ["PQ", "v", "i", "PQ", { at: [1.3, 0.2] }]]),
    exp: { i: 8000 / 240 / 0.8, PQ: [8000, 6000] } }];
  X["c1-power-5"] = [{ t: ["مثال 10.5: الحمل والخط والمصدر", "Example 10.5: load, line and source"],
    txt: [["250 V rms عبر خط 1 + j4 إلى حمل 39 + j26: IL = 5 A rms، وقدرة الحمل 975 + j650 VA، والخط يأخذ 25 + j100 VA.", "250 V rms through a 1 + j4 line into a 39 + j26 load: IL = 5 A rms, the load takes 975 + j650 VA and the line 25 + j100 VA."]],
    ex: pqx([["V", [0, 0], [1, 0], 250 * S2, "Vs", { ph: 0, name: "250 V rms" }], ["A", [0, 0], [0, 1], "iL", { rms: true }], ["Z", [0, 1], [0, 2], [1, 4], "Zline", { name: "line 1 + j4" }], ["Z", [0, 2], [1, 2], [39, 26], "Zload", { name: "load 39 + j26" }], ["W", [1, 0], [1, 2]], ["VM", [0, 2], "g", "vL", { at: [0.5, 2.55], nodisp: true }], ["PQ", "vL", "iL", "PQ", { at: [1.35, 1.2], dn: "load P (W)  Q (var)" }]]),
    exp: { iL: 5, PQ: [975, 650] } }];
  X["c1-power-6"] = [{ t: ["مثال 10.8: أقصى قدرة بالممانعات", "Example 10.8: maximum power with impedances"],
    txt: [["الحمل المطابق ZL = ZTh* = 5.76 + j1.68 Ω يأخذ أكبر قدرة: Pmax = |VTh|²/(8 RL) = 8 W (VTh = 19.2 V قيمة عظمى). الدائرة بعد تحويل المصدرين: 16∠0° مع 4 + j3، و−j6 بين a وb.", "The matched load ZL = ZTh* = 5.76 + j1.68 Ω takes the most power: Pmax = |VTh|²/(8 RL) = 8 W (VTh = 19.2 V peak). The circuit after the two source transformations: 16∠0° with 4 + j3, and −j6 between a and b."]],
    ex: { mode: "time", ac: true, f: W1K, stop: "0.05", Ts: "1e-6", gnd: [1, 0], el: [["V", [0, 0], [1, 0], 16, "Vs", { ph: 0, name: "16∠0° V" }], ["Z", [0, 0], [0, 1], [4, 3], "Z1", { name: "4 + j3" }], ["Z", [0, 1], [1, 1], [0, -6], "Z2", { name: "−j6" }], ["A", [0, 1], [0, 2], "iL"], ["Z", [0, 2], [1, 2], [5.76, 1.68], "ZL", { name: "ZL = 5.76 + j1.68" }], ["W", [1, 0], [1, 2]], ["VM", [0, 2], "g", "vL", { at: [0.5, 2.55], nodisp: true }], ["PQ", "vL", "iL", "PQ", { at: [1.4, 1.2], dn: "load P (W)  Q (var)" }]] },
    exp: { PQ: [8, 8 * 1.68 / 5.76] } }];
  var L106 = [["V", [0, 0], [1, 0], 250 * S2, "Vs", { ph: 0, name: "250 V rms" }], ["A", [0, 0], [0, 1], "is", { rms: true }], ["Z", [0, 1], [1, 1], [5, -3.75], "Z1", { name: "load 1: 5 − j3.75" }], ["W", [0, 1], [0, 2]], ["Z", [0, 2], [1, 2], [1.875, 2.5], "Z2", { name: "load 2: 1.875 + j2.5" }], ["W", [1, 0], [1, 1]], ["W", [1, 1], [1, 2]], ["VM", [0, 0], "g", "v", { at: [-0.62, 0.3], nodisp: true }], ["PQ", "v", "is", "PQ", { at: [1.4, 0.3] }]];
  X["c1-power-7"] = [{ t: ["مثال 10.6: حملان على 250 V", "Example 10.6: two loads on 250 V"],
    txt: [["الحمل 1: 8 kW بمعامل 0.8 متقدم (5 − j3.75 Ω)، والحمل 2: 20 kVA بمعامل 0.6 متأخر (1.875 + j2.5 Ω). المجموع 20 kW + j10 kvar، والتيار 89.44 A.", "Load 1: 8 kW at 0.8 leading (5 − j3.75 Ω); load 2: 20 kVA at 0.6 lagging (1.875 + j2.5 Ω). Together 20 kW + j10 kvar, and the current is 89.44 A."]],
    ex: pqx(L106), exp: { is: 89.4427, PQ: [20000, 10000] } },
    { t: ["مكثف التصحيح 424.4 µF", "The 424.4 µF correction capacitor"],
      txt: [["مكثف Q = −10 kvar (X = −6.25 Ω، C = 424.4 µF عند 60 Hz) يلغي Q: يبقى 20 kW والتيار ينزل إلى 80 A، وخسارة خط 0.05 Ω تنزل من 400 W إلى 320 W.", "A Q = −10 kvar capacitor (X = −6.25 Ω, C = 424.4 µF at 60 Hz) cancels Q: 20 kW remain, the current falls to 80 A, and the loss in a 0.05 Ω line drops from 400 W to 320 W."]],
      ex: pqx(L106.concat([["W", [0, 2], [0, 3]], ["C", [0, 3], [1, 3], 424.41e-6, "Cc", { name: "C = 424.4 µF" }], ["W", [1, 2], [1, 3]]])), exp: { is: 80, PQ: [20000, 0] } }];
})();
