/* Circuits 2 · Chapter 2 — First-order RL/RC circuits and the parallel RLC circuit (c2-first-order-1..4, c2-rlc-1..3).
   English on screen; the Arabic of each beat is the subtitle track. Numbers follow c2-ch2.js. */
(function () {
  "use strict";
  var CH = "Chapter 2 · First-Order and Second-Order Circuits";

  EX.add("c2-first-order-1", {
    chapter: CH, title: "The Natural Response of an RL Circuit",
    goals: [["Derive $i(t) = I_0 e^{-t/\\tau}$ for a source-free RL circuit.", "تشتق i(t) = I₀e^(−t/τ) لدائرة RL بلا مصدر."],
      ["Find the time constant $\\tau = L/R_{eq}$.", "تحسب ثابت الزمن τ = L/R المكافئة."],
      ["Find the values at $0^-$ and $0^+$ and the dissipated energy.", "تحسب القيم عند 0⁻ و 0⁺ والطاقة المبددة."]],
    items: [
      ["idea", { label: "A source-free RL circuit", math: ["L @frac{di}{dt} + R i = 0 @quad @Rightarrow @quad i(t) = I_0 e^{-t/@tau}"], beats: [
        ["The natural response happens when the sources are suddenly removed: the energy stored in the inductor is released into the resistors.", "الاستجابة الطبيعية تحدث عندما تُفصل المصادر فجأة، فتُفرَّغ الطاقة المخزنة في الملف داخل المقاومات."],
        ["Before the switching the inductor is a short circuit in DC, which gives $i(0^-) = I_0$. After it, KVL gives $L di/dt + Ri = 0$.", "قبل التبديل الملف قصر في DC فنجد i(0⁻) = I₀. وبعده تعطينا KVL المعادلة L di/dt + Ri = 0."],
        ["The solution is an exponential with time constant $\\tau = L/R$. The current cannot jump: $i(0^+) = i(0^-)$.", "حلها أسّي بثابت زمن τ = L/R، والتيار لا يقفز: i(0⁺) = i(0⁻)."]] }],
      ["law", { label: "Everything from the current", steps: [
        ["i(t) = I_0 e^{-t/@tau}, @quad @tau = @frac{L}{R_{eq}}", "$R_{eq}$ is the resistance seen from the two terminals of the inductor.", "R المكافئة هي المرئية من طرفي الملف."],
        ["v(t) = R I_0 e^{-t/@tau}", "The resistor voltage follows the current.", "جهد المقاومة يتبع التيار."],
        ["p = R I_0^2 e^{-2t/@tau}", "The power decays twice as fast.", "القدرة تتلاشى بسرعة مضاعفة."],
        ["w(@inf) = @frac{1}{2} L I_0^2", "All the stored energy ends up as heat.", "كل الطاقة المخزنة تتحول إلى حرارة."]] }],
      ["when", { beats: [
        ["Step 1: find $I_0$ from the circuit before the switching (the inductor is a short).", "الخطوة 1: أوجد I₀ من الدائرة قبل التبديل (الملف قصر)."],
        ["Step 2: find $R_{eq}$ after the switching, from the inductor terminals.", "الخطوة 2: أوجد R المكافئة بعد التبديل من طرفي الملف."],
        ["Step 3: $\\tau = L/R_{eq}$. Then write $i = I_0 e^{-t/\\tau}$.", "الخطوة 3: τ = L/R ثم اكتب i = I₀e^(−t/τ)."]] }],
      ["ex", { title: "Example 1", q: ["A 50 mH inductor carries $i_L(0^-) = 2$ A and sits in parallel with 10 Ω. After the switch it sees 10 Ω ∥ 10 Ω. Find the values and $v_L(t)$.", "ملف 50 mH فيه i_L(0⁻) = 2 A وعلى التوازي مع 10 Ω، وبعد التبديل يرى 10 Ω ∥ 10 Ω. أوجد القيم و v_L(t)."],
        steps: [
          ["i_L(0^+) = i_L(0^-) = 2 A", "The inductor current does not change instantly.", "تيار الملف لا يتغير لحظيًا."],
          ["v_L(0^-) = 2 @times 10 = 20 V", "Before the switching the voltage is 20 V.", "قبل التبديل الجهد 20 V."],
          ["R_{eq} = 10 @par 10 = 5 @Omega @quad @Rightarrow @quad v_L(0^+) = 5 @times 2 = 10 V", "After it, the voltage jumps from 20 V to 10 V.", "بعده يقفز الجهد من 20 V إلى 10 V."],
          ["@tau = @frac{0.05}{5} = 0.01 s @quad @Rightarrow @quad v_L(t) = 10 e^{-100t} V", "The time constant gives the exponential.", "ثابت الزمن يعطينا الأسّي."]],
        check: [["The current stayed at 2 A, but the voltage jumped. That is the inductor's rule.", "التيار بقي 2 A لكن الجهد قفز، وهذه قاعدة الملف."]] }],
      ["ex", { title: "Example 2", q: ["A 40 V source with 2 Ω, 4 Ω, 12 Ω, 16 Ω and a 2 H inductor. The switch has been closed for a long time and opens at $t = 0$. Find $i(t)$.", "مصدر 40 V مع 2 Ω و 4 Ω و 12 Ω و 16 Ω وملف 2 H. المفتاح مغلق طويلًا ثم يُفتح عند t = 0. أوجد i(t)."],
        steps: [
          ["4 @par 12 = 3 @Omega @quad @Rightarrow @quad i_1 = @frac{40}{2 + 3} = 8 A", "Before: the inductor is a short, which shorts the 16 Ω.", "قبل التبديل الملف قصر فيقصر 16 Ω."],
          ["i(0^-) = @frac{12}{16} @times 8 = 6 A", "Current divider gives the inductor current.", "مقسم التيار يعطي تيار الملف."],
          ["R_{eq} = (12 + 4) @par 16 = 8 @Omega, @quad @tau = @frac{2}{8} = @frac{1}{4} s", "After: the resistance seen by the inductor.", "بعده: المقاومة التي يراها الملف."],
          ["i(t) = 6 e^{-4t} A", "The final answer.", "النتيجة النهائية."]] }],
      ["quiz", { i: 0, q: "The time constant of an RL circuit:", opts: ["L/R", "RL", "R/L"],
        whys: ["$\\tau = L/R$.", "That does not give seconds.", "That is $1/\\tau$."], hints: [["Henry per ohm is a second.", "الهنري على الأوم يعطي ثانية."]] }],
      ["quiz", { i: 1, q: "After one time constant the natural-response current equals:", opts: ["36.8% of the initial value", "63.2%", "zero"],
        whys: ["$e^{-1} = 0.368$.", "That is for the growth in the step response.", "It takes about $5\\tau$."], hints: [["Evaluate $e^{-1}$.", "احسب e⁻¹."]] }],
      ["quiz", { i: 2, q: "At $t = 0^+$ in an RL circuit:", opts: ["the inductor current equals its value at $0^-$", "the inductor voltage equals its value at $0^-$", "the inductor current is zero"],
        whys: ["It cannot jump.", "The voltage may jump.", "It stays at $I_0$."], hints: [["Which quantity cannot jump?", "أي كمية لا تقفز؟"]] }],
      ["sum", { math: ["i = I_0 e^{-t/@tau}, @quad @tau = L/R_{eq}"], beats: [
        ["Find $I_0$ before the switching and $R_{eq}$ after it.", "أوجد I₀ قبل التبديل و R المكافئة بعده."],
        ["The inductor current never jumps; its voltage can.", "تيار الملف لا يقفز وجهده يمكن أن يقفز."],
        ["The energy $\\tfrac{1}{2}LI_0^2$ is dissipated in the resistors.", "الطاقة ½LI₀² تتبدد في المقاومات."]] }]
    ]
  });

  EX.add("c2-first-order-2", {
    chapter: CH, title: "The Natural Response of an RC Circuit",
    goals: [["Derive $v(t) = V_0 e^{-t/\\tau}$ for a source-free RC circuit.", "تشتق v(t) = V₀e^(−t/τ) لدائرة RC بلا مصدر."],
      ["Find $\\tau = R_{eq}C$ and the initial voltage from the circuit before the switching.", "تحسب τ = R_eq C والجهد الابتدائي من الدائرة قبل التبديل."],
      ["Find the currents, the voltages and the energy.", "تحسب التيارات والجهود والطاقة."]],
    items: [
      ["idea", { label: "A source-free RC circuit", math: ["C @frac{dv}{dt} + @frac{v}{R} = 0 @quad @Rightarrow @quad v(t) = V_0 e^{-t/@tau}"], beats: [
        ["In DC the capacitor is an open circuit, and its voltage cannot change instantly.", "في DC المكثف دائرة مفتوحة، وجهده لا يتغير لحظيًا."],
        ["When the source is removed, KCL gives $C dv/dt + v/R = 0$. The solution has the same exponential form, with $\\tau = RC$.", "عند فصل المصدر تعطي KCL: C dv/dt + v/R = 0، وحلها نفس الشكل الأسّي مع τ = RC."]] }],
      ["law", { label: "Everything from the voltage", steps: [
        ["v(t) = V_0 e^{-t/@tau}, @quad @tau = R_{eq} C", "The resistance is the one seen from the capacitor terminals.", "المقاومة هي المرئية من طرفي المكثف."],
        ["i(t) = @frac{V_0}{R} e^{-t/@tau}", "The current is the voltage over $R$.", "التيار هو الجهد على R."],
        ["w(@inf) = @frac{1}{2} C V_0^2", "The total energy dissipated equals the stored energy.", "الطاقة الكلية المبددة تساوي المخزنة."]] }],
      ["when", { beats: [
        ["Find $V_0$ first: the capacitor is open before the switching, so use a voltage divider.", "أوجد V₀ أولًا: المكثف مفتوح قبل التبديل فاستخدم مقسم الجهد."],
        ["After the switching, find $R_{eq}$ from the capacitor terminals.", "بعد التبديل أوجد R المكافئة من طرفي المكثف."]] }],
      ["ex", { title: "Example 1", q: ["A capacitor $v_C(0) = 15$ V, $C = 0.1$ F, with 5 Ω ∥ (8 Ω + 12 Ω). Find $v_C$, $v_x$ (across 12 Ω) and $i_x$.", "مكثف v_C(0) = 15 V و C = 0.1 F مع 5 Ω ∥ (8 Ω + 12 Ω). أوجد v_C و v_x (على 12 Ω) و i_x."],
        steps: [
          ["R_{eq} = 5 @par 20 = 4 @Omega, @quad @tau = 4 @times 0.1 = 0.4 s", "The resistance seen by the capacitor.", "المقاومة التي يراها المكثف."],
          ["v_C = 15 e^{-2.5t} V", "Time constant gives the exponential.", "ثابت الزمن يعطي الأسّي."],
          ["v_x = @frac{12}{20} v_C = 9 e^{-2.5t} V, @quad i_x = 0.75 e^{-2.5t} A", "A voltage divider on the 20 Ω branch.", "مقسم جهد على الفرع 20 Ω."]] }],
      ["ex", { title: "Example 2", q: ["A 20 V source with 3 Ω, 9 Ω, 1 Ω and a 20 mF capacitor. The switch opens at $t = 0$. Find $v(t)$ and the initial energy.", "مصدر 20 V مع 3 Ω و 9 Ω و 1 Ω ومكثف 20 mF؛ يُفتح المفتاح عند t = 0. أوجد v(t) والطاقة الابتدائية."],
        steps: [
          ["v_C(0) = @frac{9}{12}(20) = 15 V", "Before: the capacitor is open, so a voltage divider gives 15 V.", "قبل التبديل المكثف مفتوح فيعطي المقسم 15 V."],
          ["R_{eq} = 1 + 9 = 10 @Omega, @quad @tau = 10 @times 0.02 = 0.2 s", "After: 1 Ω in series with 9 Ω.", "بعده: 1 Ω على التوالي مع 9 Ω."],
          ["v(t) = 15 e^{-5t} V, @quad w(0) = @frac{1}{2}(0.02)(15)^2 = 2.25 J", "The voltage and the initial energy.", "الجهد والطاقة الابتدائية."]] }],
      ["quiz", { i: 0, q: "$\\tau$ for 10 kΩ and 100 µF:", opts: ["1 s", "0.1 s", "100 s"],
        whys: ["$10^4 \\times 10^{-4} = 1$.", "$10^4 \\times 10^{-4} = 1$, not 0.1.", "$\\tau = RC$ is not multiplied by 100."], hints: [["$\\tau = RC$.", "τ = RC."]] }],
      ["quiz", { i: 1, q: "$V_0 = 12$ V. After $2\\tau$:", opts: ["1.62 V", "4.42 V", "0 V"],
        whys: ["$12e^{-2} = 1.62$.", "That is after one $\\tau$.", "It has not reached zero."], hints: [["Evaluate $12e^{-2}$.", "احسب 12e⁻²."]] }],
      ["quiz", { i: 2, q: "Long before the switching, the capacitor is:", opts: ["open", "short", "always at 0 V"],
        whys: ["In DC it is open.", "That is the inductor.", "It has a voltage."], hints: [["What does a capacitor do in DC?", "ماذا يفعل المكثف في DC؟"]] }],
      ["sum", { math: ["v = V_0 e^{-t/@tau}, @quad @tau = R_{eq} C"], beats: [
        ["The capacitor voltage never jumps and decays exponentially.", "جهد المكثف لا يقفز ويتلاشى أسّيًا."],
        ["$V_0$ comes from before the switching, $R_{eq}$ from after.", "V₀ من قبل التبديل و R المكافئة من بعده."],
        ["The stored energy $\\tfrac{1}{2}CV_0^2$ is dissipated.", "الطاقة المخزنة ½CV₀² تتبدد."]] }]
    ]
  });

  EX.add("c2-first-order-3", {
    chapter: CH, title: "The Step Response of an RL Circuit",
    goals: [["Find $i(t)$ when a DC source is suddenly applied to an RL circuit.", "تشتق i(t) عند تطبيق مصدر DC فجأة على دائرة RL."],
      ["Use the general form $i = i_\\infty + (i_0 - i_\\infty)e^{-t/\\tau}$.", "تستخدم الصيغة العامة i = i∞ + (i₀ − i∞)e^(−t/τ)."],
      ["Find the inductor voltage and the time it reaches a value.", "تحسب جهد الملف ولحظة وصوله قيمة معينة."]],
    items: [
      ["idea", { label: "Final value plus a decaying part", math: ["i(t) = i_{@inf} + (i_0 - i_{@inf}) e^{-t/@tau}"], beats: [
        ["After a sudden switching the current moves from its initial value $i_0$ to a final value $i_\\infty$ along an exponential.", "بعد تبديل مفاجئ ينتقل التيار من قيمته الابتدائية i₀ إلى قيمته النهائية i∞ أسّيًا."],
        ["The time constant is $\\tau = L/R_{Th}$, with $R_{Th}$ seen from the inductor terminals.", "ثابت الزمن τ = L/R_Th حيث R_Th مرئية من طرفي الملف."]] }],
      ["law", { label: "Step response of RL", steps: [
        ["i(t) = i_{@inf} + (i_0 - i_{@inf}) e^{-t/@tau}", "The general form for any first-order circuit.", "الصيغة العامة لأي دائرة من الرتبة الأولى."],
        ["I_0 = 0: @quad i = @frac{V_s}{R}(1 - e^{-t/@tau})", "With no initial current the current rises to $V_s/R$.", "بلا تيار ابتدائي يرتفع التيار إلى V_s/R."],
        ["v_L = L @frac{di}{dt} = (V_s - I_0 R) e^{-t/@tau}", "The inductor voltage jumps at $0^+$ and decays.", "جهد الملف يقفز عند 0⁺ ثم يتلاشى."]] }],
      ["when", { beats: [
        ["$i_0$ comes from before the switching, $i_\\infty$ from after it (the inductor is a short), and $R_{Th}$ from the inductor terminals.", "i₀ من قبل التبديل و i∞ من بعده (الملف قصر) و R_Th من طرفي الملف."]] }],
      ["ex", { title: "Example 1", q: ["The switch was in position a for a long time (the inductor carries 8 A the opposite way). It moves to b: 24 V, 2 Ω, 200 mH. Find $i(t)$, $v(t)$ and when $v = 24$ V.", "المفتاح في a طويلًا (الملف يحمل 8 A بعكس الاتجاه) ثم ينتقل إلى b: 24 V و 2 Ω وملف 200 mH. أوجد i(t) و v(t) ومتى يصير v = 24 V."],
        steps: [
          ["i_0 = -8 A, @quad i_{@inf} = @frac{24}{2} = 12 A, @quad @tau = @frac{0.2}{2} = 0.1 s", "The three ingredients.", "المكونات الثلاثة."],
          ["i = 12 + (-8 - 12) e^{-10t} = 12 - 20 e^{-10t} A", "Substitute in the general form.", "نعوّض في الصيغة العامة."],
          ["v = L @frac{di}{dt} = 0.2 @times 200 e^{-10t} = 40 e^{-10t} V", "At $0^+$ the voltage jumps to 40 V.", "عند 0⁺ يقفز الجهد إلى 40 V."],
          ["24 = 40 e^{-10t} @quad @Rightarrow @quad t = 0.1 ln @frac{40}{24} = 51.08 ms", "Solve for the time.", "نحل لإيجاد الزمن."]] }],
      ["ex", { title: "Example 2", q: ["A 10 V source with 2 Ω, 3 Ω and a 1/3 H inductor. The switch shorting the 3 Ω has been closed a long time and opens at $t = 0$. Find $i(t)$.", "مصدر 10 V مع 2 Ω و 3 Ω وملف 1/3 H. المفتاح الذي يقصر 3 Ω مغلق طويلًا ثم يُفتح عند t = 0. أوجد i(t)."],
        steps: [
          ["i(0^-) = @frac{10}{2} = 5 A", "Before: only 2 Ω limits the current, and it does not jump.", "قبل التبديل 2 Ω فقط تحدد التيار، ولا يقفز."],
          ["i(@inf) = @frac{10}{2 + 3} = 2 A", "After a long time the inductor is a short again.", "بعد زمن طويل الملف قصر مرة أخرى."],
          ["R_{Th} = 5 @Omega, @quad @tau = @frac{1/3}{5} = @frac{1}{15} s", "The time constant.", "ثابت الزمن."],
          ["i(t) = 2 + (5 - 2) e^{-15t} = 2 + 3 e^{-15t} A", "The current decays from 5 A to 2 A.", "التيار يتلاشى من 5 A إلى 2 A."]] }],
      ["quiz", { i: 0, q: "$I_0 = 0$, $\\tau = 2$ ms, $V_s/R = 5$ A. The current at 2 ms:", opts: ["3.16 A", "1.84 A", "5 A"],
        whys: ["$5(1 - e^{-1}) = 3.16$.", "That is for a decay.", "It takes about $5\\tau$."], hints: [["Use $5(1 - e^{-t/\\tau})$.", "استخدم 5(1 − e^(−t/τ))."]] }],
      ["quiz", { i: 1, q: "In the final steady state the inductor is:", opts: ["a short circuit", "an open circuit", "a zero-current source"],
        whys: ["$i_\\infty$ is computed with the inductor as a short.", "That is the capacitor.", "It carries $i_\\infty$."], hints: [["Think of DC.", "فكّر في DC."]] }],
      ["quiz", { i: 2, q: "$i_0 = 2$, $i_\\infty = 10$, $\\tau = 1$ s. Then $i(t) =$", opts: ["$10 - 8e^{-t}$", "$2 + 8e^{-t}$", "$10e^{-t}$"],
        whys: ["$i_\\infty + (i_0 - i_\\infty)e^{-t/\\tau}$.", "As $t \\to \\infty$ it must reach 10.", "That is a decay."], hints: [["Check $t = 0$ and $t \\to \\infty$.", "تحقق عند t = 0 وعند t → ∞."]] }],
      ["sum", { math: ["i = i_{@inf} + (i_0 - i_{@inf}) e^{-t/@tau}"], beats: [
        ["Three ingredients: $i_0$, $i_\\infty$ and $\\tau = L/R_{Th}$.", "ثلاثة مكونات: i₀ و i∞ و τ = L/R_Th."],
        ["The current moves smoothly; the inductor voltage may jump.", "التيار يتحرك بسلاسة، وجهد الملف قد يقفز."]] }]
    ]
  });

  EX.add("c2-first-order-4", {
    chapter: CH, title: "The Step Response of an RC Circuit and the General Solution",
    goals: [["Solve an RC circuit with a DC source using a Thévenin or Norton equivalent.", "تحل دائرة RC مع مصدر DC بمكافئ ثيفنن أو نورتن."],
      ["Apply $v = v_\\infty + (v_0 - v_\\infty)e^{-t/\\tau}$ to any first-order circuit.", "تطبق v = v∞ + (v₀ − v∞)e^(−t/τ) لأي دائرة رتبة أولى."],
      ["Find the time needed to reach a given value.", "تجد الزمن اللازم للوصول إلى قيمة معينة."]],
    items: [
      ["idea", { label: "One formula for every first-order circuit", math: ["x(t) = x_{@inf} + (x_0 - x_{@inf}) e^{-t/@tau}"], beats: [
        ["The capacitor voltage is $v_C = v_\\infty + (v_0 - v_\\infty)e^{-t/\\tau}$ with $\\tau = R_{Th}C$.", "جهد المكثف v_C = v∞ + (v₀ − v∞)e^(−t/τ) مع τ = R_Th C."],
        ["Both $v_0$ and $v_\\infty$ are found with the capacitor open, before and after the switching.", "كل من v₀ و v∞ يُحسب والمكثف مفتوح، قبل التبديل وبعده."],
        ["To find when $x$ reaches a value: $t = \\tau \\ln\\frac{x_0 - x_\\infty}{x(t) - x_\\infty}$.", "ولإيجاد زمن وصول x إلى قيمة معينة: t = τ ln[(x₀ − x∞)/(x(t) − x∞)]."]] }],
      ["when", { beats: [
        ["Always find the capacitor voltage first, then the current and everything else.", "أوجد جهد المكثف أولًا دائمًا، ثم التيار وباقي الكميات."]] }],
      ["ex", { title: "Example 1", q: ["The switch was in position 1 for a long time (40 V, 20 kΩ and 60 kΩ), then moves to 2 (−75 V through 40 kΩ and 160 kΩ, with 8 kΩ in series). $C = 0.25$ µF. Find $v_o$ and $i_o$.", "المفتاح في 1 طويلًا (40 V و 20 kΩ و 60 kΩ) ثم ينتقل إلى 2 (−75 V عبر 40 kΩ و 160 kΩ مع 8 kΩ). C = 0.25 µF. أوجد v_o و i_o."],
        steps: [
          ["v_0 = 40 @times @frac{60}{80} = 30 V", "Before: a voltage divider with the capacitor open.", "قبل التبديل: مقسم جهد والمكثف مفتوح."],
          ["V_{oc} = @frac{160}{200}(-75) = -60 V, @quad R_{Th} = 8 + 40 @par 160 = 40 k@Omega", "After: the Thévenin equivalent seen by the capacitor.", "بعده: مكافئ ثيفنن الذي يراه المكثف."],
          ["@tau = 40k @times 0.25 @mu = 10 ms @quad @Rightarrow @quad v_o = -60 + 90 e^{-100t} V", "Substitute in the general form.", "نعوّض في الصيغة العامة."],
          ["i_o = C @frac{dv}{dt} = -2.25 e^{-100t} mA", "The current is $C$ times the derivative.", "التيار = C × المشتقة."]] }],
      ["ex", { title: "Example 2", q: ["The switch moves from a (40 V, 20 Ω and 60 Ω) to b (90 V through 400 kΩ). $C = 0.5$ µF. Find $v_C$, $i$, and when $v_C = 0$.", "المفتاح ينتقل من a (40 V و 20 Ω و 60 Ω) إلى b (90 V عبر 400 kΩ). C = 0.5 µF. أوجد v_C و i ومتى يصير v_C = 0."],
        steps: [
          ["v_0 = -40 @times @frac{60}{80} = -30 V, @quad v_{@inf} = 90 V", "The polarity is reversed in the figure, so $v_0$ is negative.", "القطبية معكوسة في الشكل فـ v₀ سالب."],
          ["@tau = 400k @times 0.5 @mu = 0.2 s @quad @Rightarrow @quad v_C = 90 - 120 e^{-5t} V", "Substitute in the general form.", "نعوّض في الصيغة العامة."],
          ["i = C @frac{dv}{dt} = 300 e^{-5t} @mu A", "The charging current.", "تيار الشحن."],
          ["0 = 90 - 120 e^{-5t} @quad @Rightarrow @quad t = @frac{1}{5} ln @frac{4}{3} = 57.54 ms", "Solve for the time.", "نحل لإيجاد الزمن."]] }],
      ["ex", { title: "Example 3", q: ["A 7.5 mA source with 20 kΩ and 30 kΩ and a 0.1 µF capacitor without charge; the switch closes at $t = 0$. Find $i(t)$ and $v(t)$.", "مصدر 7.5 mA مع 20 kΩ و 30 kΩ ومكثف 0.1 µF بلا شحنة؛ يُغلق المفتاح عند t = 0. أوجد i(t) و v(t)."],
        steps: [
          ["i(0^+) = 7.5 @times @frac{20}{50} = 3 mA, @quad i(@inf) = 0", "An uncharged capacitor is a short at the first instant.", "المكثف غير المشحون قصر في اللحظة الأولى."],
          ["@tau = 50k @times 0.1 @mu = 5 ms @quad @Rightarrow @quad i = 3 e^{-200t} mA", "The current decays.", "التيار يتلاشى."],
          ["v_C = 150(1 - e^{-200t}) V, @quad v = v_C + 30k @cdot i = 150 - 60 e^{-200t} V", "The capacitor ends at $7.5 mA × 20 kΩ$.", "المكثف ينتهي عند 7.5 mA × 20 kΩ."]] }],
      ["quiz", { i: 0, q: "$v_0 = 0$, $v_\\infty = 10$ V. After one $\\tau$:", opts: ["6.32 V", "3.68 V", "10 V"],
        whys: ["$10(1 - e^{-1}) = 6.32$.", "That is what remains to be charged.", "That takes about $5\\tau$."], hints: [["Use $10(1 - e^{-1})$.", "استخدم 10(1 − e⁻¹)."]] }],
      ["quiz", { i: 1, q: "To find $\\tau$ in a complex RC circuit use:", opts: ["$R_{Th}$ from the capacitor terminals", "the sum of all resistors", "the smallest resistor"],
        whys: ["$\\tau = R_{Th}C$.", "Only the resistance seen by the capacitor counts.", "No."], hints: [["Remove the capacitor and look back.", "انزع المكثف وانظر للخلف."]] }],
      ["quiz", { i: 2, q: "The capacitor current in DC steady state:", opts: ["zero", "maximum", "$V/R$"],
        whys: ["The capacitor is open.", "The maximum is at $0^+$.", "That is at $0^+$ if $v_0 = 0$."], hints: [["What does a capacitor do in DC?", "ماذا يفعل المكثف في DC؟"]] }],
      ["sum", { math: ["v_C = v_{@inf} + (v_0 - v_{@inf}) e^{-t/@tau}"], beats: [
        ["Find $v_0$ and $v_\\infty$ with the capacitor open; find $\\tau$ from $R_{Th}C$.", "أوجد v₀ و v∞ والمكثف مفتوح، و τ من R_Th C."],
        ["The same formula works for every first-order circuit.", "نفس الصيغة تعمل لكل دائرة من الرتبة الأولى."]] }]
    ]
  });

  EX.add("c2-rlc-1", {
    chapter: CH, title: "The Natural Response of a Parallel RLC Circuit: Introduction",
    goals: [["Derive the second-order differential equation of a parallel RLC circuit.", "تشتق المعادلة التفاضلية من الرتبة الثانية لدائرة RLC متوازية."],
      ["Compute $\\alpha$, $\\omega_0$ and the roots $s_1$, $s_2$.", "تحسب α و ω₀ والجذرين s₁ و s₂."],
      ["Decide: overdamped, underdamped or critically damped.", "تحدد نوع الاستجابة: فوق، تحت، أو حرج التخميد."]],
    items: [
      ["idea", { label: "Two storage elements, second order", math: ["@frac{d^2 v}{dt^2} + @frac{1}{RC} @frac{dv}{dt} + @frac{v}{LC} = 0"], beats: [
        ["With an inductor and a capacitor, KCL at the node gives a second-order equation.", "مع ملف ومكثف تعطي KCL عند العقدة معادلة من الرتبة الثانية."],
        ["Try $v = e^{st}$. It gives the characteristic equation $s^2 + s/(RC) + 1/(LC) = 0$.", "نجرب v = e^(st) فنحصل على المعادلة المميزة s² + s/(RC) + 1/(LC) = 0."]] }],
      ["law", { label: "The two numbers that decide everything", steps: [
        ["@alpha = @frac{1}{2RC}, @quad @omega_0 = @frac{1}{@sqrt{LC}}", "$\\alpha$ is the damping; $\\omega_0$ is the natural frequency.", "α هو التخميد، و ω₀ هو التردد الطبيعي."],
        ["s_{1,2} = -@alpha @pm @sqrt{@alpha^2 - @omega_0^2}", "The two roots.", "الجذران."],
        ["@alpha^2 > @omega_0^2: @text{over}, @quad @alpha^2 < @omega_0^2: @text{under}, @quad @alpha = @omega_0: @text{critical}", "Compare $\\alpha^2$ with $\\omega_0^2$.", "قارن α² بـ ω₀²."]] }],
      ["when", { beats: [
        ["Critical damping happens when $\\alpha = \\omega_0$, that is $R = \\tfrac{1}{2}\\sqrt{L/C}$.", "التخميد الحرج عندما α = ω₀، أي R = ½√(L/C)."]] }],
      ["ex", { title: "Example", q: ["$R = 200\\ \\Omega$, $L = 50$ mH, $C = 0.2\\ \\mu$F. Find the roots and the type. Repeat for $R = 312.5\\ \\Omega$ and find $R$ for critical damping.", "R = 200 Ω و L = 50 mH و C = 0.2 µF. أوجد الجذرين والنوع، ثم كرر لـ R = 312.5 Ω وأوجد R للتخميد الحرج."],
        steps: [
          ["@alpha = @frac{10^6}{2 @times 200 @times 0.2} = 1.25 @times 10^4 rad/s, @quad @omega_0^2 = 10^8", "Compute $\\alpha$ and $\\omega_0^2$.", "نحسب α و ω₀²."],
          ["s_1 = -12500 + 7500 = -5000, @quad s_2 = -20000 rad/s", "$\\omega_0^2 < \\alpha^2$: overdamped.", "ω₀² < α²: فوق التخميد."],
          ["R = 312.5 @Omega: @quad @alpha = 8000, @quad s_{1,2} = -8000 @pm j6000", "$\\alpha^2 < \\omega_0^2$: underdamped.", "α² < ω₀²: تحت التخميد."],
          ["@frac{1}{2RC} = 10^4 @quad @Rightarrow @quad R = 250 @Omega", "Critical damping.", "التخميد الحرج."]] }],
      ["quiz", { i: 0, q: "$\\alpha = 500$, $\\omega_0 = 400$:", opts: ["overdamped", "underdamped", "critically damped"],
        whys: ["$\\omega_0 < \\alpha$.", "That is the opposite.", "They are not equal."], hints: [["Compare $\\alpha$ with $\\omega_0$.", "قارن α مع ω₀."]] }],
      ["quiz", { i: 1, q: "$\\alpha$ in a parallel RLC circuit:", opts: ["$1/(2RC)$", "$R/(2L)$", "$1/\\sqrt{LC}$"],
        whys: ["For the parallel circuit.", "That is for the series circuit.", "That is $\\omega_0$."], hints: [["Parallel: $R$ is in the denominator.", "التوازي: R في المقام."]] }],
      ["quiz", { i: 2, q: "Increasing $R$ in the parallel circuit:", opts: ["reduces $\\alpha$ toward underdamped", "increases $\\alpha$", "has no effect"],
        whys: ["$\\alpha = 1/2RC$.", "$R$ is in the denominator.", "It does have an effect."], hints: [["$\\alpha = 1/(2RC)$.", "α = 1/(2RC)."]] }],
      ["sum", { math: ["@alpha = @frac{1}{2RC}, @quad @omega_0 = @frac{1}{@sqrt{LC}}"], beats: [
        ["Compute $\\alpha$ and $\\omega_0$, then compare their squares.", "احسب α و ω₀ ثم قارن مربعيهما."],
        ["That tells you the shape of the whole response.", "وهذا يحدد شكل الاستجابة كلها."]] }]
    ]
  });

  EX.add("c2-rlc-2", {
    chapter: CH, title: "The Forms of the Natural Response of a Parallel RLC Circuit",
    goals: [["Find the constants from $v(0^+)$ and $dv(0^+)/dt$.", "تحسب الثوابت من v(0⁺) و dv(0⁺)/dt."],
      ["Write the solution for each damping case.", "تكتب الحل لكل حالة تخميد."],
      ["Explain $\\omega_d$ and $\\alpha$ in the oscillating response.", "تفسر ω_d و α في الاستجابة المتذبذبة."]],
    items: [
      ["idea", { label: "Three forms", table: [["Case", "Condition", "Solution"], ["Overdamped", "$\\alpha^2 > \\omega_0^2$", "$A_1e^{s_1t} + A_2e^{s_2t}$"], ["Underdamped", "$\\alpha^2 < \\omega_0^2$", "$e^{-\\alpha t}(B_1\\cos\\omega_dt + B_2\\sin\\omega_dt)$"], ["Critical", "$\\alpha = \\omega_0$", "$(D_1t + D_2)e^{-\\alpha t}$"]], beats: [
        ["Each damping case has its own form of solution, with two constants.", "لكل حالة تخميد شكل حل خاص بها فيه ثابتان."],
        ["In the underdamped case, $\\omega_d = \\sqrt{\\omega_0^2 - \\alpha^2}$ is the damped frequency.", "في تحت التخميد ω_d = √(ω₀² − α²) هو التردد المخمَّد."]] }],
      ["law", { label: "The initial conditions", steps: [
        ["v(0^+) = V_0", "The capacitor voltage does not jump.", "جهد المكثف لا يقفز."],
        ["i_C(0^+) = -@frac{V_0}{R} - I_0", "KCL at $0^+$ with the inductor current $I_0$.", "KCL عند 0⁺ مع تيار الملف I₀."],
        ["@frac{dv(0^+)}{dt} = @frac{i_C(0^+)}{C}", "These two give the two constants.", "هذان يعطيان الثابتين."]] }],
      ["when", { beats: [
        ["Order of work: $\\alpha$ and $\\omega_0$, then the type, then $v(0^+)$ and $dv(0^+)/dt$, then the constants.", "ترتيب العمل: α و ω₀ ثم النوع ثم v(0⁺) و dv(0⁺)/dt ثم الثابتان."]] }],
      ["ex", { title: "Example 1", q: ["$R = 200\\ \\Omega$, $L = 50$ mH, $C = 0.2\\ \\mu$F, $V_0 = 12$ V, $I_0 = 30$ mA. Find $v(t)$.", "R = 200 Ω و L = 50 mH و C = 0.2 µF و V₀ = 12 V و I₀ = 30 mA. أوجد v(t)."],
        steps: [
          ["i_R(0^+) = @frac{12}{200} = 60 mA, @quad i_C(0^+) = -60 - 30 = -90 mA", "KCL at $0^+$.", "KCL عند 0⁺."],
          ["@frac{dv(0^+)}{dt} = @frac{-0.09}{0.2 @mu} = -450 kV/s", "Divide the capacitor current by $C$.", "نقسم تيار المكثف على C."],
          ["12 = A_1 + A_2, @quad -450000 = -5000 A_1 - 20000 A_2", "The roots are $-5000$ and $-20000$: overdamped.", "الجذران −5000 و −20000: فوق التخميد."],
          ["A_1 = -14, @quad A_2 = 26 @quad @Rightarrow @quad v = -14 e^{-5000t} + 26 e^{-20000t} V", "Solve the two equations.", "نحل المعادلتين."]] }],
      ["ex", { title: "Example 2", q: ["$C = 0.125\\ \\mu$F, $L = 8$ H, $R = 20$ kΩ, $V_0 = 0$, $I_0 = -12.25$ mA. Find $v(t)$.", "C = 0.125 µF و L = 8 H و R = 20 kΩ و V₀ = 0 و I₀ = −12.25 mA. أوجد v(t)."],
        steps: [
          ["@alpha = 200 rad/s, @quad @omega_0 = 1000 rad/s", "$\\alpha < \\omega_0$: underdamped.", "α < ω₀: تحت التخميد."],
          ["@omega_d = @sqrt{10^6 - 4 @times 10^4} = 979.80 rad/s", "The damped frequency.", "التردد المخمَّد."],
          ["B_1 = 0, @quad i_C(0^+) = 12.25 mA @quad @Rightarrow @quad @frac{dv}{dt} = 98000 V/s = @omega_d B_2", "$B_1 = v(0) = 0$.", "B₁ = v(0) = 0."],
          ["B_2 = 100 @quad @Rightarrow @quad v = 100 e^{-200t} sin(979.80t) V", "A decaying sinusoid.", "جيب متلاشٍ."]] }],
      ["ex", { title: "Example 3", q: ["For the same $L$ and $C$, which $R$ gives critical damping, and what is $v(t)$?", "لنفس L و C، ما R للتخميد الحرج؟ وما v(t)؟"],
        steps: [
          ["@alpha = @omega_0 = 1000 @quad @Rightarrow @quad R = @frac{1}{2 @alpha C} = 4000 @Omega", "Set $\\alpha = \\omega_0$.", "نجعل α = ω₀."],
          ["D_2 = v(0) = 0, @quad D_1 - @alpha D_2 = 98000 @quad @Rightarrow @quad D_1 = 98000", "The two constants.", "الثابتان."],
          ["v = 98000 t e^{-1000t} V", "The critically damped response.", "الاستجابة الحرجة."]] }],
      ["quiz", { i: 0, q: "$\\omega_0 = 500$, $\\alpha = 300$. Then $\\omega_d =$", opts: ["400", "200", "583"],
        whys: ["$\\sqrt{250000 - 90000} = 400$.", "You cannot subtract the frequencies.", "Subtract the squares, do not add."], hints: [["$\\omega_d = \\sqrt{\\omega_0^2 - \\alpha^2}$.", "ω_d = √(ω₀² − α²)."]] }],
      ["quiz", { i: 1, q: "In the underdamped case, $B_1$ equals:", opts: ["$V_0$", "$I_0$", "always zero"],
        whys: ["$v(0^+) = B_1$.", "$B_1$ is a voltage.", "Only if $V_0 = 0$."], hints: [["Set $t = 0$ in the solution.", "ضع t = 0 في الحل."]] }],
      ["quiz", { i: 2, q: "$V_0 = 10$ V, $R = 100\\ \\Omega$, $I_0 = 0.2$ A. Then $i_C(0^+) =$", opts: ["−0.3 A", "0.3 A", "−0.1 A"],
        whys: ["$-0.1 - 0.2$.", "Watch the sign: $i_C = -V_0/R - I_0$.", "You forgot $I_0$."], hints: [["$i_C(0^+) = -V_0/R - I_0$.", "i_C(0⁺) = −V₀/R − I₀."]] }],
      ["sum", { math: ["@alpha, @omega_0 @Rightarrow @text{type} @Rightarrow v(0^+), @frac{dv(0^+)}{dt} @Rightarrow v(t)"], beats: [
        ["Classify the response, write its form, and fix the two constants from the initial conditions.", "صنّف الاستجابة، واكتب شكلها، ثم ثبّت الثابتين من الشروط الابتدائية."]] }]
    ]
  });

  EX.add("c2-rlc-3", {
    chapter: CH, title: "The Step Response of a Parallel RLC Circuit",
    goals: [["Write the inductor current equation when a DC current source is applied.", "تشتق معادلة تيار الملف عند تطبيق مصدر تيار DC."],
      ["Write the solution as a final value plus the natural-response form.", "تكتب الحل = قيمة نهائية + شكل الاستجابة الطبيعية."],
      ["Find the constants from $i_L(0)$ and $di_L(0)/dt$, including the initial energy.", "تحسب الثوابت من i_L(0) و di_L(0)/dt بما فيها الطاقة الابتدائية."]],
    items: [
      ["idea", { label: "A final value plus the natural form", math: ["i_L(t) = I_f + @text{(natural-response form)}"], beats: [
        ["With a DC current source $I$, the equation for $i_L$ has the same left side as before, and $I/(LC)$ on the right.", "مع مصدر تيار I تبقى المعادلة لـ i_L بنفس الطرف الأيسر، ويظهر I/(LC) على الأيمن."],
        ["The final value is $I_f = I$: at the end the inductor is a short and takes all the current.", "القيمة النهائية I_f = I: في النهاية الملف قصر يأخذ كل التيار."]] }],
      ["law", { label: "Initial conditions", steps: [
        ["i_L(0^+) = I_0", "The inductor current does not jump.", "تيار الملف لا يقفز."],
        ["@frac{di_L(0^+)}{dt} = @frac{V_0}{L}", "The derivative comes from the capacitor voltage.", "المشتقة تأتي من جهد المكثف."],
        ["i_L(0) = I_f + @Sigma @text{coefficients}", "Use it to fix the constants.", "نستخدمه لتثبيت الثوابت."]] }],
      ["ex", { title: "Example 1", q: ["$I = 24$ mA, $C = 25$ nF, $L = 25$ mH, $R = 400\\ \\Omega$, no initial energy. Find $i_L(t)$.", "I = 24 mA و C = 25 nF و L = 25 mH و R = 400 Ω بلا طاقة ابتدائية. أوجد i_L(t)."],
        steps: [
          ["@omega_0^2 = 16 @times 10^8, @quad @alpha = 5 @times 10^4 rad/s", "$\\alpha^2 > \\omega_0^2$: overdamped.", "α² > ω₀²: فوق التخميد."],
          ["s_1 = -20000, @quad s_2 = -80000 rad/s", "The two roots.", "الجذران."],
          ["24 + A'_1 + A'_2 = 0, @quad s_1 A'_1 + s_2 A'_2 = 0", "No initial energy: $i_L(0) = 0$ and $di_L/dt(0) = 0$.", "بلا طاقة ابتدائية: i_L(0) = 0 و di_L/dt(0) = 0."],
          ["A'_1 = -32, @quad A'_2 = 8 @quad @Rightarrow @quad i_L = 24 - 32 e^{-20000t} + 8 e^{-80000t} mA", "Solve and substitute.", "نحل ونعوّض."]] }],
      ["ex", { title: "Example 2", q: ["The same circuit with $R = 625\\ \\Omega$. Find $i_L(t)$.", "نفس الدائرة مع R = 625 Ω. أوجد i_L(t)."],
        steps: [
          ["@alpha = 3.2 @times 10^4, @quad @omega_d = 2.4 @times 10^4 rad/s", "$\\alpha < \\omega_0$: underdamped.", "α < ω₀: تحت التخميد."],
          ["24 + B'_1 = 0 @quad @Rightarrow @quad B'_1 = -24 mA", "From $i_L(0) = 0$.", "من i_L(0) = 0."],
          ["@omega_d B'_2 - @alpha B'_1 = 0 @quad @Rightarrow @quad B'_2 = -32 mA", "From $di_L/dt(0) = 0$.", "من di_L/dt(0) = 0."],
          ["i_L = 24 - 24 e^{-32000t} cos 24000t - 32 e^{-32000t} sin 24000t mA", "A damped oscillation around 24 mA.", "تذبذب مخمَّد حول 24 mA."]] }],
      ["ex", { title: "Example 3", q: ["$R = 500\\ \\Omega$ (critical, $\\alpha = 40000$), with initial energy: $i_L(0) = 29$ mA, $v(0) = 50$ V. Find $i_L(t)$ and $v(t)$.", "R = 500 Ω (حرج، α = 40000) مع طاقة ابتدائية: i_L(0) = 29 mA و v(0) = 50 V. أوجد i_L(t) و v(t)."],
        steps: [
          ["29 = 24 + D'_2 @quad @Rightarrow @quad D'_2 = 5 mA", "From $i_L(0)$.", "من i_L(0)."],
          ["@frac{di}{dt}(0) = @frac{50}{0.025} = 2000 A/s = D'_1 - @alpha D'_2 @quad @Rightarrow @quad D'_1 = 2200 A/s", "From the capacitor voltage.", "من جهد المكثف."],
          ["i_L = 24 + 2.2 @times 10^6 t e^{-40000t} + 5 e^{-40000t} mA", "The current.", "التيار."],
          ["v = L @frac{di}{dt} = -2.2 @times 10^6 t e^{-40000t} + 50 e^{-40000t} V", "Check: $v(0) = 50$ V.", "تحقق: v(0) = 50 V."]] }],
      ["quiz", { i: 0, q: "The final value of the inductor current with a DC current source $I$:", opts: ["$I$", "zero", "$I/2$"],
        whys: ["The inductor is a short at the end.", "The capacitor is the one that becomes open.", "All the current goes through the inductor."], hints: [["Think of DC steady state.", "فكّر في الحالة المستقرة DC."]] }],
      ["quiz", { i: 1, q: "With no initial energy, $di_L(0^+)/dt =$", opts: ["0", "$I/L$", "$I/C$"],
        whys: ["$v(0) = 0$.", "The derivative is $v/L$.", "No."], hints: [["$di/dt = v/L$.", "di/dt = v/L."]] }],
      ["quiz", { i: 2, q: "$v(0) = 25$ V and $L = 5$ mH. Then $di_L(0^+)/dt =$", opts: ["5000 A/s", "125 A/s", "0"],
        whys: ["$25/0.005 = 5000$.", "Divide by $L$.", "There is an initial voltage."], hints: [["$di/dt = v/L$.", "di/dt = v/L."]] }],
      ["sum", { math: ["i_L(t) = I + @text{(natural-response form)}"], beats: [
        ["The step response is the final value plus the natural-response form.", "الاستجابة الدرجية = القيمة النهائية + شكل الاستجابة الطبيعية."],
        ["Fix the two constants with $i_L(0)$ and $di_L(0)/dt = v(0)/L$.", "ثبّت الثابتين بـ i_L(0) و di_L(0)/dt = v(0)/L."]] }]
    ]
  });
})();
