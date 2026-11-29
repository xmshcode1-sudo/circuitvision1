/* Signals and Systems · Chapter 2 — LTI systems and convolution (ss-ch2-1..6). */
(function () {
  "use strict";
  var CH = "Chapter 2 · Linear Time-Invariant Systems";
  function Q(i, q, opts, whys, hint) { return { i: i, q: q, opts: opts, whys: whys, hints: [hint] }; }
  function P(s) { return { sp: s }; }
  function stems(o) { return function (n) { return o[n] === undefined ? 0 : o[n]; }; }

  EX.add("ss-ch2-1", {
    chapter: CH, title: "Impulse Response and the Convolution Sum",
    goals: [["Write any DT signal as a sum of shifted impulses.", "تكتب أي إشارة متقطعة مجموع دفعات مُزاحة."], ["Define the impulse response $h[n]$ and derive the convolution sum.", "تعرّف h[n] وتشتق مجموع الالتفاف."], ["Compute $y[n] = x[n] * h[n]$ for short signals.", "تحسب y[n] = x[n] * h[n] لإشارتين قصيرتين."]],
    items: [
      ["idea", { label: "Superposition of impulses", math: ["y[n] = @Sigma_k x[k] h[n - k] = x[n] * h[n]"], beats: [
        ["Every DT signal is a sum of shifted, scaled impulses: $x[n] = \\sum x[k]\\delta[n-k]$.", "كل إشارة متقطعة مجموع دفعات مزاحة ومضروبة: x[n] = Σx[k]δ[n−k]."],
        ["The impulse response $h[n]$ is the output for $\\delta[n]$. By linearity and time invariance each impulse produces a shifted, scaled $h$.", "الاستجابة النبضية h[n] هي خرج δ[n]، وبالخطية وعدم التغير كل دفعة تنتج h مزاحة ومضروبة."],
        ["Adding them gives the convolution sum.", "وجمعها يعطي مجموع الالتفاف."]] }],
      ["law", { label: "Convolution sum", steps: [
        ["x[n] = @Sigma_k x[k] @delta[n - k]", "Sifting.", "التفكيك إلى دفعات."],
        ["@delta[n] @to h[n]", "Impulse response.", "الاستجابة النبضية."],
        ["y[n] = @Sigma_k x[k] h[n - k]", "LTI output.", "خرج نظام LTI."],
        ["@Sigma_{k=0}^{@inf} @alpha^k = @frac{1}{1 - @alpha}, @quad |@alpha| @lt 1", "Useful geometric sum.", "مجموع هندسي مفيد."]] }],
      ["when", { beats: [["Short $x$: write $y$ as shifted copies of $h$ scaled by the values of $x$.", "x قصيرة: اكتب y نسخًا مزاحة من h مضروبة بقيم x."], ["Infinite exponentials: use the geometric-sum formulas.", "الأسّيات اللانهائية: استخدم صيغ المجموع الهندسي."]] }],
      ["ex", { title: "Example", q: ["$h[n] = 1$ for $n = 0, 1, 2$ and $x[0] = 0.5$, $x[1] = 2$. Find $y[n]$.", "h[n] = 1 عند n = 0, 1, 2 و x[0] = 0.5 و x[1] = 2. أوجد y[n]."], steps: [
        ["y[n] = 0.5 h[n] + 2 h[n - 1]", "Two shifted copies of $h$.", "نسختان مزاحتان من h."],
        ["@text{first copy: } 0.5 @text{ at } n = 0, 1, 2; @quad @text{second: } 2 @text{ at } n = 1, 2, 3", "Place them.", "نضعهما."],
        ["y[0] = 0.5, @ y[1] = 2.5, @ y[2] = 2.5, @ y[3] = 2", "Add column by column.", "نجمع عمودًا عمودًا."]],
        fig: P({ x: [-2, 5], y: [-0.3, 2.9], xl: "n", yl: "y[n]", items: [{ dt: stems({ 0: 0.5, 1: 2.5, 2: 2.5, 3: 2 }), c: 3 }] }) }],
      ["quiz", Q(0, "The impulse response $h[n]$ is the output when the input is:", ["$u[n]$", "$\\delta[n]$", "zero"], ["That gives the step response.", "By definition.", "A linear system gives zero."], ["The simplest input.", "أبسط دخل."])],
      ["quiz", Q(1, "$x[n] = 3\\delta[n] + \\delta[n-2]$. Then $y[n] =$", ["$3h[n] + h[n-2]$", "$4h[n]$", "$3h[n] h[n-2]$"], ["Linearity and time invariance.", "The shift matters.", "We add, not multiply."], ["Each impulse gives a shifted $h$.", "كل دفعة تعطي h مزاحة."])],
      ["quiz", Q(2, "Length of the convolution of signals of lengths 4 and 2:", ["6", "5", "8"], ["You forgot the $-1$.", "$N_1 + N_2 - 1$.", "Lengths do not multiply."], ["$4 + 2 - 1$.", "4 + 2 − 1."])],
      ["sum", { math: ["y[n] = @Sigma_k x[k] h[n - k]"], beats: [["Impulse response plus LTI gives the output of any input.", "الاستجابة النبضية مع LTI تعطي خرج أي دخل."]] }]
    ]
  });

  EX.add("ss-ch2-2", {
    chapter: CH, title: "Computing the Convolution Sum",
    goals: [["Apply the graphical steps: flip, shift, multiply, sum.", "تطبق خطوات الالتفاف الرسومي: اعكس وأزح واضرب واجمع."], ["Split the axis into intervals by overlap.", "تقسم المحور إلى فترات حسب التداخل."], ["Use the geometric sum for a closed form.", "تستخدم المجموع الهندسي لصيغة مغلقة."]],
    items: [
      ["idea", { label: "Slide and multiply", math: ["h[k] @to h[-k] @to h[n - k] @to @times x[k] @to @Sigma"], beats: [
        ["Flip $h[k]$ to get $h[-k]$, shift it by $n$, multiply with $x[k]$, and add the products.", "اعكس h[k] إلى h[−k] وأزحها بـ n واضرب في x[k] واجمع الحاصلات."],
        ["Where the two signals do not overlap, the sum is zero.", "حيث لا تتداخل الإشارتان يكون المجموع صفرًا."]] }],
      ["law", { label: "Rules", steps: [
        ["y[n] = @Sigma_k x[k] h[n - k]", "Definition.", "التعريف."],
        ["L = N_1 + N_2 - 1", "Length of the result.", "طول الناتج."]] }],
      ["when", { beats: [["Flip the shorter signal; convolution is commutative so the result is the same.", "اعكس الأقصر؛ الالتفاف تبادلي فالنتيجة نفسها."], ["Sum limits run from the larger start to the smaller end of the overlap.", "حدود المجموع من أكبر البدايتين إلى أصغر النهايتين."]] }],
      ["ex", { title: "Example 1", q: ["$x = 1, 2, 1, 2$ for $k = 0..3$, $h = 1, 1$ at $n = 0, 1$. Find $y[n]$.", "x = 1, 2, 1, 2 عند k = 0..3 و h = 1, 1 عند n = 0, 1. أوجد y[n]."], steps: [
        ["n @lt 0: y = 0", "No overlap.", "لا تداخل."],
        ["y[0] = 1, @ y[1] = 1 + 2 = 3", "Overlap grows.", "التداخل يزداد."],
        ["y[2] = 2 + 1 = 3, @ y[3] = 1 + 2 = 3, @ y[4] = 2", "Then it shrinks.", "ثم يتناقص."],
        ["L = 4 + 2 - 1 = 5", "Five non-zero samples.", "خمس عيّنات."]],
        fig: P({ x: [-2, 7], y: [-0.3, 3.5], xl: "n", yl: "y[n]", items: [{ dt: stems({ 0: 1, 1: 3, 2: 3, 3: 3, 4: 2 }), c: 3 }] }) }],
      ["ex", { title: "Example 2", q: ["$x[n] = (1/2)^{n-1} u[n-1]$, $h[n] = u[n]$. Find $y[n]$.", "x[n] = (1/2)^(n−1) u[n−1] و h[n] = u[n]. أوجد y[n]."], steps: [
        ["n @lt 1: y[n] = 0", "No overlap.", "لا تداخل."],
        ["y[n] = @Sigma_{k=1}^{n} (1/2)^{k-1} = @Sigma_{r=0}^{n-1} (1/2)^r", "Let $r = k - 1$.", "نضع r = k − 1."],
        ["y[n] = 2[1 - (1/2)^n], @quad n @ge 1", "Geometric sum.", "المجموع الهندسي."]],
        fig: P({ x: [-2, 10], y: [-0.2, 2.2], xl: "n", yl: "y[n]", items: [{ dt: function (n) { return n >= 1 ? 2 * (1 - Math.pow(0.5, n)) : 0; }, c: 3 }, { hline: 2, c: 4 }] }) }],
      ["quiz", Q(0, "The first step of graphical convolution:", ["add", "flip $h[k]$ to $h[-k]$", "multiply $x$ by $h$ directly"], ["Adding is last.", "Then shift by $n$.", "We multiply $x[k]$ by $h[n-k]$."], ["Fold first.", "الطي أولًا."])],
      ["quiz", Q(1, "If $x[k]$ and $h[n-k]$ do not overlap at some $n$, $y[n]$ is:", ["zero", "1", "undefined"], ["All products vanish.", "Nothing to sum.", "It is defined and zero."], ["Products of zero.", "حاصلات صفرية."])],
      ["quiz", Q(2, "$\\sum_{k=0}^{3} (1/2)^k =$", ["15/8", "2", "7/4"], ["$(1 - 1/16)/(1/2)$.", "That is the sum to infinity.", "There are four terms."], ["Four terms.", "أربعة حدود."])],
      ["sum", { math: ["@text{flip} @to @text{shift} @to @text{multiply} @to @text{sum}"], beats: [["Split into intervals of overlap.", "قسّم إلى فترات التداخل."]] }]
    ]
  });

  EX.add("ss-ch2-3", {
    chapter: CH, title: "The Convolution Integral",
    goals: [["Write the output of a CT LTI system as a convolution integral.", "تكتب خرج نظام LTI مستمر بتكامل الالتفاف."], ["Apply the graphical method: fold, shift, multiply, integrate.", "تطبق الطريقة الرسومية: طيّ وإزاحة وضرب وتكامل."], ["Compute the convolution over intervals.", "تحسب الالتفاف على فترات."]],
    items: [
      ["idea", { label: "Integral of overlaps", math: ["y(t) = @int x(@tau) h(t - @tau) d@tau"], beats: [
        ["The CT version replaces the sum by an integral over $\\tau$, while $t$ stays fixed and sets the shift.", "النسخة المستمرة تستبدل المجموع بتكامل على τ بينما t ثابت ويحدد الإزاحة."],
        ["Fold one signal, slide it along, and integrate the product of the overlap.", "اطوِ إحدى الإشارتين ومرّرها وكامل حاصل ضرب التداخل."]] }],
      ["law", { label: "Convolution integral", steps: [
        ["y(t) = x(t) * h(t) = @int_{-@inf}^{@inf} x(@tau) h(t - @tau) d@tau", "Definition.", "التعريف."],
        ["= @int h(@tau) x(t - @tau) d@tau", "Commutative.", "تبادلي."]] }],
      ["when", { beats: [["Fold the simpler-looking signal.", "اطوِ الإشارة الأبسط شكلًا."], ["Find the values of $t$ where the overlap changes shape and write one integral per interval.", "حدد قيم t التي يتغير عندها شكل التداخل واكتب تكاملًا لكل فترة."]] }],
      ["ex", { title: "Example 1", q: ["$x(t) = e^{-at}u(t)$, $h(t) = u(t)$. Find $y(t)$.", "x(t) = e^(−at)u(t) و h(t) = u(t). أوجد y(t)."], steps: [
        ["t @lt 0: y = 0", "No overlap.", "لا تداخل."],
        ["y(t) = @int_0^t e^{-a@tau} d@tau", "For $t > 0$.", "عند t > 0."],
        ["y(t) = @frac{1}{a}(1 - e^{-at}) u(t)", "Result.", "الناتج."]],
        fig: P({ x: [-1, 6], y: [-0.1, 1.2], xl: "t", yl: "y(t), a = 1", items: [{ ct: function (t) { return t > 0 ? 1 - Math.exp(-t) : 0; }, c: 3 }, { hline: 1, c: 4 }] }) }],
      ["ex", { title: "Example 2", q: ["$x(t) = u(t)$; $h(t) = t + 2$ on $(-2, 0)$ and $2$ on $(0, 2)$. Find $y(t)$.", "x(t) = u(t) و h(t) = t + 2 على (−2, 0) و 2 على (0, 2). أوجد y(t)."], steps: [
        ["y(t) = @int h(@tau) x(t - @tau) d@tau, @quad x(t - @tau) = 1 @text{ for } @tau @lt t", "Integrate $h$ up to $t$.", "نكامل h حتى t."],
        ["-2 @lt t @lt 0: @quad @frac{t^2}{2} + 2t + 2", "First interval.", "الفترة الأولى."],
        ["0 @lt t @lt 2: @quad 2 + 2t, @quad t @gt 2: @quad 6", "Then constant.", "ثم ثابتة."]],
        fig: P({ x: [-4, 5], y: [-0.5, 6.6], xl: "t", yl: "y(t)", items: [{ ct: function (t) { return t < -2 ? 0 : t < 0 ? t * t / 2 + 2 * t + 2 : t < 2 ? 2 + 2 * t : 6; }, c: 3 }] }) }],
      ["quiz", Q(0, "In $\\int x(\\tau)h(t-\\tau)d\\tau$ we integrate over:", ["$t$", "$\\tau$", "both"], ["$t$ stays fixed.", "$\\tau$ is the dummy variable.", "Only $\\tau$."], ["$t$ sets the shift.", "t يحدد الإزاحة."])],
      ["quiz", Q(1, "$u(t) * u(t) =$", ["$u(t)$", "$t u(t)$", "$\\delta(t)$"], ["The integral grows.", "$\\int_0^t 1 d\\tau = t$: a ramp.", "Not an impulse."], ["Integrate 1 from 0 to $t$.", "كامل 1 من 0 إلى t."])],
      ["quiz", Q(2, "Why is it called convolution?", ["one signal is folded", "it differentiates", "it only multiplies"], ["Fold then slide.", "No derivative.", "Folding is the key."], ["Reverse then shift.", "عكس ثم إزاحة."])],
      ["sum", { math: ["y(t) = @int x(@tau) h(t - @tau) d@tau"], beats: [["Fold, slide, multiply, integrate; one integral per interval.", "اطوِ ومرّر واضرب وكامل، تكامل لكل فترة."]] }]
    ]
  });

  EX.add("ss-ch2-4", {
    chapter: CH, title: "Properties of Convolution and of LTI Systems",
    goals: [["Use commutative, associative and distributive laws to simplify interconnections.", "تستخدم الإبدال والتجميع والتوزيع لتبسيط النظم الموصولة."], ["Read memory, invertibility, causality and stability from $h$.", "تستنتج الذاكرة والانعكاسية والسببية والاستقرار من h."], ["Find the impulse response of a composite system.", "تجد الاستجابة النبضية لنظام مركّب."]],
    items: [
      ["idea", { label: "Series multiplies, parallel adds", math: ["h = h_1 * h_2 @text{ (series)}, @quad h = h_1 + h_2 @text{ (parallel)}"], beats: [
        ["Convolution is commutative, associative and distributive.", "الالتفاف إبدالي وتجميعي وتوزيعي."],
        ["So systems in series convolve their impulse responses, and systems in parallel add them.", "فالنظم على التوالي تلتف استجاباتها وعلى التوازي تُجمع."]] }],
      ["law", { label: "From $h$ to properties", steps: [
        ["x * h = h * x, @quad x * (h_1 * h_2) = (x * h_1) * h_2", "Commutative and associative.", "إبدال وتجميع."],
        ["x(t) * @delta(t - t_0) = x(t - t_0)", "Convolution with an impulse is a shift.", "الالتفاف مع دفعة إزاحة."],
        ["@text{causal: } h(t) = 0, t @lt 0, @quad @text{stable: } @int |h(t)| dt @lt @inf", "Causality and stability.", "السببية والاستقرار."]] }],
      ["when", { beats: [["Composite system: convolve in series, add in parallel.", "لنظام مركّب: التفّ على التوالي واجمع على التوازي."], ["Stability: check $\\sum|h|$ or $\\int|h|$; a decaying exponential is stable, a step is not.", "الاستقرار: احسب Σ|h| أو ∫|h|؛ الأسّية المتناقصة مستقرة والخطوة لا."]] }],
      ["ex", { title: "Example 1", q: ["$(h_1$ then $h_2)$ in parallel with $(h_3$ then $h_4)$: $h_1 = 3\\delta(t)$, $h_2 = 2e^{-t}u(t)$, $h_3 = 4e^{-2t}u(t)$, $h_4 = e^{-3t}u(t)$.", "(h₁ ثم h₂) على التوازي مع (h₃ ثم h₄) حيث h₁ = 3δ(t) و h₂ = 2e^(−t)u(t) و h₃ = 4e^(−2t)u(t) و h₄ = e^(−3t)u(t)."], steps: [
        ["h = h_1 * h_2 + h_3 * h_4", "Series then parallel.", "توالٍ ثم توازٍ."],
        ["h_1 * h_2 = 3@delta * 2e^{-t}u = 6e^{-t}u(t)", "Impulse scales.", "الدفعة تكبّر."],
        ["h_3 * h_4 = 4e^{-3t} @int_0^t e^{@tau} d@tau = 4(e^{-2t} - e^{-3t})", "Convolution integral.", "تكامل الالتفاف."],
        ["h(t) = [6e^{-t} + 4e^{-2t} - 4e^{-3t}] u(t)", "Result.", "الناتج."]] }],
      ["ex", { title: "Example 2", q: ["Check that $h' = \\delta[n] - \\delta[n-1]$ inverts $h = u[n]$, and decide stability.", "تحقق أن h' = δ[n] − δ[n−1] عكس h = u[n] واحكم على الاستقرار."], steps: [
        ["h * h' = u[n] - u[n-1] = @delta[n]", "The cascade is the identity.", "التوالي هو المحايد."],
        ["@Sigma |u[n]| = @inf @Rightarrow @text{unstable}", "Not absolutely summable.", "غير قابل للجمع المطلق."]] }],
      ["quiz", Q(0, "Two systems in series: total response", ["$h_1 + h_2$", "$h_1 * h_2$", "$h_1 h_2$"], ["Addition is for parallel.", "Associativity.", "Ordinary product is not convolution."], ["Series means convolve.", "التوالي يعني التفاف."])],
      ["quiz", Q(1, "$h(t) = e^{2t}u(t)$ is:", ["causal and stable", "causal and unstable", "non-causal"], ["It grows.", "Zero before 0, integral infinite.", "$u(t)$ makes it zero before 0."], ["Is $\\int|h|$ finite?", "هل ∫|h| محدود؟"])],
      ["quiz", Q(2, "A memoryless LTI system has response:", ["$K\\delta(t)$", "$u(t)$", "$\\delta(t-1)$"], ["$y = Kx$.", "That is an integrator.", "That is a delay."], ["Only the present input.", "الدخل الحالي فقط."])],
      ["sum", { math: ["@text{series: } *, @quad @text{parallel: } +"], beats: [["$h$ tells everything: memory, causality, stability.", "h تخبرنا بكل شيء: الذاكرة والسببية والاستقرار."]] }]
    ]
  });

  EX.add("ss-ch2-5", {
    chapter: CH, title: "Step Response and Correlation",
    goals: [["Compute step responses and recover $h$ from them.", "تحسب استجابة الخطوة وتستخرج منها h."], ["Compute auto- and cross-correlation.", "تحسب الارتباط الذاتي والتبادلي."], ["Use the correlation properties.", "تستخدم خواص الارتباط."]],
    items: [
      ["idea", { label: "Step response and correlation", math: ["h(t) = @frac{ds(t)}{dt}, @quad R_{xy}(t) = @int x(@tau) y(@tau + t) d@tau"], beats: [
        ["The step response is the running integral (or sum) of $h$, so $h$ is its derivative (or difference).", "استجابة الخطوة هي تكامل h الجاري (أو مجموعه) فـ h مشتقتها (أو فرقها)."],
        ["Correlation measures how much two signals look alike when one is shifted. Unlike convolution, nothing is folded.", "الارتباط يقيس تشابه إشارتين عند إزاحة إحداهما، وعلى عكس الالتفاف لا يوجد طيّ."]] }],
      ["law", { label: "Formulas", steps: [
        ["s(t) = @int_{-@inf}^{t} h(@tau) d@tau, @quad h(t) = @frac{ds}{dt}", "CT.", "المستمرة."],
        ["R_{xx}(t) = R_{xx}(-t), @quad R_{xx}(0) = E", "Properties.", "الخواص."],
        ["R_{xy}(t) = R_{yx}(-t)", "Cross-correlation symmetry.", "تماثل الارتباط التبادلي."]] }],
      ["when", { beats: [["Given a step response, differentiate it (or difference it) to get $h$.", "إذا أُعطيت استجابة الخطوة فاشتقها لتحصل على h."], ["Radar: the peak of $R_{xy}$ is at the echo delay.", "الرادار: قمة R_xy عند زمن تأخر الصدى."]] }],
      ["ex", { title: "Example 1", q: ["Autocorrelation of $x(t) = 2e^{-3t}u(t)$.", "الارتباط الذاتي لـ x(t) = 2e^(−3t)u(t)."], steps: [
        ["t @gt 0: R_{xx} = @int_0^{@inf} 2e^{-3@tau} @cdot 2e^{-3(@tau + t)} d@tau = @frac{2}{3} e^{-3t}", "Integrate.", "نكامل."],
        ["R_{xx}(t) = @frac{2}{3} e^{-3|t|}", "Even, as expected.", "زوجية كما هو متوقع."],
        ["R_{xx}(0) = 2/3 = E", "The signal energy.", "طاقة الإشارة."]],
        fig: P({ x: [-2, 2], y: [-0.05, 0.75], xl: "t", yl: "Rxx(t)", items: [{ ct: function (t) { return 2 / 3 * Math.exp(-3 * Math.abs(t)); }, c: 3 }] }) }],
      ["ex", { title: "Example 2", q: ["$x = u(t) - u(t-1)$ and $y$ is $x$ delayed by $3/2$. Find $R_{xy}(t)$.", "x = u(t) − u(t−1) و y هي x مؤخرة 3/2. أوجد R_xy(t)."], steps: [
        ["@text{overlap starts at } t = 0.5", "The pulses first touch.", "النبضتان تتلامسان."],
        ["R_{xy} = t - 0.5 @text{ on } [0.5, 1.5], @quad 2.5 - t @text{ on } [1.5, 2.5]", "A triangle.", "مثلث."],
        ["@text{peak at } t = 1.5", "The peak gives the delay.", "القمة تعطي التأخير."]],
        fig: P({ x: [-1, 3.5], y: [-0.1, 1.2], xl: "t", yl: "Rxy(t)", items: [{ ct: function (t) { return t >= 0.5 && t <= 1.5 ? t - 0.5 : t > 1.5 && t <= 2.5 ? 2.5 - t : 0; }, c: 3 }, { vline: 1.5, c: 2, label: "delay 1.5" }] }) }],
      ["quiz", Q(0, "$s(t) = (1 - e^{-2t})u(t)$. The impulse response:", ["$2e^{-2t}u(t)$", "$e^{-2t}u(t)$", "$1 - e^{-2t}$"], ["$h = ds/dt$.", "The derivative has a factor 2.", "That is the step response."], ["Differentiate.", "اشتق."])],
      ["quiz", Q(1, "Autocorrelation at zero equals:", ["the signal energy", "zero", "the power"], ["$\\int x^2$.", "It is the maximum.", "Energy uses $\\int x^2$."], ["$R_{xx}(0) = \\int x^2$.", "R_xx(0) = ∫x²."])],
      ["quiz", Q(2, "Correlation differs from convolution:", ["no folding", "no difference", "it multiplies lengths"], ["$x(\\tau)y(\\tau + t)$.", "Folding is the difference.", "Both integrate a product."], ["Is anything reversed?", "هل يُعكس شيء؟"])],
      ["sum", { math: ["h = @frac{ds}{dt}, @quad R_{xx}(0) = E"], beats: [["Differentiate the step response; correlate to find delays.", "اشتق استجابة الخطوة، واستخدم الارتباط لإيجاد التأخير."]] }]
    ]
  });

  EX.add("ss-ch2-6", {
    chapter: CH, title: "Systems Described by Differential and Difference Equations",
    goals: [["Solve a first-order differential equation: particular plus homogeneous.", "تحل معادلة تفاضلية من الرتبة الأولى بالحل الخاص والمتجانس."], ["Apply the initial-rest condition.", "تطبق شرط السكون الابتدائي."], ["Find $h[n]$ of a difference equation by iteration.", "تجد h[n] لمعادلة فرقية بالتكرار."]],
    items: [
      ["idea", { label: "Particular plus homogeneous", math: ["y(t) = y_p(t) + y_h(t)"], beats: [
        ["Many systems are described by an equation linking the output and its derivatives to the input.", "كثير من النظم تُوصَف بمعادلة تربط الخرج ومشتقاته بالدخل."],
        ["The solution has a forced part that follows the input and a natural part with the exponentials of the system.", "للحل جزء قسري يتبع الدخل وجزء طبيعي بأسّيات النظام."],
        ["Initial rest means the output is zero before the input starts.", "السكون الابتدائي يعني أن الخرج صفر قبل بدء الدخل."]] }],
      ["law", { label: "Procedure", steps: [
        ["@Sigma a_k @frac{d^k y}{dt^k} = @Sigma b_k @frac{d^k x}{dt^k}", "CT equation.", "المعادلة المستمرة."],
        ["@Sigma a_k y[n - k] = @Sigma b_k x[n - k]", "DT equation.", "المعادلة المتقطعة."]] }],
      ["when", { beats: [["Particular solution: try the same form as the input.", "الحل الخاص: جرّب نفس شكل الدخل."], ["Homogeneous: try $Ae^{st}$ and get $s$ from the characteristic equation.", "المتجانس: جرّب Ae^(st) واحصل على s من المعادلة المميزة."], ["Find $A$ from the initial condition, $y(0) = 0$ for initial rest.", "A من الشرط الابتدائي y(0) = 0."]] }],
      ["ex", { title: "Example 1", q: ["Solve $\\dot y + 2y = x(t)$ for $x(t) = Ke^{3t}u(t)$ with initial rest.", "حل y' + 2y = x(t) للدخل Ke^(3t)u(t) مع السكون الابتدائي."], steps: [
        ["y_p = B e^{3t} @Rightarrow 3B + 2B = K @Rightarrow B = K/5", "Particular.", "الحل الخاص."],
        ["A s e^{st} + 2 A e^{st} = 0 @Rightarrow s = -2, @quad y_h = A e^{-2t}", "Homogeneous.", "المتجانس."],
        ["y(0) = 0 @Rightarrow A = -K/5", "Initial rest.", "السكون الابتدائي."],
        ["y(t) = @frac{K}{5}(e^{3t} - e^{-2t}), @quad t @gt 0", "Result.", "الناتج."]] }],
      ["ex", { title: "Example 2", q: ["Impulse response of $y[n] - \\frac{1}{2}y[n-1] = x[n]$.", "الاستجابة النبضية لـ y[n] − ½y[n−1] = x[n]."], steps: [
        ["y[n] = @frac{1}{2} y[n-1] + x[n], @quad x = @delta[n], @ y[-1] = 0", "Iterate.", "نكرر."],
        ["y[0] = 1, @ y[1] = 1/2, @ y[2] = (1/2)^2, @ y[3] = (1/2)^3", "Each step halves.", "كل خطوة نصف."],
        ["h[n] = (1/2)^n u[n]", "Result.", "الناتج."]],
        fig: P({ x: [-2, 8], y: [-0.1, 1.15], xl: "n", yl: "h[n]", items: [{ dt: function (n) { return n >= 0 ? Math.pow(0.5, n) : 0; }, c: 3 }] }) }],
      ["quiz", Q(0, "The natural response is:", ["the homogeneous solution", "the particular solution", "the input itself"], ["Zero input.", "That is the forced response.", "The input is not a response."], ["Solve with zero input.", "حل بدخل صفر."])],
      ["quiz", Q(1, "$\\dot y + 4y = 0$. Homogeneous solution:", ["$Ae^{-4t}$", "$Ae^{4t}$", "$4A$"], ["$s + 4 = 0$.", "The sign of $s$.", "It is exponential."], ["Characteristic equation.", "المعادلة المميزة."])],
      ["quiz", Q(2, "Initial rest of a causal system means:", ["all initial conditions are zero", "the output is constant", "the input is zero"], ["Output zero before the input starts.", "Only before the input.", "The input starts at $n_0$."], ["Before the input, nothing happens.", "قبل الدخل لا شيء."])],
      ["sum", { math: ["y = y_p + y_h"], beats: [["Forced part plus natural part; fix $A$ with initial rest.", "جزء قسري وجزء طبيعي، وA من السكون الابتدائي."]] }]
    ]
  });
})();
