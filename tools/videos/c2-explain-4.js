/* Circuits 2 · Chapter 4 — Two-port networks (c2-two-port-1..4). */
(function () {
  "use strict";
  var CH = "Chapter 4 · Two-Port Networks";
  function mk(id, title, goals, laws, when, exs, quizzes, sumM, sumB) {
    EX.add(id, { chapter: CH, title: title, goals: goals, items: [
      ["idea", laws.idea], ["law", { label: laws.label, steps: laws.steps }], ["when", { beats: when }]
    ].concat(exs.map(function (e) { return ["ex", e]; }), quizzes.map(function (q) { return ["quiz", q]; }), [["sum", { math: sumM, beats: sumB }]]) });
  }

  mk("c2-two-port-1", "Two-Port Networks and Impedance (z) Parameters",
    [["Define a port and a two-port network.", "تعرّف المنفذ وشبكة المنفذين."], ["Write the z equations; each parameter comes from opening the other port.", "تكتب معادلات z وكل معامل بفتح المنفذ الآخر."], ["Recognise symmetric and reciprocal networks.", "تميّز الشبكة المتماثلة والمتبادلة."]],
    { idea: { label: "Four numbers describe the box", math: ["V_1 = z_{11} I_1 + z_{12} I_2, @quad V_2 = z_{21} I_1 + z_{22} I_2"], beats: [
        ["A two-port has an input port and an output port; only the terminal voltages and currents matter.", "شبكة المنفذين لها منفذ دخل ومنفذ خرج، والمهم فقط الجهود والتيارات عند الأطراف."],
        ["Four z parameters link the two voltages to the two currents.", "أربعة معاملات z تربط الجهدين بالتيارين."]] },
      label: "Open-circuit parameters", steps: [
        ["z_{11} = @frac{V_1}{I_1} @Big|_{I_2 = 0}, @quad z_{21} = @frac{V_2}{I_1} @Big|_{I_2 = 0}", "Open port 2 to find these.", "افتح المنفذ 2 لإيجادهما."],
        ["z_{12} = @frac{V_1}{I_2} @Big|_{I_1 = 0}, @quad z_{22} = @frac{V_2}{I_2} @Big|_{I_1 = 0}", "Open port 1 for these.", "افتح المنفذ 1 لهذين."],
        ["@text{Symmetric: } z_{11} = z_{22}, @quad @text{reciprocal: } z_{12} = z_{21}", "Two special cases.", "حالتان خاصتان."]] },
    ["Use z when opening a port is easy, as in T networks.", "For series connections the z parameters add.", "استخدم z عندما يكون فتح المنفذ سهلًا كما في T، وفي التوصيل على التوالي تُجمع المعاملات."].slice(0, 2).map(function (e, i) { return i ? [e, "عند ربط شبكات على التوالي تُجمع معاملات z."] : ["Use z when opening a port is easy, as in T networks.", "استخدم z عندما يكون فتح المنفذ سهلًا كما في شبكات T."]; }),
    [{ title: "Example", q: ["T network: 20 Ω and 30 Ω in series arms, 40 Ω in the shunt arm. Find the z parameters.", "شبكة T: 20 Ω و 30 Ω على التوالي و 40 Ω على التوازي. أوجد معاملات z."],
      steps: [
        ["z_{11} = 20 + 40 = 60 @Omega", "Port 2 open: current flows through 20 Ω and 40 Ω.", "المنفذ 2 مفتوح: التيار يمر في 20 Ω و 40 Ω."],
        ["z_{21} = 40 @Omega", "No current in 30 Ω, so $V_2$ is the voltage across 40 Ω.", "لا تيار في 30 Ω فـ V₂ هو جهد 40 Ω."],
        ["z_{12} = 40 @Omega, @quad z_{22} = 30 + 40 = 70 @Omega", "Open port 1 and repeat.", "افتح المنفذ 1 وكرر."],
        ["z_{12} = z_{21}", "The network is reciprocal.", "الشبكة متبادلة."]] }],
    [{ i: 0, q: "To find $z_{11}$ and $z_{21}$ we set:", opts: ["$I_2 = 0$ (open port 2)", "$V_2 = 0$", "$I_1 = 0$"], whys: ["z uses open circuits.", "Short circuit is for y.", "That gives $z_{12}$, $z_{22}$."], hints: [["z means open.", "z تعني الفتح."]] },
     { i: 1, q: "A network of resistors only is always:", opts: ["reciprocal: $z_{12} = z_{21}$", "symmetric", "without z parameters"], whys: ["No dependent sources.", "Symmetry needs $z_{11} = z_{22}$.", "They exist."], hints: [["No dependent sources.", "لا مصادر تابعة."]] },
     { i: 2, q: "The unit of z parameters:", opts: ["ohm", "siemens", "none"], whys: ["Voltage over current.", "That is y.", "No."], hints: [["V/I.", "V/I."]] }],
    ["V = z I"], [["Open a port to find each z.", "افتح منفذًا لإيجاد كل z."], ["Resistor-only networks are reciprocal.", "شبكات المقاومات متبادلة."]]);

  mk("c2-two-port-2", "Admittance (y) Parameters",
    [["Write the y equations; each parameter comes from shorting the other port.", "تكتب معادلات y وكل معامل بقصر المنفذ الآخر."], ["Compute y for a π network.", "تحسب y لشبكة π."], ["Know the π equivalent of a reciprocal network.", "تعرف مكافئ π للشبكة المتبادلة."]],
    { idea: { label: "Currents from voltages", math: ["I_1 = y_{11} V_1 + y_{12} V_2, @quad I_2 = y_{21} V_1 + y_{22} V_2"], beats: [
        ["The y parameters give the port currents from the port voltages.", "معاملات y تعطي تيارات المنافذ من جهودها."],
        ["Each one is found by shorting a port.", "ويُوجد كل منها بقصر أحد المنفذين."]] },
      label: "Short-circuit parameters", steps: [
        ["y_{11} = @frac{I_1}{V_1} @Big|_{V_2 = 0}, @quad y_{21} = @frac{I_2}{V_1} @Big|_{V_2 = 0}", "Short port 2.", "اقصر المنفذ 2."],
        ["y_{12} = @frac{I_1}{V_2} @Big|_{V_1 = 0}, @quad y_{22} = @frac{I_2}{V_2} @Big|_{V_1 = 0}", "Short port 1.", "اقصر المنفذ 1."],
        ["@text{Reciprocal: } y_{12} = y_{21}", "Then a π network is equivalent.", "عندها تكافئها شبكة π."]] },
    [["Use y when shorting a port is easy, as in π networks.", "استخدم y عندما يكون قصر المنفذ سهلًا كما في شبكات π."], ["For parallel connections the y parameters add.", "عند التوازي تُجمع معاملات y."]],
    [{ title: "Example", q: ["π network: 4 Ω at port 1, 2 Ω between the ports, 8 Ω at port 2. Find the y parameters.", "شبكة π: 4 Ω عند المنفذ 1 و 2 Ω بين المنفذين و 8 Ω عند المنفذ 2. أوجد معاملات y."],
      steps: [
        ["V_1 = I_1 (4 @par 2) = @frac{4}{3} I_1 @Rightarrow y_{11} = 0.75 S", "Port 2 shorted: the 8 Ω disappears.", "المنفذ 2 مقصور: الـ 8 Ω تختفي."],
        ["-I_2 = @frac{4}{4 + 2} I_1 = 0.5 V_1 @Rightarrow y_{21} = -0.5 S", "Current divider.", "مقسم تيار."],
        ["V_2 = I_2 (8 @par 2) = 1.6 I_2 @Rightarrow y_{22} = 0.625 S", "Now short port 1.", "الآن اقصر المنفذ 1."],
        ["y_{12} = -0.5 S = y_{21}", "Reciprocal.", "متبادلة."]] }],
    [{ i: 0, q: "To find $y_{11}$ we set:", opts: ["$V_2 = 0$ (short port 2)", "$I_2 = 0$", "$V_1 = 0$"], whys: ["y uses short circuits.", "That is for z.", "That gives $y_{12}$, $y_{22}$."], hints: [["y means short.", "y تعني القصر."]] },
     { i: 1, q: "A reciprocal network in y parameters is equivalent to:", opts: ["a π network", "a T network", "a Norton source"], whys: ["Three admittances.", "T goes with z.", "No."], hints: [["Three admittances.", "ثلاث مسامحات."]] },
     { i: 2, q: "In the example, the sign of $y_{12}$:", opts: ["negative", "positive", "zero"], whys: ["$I_1$ leaves the terminal.", "It is −0.5 S.", "The 2 Ω couples the ports."], hints: [["Check $I_1$'s direction.", "تحقق من اتجاه I₁."]] }],
    ["I = y V"], [["Short a port to find each y.", "اقصر منفذًا لإيجاد كل y."], ["Reciprocal means $y_{12} = y_{21}$.", "المتبادلة تعني y₁₂ = y₂₁."]]);

  mk("c2-two-port-3", "Hybrid (h) Parameters",
    [["Write the h equations and the unit of each parameter.", "تكتب معادلات h ووحدة كل معامل."], ["Find h by shorting port 2, then opening port 1.", "تحسب h بقصر المنفذ 2 ثم فتح المنفذ 1."], ["Know why h suits transistors.", "تعرف لماذا تُستخدم h للترانزستورات."]],
    { idea: { label: "Mixed description", math: ["V_1 = h_{11} I_1 + h_{12} V_2, @quad I_2 = h_{21} I_1 + h_{22} V_2"], beats: [
        ["Hybrid parameters mix voltages and currents: $V_1$ and $I_2$ as functions of $I_1$ and $V_2$.", "المعاملات الهجينة تخلط الجهد والتيار: V₁ و I₂ بدلالة I₁ و V₂."],
        ["That matches a transistor: a current input and a voltage output.", "وهذا يناسب الترانزستور: دخل تياري وخرج جهدي."]] },
      label: "The four h parameters", steps: [
        ["h_{11} = @frac{V_1}{I_1} @Big|_{V_2 = 0} (@Omega), @quad h_{21} = @frac{I_2}{I_1} @Big|_{V_2 = 0}", "Short port 2.", "اقصر المنفذ 2."],
        ["h_{12} = @frac{V_1}{V_2} @Big|_{I_1 = 0}, @quad h_{22} = @frac{I_2}{V_2} @Big|_{I_1 = 0} (S)", "Open port 1.", "افتح المنفذ 1."],
        ["@text{Reciprocal: } h_{12} = -h_{21}", "Note the minus sign.", "لاحظ الإشارة السالبة."]] },
    [["Use h to describe a transistor.", "استخدم h لوصف الترانزستور."], ["Use it when z or y do not exist for the network.", "واستخدمها عندما لا توجد z أو y للشبكة."]],
    [{ title: "Example", q: ["T network: 2 Ω and 3 Ω in the series arms, 6 Ω in the shunt arm. Find the h parameters.", "شبكة T: 2 Ω و 3 Ω على التوالي و 6 Ω على التوازي. أوجد المعاملات الهجينة."],
      steps: [
        ["h_{11} = 2 + 3 @par 6 = 4 @Omega", "Port 2 shorted.", "المنفذ 2 مقصور."],
        ["h_{21} = -@frac{6}{6 + 3} = -@frac{2}{3}", "Current divider.", "مقسم تيار."],
        ["h_{12} = @frac{6}{6 + 3} = @frac{2}{3}", "Port 1 open: voltage divider.", "المنفذ 1 مفتوح: مقسم جهد."],
        ["h_{22} = @frac{1}{3 + 6} = @frac{1}{9} S", "Then $h_{12} = -h_{21}$.", "ولاحظ h₁₂ = −h₂₁."]] }],
    [{ i: 0, q: "The unit of $h_{11}$:", opts: ["ohm", "siemens", "none"], whys: ["$V_1/I_1$.", "That is $h_{22}$.", "$h_{12}$ and $h_{21}$ have none."], hints: [["$V/I$.", "V/I."]] },
     { i: 1, q: "To find $h_{12}$ we set:", opts: ["$I_1 = 0$", "$V_2 = 0$", "$V_1 = 0$"], whys: ["Open port 1.", "That gives $h_{11}$, $h_{21}$.", "No."], hints: [["Which port opens?", "أي منفذ يُفتح؟"]] },
     { i: 2, q: "For a reciprocal network:", opts: ["$h_{12} = -h_{21}$", "$h_{12} = h_{21}$", "$h_{11} = h_{22}$"], whys: ["2/3 and −2/3.", "There is a minus sign.", "No."], hints: [["Look at the example.", "انظر للمثال."]] }],
    ["h: V_1, I_2 @text{ from } I_1, V_2"], [["Short port 2, then open port 1.", "اقصر المنفذ 2 ثم افتح المنفذ 1."], ["Reciprocal: $h_{12} = -h_{21}$.", "المتبادلة: h₁₂ = −h₂₁."]]);

  mk("c2-two-port-4", "Inverse Hybrid (g) Parameters",
    [["Write the g equations and relate them to h.", "تكتب معادلات g وعلاقتها بـ h."], ["Find g by opening port 2, then shorting port 1.", "تحسب g بفتح المنفذ 2 ثم قصر المنفذ 1."], ["Compute the parameters in the s domain.", "تحسب المعاملات في مجال s."]],
    { idea: { label: "The inverse of h", math: ["I_1 = g_{11} V_1 + g_{12} I_2, @quad V_2 = g_{21} V_1 + g_{22} I_2"], beats: [
        ["The g parameters give $I_1$ and $V_2$ from $V_1$ and $I_2$: a voltage input and a voltage output, like a voltage amplifier.", "معاملات g تعطي I₁ و V₂ من V₁ و I₂: دخل جهدي وخرج جهدي كمكبر جهد."]] },
      label: "The four g parameters", steps: [
        ["g_{11} = @frac{I_1}{V_1} @Big|_{I_2 = 0}, @quad g_{21} = @frac{V_2}{V_1} @Big|_{I_2 = 0}", "Open port 2.", "افتح المنفذ 2."],
        ["g_{12} = @frac{I_1}{I_2} @Big|_{V_1 = 0}, @quad g_{22} = @frac{V_2}{I_2} @Big|_{V_1 = 0}", "Short port 1.", "اقصر المنفذ 1."],
        ["L @to sL, @quad C @to @frac{1}{sC}", "In the s domain.", "في مجال s."]] },
    [["Use g for a voltage amplifier.", "استخدم g لمكبر الجهد."], ["Use it when h does not exist for the network.", "واستخدمها عندما لا توجد h للشبكة."]],
    [{ title: "Example", q: ["T network: 1 H and 1 F in the series arms, 1 Ω in the shunt arm. Find the g parameters in $s$.", "شبكة T: 1 H و 1 F على التوالي و 1 Ω على التوازي. أوجد معاملات g بدلالة s."],
      steps: [
        ["1 H @to s, @quad 1 F @to @frac{1}{s}", "Go to the s domain.", "ننتقل إلى مجال s."],
        ["g_{11} = @frac{1}{s + 1}, @quad g_{21} = @frac{1}{s + 1}", "Port 2 open; voltage divider.", "المنفذ 2 مفتوح ومقسم جهد."],
        ["g_{12} = -@frac{1}{s + 1}", "Port 1 shorted.", "المنفذ 1 مقصور."],
        ["g_{22} = @frac{1}{s} + @frac{s}{s + 1} = @frac{s^2 + s + 1}{s(s + 1)}", "The output impedance.", "معاوقة الخرج."]] }],
    [{ i: 0, q: "To find $g_{11}$ we set:", opts: ["$I_2 = 0$", "$V_2 = 0$", "$V_1 = 0$"], whys: ["Open port 2.", "That is for h.", "That gives $g_{12}$, $g_{22}$."], hints: [["Open port 2.", "افتح المنفذ 2."]] },
     { i: 1, q: "A 1 H inductor in the s domain:", opts: ["$s$", "$1/s$", "$1$"], whys: ["$sL$.", "That is the 1 F capacitor.", "No."], hints: [["$sL$.", "sL."]] },
     { i: 2, q: "In the example, $g_{22}$ at $s = 1$:", opts: ["1.5 Ω", "1 Ω", "3 Ω"], whys: ["3/2.", "$(1+1+1)/(1\\cdot 2)$.", "Divide by $s(s+1) = 2$."], hints: [["Substitute $s = 1$.", "عوّض s = 1."]] }],
    ["g: I_1, V_2 @text{ from } V_1, I_2"], [["Open port 2, then short port 1.", "افتح المنفذ 2 ثم اقصر المنفذ 1."], ["In the s domain, L becomes sL and C becomes 1/(sC).", "في مجال s يصبح L هو sL و C هو 1/(sC)."]]);
})();
