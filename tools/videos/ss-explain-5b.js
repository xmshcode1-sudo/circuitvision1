/* Signals and Systems · Chapter 5 — Inverse Laplace, system function, unilateral (ss-ch5-4..6). */
(function () {
  "use strict";
  var CH = "Chapter 5 · The Laplace Transform";
  function Q(i, q, opts, whys, hint) { return { i: i, q: q, opts: opts, whys: whys, hints: [hint] }; }
  function P(s) { return { sp: s }; }
  function SP(xr, poles, zeros) { return P({ x: xr, y: [-2.5, 2.5], xl: "Re{s}", yl: "Im{s}", items: [{ vline: 0, c: 4 }, { pz: { poles: poles, zeros: zeros } }] }); }

  EX.add("ss-ch5-4", {
    chapter: CH, title: "The Inverse Laplace Transform",
    goals: [["Find partial-fraction coefficients for simple poles.", "تجد معاملات الكسور الجزئية لأقطاب بسيطة."], ["Handle complex and repeated poles.", "تتعامل مع الأقطاب المركّبة والمكررة."], ["Use long division for an improper $X(s)$.", "تستخدم القسمة الطويلة لدالة غير صحيحة."]],
    items: [
      ["idea", { label: "Partial fractions", math: ["c_k = (s - p_k) X(s) |_{s = p_k}"], beats: [
        ["To invert $X(s)$, split it into simple fractions whose inverses we know.", "لعكس X(s) نفككها إلى كسور بسيطة نعرف عكسها."],
        ["For a simple pole the coefficient is found by covering the pole factor and evaluating at the pole.", "لقطب بسيط المعامل نجده بتغطية عامل القطب والتعويض عنده."],
        ["The ROC then decides whether each term is right- or left-sided.", "والـ ROC يحدد إن كان كل حد يمينيًا أو يساريًا."]] }],
      ["law", { label: "Rules", steps: [
        ["c_k = (s - p_k) X(s) |_{s = p_k}", "Simple pole.", "قطب بسيط."],
        ["@frac{d^k @delta(t)}{dt^k} @Leftrightarrow s^k", "Improper $X$ gives impulses and derivatives.", "الدالة غير الصحيحة تعطي دفعات ومشتقاتها."]] }],
      ["when", { beats: [["First check: is $X$ proper? If not, divide.", "تحقق أولًا هل X صحيحة؟ إن لم تكن فاقسم."], ["Complex poles come in conjugate pairs with conjugate coefficients: compute only one.", "الأقطاب المركّبة مترافقة بمعاملات مترافقة: احسب واحدًا فقط."]] }],
      ["ex", { title: "Example 1 · simple poles", q: ["$x(t)$ for $X = \\frac{s + 2}{s^3 + 4s^2 + 3s}$, $\\text{Re}\\{s\\} > 0$.", "x(t) لـ X = (s+2)/(s³+4s²+3s) مع Re{s} > 0."], steps: [
        ["X = @frac{s + 2}{s(s + 1)(s + 3)} = @frac{c_1}{s} + @frac{c_2}{s + 1} + @frac{c_3}{s + 3}", "Factor.", "نحلل."],
        ["c_1 = @frac{2}{3}, @quad c_2 = -@frac{1}{2}, @quad c_3 = -@frac{1}{6}", "Cover and evaluate.", "نغطي ونعوّض."],
        ["x(t) = @frac{2}{3} u(t) - @frac{1}{2} e^{-t} u(t) - @frac{1}{6} e^{-3t} u(t)", "All right-sided.", "كلها يمينية."]] }],
      ["ex", { title: "Example 2 · complex poles", q: ["$X = \\frac{s^2 - 2s + 1}{s^3 + 3s^2 + 4s + 2}$, $\\text{Re}\\{s\\} > -1$.", "X = (s²−2s+1)/(s³+3s²+4s+2) مع Re{s} > −1."], steps: [
        ["@text{denominator } = (s + 1)(s + 1 - j)(s + 1 + j)", "Poles at $-1$ and $-1 \\pm j$.", "أقطاب عند −1 و −1 ± j."],
        ["c_{@pm} = -@frac{3}{2} @pm j 2, @quad c_3 = 4", "The pair is conjugate.", "الزوج مترافق."],
        ["x(t) = [4 - 3 cos t - 4 sin t] e^{-t} u(t)", "Combine the pair into a real signal.", "ندمج الزوج في إشارة حقيقية."]] }],
      ["ex", { title: "Example 3 · improper", q: ["$X = \\frac{s^3 + 2s^2 + 6}{s^2 + 3s}$, $\\text{Re}\\{s\\} > 0$.", "X = (s³+2s²+6)/(s²+3s) مع Re{s} > 0."], steps: [
        ["X = s - 1 + @frac{3s + 6}{s(s + 3)}", "Long division.", "قسمة طويلة."],
        ["@frac{3s + 6}{s(s + 3)} = @frac{2}{s} + @frac{1}{s + 3}", "Partial fractions.", "كسور جزئية."],
        ["x(t) = @delta'(t) - @delta(t) + (2 + e^{-3t}) u(t)", "Result.", "الناتج."]] }],
      ["quiz", Q(0, "$X = 5/(s + 2)$, $\\text{Re}\\{s\\} > -2$. Then $x$:", ["$5e^{-2t}u(t)$", "$-5e^{-2t}u(-t)$", "$5e^{2t}u(t)$"], ["Right-sided.", "That is for $\\text{Re}\\{s\\} < -2$.", "The pole is at $-2$."], ["Right of the pole.", "يمين القطب."])],
      ["quiz", Q(1, "$X = \\frac{s + 1}{s(s + 2)}$. Coefficient of $1/s$:", ["1/2", "1", "-1/2"], ["$(s+1)/(s+2)$ at 0.", "Substitute in the rest.", "That is the coefficient of $1/(s+2)$."], ["Cover $s$, set $s = 0$.", "غطِّ s وعوّض 0."])],
      ["quiz", Q(2, "$X$ is improper. First step:", ["long division", "partial fractions directly", "no inverse exists"], ["Then expand the remainder.", "It needs a proper function.", "It exists with impulses."], ["Compare the degrees.", "قارن الدرجات."])],
      ["sum", { math: ["c_k = (s - p_k) X(s) |_{p_k}"], beats: [["Divide if improper, expand, then read the ROC.", "اقسم إن كانت غير صحيحة ثم فكك واقرأ الـ ROC."]] }]
    ]
  });

  EX.add("ss-ch5-5", {
    chapter: CH, title: "The System Function: Causality, Stability, LCCDE",
    goals: [["Define $H(s) = Y/X$.", "تعرّف دالة النظام H(s) = Y/X."], ["Judge causality and stability from poles and the ROC.", "تحكم على السببية والاستقرار من الأقطاب والـ ROC."], ["Get $H$ from a differential equation and judge the inverse system.", "تجد H من معادلة تفاضلية وتحكم على النظام العكسي."]],
    items: [
      ["idea", { label: "H(s) tells everything", math: ["Y(s) = X(s) H(s)"], beats: [
        ["The system function is the transform of the impulse response. Series systems multiply, parallel systems add.", "دالة النظام هي تحويل الاستجابة النبضية؛ التوالي ضرب والتوازي جمع."],
        ["Causal means the ROC is to the right of the rightmost pole. Stable means the ROC contains the $j\\omega$ axis.", "سببي يعني الـ ROC يمين أقصى قطب، ومستقر يعني الـ ROC تحوي المحور jω."],
        ["Together: all poles must be in the left half-plane.", "معًا: كل الأقطاب في النصف الأيسر."]] }],
      ["law", { label: "Rules", steps: [
        ["@text{causal: ROC right of the rightmost pole}", "Causality.", "السببية."],
        ["@text{stable: ROC contains the } j@omega @text{ axis}", "Stability.", "الاستقرار."],
        ["@text{causal and stable} @Leftrightarrow @text{all poles have } Re{s} @lt 0", "Both.", "الاثنان."],
        ["H(s) = @frac{@Sigma b_k s^k}{@Sigma a_k s^k}", "From a differential equation.", "من معادلة تفاضلية."]] }],
      ["when", { beats: [["Stability test: is the $j\\omega$ axis inside the ROC?", "اختبار الاستقرار: هل المحور jω داخل الـ ROC؟"], ["Inverse system $1/H$: the zeros of $H$ become its poles. A zero in the right half-plane means no inverse that is both causal and stable.", "النظام العكسي 1/H: أصفار H تصير أقطابه، وصفر في النصف الأيمن يعني لا عكس سببيًا ومستقرًا."]] }],
      ["ex", { title: "Example 1", q: ["$H = \\frac{s - 1}{(s+1)(s-2)}$. Find $h$ if the system is causal, stable, or neither.", "H = (s−1)/((s+1)(s−2)). أوجد h إذا كان سببيًا أو مستقرًا أو لا هذا ولا ذاك."], steps: [
        ["H = @frac{2/3}{s + 1} + @frac{1/3}{s - 2}", "Partial fractions.", "كسور جزئية."],
        ["@text{causal } (Re{s} @gt 2): @quad h = @frac{2}{3} e^{-t} u(t) + @frac{1}{3} e^{2t} u(t)", "Not stable.", "غير مستقر."],
        ["@text{stable } (-1 @lt Re{s} @lt 2): @quad h = @frac{2}{3} e^{-t} u(t) - @frac{1}{3} e^{2t} u(-t)", "Not causal.", "غير سببي."],
        ["@text{neither } (Re{s} @lt -1): @quad h = -@frac{2}{3} e^{-t} u(-t) - @frac{1}{3} e^{2t} u(-t)", "Left-sided.", "يسارية."]],
        fig: SP([-3, 4], [[-1, 0], [2, 0]], [[1, 0]]) }],
      ["ex", { title: "Example 2", q: ["$y' + 2y = x'' + 2x' - 3x$. Is there a causal and stable inverse system?", "y' + 2y = x'' + 2x' − 3x. هل له نظام عكسي سببي ومستقر؟"], steps: [
        ["H = @frac{s^2 + 2s - 3}{s + 2}", "Transform both sides.", "تحويل الطرفين."],
        ["H^{-1} = @frac{s + 2}{(s - 1)(s + 3)}", "Invert.", "نعكس."],
        ["@text{pole at } s = 1 @text{ in the right half-plane}", "A causal ROC lies right of 1 and misses the $j\\omega$ axis.", "الـ ROC السببية يمين 1 ولا تحوي المحور jω."],
        ["@text{no causal and stable inverse}", "Result.", "الناتج."]] }],
      ["quiz", Q(0, "A causal and stable system has poles:", ["all in the left half-plane", "all in the right half-plane", "on the $j\\omega$ axis"], ["$\\text{Re}\\{p\\} < 0$.", "That is unstable.", "That is marginal."], ["Left means decay.", "اليسار يعني تلاشي."])],
      ["quiz", Q(1, "Stability requires the ROC to:", ["contain the $j\\omega$ axis", "lie right of the rightmost pole", "be the whole plane"], ["So that $H(j\\omega)$ exists.", "That is causality.", "More than needed."], ["Think of the Fourier transform.", "فكّر في تحويل فورييه."])],
      ["quiz", Q(2, "Two systems in series:", ["$H_1 H_2$", "$H_1 + H_2$", "$H_1 / H_2$"], ["Convolution becomes a product.", "That is parallel.", "No division."], ["Series multiplies.", "التوالي ضرب."])],
      ["sum", { math: ["@text{causal + stable} @Leftrightarrow @text{poles in the left half-plane}"], beats: [["Read causality and stability off the pole-zero plot and the ROC.", "اقرأ السببية والاستقرار من مخطط الأقطاب والـ ROC."]] }]
    ]
  });

  EX.add("ss-ch5-6", {
    chapter: CH, title: "The Unilateral Laplace Transform and Transform Circuits",
    goals: [["Define the unilateral transform from $0^-$.", "تعرّف التحويل الأحادي من 0⁻."], ["Differentiate with initial conditions.", "تطبق خاصية الاشتقاق مع الشروط الابتدائية."], ["Split zero-input and zero-state responses and model R, L, C in the $s$-domain.", "تفصل استجابة الدخل الصفري والحالة الصفرية وتنمذج R و L و C."]],
    items: [
      ["idea", { label: "Initial conditions included", math: ["@frac{dx}{dt} @Leftrightarrow s X_I - x(0^-)"], beats: [
        ["The unilateral transform integrates from $0^-$, so initial conditions appear automatically in the equations.", "التحويل الأحادي يكامل من 0⁻ فتظهر الشروط الابتدائية تلقائيًا."],
        ["The response splits into a zero-input part (from initial conditions) and a zero-state part (from the input).", "تنقسم الاستجابة إلى دخل صفري (من الشروط) وحالة صفرية (من الدخل)."]] }],
      ["law", { label: "Rules", steps: [
        ["X_I(s) = @int_{0^-}^{@inf} x(t) e^{-st} dt", "Definition.", "التعريف."],
        ["@frac{d^2 x}{dt^2} @Leftrightarrow s^2 X_I - s x(0^-) - x'(0^-)", "Second derivative.", "المشتقة الثانية."],
        ["R: V = RI, @quad L: V = sLI - L i(0^-), @quad C: V = @frac{I}{sC} + @frac{v(0^-)}{s}", "Circuit elements.", "عناصر الدوائر."]] }],
      ["when", { beats: [["A differential equation with given $y(0^-)$, $y'(0^-)$: use the unilateral transform.", "معادلة تفاضلية مع شروط ابتدائية: استخدم التحويل الأحادي."], ["$H(s) = Y/X$ is defined with the system at rest.", "H(s) = Y/X تُعرَّف والنظام ساكن."]] }],
      ["ex", { title: "Example", q: ["Solve $y'' + 3y' + 2y = x$ with $y(0^-) = \\beta$, $y'(0^-) = \\gamma$, $x = \\alpha u(t)$; then $\\beta = 3$, $\\gamma = -5$, $\\alpha = 2$.", "حل y'' + 3y' + 2y = x مع y(0⁻) = β و y'(0⁻) = γ و x = αu(t) ثم عوّض β = 3 و γ = −5 و α = 2."], steps: [
        ["s^2 Y - @beta s - @gamma + 3 s Y - 3 @beta + 2 Y = @frac{@alpha}{s}", "Transform with initial conditions.", "التحويل مع الشروط."],
        ["Y = @frac{@alpha}{s(s + 1)(s + 2)} + @frac{@beta(s + 3) + @gamma}{(s + 1)(s + 2)}", "Zero-state plus zero-input.", "حالة صفرية ودخل صفري."],
        ["y_{zi} = e^{-t} + 2e^{-2t}, @quad y_{zs} = 1 - 2e^{-t} + e^{-2t}", "Partial fractions.", "كسور جزئية."],
        ["y(t) = 1 - e^{-t} + 3 e^{-2t}, @quad t @gt 0", "Add them.", "نجمعهما."]],
        fig: P({ x: [-0.5, 6], y: [-0.2, 3.3], xl: "t", yl: "y(t)", items: [{ ct: function (t) { return t < 0 ? NaN : 1 - Math.exp(-t) + 3 * Math.exp(-2 * t); }, c: 3 }, { hline: 1, c: 4, label: "steady state" }] }) }],
      ["quiz", Q(0, "Unilateral transform of $dy/dt$:", ["$sY - y(0^-)$", "$sY$", "$sY + y(0^-)$"], ["The initial condition appears.", "That is the bilateral form.", "The sign is negative."], ["Subtract the initial value.", "اطرح القيمة الابتدائية."])],
      ["quiz", Q(1, "The zero-input response depends on:", ["initial conditions only", "the input only", "nothing"], ["The input is zero.", "That is the zero-state response.", "It depends on the initial state."], ["Input is zero.", "الدخل صفر."])],
      ["quiz", Q(2, "A capacitor with $v(0^-)$ in the $s$-domain:", ["$1/(sC)$ in series with a source $v(0^-)/s$", "$sC$ alone", "$sL$"], ["$V = I/(sC) + v(0^-)/s$.", "The initial charge is missing.", "That is an inductor."], ["Impedance plus initial source.", "ممانعة مع مصدر ابتدائي."])],
      ["sum", { math: ["Y = Y_{zi} + Y_{zs}"], beats: [["Initial conditions are built in; split zero-input and zero-state.", "الشروط الابتدائية مدمجة؛ افصل الدخل الصفري عن الحالة الصفرية."]] }]
    ]
  });
})();
