/* Signals and Systems · Chapter 4 — Fourier transforms (ss-ch4-1..3). */
(function () {
  "use strict";
  var CH = "Chapter 4 · Fourier Transforms", PI = Math.PI;
  function Q(i, q, opts, whys, hint) { return { i: i, q: q, opts: opts, whys: whys, hints: [hint] }; }
  function P(s) { return { sp: s }; }

  EX.add("ss-ch4-1", {
    chapter: CH, title: "The Continuous-Time Fourier Transform",
    goals: [["Derive the transform from the series as $T_0 \\to \\infty$.", "تشتق التحويل من المتسلسلة عندما T₀ → ∞."], ["Transform $\\delta(t)$, $e^{-at}u(t)$, $e^{-a|t|}$ and the pulse.", "تحسب تحويل δ(t) و e^(−at)u(t) و e^(−a|t|) والنبضة."], ["Sketch magnitude and phase spectra.", "ترسم طيف السعة والطور."]],
    items: [
      ["idea", { label: "From series to transform", math: ["X(j@omega) = @int x(t) e^{-j@omega t} dt"], beats: [
        ["If the period grows to infinity, the harmonics get closer and the sum becomes an integral. The coefficients become a continuous function $X(j\\omega)$.", "عندما يكبر الزمن الدوري تتقارب التوافقيات ويصير المجموع تكاملًا وتصير المعاملات دالة مستمرة X(jω)."],
        ["Aperiodic signals have continuous spectra.", "الإشارات غير الدورية لها أطياف مستمرة."]] }],
      ["law", { label: "Pair and common transforms", steps: [
        ["X(j@omega) = @int_{-@inf}^{@inf} x(t) e^{-j@omega t} dt", "Transform.", "التحويل."],
        ["x(t) = @frac{1}{2@pi} @int X(j@omega) e^{j@omega t} d@omega", "Inverse.", "العكسي."],
        ["@delta(t) @Leftrightarrow 1, @quad e^{-at}u(t) @Leftrightarrow @frac{1}{a + j@omega}", "Basic pairs.", "أزواج أساسية."],
        ["e^{-a|t|} @Leftrightarrow @frac{2a}{a^2 + @omega^2}", "Even exponential.", "الأسّية الزوجية."]] }],
      ["when", { beats: [["Exponential signals: the integral is direct and ends in $1/(a + j\\omega)$.", "للأسّيات: التكامل مباشر وينتهي بـ 1/(a + jω)."], ["$e^{-at}u(t)$ with $a < 0$ has no transform: the integral diverges.", "مع a < 0 لا تحويل لأن التكامل لا يتقارب."], ["A real even signal has a real transform.", "الحقيقية الزوجية تحويلها حقيقي."]] }],
      ["ex", { title: "Example 1", q: ["Transform of $e^{-at}u(t)$ with its magnitude and phase.", "تحويل e^(−at)u(t) مع السعة والطور."], steps: [
        ["X = @int_0^{@inf} e^{-(a + j@omega)t} dt = @frac{1}{a + j@omega}", "Valid for $a > 0$.", "صالح لـ a > 0."],
        ["|X| = @frac{1}{@sqrt{a^2 + @omega^2}}", "Magnitude.", "السعة."],
        ["@theta(@omega) = -tan^{-1}(@omega / a)", "Phase: 0 at 0, $-45°$ at $a$, $-90°$ at infinity.", "الطور: 0 عند 0 و −45° عند a و −90° عند ∞."]] }],
      ["ex", { title: "Example 2", q: ["Transform of the rectangular pulse, $x = 1$ for $|t| < T_1$.", "تحويل النبضة x = 1 عند |t| < T₁."], steps: [
        ["X = @int_{-T_1}^{T_1} e^{-j@omega t} dt = @frac{2 sin(@omega T_1)}{@omega}", "Integrate.", "نكامل."],
        ["X(0) = 2 T_1", "The peak is the pulse area.", "القمة مساحة النبضة."],
        ["@text{zeros at } @omega = k@pi / T_1", "A wide pulse has a narrow spectrum.", "نبضة عريضة طيفها ضيق."]],
        fig: P({ x: [-12, 12], y: [-0.5, 2.3], xl: "w", yl: "X(jw), T1 = 1", items: [{ ct: function (w) { return Math.abs(w) < 1e-6 ? 2 : 2 * Math.sin(w) / w; }, c: 2 }] }) }],
      ["ex", { title: "Example 3", q: ["Find $x(t)$ if $X = 1$ for $|\\omega| < B$ and 0 otherwise.", "أوجد x(t) إذا كان X = 1 عند |ω| < B و 0 غير ذلك."], steps: [
        ["x = @frac{1}{2@pi} @int_{-B}^{B} e^{j@omega t} d@omega", "Inverse transform.", "التحويل العكسي."],
        ["x(t) = @frac{sin(Bt)}{@pi t}", "A sinc.", "دالة sinc."],
        ["x(0) = B / @pi", "Duality with the pulse.", "ثنائية مع النبضة."]] }],
      ["quiz", Q(0, "The transform of $\\delta(t)$ is:", ["1", "$\\delta(\\omega)$", "0"], ["All frequencies with equal magnitude.", "That is the constant, up to $2\\pi$.", "An impulse contains every frequency."], ["Sifting property.", "خاصية الاعتيان."])],
      ["quiz", Q(1, "Transform of $e^{-3t}u(t)$:", ["$1/(3 + j\\omega)$", "$1/(3 - j\\omega)$", "$6/(9 + \\omega^2)$"], ["$a = 3$.", "Sign error.", "That is for $e^{-3|t|}$."], ["Use $a = 3$.", "a = 3."])],
      ["quiz", Q(2, "A wider pulse (larger $T_1$) gives a spectrum that is:", ["narrower", "wider", "unchanged"], ["Zeros at $k\\pi/T_1$.", "Stretching in time compresses frequency.", "It changes inversely."], ["Inverse relation.", "علاقة عكسية."])],
      ["sum", { math: ["X(j@omega) = @int x(t) e^{-j@omega t} dt"], beats: [["Short in time means wide in frequency, and the reverse.", "قصير في الزمن يعني عريض في التردد والعكس."]] }]
    ]
  });

  EX.add("ss-ch4-2", {
    chapter: CH, title: "Fourier Transform of Periodic Signals",
    goals: [["Transform $e^{j\\omega_0 t}$, a constant and $\\cos\\omega_0 t$.", "تحسب تحويل e^(jω₀t) والثابت و cos ω₀t."], ["Write the transform of any periodic signal from $a_k$.", "تكتب تحويل أي إشارة دورية من a_k."], ["Transform an impulse train.", "تحسب تحويل قطار الدفعات."]],
    items: [
      ["idea", { label: "Impulses in frequency", math: ["x @text{ periodic} @Leftrightarrow @Sigma 2@pi a_k @delta(@omega - k@omega_0)"], beats: [
        ["A periodic signal has a line spectrum, so its transform is a train of impulses at the harmonics.", "للإشارة الدورية طيف خطي فتحويلها دفعات عند التوافقيات."],
        ["The area of each impulse is $2\\pi$ times the Fourier-series coefficient.", "مساحة كل دفعة 2π مضروبة في معامل المتسلسلة."]] }],
      ["law", { label: "Key pairs", steps: [
        ["e^{j@omega_0 t} @Leftrightarrow 2@pi @delta(@omega - @omega_0), @quad 1 @Leftrightarrow 2@pi @delta(@omega)", "Exponential and constant.", "أسّية وثابت."],
        ["cos @omega_0 t @Leftrightarrow @pi[@delta(@omega - @omega_0) + @delta(@omega + @omega_0)]", "Cosine.", "جيب التمام."],
        ["@Sigma_k @delta(t - k T_0) @Leftrightarrow @frac{2@pi}{T_0} @Sigma_k @delta(@omega - @frac{2@pi k}{T_0})", "Impulse train.", "قطار دفعات."]] }],
      ["when", { beats: [["Periodic signal: find $a_k$, multiply each by $2\\pi$ and place an impulse at $k\\omega_0$.", "للدورية: أوجد a_k واضرب كلًا في 2π وضع دفعة عند kω₀."], ["The impulse train is the basis of the sampling theorem.", "قطار الدفعات أساس نظرية العيّنات."]] }],
      ["ex", { title: "Example 1", q: ["Transform of $\\cos\\omega_0 t$.", "تحويل cos ω₀t."], steps: [
        ["cos @omega_0 t = @frac{1}{2}(e^{j@omega_0 t} + e^{-j@omega_0 t})", "Euler.", "أويلر."],
        ["X = @pi[@delta(@omega - @omega_0) + @delta(@omega + @omega_0)]", "Each exponential gives an impulse.", "كل أسّية تعطي دفعة."]] }],
      ["ex", { title: "Example 2", q: ["Transform of the impulse train $\\sum\\delta(t - kT_0)$.", "تحويل قطار الدفعات Σδ(t − kT₀)."], steps: [
        ["a_k = @frac{1}{T_0} @int_{-T_0/2}^{T_0/2} @delta(t) e^{-jk@omega_0 t} dt = @frac{1}{T_0}", "All coefficients are equal.", "كل المعاملات متساوية."],
        ["X = @frac{2@pi}{T_0} @Sigma_k @delta(@omega - k@omega_0)", "Another impulse train.", "قطار دفعات آخر."]],
        fig: P({ x: [-4.5, 4.5], y: [-0.2, 1.4], xl: "w in units of 2pi/T0", yl: "X(jw)", items: [{ dt: function (k) { return Math.abs(k - Math.round(k)) < 1e-9 ? 1 : 0; }, c: 2 }] }) }],
      ["quiz", Q(0, "Transform of the constant $x(t) = 5$:", ["$10\\pi\\delta(\\omega)$", "$5\\delta(\\omega)$", "5"], ["$5 \\times 2\\pi\\delta(\\omega)$.", "You forgot $2\\pi$.", "That belongs to $5\\delta(t)$."], ["$1 \\Leftrightarrow 2\\pi\\delta(\\omega)$.", "1 ↔ 2πδ(ω)."])],
      ["quiz", Q(1, "The transform of a periodic signal consists of:", ["impulses at $k\\omega_0$", "a continuous curve", "zero"], ["$\\sum 2\\pi a_k\\delta(\\omega - k\\omega_0)$.", "That is for aperiodic signals.", "It has a line spectrum."], ["Line spectrum.", "طيف خطي."])],
      ["quiz", Q(2, "Impulse train with $T_0 = 2$ ms. Spacing of its spectral impulses:", ["$1000\\pi$ rad/s", "2 ms", "500 rad/s"], ["$2\\pi/T_0$.", "Spacing is in frequency.", "It is $2\\pi/T_0$, not $1/T_0$."], ["$2\\pi / 0.002$.", "2π / 0.002."])],
      ["sum", { math: ["@Sigma 2@pi a_k @delta(@omega - k@omega_0)"], beats: [["Periodic in time, impulses in frequency.", "دورية في الزمن، دفعات في التردد."]] }]
    ]
  });

  EX.add("ss-ch4-3", {
    chapter: CH, title: "The Discrete-Time Fourier Transform",
    goals: [["Write the DTFT pair and know it is $2\\pi$-periodic.", "تكتب زوج DTFT وتعرف أنه دوري بزمن 2π."], ["Transform $a^n u[n]$, $a^{|n|}$ and the ideal filter.", "تحسب تحويل a^n u[n] و a^|n| والمرشح المثالي."], ["Transform periodic DT signals.", "تحسب تحويل الإشارات المتقطعة الدورية."]],
    items: [
      ["idea", { label: "A periodic spectrum", math: ["X(e^{j@omega}) = @Sigma x[n] e^{-j@omega n}"], beats: [
        ["The DTFT sums over $n$, so $\\omega$ and $\\omega + 2\\pi$ give the same value. The spectrum repeats every $2\\pi$.", "DTFT مجموع على n فـ ω و ω + 2π تعطيان نفس القيمة والطيف يتكرر كل 2π."],
        ["It is enough to look at $\\omega$ from $-\\pi$ to $\\pi$.", "يكفي النظر إلى ω من −π إلى π."]] }],
      ["law", { label: "Pair", steps: [
        ["X(e^{j@omega}) = @Sigma_{n=-@inf}^{@inf} x[n] e^{-j@omega n}", "Analysis.", "التحليل."],
        ["x[n] = @frac{1}{2@pi} @int_{2@pi} X(e^{j@omega}) e^{j@omega n} d@omega", "Synthesis.", "التركيب."],
        ["a^n u[n] @Leftrightarrow @frac{1}{1 - a e^{-j@omega}}, @quad |a| @lt 1", "Basic pair.", "زوج أساسي."],
        ["a^{|n|} @Leftrightarrow @frac{1 - a^2}{1 - 2a cos @omega + a^2}", "Two-sided.", "ثنائي الجانب."]] }],
      ["when", { beats: [["Exponential signals: a geometric sum.", "للأسّيات: مجموع هندسي."], ["At $n = 0$ of the ideal filter use the limit $B/\\pi$ instead of $0/0$.", "عند n = 0 للمرشح المثالي استخدم النهاية B/π بدل 0/0."]] }],
      ["ex", { title: "Example 1", q: ["DTFT of $x[n] = a^n u[n]$, $|a| < 1$.", "DTFT لـ a^n u[n]."], steps: [
        ["X = @Sigma_{n=0}^{@inf} (a e^{-j@omega})^n", "Substitute.", "نعوّض."],
        ["X = @frac{1}{1 - a e^{-j@omega}}", "Geometric sum with ratio of magnitude less than 1.", "مجموع هندسي نسبته أقل من 1."]] }],
      ["ex", { title: "Example 2", q: ["DTFT of $a^{|n|}$, $|a| < 1$.", "DTFT لـ a^|n|."], steps: [
        ["X = @Sigma_{m=1}^{@inf} a^m e^{j@omega m} + @Sigma_{n=0}^{@inf} a^n e^{-j@omega n}", "Split at zero, $m = -n$.", "نقسم عند الصفر و m = −n."],
        ["= @frac{1}{1 - a e^{j@omega}} - 1 + @frac{1}{1 - a e^{-j@omega}}", "Two geometric sums.", "مجموعان هندسيان."],
        ["X = @frac{1 - a^2}{1 - 2a cos @omega + a^2}", "Real and even.", "حقيقي وزوجي."]] }],
      ["ex", { title: "Example 3", q: ["Find $x[n]$ if $X = 1$ for $|\\omega| \\le B$ (within $-\\pi$ to $\\pi$).", "أوجد x[n] إذا X = 1 عند |ω| ≤ B."], steps: [
        ["x[n] = @frac{1}{2@pi} @int_{-B}^{B} e^{j@omega n} d@omega = @frac{sin(Bn)}{@pi n}", "Inverse DTFT.", "العكسي."],
        ["x[0] = B / @pi", "The limit at $n = 0$.", "النهاية عند n = 0."]],
        fig: P({ x: [-15, 15], y: [-0.12, 0.32], xl: "n", yl: "sin(Bn)/(pi n), B = pi/4", items: [{ dt: function (n) { return n === 0 ? 0.25 : Math.sin(PI / 4 * n) / (PI * n); }, c: 2 }] }) }],
      ["quiz", Q(0, "The DTFT is always:", ["periodic in $\\omega$ with period $2\\pi$", "non-periodic", "real"], ["$e^{-j(\\omega + 2\\pi)n} = e^{-j\\omega n}$.", "That is the CTFT.", "It is usually complex."], ["Add $2\\pi$ to $\\omega$.", "أضف 2π إلى ω."])],
      ["quiz", Q(1, "DTFT of $(0.5)^n u[n]$:", ["$1/(1 - 0.5e^{-j\\omega})$", "$1/(0.5 + j\\omega)$", "$1/(1 + 0.5e^{-j\\omega})$"], ["$a = 0.5$.", "That is the CT form.", "$a$ is positive."], ["Use $a = 0.5$.", "a = 0.5."])],
      ["quiz", Q(2, "DTFT of $\\delta[n]$:", ["1", "$2\\pi\\delta(\\omega)$", "$e^{-j\\omega}$"], ["One term at $n = 0$.", "That is for the constant.", "That is for $\\delta[n-1]$."], ["Only $n = 0$ survives.", "n = 0 فقط."])],
      ["sum", { math: ["X(e^{j@omega + j2@pi}) = X(e^{j@omega})"], beats: [["Geometric sums give closed forms; the spectrum repeats every $2\\pi$.", "المجاميع الهندسية تعطي صيغًا مغلقة والطيف يتكرر كل 2π."]] }]
    ]
  });
})();
