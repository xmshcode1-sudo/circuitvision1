/* CircuitVision — the lessons of "Simulink · Specialized Power Systems" (simulink.html): for every lesson the finished model,
   the steps that build it (which blocks come in, which dialog is set, when it runs), the explanation in Arabic and English,
   the table "theory vs simulation" (checked by tests/simulink.test.js), and the hands-on task with its automatic check. */
(function () {
  "use strict";
  var root = typeof window !== "undefined" ? window : global;
  var CV = root.CV = root.CV || {}, SL = CV.sl = CV.sl || {};
  function b(id, t, x, y, p, o) { o = o || {}; return { id: id, t: t, x: x, y: y, p: p || {}, r: o.r || 0, name: o.name }; }
  function ln(a, c, via, dot) { return via || dot ? { a: a, b: c, via: via, dot: dot } : [a, c]; }
  function pg(Ts, x, y) { return b("pg", "powergui", x === undefined ? 20 : x, y === undefined ? -50 : y, { type: "Discrete", Ts: Ts }); }
  var W60 = 2 * Math.PI * 60, SQ2 = Math.sqrt(2), SQ3 = Math.sqrt(3);
  /* complex numbers for the theory */
  function cx(re, im) { return { re: re, im: im || 0 }; }
  function cadd(a, c) { return cx(a.re + c.re, a.im + c.im); }
  function cmul(a, c) { return cx(a.re * c.re - a.im * c.im, a.re * c.im + a.im * c.re); }
  function cdiv(a, c) { var d = c.re * c.re + c.im * c.im; return cx((a.re * c.re + a.im * c.im) / d, (a.im * c.re - a.re * c.im) / d); }
  function cabs(a) { return Math.hypot(a.re, a.im); }
  function par(a, c) { return cdiv(cmul(a, c), cadd(a, c)); }
  /* checks of a student's model */
  function count(M, t) { return M.blocks.filter(function (B) { return B.t === t; }).length; }
  function displays(res, M) { var out = []; M.blocks.forEach(function (B) { if (B.t === "Display" && res.displays[B.id]) out.push(res.displays[B.id]); }); return out; }
  function shows(res, M, v, tol) { tol = tol || 0.01; return displays(res, M).some(function (d) { return d.some(function (x) { return Math.abs(x - v) <= tol * Math.max(1, Math.abs(v)); }); }); }
  function showsIn(res, M, a, c) { return displays(res, M).some(function (d) { return d.some(function (x) { return x >= a && x <= c; }); }); }
  function need(M, list) { return list.map(function (t) { var d = SL.blocks[t]; return { ok: count(M, t) > 0, l: ["في النموذج بلوك " + d.n, "The model has a " + d.n + " block"] }; }); }
  function pfOf(res, M) { var r = null; displays(res, M).forEach(function (d) { if (d.length === 2 && d[0] > 0) r = d[0] / Math.hypot(d[0], d[1]); }); return r; }
  SL.taskHelpers = { count: count, shows: shows, showsIn: showsIn, need: need, displays: displays };

  function setP(M, id, k, v) { M.blocks.forEach(function (B) { if (B.id === id) B.p[k] = v; }); }
  var L = [];
  /* ======================= Chapter 1 ======================= */
  L.push({ id: "sl-1", ch: 0, ar: "أول نموذج: قانون أوم في Specialized Power Systems", en: "Your first model: Ohm's law in Specialized Power Systems",
    sum: ["نفتح Simulink، نتعرف على Library Browser، ونبني أول دائرة: مصدر 12 V ومقاومة 4 Ω، ونقيس التيار والجهد.", "Open Simulink, meet the Library Browser, and build a first circuit: a 12 V source and a 4 Ω resistor, measuring the current and the voltage."],
    goals: [["فتح نموذج جديد ومكتبة Specialized Power Systems", "Open a new model and the Specialized Power Systems library"], ["الفرق بين الخطوط الكهربائية وخطوط الإشارة", "Electrical lines versus signal lines"], ["دور powergui والأرضي Ground", "What powergui and Ground do"], ["القياس بـ Voltage/Current Measurement والعرض بـ Display", "Measure with Voltage/Current Measurement and show with Display"]],
    model: { stop: "0.01", blocks: [pg("1e-5"), b("V", "DCV", 40, 100, { A: "12" }), b("I", "CMeas", 110, 54), b("R", "SeriesRLC", 200, 70, { type: "R", R: "4" }, { r: 90, name: "R = 4 Ω" }),
      b("G1", "Ground", 45, 172), b("G2", "Ground", 202, 152), b("VM", "VMeas", 270, 80), b("D1", "Display", 180, 4, {}, { name: "Current (A)" }), b("D2", "Display", 334, 87, {}, { name: "Voltage (V)" })],
      lines: [ln("V:+", "I:+"), ln("I:-", "R:1", [[212, 70]]), ln("R:2", "G2:g"), ln("V:-", "G1:g"), ln("VM:+", "R:1", [[250, 90], [250, 70]]), ln("VM:-", "R:2", [[250, 110], [250, 130]]), ln("I:i", "D1:i1"), ln("VM:v", "D2:i1")] },
    steps: [
      { t: ["افتح Simulink ونموذجًا فارغًا", "Open Simulink and a blank model"], env: "start",
        txt: [["من نافذة الأوامر في MATLAB اكتب simulink واضغط Enter، ثم اختر Blank Model. تفتح لك صفحة بيضاء هي النموذج.", "In the MATLAB Command Window type simulink and press Enter, then choose Blank Model. The white page that opens is your model."],
          ["احفظه أول شيء (Ctrl+S) باسم بدون مسافات مثل ohm_law.slx.", "Save it first (Ctrl+S) with a name without spaces, such as ohm_law.slx."]] },
      { t: ["Library Browser ومكتبة Specialized Power Systems", "The Library Browser and Specialized Power Systems"], env: "lib", lib: "DCV",
        txt: [["اضغط زر Library Browser في الشريط. البلوكات الكهربائية في Simscape › Electrical › Specialized Power Systems، وأسرع طريقة أن تكتب اسم البلوك في خانة البحث.", "Click Library Browser on the toolbar. The electrical blocks are in Simscape › Electrical › Specialized Power Systems, and the fastest way is to type the block's name in the search box."],
          ["أسماء المجلدات تغيّرت قليلًا بين إصدارات MATLAB، لكن أسماء البلوكات نفسها ثابتة، فالبحث بالاسم يوصلك دائمًا.", "Folder names changed a little between MATLAB releases, but the block names stayed the same, so searching by name always finds them."]] },
      { t: ["المصدر والمقاومة", "The source and the resistor"], add: ["V", "R"], dlg: "R",
        txt: [["اسحب DC Voltage Source واكتب Amplitude = 12. ثم اسحب Series RLC Branch، واختر Branch type = R، واكتب Resistance = 4.", "Drag in a DC Voltage Source and set Amplitude = 12. Then drag in a Series RLC Branch, set Branch type = R and Resistance = 4."],
          ["لاحظ: لا يوجد بلوك اسمه Resistor في هذه المكتبة؛ المقاومة والملف والمكثف كلها من Series RLC Branch بتغيير Branch type.", "Note: there is no Resistor block in this library; R, L and C all come from the Series RLC Branch by changing Branch type."],
          ["لتدوير البلوك حدده واضغط Ctrl+R.", "To turn a block, select it and press Ctrl+R."]] },
      { t: ["أميتر وأرضي", "An ammeter and ground"], add: ["I", "G1", "G2"],
        txt: [["Current Measurement يوصل على التوالي مثل الأميتر: التيار الداخل من + والخارج من − هو قيمة الإشارة i.", "Current Measurement goes in series like an ammeter: the current entering + and leaving − is the value of signal i."],
          ["كل دائرة تحتاج مرجعًا للجهد، فنضع Ground. وكل بلوك Ground هو نفس العقدة، فيمكن وضع أكثر من واحد لتبسيط الرسم.", "Every circuit needs a voltage reference, so we add Ground. Every Ground block is the same node, so you can use several to keep the drawing tidy."],
          ["التوصيل الكهربائي: اسحب من منفذ إلى منفذ. الخط الكهربائي ليس له سهم لأن التيار يمر في الاتجاهين.", "Electrical wiring: drag from port to port. An electrical line has no arrow, because current can flow either way."]] },
      { t: ["فولتميتر وشاشات العرض", "A voltmeter and displays"], add: ["VM", "D1", "D2"],
        txt: [["Voltage Measurement يوصل على التوازي مع المقاومة ويطلع إشارة v = v(+) − v(−).", "Voltage Measurement goes in parallel with the resistor and outputs v = v(+) − v(−)."],
          ["مخرج أي بلوك قياس هو إشارة Simulink (خط بسهم)، فلا توصله بالدائرة؛ وصّله بـ Display من مكتبة Simulink › Sinks.", "The output of a measurement block is a Simulink signal (a line with an arrow), so it does not go into the circuit; connect it to a Display from Simulink › Sinks."]] },
      { t: ["powergui ثم التشغيل", "powergui, then run"], add: ["pg"], dlg: "pg", run: true,
        txt: [["بدون powergui يرفض Simulink تشغيل النموذج. ضعه في أي مكان، واختر Simulation type = Discrete وSample time = 1e-5.", "Without powergui Simulink refuses to run the model. Put it anywhere, choose Simulation type = Discrete and Sample time = 1e-5."],
          ["اكتب Stop Time = 0.01 في الشريط ثم اضغط Run. تظهر النتيجة: I = 12 / 4 = 3 A، والجهد على المقاومة 12 V.", "Set Stop Time = 0.01 on the toolbar and press Run. The result: I = 12 / 4 = 3 A, and 12 V across the resistor."]] }],
    theory: [{ l: ["التيار I = V/R", "Current I = V/R"], th: 3, u: "A", sim: function (r) { return r.disp("D1"); } }, { l: ["جهد المقاومة", "Voltage across R"], th: 12, u: "V", sim: function (r) { return r.disp("D2"); } }],
    task: { start: "parts", parts: ["powergui", "DCV", "SeriesRLC", "CMeas", "VMeas", "Ground", "Display", "Display"],
      sol: function (M) { setP(M, "V", "A", "24"); setP(M, "R", "R", "6"); },
      txt: [["ابنِ الدائرة نفسها لكن بمصدر 24 V ومقاومة 6 Ω، واعرض التيار والجهد على Display.", "Build the same circuit with a 24 V source and a 6 Ω resistor, and show the current and the voltage on Displays."], ["توقّع الجواب قبل التشغيل: كم أمبير؟", "Predict the answer before you run it: how many amps?"]],
      ask: [{ l: ["التيار المتوقع (A)", "Expected current (A)"], ans: 4, tol: 0.01 }],
      check: function (res, M) { return need(M, ["powergui", "DCV", "SeriesRLC", "CMeas", "Ground"]).concat([{ ok: shows(res, M, 4), l: ["Display يعرض التيار 4 A", "A Display shows the current, 4 A"] }, { ok: shows(res, M, 24), l: ["Display يعرض الجهد 24 V", "A Display shows the voltage, 24 V"] }]); } } });

  L.push({ id: "sl-2", ch: 0, ar: "القياس والـ Scope: دائرة توالي-توازي", en: "Measuring and the Scope: a series-parallel circuit",
    sum: ["دائرة 24 V فيها R1 على التوالي مع R2 ∥ R3، يغلقها قاطع عند 20 ms. نقيس بأكثر من بلوك ونرسم على Scope.", "A 24 V circuit with R1 in series with R2 ∥ R3, closed by a breaker at 20 ms. We measure in several places and plot on a Scope."],
    goals: [["Breaker وأزمنة التشغيل", "The Breaker and its switching times"], ["Scope بأكثر من منفذ", "A Scope with several input ports"], ["التحقق من قانون مقسم التيار", "Checking the current-divider rule"]],
    model: { stop: "0.05", blocks: [pg("1e-5"), b("V", "DCV", 30, 110, { A: "24" }), b("Br", "Breaker", 80, 58, { times: "[0.02]", init: "0", Rs: "inf" }), b("I1", "CMeas", 160, 64, {}, { name: "I total" }), b("R1", "SeriesRLC", 230, 68, { type: "R", R: "2" }, { name: "R1 = 2 Ω" }),
      b("I2", "CMeas", 334, 98, {}, { r: 90, name: "I2" }), b("R2", "SeriesRLC", 338, 160, { type: "R", R: "6" }, { r: 90, name: "R2 = 6 Ω" }), b("R3", "SeriesRLC", 438, 110, { type: "R", R: "3" }, { r: 90, name: "R3 = 3 Ω" }),
      b("G1", "Ground", 35, 182), b("G2", "Ground", 340, 238), b("G3", "Ground", 440, 238), b("VM", "VMeas", 500, 120, {}, { name: "Vout" }),
      b("D1", "Display", 210, 0, {}, { name: "I total (A)" }), b("D2", "Display", 400, 60, {}, { name: "I2 (A)" }), b("D3", "Display", 590, 150, {}, { name: "Vout (V)" }), b("S", "Scope", 600, 60, { n: "2" })],
      lines: [ln("V:+", "Br:1"), ln("Br:2", "I1:+"), ln("I1:-", "R1:1"), ln("R1:2", "I2:+", [[350, 80]]), ln("I2:-", "R2:1"), ln("R1:2", "R3:1", [[450, 80]], [350, 80]), ln("R2:2", "G2:g"), ln("R3:2", "G3:g"), ln("V:-", "G1:g"),
        ln("VM:+", "R3:1", [[480, 130], [480, 80]], [450, 80]), ln("VM:-", "R3:2", [[480, 150], [480, 200], [450, 200]], [450, 200]), ln("I1:i", "D1:i1"), ln("I2:i", "D2:i1"), ln("VM:v", "D3:i1"), ln("VM:v", "S:i1", [[570, 140], [570, 71]], [570, 140]), ln("I1:i", "S:i2", [[180, 40], [585, 40], [585, 83]], [180, 13])] },
    steps: [
      { t: ["الدائرة", "The circuit"], add: ["V", "R1", "R2", "R3", "G1", "G2", "G3"],
        txt: [["مصدر 24 V، ثم R1 = 2 Ω على التوالي مع مجموعة R2 = 6 Ω ∥ R3 = 3 Ω. المكافئ: 6 ∥ 3 = 2 Ω، فالكلية 4 Ω.", "A 24 V source, then R1 = 2 Ω in series with R2 = 6 Ω ∥ R3 = 3 Ω. Equivalent: 6 ∥ 3 = 2 Ω, so 4 Ω in total."],
          ["التفرع في Simulink: ابدأ سحب خط من منتصف خط موجود (أو من نفس المنفذ) فيظهر تفرع بنقطة سوداء.", "Branching in Simulink: start a line from the middle of an existing line (or from the same port) and a junction dot appears."]] },
      { t: ["القاطع Breaker", "The Breaker"], add: ["Br"], dlg: "Br",
        txt: [["Breaker يبدأ مفتوحًا (Initial status = 0)، ويغيّر حالته عند كل زمن في Switching times. كتبنا [0.02] فيُغلق عند 20 ms ويبقى مغلقًا.", "The Breaker starts open (Initial status = 0) and changes state at each time in Switching times. We wrote [0.02], so it closes at 20 ms and stays closed."],
          ["Snubber هو مقاومة ومكثف على التوازي مع القاطع. Rs = inf يلغيه، فيكون القاطع المفتوح دائرة مفتوحة تمامًا.", "The snubber is a resistor and capacitor across the breaker. Rs = inf removes it, so the open breaker is a true open circuit."]] },
      { t: ["أميتران وفولتميتر", "Two ammeters and a voltmeter"], add: ["I1", "I2", "VM", "D1", "D2", "D3"],
        txt: [["I total على التوالي بعد القاطع، وI2 على التوالي مع R2 فقط. Vout على التوازي مع R3.", "I total in series after the breaker, and I2 in series with R2 only. Vout across R3."]] },
      { t: ["Scope بمنفذين", "A two-port Scope"], add: ["S"], dlg: "S",
        txt: [["من إعدادات الـ Scope اجعل Number of input ports = 2، فيصير لكل إشارة محاورها: الأول Vout والثاني I total.", "In the Scope settings make Number of input ports = 2, so each signal gets its own axes: the first is Vout, the second I total."],
          ["نقدر نوصّل نفس الإشارة بأكثر من بلوك: من مخرج VM:v خط للـ Display وخط للـ Scope.", "One signal can feed several blocks: from VM's v output, one line to the Display and one to the Scope."]] },
      { t: ["التشغيل وقراءة النتائج", "Run and read the results"], add: ["pg"], run: true, scope: "S", labels: [["Vout"], ["I total"]],
        txt: [["قبل 20 ms القاطع مفتوح: كل شيء صفر. بعده: I = 24 / 4 = 6 A، وVout = 6 × 2 = 12 V.", "Before 20 ms the breaker is open: everything is zero. After it: I = 24 / 4 = 6 A and Vout = 6 × 2 = 12 V."],
          ["مقسم التيار: I2 = I × R3/(R2 + R3) = 6 × 3/9 = 2 A، والباقي 4 A في R3. افتح الـ Scope بالنقر المزدوج عليه.", "Current divider: I2 = I × R3/(R2 + R3) = 6 × 3/9 = 2 A, and the other 4 A go through R3. Double-click the Scope to open it."]] }],
    theory: [{ l: ["التيار الكلي", "Total current"], th: 6, u: "A", sim: function (r) { return r.disp("D1"); } }, { l: ["Vout", "Vout"], th: 12, u: "V", sim: function (r) { return r.disp("D3"); } }, { l: ["I2 (مقسم التيار)", "I2 (current divider)"], th: 2, u: "A", sim: function (r) { return r.disp("D2"); } }, { l: ["Vout قبل إغلاق القاطع (t = 10 ms)", "Vout before the breaker closes (t = 10 ms)"], th: 0, u: "V", tol: 0.01, abs: true, sim: function (r) { return r.at("S", 0, 0, 0.01); } }],
    task: { start: "ref", sol: function (M) { setP(M, "R3", "R", "1.2"); },
      txt: [["عدّل R3 حتى يصير Vout = 8 V بالضبط (R1 وR2 كما هما).", "Change R3 so that Vout = 8 V exactly (R1 and R2 stay as they are)."], ["تلميح: 24·Rp/(2 + Rp) = 8 يعني Rp = 1 Ω، ثم 6 ∥ R3 = 1.", "Hint: 24·Rp/(2 + Rp) = 8 gives Rp = 1 Ω, then 6 ∥ R3 = 1."]],
      ask: [{ l: ["R3 (Ω)", "R3 (Ω)"], ans: 1.2, tol: 0.01 }],
      check: function (res, M) { return [{ ok: shows(res, M, 8, 0.005), l: ["Display يعرض Vout = 8 V", "A Display shows Vout = 8 V"] }, { ok: shows(res, M, 8, 0.01) && shows(res, M, 8 / 6, 0.01), l: ["I2 = 8/6 = 1.33 A على Display", "I2 = 8/6 = 1.33 A on a Display"] }]; } } });

  L.push({ id: "sl-3", ch: 0, ar: "powergui وزمن العينة: التيار المتردد وقيمة RMS", en: "powergui and the sample time: AC and the RMS value",
    sum: ["مصدر متردد 120 V RMS على مقاومة 100 Ω: نشوف أنواع المحاكاة في powergui، وماذا يحدث إذا كبّرنا Ts، ونقيس RMS.", "A 120 V RMS AC source across 100 Ω: the simulation types in powergui, what happens when Ts is too large, and measuring RMS."],
    goals: [["Continuous وDiscrete وPhasor", "Continuous, Discrete and Phasor"], ["اختيار Sample time المناسب", "Choosing a suitable sample time"], ["Peak amplitude مقابل RMS، وبلوك RMS", "Peak amplitude versus RMS, and the RMS block"]],
    model: { stop: "0.1", blocks: [pg("1e-5"), b("V", "ACV", 40, 100, { A: "120*sqrt(2)", f: "60" }, { name: "AC Voltage Source\n120 V rms, 60 Hz" }), b("I", "CMeas", 110, 54), b("R", "SeriesRLC", 200, 70, { type: "R", R: "100" }, { r: 90, name: "R = 100 Ω" }),
      b("G1", "Ground", 50, 186), b("G2", "Ground", 202, 152), b("VM", "VMeas", 270, 80), b("RMS1", "RMS", 330, 85, { F: "60" }, { name: "RMS" }), b("RMS2", "RMS", 180, -10, { F: "60" }, { name: "RMS1" }),
      b("D1", "Display", 400, 87, {}, { name: "V rms" }), b("D2", "Display", 250, -8, {}, { name: "I rms" }), b("S", "Scope", 400, 140, { n: "2" })],
      lines: [ln("V:+", "I:+"), ln("I:-", "R:1", [[212, 70]]), ln("R:2", "G2:g"), ln("V:-", "G1:g"), ln("VM:+", "R:1", [[250, 90], [250, 70]]), ln("VM:-", "R:2", [[250, 110], [250, 130]]), ln("VM:v", "RMS1:i1"), ln("RMS1:o1", "D1:i1"),
        ln("I:i", "RMS2:i1", [[130, 5]]), ln("RMS2:o1", "D2:i1"), ln("VM:v", "S:i1", [[316, 100], [316, 151.3]], [316, 100]), ln("I:i", "S:i2", [[130, 30], [160, 30], [160, 180], [380, 180], [380, 162.7]], [130, 30])] },
    steps: [
      { t: ["أنواع المحاكاة في powergui", "The simulation types in powergui"], add: ["pg"], dlg: "pg",
        txt: [["Continuous: حل متغير الخطوة، دقيق ومناسب للدوائر الخطية الصغيرة. Discrete: الدائرة تُحل كل Ts ثانية، وهو الأنسب مع الإلكترونيات والمفاتيح.", "Continuous: a variable-step solution, accurate for small linear circuits. Discrete: the circuit is solved every Ts seconds, best with electronics and switches."],
          ["Phasor: يحسب المقادير والزوايا عند تردد واحد فقط بدون الموجة الزمنية، سريع جدًا للشبكات الكبيرة. معمل المنصة يدعم Continuous وDiscrete.", "Phasor: only magnitudes and angles at one frequency, without the time waveform, very fast for large grids. The platform's lab runs Continuous and Discrete."], ["في معمل المنصة تبدأ الدائرة الخطية من حالتها المستقرة عند t = 0 (كأن المصادر المترددة شغالة من زمان)، والمفاتيح على حالتها الابتدائية.", "In the platform's lab the linear circuit starts in its steady state at t = 0 (as if the AC sources had been on for a long time), with every switch in its initial state."]] },
      { t: ["مصدر متردد: Peak وليس RMS", "An AC source: peak, not RMS"], add: ["V", "I", "R", "G1", "G2"], dlg: "V",
        txt: [["AC Voltage Source يأخذ القيمة العظمى. لجهد 120 V RMS نكتب 120*sqrt(2) = 169.7، ويمكن كتابة التعبير مباشرة في الخانة.", "The AC Voltage Source takes the peak value. For 120 V RMS write 120*sqrt(2) = 169.7; you can type the expression straight into the field."],
          ["التردد 60 Hz والطور 0. الجهد إذن v(t) = 169.7·sin(2π·60·t).", "Frequency 60 Hz, phase 0. So v(t) = 169.7·sin(2π·60·t)."]] },
      { t: ["بلوك RMS", "The RMS block"], add: ["VM", "RMS1", "RMS2", "D1", "D2", "S"], dlg: "RMS1",
        txt: [["RMS من Control & Measurements يحسب القيمة الفعالة على نافذة دورة كاملة، فلازم نكتب له التردد الأساسي 60 Hz.", "RMS from Control & Measurements computes the effective value over a window of one full cycle, so it needs the fundamental frequency, 60 Hz."],
          ["أول دورة (16.7 ms) يطلع القيمة الابتدائية لأن النافذة ما امتلأت بعد.", "During the first cycle (16.7 ms) it outputs the initial value, because the window is not full yet."]] },
      { t: ["التشغيل بـ Ts = 1e-5", "Run with Ts = 1e-5"], run: true, scope: "S", labels: [["v (V)"], ["i (A)"]], xlim: [0, 0.05],
        txt: [["Vrms = 120 V وIrms = 120/100 = 1.2 A. الموجة ناعمة لأن عندنا 1667 نقطة في كل دورة.", "Vrms = 120 V and Irms = 120/100 = 1.2 A. The wave is smooth: 1667 points per cycle."]] },
      { t: ["ماذا لو كبّرنا Ts؟", "What if Ts is too large?"], run: true, scope: "S", labels: [["v (V)"], ["i (A)"]], xlim: [0, 0.05], mod: function (M) { M.blocks.forEach(function (B) { if (B.t === "powergui") B.p.Ts = "1e-3"; }); }, modNote: ["Ts = 1e-3", "Ts = 1e-3"],
        txt: [["مع Ts = 1e-3 تصير 16 نقطة فقط في الدورة: الموجة متكسرة والـ RMS يبتعد. القاعدة العملية: 100 نقطة على الأقل في أسرع تغير في الدائرة.", "With Ts = 1e-3 there are only 16 points per cycle: the wave is jagged and the RMS drifts. Rule of thumb: at least 100 points across the fastest change in the circuit."],
          ["ومع إلكترونيات القدرة (تقطيع بآلاف الهرتز) نحتاج Ts بالميكروثانية.", "With power electronics (switching at thousands of hertz) Ts has to be in microseconds."]] }],
    theory: [{ l: ["Vrms", "Vrms"], th: 120, u: "V", sim: function (r) { return r.disp("D1"); } }, { l: ["Irms = Vrms/R", "Irms = Vrms/R"], th: 1.2, u: "A", sim: function (r) { return r.disp("D2"); } }, { l: ["القيمة العظمى للجهد", "Peak voltage"], th: 120 * SQ2, u: "V", sim: function (r) { return r.range("S", 0, 0, 0.03, 0.05, "max"); } }],
    task: { start: "ref", sol: function (M) { setP(M, "V", "A", "230*sqrt(2)"); setP(M, "V", "f", "50"); setP(M, "R", "R", "46"); setP(M, "RMS1", "F", "50"); setP(M, "RMS2", "F", "50"); },
      txt: [["حوّل الدائرة لشبكة 230 V RMS بتردد 50 Hz مع R = 46 Ω، وخلّ Display يعرض Irms صحيحًا.", "Convert the circuit to a 230 V RMS, 50 Hz grid with R = 46 Ω, and make a Display show the correct Irms."], ["لا تنسَ: بلوكات RMS لازم تعرف أن التردد صار 50 Hz.", "Don't forget: the RMS blocks must know the frequency is now 50 Hz."]],
      ask: [{ l: ["Irms (A)", "Irms (A)"], ans: 5, tol: 0.01 }],
      check: function (res, M) { var ok50 = M.blocks.filter(function (B) { return B.t === "RMS"; }).every(function (B) { return SL.evalExpr(B.p.F === undefined ? "60" : B.p.F) === 50; }); return [{ ok: shows(res, M, 5, 0.01), l: ["Display يعرض Irms = 5 A", "A Display shows Irms = 5 A"] }, { ok: shows(res, M, 230, 0.01), l: ["Display يعرض Vrms = 230 V", "A Display shows Vrms = 230 V"] }, { ok: ok50, l: ["بلوكات RMS على 50 Hz", "The RMS blocks are set to 50 Hz"] }]; } } });

  /* ======================= Chapter 2 ======================= */
  var RCm = { stop: "0.61", blocks: [pg("1e-5"), b("V", "DCV", 30, 100, { A: "10" }), b("Br", "Breaker", 80, 48, { times: "[0.01]", init: "0", Rs: "inf" }), b("I", "CMeas", 160, 54), b("R", "SeriesRLC", 230, 58, { type: "R", R: "1e3" }, { name: "R = 1 kΩ" }),
    b("C", "SeriesRLC", 318, 90, { type: "C", C: "100e-6" }, { r: 90, name: "C = 100 µF" }), b("G1", "Ground", 35, 172), b("G2", "Ground", 320, 172), b("VM", "VMeas", 390, 90, {}, { name: "Vc" }), b("S", "Scope", 470, 40, { n: "2" })],
    lines: [ln("V:+", "Br:1"), ln("Br:2", "I:+"), ln("I:-", "R:1"), ln("R:2", "C:1", [[330, 70]]), ln("C:2", "G2:g"), ln("V:-", "G1:g"), ln("VM:+", "C:1", [[370, 100], [370, 70]]), ln("VM:-", "C:2", [[370, 120], [370, 156], [330, 156]], [330, 156]), ln("VM:v", "S:i1", [[440, 110], [440, 51.3]]), ln("I:i", "S:i2", [[180, 20], [455, 20], [455, 62.7]])] };
  L.push({ id: "sl-4", ch: 1, ar: "شحن المكثف: دائرة RC وثابت الزمن", en: "Charging a capacitor: the RC circuit and its time constant",
    sum: ["قاطع يوصل 10 V على R = 1 kΩ وC = 100 µF عند 10 ms. نقيس τ من المنحنى ونقارنه بـ RC.", "A breaker connects 10 V to R = 1 kΩ and C = 100 µF at 10 ms. We read τ from the curve and compare it with RC."],
    goals: [["مكثف من Series RLC Branch", "A capacitor from the Series RLC Branch"], ["قراءة القيم من الـ Scope", "Reading values off the Scope"], ["τ = RC و63.2%", "τ = RC and 63.2%"]],
    model: RCm,
    steps: [
      { t: ["الدائرة", "The circuit"], add: ["V", "Br", "I", "R", "C", "G1", "G2"], dlg: "C",
        txt: [["المكثف هو Series RLC Branch مع Branch type = C وCapacitance = 100e-6. القاطع يُغلق عند 0.01 s ليبدأ الشحن من صفر.", "The capacitor is a Series RLC Branch with Branch type = C and Capacitance = 100e-6. The breaker closes at 0.01 s so charging starts from zero."]] },
      { t: ["القياس على Scope", "Measuring on a Scope"], add: ["VM", "S"],
        txt: [["Vc على المنفذ الأول والتيار على الثاني. Stop time = 0.61 s يعني 6τ بعد إغلاق القاطع.", "Vc on the first port and the current on the second. Stop time = 0.61 s is 6τ after the breaker closes."]] },
      { t: ["النتيجة", "The result"], add: ["pg"], run: true, scope: "S", labels: [["Vc (V)"], ["i (A)"]],
        txt: [["τ = RC = 1000 × 100e-6 = 0.1 s. عند t = 0.01 + 0.1 = 0.11 s يكون Vc = 10(1 − e^−1) = 6.32 V.", "τ = RC = 1000 × 100e-6 = 0.1 s. At t = 0.01 + 0.1 = 0.11 s, Vc = 10(1 − e^−1) = 6.32 V."],
          ["التيار يقفز إلى 10/1000 = 10 mA ثم يتناقص أسيًا بنفس τ. بعد 5τ المكثف مشحون تقريبًا.", "The current jumps to 10/1000 = 10 mA, then decays with the same τ. After 5τ the capacitor is practically charged."],
          ["في Scope استعمل Cursor Measurements (أيقونة المسطرة) لقراءة القيمة عند أي زمن.", "In the Scope use Cursor Measurements (the ruler icon) to read the value at any time."]] }],
    theory: [{ l: ["Vc عند t = τ بعد الإغلاق", "Vc at t = τ after closing"], th: 10 * (1 - Math.exp(-1)), u: "V", sim: function (r) { return r.at("S", 0, 0, 0.11); } }, { l: ["التيار لحظة الإغلاق", "Current at the instant of closing"], th: 0.01, u: "A", sim: function (r) { return r.range("S", 1, 0, 0.005, 0.03, "max"); } }, { l: ["Vc بعد 5τ", "Vc after 5τ"], th: 10 * (1 - Math.exp(-5)), u: "V", sim: function (r) { return r.at("S", 0, 0, 0.51); } }],
    task: { start: "ref", sol: function (M) { setP(M, "C", "C", "20e-6"); M.stop = "0.15"; },
      txt: [["مع نفس R = 1 kΩ: اختر C بحيث يكون τ = 20 ms، وغيّر Stop time إلى 0.15 s. اقرأ Vc من الـ Scope عند t = 0.03 s.", "Keep R = 1 kΩ: choose C so that τ = 20 ms and set Stop time to 0.15 s. Read Vc off the Scope at t = 0.03 s."]],
      ask: [{ l: ["C (µF)", "C (µF)"], ans: 20, tol: 0.01 }, { l: ["Vc عند 0.03 s (V)", "Vc at 0.03 s (V)"], ans: 6.32, tol: 0.02 }],
      check: function (res, M) { var s = M.blocks.filter(function (B) { return B.t === "Scope"; })[0], v = null; try { v = res.at(s.id, 0, 0, 0.03); } catch (e) {} return [{ ok: v !== null && Math.abs(v - 6.32) < 0.15, l: ["في الـ Scope: Vc ≈ 6.32 V عند 0.03 s (τ = 20 ms)", "On the Scope: Vc ≈ 6.32 V at 0.03 s (τ = 20 ms)"] }]; } } });

  L.push({ id: "sl-5", ch: 1, ar: "الملف ودائرة RL: Ideal Switch يتحكم به Step", en: "The inductor and the RL circuit: an Ideal Switch driven by a Step",
    sum: ["12 V على R = 6 Ω وL = 0.3 H، والمفتاح المثالي يُغلق بإشارة Step عند 20 ms. التيار يرتفع إلى 2 A بثابت زمن L/R.", "12 V across R = 6 Ω and L = 0.3 H, the ideal switch closed by a Step at 20 ms. The current rises to 2 A with time constant L/R."],
    goals: [["التحكم بالدائرة بإشارة Simulink", "Controlling the circuit with a Simulink signal"], ["τ = L/R", "τ = L/R"], ["لماذا لا يقفز تيار الملف", "Why an inductor's current cannot jump"]],
    model: { stop: "0.32", blocks: [pg("1e-5"), b("V", "DCV", 30, 100, { A: "12" }), b("St", "Step", 70, -10, { time: "0.02", a: "0", b: "1" }), b("SW", "IdealSwitch", 80, 48), b("I", "CMeas", 160, 54), b("R", "SeriesRLC", 230, 58, { type: "R", R: "6" }, { name: "R = 6 Ω" }),
      b("Lb", "SeriesRLC", 318, 90, { type: "L", L: "0.3" }, { r: 90, name: "L = 0.3 H" }), b("G1", "Ground", 35, 172), b("G2", "Ground", 320, 172), b("VM", "VMeas", 390, 90, {}, { name: "VL" }), b("S", "Scope", 470, 40, { n: "2" }), b("D", "Display", 250, -10, {}, { name: "I final (A)" })],
      lines: [ln("V:+", "SW:1"), ln("St:o1", "SW:g"), ln("SW:2", "I:+"), ln("I:-", "R:1"), ln("R:2", "Lb:1", [[330, 70]]), ln("Lb:2", "G2:g"), ln("V:-", "G1:g"), ln("VM:+", "Lb:1", [[370, 100], [370, 70]]), ln("VM:-", "Lb:2", [[370, 120], [370, 156], [330, 156]], [330, 156]),
        ln("I:i", "S:i1", [[180, 25], [440, 25], [440, 51.3]], [180, 25]), ln("VM:v", "S:i2", [[455, 110], [455, 62.7]]), ln("I:i", "D:i1", [[180, 3]])] },
    steps: [
      { t: ["المفتاح المثالي وبوابته", "The Ideal Switch and its gate"], add: ["V", "St", "SW"], dlg: "St",
        txt: [["Ideal Switch يُغلق لما تكون إشارة g أكبر من صفر. نوصّل بها Step: صفر ثم 1 عند Step time = 0.02.", "The Ideal Switch closes while its signal g is above zero. We feed it a Step: 0, then 1 at Step time = 0.02."],
          ["هذا أول ربط بين عالمين: إشارة Simulink (سهم) تتحكم في عنصر كهربائي.", "This is the first link between the two worlds: a Simulink signal (an arrow) controls an electrical element."]] },
      { t: ["الملف", "The inductor"], add: ["I", "R", "Lb", "G1", "G2"], dlg: "Lb",
        txt: [["الملف من Series RLC Branch مع Branch type = L وInductance = 0.3.", "The inductor is a Series RLC Branch with Branch type = L and Inductance = 0.3."]] },
      { t: ["القياس", "Measuring"], add: ["VM", "S", "D"],
        txt: [["التيار على المنفذ الأول وجهد الملف على الثاني، وDisplay يعرض التيار النهائي.", "The current on the first port, the inductor voltage on the second, and a Display for the final current."]] },
      { t: ["النتيجة", "The result"], add: ["pg"], run: true, scope: "S", labels: [["i (A)"], ["vL (V)"]],
        txt: [["τ = L/R = 0.3/6 = 0.05 s، والتيار النهائي 12/6 = 2 A. عند t = 0.02 + 0.05 يكون التيار 2(1 − e^−1) = 1.26 A.", "τ = L/R = 0.3/6 = 0.05 s and the final current is 12/6 = 2 A. At t = 0.02 + 0.05 the current is 2(1 − e^−1) = 1.26 A."],
          ["جهد الملف يقفز لحظة الإغلاق إلى 12 V ثم يتناقص إلى الصفر: الملف يقاوم التغير في التيار، فالتيار لا يقفز أبدًا.", "The inductor voltage jumps to 12 V when the switch closes, then decays to zero: the inductor opposes changes in current, so its current never jumps."]] }],
    theory: [{ l: ["التيار عند t = τ بعد الإغلاق", "Current at t = τ after closing"], th: 2 * (1 - Math.exp(-1)), u: "A", sim: function (r) { return r.at("S", 0, 0, 0.07); } }, { l: ["التيار النهائي V/R", "Final current V/R"], th: 2, u: "A", sim: function (r) { return r.disp("D"); } }, { l: ["جهد الملف لحظة الإغلاق", "Inductor voltage when the switch closes"], th: 12, u: "V", sim: function (r) { return r.range("S", 1, 0, 0.015, 0.03, "max"); } }],
    task: { start: "ref", sol: function (M) { setP(M, "R", "R", "12"); },
      txt: [["غيّر المقاومة إلى 12 Ω. احسب τ والتيار النهائي، ثم شغّل وتأكد من Display.", "Change the resistor to 12 Ω. Work out τ and the final current, then run and check the Display."]],
      ask: [{ l: ["τ (ms)", "τ (ms)"], ans: 25, tol: 0.01 }, { l: ["التيار النهائي (A)", "Final current (A)"], ans: 1, tol: 0.01 }],
      check: function (res, M) { return [{ ok: shows(res, M, 1, 0.01), l: ["Display يعرض التيار النهائي 1 A", "A Display shows the final current, 1 A"] }]; } } });

  L.push({ id: "sl-6", ch: 1, ar: "دائرة RLC: الاستجابة تحت والحرجة وفوق التخميد", en: "The RLC circuit: underdamped, critically damped and overdamped",
    sum: ["10 V على R وL = 0.1 H وC = 100 µF. نغيّر R ونشوف التذبذب، ونحسب قمة الجهد وزمنها، والمقاومة الحرجة.", "10 V into R, L = 0.1 H and C = 100 µF. We change R to see the ringing, compute the peak and its time, and the critical resistance."],
    goals: [["Series RLC Branch كاملة", "A full Series RLC Branch"], ["α وω0 وωd", "α, ω0 and ωd"], ["المقاومة الحرجة 2√(L/C)", "The critical resistance 2√(L/C)"]],
    model: { stop: "0.15", blocks: [pg("1e-5"), b("V", "DCV", 30, 100, { A: "10" }), b("Br", "Breaker", 80, 48, { times: "[0.01]", init: "0", Rs: "inf" }), b("I", "CMeas", 160, 54), b("RL", "SeriesRLC", 230, 58, { type: "RL", R: "10", L: "0.1" }, { name: "R = 10 Ω, L = 0.1 H" }),
      b("C", "SeriesRLC", 338, 90, { type: "C", C: "100e-6" }, { r: 90, name: "C = 100 µF" }), b("G1", "Ground", 35, 172), b("G2", "Ground", 340, 172), b("VM", "VMeas", 410, 90, {}, { name: "Vc" }), b("S", "Scope", 490, 40, { n: "2" })],
      lines: [ln("V:+", "Br:1"), ln("Br:2", "I:+"), ln("I:-", "RL:1"), ln("RL:2", "C:1", [[350, 70]]), ln("C:2", "G2:g"), ln("V:-", "G1:g"), ln("VM:+", "C:1", [[390, 100], [390, 70]]), ln("VM:-", "C:2", [[390, 120], [390, 156], [350, 156]], [350, 156]), ln("VM:v", "S:i1", [[460, 110], [460, 51.3]]), ln("I:i", "S:i2", [[180, 20], [475, 20], [475, 62.7]])] },
    steps: [
      { t: ["الدائرة", "The circuit"], add: ["V", "Br", "I", "RL", "C", "G1", "G2", "VM", "S"], dlg: "RL",
        txt: [["فرع واحد بـ Branch type = RL يجمع المقاومة والملف، والمكثف فرع ثانٍ لأننا نقيس جهده.", "One branch with Branch type = RL holds the resistor and the inductor; the capacitor is its own branch because we measure its voltage."],
          ["α = R/(2L) = 50 s⁻¹ وω0 = 1/√(LC) = 316 rad/s. α أصغر من ω0، فالاستجابة تحت التخميد (تتذبذب).", "α = R/(2L) = 50 s⁻¹ and ω0 = 1/√(LC) = 316 rad/s. α is below ω0, so the response is underdamped (it rings)."]] },
      { t: ["تحت التخميد: R = 10 Ω", "Underdamped: R = 10 Ω"], add: ["pg"], run: true, scope: "S", labels: [["Vc (V)"], ["i (A)"]],
        txt: [["ωd = √(ω0² − α²) = 312 rad/s. القمة بعد π/ωd = 10.1 ms من الإغلاق، وقيمتها 10(1 + e^(−απ/ωd)) = 16.0 V.", "ωd = √(ω0² − α²) = 312 rad/s. The peak comes π/ωd = 10.1 ms after closing, at 10(1 + e^(−απ/ωd)) = 16.0 V."],
          ["جهد المكثف يتجاوز جهد المصدر! الطاقة تتبادل بين L وC والمقاومة تخمدها تدريجيًا.", "The capacitor voltage overshoots the source! Energy swings between L and C while the resistor damps it."]] },
      { t: ["حرج: R = 63.2 Ω", "Critical: R = 63.2 Ω"], run: true, scope: "S", labels: [["Vc (V)"], ["i (A)"]], mod: function (M) { M.blocks.forEach(function (B) { if (B.id === "RL") B.p.R = "2*sqrt(0.1/100e-6)"; }); }, modNote: ["R = 2*sqrt(L/C) = 63.2 Ω", "R = 2*sqrt(L/C) = 63.2 Ω"],
        txt: [["عند R = 2√(L/C) = 63.2 Ω يتساوى α وω0: أسرع وصول للقيمة النهائية بدون تجاوز.", "At R = 2√(L/C) = 63.2 Ω, α equals ω0: the fastest rise to the final value with no overshoot."]] },
      { t: ["فوق التخميد: R = 200 Ω", "Overdamped: R = 200 Ω"], run: true, scope: "S", labels: [["Vc (V)"], ["i (A)"]], mod: function (M) { M.blocks.forEach(function (B) { if (B.id === "RL") B.p.R = "200"; }); }, modNote: ["R = 200 Ω", "R = 200 Ω"],
        txt: [["α أكبر من ω0: جذران حقيقيان، فالجهد يرتفع ببطء بدون أي تذبذب.", "α is above ω0: two real roots, so the voltage creeps up with no oscillation."]] }],
    theory: [{ l: ["قمة Vc (R = 10 Ω)", "Peak Vc (R = 10 Ω)"], th: 10 * (1 + Math.exp(-50 * Math.PI / Math.sqrt(1e5 - 2500))), u: "V", sim: function (r) { return r.range("S", 0, 0, 0.01, 0.05, "max"); } },
      { l: ["زمن القمة بعد الإغلاق", "Time of the peak after closing"], th: Math.PI / Math.sqrt(1e5 - 2500) * 1000, u: "ms", tol: 0.03, sim: function (r) { var best = -1, tb = 0; for (var t = 0.012; t < 0.03; t += 0.0001) { var v = r.at("S", 0, 0, t); if (v > best) { best = v; tb = t; } } return (tb - 0.01) * 1000; } }],
    task: { start: "ref", sol: function (M) { setP(M, "RL", "R", "63.25"); },
      txt: [["احسب المقاومة الحرجة لنفس L وC، واكتبها في الفرع، وتأكد من الـ Scope أن Vc لا يتجاوز 10 V.", "Work out the critical resistance for the same L and C, put it in the branch, and check on the Scope that Vc never goes above 10 V."]],
      ask: [{ l: ["R الحرجة (Ω)", "Critical R (Ω)"], ans: 63.25, tol: 0.01 }],
      check: function (res, M) { var s = M.blocks.filter(function (B) { return B.t === "Scope"; })[0], mx = null, end = null; try { mx = res.range(s.id, 0, 0, 0, res.stop, "max"); end = res.at(s.id, 0, 0, res.stop); } catch (e) {} return [{ ok: mx !== null && mx < 10.05 && mx > 9.5, l: ["Vc لا يتجاوز 10 V (لا تذبذب)", "Vc does not exceed 10 V (no ringing)"] }, { ok: end !== null && end > 9.8, l: ["Vc يصل إلى 10 V", "Vc reaches 10 V"] }]; } } });

  /* ======================= Chapter 3 ======================= */
  var Z7 = cx(30, W60 * 0.1 - 1 / (W60 * 100e-6)), I7 = 120 / cabs(Z7);
  L.push({ id: "sl-7", ch: 2, ar: "التيار المتردد في الحالة المستقرة: RLC توالي", en: "AC steady state: a series RLC circuit",
    sum: ["120 V RMS، 60 Hz على R = 30 Ω وL = 0.1 H وC = 100 µF. نقيس Irms وجهد كل عنصر وزاوية التيار ونقارنها بالحل بالمتجهات.", "120 V RMS at 60 Hz across R = 30 Ω, L = 0.1 H and C = 100 µF. We measure Irms, each element's voltage and the current's angle, and compare with the phasor solution."],
    goals: [["الممانعة Z = R + j(XL − XC)", "Impedance Z = R + j(XL − XC)"], ["بلوك Fourier لقياس الزاوية", "The Fourier block to measure the angle"], ["لماذا VL + VC + VR ≠ 120 بالأرقام", "Why VL + VC + VR ≠ 120 as plain numbers"]],
    model: { stop: "0.2", blocks: [pg("1e-5"), b("V", "ACV", 30, 110, { A: "120*sqrt(2)", f: "60" }, { name: "120 V rms, 60 Hz" }), b("I", "CMeas", 100, 64), b("R", "SeriesRLC", 170, 68, { type: "R", R: "30" }, { name: "R = 30 Ω" }), b("Lb", "SeriesRLC", 270, 68, { type: "L", L: "0.1" }, { name: "L = 0.1 H" }),
      b("C", "SeriesRLC", 368, 100, { type: "C", C: "100e-6" }, { r: 90, name: "C = 100 µF" }), b("G1", "Ground", 35, 184), b("G2", "Ground", 370, 184), b("VM", "VMeas", 430, 100, {}, { name: "VL" }),
      b("RMSi", "RMS", 160, 0, {}, { name: "RMS" }), b("Di", "Display", 230, 2, {}, { name: "I rms (A)" }), b("RMSv", "RMS", 490, 105, {}, { name: "RMS1" }), b("Dv", "Display", 560, 107, {}, { name: "VL rms (V)" }),
      b("VS", "VMeas", -60, 60, {}, { name: "Vs" }), b("Fv", "Fourier", 0, -40, {}, { name: "Fourier v" }), b("Fi", "Fourier", 160, -60, {}, { name: "Fourier i" }), b("Sum", "Sum", 280, -50, { s: "|+-" }), b("Dph", "Display", 340, -50, {}, { name: "angle of v − angle of i (deg)" })],
      lines: [ln("V:+", "I:+"), ln("I:-", "R:1"), ln("R:2", "Lb:1"), ln("Lb:2", "C:1", [[380, 80]]), ln("C:2", "G2:g"), ln("V:-", "G1:g"), ln("VM:+", "Lb:1", [[415, 110], [415, 50], [250, 50], [250, 80]], [250, 80]), ln("VM:-", "C:1", [[400, 130], [400, 80]], [380, 80]),
        ln("I:i", "RMSi:i1", [[120, 15]]), ln("RMSi:o1", "Di:i1"), ln("VM:v", "RMSv:i1"), ln("RMSv:o1", "Dv:i1"), ln("VS:+", "V:+", [[-70, 70], [-70, 46], [45, 46], [45, 80]], [45, 80]), ln("VS:-", "V:-", [[-70, 90], [-70, 174], [45, 174]], [45, 174]),
        ln("VS:v", "Fv:i1", [[-12, 80], [-12, -20]]), ln("I:i", "Fi:i1", [[120, -48]], [120, 15]), ln("Fv:phase", "Sum:i1"), ln("Fi:phase", "Sum:i2", [[250, -32], [250, -31.3]]), ln("Sum:o1", "Dph:i1")] },
    steps: [
      { t: ["الدائرة", "The circuit"], add: ["V", "I", "R", "Lb", "C", "G1", "G2"],
        txt: [["XL = ωL = 377 × 0.1 = 37.7 Ω وXC = 1/(ωC) = 26.5 Ω. إذن Z = 30 + j11.2 Ω و|Z| = 32.0 Ω.", "XL = ωL = 377 × 0.1 = 37.7 Ω and XC = 1/(ωC) = 26.5 Ω. So Z = 30 + j11.2 Ω and |Z| = 32.0 Ω."]] },
      { t: ["Irms وجهد الملف", "Irms and the inductor voltage"], add: ["RMSi", "Di", "VM", "RMSv", "Dv"],
        txt: [["Irms = 120/32.0 = 3.75 A. VL = Irms × XL = 141 V: أكبر من جهد المصدر نفسه!", "Irms = 120/32.0 = 3.75 A. VL = Irms × XL = 141 V: more than the source voltage itself!"],
          ["لا تناقض: VR وVL وVC متجهات بزوايا مختلفة، ومجموعها كمتجهات هو 120∠0°.", "No contradiction: VR, VL and VC are phasors at different angles, and their phasor sum is 120∠0°."]] },
      { t: ["الزاوية ببلوك Fourier", "The angle with the Fourier block"], add: ["VS", "Fv", "Fi", "Sum", "Dph"], dlg: "Fv",
        txt: [["Fourier بـ Harmonic n = 1 يطلع مقدار وزاوية المركبة الأساسية. نطرح زاوية التيار من زاوية الجهد بـ Sum علامتاه |+-.", "Fourier with Harmonic n = 1 outputs the magnitude and angle of the fundamental. A Sum with signs |+- subtracts the current's angle from the voltage's."],
          ["فرق الزاويتين لا يعتمد على مرجع الزاوية، وهو زاوية الممانعة نفسها.", "The difference of the two angles does not depend on the angle reference: it is the impedance angle itself."]] },
      { t: ["النتيجة", "The result"], add: ["pg"], run: true,
        txt: [["θ = atan(11.2/30) = 20.4°: الجهد يسبق التيار، فالدائرة حثية لأن XL > XC.", "θ = atan(11.2/30) = 20.4°: the voltage leads the current, so the circuit is inductive because XL > XC."],
          ["بلوكات RMS وFourier تحتاج دورة كاملة (16.7 ms) قبل أن تعطي قيمتها، فلا تقرأ منها قبل ذلك.", "The RMS and Fourier blocks need one full cycle (16.7 ms) before their output means anything, so don't read them earlier."]] }],
    theory: [{ l: ["Irms", "Irms"], th: I7, u: "A", sim: function (r) { return r.disp("Di"); } }, { l: ["VL rms = Irms·XL", "VL rms = Irms·XL"], th: I7 * W60 * 0.1, u: "V", sim: function (r) { return r.disp("Dv"); } }, { l: ["زاوية الممانعة θ", "Impedance angle θ"], th: Math.atan2(Z7.im, Z7.re) * 180 / Math.PI, u: "°", sim: function (r) { var x = r.disp("Dph"); return ((x + 540) % 360) - 180; } }],
    task: { start: "ref", sol: function (M) { setP(M, "Lb", "L", "0.05"); },
      txt: [["غيّر الملف إلى L = 0.05 H. هل تصير الدائرة سعوية؟ احسب Irms والزاوية، ثم تأكد من الـ Displays.", "Change the inductor to L = 0.05 H. Does the circuit become capacitive? Work out Irms and the angle, then check the Displays."]],
      ask: [{ l: ["Irms (A)", "Irms (A)"], ans: 120 / cabs(cx(30, W60 * 0.05 - 1 / (W60 * 100e-6))), tol: 0.01 }, { l: ["الزاوية (°) — سالبة إذا سعوية", "Angle (°) — negative if capacitive"], ans: Math.atan2(W60 * 0.05 - 1 / (W60 * 100e-6), 30) * 180 / Math.PI, tol: 0.03 }],
      check: function (res, M) { return [{ ok: shows(res, M, 120 / cabs(cx(30, W60 * 0.05 - 1 / (W60 * 100e-6))), 0.01), l: ["Display يعرض Irms الجديد", "A Display shows the new Irms"] }]; } } });

  var Z8 = cx(10, W60 * 0.05), I8 = 120 / cabs(Z8), P8 = I8 * I8 * 10, Q8 = I8 * I8 * W60 * 0.05, C8 = Q8 / (W60 * 14400);
  L.push({ id: "sl-8", ch: 2, ar: "القدرة ومعامل القدرة: تحسينه بمكثف", en: "Power and power factor: correcting it with a capacitor",
    sum: ["حمل R = 10 Ω مع L = 50 mH على 120 V. نقيس P وQ ببلوك Power، ثم نوصل مكثفًا عند 0.25 s ونرى تيار المصدر ينخفض.", "A load of R = 10 Ω with L = 50 mH on 120 V. We measure P and Q with the Power block, then switch in a capacitor at 0.25 s and watch the source current fall."],
    goals: [["بلوك Power (P وQ)", "The Power block (P and Q)"], ["معامل القدرة PF = P/S", "Power factor PF = P/S"], ["حساب مكثف التحسين C = Q/(ωV²)", "Sizing the correction capacitor C = Q/(ωV²)"]],
    model: { stop: "0.5", blocks: [pg("1e-5"), b("V", "ACV", 30, 110, { A: "120*sqrt(2)", f: "60" }, { name: "120 V rms, 60 Hz" }), b("I", "CMeas", 100, 64, {}, { name: "Is" }), b("Z", "SeriesRLC", 248, 100, { type: "RL", R: "10", L: "50e-3" }, { r: 90, name: "Load\nR = 10 Ω, L = 50 mH" }),
      b("Br", "Breaker", 330, 58, { times: "[0.25]", init: "0", Rs: "inf" }), b("Cc", "SeriesRLC", 408, 100, { type: "C", C: "109.8e-6" }, { r: 90, name: "C = 109.8 µF" }),
      b("G1", "Ground", 35, 190), b("G2", "Ground", 250, 190), b("G3", "Ground", 410, 190), b("VM", "VMeas", -60, 60, {}, { name: "Vs" }), b("Pw", "Power", 170, -30), b("D", "Display", 260, -28, {}, { name: "P (W)   Q (var)" }), b("RMS", "RMS", 170, -90), b("Di", "Display", 260, -88, {}, { name: "Is rms (A)" }), b("S", "Scope", 400, -40, { n: "2" })],
      lines: [ln("V:+", "I:+"), ln("I:-", "Z:1", [[260, 80]]), ln("Z:2", "G2:g"), ln("Z:1", "Br:1", [[260, 80]], [260, 80]), ln("Br:2", "Cc:1", [[420, 80]]), ln("Cc:2", "G3:g"), ln("V:-", "G1:g"), ln("VM:+", "V:+", [[-70, 70], [-70, 46], [45, 46], [45, 80]], [45, 80]), ln("VM:-", "V:-", [[-70, 90], [-70, 174], [45, 174]], [45, 174]),
        ln("VM:v", "Pw:V", [[-12, 80], [-12, -18]]), ln("I:i", "Pw:I", [[120, -2]]), ln("Pw:PQ", "D:i1"), ln("I:i", "RMS:i1", [[120, -75]], [120, -2]), ln("RMS:o1", "Di:i1"), ln("Pw:PQ", "S:i1", [[240, -10], [240, -50], [370, -50], [370, -28.7]], [240, -10]), ln("RMS:o1", "S:i2", [[230, -75], [230, -110], [385, -110], [385, -17.3]], [230, -75])] },
    steps: [
      { t: ["حمل حثي", "An inductive load"], add: ["V", "I", "Z", "G1", "G2"],
        txt: [["XL = 18.85 Ω و|Z| = 21.3 Ω، فالتيار 5.62 A. P = I²R = 316 W وQ = I²XL = 596 var.", "XL = 18.85 Ω and |Z| = 21.3 Ω, so the current is 5.62 A. P = I²R = 316 W and Q = I²XL = 596 var."],
          ["PF = cos(62°) = 0.47 فقط: المصدر يعطي تيارًا كبيرًا مقابل قدرة فعالة قليلة.", "PF = cos(62°) = 0.47 only: the source supplies a large current for little real power."]] },
      { t: ["بلوك Power", "The Power block"], add: ["VM", "Pw", "D", "RMS", "Di", "S"], dlg: "Pw",
        txt: [["Power يأخذ جهدًا وتيارًا ويطلع متجهًا [P Q] عند التردد الأساسي. Display واحد يعرض القيمتين.", "Power takes a voltage and a current and outputs the vector [P Q] at the fundamental. One Display shows both numbers."]] },
      { t: ["مكثف التحسين", "The correction capacitor"], add: ["Br", "Cc", "G3"], dlg: "Cc",
        txt: [["لإلغاء Q كاملة: C = Q/(ωV²) = 596/(377 × 120²) = 109.8 µF، على التوازي مع الحمل.", "To cancel all of Q: C = Q/(ωV²) = 596/(377 × 120²) = 109.8 µF, in parallel with the load."],
          ["القاطع يوصل المكثف عند 0.25 s، وهي لحظة يكون فيها الجهد صفرًا فلا يحدث تيار اندفاع كبير.", "The breaker switches the capacitor in at 0.25 s, an instant when the voltage is zero, so there is no big inrush current."]] },
      { t: ["النتيجة", "The result"], add: ["pg"], run: true, scope: "S", labels: [["P", "Q"], ["Is rms"]],
        txt: [["قبل 0.25 s: P = 316 W وQ = 596 var وIs = 5.62 A. بعدها: P كما هي، وQ ≈ 0، وIs = 316/120 = 2.64 A.", "Before 0.25 s: P = 316 W, Q = 596 var, Is = 5.62 A. After: P unchanged, Q ≈ 0 and Is = 316/120 = 2.64 A."],
          ["نفس الحمل ونفس الشغل، والتيار في الأسلاك أقل من النصف: هذا سبب إلزام المصانع بتحسين معامل القدرة.", "Same load, same work, and less than half the current in the wires: that is why factories must correct their power factor."]] }],
    theory: [{ l: ["P", "P"], th: P8, u: "W", sim: function (r) { return r.disp("D", 0); } }, { l: ["Q بعد التحسين", "Q after correction"], th: 0, u: "var", tol: 2, abs: true, sim: function (r) { return r.disp("D", 1); } }, { l: ["Is قبل التحسين (t = 0.2 s)", "Is before correction (t = 0.2 s)"], th: I8, u: "A", sim: function (r) { return r.at("S", 1, 0, 0.2); } }, { l: ["Is بعد التحسين", "Is after correction"], th: P8 / 120, u: "A", sim: function (r) { return r.disp("Di"); } }],
    task: { start: "ref", sol: function (M) { setP(M, "Cc", "C", String(+(P8 * (Q8 / P8 - Math.tan(Math.acos(0.95))) / (W60 * 14400)).toPrecision(5))); },
      txt: [["عمليًا نحسّن معامل القدرة إلى 0.95 فقط (أرخص). احسب C المطلوب واكتبه، وتأكد أن PF = P/√(P² + Q²) = 0.95.", "In practice we correct to 0.95 only (cheaper). Work out the C needed, enter it, and check that PF = P/√(P² + Q²) = 0.95."], ["Qc = P(tan φ1 − tan φ2)", "Qc = P(tan φ1 − tan φ2)"]],
      ask: [{ l: ["C (µF)", "C (µF)"], ans: P8 * (Q8 / P8 - Math.tan(Math.acos(0.95))) / (W60 * 14400) * 1e6, tol: 0.02 }],
      check: function (res, M) { var pf = pfOf(res, M); return [{ ok: pf !== null && Math.abs(pf - 0.95) < 0.006, l: ["PF المحسوب من Display [P Q] = 0.95 في نهاية المحاكاة" + (pf ? " (الآن " + pf.toFixed(3) + ")" : ""), "PF from the [P Q] Display is 0.95 at the end" + (pf ? " (now " + pf.toFixed(3) + ")" : "")] }]; } } });

  var C9 = 1 / (W60 * W60 * 0.1);
  L.push({ id: "sl-9", ch: 2, ar: "الرنين في دائرة RLC توالي", en: "Resonance in a series RLC circuit",
    sum: ["عند الرنين يلغي XL وXC بعضهما: أكبر تيار، وجهد على L وC أكبر من المصدر بـ Q مرة.", "At resonance XL and XC cancel: the largest current, and a voltage across L and C that is Q times the source."],
    goals: [["f0 = 1/(2π√(LC))", "f0 = 1/(2π√(LC))"], ["معامل الجودة Q = ω0L/R", "Quality factor Q = ω0L/R"], ["مقارنة داخل وخارج الرنين", "On resonance versus off resonance"]],
    model: { stop: "0.4", blocks: [pg("1e-5"), b("V", "ACV", 30, 110, { A: "120*sqrt(2)", f: "60" }, { name: "120 V rms, 60 Hz" }), b("I", "CMeas", 100, 64), b("R", "SeriesRLC", 170, 68, { type: "R", R: "10" }, { name: "R = 10 Ω" }), b("Lb", "SeriesRLC", 270, 68, { type: "L", L: "0.1" }, { name: "L = 0.1 H" }),
      b("C", "SeriesRLC", 368, 100, { type: "C", C: "70.36e-6" }, { r: 90, name: "C = 70.36 µF" }), b("G1", "Ground", 35, 184), b("G2", "Ground", 370, 184), b("VC", "VMeas", 440, 110, {}, { name: "VC" }),
      b("RMSi", "RMS", 160, 0), b("Di", "Display", 230, 2, {}, { name: "I rms (A)" }), b("RMSc", "RMS", 500, 115, {}, { name: "RMS1" }), b("Dc", "Display", 570, 117, {}, { name: "VC rms (V)" }), b("VS", "VMeas", -60, 60, {}, { name: "Vs" }), b("Mx", "Mux", 520, 0), b("S", "Scope", 560, 5)],
      lines: [ln("V:+", "I:+"), ln("I:-", "R:1"), ln("R:2", "Lb:1"), ln("Lb:2", "C:1", [[380, 80]]), ln("C:2", "G2:g"), ln("V:-", "G1:g"), ln("VC:+", "C:1", [[420, 120], [420, 80]], [380, 80]), ln("VC:-", "C:2", [[420, 140], [420, 170], [380, 170]], [380, 170]),
        ln("I:i", "RMSi:i1", [[120, 15]]), ln("RMSi:o1", "Di:i1"), ln("VC:v", "RMSc:i1"), ln("RMSc:o1", "Dc:i1"), ln("VS:+", "V:+", [[-70, 70], [-70, 46], [45, 46], [45, 80]], [45, 80]), ln("VS:-", "V:-", [[-70, 90], [-70, 174], [45, 174]], [45, 174]),
        ln("VS:v", "Mx:i1", [[-12, 80], [-12, -30], [500, -30], [500, 14.7]]), ln("VC:v", "Mx:i2", [[484, 130], [484, 29.3]], [484, 130]), ln("Mx:o1", "S:i1", [[540, 22], [540, 22]])] },
    steps: [
      { t: ["اختيار C للرنين عند 60 Hz", "Choosing C for resonance at 60 Hz"], add: ["V", "I", "R", "Lb", "C", "G1", "G2"], dlg: "C",
        txt: [["الرنين عندما XL = XC، أي ω0 = 1/√(LC). مع L = 0.1 H نحتاج C = 1/(ω²L) = 70.36 µF.", "Resonance is where XL = XC, that is ω0 = 1/√(LC). With L = 0.1 H we need C = 1/(ω²L) = 70.36 µF."]] },
      { t: ["القياسات وMux", "Measurements and a Mux"], add: ["VC", "RMSi", "Di", "RMSc", "Dc", "VS", "Mx", "S"],
        txt: [["Mux يجمع جهد المصدر وجهد المكثف في متجه واحد، فيُرسمان على نفس المحاور بلونين.", "The Mux bundles the source voltage and the capacitor voltage into one vector, so they share one set of axes in two colours."]] },
      { t: ["عند الرنين", "At resonance"], add: ["pg"], run: true, scope: "S", labels: [["vs", "vC"]], xlim: [0.3, 0.4],
        txt: [["Z = R فقط، فالتيار 120/10 = 12 A. VC = 12 × 37.7 = 452 V: أكبر من المصدر بـ Q = 3.77 مرة.", "Z = R only, so the current is 120/10 = 12 A. VC = 12 × 37.7 = 452 V: Q = 3.77 times the source."],
          ["لاحظ أن جهد المكثف متأخر 90° عن جهد المصدر، وقمته حوالي 640 V بينما قمة المصدر 170 V. لهذا يُحسب حساب الرنين عند اختيار جهد تحمّل المكثفات.", "Notice the capacitor voltage lags the source by 90°, and peaks near 640 V while the source peaks at 170 V. This is why resonance matters when choosing a capacitor's voltage rating."]] },
      { t: ["خارج الرنين: 50 Hz", "Off resonance: 50 Hz"], run: true, scope: "S", labels: [["vs", "vC"]], xlim: [0.3, 0.4], mod: function (M) { M.blocks.forEach(function (B) { if (B.t === "ACV") B.p.f = "50"; if (B.t === "RMS") B.p.F = "50"; }); }, modNote: ["f = 50 Hz", "f = 50 Hz"],
        txt: [["عند 50 Hz: XL = 31.4 وXC = 45.2، فـ |Z| = 17.1 Ω والتيار 7.0 A فقط.", "At 50 Hz: XL = 31.4 and XC = 45.2, so |Z| = 17.1 Ω and the current is only 7.0 A."]] }],
    theory: [{ l: ["Irms عند الرنين", "Irms at resonance"], th: 12, u: "A", sim: function (r) { return r.disp("Di"); } }, { l: ["VC rms = Q·Vs", "VC rms = Q·Vs"], th: 12 / (W60 * C9), u: "V", sim: function (r) { return r.disp("Dc"); } }],
    task: { start: "ref", sol: function (M) { setP(M, "V", "f", "50"); setP(M, "RMSi", "F", "50"); setP(M, "RMSc", "F", "50"); setP(M, "C", "C", "101.32e-6"); },
      txt: [["صمّم الدائرة لترن على 50 Hz بنفس L = 0.1 H: احسب C، واضبط المصدر وبلوكات RMS على 50 Hz، وتأكد أن Irms = 12 A.", "Make the circuit resonate at 50 Hz with the same L = 0.1 H: work out C, set the source and the RMS blocks to 50 Hz, and check that Irms = 12 A."]],
      ask: [{ l: ["C (µF)", "C (µF)"], ans: 1e6 / (Math.pow(2 * Math.PI * 50, 2) * 0.1), tol: 0.01 }],
      check: function (res, M) { var f50 = M.blocks.some(function (B) { return B.t === "ACV" && SL.evalExpr(B.p.f === undefined ? "60" : B.p.f) === 50; }); return [{ ok: f50, l: ["المصدر على 50 Hz", "The source is at 50 Hz"] }, { ok: f50 && shows(res, M, 12, 0.01), l: ["Display يعرض Irms = 12 A", "A Display shows Irms = 12 A"] }]; } } });

  /* ======================= Chapter 4 ======================= */
  function xfmrI(V1, V2, Pn, r, x, RL) { var a = V1 / V2, Zb2 = V2 * V2 / Pn, Z = cx(RL + 2 * r * Zb2, 2 * x * Zb2); return { I2: V1 / a / cabs(Z), V2: V1 / a / cabs(Z) * RL }; }
  var X10 = xfmrI(240, 120, 1000, 0.01, 0.02, 14.4);
  L.push({ id: "sl-10", ch: 3, ar: "المحول الخطي Linear Transformer", en: "The Linear Transformer",
    sum: ["محول 1 kVA، 240/120 V، يغذي حملًا مقاومته 14.4 Ω (الحمل الكامل). نقيس الجهود والتيارات ونشوف نسبة التحويل وهبوط الجهد.", "A 1 kVA, 240/120 V transformer feeding a 14.4 Ω load (full load). We measure the voltages and currents, the turns ratio and the voltage drop."],
    goals: [["معاملات المحول بالـ pu", "Transformer parameters in pu"], ["V1/V2 = I2/I1 = a", "V1/V2 = I2/I1 = a"], ["هبوط الجهد تحت الحمل", "Voltage drop under load"]],
    model: { stop: "0.2", blocks: [pg("1e-5"), b("V", "ACV", 30, 110, { A: "240*sqrt(2)", f: "60" }, { name: "240 V rms" }), b("I1", "CMeas", 100, 64, {}, { name: "I1" }), b("T", "Xfmr", 190, 68, { nom: "[1000 60]", w1: "[240 0.01 0.02]", w2: "[120 0.01 0.02]", mag: "[500 500]" }, { name: "Linear Transformer\n1 kVA 240/120 V" }),
      b("I2", "CMeas", 280, 64, {}, { name: "I2" }), b("RL", "SeriesRLC", 368, 100, { type: "R", R: "14.4" }, { r: 90, name: "R = 14.4 Ω" }), b("G1", "Ground", 35, 184), b("G2", "Ground", 180, 184), b("G3", "Ground", 248, 184), b("G4", "Ground", 370, 184),
      b("V1m", "VMeas", -60, 60, {}, { name: "V1" }), b("V2m", "VMeas", 430, 100, {}, { name: "V2" }), b("R1", "RMS", 0, -40, {}, { name: "RMS" }), b("R2", "RMS", 160, -10, {}, { name: "RMS1" }), b("R3", "RMS", 300, -10, {}, { name: "RMS2" }), b("R4", "RMS", 490, 105, {}, { name: "RMS3" }),
      b("D1", "Display", 70, -38, {}, { name: "V1 rms" }), b("D2", "Display", 210, -8, {}, { name: "I1 rms" }), b("D3", "Display", 350, -8, {}, { name: "I2 rms" }), b("D4", "Display", 560, 107, {}, { name: "V2 rms" })],
      lines: [ln("V:+", "I1:+"), ln("I1:-", "T:1+"), ln("T:1-", "G2:g", [[176, 112], [176, 174], [190, 174]]), ln("T:2+", "I2:+"), ln("T:2-", "G3:g", [[258, 112]]), ln("I2:-", "RL:1", [[380, 80]]), ln("RL:2", "G4:g"), ln("V:-", "G1:g"),
        ln("V1m:+", "V:+", [[-70, 70], [-70, 46], [45, 46], [45, 80]], [45, 80]), ln("V1m:-", "V:-", [[-70, 90], [-70, 174], [45, 174]], [45, 174]), ln("V2m:+", "RL:1", [[410, 110], [410, 80]], [380, 80]), ln("V2m:-", "RL:2", [[410, 130], [410, 170], [380, 170]], [380, 170]),
        ln("V1m:v", "R1:i1", [[-12, 80], [-12, -25]]), ln("R1:o1", "D1:i1"), ln("I1:i", "R2:i1", [[120, 5]]), ln("R2:o1", "D2:i1"), ln("I2:i", "R3:i1", [[300, 30], [290, 30], [290, 5]]), ln("R3:o1", "D3:i1"), ln("V2m:v", "R4:i1"), ln("R4:o1", "D4:i1")] },
    steps: [
      { t: ["معاملات المحول", "The transformer's parameters"], add: ["T"], dlg: "T",
        txt: [["Nominal power and frequency = [1000 60]. Winding 1 = [240 0.01 0.02] أي 240 V ومقاومة 0.01 pu وممانعة تسرب 0.02 pu، والملف الثاني 120 V.", "Nominal power and frequency = [1000 60]. Winding 1 = [240 0.01 0.02]: 240 V, resistance 0.01 pu and leakage 0.02 pu; winding 2 is 120 V."],
          ["الـ pu نسبة من الممانعة الأساسية Zb = V²/Pn. فرع المغنطة Rm = Lm = 500 pu كبير جدًا، فتيار المغنطة صغير.", "pu is a fraction of the base impedance Zb = V²/Pn. The magnetizing branch Rm = Lm = 500 pu is very large, so the magnetizing current is small."]] },
      { t: ["المصدر والحمل", "Source and load"], add: ["V", "I1", "I2", "RL", "G1", "G2", "G3", "G4"],
        txt: [["الحمل الكامل: R = V2²/Pn = 120²/1000 = 14.4 Ω. كل ملف يحتاج طرفه السالب موصّلًا، وهنا وصّلنا الطرفين بالأرضي.", "Full load: R = V2²/Pn = 120²/1000 = 14.4 Ω. Each winding needs its − terminal connected; here both go to ground."]] },
      { t: ["القياسات", "Measurements"], add: ["V1m", "V2m", "R1", "R2", "R3", "R4", "D1", "D2", "D3", "D4"],
        txt: [["أربع قيم RMS: الجهد والتيار في كل جهة.", "Four RMS readings: voltage and current on each side."]] },
      { t: ["النتيجة", "The result"], add: ["pg"], run: true,
        txt: [["لو المحول مثالي لكان V2 = 120 V وI2 = 8.33 A. مع المقاومة والتسرب يصير V2 ≈ 117.6 V: هبوط 2% تقريبًا (تنظيم الجهد).", "An ideal transformer would give V2 = 120 V and I2 = 8.33 A. With the winding resistance and leakage V2 ≈ 117.6 V: about a 2% drop (voltage regulation)."],
          ["وI1 ≈ I2/2: ما يدخل من قدرة يساوي ما يخرج تقريبًا، فالتيار ينقص بنفس النسبة التي يزيد بها الجهد.", "And I1 ≈ I2/2: power in is about power out, so the current falls by the same ratio the voltage rises."]] }],
    theory: [{ l: ["V2 rms (مع هبوط الجهد)", "V2 rms (with the drop)"], th: X10.V2, u: "V", sim: function (r) { return r.disp("D4"); } }, { l: ["I2 rms", "I2 rms"], th: X10.I2, u: "A", sim: function (r) { return r.disp("D3"); } }, { l: ["I1 ≈ I2/a", "I1 ≈ I2/a"], th: X10.I2 / 2, u: "A", tol: 0.02, sim: function (r) { return r.disp("D2"); } }],
    task: { start: "ref", sol: function (M) { setP(M, "T", "nom", "[500 60]"); setP(M, "T", "w2", "[24 0.01 0.02]"); setP(M, "RL", "R", "1.152"); },
      txt: [["حوّله لمحول 500 VA خافض 240/24 V، والحمل للحمل الكامل R = 24²/500. تأكد أن V2 قريب من 24 V.", "Turn it into a 500 VA, 240/24 V step-down transformer with a full load R = 24²/500. Check that V2 is close to 24 V."]],
      ask: [{ l: ["R الحمل (Ω)", "Load R (Ω)"], ans: 1.152, tol: 0.01 }, { l: ["نسبة التحويل a", "Turns ratio a"], ans: 10, tol: 0.001 }],
      check: function (res, M) { return [{ ok: showsIn(res, M, 23, 24.05), l: ["Display يعرض V2 بين 23 و24 V", "A Display shows V2 between 23 and 24 V"] }, { ok: showsIn(res, M, 19.5, 20.9), l: ["Display يعرض I2 قريب من 20.8 A", "A Display shows I2 close to 20.8 A"] }]; } } });

  L.push({ id: "sl-11", ch: 3, ar: "النظام الثلاثي الطور المتوازن: نجمة Y", en: "The balanced three-phase system: star (Y)",
    sum: ["مصدر 208 V بين الخطوط يغذي حملًا ثلاثيًا 3 kW و2.25 kvar. نشوف الأطوار الثلاثة بفرق 120°، وجهد الطور، وتيار الخط، والقدرة الثابتة.", "A 208 V line-to-line source feeds a 3 kW, 2.25 kvar three-phase load. We see three phases 120° apart, the phase voltage, the line current and the constant power."],
    goals: [["Three-Phase Source وThree-Phase V-I Measurement", "Three-Phase Source and Three-Phase V-I Measurement"], ["VL = √3·Vph", "VL = √3·Vph"], ["القدرة اللحظية الثلاثية ثابتة", "Three-phase instantaneous power is constant"]],
    model: { stop: "0.2", blocks: [pg("1e-5"), b("S3", "Source3", 30, 60, { V: "208", f: "60", conn: "Yg", R: "0.01", L: "1e-5" }, { name: "Three-Phase Source\n208 V, 60 Hz" }), b("VI", "VI3", 150, 60, {}, { name: "B1" }),
      b("Ld", "Load3", 290, 150, { conn: "Y (grounded)", Vn: "208", fn: "60", P: "3000", QL: "2250", QC: "0" }, { name: "3 kW, 2.25 kvar" }),
      b("Sc", "Scope", 260, -40, { n: "2" }), b("Rm", "RMS", 380, -10), b("D", "Display", 450, -8, {}, { name: "Iabc rms (A)" }), b("Pq", "Power3", 380, 50), b("Dp", "Display", 470, 57, {}, { name: "P (W)   Q (var)" })],
      lines: [ln("S3:A", "VI:A"), ln("S3:B", "VI:B"), ln("S3:C", "VI:C"), ln("VI:a", "Ld:A", [[302, 75]]), ln("VI:b", "Ld:B", [[320, 93]]), ln("VI:c", "Ld:C", [[338, 111]]),
        ln("VI:Vabc", "Sc:i1", [[167, -29]]), ln("VI:Iabc", "Sc:i2", [[185, 20], [240, 20], [240, -17.3]]), ln("VI:Iabc", "Rm:i1", [[185, 20], [360, 20], [360, 5]], [240, 20]), ln("Rm:o1", "D:i1"), ln("VI:Vabc", "Pq:Vabc", [[167, 40], [350, 40], [350, 62]], [167, 40]), ln("VI:Iabc", "Pq:Iabc", [[185, 20], [360, 20], [360, 78]], [360, 20]), ln("Pq:PQ", "Dp:i1")] },
    steps: [
      { t: ["المصدر الثلاثي", "The three-phase source"], add: ["S3"], dlg: "S3",
        txt: [["Phase-to-phase voltage = 208 V RMS (جهد الخط). جهد الطور = 208/√3 = 120 V. Internal connection = Yg يعني نقطة النجمة مؤرّضة داخل البلوك.", "Phase-to-phase voltage = 208 V RMS (the line voltage). The phase voltage is 208/√3 = 120 V. Internal connection = Yg grounds the star point inside the block."],
          ["خلّينا مقاومة ومحاثة المصدر صغيرة جدًا (0.01 Ω و10 µH) حتى يقترب من المصدر المثالي.", "We made the source resistance and inductance very small (0.01 Ω and 10 µH) so it is close to ideal."]] },
      { t: ["الحمل الثلاثي", "The three-phase load"], add: ["Ld"], dlg: "Ld",
        txt: [["Three-Phase Parallel RLC Load يتعرف بالقدرة الكلية: P = 3000 W وQL = 2250 var عند Vn = 208 V، موصّل Y (grounded).", "The Three-Phase Parallel RLC Load is given by its total power: P = 3000 W and QL = 2250 var at Vn = 208 V, connected Y (grounded)."]] },
      { t: ["Three-Phase V-I Measurement", "Three-Phase V-I Measurement"], add: ["VI", "Sc", "Rm", "D", "Pq", "Dp"],
        txt: [["يقيس الثلاث جهود والثلاث تيارات مرة واحدة، ويطلع Vabc وIabc كمتجهات من 3 عناصر. RMS وDisplay يتعاملون مع المتجه عنصرًا عنصرًا.", "It measures the three voltages and three currents at once and outputs Vabc and Iabc as 3-element vectors. RMS and Display work on the vector element by element."]] },
      { t: ["النتيجة", "The result"], add: ["pg"], run: true, scope: "Sc", labels: [["va", "vb", "vc"], ["ia", "ib", "ic"]], xlim: [0.15, 0.2],
        txt: [["S = √(3000² + 2250²) = 3750 VA، فتيار الخط IL = S/(√3·VL) = 3750/(1.732 × 208) = 10.4 A في كل طور.", "S = √(3000² + 2250²) = 3750 VA, so the line current is IL = S/(√3·VL) = 3750/(1.732 × 208) = 10.4 A in each phase."],
          ["القدرة اللحظية va·ia + vb·ib + vc·ic ثابتة = 3000 W، بعكس الطور الواحد الذي تنبض قدرته بضعف التردد. ميزة كبيرة للمحركات.", "The instantaneous power va·ia + vb·ib + vc·ic is a constant 3000 W, unlike single phase whose power pulses at twice the frequency. A big plus for motors."]] }],
    theory: [{ l: ["تيار الخط", "Line current"], th: 3750 / (SQ3 * 208), u: "A", sim: function (r) { return r.disp("D", 0); } }, { l: ["P الكلية", "Total P"], th: 3000, u: "W", sim: function (r) { return r.disp("Dp", 0); } }, { l: ["Q الكلية", "Total Q"], th: 2250, u: "var", sim: function (r) { return r.disp("Dp", 1); } }, { l: ["قمة جهد الطور", "Phase voltage peak"], th: 208 / SQ3 * SQ2, u: "V", sim: function (r) { return r.range("Sc", 0, 0, 0.15, 0.2, "max"); } }],
    task: { start: "ref", sol: function (M) { setP(M, "VI", "vm", "phase-to-phase"); M.blocks.push(b("Rv", "RMS", 380, -70), b("Dv", "Display", 450, -68, {}, { name: "VL rms (V)" })); M.lines.push(ln("VI:Vabc", "Rv:i1", [[167, -55]], [167, -29]), ln("Rv:o1", "Dv:i1")); },
      txt: [["اجعل Three-Phase V-I Measurement يقيس phase-to-phase، وأضف RMS وDisplay على Vabc. ماذا تقرأ؟ وما النسبة إلى جهد الطور؟", "Set Three-Phase V-I Measurement to phase-to-phase and add an RMS and a Display on Vabc. What do you read, and what is its ratio to the phase voltage?"], ["انتبه: Power (3ph, Instantaneous) يحتاج جهود الطور-أرضي، فستتغير قراءته بعد هذا التعديل. لماذا؟", "Careful: Power (3ph, Instantaneous) needs phase-to-ground voltages, so its reading changes after this edit. Why?"]],
      ask: [{ l: ["VL rms (V)", "VL rms (V)"], ans: 208, tol: 0.01 }, { l: ["VL/Vph", "VL/Vph"], ans: SQ3, tol: 0.005 }],
      check: function (res, M) { var vi = M.blocks.filter(function (B) { return B.t === "VI3"; })[0]; return [{ ok: !!vi && vi.p.vm === "phase-to-phase", l: ["القياس phase-to-phase", "Measurement set to phase-to-phase"] }, { ok: showsIn(res, M, 205, 208.5), l: ["Display يعرض جهد الخط ≈ 208 V", "A Display shows the line voltage ≈ 208 V"] }]; } } });

  L.push({ id: "sl-12", ch: 3, ar: "حمل دلتا وتحسين معامل القدرة الثلاثي", en: "A delta load and three-phase power-factor correction",
    sum: ["مصنع صغير: حمل دلتا 30 kW بمعامل قدرة 0.8 على 480 V. نضيف بنك مكثفات ثلاثيًا ونقيس تيار الخط قبل وبعد.", "A small plant: a 30 kW delta load at power factor 0.8 on 480 V. We add a three-phase capacitor bank and measure the line current before and after."],
    goals: [["توصيل Delta", "Delta connection"], ["بنك مكثفات Qc", "A capacitor bank Qc"], ["تيار الخط قبل وبعد", "Line current before and after"]],
    model: { stop: "0.2", blocks: [pg("1e-5"), b("S3", "Source3", 30, 60, { V: "480", f: "60", conn: "Yg", R: "0.01", L: "1e-5" }, { name: "480 V, 60 Hz" }), b("VI", "VI3", 150, 60, {}, { name: "B1" }),
      b("Ld", "Load3", 290, 150, { conn: "Delta", Vn: "480", fn: "60", P: "30e3", QL: "22.5e3", QC: "0" }, { name: "Load (Delta)\n30 kW, 22.5 kvar" }), b("Cb", "Load3", 400, 150, { conn: "Y (grounded)", Vn: "480", fn: "60", P: "10", QL: "0", QC: "22.5e3" }, { name: "Capacitor bank\n22.5 kvar" }),
      b("Rm", "RMS", 290, -40), b("D", "Display", 360, -38, {}, { name: "IL rms (A)" }), b("Pq", "Power3", 270, 20), b("Dp", "Display", 360, 27, {}, { name: "P (W)   Q (var)" })],
      lines: [ln("S3:A", "VI:A"), ln("S3:B", "VI:B"), ln("S3:C", "VI:C"), ln("VI:a", "Ld:A", [[302, 75]]), ln("VI:b", "Ld:B", [[320, 93]]), ln("VI:c", "Ld:C", [[338, 111]]),
        ln("VI:a", "Cb:A", [[412, 75]], [302, 75]), ln("VI:b", "Cb:B", [[430, 93]], [320, 93]), ln("VI:c", "Cb:C", [[448, 111]], [338, 111]),
        ln("VI:Iabc", "Rm:i1", [[185, -25]]), ln("Rm:o1", "D:i1"), ln("VI:Vabc", "Pq:Vabc", [[167, 32]]), ln("VI:Iabc", "Pq:Iabc", [[185, 48]], [185, 48]), ln("Pq:PQ", "Dp:i1")] },
    steps: [
      { t: ["الحمل الدلتا", "The delta load"], add: ["S3", "VI", "Ld", "Rm", "D", "Pq", "Dp"], dlg: "Ld",
        txt: [["Configuration = Delta: كل فرع بين خطين ويأخذ جهد الخط 480 V كاملًا. البلوك يوزع P وQL على الفروع الثلاثة.", "Configuration = Delta: each branch sits between two lines and sees the full 480 V. The block shares P and QL over the three branches."],
          ["S = √(30² + 22.5²) = 37.5 kVA، فتيار الخط = 37500/(√3 × 480) = 45.1 A.", "S = √(30² + 22.5²) = 37.5 kVA, so the line current = 37500/(√3 × 480) = 45.1 A."]] },
      { t: ["قبل التحسين", "Before correction"], add: ["pg"], run: true, mod: function (M) { M.blocks = M.blocks.filter(function (B) { return B.id !== "Cb"; }); }, modNote: ["بدون بنك المكثفات", "Without the capacitor bank"],
        txt: [["الـ Displays: IL = 45.1 A وP = 30 kW وQ = 22.5 kvar.", "The Displays: IL = 45.1 A, P = 30 kW, Q = 22.5 kvar."]] },
      { t: ["بنك المكثفات", "The capacitor bank"], add: ["Cb"], dlg: "Cb",
        txt: [["نفس البلوك لكن بـ QC = 22.5 kvar (مكثفات) وP = 10 W فقط تمثل الفقد البسيط في المكثفات الحقيقية.", "The same block with QC = 22.5 kvar (capacitors) and P = 10 W only, the small loss of real capacitors."]] },
      { t: ["بعد التحسين", "After correction"], run: true,
        txt: [["Q ≈ 0 وP كما هي، فتيار الخط صار 30010/(√3 × 480) = 36.1 A بدل 45.1 A: نقص 20% في كل الكابلات والمحولات.", "Q ≈ 0 and P is unchanged, so the line current is now 30010/(√3 × 480) = 36.1 A instead of 45.1 A: 20% less in every cable and transformer."]] }],
    theory: [{ l: ["IL بعد التحسين", "IL after correction"], th: 30010 / (SQ3 * 480), u: "A", sim: function (r) { return r.disp("D", 0); } }, { l: ["P", "P"], th: 30010, u: "W", sim: function (r) { return r.disp("Dp", 0); } }, { l: ["Q بعد التحسين", "Q after correction"], th: 0, u: "var", tol: 30, abs: true, sim: function (r) { return r.disp("Dp", 1); } }],
    task: { start: "ref", sol: function (M) { setP(M, "Cb", "QC", String(+(22.5e3 - 30e3 * Math.tan(Math.acos(0.95))).toPrecision(5))); },
      txt: [["حسّن معامل القدرة إلى 0.95 بدل 1. احسب QC المطلوب للبنك، واكتبه، وتأكد من PF = P/√(P² + Q²).", "Correct the power factor to 0.95 instead of 1. Work out the bank's QC, enter it, and check PF = P/√(P² + Q²)."]],
      ask: [{ l: ["QC (kvar)", "QC (kvar)"], ans: (22.5e3 - 30e3 * Math.tan(Math.acos(0.95))) / 1e3, tol: 0.02 }],
      check: function (res, M) { var pf = pfOf(res, M); return [{ ok: pf !== null && Math.abs(pf - 0.95) < 0.006, l: ["PF من Display [P Q] = 0.95" + (pf ? " (الآن " + pf.toFixed(3) + ")" : ""), "PF from the [P Q] Display is 0.95" + (pf ? " (now " + pf.toFixed(3) + ")" : "")] }]; } } });

  /* ======================= Chapter 5 ======================= */
  L.push({ id: "sl-13", ch: 4, ar: "مقوّم نصف موجة بالثنائي ومكثف التنعيم", en: "A half-wave diode rectifier and its smoothing capacitor",
    sum: ["120 V RMS على ثنائي ومقاومة 200 Ω: نقيس الجهد المستمر بـ Mean، ثم نضيف مكثفًا 2200 µF ونرى التموج.", "120 V RMS through a diode into 200 Ω: we measure the DC voltage with Mean, then add a 2200 µF capacitor and look at the ripple."],
    goals: [["بلوك Diode ومعاملاته", "The Diode block and its parameters"], ["Vdc = Vm/π لنصف الموجة", "Vdc = Vm/π for half wave"], ["التموج ΔV ≈ Vm/(fRC)", "Ripple ΔV ≈ Vm/(fRC)"]],
    model: { stop: "0.3", blocks: [pg("1e-6"), b("V", "ACV", 30, 110, { A: "120*sqrt(2)", f: "60" }, { name: "120 V rms, 60 Hz" }), b("Dd", "Diode", 100, 66), b("C", "SeriesRLC", 198, 100, { type: "C", C: "2200e-6" }, { r: 90, name: "C = 2200 µF" }), b("R", "SeriesRLC", 278, 100, { type: "R", R: "200" }, { r: 90, name: "R = 200 Ω" }),
      b("G1", "Ground", 35, 184), b("G2", "Ground", 200, 184), b("G3", "Ground", 280, 184), b("VM", "VMeas", 350, 100, {}, { name: "Vo" }), b("Mn", "Mean", 410, 105), b("D", "Display", 480, 107, {}, { name: "Vdc (V)" }), b("VS", "VMeas", -60, 60, {}, { name: "Vs" }), b("Mx", "Mux", 440, 10), b("S", "Scope", 480, 15)],
      lines: [ln("V:+", "Dd:a"), ln("Dd:k", "C:1", [[210, 80]]), ln("C:2", "G2:g"), ln("Dd:k", "R:1", [[290, 80]], [210, 80]), ln("R:2", "G3:g"), ln("V:-", "G1:g"), ln("VM:+", "R:1", [[335, 110], [335, 80]], [290, 80]), ln("VM:-", "R:2", [[335, 130], [335, 170], [290, 170]], [290, 170]),
        ln("VM:v", "Mn:i1"), ln("Mn:o1", "D:i1"), ln("VS:+", "V:+", [[-70, 70], [-70, 46], [45, 46], [45, 80]], [45, 80]), ln("VS:-", "V:-", [[-70, 90], [-70, 174], [45, 174]], [45, 174]), ln("VS:v", "Mx:i1", [[-12, 80], [-12, 0], [420, 0], [420, 24.7]]), ln("VM:v", "Mx:i2", [[395, 120], [395, 39.3]], [395, 120]), ln("Mx:o1", "S:i1", [[460, 32]])] },
    steps: [
      { t: ["الثنائي", "The diode"], add: ["V", "Dd", "R", "G1", "G3"], dlg: "Dd",
        txt: [["Diode من Power Electronics. Forward voltage Vf = 0.8 V وRon = 0.001 Ω، ومعه Snubber (500 Ω و250 nF) على التوازي كما في الواقع.", "Diode from Power Electronics. Forward voltage Vf = 0.8 V and Ron = 0.001 Ω, with a snubber (500 Ω, 250 nF) across it as in real circuits."],
          ["مع الإلكترونيات نختار Ts صغيرًا: 1e-6 s.", "With electronics we pick a small Ts: 1e-6 s."]] },
      { t: ["بدون مكثف", "Without a capacitor"], add: ["VM", "Mn", "D", "VS", "Mx", "S", "pg"], run: true, scope: "S", labels: [["vs", "vo"]], xlim: [0.25, 0.3], mod: function (M) { M.blocks = M.blocks.filter(function (B) { return B.id !== "C" && B.id !== "G2"; }); }, modNote: ["بدون C", "Without C"],
        txt: [["الثنائي يمرر النصف الموجب فقط. Mean (بتردد 60 Hz) يعطي المتوسط: Vdc ≈ (Vm − Vf)/π = 53.8 V.", "The diode passes the positive half only. Mean (at 60 Hz) gives the average: Vdc ≈ (Vm − Vf)/π = 53.8 V."]] },
      { t: ["مكثف التنعيم", "The smoothing capacitor"], add: ["C", "G2"], run: true, scope: "S", labels: [["vs", "vo"]], xlim: [0.25, 0.3],
        txt: [["المكثف يشحن إلى القمة ثم يغذي الحمل وحده بين القمم. التموج ≈ Vm/(fRC) = 169/(60 × 200 × 2200e-6) = 6.4 V.", "The capacitor charges to the peak, then feeds the load alone between peaks. Ripple ≈ Vm/(fRC) = 169/(60 × 200 × 2200e-6) = 6.4 V."],
          ["Vdc صار قريبًا من القمة: ≈ Vm − Vf − ΔV/2 = 165.7 V. والتيار يمر في الثنائي في نبضات قصيرة قوية عند كل قمة.", "Vdc is now close to the peak: ≈ Vm − Vf − ΔV/2 = 165.7 V. The diode current flows in short, strong pulses at each peak."]] }],
    theory: [{ l: ["Vdc بالمكثف (تقريبي)", "Vdc with the capacitor (approx.)"], th: 120 * SQ2 - 0.8 - 120 * SQ2 / (60 * 200 * 2200e-6) / 2, u: "V", tol: 0.015, sim: function (r) { return r.disp("D"); } }, { l: ["التموج قمة لقمة (تقريبي)", "Ripple peak to peak (approx.)"], th: (120 * SQ2 - 0.8) / (60 * 200 * 2200e-6), u: "V", tol: 0.1, sim: function (r) { return r.range("S", 0, 1, 0.25, 0.3, "max") - r.range("S", 0, 1, 0.25, 0.3, "min"); } }],
    theoryNote: ["معادلات التموج تقريبية (تفترض أن المكثف يفرغ خطيًا طول الدورة)، لذلك الفرق بضعة في المئة.", "The ripple formulas are approximate (they assume the capacitor discharges linearly for the whole cycle), hence a few per cent of difference."],
    task: { start: "blank", sol: function () { return { stop: "0.2", blocks: [pg("1e-6"), b("V", "ACV", 30, 100, { A: "120*sqrt(2)", f: "60" }, { name: "120 V rms, 60 Hz" }), b("D1", "Diode", 136, 30, {}, { r: 270, name: "D1" }), b("D2", "Diode", 136, 110, {}, { r: 270, name: "D2" }), b("D3", "Diode", 236, 30, {}, { r: 270, name: "D3" }), b("D4", "Diode", 236, 110, {}, { r: 270, name: "D4" }),
      b("R", "SeriesRLC", 328, 60, { type: "R", R: "100" }, { r: 90, name: "R = 100 Ω" }), b("G1", "Ground", 38, 172), b("G2", "Ground", 270, 100), b("VM", "VMeas", 390, 70, {}, { name: "Vo" }), b("Mn", "Mean", 450, 75), b("D", "Display", 510, 77, {}, { name: "Vdc (V)" })],
      lines: [ln("V:+", "D1:a", [[48, 93], [150, 93]]), ln("D2:k", "D1:a"), ln("D3:a", "D4:k"), ln("D3:a", "G2:g", [[250, 93], [280, 93]], [250, 93]), ln("V:-", "G1:g"), ln("D1:k", "D3:k", [[150, 20], [250, 20]]), ln("D2:a", "D4:a", [[150, 170], [250, 170]]),
        ln("D3:k", "R:1", [[250, 20], [340, 20]], [250, 20]), ln("R:2", "D4:a", [[340, 170], [250, 170]], [250, 170]), ln("VM:+", "R:1", [[370, 80], [370, 40], [340, 40]], [340, 40]), ln("VM:-", "R:2", [[370, 100], [370, 140], [340, 140]], [340, 140]), ln("VM:v", "Mn:i1"), ln("Mn:o1", "D:i1")] }; },
      txt: [["ابنِ مقوّم موجة كاملة (قنطرة من 4 ثنائيات) على R = 100 Ω بدون مكثف، وقِس Vdc بـ Mean وDisplay.", "Build a full-wave bridge rectifier (4 diodes) into R = 100 Ω with no capacitor, and measure Vdc with Mean and a Display."], ["في القنطرة يمر التيار في ثنائيين كل نصف دورة، فالفقد 2Vf: Vdc ≈ 2(Vm − 2Vf)/π.", "In a bridge the current goes through two diodes each half cycle, so the loss is 2Vf: Vdc ≈ 2(Vm − 2Vf)/π."]],
      ask: [{ l: ["Vdc المتوقع (V)", "Expected Vdc (V)"], ans: 2 * (120 * SQ2 - 1.6) / Math.PI, tol: 0.02 }],
      check: function (res, M) { return [{ ok: count(M, "Diode") >= 4, l: ["4 ثنائيات في النموذج", "4 diodes in the model"] }, { ok: showsIn(res, M, 104, 108.5), l: ["Display يعرض Vdc ≈ 107 V", "A Display shows Vdc ≈ 107 V"] }]; } } });

  var Vt = function (a) { return 120 * SQ2 / (2 * Math.PI) * (1 + Math.cos(a * Math.PI / 180)); };
  L.push({ id: "sl-14", ch: 4, ar: "مقوّم متحكم بالثايرستور وزاوية الإشعال", en: "A thyristor-controlled rectifier and the firing angle",
    sum: ["نستبدل الثنائي بثايرستور ونطلقه بـ Pulse Generator متأخرًا بزاوية α. نتحكم في الجهد المستمر بتغيير α فقط.", "We replace the diode with a thyristor and fire it with a Pulse Generator delayed by an angle α. The DC voltage is controlled by α alone."],
    goals: [["بوابة الثايرستور g", "The thyristor's gate g"], ["تحويل الزاوية إلى زمن: t = α/(360·f)", "Angle to time: t = α/(360·f)"], ["Vdc = Vm(1 + cos α)/(2π)", "Vdc = Vm(1 + cos α)/(2π)"]],
    model: { stop: "0.2", blocks: [pg("1e-6"), b("V", "ACV", 30, 110, { A: "120*sqrt(2)", f: "60" }, { name: "120 V rms, 60 Hz" }), b("P", "Pulse", 90, -10, { A: "1", per: "1/60", W: "10", D: "60/360/60" }, { name: "Pulse Generator\nα = 60°" }), b("Th", "Thyristor", 110, 60), b("R", "SeriesRLC", 238, 100, { type: "R", R: "50" }, { r: 90, name: "R = 50 Ω" }),
      b("G1", "Ground", 35, 184), b("G2", "Ground", 240, 184), b("VM", "VMeas", 310, 100, {}, { name: "Vo" }), b("Mn", "Mean", 370, 105), b("D", "Display", 440, 107, {}, { name: "Vdc (V)" }), b("VS", "VMeas", -60, 60, {}, { name: "Vs" }), b("Mx", "Mux", 400, 0), b("S", "Scope", 440, 5, { n: "2" })],
      lines: [ln("V:+", "Th:a"), ln("P:o1", "Th:g", [[142, 6]]), ln("Th:k", "R:1", [[250, 80]]), ln("R:2", "G2:g"), ln("V:-", "G1:g"), ln("VM:+", "R:1", [[295, 110], [295, 80]], [250, 80]), ln("VM:-", "R:2", [[295, 130], [295, 170], [250, 170]], [250, 170]),
        ln("VM:v", "Mn:i1"), ln("Mn:o1", "D:i1"), ln("VS:+", "V:+", [[-70, 70], [-70, 46], [45, 46], [45, 80]], [45, 80]), ln("VS:-", "V:-", [[-70, 90], [-70, 174], [45, 174]], [45, 174]), ln("VS:v", "Mx:i1", [[-12, 80], [-12, -30], [380, -30], [380, 14.7]]), ln("VM:v", "Mx:i2", [[355, 120], [355, 29.3]], [355, 120]),
        ln("Mx:o1", "S:i1", [[420, 22], [420, 16.3]]), ln("P:o1", "S:i2", [[142, 6], [142, -44], [430, -44], [430, 27.7]], [142, 6])] },
    steps: [
      { t: ["الثايرستور", "The thyristor"], add: ["V", "Th", "R", "G1", "G2"],
        txt: [["الثايرستور لا يوصل بمجرد أن يصير جهده موجبًا؛ ينتظر نبضة على البوابة g، ثم يبقى موصّلًا حتى يصفر تياره.", "A thyristor does not conduct just because it is forward biased; it waits for a pulse on gate g, then stays on until its current falls to zero."]] },
      { t: ["نبضات الإشعال", "The firing pulses"], add: ["P"], dlg: "P",
        txt: [["Period = 1/60 (نبضة كل دورة)، وPulse Width = 10%. الزاوية α = 60° تصير زمنًا: Phase delay = 60/360/60 = 2.78 ms.", "Period = 1/60 (one pulse per cycle) and Pulse Width = 10%. The angle α = 60° becomes a time: Phase delay = 60/360/60 = 2.78 ms."]] },
      { t: ["النتيجة: α = 60°", "Result: α = 60°"], add: ["VM", "Mn", "D", "VS", "Mx", "S", "pg"], run: true, scope: "S", labels: [["vs", "vo"], ["g"]], xlim: [0.15, 0.2],
        txt: [["الجهد على الحمل يبدأ عند 60° من كل دورة موجبة. Vdc = 169.7 × (1 + cos 60°)/(2π) = 40.5 V، والمحاكاة أقل قليلًا بسبب Vf.", "The load voltage starts at 60° into each positive half cycle. Vdc = 169.7 × (1 + cos 60°)/(2π) = 40.5 V; the simulation is slightly lower because of Vf."]] },
      { t: ["α = 90°", "α = 90°"], run: true, scope: "S", labels: [["vs", "vo"], ["g"]], xlim: [0.15, 0.2], mod: function (M) { M.blocks.forEach(function (B) { if (B.id === "P") B.p.D = "90/360/60"; }); }, modNote: ["Phase delay = 90/360/60", "Phase delay = 90/360/60"],
        txt: [["كلما زادت α قلّ الجهد: عند 90° يصير 27.0 V. هذا مبدأ التحكم في سرعة محركات DC وفي شدة الإضاءة (Dimmer).", "The larger α, the lower the voltage: at 90° it is 27.0 V. This is how DC motor speed and light dimmers are controlled."]] }],
    theory: [{ l: ["Vdc عند α = 60°", "Vdc at α = 60°"], th: Vt(60), u: "V", tol: 0.025, sim: function (r) { return r.disp("D"); } }],
    task: { start: "ref", sol: function (M) { setP(M, "P", "D", "105/360/60"); },
      txt: [["أوجد α التي تعطي Vdc = 20 V، واكتب Phase delay المقابل في Pulse Generator، ثم تأكد من Display.", "Find the α that gives Vdc = 20 V, enter the matching Phase delay in the Pulse Generator, and check the Display."], ["1 + cos α = 20 × 2π/169.7", "1 + cos α = 20 × 2π/169.7"]],
      ask: [{ l: ["α (درجة)", "α (degrees)"], ans: Math.acos(20 * 2 * Math.PI / (120 * SQ2) - 1) * 180 / Math.PI, tol: 0.01 }],
      check: function (res, M) { return [{ ok: showsIn(res, M, 19.2, 20.4), l: ["Display يعرض Vdc ≈ 20 V", "A Display shows Vdc ≈ 20 V"] }]; } } });

  L.push({ id: "sl-15", ch: 4, ar: "محول خافض DC-DC (Buck) بـ IGBT وPWM", en: "A DC-DC buck converter with an IGBT and PWM",
    sum: ["48 V إلى حوالي 24 V: IGBT يقطّع بتردد 10 kHz، وثنائي حرّ، وملف 1 mH، ومكثف 220 µF، وحمل 10 Ω.", "48 V down to about 24 V: an IGBT switching at 10 kHz, a freewheeling diode, a 1 mH inductor, a 220 µF capacitor and a 10 Ω load."],
    goals: [["PWM Generator (DC-DC) ونسبة التشغيل D", "PWM Generator (DC-DC) and the duty cycle D"], ["Vout = D·Vin", "Vout = D·Vin"], ["تموج تيار الملف ΔI = (Vin − Vout)·D/(f·L)", "Inductor ripple ΔI = (Vin − Vout)·D/(f·L)"]],
    model: { stop: "0.03", blocks: [pg("1e-6", 220, -70), b("V", "DCV", 30, 100, { A: "48" }), b("K", "Constant", 0, -20, { V: "0.5" }, { name: "D" }), b("PW", "PWM", 60, -26, { F: "10e3" }), b("Q", "IGBT", 110, 58), b("Dd", "Diode", 198, 110, {}, { r: 270 }),
      b("Lb", "SeriesRLC", 250, 68, { type: "L", L: "1e-3" }, { name: "L = 1 mH" }), b("IL", "CMeas", 320, 64, {}, { name: "IL" }), b("C", "SeriesRLC", 398, 100, { type: "C", C: "220e-6" }, { r: 90, name: "C = 220 µF" }), b("R", "SeriesRLC", 468, 100, { type: "R", R: "10" }, { r: 90, name: "R = 10 Ω" }),
      b("G1", "Ground", 35, 184), b("G2", "Ground", 202, 184), b("G3", "Ground", 400, 184), b("G4", "Ground", 470, 184), b("VM", "VMeas", 530, 100, {}, { name: "Vout" }), b("Mn", "Mean", 590, 105, { F: "1000" }), b("D", "Display", 650, 107, {}, { name: "Vout mean (V)" }), b("S", "Scope", 610, 0, { n: "2" })],
      lines: [ln("V:+", "Q:C", [[45, 80]]), ln("K:o1", "PW:D"), ln("PW:P", "Q:g", [[126, -9]]), ln("Q:E", "Lb:1"), ln("Q:E", "Dd:k", [[212, 80]], [212, 80]), ln("Dd:a", "G2:g"), ln("Lb:2", "IL:+"), ln("IL:-", "C:1", [[410, 80]]), ln("C:2", "G3:g"), ln("IL:-", "R:1", [[480, 80]], [410, 80]), ln("R:2", "G4:g"), ln("V:-", "G1:g"),
        ln("VM:+", "R:1", [[515, 110], [515, 80]], [480, 80]), ln("VM:-", "R:2", [[515, 130], [515, 170], [480, 170]], [480, 170]), ln("VM:v", "Mn:i1"), ln("Mn:o1", "D:i1"), ln("VM:v", "S:i1", [[575, 120], [575, 11.3]], [575, 120]), ln("IL:i", "S:i2", [[340, 22.7]])] },
    steps: [
      { t: ["دائرة القدرة", "The power stage"], add: ["V", "Q", "Dd", "Lb", "IL", "C", "R", "G1", "G2", "G3", "G4"],
        txt: [["لما يوصل الـ IGBT يمر التيار من المصدر في الملف إلى الحمل. لما يفصل، الملف يكمل التيار عبر الثنائي الحر (Freewheeling).", "When the IGBT is on, current flows from the source through the inductor to the load. When it is off, the inductor keeps the current going through the freewheeling diode."],
          ["بدون الثنائي، فتح المفتاح على ملف يولّد جهدًا هائلًا يحرق المفتاح.", "Without the diode, opening a switch on an inductor makes a huge voltage that destroys the switch."]] },
      { t: ["التحكم: PWM", "Control: PWM"], add: ["K", "PW"], dlg: "PW",
        txt: [["PWM Generator (DC-DC) يأخذ D من 0 إلى 1 ويطلع نبضات بتردد 10 kHz. D = 0.5 يعني نصف الدورة تشغيل.", "PWM Generator (DC-DC) takes D from 0 to 1 and outputs pulses at 10 kHz. D = 0.5 means on for half of each period."],
          ["الدورة 100 µs، فنحتاج Ts = 1e-6 (100 نقطة في الدورة).", "The period is 100 µs, so we need Ts = 1e-6 (100 points per period)."]] },
      { t: ["النتيجة", "The result"], add: ["VM", "Mn", "D", "S", "pg"], run: true, scope: "S", labels: [["Vout"], ["IL"]],
        txt: [["المثالي Vout = D·Vin = 24 V. المحاكاة ≈ 23.1 V لأن الـ IGBT يأخذ Vf = 1 V والثنائي 0.8 V: D(48 − 1) − (1 − D)·0.8 = 23.1 V.", "Ideally Vout = D·Vin = 24 V. The simulation gives ≈ 23.1 V because the IGBT drops Vf = 1 V and the diode 0.8 V: D(48 − 1) − (1 − D)·0.8 = 23.1 V."],
          ["تيار الملف مثلثي حول 2.3 A بتموج ΔI = (47 − 23.1) × 0.5/(10⁴ × 10⁻³) ≈ 1.2 A. البداية فيها تجاوز لأن LC تتذبذب قبل أن تستقر.", "The inductor current is a triangle around 2.3 A with ripple ΔI = (47 − 23.1) × 0.5/(10⁴ × 10⁻³) ≈ 1.2 A. The start overshoots because the LC rings before it settles."]] }],
    theory: [{ l: ["Vout (مع فقد IGBT والثنائي)", "Vout (with the IGBT and diode drops)"], th: 0.5 * 47 - 0.5 * 0.8, u: "V", tol: 0.01, sim: function (r) { return r.disp("D"); } }, { l: ["تموج تيار الملف ΔI", "Inductor current ripple ΔI"], th: (47 - 23.1) * 0.5 / (1e4 * 1e-3), u: "A", tol: 0.08, sim: function (r) { return r.range("S", 1, 0, 0.025, 0.03, "max") - r.range("S", 1, 0, 0.025, 0.03, "min"); } }],
    task: { start: "ref", sol: function (M) { setP(M, "K", "V", "0.268"); },
      txt: [["اضبط D حتى يصير Vout = 12 V (±0.3) مع الفقد الحقيقي. ابدأ بـ D = 12/48 ثم صحّح.", "Set D so that Vout = 12 V (±0.3) with the real losses. Start from D = 12/48, then correct it."], ["D(Vin − 1) − (1 − D)·0.8 = 12", "D(Vin − 1) − (1 − D)·0.8 = 12"]],
      ask: [{ l: ["D", "D"], ans: 12.8 / 47.8, tol: 0.02 }],
      check: function (res, M) { return [{ ok: showsIn(res, M, 11.7, 12.3), l: ["Display يعرض Vout بين 11.7 و12.3 V", "A Display shows Vout between 11.7 and 12.3 V"] }]; } } });


  /* "Simulink basics": lessons 4-15 are organised by the block they teach. Each one opens with the block itself: what it means, and where to find it. */
  var BASICS = {
    "sl-4": ["المكثف والقاطع: Series RLC Branch (C) وBreaker", "The capacitor and the breaker: Series RLC Branch (C) and Breaker", "SeriesRLC"],
    "sl-5": ["الملف والمفتاح المثالي: Series RLC Branch (L) وIdeal Switch وStep", "The inductor and the ideal switch: Series RLC Branch (L), Ideal Switch and Step", "IdealSwitch"],
    "sl-6": ["الـ Scope وتشغيل نفس الدائرة بقيم مختلفة", "The Scope, and running the same circuit with different values", "Scope"],
    "sl-7": ["المصدر المتردد AC Voltage Source وبلوكا RMS وFourier", "The AC Voltage Source and the RMS and Fourier blocks", "ACV"],
    "sl-8": ["بلوك Power: قراءة القدرة الفعالة والرد فعلية", "The Power block: reading real and reactive power", "Power"],
    "sl-9": ["بلوك Mux: عرض عدة إشارات معًا وتغيير تردد المصدر", "The Mux block: showing several signals together, and changing the source frequency", "Mux"],
    "sl-10": ["المحول Linear Transformer", "The Linear Transformer block", "Xfmr"],
    "sl-11": ["بلوكات الثلاثي الطور: Three-Phase Source وLoad وV-I Measurement", "The three-phase blocks: Three-Phase Source, Load and V-I Measurement", "Source3"],
    "sl-12": ["الحمل الثلاثي الطور Three-Phase Series RLC Load وبنك المكثفات", "The Three-Phase Series RLC Load and the capacitor bank", "Load3"],
    "sl-13": ["الثنائي Diode وبلوك Mean", "The Diode block and the Mean block", "Diode"],
    "sl-14": ["الثايرستور Thyristor ومولّد النبضات Pulse Generator", "The Thyristor and the Pulse Generator", "Thyristor"],
    "sl-15": ["الترانزستور IGBT وبلوك PWM", "The IGBT and the PWM block", "IGBT"]
  };
  L.forEach(function (l) {
    var B = BASICS[l.id]; if (!B) return;
    var d = SL.blocks[B[2]];
    l.sum = [l.ar + ". " + l.sum[0], l.en + ". " + l.sum[1]];
    l.ar = B[0]; l.en = B[1];
    l.steps.unshift({ t: ["ما هو البلوك وأين تجده؟", "What is the block, and where is it?"], env: "lib", lib: B[2],
      txt: [[d.n + ": " + d.brief[0], d.n + ": " + d.brief[1]],
        ["في Library Browser اكتب اسم البلوك في خانة البحث، ثم اسحبه إلى النموذج. مساره: " + d.path + ".", "In the Library Browser type the block's name in the search box, then drag it into the model. Its path: " + d.path + "."]] });
  });
  SL.lessons = L;
  SL.chapters = [["الانطلاق: أول نموذج والقياس وpowergui", "Getting started: the first model, measuring and powergui"], ["العناصر والتحكم بالزمن: المكثف والملف والمفاتيح والـ Scope", "Elements and timing: the capacitor, the inductor, switches and the Scope"], ["المصادر والقياس: المتردد وRMS والقدرة والـ Mux", "Sources and measuring: AC, RMS, power and the Mux"], ["المحولات والبلوكات الثلاثية الطور", "Transformers and the three-phase blocks"], ["أشباه الموصلات: الثنائي والثايرستور وIGBT", "Semiconductors: the diode, the thyristor and the IGBT"]];
  /* which Simulink lessons go with a lesson of the courses (lesson.html shows them under the lesson, like the MATLAB script) */
  var MAP = { "c1-variables": ["sl-1"], "c1-elements": ["sl-1", "sl-2"], "c1-resistive": ["sl-2", "sl-1"], "c1-techniques": ["sl-2"], "c1-sinusoidal": ["sl-7", "sl-3", "sl-9"], "c1-power": ["sl-8", "sl-3"],
    "c2-lc": ["sl-4", "sl-5"], "c2-coupled": ["sl-10"], "c2-first-order": ["sl-4", "sl-5"], "c2-rlc": ["sl-6"], "c2-three-phase": ["sl-11", "sl-12"], "c2-frequency": ["sl-9"], "c2-two-port": [] };
  SL.forLesson = function (id) { var k = String(id).replace(/-\d+$/, ""); return MAP[k] === undefined ? null : MAP[k]; };
  /* the model as it is at step k of a lesson (blocks added so far; the step's variant applied) */
  SL.stepModel = function (Ls, k) {
    var M = JSON.parse(JSON.stringify(Ls.model)), shown = {};
    for (var i = 0; i <= k; i++) (Ls.steps[i].add || []).forEach(function (id) { shown[id] = 1; });
    var anyAdd = Ls.steps.some(function (s, i) { return i <= k && s.add; });
    if (Ls.steps[k].mod) Ls.steps[k].mod(M);
    return { M: M, show: anyAdd ? shown : null };
  };
  /* English for every Arabic text of the lessons (bilingual pages) */
  if (CV.bi && CV.bi.add) {
    var d = {};
    function pr(x) { if (x && x.length === 2 && typeof x[0] === "string") d[x[0]] = x[1]; }
    L.forEach(function (l) { d[l.ar] = l.en; pr(l.sum); (l.goals || []).forEach(pr); l.steps.forEach(function (s) { pr(s.t); (s.txt || []).forEach(pr); pr(s.modNote); }); (l.theory || []).forEach(function (t) { pr(t.l); }); pr(l.theoryNote); if (l.task) { (l.task.txt || []).forEach(pr); (l.task.ask || []).forEach(function (a) { pr(a.l); }); } });
    SL.chapters.forEach(pr);
    Object.keys(SL.blocks || {}).forEach(function (k) { pr(SL.blocks[k].brief); });
    CV.bi.add(d);
  }
})();
