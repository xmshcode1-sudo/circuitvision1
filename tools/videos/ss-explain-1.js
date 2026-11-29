/* Signals and Systems · Chapter 1 — Signals and systems (ss-ch1-1..9). */
(function () {
  "use strict";
  var CH = "Chapter 1 · Signals and Systems", PI = Math.PI;
  function Q(i, q, opts, whys, hint) { return { i: i, q: q, opts: opts, whys: whys, hints: [hint] }; }
  function P(s) { return { sp: s }; }
  var damp = function (r) { return function (t) { return Math.exp(r * t) * Math.cos(2 * PI * 0.5 * t); }; };

  EX.add("ss-ch1-1", {
    chapter: CH, title: "Signals, Systems, CT and DT",
    goals: [["Define a signal and a system with examples.", "تعرّف الإشارة والنظام بأمثلة."], ["Tell continuous $x(t)$ from discrete $x[n]$.", "تفرّق بين الإشارة المستمرة x(t) والمتقطعة x[n]."], ["List the four classifications of signals.", "تعدّد طرق تصنيف الإشارات الأربع."]],
    items: [
      ["idea", { label: "Signal, system, sampling", fig: P({ x: [-1, 8], y: [-0.1, 1.15], xl: "n", yl: "x[n] = e^(-0.5n)", items: [{ ct: function (n) { return n >= 0 ? Math.exp(-0.5 * n) : NaN; }, c: 4, dash: true }, { dt: function (n) { return n >= 0 ? Math.exp(-0.5 * n) : 0; }, c: 2 }] }), beats: [
        ["A signal is a function that carries information about a physical phenomenon, such as sound or an image. A system processes signals to produce new ones.", "الإشارة دالة تحمل معلومة عن ظاهرة فيزيائية كالصوت والصورة، والنظام يعالج الإشارات ليعطي إشارة جديدة."],
        ["A continuous-time signal $x(t)$ is defined at every instant. A discrete-time signal $x[n]$ exists only at integers, often from sampling: $x[n] = x(nT_s)$.", "الإشارة المستمرة x(t) معرّفة عند كل لحظة، والمتقطعة x[n] عند الأعداد الصحيحة فقط، وغالبًا بأخذ عيّنات x[n] = x(nTs)."],
        ["Four classifications: deterministic or random, periodic or aperiodic, energy or power, even or odd.", "أربعة تصنيفات: محددة أو عشوائية، دورية أو غير دورية، طاقة أو قدرة، زوجية أو فردية."]] }],
      ["law", { label: "Sampling", steps: [
        ["x[n] = x(n T_s), @quad n = 0, @pm 1, @pm 2, @ldots", "Sampling a CT signal.", "أخذ عيّنات من إشارة مستمرة."],
        ["@text{CT system: } x(t) @to y(t), @quad @text{DT system: } x[n] @to y[n]", "Round brackets for CT, square for DT.", "أقواس دائرية للمستمر ومربعة للمتقطع."]] }],
      ["when", { beats: [["If the independent variable is any real number the signal is CT; if it is an integer, DT.", "إذا كان المتغير أي عدد حقيقي فالإشارة مستمرة، وإذا كان صحيحًا فمتقطعة."], ["Computers and DSP chips work with DT signals, so we sample.", "الحاسوب ومعالجات DSP تتعامل مع إشارات متقطعة فنأخذ عيّنات."]] }],
      ["ex", { title: "Example 1", q: ["$x(t) = e^{-t}$ is sampled every $T_s = 0.5$ s. Write $x[n]$ and find $x[2]$.", "x(t) = e^(−t) نأخذ منها عيّنات كل Ts = 0.5 s. اكتب x[n] واحسب x[2]."], steps: [
        ["x[n] = x(n T_s) = e^{-0.5 n}", "Replace $t$ by $nT_s$.", "نعوّض t = nTs."],
        ["x[2] = e^{-1} @approx 0.368", "At $n = 2$.", "عند n = 2."],
        ["x[2] = x(1 @text{ s})", "It is the original signal at $t = 1$ s, not at 2 s.", "هي قيمة الإشارة الأصلية عند t = 1 s لا 2 s."]] }],
      ["ex", { title: "Example 2", q: ["Classify $e^{-at}$, $n\\cos(\\pi n/2)$ and receiver noise.", "صنّف e^(−at) و n cos(πn/2) وضوضاء المستقبِل."], steps: [
        ["@text{the first two: deterministic}", "We know the value at any instant from the formula.", "نعرف قيمتهما من القانون."],
        ["e^{-at}: @text{CT}, @quad n @cos(@pi n/2): @text{DT}", "Their variables are $t$ and $n$.", "متغيراهما t و n."],
        ["@text{noise: random}", "Its value cannot be predicted at a given instant.", "لا يمكن توقع قيمتها."]] }],
      ["quiz", Q(0, "Which one is a discrete-time signal?", ["$x[n] = (0.5)^n$", "$x(t) = \\cos 2t$", "$v(t)$ across a resistor"], ["Defined at integers only.", "Its variable is $t$.", "It changes continuously."], ["Look at the brackets.", "انظر إلى الأقواس."])],
      ["quiz", Q(1, "$T_s = 2$ ms. The sample $x[5]$ is the signal at:", ["$t = 10$ ms", "$t = 5$ ms", "$t = 2.5$ ms"], ["$5 \\times 2$ ms.", "$x[n] = x(nT_s)$.", "Multiply, do not divide."], ["Time is $nT_s$.", "الزمن n·Ts."])],
      ["quiz", Q(2, "Receiver noise in a communication system is:", ["random", "deterministic", "necessarily periodic"], ["Unpredictable.", "Its value is unknown in advance.", "Random signals do not repeat."], ["Can you predict it?", "هل تتوقعها؟"])],
      ["sum", { math: ["x[n] = x(n T_s)"], beats: [["CT uses round brackets, DT square.", "المستمر بأقواس دائرية والمتقطع بمربعة."], ["Always ask: deterministic? periodic? energy or power? even or odd?", "اسأل دائمًا: محددة؟ دورية؟ طاقة أم قدرة؟ زوجية أم فردية؟"]] }]
    ]
  });

  EX.add("ss-ch1-2", {
    chapter: CH, title: "Periodic and Aperiodic Signals",
    goals: [["Test periodicity of CT signals and find $T_0$, $f_0$, $\\omega_0$.", "تختبر دورية إشارة مستمرة وتجد T₀ و f₀ و ω₀."], ["Decide on a sum of two sinusoids by the rational ratio.", "تحكم على مجموع جيبيين بشرط النسبة الكسرية."], ["Find the period $N$ of a DT signal and of a sum.", "تجد الزمن الدوري N لإشارة متقطعة ولمجموعها."]],
    items: [
      ["idea", { label: "Repeating patterns", fig: P({ x: [-2, 30], y: [-2.2, 2.2], xl: "n", yl: "cos(pi n/3) + sin(pi n/4)", items: [{ dt: function (n) { return Math.cos(PI * n / 3) + Math.sin(PI * n / 4); }, c: 2 }, { vline: 24, c: 3, label: "N0 = 24" }] }), beats: [
        ["A signal is periodic if shifting it by a period gives the same signal: $x(t) = x(t + T_0)$.", "الإشارة دورية إذا أعطت الإزاحة بزمن دوري الإشارة نفسها: x(t) = x(t + T₀)."],
        ["For a sum of two periodic signals, the ratio of the periods must be rational.", "ولمجموع إشارتين دوريتين يجب أن تكون نسبة زمنيهما عددًا كسريًا."],
        ["A DT signal is periodic only if $N = 2\\pi k/\\omega_0$ is an integer for some integer $k$.", "الإشارة المتقطعة دورية فقط إذا كان N = 2πk/ω₀ عددًا صحيحًا لبعض k."]] }],
      ["law", { label: "Periodicity tests", steps: [
        ["f_0 = @frac{1}{T_0}, @quad @omega_0 = @frac{2@pi}{T_0}", "CT.", "المستمرة."],
        ["@frac{T_1}{T_2} = @text{rational} @Rightarrow @text{the sum is periodic}", "Sum of CT signals.", "مجموع مستمرتين."],
        ["x[n + N] = x[n], @quad N = @frac{2@pi k}{@omega_0}", "DT: $N$ and $k$ are integers.", "المتقطعة: N و k صحيحان."],
        ["N_0 = @frac{N_1 N_2}{@text{gcd}(N_1, N_2)}", "Sum of DT signals.", "مجموع متقطعتين."]] }],
      ["when", { beats: [["For a CT sinusoid use $T_0 = 2\\pi/\\omega_0$ directly.", "لجيبي مستمر استخدم T₀ = 2π/ω₀ مباشرة."], ["For DT, try $k = 1, 2, 3, \\ldots$ until $2\\pi k/\\omega_0$ is an integer. If $\\omega_0/\\pi$ is not rational, the signal is aperiodic.", "للمتقطع جرّب k = 1, 2, 3 حتى يصير 2πk/ω₀ صحيحًا، وإذا لم يكن ω₀/π كسريًا فالإشارة غير دورية."]] }],
      ["ex", { title: "Example 1", q: ["$x_1 = \\sin 10\\pi t$, $x_2 = \\sin 20\\pi t$, $x_3 = \\sin 31t$. Are $x_1 + x_2$ and $x_1 + x_3$ periodic?", "x₁ = sin 10πt و x₂ = sin 20πt و x₃ = sin 31t. هل x₁+x₂ و x₁+x₃ دوريتان؟"], steps: [
        ["T_1 = @frac{2@pi}{10@pi} = @frac{1}{5}, @quad T_2 = @frac{1}{10}, @quad T_3 = @frac{2@pi}{31}", "Individual periods.", "الأزمنة الفردية."],
        ["@frac{T_1}{T_2} = 2 @Rightarrow @text{periodic, } T = 1/5 @text{ s}", "A rational ratio.", "نسبة كسرية."],
        ["@frac{T_1}{T_3} = @frac{31}{10@pi} @Rightarrow @text{aperiodic}", "$\\pi$ makes the ratio irrational.", "π تجعل النسبة غير كسرية."]] }],
      ["ex", { title: "Example 2", q: ["Period of $\\cos(\\pi n/3) + \\sin(\\pi n/4)$.", "زمن cos(πn/3) + sin(πn/4)."], steps: [
        ["N_1 = @frac{2@pi}{@pi/3} = 6, @quad N_2 = @frac{2@pi}{@pi/4} = 8", "Each term alone.", "كل حد وحده."],
        ["N_0 = @frac{6 @cdot 8}{@text{gcd}(6, 8)} = @frac{48}{2} = 24", "The sum repeats every 24 samples.", "المجموع يتكرر كل 24 عيّنة."]] }],
      ["quiz", Q(0, "Period of $\\cos(4\\pi t + 1)$:", ["0.5 s", "2 s", "$4\\pi$ s"], ["$2\\pi/4\\pi$.", "You divided the wrong way.", "That is $\\omega_0$."], ["$T_0 = 2\\pi/\\omega_0$.", "T₀ = 2π/ω₀."])],
      ["quiz", Q(1, "$\\sin 2t + \\sin \\pi t$ is:", ["aperiodic", "periodic with period $\\pi$", "periodic with period 2"], ["The ratio $\\pi/2$ is irrational.", "The ratio is not rational.", "The sum never repeats."], ["Is $T_1/T_2$ rational?", "هل T₁/T₂ كسرية؟"])],
      ["quiz", Q(2, "$x[n] = \\cos(n/6)$:", ["aperiodic", "periodic with $N = 12\\pi$", "periodic with $N = 12$"], ["$N = 12\\pi k$ is never an integer.", "A DT period must be an integer.", "Here $\\omega_0 = 1/6$, not $\\pi/6$."], ["Is $\\omega_0/\\pi$ rational?", "هل ω₀/π كسرية؟"])],
      ["sum", { math: ["N_0 = @frac{N_1 N_2}{@text{gcd}(N_1, N_2)}"], beats: [["CT: rational ratio of periods. DT: integer $N$.", "المستمرة: نسبة كسرية. المتقطعة: N صحيح."]] }]
    ]
  });

  EX.add("ss-ch1-3", {
    chapter: CH, title: "Energy and Power Signals",
    goals: [["Compute total energy $E$ and average power $P$.", "تحسب الطاقة الكلية E والقدرة المتوسطة P."], ["Classify a signal as energy, power or neither.", "تصنّف الإشارة: طاقة أو قدرة أو لا هذا ولا ذاك."], ["Use the shortcut for periodic signals.", "تستخدم القانون المختصر للإشارات الدورية."]],
    items: [
      ["idea", { label: "Finite energy or finite power", fig: P({ x: [-2, 8], y: [-0.1, 1.2], xl: "t", yl: "x(t) = A e^(-at) u(t)", items: [{ ct: function (t) { return t >= 0 ? Math.exp(-0.7 * t) : 0; } }] }), beats: [
        ["Energy is the integral of $|x|^2$ over all time. Power is the average of $|x|^2$.", "الطاقة تكامل |x|² على كل الزمن، والقدرة هي متوسط |x|²."],
        ["A signal that dies out has finite energy and zero power. A signal that never ends has infinite energy but finite power.", "الإشارة التي تتلاشى طاقتها محدودة وقدرتها صفر، والتي لا تنتهي طاقتها لا نهائية وقدرتها محدودة."]] }],
      ["law", { label: "Definitions", steps: [
        ["E = @int_{-@inf}^{@inf} |x(t)|^2 dt, @quad E = @Sigma_{n} |x[n]|^2", "Total energy.", "الطاقة الكلية."],
        ["P = @text{lim}_{T @to @inf} @frac{1}{2T} @int_{-T}^{T} |x(t)|^2 dt", "Average power.", "القدرة المتوسطة."],
        ["P = @frac{1}{T_0} @int_{T_0} |x(t)|^2 dt", "Periodic signals: one period only.", "الدورية: دورة واحدة فقط."]] }],
      ["when", { beats: [["Decaying signal or pulse: compute $E$.", "إشارة متلاشية أو نبضة: احسب E."], ["Periodic or constant signal: compute $P$ over one period.", "دورية أو ثابتة: احسب P على دورة."], ["If $E = \\infty$ and $P = \\infty$, like $t u(t)$, it is neither.", "إذا كانت E و P لا نهائيتين مثل t·u(t) فهي لا هذا ولا ذاك."]] }],
      ["ex", { title: "Example 1", q: ["$x(t) = A e^{-at}$ for $t > 0$, $a > 0$. Find $E$ and $P$.", "x(t) = Ae^(−at) للزمن t > 0 مع a > 0. أوجد E و P."], steps: [
        ["E = @int_0^{@inf} A^2 e^{-2at} dt = @frac{A^2}{2a}", "Finite energy.", "طاقة محدودة."],
        ["P = @text{lim} @frac{1}{2T} @cdot @frac{A^2}{2a} = 0", "Finite energy over infinite time.", "طاقة محدودة على زمن لا نهائي."],
        ["@text{an energy signal}", "Result.", "إشارة طاقة."]] }],
      ["ex", { title: "Example 2", q: ["Average power of $A e^{j(\\omega_0 t + \\theta)}$ and of $A\\cos(\\omega_0 t + \\theta)$.", "القدرة المتوسطة لـ Ae^(j(ω₀t+θ)) ولـ A cos(ω₀t+θ)."], steps: [
        ["|x_1|^2 = A^2 @Rightarrow P = A^2", "The complex exponential has constant magnitude.", "للأسّية المركّبة مقدار ثابت."],
        ["A^2 cos^2(@cdot) = @frac{A^2}{2}[1 + cos(2 @omega_0 t + 2@theta)]", "Half-angle identity.", "متطابقة نصف الزاوية."],
        ["P = @frac{A^2}{2}", "The cosine term averages to zero.", "حد cos متوسطه صفر."]] }],
      ["quiz", Q(0, "Power of $6\\cos 50t$:", ["18", "36", "3"], ["$A^2/2 = 18$.", "That is $A^2$.", "Power depends on the square."], ["Real sinusoid: $A^2/2$.", "جيبي حقيقي: A²/2."])],
      ["quiz", Q(1, "A signal with finite non-zero energy has average power:", ["zero", "infinite", "equal to the energy"], ["Finite energy over infinite time.", "It is the opposite.", "Power is an average."], ["Divide by infinite time.", "اقسم على زمن لا نهائي."])],
      ["quiz", Q(2, "Power of $5e^{j(3t+1)}$:", ["25", "12.5", "5"], ["$|x|^2 = 25$.", "Half is for real sinusoids.", "Power is $A^2$."], ["Constant magnitude 5.", "مقدار ثابت 5."])],
      ["sum", { math: ["E = @int |x|^2, @quad P = @text{average of } |x|^2"], beats: [["Decaying: energy. Periodic or constant: power.", "المتلاشية: طاقة. الدورية أو الثابتة: قدرة."]] }]
    ]
  });

  EX.add("ss-ch1-4", {
    chapter: CH, title: "Even and Odd Signals",
    goals: [["Test whether a signal is even or odd.", "تختبر إن كانت الإشارة زوجية أو فردية."], ["Decompose any signal into even and odd parts.", "تحلل أي إشارة إلى جزء زوجي وجزء فردي."], ["Apply this to a DT signal.", "تطبق ذلك على إشارة متقطعة."]],
    items: [
      ["idea", { label: "Mirror symmetry", fig: P({ x: [-5, 5], y: [-0.7, 1.2], xl: "n", yl: "xe[n] (blue), xo[n] (orange)", items: [{ dt: function (n) { return n === 0 ? 1 : 0.5; } }, { dt: function (n) { return n > 0 ? 0.5 : n < 0 ? -0.5 : 0; }, c: 2 }] }), beats: [
        ["An even signal mirrors itself about zero: $x(-t) = x(t)$. An odd signal flips: $x(-t) = -x(t)$.", "الزوجية تتماثل حول الصفر x(−t) = x(t)، والفردية تنقلب x(−t) = −x(t)."],
        ["Every signal is the sum of an even part and an odd part.", "كل إشارة مجموع جزء زوجي وجزء فردي."]] }],
      ["law", { label: "Decomposition", steps: [
        ["x_e(t) = @frac{1}{2}[x(t) + x(-t)]", "Even part.", "الجزء الزوجي."],
        ["x_o(t) = @frac{1}{2}[x(t) - x(-t)]", "Odd part.", "الجزء الفردي."],
        ["x(t) = x_e(t) + x_o(t)", "They add back to the signal.", "مجموعهما يعيد الإشارة."]] }],
      ["when", { beats: [["To test symmetry, substitute $-t$ and compare with the original.", "لاختبار التماثل عوّض −t وقارن بالأصل."], ["The even part gives only cosines in Fourier series, the odd part only sines.", "الجزء الزوجي يعطي جيوب التمام فقط في فورييه والفردي الجيوب فقط."]] }],
      ["ex", { title: "Example", q: ["$x[n] = A$ for $n \\geq 0$, and 0 before. Find its even and odd parts.", "x[n] = A عند n ≥ 0 و 0 قبل ذلك. أوجد جزأيها."], steps: [
        ["x[-n] = A @text{ for } n @le 0", "Reflect the signal.", "ننعكس بالإشارة."],
        ["x_e[n] = @frac{1}{2}(x[n] + x[-n]): A @text{ at } n = 0, @ A/2 @text{ elsewhere}", "Even part.", "الجزء الزوجي."],
        ["x_o[n]: -A/2 @text{ for } n @lt 0, @ 0 @text{ at } 0, @ A/2 @text{ for } n @gt 0", "Odd part.", "الجزء الفردي."]] }],
      ["quiz", Q(0, "$x(t) = t^3$ is:", ["odd", "even", "neither"], ["$(-t)^3 = -t^3$.", "That would need $+t^3$.", "It satisfies the odd test."], ["Substitute $-t$.", "عوّض −t."])],
      ["quiz", Q(1, "The even part of $u(t)$:", ["1/2 for all $t$", "$u(t)$ itself", "zero"], ["$\\frac{1}{2}[u(t) + u(-t)] = \\frac{1}{2}$.", "$u(t)$ is not even.", "The sum is 1."], ["$u(t) + u(-t) = 1$.", "u(t) + u(−t) = 1."])],
      ["quiz", Q(2, "The value of any odd signal at zero:", ["0", "1", "anything"], ["$x(0) = -x(0)$.", "That would contradict it.", "The condition forces zero."], ["$x(0) = -x(0)$.", "x(0) = −x(0)."])],
      ["sum", { math: ["x = x_e + x_o"], beats: [["Even mirrors; odd flips; any signal is both parts added.", "الزوجية تتماثل والفردية تنقلب وأي إشارة مجموع الجزأين."]] }]
    ]
  });

  EX.add("ss-ch1-5", {
    chapter: CH, title: "Transformations of the Independent Variable",
    goals: [["Apply reversal $x(-t)$, scaling $x(at)$ and shift $x(t - t_0)$.", "تطبق الانعكاس x(−t) والتحجيم x(at) والإزاحة x(t − t₀)."], ["Sketch $x(\\alpha t + \\beta)$ in the right order.", "ترسم x(αt + β) بالترتيب الصحيح."], ["Apply the transformations to DT signals.", "تطبق التحويلات على إشارة متقطعة."]],
    items: [
      ["idea", { label: "Reverse, scale, shift", math: ["x(@alpha t + @beta) = x(@alpha (t + @beta/@alpha))"], beats: [
        ["Replacing $t$ by $-t$ flips the signal left to right.", "استبدال t بـ −t يقلب الإشارة يمينًا ويسارًا."],
        ["Scaling by $a > 1$ compresses; by $0 < a < 1$ stretches.", "التحجيم بـ a > 1 يضغط وبـ 0 < a < 1 يمدد."],
        ["A positive $t_0$ in $x(t - t_0)$ delays the signal to the right; a negative one advances it.", "t₀ الموجب في x(t − t₀) يؤخر الإشارة لليمين، والسالب يقدمها لليسار."]] }],
      ["law", { label: "Order of operations", steps: [
        ["x(t) @to x(-t) @to x(-3t) @to x(-3(t + 4/3))", "Reverse, scale, then shift.", "نعكس ثم نحجّم ثم نزيح."],
        ["a @gt 1: @text{compress}, @quad 0 @lt a @lt 1: @text{stretch}", "Scaling.", "التحجيم."],
        ["t_0 @gt 0: @text{delay}, @quad t_0 @lt 0: @text{advance}", "Shifting.", "الإزاحة."]] }],
      ["when", { beats: [["To sketch, substitute the interval limits: if $x$ lives on $a < \\tau < b$, then $x(\\alpha t + \\beta)$ lives where $a < \\alpha t + \\beta < b$.", "إذا كانت x على a < τ < b فإن x(αt+β) حيث a < αt + β < b."], ["A negative $\\alpha$ reverses the direction of the interval.", "α سالبة تعكس اتجاه الفترة."]] }],
      ["ex", { title: "Example", q: ["$x(t) = 1$ on $(-1, 0)$ and $1 - 0.5t$ on $(0, 2)$. Sketch $y(t) = x(-3t - 4)$.", "x(t) = 1 على (−1, 0) و 1 − 0.5t على (0, 2). ارسم y(t) = x(−3t − 4)."], steps: [
        ["-1 @lt -3t - 4 @lt 0 @Rightarrow -4/3 @lt t @lt -1, @quad y = 1", "First piece.", "المقطع الأول."],
        ["0 @lt -3t - 4 @lt 2 @Rightarrow -2 @lt t @lt -4/3, @quad y = 3 + 1.5 t", "Second piece.", "المقطع الثاني."],
        ["y(t) = x(-3(t + 4/3))", "Reverse, scale by 3, shift left by 4/3.", "نعكس ونحجّم بـ 3 ونزيح 4/3 لليسار."]],
        fig: P({ x: [-3, 3], y: [-0.2, 1.3], xl: "t", yl: "y(t) = x(-3t-4)", items: [{ ct: function (t) { var u = -3 * t - 4; return u > -1 && u < 0 ? 1 : u >= 0 && u < 2 ? 1 - 0.5 * u : 0; }, c: 2 }] }) }],
      ["quiz", Q(0, "$y(t) = x(t + 3)$ is $x$ shifted:", ["3 to the left", "3 to the right", "not shifted"], ["$t_0 = -3$ advances it.", "That would be $x(t - 3)$.", "It is a shift."], ["Negative $t_0$.", "t₀ سالب."])],
      ["quiz", Q(1, "$x(t)$ is non-zero on $(0, 4)$. Then $x(2t)$ is non-zero on:", ["(0, 2)", "(0, 8)", "(2, 6)"], ["$0 < 2t < 4$.", "Scaling by 2 compresses.", "That is a shift."], ["Solve $0 < 2t < 4$.", "حل 0 < 2t < 4."])],
      ["quiz", Q(2, "In $y[n] = x[n - n_0]$, $n_0$ must be:", ["an integer", "any real number", "positive only"], ["So that $n - n_0$ stays an integer.", "$x[n]$ is undefined between integers.", "Negative values are allowed."], ["$x[\\cdot]$ needs integers.", "x[·] تحتاج أعدادًا صحيحة."])],
      ["sum", { math: ["x(-3t - 4): @text{reverse} @to @text{scale} @to @text{shift}"], beats: [["Reverse, scale, then shift; check with the interval limits.", "اعكس ثم حجّم ثم أزح، وتحقق بحدود الفترات."]] }]
    ]
  });

  EX.add("ss-ch1-6", {
    chapter: CH, title: "Complex Exponential and Sinusoidal Signals",
    goals: [["Describe real and complex CT exponentials $Ce^{\\alpha t}$.", "تصف الأسّية الحقيقية والمركّبة المستمرة."], ["Relate sinusoids to exponentials with Euler's formula.", "تربط الجيبي بالأسّية بعلاقة أويلر."], ["Contrast $e^{j\\omega_0 t}$ and $e^{j\\omega_0 n}$ in periodicity.", "تفرّق بين e^(jω₀t) و e^(jω₀n) في الدورية."]],
    items: [
      ["idea", { label: "Growth, decay and oscillation", fig: P({ x: [-1, 6], y: [-1.6, 1.6], xl: "t", yl: "e^(rt) cos(w0 t), r < 0", items: [{ ct: function (t) { return Math.exp(-0.5 * t) * Math.cos(2 * PI * 0.5 * t); } }, { ct: function (t) { return Math.exp(-0.5 * t); }, c: 4, dash: true }] }), beats: [
        ["A complex exponential $Ce^{\\alpha t}$ has a real part $r$ that sets growth or decay, and an imaginary part $\\omega_0$ that sets the oscillation.", "الأسّية المركّبة Ce^(αt) جزؤها الحقيقي r يحدد النمو أو التلاشي وجزؤها التخيلي ω₀ يحدد التذبذب."],
        ["Euler's formula connects the sinusoid to exponentials: $e^{j\\omega_0 t} = \\cos\\omega_0 t + j\\sin\\omega_0 t$.", "علاقة أويلر تربط الجيبي بالأسّية."],
        ["In DT, $\\omega_0$ and $\\omega_0 + 2\\pi$ give the same signal.", "في المتقطعة ω₀ و ω₀ + 2π تعطيان نفس الإشارة."]] }],
      ["law", { label: "Key relations", steps: [
        ["e^{j@omega_0 t} = cos @omega_0 t + j sin @omega_0 t, @quad T_0 = @frac{2@pi}{|@omega_0|}", "Euler.", "أويلر."],
        ["A cos(@omega_0 t + @phi) = @frac{A}{2} e^{j@phi} e^{j@omega_0 t} + @frac{A}{2} e^{-j@phi} e^{-j@omega_0 t}", "A sinusoid is two exponentials.", "الجيبي أسّيتان."],
        ["x[n] = C @alpha^n = C e^{@beta n}, @quad @alpha = e^{@beta}", "DT exponential.", "الأسّية المتقطعة."]] }],
      ["when", { beats: [["Any sinusoid is a sum of two complex exponentials: the basis of Fourier series and transforms.", "أي جيبي مجموع أسّيتين مركّبتين وهذا أساس فورييه."], ["For DT, $\\omega_0$ between $-\\pi$ and $\\pi$ is enough.", "للمتقطعة يكفي ω₀ بين −π و π."]] }],
      ["ex", { title: "Example", q: ["Write $A\\cos(\\omega_0 t + \\phi)$ with exponentials, and find the period of $e^{j5t}$.", "اكتب A cos(ω₀t + φ) بالأسّيات وأوجد زمن e^(j5t)."], steps: [
        ["cos @theta = @frac{e^{j@theta} + e^{-j@theta}}{2}", "From Euler.", "من أويلر."],
        ["A cos(@omega_0 t + @phi) = @frac{A}{2} e^{j@phi} e^{j@omega_0 t} + @frac{A}{2} e^{-j@phi} e^{-j@omega_0 t}", "Apply it with $\\theta = \\omega_0 t + \\phi$.", "نطبقها بـ θ = ω₀t + φ."],
        ["T_0 = @frac{2@pi}{5} @approx 1.257 @text{ s}", "Period of $e^{j5t}$.", "زمن e^(j5t)."]] }],
      ["quiz", Q(0, "$e^{(-2 + j3)t}$ is:", ["a decaying sinusoid at 3 rad/s", "a growing sinusoid", "constant"], ["$r = -2$ decays, $\\omega_0 = 3$.", "$r$ is negative.", "The real part is non-zero."], ["Look at the real part.", "انظر إلى الجزء الحقيقي."])],
      ["quiz", Q(1, "$e^{j(\\pi/3)n}$ and $e^{j(7\\pi/3)n}$:", ["identical", "different", "the second is aperiodic"], ["$7\\pi/3 = \\pi/3 + 2\\pi$.", "DT cannot tell $2\\pi$ apart.", "Both have period 6."], ["Subtract the frequencies.", "اطرح الترددين."])],
      ["quiz", Q(2, "$x[n] = (0.5)^n$:", ["decays without sign change", "grows", "alternates in sign"], ["$0 < \\alpha < 1$.", "$\\alpha < 1$.", "$\\alpha$ is positive."], ["Sign of $\\alpha$.", "إشارة α."])],
      ["sum", { math: ["e^{j@omega_0 t} = cos @omega_0 t + j sin @omega_0 t"], beats: [["$r$ sets growth, $\\omega_0$ sets oscillation.", "r للنمو و ω₀ للتذبذب."]] }]
    ]
  });

  EX.add("ss-ch1-7", {
    chapter: CH, title: "Unit Impulse and Unit Step",
    goals: [["Define $\\delta[n]$, $u[n]$, $\\delta(t)$ and $u(t)$.", "تعرّف δ[n] و u[n] و δ(t) و u(t)."], ["Relate impulse and step by differencing and summing.", "تربط الدفعة بالخطوة بالفرق والمجموع."], ["Use the sampling property.", "تستخدم خاصية الاعتيان."]],
    items: [
      ["idea", { label: "Impulse and step", fig: P({ x: [-3, 7], y: [-0.2, 1.3], xl: "n", yl: "u[n] - u[n-4]", items: [{ dt: function (n) { return n >= 0 && n < 4 ? 1 : 0; }, c: 2 }] }), beats: [
        ["The unit step is 0 before the origin and 1 after. The unit impulse is the change in the step.", "الخطوة 0 قبل الأصل و 1 بعده، والدفعة هي تغيّر الخطوة."],
        ["In DT, $\\delta[n]$ is a single 1 at $n = 0$. In CT, $\\delta(t)$ is infinitely narrow with area 1.", "في المتقطعة δ[n] واحد عند n = 0، وفي المستمرة δ(t) ضيقة جدًا مساحتها 1."]] }],
      ["law", { label: "Relations", steps: [
        ["@delta[n] = u[n] - u[n-1], @quad u[n] = @Sigma_{k=0}^{@inf} @delta[n - k]", "DT.", "المتقطعة."],
        ["u(t) = @int_{-@inf}^{t} @delta(@tau) d@tau, @quad @delta(t) = @frac{du}{dt}", "CT.", "المستمرة."],
        ["@int x(t) @delta(t - t_0) dt = x(t_0)", "Sampling property.", "خاصية الاعتيان."]] }],
      ["when", { beats: [["An integral with $\\delta(t - t_0)$: substitute $t = t_0$ in the rest.", "تكامل فيه δ(t − t₀): عوّض t = t₀ في الباقي."], ["Any DT signal is a sum of shifted, scaled impulses: the basis of convolution.", "أي إشارة متقطعة مجموع دفعات مزاحة ومضروبة: أساس الالتفاف."]] }],
      ["ex", { title: "Example 1", q: ["Compute $\\int (t^2 + 1)\\delta(t - 2) dt$ and $\\sum \\cos(\\pi n)\\delta[n - 3]$.", "احسب ∫(t²+1)δ(t−2)dt و Σcos(πn)δ[n−3]."], steps: [
        ["t = 2: @quad 2^2 + 1 = 5", "The integral picks the value at 2.", "التكامل يلتقط القيمة عند 2."],
        ["n = 3: @quad cos(3@pi) = -1", "The sum picks the value at 3.", "المجموع يلتقط القيمة عند 3."]] }],
      ["ex", { title: "Example 2", q: ["Write $u[n] - u[n-4]$ as a sum of impulses.", "اكتب u[n] − u[n−4] مجموع دفعات."], steps: [
        ["@text{it equals 1 only for } n = 0, 1, 2, 3", "The difference of two steps.", "فرق خطوتين."],
        ["@delta[n] + @delta[n-1] + @delta[n-2] + @delta[n-3]", "Result.", "الناتج."]] }],
      ["quiz", Q(0, "$\\int e^{-t}\\delta(t) dt$:", ["1", "0", "$e^{-1}$"], ["$e^0 = 1$.", "The impulse picks the value at 0.", "Substitute $t = 0$."], ["Evaluate at $t = 0$.", "قيّم عند t = 0."])],
      ["quiz", Q(1, "$u[n] - u[n-1] =$", ["$\\delta[n]$", "$u[n]$", "$\\delta[n-1]$"], ["First difference of the step.", "It is zero except at $n = 0$.", "The jump is at $n = 0$."], ["Where does the step jump?", "أين تقفز الخطوة؟"])],
      ["quiz", Q(2, "The derivative of $u(t)$:", ["$\\delta(t)$", "zero everywhere", "$u(t)$"], ["$\\delta(t) = du/dt$.", "There is a jump at 0.", "The derivative of a constant is zero."], ["Jump means impulse.", "القفزة تعني دفعة."])],
      ["sum", { math: ["@int x(t) @delta(t - t_0) dt = x(t_0)"], beats: [["The impulse samples; the step integrates it.", "الدفعة تلتقط والخطوة هي تكاملها."]] }]
    ]
  });

  EX.add("ss-ch1-8", {
    chapter: CH, title: "Systems: Interconnections, Memory, Invertibility, Causality",
    goals: [["Know series, parallel and feedback interconnections.", "تعرف التوصيل على التوالي والتوازي والتغذية الراجعة."], ["Decide if a system has memory or is invertible.", "تحكم إن كان النظام بذاكرة أو قابلًا للعكس."], ["Decide causality.", "تحكم على السببية."]],
    items: [
      ["idea", { label: "Memory, invertibility, causality", math: ["@text{causal: } y(t_0) @text{ depends on } x(t), t @le t_0"], beats: [
        ["A memoryless system's output depends only on the present input. A causal system's output never depends on the future.", "نظام بلا ذاكرة خرجه يعتمد على الدخل الحالي فقط، والسببي لا يعتمد خرجه على المستقبل."],
        ["A system is invertible if different inputs always give different outputs.", "النظام قابل للعكس إذا أعطت الدخلات المختلفة خرجات مختلفة."]] }],
      ["law", { label: "Tests", steps: [
        ["@text{memoryless: } y(t_0) @text{ depends on } x(t_0) @text{ only}", "No other time appears.", "لا يظهر زمن آخر."],
        ["@text{invertible: } x_1 @ne x_2 @Rightarrow y_1 @ne y_2", "No information is lost.", "لا ضياع للمعلومات."],
        ["@text{causal: only } x(t), t @le t_0", "No future input.", "لا دخل مستقبلي."]] }],
      ["when", { beats: [["Look in the equation for a time other than $n$ (or $t$): $n - 1$ means memory; $n + 1$, $-n$ or $2n$ usually means non-causal.", "ابحث عن زمن غير n: n − 1 بذاكرة، و n + 1 أو −n أو 2n غالبًا غير سببي."]] }],
      ["ex", { title: "Example 1 · memory", q: ["Memory of $y[n] = (2x[n] - x^2[n])^2$, $y(t) = Rx(t)$, $y[n] = \\sum_{k \\le n} x[k]$, $y[n] = x[n-1]$.", "ذاكرة: y[n] = (2x[n] − x²[n])² و y(t) = Rx(t) و المجموع الجاري و y[n] = x[n−1]."], steps: [
        ["@text{the first two: memoryless}", "Everything at the same instant.", "كل شيء عند نفس اللحظة."],
        ["@text{running sum: has memory}", "It needs the whole past.", "يحتاج كل الماضي."],
        ["x[n-1]: @text{has memory}", "It needs a value at another time.", "يحتاج قيمة عند زمن آخر."]] }],
      ["ex", { title: "Example 2 · causality", q: ["Causality of $x[n] - x[n+1]$, $x(t-3)$, $x[-n]$, $x[2n]$.", "سببية x[n] − x[n+1] و x(t−3) و x[−n] و x[2n]."], steps: [
        ["x[n+1]: @text{non-causal}", "It needs the future.", "يحتاج المستقبل."],
        ["x(t-3): @text{causal}", "It uses only the past.", "يستخدم الماضي فقط."],
        ["x[-n]: n = -2 @text{ needs } x[2]: @text{non-causal}", "A future value is needed.", "يحتاج قيمة مستقبلية."],
        ["x[2n]: n = 2 @text{ needs } x[4]: @text{non-causal}", "Also non-causal.", "غير سببي أيضًا."]] }],
      ["quiz", Q(0, "$y(t) = x(t - 3)$:", ["memory and causal", "memoryless and causal", "memory and non-causal"], ["It depends on the past only.", "It needs a past value.", "$t - 3$ is the past."], ["Past value, so memory.", "قيمة ماضية فهي ذاكرة."])],
      ["quiz", Q(1, "$y(t) = x^2(t)$:", ["not invertible", "invertible", "has memory"], ["$x$ and $-x$ give the same output.", "Information is lost.", "Same instant only."], ["Can you recover the sign?", "هل تستعيد الإشارة؟"])],
      ["quiz", Q(2, "$y[n] = x[2n]$:", ["non-causal", "causal", "memoryless"], ["At $n > 0$ it needs future values.", "At $n = 2$ it needs $x[4]$.", "$2n \\neq n$."], ["Check $n = 2$.", "جرّب n = 2."])],
      ["sum", { math: ["@text{memory? invertible? causal?}"], beats: [["Read the time arguments inside $x$.", "اقرأ الأزمنة داخل x."]] }]
    ]
  });

  EX.add("ss-ch1-9", {
    chapter: CH, title: "Stability, Time Invariance and Linearity",
    goals: [["Test BIBO stability.", "تختبر الاستقرار BIBO."], ["Test time invariance by shifting the input.", "تختبر عدم التغيّر مع الزمن بإزاحة الدخل."], ["Test linearity with additivity and homogeneity.", "تختبر الخطية بالجمع والتجانس."]],
    items: [
      ["idea", { label: "Three properties", math: ["a x_1 + b x_2 @to a y_1 + b y_2"], beats: [
        ["Stable: bounded input gives bounded output. Time-invariant: shifting the input shifts the output by the same amount.", "مستقر: دخل محدود يعطي خرجًا محدودًا. لا يتغير مع الزمن: إزاحة الدخل تزيح الخرج بنفس المقدار."],
        ["Linear: superposition holds, so scaling and adding inputs scales and adds outputs.", "خطي: يتحقق التراكب فجمع الدخول وتكبيرها يجمع الخرجات ويكبرها."]] }],
      ["law", { label: "Tests", steps: [
        ["@text{stable: } |x| @le B @Rightarrow |y| @text{ bounded}", "BIBO.", "BIBO."],
        ["@text{time-invariant: } x(t - t_0) @to y(t - t_0)", "Shift test.", "اختبار الإزاحة."],
        ["@text{linear: } a x_1 + b x_2 @to a y_1 + b y_2", "Superposition.", "التراكب."]] }],
      ["when", { beats: [["A factor $t$ or $n$ outside $x$ usually means time-varying. A transformation inside $x$, like $x[2n]$, also usually does.", "عامل t أو n خارج x غالبًا يتغير مع الزمن، وكذلك التحويل داخل x مثل x[2n]."], ["Quick linearity check: zero input must give zero output.", "اختبار سريع للخطية: دخل صفر يجب أن يعطي خرجًا صفرًا."]] }],
      ["ex", { title: "Example 1 · stability", q: ["Stability of $y = t x(t)$ and $y = e^{x(t)}$.", "استقرار y = t·x(t) و y = e^(x(t))."], steps: [
        ["x = 1 @Rightarrow y = t @to @inf", "$t x(t)$ is unbounded: unstable.", "غير محدود: غير مستقر."],
        ["|x| @le B @Rightarrow y @le e^{B}", "$e^{x(t)}$ stays bounded: stable.", "يبقى محدودًا: مستقر."]] }],
      ["ex", { title: "Example 2 · time invariance", q: ["Time invariance of $\\sin x(t)$, $n x[n]$ and $x[2n]$.", "عدم التغير مع الزمن لـ sin x(t) و n·x[n] و x[2n]."], steps: [
        ["sin x(t - t_0) = y(t - t_0) @Rightarrow @text{time-invariant}", "Shift commutes.", "الإزاحة تتبادل."],
        ["n x[n - n_0] @ne (n - n_0) x[n - n_0] @Rightarrow @text{time-varying}", "The factor $n$ does not shift.", "العامل n لا ينزاح."],
        ["x[2n - n_0] @ne x[2n - 2 n_0] @Rightarrow @text{time-varying}", "Compression breaks the shift.", "الضغط يكسر الإزاحة."]] }],
      ["ex", { title: "Example 3 · linearity", q: ["Linearity of $t x(t)$, $x^2(t)$ and $2x[n] + 3$.", "خطية t·x(t) و x²(t) و 2x[n] + 3."], steps: [
        ["t(a x_1 + b x_2) = a y_1 + b y_2 @Rightarrow @text{linear}", "Superposition holds.", "التراكب يتحقق."],
        ["(a x_1 + b x_2)^2 @ne a^2 y_1 + b^2 y_2 + 2ab x_1 x_2 @Rightarrow @text{non-linear}", "A cross term appears.", "يظهر حد تقاطعي."],
        ["2 x + 3 @text{ with zero input gives } 3 @Rightarrow @text{non-linear}", "The constant breaks linearity.", "الثابت يكسر الخطية."]] }],
      ["quiz", Q(0, "$y[n] = x[n] + 5$:", ["non-linear but time-invariant", "linear", "time-varying"], ["The constant breaks linearity only.", "Zero input gives 5.", "A shifted input shifts the output."], ["Zero input?", "دخل صفر؟"])],
      ["quiz", Q(1, "$y(t) = x(t)\\cos t$:", ["linear and time-varying", "time-invariant", "non-linear"], ["Multiplication by a time function.", "$\\cos t$ does not shift with the input.", "Superposition holds."], ["The factor depends on $t$.", "العامل يعتمد على t."])],
      ["quiz", Q(2, "The running sum $\\sum_{k \\le n} x[k]$:", ["unstable", "stable", "memoryless"], ["$y[n] = n + 1$ for $u[n]$.", "A step input gives an unbounded output.", "It needs the past."], ["Try $x = u[n]$.", "جرّب x = u[n]."])],
      ["sum", { math: ["@text{stable, time-invariant, linear?}"], beats: [["Test with a bounded input, a shifted input and a superposition.", "اختبر بدخل محدود وبدخل مزاح وبتراكب."]] }]
    ]
  });
})();
