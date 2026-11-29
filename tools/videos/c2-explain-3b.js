/* Circuits 2 · Chapter 3 — Bode plots, resonance, passive filters (c2-frequency-2..4). */
(function () {
  "use strict";
  var CH = "Chapter 3 · Three-Phase Circuits and Frequency Response";

  EX.add("c2-frequency-2", {
    chapter: CH, title: "Bode Plots",
    goals: [["Write $H(\\omega)$ in standard form.", "تكتب H(ω) بالصيغة القياسية (ثابت، أصفار، أقطاب)."],
      ["Sketch the straight-line magnitude and phase of each factor.", "ترسم التقريب الخطي للمقدار والطور لكل عامل."],
      ["Add the factors to get the full Bode plot.", "تجمع العوامل لرسم مخطط بود كامل."]],
    items: [
      ["idea", { label: "Logs turn products into sums", math: ["H_{dB} = 20 log |K| + 20 log |j@omega| - 20 log |1 + j@omega/p| + @ldots"], beats: [
        ["In decibels, the product of factors becomes a sum, so each factor can be sketched alone.", "بالديسيبل يصبح حاصل ضرب العوامل مجموعًا، فيمكن رسم كل عامل وحده."],
        ["Each factor is a straight line that bends at its corner frequency.", "كل عامل خط مستقيم ينكسر عند تردده الزاوي."]] }],
      ["law", { label: "Slopes and phases", steps: [
        ["@text{Simple zero: } +20 @text{ dB/decade after } z, @quad @phi: 0 @to 90@deg", "Phase moves 45° per decade from $0.1z$ to $10z$.", "الطور يتحرك 45° لكل عقد من 0.1z إلى 10z."],
        ["@text{Simple pole: } -20 @text{ dB/decade after } p, @quad @phi: 0 @to -90@deg", "A pole is the mirror image of a zero.", "القطب صورة معاكسة للصفر."],
        ["(j@omega)^{@pm N}: @pm 20N @text{ dB/decade}, @quad @pm 90N@deg", "Factors at the origin.", "العوامل عند الأصل."],
        ["@text{Quadratic: } @pm 40 @text{ dB/decade after } @omega_n, @quad @pm 180@deg", "Complex poles or zeros.", "الأقطاب أو الأصفار المركبة."]] }],
      ["when", { beats: [
        ["First divide each factor by its constant, for example $(j\\omega + 2) = 2(1 + j\\omega/2)$.", "أولًا اقسم كل عامل على ثابته، مثل (jω + 2) = 2(1 + jω/2)."],
        ["Then add the slopes at each corner frequency.", "ثم اجمع الميول عند كل تردد زاوية."]] }],
      ["ex", { title: "Example 1", q: ["Sketch the Bode plot of $H = 200j\\omega / ((j\\omega + 2)(j\\omega + 10))$.", "ارسم بود لـ H = 200jω/((jω + 2)(jω + 10))."],
        steps: [
          ["H = @frac{10 j@omega}{(1 + j@omega/2)(1 + j@omega/10)}", "Standard form.", "الصيغة القياسية."],
          ["H_{dB} = 20 log 10 + 20 log |j@omega| - 20 log |1 + j@omega/2| - 20 log |1 + j@omega/10|", "One term per factor.", "حد لكل عامل."],
          ["+20 @text{ dB/dec} @to @text{flat after } 2 @to -20 @text{ dB/dec after } 10", "The slope bends down at each pole.", "ينكسر الميل للأسفل عند كل قطب."],
          ["@phi = 90@deg - tan^{-1}(@omega/2) - tan^{-1}(@omega/10)", "The phase.", "الطور."]] }],
      ["ex", { title: "Example 2", q: ["Standard form of $H = (j\\omega + 10)/(j\\omega(j\\omega + 5)^2)$, with magnitude and phase.", "الصيغة القياسية لـ H = (jω + 10)/(jω(jω + 5)²) مع المقدار والطور."],
        steps: [
          ["H = @frac{0.4 (1 + j@omega/10)}{j@omega (1 + j@omega/5)^2}", "Pull out the constants: $10/25 = 0.4$.", "نخرج الثوابت: 10/25 = 0.4."],
          ["@phi = tan^{-1}(@omega/10) - 90@deg - 2 tan^{-1}(@omega/5)", "The phase.", "الطور."],
          ["-20 @to -60 @text{ (after 5)} @to -40 @text{ (after 10) dB/dec}", "The double pole, then the zero.", "القطب المكرر ثم الصفر."]] }],
      ["quiz", { i: 0, q: "The slope of a simple pole after its corner:", opts: ["−20 dB/decade", "−40 dB/decade", "+20 dB/decade"],
        whys: ["One pole.", "That is a double pole.", "That is a zero."], hints: [["A pole bends the slope down.", "القطب يحني الميل للأسفل."]] }],
      ["quiz", { i: 1, q: "The actual magnitude of a simple zero at its corner:", opts: ["+3 dB", "0 dB", "+20 dB"],
        whys: ["$20\\log\\sqrt{2}$.", "That is the straight-line approximation.", "That is at $10z$."], hints: [["$|1 + j| = \\sqrt{2}$.", "|1 + j| = √2."]] }],
      ["quiz", { i: 2, q: "$(j\\omega + 4)$ in standard form:", opts: ["$4(1 + j\\omega/4)$", "$(1 + 4j\\omega)$", "$(1 + j\\omega)/4$"],
        whys: ["Pull out the constant.", "Divide by 4, do not multiply.", "No."], hints: [["Factor out the 4.", "أخرج الـ 4."]] }],
      ["sum", { math: ["H_{dB} = @Sigma @text{ (one straight line per factor)}"], beats: [
        ["Standard form first, then one line per factor.", "الصيغة القياسية أولًا، ثم خط لكل عامل."],
        ["Add the slopes at every corner frequency.", "اجمع الميول عند كل تردد زاوي."]] }]
    ]
  });

  EX.add("c2-frequency-3", {
    chapter: CH, title: "Series and Parallel Resonance",
    goals: [["Find the resonant frequency of series and parallel RLC.", "تحسب تردد الرنين لدائرة RLC على التوالي والتوازي."],
      ["Find half-power frequencies, bandwidth and quality factor.", "تحسب ترددي نصف القدرة وعرض النطاق ومعامل الجودة."],
      ["Find current and power at resonance.", "تحسب التيار والقدرة عند الرنين."]],
    items: [
      ["idea", { label: "Reactances cancel", math: ["@omega_0 = @frac{1}{@sqrt{LC}}"], beats: [
        ["At resonance the inductive and capacitive reactances cancel.", "عند الرنين تلغي المفاعلة الحثية والسعوية بعضهما."],
        ["A series circuit then shows only $R$, the smallest impedance. A parallel circuit shows the largest.", "فتظهر في التوالي R فقط وهي أصغر معاوقة، وفي التوازي أكبر معاوقة."]] }],
      ["law", { label: "Resonance formulas", steps: [
        ["@omega_0 = @frac{1}{@sqrt{LC}}, @quad f_0 = @frac{1}{2@pi @sqrt{LC}}", "Resonant frequency.", "تردد الرنين."],
        ["@text{Series: } B = @frac{R}{L}, @quad Q = @frac{@omega_0 L}{R}", "Series.", "التوالي."],
        ["@text{Parallel: } B = @frac{1}{RC}, @quad Q = @omega_0 RC", "Parallel.", "التوازي."],
        ["B = @frac{@omega_0}{Q}, @quad @omega_0 = @sqrt{@omega_1 @omega_2}", "Bandwidth and the half-power frequencies.", "عرض النطاق وترددا نصف القدرة."]] }],
      ["when", { beats: [
        ["If $Q \\geq 10$, use $\\omega_{1,2} \\approx \\omega_0 \\mp B/2$; otherwise use the exact formula.", "إذا كان Q ≥ 10 فاستخدم ω₁,₂ ≈ ω₀ ∓ B/2، وإلا الصيغة الدقيقة."]] }],
      ["ex", { title: "Example 1 · series", q: ["Series RLC: $R = 2\\ \\Omega$, $L = 1$ mH, $C = 0.4\\ \\mu$F, source $20\\sin\\omega t$. Find $\\omega_0$, $Q$, $B$ and the current.", "توالي R = 2 Ω و L = 1 mH و C = 0.4 µF والمصدر 20 sin ωt. أوجد ω₀ و Q و B والتيار."],
        steps: [
          ["@omega_0 = @frac{1}{@sqrt{10^{-3} @times 0.4 @times 10^{-6}}} = 50 @text{ krad/s}", "Resonant frequency.", "تردد الرنين."],
          ["Q = @frac{50000 @times 10^{-3}}{2} = 25, @quad B = @frac{R}{L} = 2 @text{ krad/s}", "$Q > 10$, so $\\omega_{1,2} \\approx 50 \\mp 1$ krad/s.", "Q > 10 فالتقريب 50 ∓ 1 صالح."],
          ["I(@omega_0) = @frac{20}{2} = 10 A, @quad I(@omega_{1,2}) = @frac{10}{@sqrt{2}} = 7.071 A", "Current at resonance and at half power.", "التيار عند الرنين وعند نصف القدرة."]] }],
      ["ex", { title: "Example 2 · parallel", q: ["Parallel RLC: $R = 8$ kΩ, $L = 0.2$ mH, $C = 8\\ \\mu$F, source $10\\sin\\omega t$. Find $\\omega_0$, $Q$, $B$ and the power.", "توازي R = 8 kΩ و L = 0.2 mH و C = 8 µF والمصدر 10 sin ωt. أوجد ω₀ و Q و B والقدرة."],
        steps: [
          ["@omega_0 = 25 @text{ krad/s}, @quad Q = @frac{R}{@omega_0 L} = 1600", "Very sharp.", "حاد جدًا."],
          ["B = @frac{@omega_0}{Q} = 15.625 @text{ rad/s}", "Bandwidth.", "عرض النطاق."],
          ["P = @frac{V_m^2}{2R} = 6.25 @text{ mW}, @quad P_{@omega_{1,2}} = 3.125 @text{ mW}", "Half power at the band edges.", "نصف القدرة عند حافتي النطاق."]] }],
      ["quiz", { i: 0, q: "At series resonance the impedance is:", opts: ["$R$ only, the minimum", "infinite", "$j\\omega L$"],
        whys: ["The reactances cancel.", "That is near parallel resonance.", "It is cancelled."], hints: [["$X_L = X_C$.", "X_L = X_C."]] }],
      ["quiz", { i: 1, q: "$\\omega_0 = 10$ krad/s, $Q = 50$. The bandwidth:", opts: ["200 rad/s", "500 krad/s", "20 rad/s"],
        whys: ["$\\omega_0/Q$.", "You multiplied.", "10000/50 = 200."], hints: [["$B = \\omega_0/Q$.", "B = ω₀/Q."]] }],
      ["quiz", { i: 2, q: "Increasing $R$ in a series resonance circuit:", opts: ["lowers $Q$ and widens the band", "raises $Q$", "changes $\\omega_0$"],
        whys: ["$Q = \\omega_0L/R$.", "$R$ is in the denominator.", "$\\omega_0$ does not depend on $R$."], hints: [["Look at $Q = \\omega_0L/R$.", "انظر إلى Q = ω₀L/R."]] }],
      ["sum", { math: ["B = @frac{@omega_0}{Q}"], beats: [
        ["Resonance happens where the reactances cancel; $Q$ measures how sharp it is.", "الرنين حيث تتلاشى المفاعلات، و Q تقيس حدّته."],
        ["Remember: series $Q = \\omega_0L/R$, parallel $Q = R/(\\omega_0L)$.", "تذكر: للتوالي Q = ω₀L/R وللتوازي Q = R/(ω₀L)."]] }]
    ]
  });

  EX.add("c2-frequency-4", {
    chapter: CH, title: "Passive Filters",
    goals: [["Know the four filter types.", "تعرف أنواع المرشحات الأربعة وخصائصها."],
      ["Find the cutoff frequency of RC and RL filters.", "تحسب تردد القطع لمرشح RC و RL."],
      ["Identify a filter from $H(0)$ and $H(\\infty)$.", "تحدد نوع المرشح من H(0) و H(∞)."]],
    items: [
      ["idea", { label: "Pass some, block others", math: ["|H(@omega_c)| = @frac{1}{@sqrt{2}}"], beats: [
        ["A filter passes a band of frequencies and blocks the rest.", "المرشح يمرر نطاقًا من الترددات ويحجب الباقي."],
        ["The cutoff is where the gain drops to $1/\\sqrt{2}$, the half-power point.", "القطع حيث يهبط الكسب إلى 1/√2، نقطة نصف القدرة."]] }],
      ["law", { label: "Four types", steps: [
        ["@text{Low-pass: } H(0) = 1, @ H(@inf) = 0, @quad @omega_c = @frac{1}{RC}", "Passes low frequencies.", "يمرر الترددات المنخفضة."],
        ["@text{High-pass: } H(0) = 0, @ H(@inf) = 1", "Passes high frequencies.", "يمرر الترددات العالية."],
        ["@text{Band-pass: } H(0) = H(@inf) = 0, @ H(@omega_0) = 1", "Passes a band.", "يمرر نطاقًا."],
        ["@text{Band-stop: } H(0) = H(@inf) = 1, @ H(@omega_0) = 0", "Rejects a band.", "يرفض نطاقًا."]] }],
      ["when", { beats: [
        ["To identify the type, compute $H(0)$ with the capacitor open and inductor shorted, then $H(\\infty)$ the opposite.", "لتحديد النوع احسب H(0) (المكثف مفتوح والملف قصر) ثم H(∞) (العكس)."]] }],
      ["ex", { title: "Example 1", q: ["Output across $R \\parallel C$ after an inductor $L$: $R = 2$ kΩ, $L = 2$ H, $C = 2\\ \\mu$F. Find the type and the cutoff.", "الخرج على R ∥ C بعد ملف L: R = 2 kΩ و L = 2 H و C = 2 µF. حدد النوع وتردد القطع."],
        steps: [
          ["H = @frac{R}{s^2 RLC + sL + R}, @quad H(0) = 1, @ H(@inf) = 0", "A second-order low-pass filter.", "مرشح تمرير منخفض من الرتبة الثانية."],
          ["2 = (1 - @omega^2 LC)^2 + (@omega L / R)^2", "Set $|H|^2 = 1/2$.", "نضع |H|² = 1/2."],
          ["16 @omega_c^4 - 7 @omega_c^2 - 1 = 0 @Rightarrow @omega_c^2 = 0.5509", "With $\\omega$ in krad/s.", "مع ω بالـ krad/s."],
          ["@omega_c = 0.742 @text{ krad/s} = 742 @text{ rad/s}", "The cutoff.", "تردد القطع."]] }],
      ["ex", { title: "Example 2", q: ["A series RLC band-stop filter rejects 200 Hz, with $R = 150\\ \\Omega$ and a 100 Hz bandwidth. Find $L$ and $C$.", "مرشح إيقاف نطاق RLC توالي يرفض 200 Hz و R = 150 Ω وعرض نطاقه 100 Hz. أوجد L و C."],
        steps: [
          ["B = 2@pi (100) = 200@pi = @frac{R}{L} @Rightarrow L = @frac{150}{200@pi} = 0.2387 H", "Bandwidth gives $L$.", "عرض النطاق يعطي L."],
          ["@omega_0 = 2@pi (200) = 400@pi @text{ rad/s}", "Centre frequency.", "التردد المركزي."],
          ["C = @frac{1}{@omega_0^2 L} = 2.653 @mu F", "Then $C$.", "ثم C."]] }],
      ["quiz", { i: 0, q: "$H(0) = 0$ and $H(\\infty) = 1$:", opts: ["high-pass", "low-pass", "band-pass"],
        whys: ["It passes high frequencies.", "That is the reverse.", "$H(\\infty) = 0$ there."], hints: [["Which end passes?", "أي طرف يمر؟"]] }],
      ["quiz", { i: 1, q: "$R = 1$ kΩ, $C = 0.1\\ \\mu$F. The cutoff:", opts: ["10 krad/s", "1 krad/s", "1.59 kHz"],
        whys: ["$1/RC$.", "$1/10^{-4}$ is 10 k.", "True in hertz, but rad/s is asked."], hints: [["$\\omega_c = 1/RC$.", "ω_c = 1/RC."]] }],
      ["quiz", { i: 2, q: "In a band-stop filter, $H(\\omega_0)$:", opts: ["0", "1", "0.707"],
        whys: ["The rejected frequency.", "That is the pass band.", "That is the band edge."], hints: [["It stops that frequency.", "يوقف هذا التردد."]] }],
      ["sum", { math: ["@omega_c = @frac{1}{RC}"], beats: [
        ["Find the type from $H(0)$ and $H(\\infty)$.", "حدد النوع من H(0) و H(∞)."],
        ["The cutoff is where $|H| = 1/\\sqrt{2}$.", "القطع حيث |H| = 1/√2."]] }]
    ]
  });
})();
