/* Signals and Systems · Chapter 3 — Fourier series (ss-ch3-1..3). */
(function () {
  "use strict";
  var CH = "Chapter 3 · Fourier Series", PI = Math.PI;
  function Q(i, q, opts, whys, hint) { return { i: i, q: q, opts: opts, whys: whys, hints: [hint] }; }
  function P(s) { return { sp: s }; }
  function pulse(T, T0) { return function (t) { var r = ((t % T0) + T0) % T0; if (r > T0 / 2) r -= T0; return Math.abs(r) <= T ? 1 : 0; }; }

  EX.add("ss-ch3-1", {
    chapter: CH, title: "Complex Exponentials and the CT Fourier Series",
    goals: [["Explain why $e^{st}$ is an eigenfunction of LTI systems.", "تفسر لماذا الأسّية المركّبة دالة ذاتية لنظم LTI."], ["Write the synthesis and analysis equations.", "تكتب معادلتي التركيب والتحليل."], ["Compute $c_k$ for a rectangular pulse train.", "تحسب c_k لقطار نبضات مستطيلة."]],
    items: [
      ["idea", { label: "Eigenfunctions and harmonics", math: ["e^{st} @to H(s) e^{st}"], beats: [
        ["A complex exponential passing through an LTI system comes out as the same exponential times a constant $H(s)$. So it is an eigenfunction.", "الأسّية المركّبة تخرج من نظام LTI نفسها مضروبة بثابت H(s)، فهي دالة ذاتية."],
        ["If we write a periodic signal as a sum of harmonics $e^{jk\\omega_0 t}$, each one is simply scaled by the system. That is the Fourier series.", "إذا كتبنا الإشارة الدورية مجموع توافقيات e^(jkω₀t) فكل واحدة يكبّرها النظام ببساطة، وهذه متسلسلة فورييه."]] }],
      ["law", { label: "Synthesis and analysis", steps: [
        ["x(t) = @Sigma_{k=-@inf}^{@inf} c_k e^{jk@omega_0 t}", "Synthesis.", "التركيب."],
        ["c_k = @frac{1}{T_0} @int_{T_0} x(t) e^{-jk@omega_0 t} dt", "Analysis.", "التحليل."],
        ["x @text{ real } @Rightarrow c_{-k} = c_k^*", "Conjugate symmetry.", "التماثل المرافق."]] }],
      ["when", { beats: [["Compute $c_0$ first as the average; its formula often needs separate treatment.", "احسب c₀ أولًا كمتوسط؛ صيغتها تحتاج معاملة منفصلة."], ["Choose the easier integration window: $0$ to $T_0$ or $-T_0/2$ to $T_0/2$.", "اختر فترة التكامل الأسهل."]] }],
      ["ex", { title: "Example", q: ["Pulse train: amplitude 1, width $2T$ (from $-T$ to $T$), period $T_0$. Find $c_k$.", "قطار نبضات سعته 1 وعرضه 2T وزمنه T₀. أوجد c_k."], steps: [
        ["c_0 = @frac{1}{T_0} @int_{-T}^{T} 1 dt = @frac{2T}{T_0}", "The average.", "المتوسط."],
        ["c_k = @frac{1}{T_0} @int_{-T}^{T} e^{-jk@omega_0 t} dt", "Analysis integral.", "تكامل التحليل."],
        ["c_k = @frac{sin(k @omega_0 T)}{k @pi}, @quad k @ne 0", "Euler and $\\omega_0 T_0 = 2\\pi$.", "بأويلر و ω₀T₀ = 2π."]],
        fig: P({ x: [-10.5, 10.5], y: [-0.25, 0.6], xl: "k", yl: "c_k = sin(k pi/2)/(k pi)", items: [{ dt: function (k) { return k === 0 ? 0.5 : Math.sin(k * PI / 2) / (k * PI); }, c: 2 }] }) }],
      ["quiz", Q(0, "The coefficient $c_0$ represents:", ["the average of the signal", "the peak value", "the first harmonic"], ["$(1/T_0)\\int x\\,dt$.", "It is an average.", "The first is $c_{\\pm 1}$."], ["Set $k = 0$.", "ضع k = 0."])],
      ["quiz", Q(1, "The input $e^{j3t}$ enters an LTI system. The output is:", ["$H(j3)e^{j3t}$", "$e^{j6t}$", "$h(t)e^{j3t}$"], ["Eigenfunction.", "LTI never changes frequency.", "We multiply by a constant."], ["Same exponential, scaled.", "نفس الأسّية مكبّرة."])],
      ["quiz", Q(2, "For a real signal $c_2 = 1 - j$. Then $c_{-2} =$", ["$1 + j$", "$-1 + j$", "$1 - j$"], ["The conjugate.", "Conjugation flips only the imaginary part.", "$c_{-k} = c_k^*$."], ["Conjugate.", "المرافق."])],
      ["sum", { math: ["c_k = @frac{1}{T_0} @int_{T_0} x(t) e^{-jk@omega_0 t} dt"], beats: [["Periodic signal equals a sum of harmonics; $c_k$ are the weights.", "الإشارة الدورية مجموع توافقيات و c_k أوزانها."]] }]
    ]
  });

  EX.add("ss-ch3-2", {
    chapter: CH, title: "Trigonometric Form, Dirichlet Conditions and Examples",
    goals: [["Convert between exponential, trigonometric and harmonic forms.", "تحوّل بين الصيغة الأسّية والمثلثية والتوافقية."], ["Use symmetry to reduce work.", "تستخدم التماثل لتقليل الحساب."], ["Compute several series and sketch spectra.", "تحسب عدة متسلسلات وترسم الأطياف."]],
    items: [
      ["idea", { label: "Three forms, one signal", math: ["a_k = c_k + c_{-k}, @quad b_k = j(c_k - c_{-k})"], beats: [
        ["The series can be written with $e^{jk\\omega_0 t}$, with cosines and sines, or as one phase-shifted cosine per harmonic.", "يمكن كتابة المتسلسلة بالأسّيات أو بجيوب التمام والجيوب أو بجيب تمام واحد مزاح لكل توافقية."],
        ["An even signal has only cosines; an odd signal only sines.", "الزوجية فيها جيوب تمام فقط والفردية فيها جيوب فقط."],
        ["Dirichlet conditions guarantee that the series converges.", "شروط ديريشليه تضمن تقارب المتسلسلة."]] }],
      ["law", { label: "Trigonometric form", steps: [
        ["x(t) = @frac{a_0}{2} + @Sigma_{k=1}^{@inf} (a_k cos k@omega_0 t + b_k sin k@omega_0 t)", "Trigonometric series.", "المتسلسلة المثلثية."],
        ["a_k = @frac{2}{T_0} @int_{T_0} x cos k@omega_0 t dt, @quad b_k = @frac{2}{T_0} @int_{T_0} x sin k@omega_0 t dt", "Coefficients.", "المعاملات."],
        ["C_k = @sqrt{a_k^2 + b_k^2}", "Harmonic amplitude.", "سعة التوافقية."]] }],
      ["when", { beats: [["If $x$ is a sum of sines and cosines, skip the integrals: write it with Euler and read $c_k$ directly.", "إذا كانت x مجموع جيوب فلا تكامل: اكتبها بأويلر واقرأ c_k."], ["For a real signal the amplitude spectrum $|c_k|$ is even and the phase spectrum is odd.", "لإشارة حقيقية طيف السعة زوجي وطيف الطور فردي."]] }],
      ["ex", { title: "Example 1", q: ["Fourier series of $x(t) = |\\cos t|$.", "متسلسلة x(t) = |cos t|."], steps: [
        ["T_0 = @pi, @quad @omega_0 = 2", "Period of the rectified cosine.", "زمن الجيب المقوّم."],
        ["c_0 = @frac{1}{@pi} @int_{-@pi/2}^{@pi/2} cos t dt = @frac{2}{@pi}", "The average.", "المتوسط."],
        ["c_k = @frac{2 (-1)^k}{@pi (1 - 4k^2)}", "Integrate with Euler.", "نكامل بأويلر."]],
        fig: P({ x: [-5.5, 5.5], y: [-0.25, 0.75], xl: "k", yl: "c_k", items: [{ dt: function (k) { return 2 * Math.pow(-1, k) / (PI * (1 - 4 * k * k)); }, c: 2 }] }) }],
      ["ex", { title: "Example 2", q: ["Series of $\\cos 4t + \\sin 6t$.", "متسلسلة cos 4t + sin 6t."], steps: [
        ["@omega_0 = @text{gcd}(4, 6) = 2", "Common fundamental.", "الأساسي المشترك."],
        ["x = @frac{1}{2}(e^{j2@omega_0 t} + e^{-j2@omega_0 t}) + @frac{1}{2j}(e^{j3@omega_0 t} - e^{-j3@omega_0 t})", "Euler.", "أويلر."],
        ["c_{@pm 2} = @frac{1}{2}, @quad c_3 = @frac{1}{2j}, @quad c_{-3} = -@frac{1}{2j}", "Read the coefficients.", "نقرأ المعاملات."]] }],
      ["ex", { title: "Example 3", q: ["$x(t) = t$ on $(-1, 1)$ with $T_0 = 2$. Find $c_n$ and its spectrum.", "x(t) = t على (−1, 1) و T₀ = 2. أوجد c_n وطيفها."], steps: [
        ["c_n = @frac{1}{2} @int_{-1}^{1} t e^{-jn@pi t} dt", "Integrate by parts.", "بالتجزئة."],
        ["c_n = @frac{j(-1)^n}{n @pi}, @quad c_0 = 0", "Result.", "الناتج."],
        ["|c_n| = @frac{1}{|n| @pi}, @quad @text{phase } @pm 90 @deg", "Amplitude and phase.", "السعة والطور."]],
        fig: P({ x: [-3.5, 3.5], y: [-0.02, 0.36], xl: "n", yl: "|c_n|", items: [{ dt: function (n) { return n === 0 ? 0 : 1 / (Math.abs(n) * PI); }, c: 2 }] }) }],
      ["quiz", Q(0, "A real even periodic signal has a trigonometric series with:", ["cosines only (and $a_0$)", "sines only", "both always"], ["$b_k = 0$.", "That is for odd signals.", "Symmetry removes one."], ["Even means cosine.", "الزوجية جيب تمام."])],
      ["quiz", Q(1, "$a_k = 4$, $b_k = 3$. The harmonic amplitude $C_k$:", ["5", "7", "1"], ["$\\sqrt{16 + 9}$.", "Do not add directly.", "Root of the sum of squares."], ["Pythagoras.", "فيثاغورس."])],
      ["quiz", Q(2, "Which is NOT a Dirichlet condition?", ["the signal must be continuous", "absolutely integrable over a period", "finitely many extrema per period"], ["Finite jumps are allowed.", "This is a condition.", "This is a condition."], ["Jumps are fine.", "القفزات مسموحة."])],
      ["sum", { math: ["a_k = c_k + c_{-k}, @quad b_k = j(c_k - c_{-k})"], beats: [["Use Euler for sinusoids and symmetry for integrals.", "استخدم أويلر للجيبيات والتماثل للتكاملات."]] }]
    ]
  });

  EX.add("ss-ch3-3", {
    chapter: CH, title: "Discrete-Time Fourier Series",
    goals: [["Explain why only $N$ distinct exponentials exist in DT.", "تفسر لماذا يوجد N أسّية مختلفة فقط في المتقطع."], ["Write the DTFS pair with a sum over one period.", "تكتب معادلتي DTFS بمجموع على دورة."], ["Compute $a_k$ for lecture signals.", "تحسب a_k لإشارات من المحاضرة."]],
    items: [
      ["idea", { label: "Only N harmonics", math: ["@phi_{k+N}[n] = @phi_k[n]"], beats: [
        ["In DT, $e^{jk(2\\pi/N)n}$ repeats when $k$ changes by $N$, so only $N$ different harmonics exist.", "في المتقطع e^(jk(2π/N)n) تتكرر عندما يتغير k بمقدار N فلا يوجد إلا N توافقية مختلفة."],
        ["So the sums run over one period of $k$ only, and the coefficients are periodic too.", "فالمجاميع على دورة واحدة من k والمعاملات دورية أيضًا."]] }],
      ["law", { label: "DTFS pair", steps: [
        ["x[n] = @Sigma_{k = <N>} a_k e^{jk(2@pi/N)n}", "Synthesis.", "التركيب."],
        ["a_k = @frac{1}{N} @Sigma_{n = <N>} x[n] e^{-jk(2@pi/N)n}", "Analysis.", "التحليل."],
        ["a_k = a_{k+N}", "Periodic coefficients.", "معاملات دورية."]] }],
      ["when", { beats: [["Sum of sinusoids: write with Euler and read $a_k$.", "مجموع جيوب: اكتب بأويلر واقرأ a_k."], ["Values over one period given: apply the analysis sum directly.", "قيم على دورة: طبّق مجموع التحليل مباشرة."]] }],
      ["ex", { title: "Example 1", q: ["$N = 6$: $x[-1] = 2$, $x[0] = 1$, $x[1] = 2$, zero at $n = 2, 3, 4$. Find $a_k$.", "N = 6: x[−1] = 2 و x[0] = 1 و x[1] = 2 وصفر عند n = 2, 3, 4. أوجد a_k."], steps: [
        ["a_k = @frac{1}{6} @Sigma_{n=-1}^{1} x[n] e^{-jk(@pi/3)n}", "Analysis sum.", "مجموع التحليل."],
        ["= @frac{1}{6}{2e^{jk@pi/3} + 1 + 2e^{-jk@pi/3}}", "Three terms.", "ثلاثة حدود."],
        ["a_k = @frac{1}{6} + @frac{2}{3} cos(k@pi/3)", "Combine with Euler.", "نجمع بأويلر."]],
        fig: P({ x: [-6.5, 6.5], y: [-0.4, 0.95], xl: "k", yl: "a_k", items: [{ dt: function (k) { return 1 / 6 + 2 / 3 * Math.cos(k * PI / 3); }, c: 2 }] }) }],
      ["ex", { title: "Example 2", q: ["$a_k$ for $x[n] = \\sin(6\\pi n/5)$.", "a_k لـ x[n] = sin(6πn/5)."], steps: [
        ["N = @frac{2@pi k}{6@pi/5} = @frac{5k}{3} @Rightarrow N = 5 @text{ at } k = 3", "Find the period.", "نجد الزمن الدوري."],
        ["x = @frac{1}{2j} e^{j3(2@pi/5)n} - @frac{1}{2j} e^{-j3(2@pi/5)n}", "Euler.", "أويلر."],
        ["a_3 = @frac{1}{2j}, @quad a_{-3} = -@frac{1}{2j}, @quad a_k = a_{k+5}", "Repeat every 5.", "تتكرر كل 5."]] }],
      ["quiz", Q(0, "Number of distinct DT exponentials with period $N$:", ["$N$", "infinite", "$2N$"], ["$\\phi_{k+N} = \\phi_k$.", "That is CT.", "They repeat after $N$."], ["Count until they repeat.", "عد حتى تتكرر."])],
      ["quiz", Q(1, "$a_2 = 0.3$ for $N = 8$. Then $a_{10}$:", ["0.3", "0", "0.06"], ["$a_k = a_{k+N}$.", "The coefficients are periodic.", "No division."], ["$10 = 2 + 8$.", "10 = 2 + 8."])],
      ["quiz", Q(2, "In DTFS $a_0$ is:", ["the average of $x$ over a period", "the sum of $x$", "$x[0]$"], ["$(1/N)\\sum x[n]$.", "We divide by $N$.", "An average, not one value."], ["Set $k = 0$.", "ضع k = 0."])],
      ["sum", { math: ["a_k = @frac{1}{N} @Sigma_{n=<N>} x[n] e^{-jk(2@pi/N)n}"], beats: [["Finite sums, periodic coefficients.", "مجاميع محدودة ومعاملات دورية."]] }]
    ]
  });
})();
