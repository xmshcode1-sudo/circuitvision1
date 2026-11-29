/* Signals and Systems · Chapter 4 — Fourier transform properties (ss-ch4-4..6). */
(function () {
  "use strict";
  var CH = "Chapter 4 · Fourier Transforms";
  function Q(i, q, opts, whys, hint) { return { i: i, q: q, opts: opts, whys: whys, hints: [hint] }; }
  function P(s) { return { sp: s }; }

  EX.add("ss-ch4-4", {
    chapter: CH, title: "Properties: Linearity and Symmetry",
    goals: [["Use linearity to transform a sum of signals.", "تستخدم الخطية لتحويل مجموع إشارات."], ["Apply conjugate symmetry for real signals.", "تطبق تماثل المرافق لإشارة حقيقية."], ["Relate even and odd parts to $\\text{Re}\\{X\\}$ and $j\\,\\text{Im}\\{X\\}$.", "تربط الجزء الزوجي بـ Re{X} والفردي بـ jIm{X}."]],
    items: [
      ["idea", { label: "Linearity and symmetry", math: ["x @text{ real} @Rightarrow X^*(j@omega) = X(-j@omega)"], beats: [
        ["The transform is linear: transform each piece and add.", "التحويل خطي: حوّل كل جزء واجمع."],
        ["For a real signal the magnitude is even and the phase is odd.", "للإشارة الحقيقية السعة زوجية والطور فردي."],
        ["The even part of the signal gives the real part of $X$, the odd part gives the imaginary part.", "الجزء الزوجي يعطي الجزء الحقيقي من X والفردي يعطي التخيلي."]] }],
      ["law", { label: "Properties", steps: [
        ["a x_1 + b x_2 @Leftrightarrow a X_1 + b X_2", "Linearity.", "الخطية."],
        ["|X(-j@omega)| = |X(j@omega)|, @quad @theta(-@omega) = -@theta(@omega)", "Real signals.", "إشارة حقيقية."],
        ["Ev{x} @Leftrightarrow Re{X}, @quad Od{x} @Leftrightarrow j Im{X}", "Even and odd.", "زوجي وفردي."]] }],
      ["when", { beats: [["A signal made of known pieces: transform each and add.", "إشارة من أجزاء معروفة: حوّل كلًا واجمع."], ["Sanity check: for a real signal $|X|$ must be even. If not, there is a mistake.", "اختبار: لإشارة حقيقية يجب أن يكون |X| زوجيًا وإلا فهناك خطأ."]] }],
      ["ex", { title: "Example 1", q: ["Transform of $x(t) = -e^{-2t}u(t) + 2e^{-3t}u(t)$.", "تحويل x(t) = −e^(−2t)u(t) + 2e^(−3t)u(t)."], steps: [
        ["X = -@frac{1}{2 + j@omega} + @frac{2}{3 + j@omega}", "Linearity.", "الخطية."]] }],
      ["ex", { title: "Example 2", q: ["DTFT of $4(-1/2)^n u[n] + (1/3)^n u[n]$.", "DTFT لـ 4(−½)^n u[n] + (⅓)^n u[n]."], steps: [
        ["X = @frac{4}{1 + @frac{1}{2} e^{-j@omega}} + @frac{1}{1 - @frac{1}{3} e^{-j@omega}}", "Each term is $1/(1 - a e^{-j\\omega})$.", "كل حد 1/(1 − ae^(−jω))."],
        ["X = @frac{5 - @frac{5}{6} e^{-j@omega}}{1 + @frac{1}{6} e^{-j@omega} - @frac{1}{6} e^{-j2@omega}}", "Common denominator.", "مقام مشترك."]] }],
      ["ex", { title: "Example 3", q: ["Use $e^{-at}u(t) \\Leftrightarrow 1/(a + j\\omega)$ and symmetry to transform $e^{-a|t|}$.", "استخدم التماثل لتحويل e^(−a|t|)."], steps: [
        ["e^{-a|t|} = 2 Ev{e^{-at}u(t)}", "Even part.", "الجزء الزوجي."],
        ["X = 2 Re{@frac{1}{a + j@omega}}", "Even gives real.", "الزوجي يعطي الحقيقي."],
        ["X = @frac{2a}{a^2 + @omega^2}", "Result.", "الناتج."]] }],
      ["quiz", Q(0, "A real and even signal has a transform that is:", ["real and even", "imaginary and odd", "general complex"], ["Symmetry property.", "That is for real odd signals.", "Symmetry makes it real."], ["Even gives real.", "زوجي يعطي حقيقي."])],
      ["quiz", Q(1, "Real signal with $|X(j5)| = 3$. Then $|X(-j5)|$:", ["3", "-3", "unknown"], ["Magnitude is even.", "Magnitude cannot be negative.", "Symmetry determines it."], ["Even magnitude.", "السعة زوجية."])],
      ["quiz", Q(2, "$Od\\{x(t)\\} \\Leftrightarrow$", ["$j\\,\\text{Im}\\{X(j\\omega)\\}$", "$\\text{Re}\\{X(j\\omega)\\}$", "$\\text{Im}\\{X(j\\omega)\\}$"], ["Odd matches imaginary.", "That is for even.", "Do not forget $j$."], ["Odd to imaginary.", "فردي إلى تخيلي."])],
      ["sum", { math: ["x @text{ real: } |X| @text{ even, } @theta @text{ odd}"], beats: [["Linear, and real signals have conjugate-symmetric spectra.", "خطي، والإشارات الحقيقية أطيافها متماثلة المرافق."]] }]
    ]
  });

  EX.add("ss-ch4-5", {
    chapter: CH, title: "Properties: Shifts, Scaling, Parseval, Differentiation, Convolution",
    goals: [["Apply time shift, frequency shift and scaling.", "تطبق إزاحة الزمن والتردد والتحجيم."], ["Compute energy with Parseval's relation.", "تحسب الطاقة بعلاقة بارسفال."], ["Use differentiation, integration and convolution properties.", "تستخدم خواص الاشتقاق والتكامل والالتفاف."]],
    items: [
      ["idea", { label: "Operations in time and frequency", math: ["y = x * h @Leftrightarrow Y = X H"], beats: [
        ["Delaying a signal only adds a linear phase. Modulating by $e^{j\\omega_0 t}$ shifts the spectrum.", "تأخير الإشارة يضيف طورًا خطيًا فقط، والضرب في e^(jω₀t) يزيح الطيف."],
        ["Compressing in time stretches the spectrum.", "الضغط في الزمن يمد الطيف."],
        ["Convolution in time is multiplication in frequency, which is why we analyze systems with $H$.", "الالتفاف في الزمن ضرب في التردد ولهذا نحلل النظم بـ H."]] }],
      ["law", { label: "Property table", steps: [
        ["x(t - t_0) @Leftrightarrow e^{-j@omega t_0} X, @quad e^{j@omega_0 t} x(t) @Leftrightarrow X(j(@omega - @omega_0))", "Shifts.", "الإزاحات."],
        ["x(at) @Leftrightarrow @frac{1}{|a|} X(j@omega / a)", "Scaling.", "التحجيم."],
        ["@int |x|^2 dt = @frac{1}{2@pi} @int |X|^2 d@omega", "Parseval.", "بارسفال."],
        ["@frac{dx}{dt} @Leftrightarrow j@omega X, @quad x * h @Leftrightarrow X H", "Differentiation and convolution.", "الاشتقاق والالتفاف."]] }],
      ["when", { beats: [["Shifted pulses: write them centered, then add $e^{-j\\omega t_0}$.", "نبضات مزاحة: اكتبها متمركزة ثم أضف e^(−jωt₀)."], ["System output: compute $Y = XH$ and go back, instead of convolving.", "خرج نظام: احسب Y = XH وارجع للزمن بدل الالتفاف."]] }],
      ["ex", { title: "Example 1 · shift", q: ["The pulse $|t| < T$ has transform $(2/\\omega)\\sin\\omega T$. Transform of the pulse on $0 \\le t \\le 2T$.", "النبضة |t| < T تحويلها (2/ω) sin ωT. أوجد تحويل النبضة على 0 ≤ t ≤ 2T."], steps: [
        ["y(t) = x(t - T)", "Same pulse delayed by $T$.", "نفس النبضة متأخرة T."],
        ["Y = e^{-j@omega T} @frac{2 sin(@omega T)}{@omega}", "Time shift property.", "خاصية إزاحة الزمن."]] }],
      ["ex", { title: "Example 2 · stair signal", q: ["$x = 1$ on $(1, 4)$ with a step up to 1.5 on $(2, 3)$. Find $X$.", "x = 1 على (1, 4) وترتفع إلى 1.5 على (2, 3). أوجد X."], steps: [
        ["x(t) = x_2(t - 2.5) + @frac{1}{2} x_1(t - 2.5)", "Centered pulses of widths 3 and 1.", "نبضتان متمركزتان عرضاهما 3 و 1."],
        ["X_1 = @frac{2 sin(@omega/2)}{@omega}, @quad X_2 = @frac{2 sin(3@omega/2)}{@omega}", "Pulse transforms.", "تحويل النبضات."],
        ["X = e^{-j5@omega/2} @frac{sin(@omega/2) + 2 sin(3@omega/2)}{@omega}", "Linearity and shift.", "الخطية والإزاحة."]],
        fig: P({ x: [0, 5], y: [-0.2, 1.8], xl: "t", yl: "x(t)", items: [{ ct: function (t) { return t > 2 && t < 3 ? 1.5 : t > 1 && t < 4 ? 1 : 0; } }] }) }],
      ["ex", { title: "Example 3 · scaling", q: ["The pulse $|t| < 1$ has transform $(2/\\omega)\\sin\\omega$. Find the transform of $|t| < 2$.", "النبضة |t| < 1 تحويلها (2/ω) sin ω. أوجد تحويل |t| < 2."], steps: [
        ["y(t) = x(0.5 t)", "Stretched by 2.", "ممدودة مرتين."],
        ["Y = 2 X(j 2@omega) = @frac{2 sin 2@omega}{@omega}", "Wider in time, narrower in frequency.", "أعرض زمنيًا وأضيق ترددًا."]] }],
      ["ex", { title: "Example 4 · differentiate and integrate", q: ["Transform of $\\frac{d}{dt}e^{-at}u(t)$ and of $u(t)$.", "تحويل مشتقة e^(−at)u(t) وتحويل u(t)."], steps: [
        ["@frac{j@omega}{a + j@omega}", "Differentiation property.", "خاصية الاشتقاق."],
        ["u(t) = @int_{-@inf}^{t} @delta(@tau) d@tau", "Integrate the impulse.", "نكامل الدفعة."],
        ["U = @frac{1}{j@omega} + @pi @delta(@omega)", "Integration property.", "خاصية التكامل."]] }],
      ["quiz", Q(0, "Shifting a signal in time changes its spectrum's:", ["phase only", "magnitude only", "both"], ["$|e^{-j\\omega t_0}| = 1$.", "Magnitude is unchanged.", "Magnitude stays."], ["Check the factor's magnitude.", "سعة العامل."])],
      ["quiz", Q(1, "$x(3t) \\Leftrightarrow$", ["$\\frac{1}{3}X(j\\omega/3)$", "$3X(j3\\omega)$", "$X(j\\omega/3)$"], ["$\\frac{1}{|a|}X(j\\omega/a)$.", "Reversed.", "Missing $1/|a|$."], ["Compression stretches the spectrum.", "الضغط يمد الطيف."])],
      ["quiz", Q(2, "Convolution in time corresponds in frequency to:", ["multiplication", "addition", "convolution"], ["$Y = XH$.", "Addition matches addition.", "That is for products in time."], ["Systems multiply.", "النظم تضرب."])],
      ["sum", { math: ["x * h @Leftrightarrow X H"], beats: [["Shift is phase, scaling is inverse, convolution is multiplication.", "الإزاحة طور والتحجيم عكسي والالتفاف ضرب."]] }]
    ]
  });

  EX.add("ss-ch4-6", {
    chapter: CH, title: "Frequency Response of Differential and Difference Equations",
    goals: [["Find $H(j\\omega)$ by transforming both sides of a differential equation.", "تحسب H(jω) بأخذ تحويل طرفي المعادلة التفاضلية."], ["Find $H(e^{j\\omega})$ from a difference equation.", "تحسب H(e^jω) من معادلة فرقية."], ["Find $h$ and the output by partial fractions.", "تجد h والخرج بالكسور الجزئية."]],
    items: [
      ["idea", { label: "From equation to H", math: ["H = @frac{@Sigma b_k (j@omega)^k}{@Sigma a_k (j@omega)^k}"], beats: [
        ["Transform both sides: each derivative becomes a factor $j\\omega$ and each delay becomes $e^{-j\\omega}$.", "خذ تحويل الطرفين: كل اشتقاق يصير عامل jω وكل تأخير يصير e^(−jω)."],
        ["The ratio $Y/X$ is the frequency response $H$.", "النسبة Y/X هي الاستجابة الترددية H."]] }],
      ["law", { label: "Frequency response", steps: [
        ["H(j@omega) = @frac{@Sigma b_k (j@omega)^k}{@Sigma a_k (j@omega)^k}", "CT.", "المستمر."],
        ["H(e^{j@omega}) = @frac{@Sigma b_k e^{-jk@omega}}{@Sigma a_k e^{-jk@omega}}", "DT.", "المتقطع."]] }],
      ["when", { beats: [["Factor the denominator, then use partial fractions.", "حلّل المقام ثم الكسور الجزئية."], ["$A/(j\\omega + a)$ returns $Ae^{-at}u(t)$; $A/(1 - ae^{-j\\omega})$ returns $Aa^n u[n]$.", "A/(jω + a) يرجع Ae^(−at)u(t)، و A/(1 − ae^(−jω)) يرجع Aa^n u[n]."]] }],
      ["ex", { title: "Example 1", q: ["Find $H$ and $h(t)$ for $y'' + 4y' + 3y = x' + 2x$.", "أوجد H و h(t) لـ y'' + 4y' + 3y = x' + 2x."], steps: [
        ["((j@omega)^2 + 4 j@omega + 3) Y = (j@omega + 2) X", "Transform both sides.", "تحويل الطرفين."],
        ["H = @frac{j@omega + 2}{(j@omega + 1)(j@omega + 3)} = @frac{1/2}{j@omega + 1} + @frac{1/2}{j@omega + 3}", "Partial fractions.", "كسور جزئية."],
        ["h(t) = @frac{1}{2} e^{-t} u(t) + @frac{1}{2} e^{-3t} u(t)", "Inverse transform.", "العكسي."]] }],
      ["ex", { title: "Example 2", q: ["Causal $y[n] - \\frac{3}{4}y[n-1] + \\frac{1}{8}y[n-2] = 2x[n]$. Find $h[n]$ and the output for $x[n] = (1/4)^n u[n]$.", "سببي y[n] − ¾y[n−1] + ⅛y[n−2] = 2x[n]. أوجد h[n] والخرج لـ x[n] = (¼)^n u[n]."], steps: [
        ["H = @frac{2}{(1 - @frac{1}{2} e^{-j@omega})(1 - @frac{1}{4} e^{-j@omega})}", "Factor the denominator.", "نحلل المقام."],
        ["h[n] = 4 (1/2)^n u[n] - 2 (1/4)^n u[n]", "Partial fractions.", "كسور جزئية."],
        ["Y = H X = @frac{2}{(1 - @frac{1}{2} e^{-j@omega})(1 - @frac{1}{4} e^{-j@omega})^2}", "A repeated pole.", "قطب مكرر."],
        ["y[n] = [8 (1/2)^n - 4 (1/4)^n - 2(n + 1)(1/4)^n] u[n]", "Partial fractions again.", "كسور جزئية مرة أخرى."]],
        fig: P({ x: [-1, 10], y: [-0.2, 2.6], xl: "n", yl: "y[n]", items: [{ dt: function (n) { return n < 0 ? 0 : 8 * Math.pow(0.5, n) - 4 * Math.pow(0.25, n) - 2 * (n + 1) * Math.pow(0.25, n); }, c: 3 }] }) }],
      ["quiz", Q(0, "In the Fourier domain $d^2y/dt^2$ becomes:", ["$(j\\omega)^2 Y$", "$2j\\omega Y$", "$\\omega^2 Y$"], ["One factor $j\\omega$ per derivative.", "Raise to a power, not multiply.", "$(j\\omega)^2 = -\\omega^2$."], ["Square $j\\omega$.", "ربّع jω."])],
      ["quiz", Q(1, "The delay $y[n-2]$ becomes:", ["$e^{-j2\\omega}Y$", "$e^{j2\\omega}Y$", "$2Y$"], ["Time-shift property.", "A delay has a negative sign.", "A shift is a phase, not a gain."], ["Delay means $e^{-j\\omega}$.", "التأخير e^(−jω)."])],
      ["quiz", Q(2, "$H = 3/(j\\omega + 2)$. Then $h(t)$:", ["$3e^{-2t}u(t)$", "$3e^{2t}u(t)$", "$2e^{-3t}u(t)$"], ["From $e^{-at}u \\Leftrightarrow 1/(a + j\\omega)$.", "The pole is at $-2$.", "You swapped numerator and pole."], ["$a = 2$.", "a = 2."])],
      ["sum", { math: ["H = @frac{Y}{X}"], beats: [["Transform, divide, expand in partial fractions, invert.", "حوّل واقسم وفكك بالكسور الجزئية وأرجع."]] }]
    ]
  });
})();
