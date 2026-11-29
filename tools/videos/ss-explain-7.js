/* Signals and Systems · Chapter 7 — Sampling (ss-ch7-1..5). */
(function () {
  "use strict";
  var CH = "Chapter 7 · Sampling", PI = Math.PI;
  function Q(i, q, opts, whys, hint) { return { i: i, q: q, opts: opts, whys: whys, hints: [hint] }; }
  function P(s) { return { sp: s }; }

  EX.add("ss-ch7-1", {
    chapter: CH, title: "The Sampling Theorem",
    goals: [["Model sampling as multiplication by an impulse train.", "تمثل أخذ العيّنات بضرب الإشارة في قطار دفعات."], ["Derive the spectrum: shifted copies of $X$.", "تشتق طيف الإشارة المأخوذة عيّناتها: نسخ مزاحة من X."], ["Apply the Nyquist condition $\\omega_s > 2\\omega_M$.", "تطبق شرط نايكويست ωs > 2ωM."]],
    items: [
      ["idea", { label: "Copies of the spectrum", math: ["X_p(j@omega) = @frac{1}{T} @Sigma_k X(j(@omega - k@omega_s))"], beats: [
        ["Sampling multiplies the signal by an impulse train, which in frequency convolves the spectrum with another impulse train.", "أخذ العيّنات ضرب في قطار دفعات وهو في التردد التفاف مع قطار دفعات."],
        ["The result is copies of $X$ repeated every $\\omega_s$, scaled by $1/T$.", "والنتيجة نسخ من X تتكرر كل ωs ومضروبة في 1/T."],
        ["If the copies do not overlap, a low-pass filter recovers the original exactly.", "إذا لم تتداخل النسخ استرجع مرشح منخفض الإشارة الأصلية تمامًا."]] }],
      ["law", { label: "Nyquist", steps: [
        ["x_p(t) = x(t) @Sigma_n @delta(t - nT), @quad @omega_s = @frac{2@pi}{T}", "Sampling.", "أخذ العيّنات."],
        ["@omega_s @gt 2 @omega_M", "Nyquist condition.", "شرط نايكويست."],
        ["@omega_M @lt @omega_c @lt @omega_s - @omega_M", "Allowed cutoff of the reconstruction filter.", "مدى قطع مرشح الاسترجاع."]] }],
      ["when", { beats: [["Find the highest frequency $\\omega_M$; the minimum $\\omega_s$ is just above $2\\omega_M$.", "أوجد أعلى تردد ωM؛ أقل ωs أكبر قليلًا من 2ωM."], ["The reconstruction filter has gain $T$ and a cutoff between $\\omega_M$ and $\\omega_s - \\omega_M$.", "مرشح الاسترجاع كسبه T وقطعه بين ωM و ωs − ωM."]] }],
      ["ex", { title: "Example", q: ["An audio signal is band-limited to 4 kHz. Minimum sampling rate? If $f_s = 10$ kHz, what cutoff range is allowed?", "إشارة صوتية محدودة النطاق عند 4 kHz. ما أقل معدل عيّنات؟ ومع fs = 10 kHz ما مدى القطع المسموح؟"], steps: [
        ["2 f_M = 8 @text{ kHz} @Rightarrow f_s @gt 8 @text{ kHz}", "Nyquist rate.", "معدل نايكويست."],
        ["f_M @lt f_c @lt f_s - f_M", "With $f_s = 10$ kHz.", "مع fs = 10 kHz."],
        ["4 @text{ kHz} @lt f_c @lt 6 @text{ kHz}", "Allowed cutoff.", "مدى القطع."]] }],
      ["quiz", Q(0, "Highest frequency $\\omega_M = 1000$ rad/s. Nyquist rate:", ["2000 rad/s", "1000 rad/s", "500 rad/s"], ["$2\\omega_M$.", "That is $\\omega_M$ itself.", "Double, not half."], ["Twice the highest.", "ضعف الأعلى."])],
      ["quiz", Q(1, "The spectrum after sampling is:", ["copies shifted by multiples of $\\omega_s$, scaled by $1/T$", "the same $X$", "$X$ times $T$"], ["$\\frac{1}{T}\\sum X(j(\\omega - k\\omega_s))$.", "It repeats.", "The factor is $1/T$."], ["Think impulse train.", "فكّر في قطار الدفعات."])],
      ["quiz", Q(2, "Gain of the ideal reconstruction filter:", ["$T$", "1", "$\\omega_s$"], ["It cancels the $1/T$.", "Then the signal is divided by $T$.", "The gain is $T$."], ["Undo $1/T$.", "ألغِ 1/T."])],
      ["sum", { math: ["@omega_s @gt 2 @omega_M"], beats: [["Sample faster than twice the highest frequency.", "خذ عيّنات أسرع من ضعف أعلى تردد."]] }]
    ]
  });

  EX.add("ss-ch7-2", {
    chapter: CH, title: "Reconstruction: Zero-Order Hold and Interpolation",
    goals: [["Describe exact reconstruction with an ideal filter.", "تصف الاسترجاع الدقيق بمرشح مثالي."], ["Explain the zero-order hold and its frequency response.", "تشرح الإمساك من الرتبة الصفرية وتجيب استجابته الترددية."], ["Write the sinc interpolation formula.", "تكتب صيغة الاستيفاء بدوال sinc."]],
    items: [
      ["idea", { label: "Fill in between samples", math: ["x_r(t) = @Sigma_n x(nT) h(t - nT)"], beats: [
        ["Reconstruction places a copy of a pulse $h(t)$ at each sample, scaled by the sample value.", "الاسترجاع يضع نسخة من نبضة h(t) عند كل عيّنة مضروبة بقيمتها."],
        ["The ideal filter gives a sinc pulse and exact recovery. The zero-order hold gives a staircase, simpler and cheaper.", "المرشح المثالي يعطي نبضة sinc واسترجاعًا دقيقًا، والـ ZOH يعطي سلّمًا أبسط وأرخص."]] }],
      ["law", { label: "Formulas", steps: [
        ["H_0(j@omega) = e^{-j@omega T/2} @frac{2 sin(@omega T / 2)}{@omega}", "Zero-order hold.", "الإمساك من الرتبة الصفرية."],
        ["x_r(t) = @Sigma_n x(nT) @frac{@omega_c T}{@pi} @frac{sin(@omega_c (t - nT))}{@omega_c (t - nT)}", "Band-limited interpolation.", "استيفاء محدود النطاق."]] }],
      ["when", { beats: [["ZOH is built into every D/A converter.", "الـ ZOH موجود في كل محول D/A."], ["Sinc interpolation recovers a band-limited signal exactly when $\\omega_s > 2\\omega_M$.", "الاستيفاء بـ sinc يسترجع الإشارة تمامًا إذا ωs > 2ωM."]] }],
      ["ex", { title: "Example", q: ["$T = 1$ ms. Find $|H_0(j\\omega)|$ of the ZOH at $\\omega = 0$ and at $\\omega = \\omega_s/2$.", "T = 1 ms. احسب |H₀(jω)| للـ ZOH عند ω = 0 وعند ω = ωs/2."], steps: [
        ["@omega @to 0: @quad @frac{2 sin(@omega T/2)}{@omega} @to T = 1 @text{ ms}", "The pulse area.", "مساحة النبضة."],
        ["@omega_s/2 = @pi/T @Rightarrow |H_0| = @frac{2T}{@pi} @approx 0.637 @text{ ms}", "At half the sampling rate.", "عند نصف معدل العيّنات."],
        ["@text{gain falls to } 63.7 %", "So a compensation filter often follows.", "ولذلك يلحقه مرشح تعويض."]] }],
      ["quiz", Q(0, "The output of a ZOH looks like:", ["a staircase", "slanted lines", "impulses"], ["It holds each value.", "That is first-order hold.", "That is $x_p$."], ["Hold means flat.", "الإمساك يعني ثابتًا."])],
      ["quiz", Q(1, "Ideal interpolation sums:", ["sinc functions", "triangles", "rectangles"], ["Impulse response of the ideal filter.", "That is linear interpolation.", "That is ZOH."], ["Ideal low-pass.", "مرشح منخفض مثالي."])],
      ["quiz", Q(2, "$|H_0(j0)|$ of the ZOH:", ["$T$", "1", "0"], ["The pulse area.", "The area is $T$.", "It is maximum at zero."], ["Area of a pulse of width $T$.", "مساحة نبضة عرضها T."])],
      ["sum", { math: ["H_0(j@omega) = e^{-j@omega T/2} @frac{2 sin(@omega T/2)}{@omega}"], beats: [["Hold is simple; sinc is exact.", "الإمساك بسيط والـ sinc دقيق."]] }]
    ]
  });

  EX.add("ss-ch7-3", {
    chapter: CH, title: "Aliasing",
    goals: [["Explain overlap when $\\omega_s < 2\\omega_M$.", "تفسر التداخل عند ωs < 2ωM."], ["Find the apparent frequency of an aliased sinusoid.", "تحسب التردد الظاهر لجيبي."], ["Understand why $\\omega_s$ must be strictly greater than $2\\omega_M$.", "تفهم لماذا يجب ωs > 2ωM تمامًا."]],
    items: [
      ["idea", { label: "A high frequency in disguise", math: ["@omega_s/2 @lt @omega_0 @lt @omega_s: @quad x_r = cos((@omega_s - @omega_0) t)"], beats: [
        ["When $\\omega_s < 2\\omega_M$ the copies of the spectrum overlap and cannot be separated.", "عندما ωs < 2ωM تتداخل نسخ الطيف ولا يمكن فصلها."],
        ["A tone above half the sampling rate is reconstructed as a lower frequency: $\\omega_s - \\omega_0$.", "نغمة فوق نصف معدل العيّنات تُسترجع بتردد أدنى هو ωs − ω₀."],
        ["The reconstructed signal still passes through all the original samples.", "والإشارة المسترجعة تمر دائمًا بكل العيّنات الأصلية."]] }],
      ["law", { label: "Rules", steps: [
        ["@omega_s @lt 2 @omega_M @Rightarrow @text{aliasing}", "Condition.", "الشرط."],
        ["@omega_s/2 @lt @omega_0 @lt @omega_s: @quad x_r(t) = cos((@omega_s - @omega_0) t - @phi)", "Apparent frequency.", "التردد الظاهر."],
        ["x_r(nT) = x(nT) @text{ always}", "Same samples.", "نفس العيّنات."]] }],
      ["when", { beats: [["If $\\omega_0 > \\omega_s/2$ the apparent frequency is $\\omega_s - \\omega_0$.", "إذا ω₀ > ωs/2 فالظاهر ωs − ω₀."], ["In practice an anti-aliasing filter removes everything above $\\omega_s/2$ before sampling.", "عمليًا يقطع مرشح anti-aliasing كل ما فوق ωs/2 قبل أخذ العيّنات."]] }],
      ["ex", { title: "Example 1", q: ["$\\omega_0 = \\omega_s/6,\\ 2\\omega_s/6,\\ 4\\omega_s/6,\\ 5\\omega_s/6$. What is reconstructed in each case?", "ω₀ = ωs/6 و 2ωs/6 و 4ωs/6 و 5ωs/6. ماذا يُسترجع في كل حالة؟"], steps: [
        ["@omega_s/6, @ 2@omega_s/6 @lt @omega_s/2 @Rightarrow x_r = cos @omega_0 t = x", "No aliasing.", "لا تداخل."],
        ["4@omega_s/6 @Rightarrow x_r = cos(2 @omega_s t / 6) @ne x", "Aliased.", "تداخل."],
        ["5@omega_s/6 @Rightarrow x_r = cos(@omega_s t / 6) @ne x", "Aliased.", "تداخل."]],
        fig: P({ x: [0, 12], y: [-1.3, 1.3], xl: "t / T", yl: "cos(w0 t), w0 = 4ws/6", items: [{ ct: function (t) { return Math.cos(4 * 2 * PI / 6 * t); }, c: 4, dash: true }, { dt: function (n) { return Math.cos(4 * 2 * PI / 6 * n); }, c: 1 }, { ct: function (t) { return Math.cos(2 * PI / 3 * t); }, c: 2 }] }) }],
      ["ex", { title: "Example 2", q: ["$x = \\cos(\\omega_s t/2 + \\phi)$ with a cutoff of $\\omega_s/2$.", "x = cos(ωs t/2 + φ) مع قطع ωs/2."], steps: [
        ["x_r = cos @phi @cdot cos(@omega_s t / 2)", "Exactly at the limit.", "عند الحد تمامًا."],
        ["@text{correct only if } @phi = 0", "Otherwise the amplitude shrinks.", "وإلا تقل السعة."],
        ["@phi = -@pi/2: @quad x = sin(@omega_s t/2), @ sin(@pi n) = 0 @Rightarrow x_r = 0", "All samples vanish.", "كل العيّنات صفر."]] }],
      ["quiz", Q(0, "$\\omega_s = 1000$ and $\\omega_0 = 700$ rad/s. Reconstructed frequency:", ["300 rad/s", "700 rad/s", "1700 rad/s"], ["$\\omega_s - \\omega_0$.", "700 is above $\\omega_s/2$.", "Subtract, not add."], ["Fold about $\\omega_s/2$.", "اطوِ حول ωs/2."])],
      ["quiz", Q(1, "Sampling a sinusoid at exactly twice its frequency:", ["may give all-zero samples", "always recovers it", "doubles its frequency"], ["If $\\phi = -\\pi/2$.", "It must be strictly greater.", "No."], ["Think of the phase.", "فكّر في الطور."])],
      ["quiz", Q(2, "With aliasing, the reconstructed signal at the sample instants:", ["equals the original", "is zero", "is twice the original"], ["$x_r(nT) = x(nT)$.", "It equals the samples.", "They are equal."], ["It passes through the samples.", "تمر بالعيّنات."])],
      ["sum", { math: ["@omega_s @gt 2 @omega_M @text{ strictly}"], beats: [["Aliasing disguises high frequencies as low ones.", "التداخل يخفي الترددات العالية في ترددات منخفضة."]] }]
    ]
  });

  EX.add("ss-ch7-4", {
    chapter: CH, title: "Discrete-Time Processing of Continuous-Time Signals",
    goals: [["Describe the chain C/D, DT system, D/C.", "تصف سلسلة C/D ثم نظام متقطع ثم D/C."], ["Relate $X_d(e^{j\\Omega})$ to $X_c(j\\omega)$ with $\\Omega = \\omega T$.", "تربط Xd بـ Xc بالعلاقة Ω = ωT."], ["Design a digital differentiator and a half-sample delay.", "تصمم المفاضل الرقمي ونظام نصف العيّنة."]],
    items: [
      ["idea", { label: "Sample, process, reconstruct", math: ["@Omega = @omega T"], beats: [
        ["Digital processing of an analog signal: sample (C/D), process with a DT system, then reconstruct (D/C).", "المعالجة الرقمية لإشارة تماثلية: عيّنات ثم نظام متقطع ثم استرجاع."],
        ["Frequencies map by $\\Omega = \\omega T$. If there is no aliasing the whole chain acts like a CT system with $H_c(j\\omega) = H_d(e^{j\\omega T})$.", "الترددات تتحول بـ Ω = ωT، وبلا تداخل تعمل السلسلة كنظام مستمر Hc(jω) = Hd(e^(jωT))."]] }],
      ["law", { label: "Equivalences", steps: [
        ["x_d[n] = x_c(nT), @quad @Omega = @omega T", "C/D.", "C/D."],
        ["H_c(j@omega) = H_d(e^{j@omega T}), @quad |@omega| @lt @omega_s/2", "Equivalent CT system.", "النظام المستمر المكافئ."],
        ["@text{differentiator: } H_d = j@Omega/T, @quad h_d[n] = @frac{(-1)^n}{n T}, @ n @ne 0", "Digital differentiator.", "المفاضل الرقمي."],
        ["@text{half-sample delay: } H_d = e^{-j@Omega/2}", "Half-sample delay.", "تأخير نصف عيّنة."]] }],
      ["when", { beats: [["To convert an analog cutoff to a digital one: $\\Omega_c = 2\\pi f_c/f_s$.", "لتحويل قطع تماثلي إلى رقمي: Ωc = 2πfc/fs."], ["First make sure there is no aliasing; otherwise the equivalence fails.", "تأكد أولًا من عدم وجود تداخل وإلا فالمكافئة لا تصح."]] }],
      ["ex", { title: "Example 1", q: ["A digital filter works on samples at $f_s = 8$ kHz and must cut off at 1 kHz. Find $\\Omega_c$.", "مرشح رقمي عيّناته fs = 8 kHz وقطعه 1 kHz. أوجد Ωc."], steps: [
        ["@Omega = @omega T = @frac{2@pi f}{f_s}", "Map the frequency.", "نحوّل التردد."],
        ["@Omega_c = @frac{2@pi (1000)}{8000} = @frac{@pi}{4}", "Result.", "الناتج."]] }],
      ["ex", { title: "Example 2 · differentiator", q: ["Impulse response of the digital differentiator.", "الاستجابة النبضية للمفاضل الرقمي."], steps: [
        ["x_c = @frac{sin(@pi t/T)}{@pi t}, @quad x_d[n] = @frac{1}{T} @delta[n]", "Band-limited, no aliasing.", "محدودة النطاق بلا تداخل."],
        ["y_d[n] = @frac{(-1)^n}{n T^2}, @quad n @ne 0; @quad 0 @text{ at } n = 0", "Samples of $dx_c/dt$.", "عيّنات dxc/dt."],
        ["h_d[n] = T y_d[n] = @frac{(-1)^n}{n T}", "Divide by the input amplitude.", "نقسم على سعة الدخل."]],
        fig: P({ x: [-8, 8], y: [-1.2, 1.2], xl: "n", yl: "hd[n] T", items: [{ dt: function (n) { return n === 0 ? 0 : Math.pow(-1, n) / n; }, c: 3 }] }) }],
      ["ex", { title: "Example 3 · half-sample delay", q: ["Impulse response of a half-sample delay.", "الاستجابة النبضية لتأخير نصف عيّنة."], steps: [
        ["H_d = e^{-j@Omega/2}, @quad y_d[n] = x_c((n - 1/2) T)", "Delay of $T/2$.", "تأخير T/2."],
        ["h[n] = @frac{sin(@pi (n - 1/2))}{@pi (n - 1/2)}", "A shifted sinc.", "sinc مزاحة."]],
        fig: P({ x: [-6, 7], y: [-0.4, 0.8], xl: "n", yl: "h[n]", items: [{ dt: function (n) { return Math.sin(PI * (n - 0.5)) / (PI * (n - 0.5)); }, c: 3 }] }) }],
      ["quiz", Q(0, "$f_s = 48$ kHz. A tone at 12 kHz maps to $\\Omega =$", ["$\\pi/2$", "$\\pi/4$", "$2\\pi$"], ["$2\\pi \\cdot 12/48$.", "You forgot the $2\\pi$.", "$\\Omega = 2\\pi f/f_s$."], ["$\\Omega = 2\\pi f/f_s$.", "Ω = 2πf/fs."])],
      ["quiz", Q(1, "C/D conversion means:", ["sampling $x_c(nT)$", "interpolation", "filtering"], ["It is A/D.", "That is D/C.", "Filtering happens in the DT system."], ["Continuous to discrete.", "مستمر إلى متقطع."])],
      ["quiz", Q(2, "The equivalence $H_c = H_d(e^{j\\omega T})$ holds when:", ["there is no aliasing", "always", "$T = 1$"], ["$\\omega_M < \\omega_s/2$.", "Aliasing spoils it.", "Any $T$ works."], ["Check Nyquist first.", "تحقق من نايكويست أولًا."])],
      ["sum", { math: ["H_c(j@omega) = H_d(e^{j@omega T})"], beats: [["No aliasing: a digital system acts like an analog one.", "بلا تداخل يعمل النظام الرقمي كتماثلي."]] }]
    ]
  });

  EX.add("ss-ch7-5", {
    chapter: CH, title: "Sampling of Discrete-Time Signals",
    goals: [["Sample a DT signal with a DT impulse train.", "تأخذ عيّنات إشارة متقطعة بقطار دفعات متقطع."], ["Find the largest $N$ without aliasing.", "تحسب أكبر N بلا تداخل."], ["Explain decimation and upsampling.", "تشرح التخفيض والرفع."]],
    items: [
      ["idea", { label: "Keep every Nth sample", math: ["x_b[n] = x[nN]"], beats: [
        ["Decimation keeps every $N$-th sample. In frequency, copies of the spectrum appear every $2\\pi/N$.", "التخفيض يبقي كل عيّنة رقمها مضاعف N، وفي التردد تظهر نسخ كل 2π/N."],
        ["Aliasing is avoided if $2\\pi/N > 2\\omega_M$.", "يُتجنب التداخل إذا 2π/N > 2ωM."]] }],
      ["law", { label: "Decimation", steps: [
        ["x_p[n] = @Sigma_k x[kN] @delta[n - kN]", "Sampling a DT signal.", "أخذ عيّنات إشارة متقطعة."],
        ["X_p(e^{j@omega}) = @frac{1}{N} @Sigma_{k=0}^{N-1} X(e^{j(@omega - k@omega_s)}), @quad @omega_s = @frac{2@pi}{N}", "Spectrum.", "الطيف."],
        ["x_b[n] = x[nN] @Leftrightarrow X_b(e^{j@omega}) = X_p(e^{j@omega/N})", "Stretched by $N$.", "ممدود بمعامل N."]] }],
      ["when", { beats: [["Largest decimation factor: the largest integer with $2\\pi/N \\ge 2\\omega_M$.", "أكبر معامل: أكبر صحيح يحقق 2π/N ≥ 2ωM."], ["If the best factor is fractional, such as 9/2, upsample by the denominator and then decimate by the numerator.", "إذا كان المعامل الأمثل كسريًا مثل 9/2 فارفع بالمقام ثم خفّض بالبسط."]] }],
      ["ex", { title: "Example 1", q: ["$X(e^{j\\omega}) = 0$ for $2\\pi/9 \\le |\\omega| \\le \\pi$. Largest $N$ without aliasing?", "X(e^jω) = 0 عند 2π/9 ≤ |ω| ≤ π. ما أكبر N بلا تداخل؟"], steps: [
        ["@omega_M = 2@pi/9, @quad 2@pi/N @ge 2 (2@pi/9)", "Nyquist for DT.", "نايكويست للمتقطع."],
        ["N @le 9/2 @Rightarrow N_{max} = 4", "$N$ must be an integer.", "N صحيح."],
        ["@omega_s = 2@pi/4 = @pi/2", "Result.", "الناتج."]] }],
      ["ex", { title: "Example 2", q: ["How can we reach the maximum decimation without aliasing in that case?", "كيف نصل إلى أقصى تخفيض بلا تداخل في المثال السابق؟"], steps: [
        ["@text{decimation by 4 leaves a gap in the spectrum}", "The band $8\\pi/9 \\le |\\omega| \\le \\pi$ stays empty.", "يبقى فراغ في الطيف."],
        ["9/2 @text{ is not an integer: upsample by 2, then decimate by 9}", "Combine the two.", "نجمع الاثنين."],
        ["@text{effective factor } 9/2", "The most we can discard without aliasing.", "أقصى ما نحذفه بلا تداخل."]] }],
      ["quiz", Q(0, "Decimation by $N$ in the frequency domain:", ["stretches the spectrum by $N$", "compresses the spectrum", "leaves it unchanged"], ["$X_b = X_p(e^{j\\omega/N})$.", "Compression in time is stretch in frequency.", "It changes."], ["Fewer samples, wider spectrum.", "عيّنات أقل وطيف أعرض."])],
      ["quiz", Q(1, "$\\omega_M = \\pi/5$. Largest integer $N$ without aliasing:", ["5", "10", "2"], ["$2\\pi/N \\ge 2\\pi/5$.", "The condition is $2\\pi/N \\ge 2\\omega_M$.", "More is possible."], ["$N \\le \\pi/\\omega_M$.", "N ≤ π/ωM."])],
      ["quiz", Q(2, "Upsampling by $N$ means:", ["insert $N-1$ zeros, then a low-pass filter with gain $N$", "delete samples", "multiply values by $N$"], ["Standard definition.", "That is decimation.", "The gain is in the filter."], ["Fill, then smooth.", "املأ ثم نعّم."])],
      ["sum", { math: ["2@pi / N @ge 2 @omega_M"], beats: [["Decimate up to the Nyquist limit; use rational factors for the rest.", "خفّض حتى حد نايكويست واستخدم معاملات كسرية للباقي."]] }]
    ]
  });
})();
