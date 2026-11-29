/* Signals and Systems · Chapter 5 — Laplace transform (ss-ch5-1..3). */
(function () {
  "use strict";
  var CH = "Chapter 5 · The Laplace Transform";
  function Q(i, q, opts, whys, hint) { return { i: i, q: q, opts: opts, whys: whys, hints: [hint] }; }
  function P(s) { return { sp: s }; }
  function SP(xr, poles, zeros) { return P({ x: xr, y: [-2.5, 2.5], xl: "Re{s}", yl: "Im{s}", items: [{ vline: 0, c: 4 }, { pz: { poles: poles, zeros: zeros } }] }); }

  EX.add("ss-ch5-1", {
    chapter: CH, title: "The Laplace Transform and the Region of Convergence",
    goals: [["Define the transform and $s = \\sigma + j\\omega$.", "تعرّف تحويل لابلاس والمتغير s = σ + jω."], ["Find the ROC of right- and left-sided signals.", "تحدد منطقة التقارب لإشارة يمينية ويسارية."], ["See why $X(s)$ alone is not enough without the ROC.", "تفهم لماذا X(s) وحده لا يكفي بدون ROC."]],
    items: [
      ["idea", { label: "Fourier plus a decaying factor", math: ["X(s) = @int x(t) e^{-st} dt, @quad s = @sigma + j@omega"], beats: [
        ["The Laplace transform multiplies the signal by $e^{-\\sigma t}$ before the Fourier integral, so it works even for growing signals.", "تحويل لابلاس يضرب الإشارة في e^(−σt) قبل تكامل فورييه فيعمل حتى للإشارات المتزايدة."],
        ["It converges only for some values of $\\sigma$: the region of convergence, the ROC.", "ويتقارب لبعض قيم σ فقط: منطقة التقارب ROC."],
        ["Two different signals can share the same $X(s)$ and differ only in the ROC.", "إشارتان مختلفتان قد تشتركان في X(s) وتختلفان في الـ ROC فقط."]] }],
      ["law", { label: "Definitions", steps: [
        ["X(s) = @int_{-@inf}^{@inf} x(t) e^{-st} dt", "Bilateral transform.", "التحويل ثنائي الجانب."],
        ["e^{-at} u(t) @Leftrightarrow @frac{1}{s + a}, @quad Re{s} @gt -a", "Right-sided.", "يمينية."],
        ["-e^{-at} u(-t) @Leftrightarrow @frac{1}{s + a}, @quad Re{s} @lt -a", "Left-sided: same $X$, other ROC.", "يسارية: نفس X وROC مختلفة."]] }],
      ["when", { beats: [["Right-sided signal: the ROC is to the right of a line.", "إشارة يمينية: الـ ROC يمين خط."], ["Left-sided: to the left. For a sum, intersect the regions.", "يسارية: يسار خط. وللمجموع تقاطع المناطق."]] }],
      ["ex", { title: "Example", q: ["Transform of $x(t) = 3e^{-2t}u(t) - 2e^{-t}u(t)$.", "تحويل x(t) = 3e^(−2t)u(t) − 2e^(−t)u(t)."], steps: [
        ["e^{-t}u @Leftrightarrow @frac{1}{s + 1}, @ Re{s} @gt -1; @quad e^{-2t}u @Leftrightarrow @frac{1}{s + 2}, @ Re{s} @gt -2", "Each term.", "كل حد."],
        ["X = @frac{3}{s + 2} - @frac{2}{s + 1} = @frac{s - 1}{s^2 + 3s + 2}", "Combine.", "نجمع."],
        ["@text{ROC: } Re{s} @gt -1", "Intersection of the two regions.", "تقاطع المنطقتين."]],
        fig: SP([-4, 3], [[-1, 0], [-2, 0]], [[1, 0]]) }],
      ["quiz", Q(0, "The Fourier transform is the Laplace transform at:", ["$\\sigma = 0$ ($s = j\\omega$)", "$\\omega = 0$", "$s = 1$"], ["On the imaginary axis.", "That is the real axis.", "A single point is not enough."], ["Imaginary axis.", "المحور التخيلي."])],
      ["quiz", Q(1, "$e^{-4t}u(t)$. The ROC:", ["$\\text{Re}\\{s\\} > -4$", "$\\text{Re}\\{s\\} < -4$", "$\\text{Re}\\{s\\} > 4$"], ["Right of $-a$.", "That is for left-sided.", "The line is at $-a = -4$."], ["Right-sided, right of the pole.", "يمينية يمين القطب."])],
      ["quiz", Q(2, "Two different signals have the same $X(s)$. What tells them apart?", ["the ROC", "nothing", "the value of $X(0)$"], ["Different regions.", "The ROC distinguishes them.", "$X$ is identical."], ["Think of $e^{-at}u(t)$ vs $-e^{-at}u(-t)$.", "فكّر في الإشارتين اليمينية واليسارية."])],
      ["sum", { math: ["X(s) @text{ and ROC together define } x(t)"], beats: [["Always state the ROC.", "اذكر الـ ROC دائمًا."]] }]
    ]
  });

  EX.add("ss-ch5-2", {
    chapter: CH, title: "Poles, Zeros, ROC Properties and Common Pairs",
    goals: [["Find and plot poles and zeros in the $s$-plane.", "تجد الأقطاب والأصفار وترسمها في مستوى s."], ["Apply the ROC properties.", "تطبق خواص ROC."], ["List all signals that share one $X(s)$.", "تجد كل الإشارات الممكنة لنفس X(s)."]],
    items: [
      ["idea", { label: "Poles bound the ROC", math: ["X(s) = K @frac{(s - z_1) @cdots (s - z_m)}{(s - p_1) @cdots (s - p_n)}"], beats: [
        ["Zeros make $X$ zero; poles make it infinite. The ROC never contains a pole.", "الأصفار تجعل X صفرًا والأقطاب تجعلها لا نهائية، والـ ROC لا يحوي قطبًا."],
        ["With $n$ poles on the real axis there are $n + 1$ possible ROCs, each giving a different signal.", "مع n قطبًا على المحور الحقيقي توجد n + 1 منطقة ممكنة ولكل منها إشارة."],
        ["Right of all poles means right-sided, left of all poles left-sided, between poles two-sided.", "يمين كل الأقطاب يمينية ويسارها يسارية وبينها ثنائية."]] }],
      ["law", { label: "Common pairs", steps: [
        ["@delta(t) @Leftrightarrow 1, @quad u(t) @Leftrightarrow @frac{1}{s}, @quad t u(t) @Leftrightarrow @frac{1}{s^2}", "Basic.", "أساسية."],
        ["t e^{-at} u(t) @Leftrightarrow @frac{1}{(s + a)^2}", "Repeated pole.", "قطب مكرر."],
        ["sin(@omega_0 t) u(t) @Leftrightarrow @frac{@omega_0}{s^2 + @omega_0^2}, @quad cos(@omega_0 t) u(t) @Leftrightarrow @frac{s}{s^2 + @omega_0^2}", "Sinusoids.", "الجيبيات."]] }],
      ["when", { beats: [["A time-limited signal has an ROC that is the whole plane (apart from poles at infinity).", "الإشارة محدودة المدة ROC لها كل المستوى."], ["To find the signal from $X(s)$ expand in partial fractions and pick the ROC.", "لإيجاد الإشارة فكّك بالكسور الجزئية واختر الـ ROC."]] }],
      ["ex", { title: "Example 1", q: ["Poles and zeros of $X = \\frac{2s + 4}{s^2 + 4s + 3}$, $\\text{Re}\\{s\\} > -1$.", "الأقطاب والأصفار لـ X = (2s+4)/(s²+4s+3) مع Re{s} > −1."], steps: [
        ["X = @frac{2(s + 2)}{(s + 1)(s + 3)}", "Factor.", "نحلل."],
        ["@text{zero at } -2, @quad @text{poles at } -1, -3, @quad K = 2", "Read them off.", "نقرأها."],
        ["@text{ROC to the right of } -1", "Right of the rightmost pole.", "يمين أقصى قطب."]],
        fig: SP([-4, 1], [[-1, 0], [-3, 0]], [[-2, 0]]) }],
      ["ex", { title: "Example 2", q: ["All signals with $X = \\frac{1}{(s+1)(s+2)}$.", "كل الإشارات لـ X = 1/((s+1)(s+2))."], steps: [
        ["X = @frac{1}{s + 1} - @frac{1}{s + 2}", "Partial fractions.", "كسور جزئية."],
        ["Re{s} @gt -1: @quad x = e^{-t}u(t) - e^{-2t}u(t)", "Right-sided.", "يمينية."],
        ["-2 @lt Re{s} @lt -1: @quad x = -e^{-t}u(-t) - e^{-2t}u(t)", "Two-sided.", "ثنائية."],
        ["Re{s} @lt -2: @quad x = -e^{-t}u(-t) + e^{-2t}u(-t)", "Left-sided.", "يسارية."]] }],
      ["quiz", Q(0, "Poles relative to the ROC are:", ["always outside it", "always inside it", "sometimes inside"], ["$X$ is infinite at a pole.", "Impossible.", "That is for zeros."], ["Can $X$ converge at a pole?", "هل تتقارب عند القطب؟"])],
      ["quiz", Q(1, "A finite-duration signal has an ROC that is:", ["the whole plane", "right of a line", "a strip"], ["Property of finite signals.", "That is for infinite right-sided.", "That is for two-sided."], ["No growth problem.", "لا مشكلة نمو."])],
      ["quiz", Q(2, "$\\sin(3t)u(t) \\Leftrightarrow$", ["$3/(s^2 + 9)$", "$s/(s^2 + 9)$", "$3/(s^2 + 3)$"], ["$\\omega_0/(s^2 + \\omega_0^2)$.", "That is for cosine.", "$\\omega_0^2 = 9$."], ["$\\omega_0 = 3$.", "ω₀ = 3."])],
      ["sum", { math: ["@text{poles bound the ROC}"], beats: [["Same $X(s)$, different ROC, different signal.", "نفس X(s) وROC مختلفة وإشارة مختلفة."]] }]
    ]
  });

  EX.add("ss-ch5-3", {
    chapter: CH, title: "Properties of the Laplace Transform",
    goals: [["Apply linearity and shifts in time and in $s$.", "تطبق الخطية والإزاحة في الزمن وفي s."], ["Apply scaling, reversal, differentiation and integration.", "تطبق التحجيم والانعكاس والاشتقاق والتكامل."], ["Track how the ROC changes.", "تعرف كيف تتغير الـ ROC."]],
    items: [
      ["idea", { label: "Operations in time and in s", math: ["x(t - t_0) @Leftrightarrow e^{-s t_0} X(s)"], beats: [
        ["Delay in time multiplies by $e^{-st_0}$; multiplying by $e^{s_0 t}$ shifts $s$.", "التأخير يضرب في e^(−st₀)، والضرب في e^(s₀t) يزيح s."],
        ["Differentiation in time multiplies by $s$, which turns differential equations into algebra.", "الاشتقاق في الزمن يضرب في s فتصير المعادلات التفاضلية جبرية."],
        ["Convolution becomes a product of transforms.", "الالتفاف يصير ضرب تحويلين."]] }],
      ["law", { label: "Properties", steps: [
        ["x(t - t_0) @Leftrightarrow e^{-s t_0} X(s), @quad e^{s_0 t} x(t) @Leftrightarrow X(s - s_0)", "Shifts.", "إزاحات."],
        ["x(at) @Leftrightarrow @frac{1}{|a|} X(s / a), @quad x(-t) @Leftrightarrow X(-s)", "Scaling and reversal.", "تحجيم وانعكاس."],
        ["@frac{dx}{dt} @Leftrightarrow s X(s), @quad -t x(t) @Leftrightarrow @frac{dX}{ds}", "Differentiation in $t$ and in $s$.", "الاشتقاق في t وفي s."],
        ["x_1 * x_2 @Leftrightarrow X_1 X_2", "Convolution.", "الالتفاف."]] }],
      ["when", { beats: [["$e^{-at}$ times a known signal: replace $s$ by $s + a$.", "e^(−at) مضروبة بإشارة معروفة: استبدل s بـ s + a."], ["$t$ times a signal: differentiate $X$ with respect to $s$ and flip the sign.", "t مضروبة بإشارة: اشتق X بالنسبة لـ s مع قلب الإشارة."]] }],
      ["ex", { title: "Example 1", q: ["Prove $te^{-at}u(t) \\Leftrightarrow 1/(s+a)^2$.", "أثبت te^(−at)u(t) ↔ 1/(s+a)²."], steps: [
        ["e^{-at} u(t) @Leftrightarrow @frac{1}{s + a}", "Known pair.", "زوج معروف."],
        ["-t x(t) @Leftrightarrow @frac{dX}{ds} = -@frac{1}{(s + a)^2}", "Differentiate in $s$.", "نشتق بالنسبة لـ s."],
        ["t e^{-at} u(t) @Leftrightarrow @frac{1}{(s + a)^2}, @quad Re{s} @gt -a", "Flip the sign.", "نقلب الإشارة."]] }],
      ["ex", { title: "Example 2", q: ["From $\\cos\\omega_0 t\\,u(t) \\Leftrightarrow s/(s^2 + \\omega_0^2)$ find the transform of $e^{-at}\\cos\\omega_0 t\\,u(t)$.", "من cos ω₀t u(t) ↔ s/(s²+ω₀²) أوجد تحويل e^(−at)cos ω₀t u(t)."], steps: [
        ["s_0 = -a: @quad s @to s + a", "Shift in $s$.", "إزاحة في s."],
        ["@frac{s + a}{(s + a)^2 + @omega_0^2}, @quad Re{s} @gt -a", "Result.", "الناتج."]] }],
      ["quiz", Q(0, "$x(t - 2) \\Leftrightarrow$", ["$e^{-2s}X(s)$", "$X(s - 2)$", "$e^{2s}X(s)$"], ["Time shift.", "That is for $e^{2t}x(t)$.", "A delay has a negative sign."], ["Delay.", "تأخير."])],
      ["quiz", Q(1, "$dx/dt \\Leftrightarrow$", ["$sX(s)$", "$X(s)/s$", "$dX/ds$"], ["Differentiation property.", "That is for integration.", "That is for $-t\\,x(t)$."], ["Derivative multiplies by $s$.", "المشتقة تضرب في s."])],
      ["quiz", Q(2, "Convolution of two signals has a transform equal to:", ["the product of transforms", "their sum", "their convolution"], ["$X_1 X_2$.", "Sum is for linearity.", "Convolution in $s$ is for products in time."], ["Systems multiply.", "النظم تضرب."])],
      ["sum", { math: ["@frac{dx}{dt} @Leftrightarrow s X(s)"], beats: [["Differentiation becomes multiplication by $s$.", "الاشتقاق يصير ضربًا في s."]] }]
    ]
  });
})();
