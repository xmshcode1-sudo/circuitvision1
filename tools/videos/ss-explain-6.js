/* Signals and Systems · Chapter 6 — The z-transform (ss-ch6-1..4). */
(function () {
  "use strict";
  var CH = "Chapter 6 · The Z-Transform", PI = Math.PI;
  function Q(i, q, opts, whys, hint) { return { i: i, q: q, opts: opts, whys: whys, hints: [hint] }; }
  function P(s) { return { sp: s }; }
  function ZP(poles, zeros) { return P({ w: 480, h: 420, x: [-1.8, 1.8], y: [-1.6, 1.6], xl: "Re(z)", yl: "Im(z)", items: [{ circle: [0, 0, 1], dash: true, c: 4 }, { pz: { poles: poles || [], zeros: zeros || [] } }] }); }

  EX.add("ss-ch6-1", {
    chapter: CH, title: "The Z-Transform and the Region of Convergence",
    goals: [["Define the z-transform and compute it for simple signals.", "تعرّف تحويل Z وتحسبه لإشارات بسيطة."], ["Find the ROC of causal, anti-causal and two-sided signals.", "تحدد ROC لإشارة سببية ولا سببية وثنائية."], ["Transform finite-length signals.", "تحسب تحويل الإشارات محدودة الطول."]],
    items: [
      ["idea", { label: "Laplace for sequences", math: ["X(z) = @Sigma_n x[n] z^{-n}"], beats: [
        ["The z-transform is the discrete-time counterpart of the Laplace transform. The variable $z$ is complex, and $z = e^{j\\omega}$ gives the DTFT.", "تحويل Z نظير لابلاس للمتقطعة، والمتغير z مركّب، و z = e^(jω) تعطي DTFT."],
        ["The ROC is a ring in the $z$-plane. A causal signal has an ROC outside a circle, an anti-causal one inside a circle.", "الـ ROC حلقة في مستوى z؛ الإشارة السببية خارج دائرة واللاسببية داخل دائرة."]] }],
      ["law", { label: "Definitions", steps: [
        ["X(z) = @Sigma_{n=-@inf}^{@inf} x[n] z^{-n}", "Definition.", "التعريف."],
        ["@alpha^n u[n] @Leftrightarrow @frac{1}{1 - @alpha z^{-1}}, @quad |z| @gt |@alpha|", "Causal.", "سببية."],
        ["-@alpha^n u[-n-1] @Leftrightarrow @frac{1}{1 - @alpha z^{-1}}, @quad |z| @lt |@alpha|", "Anti-causal: same $X$.", "لاسببية: نفس X."],
        ["@delta[n - k] @Leftrightarrow z^{-k}", "Shifted impulse.", "دفعة مزاحة."]] }],
      ["when", { beats: [["Short signal: write each sample times $z^{-n}$.", "إشارة قصيرة: اكتب كل قيمة مضروبة في z^(−n)."], ["Exponential: a geometric sum; its convergence condition gives the ROC.", "إشارة أسّية: مجموع هندسي وشرط تقاربه يعطي الـ ROC."]] }],
      ["ex", { title: "Example 1", q: ["$x = \\{1, 2, 5, 7, 0, 1\\}$ with 5 at $n = 0$.", "x = {1, 2, 5, 7, 0, 1} حيث 5 عند n = 0."], steps: [
        ["x = @delta[n + 2] + 2@delta[n + 1] + 5@delta[n] + 7@delta[n - 1] + @delta[n - 3]", "Read off the samples.", "نقرأ العيّنات."],
        ["X = z^2 + 2z + 5 + 7z^{-1} + z^{-3}", "Each impulse becomes a power.", "كل دفعة قوة."],
        ["@text{ROC: all } z @text{ except } 0 @text{ and } @inf", "Finite length.", "طول محدود."]] }],
      ["ex", { title: "Example 2", q: ["$x = a^n u[n] - b^n u[-n-1]$ with $|a| < |b|$.", "x = a^n u[n] − b^n u[−n−1] مع |a| < |b|."], steps: [
        ["@frac{1}{1 - a z^{-1}}, @ |z| @gt |a|", "Causal part.", "الجزء السببي."],
        ["@frac{1}{1 - b z^{-1}}, @ |z| @lt |b|", "Anti-causal part.", "الجزء اللاسببي."],
        ["|a| @lt |z| @lt |b|", "Intersection: a ring.", "التقاطع: حلقة."]] }],
      ["quiz", Q(0, "$(0.9)^n u[n]$. The ROC:", ["$|z| > 0.9$", "$|z| < 0.9$", "the whole plane"], ["Causal: outside the circle.", "That is for anti-causal.", "The signal is infinite."], ["Right-sided.", "يمينية."])],
      ["quiz", Q(1, "$\\delta[n-3] \\Leftrightarrow$", ["$z^{-3}$", "$z^{3}$", "3"], ["A delay of 3.", "A delay is a negative power.", "It is a power of $z$."], ["$x[n]z^{-n}$ at $n = 3$.", "عند n = 3."])],
      ["quiz", Q(2, "A causal and an anti-causal signal have the same $X(z)$. They differ in:", ["the ROC", "the poles", "nothing"], ["Outside versus inside the circle.", "The poles are the same.", "The ROC differs."], ["Think of the ring.", "فكّر في الحلقة."])],
      ["sum", { math: ["X(z) = @Sigma x[n] z^{-n}"], beats: [["Always state the ROC; it picks the signal.", "اذكر الـ ROC دائمًا فهي تحدد الإشارة."]] }]
    ]
  });

  EX.add("ss-ch6-2", {
    chapter: CH, title: "Properties of the Z-Transform",
    goals: [["Apply linearity, delay and scaling in $z$.", "تطبق الخطية والتأخير والتحجيم في z."], ["Convolve by multiplying transforms.", "تحسب الالتفاف بضرب التحويلات."], ["Apply reversal, differentiation and the initial-value theorem.", "تطبق الانعكاس والاشتقاق ونظرية القيمة الابتدائية."]],
    items: [
      ["idea", { label: "Delay is $z^{-1}$", math: ["x[n - k] @Leftrightarrow z^{-k} X(z), @quad x_1 * x_2 @Leftrightarrow X_1 X_2"], beats: [
        ["A delay of $k$ samples multiplies the transform by $z^{-k}$.", "تأخير k عيّنة يضرب التحويل في z^(−k)."],
        ["Convolution becomes a product, so convolving two short signals is just multiplying two polynomials in $z^{-1}$.", "الالتفاف يصير ضربًا فالتفاف إشارتين قصيرتين هو ضرب كثيرتي حدود في z^(−1)."]] }],
      ["law", { label: "Properties", steps: [
        ["x[n - k] @Leftrightarrow z^{-k} X(z)", "Delay.", "تأخير."],
        ["a^n x[n] @Leftrightarrow X(z / a)", "Scaling in $z$.", "تحجيم في z."],
        ["n x[n] @Leftrightarrow -z @frac{dX}{dz}", "Differentiation.", "اشتقاق."],
        ["x_1 * x_2 @Leftrightarrow X_1(z) X_2(z)", "Convolution.", "الالتفاف."]] }],
      ["when", { beats: [["Short signals: multiply the polynomials and read the coefficients.", "إشارتان قصيرتان: اضرب كثيرتي الحدود واقرأ المعاملات."], ["$a^n$ times a known signal: replace $z$ by $z/a$.", "a^n مضروبة بإشارة معروفة: استبدل z بـ z/a."]] }],
      ["ex", { title: "Example 1", q: ["Transform of $\\cos(\\omega_0 n)u[n]$.", "تحويل cos(ω₀n)u[n]."], steps: [
        ["x = 0.5 e^{j@omega_0 n} u[n] + 0.5 e^{-j@omega_0 n} u[n]", "Euler.", "أويلر."],
        ["X = @frac{0.5}{1 - e^{j@omega_0} z^{-1}} + @frac{0.5}{1 - e^{-j@omega_0} z^{-1}}", "Each term is geometric.", "كل حد هندسي."],
        ["X = @frac{1 - z^{-1} cos @omega_0}{1 - 2 z^{-1} cos @omega_0 + z^{-2}}, @quad |z| @gt 1", "Combine.", "نجمع."]] }],
      ["ex", { title: "Example 2", q: ["Convolve $x_1 = \\delta[n] - 2\\delta[n-1] + \\delta[n-2]$ with $x_2 = 1$ for $0 \\le n \\le 5$.", "التف x₁ = δ[n] − 2δ[n−1] + δ[n−2] مع x₂ = 1 عند 0 ≤ n ≤ 5."], steps: [
        ["X_1 = 1 - 2 z^{-1} + z^{-2}, @quad X_2 = 1 + z^{-1} + @cdots + z^{-5}", "Polynomials in $z^{-1}$.", "كثيرات حدود في z^(−1)."],
        ["X = X_1 X_2 = 1 - z^{-1} - z^{-6} + z^{-7}", "Multiply and cancel.", "نضرب ونبسط."],
        ["x = {1, -1, 0, 0, 0, 0, -1, 1}", "Read the coefficients.", "نقرأ المعاملات."]],
        fig: P({ x: [-1, 9], y: [-1.4, 1.4], xl: "n", yl: "x1 * x2", items: [{ dt: function (n) { var v = { 0: 1, 1: -1, 6: -1, 7: 1 }; return v[n] || 0; }, c: 3 }] }) }],
      ["quiz", Q(0, "$x[n-4] \\Leftrightarrow$", ["$z^{-4}X(z)$", "$X(z - 4)$", "$z^{4}X(z)$"], ["Delay.", "It is not a shift in $z$.", "A delay is a negative power."], ["Each delay is $z^{-1}$.", "كل تأخير z^(−1)."])],
      ["quiz", Q(1, "Causal $X(z) = \\frac{2 + z^{-1}}{1 - 0.5z^{-1}}$. Then $x[0]$:", ["2", "4", "0"], ["$z \\to \\infty$ kills $z^{-1}$.", "You set $z = 1$.", "The leading term is 2."], ["Initial-value theorem.", "نظرية القيمة الابتدائية."])],
      ["quiz", Q(2, "$n\\,x[n] \\Leftrightarrow$", ["$-z\\,dX/dz$", "$z\\,dX/dz$", "$dX/dz$"], ["Differentiation in $z$.", "The sign is negative.", "You forgot $-z$."], ["Differentiate then multiply.", "اشتق ثم اضرب."])],
      ["sum", { math: ["x[n - k] @Leftrightarrow z^{-k} X(z)"], beats: [["Delay is $z^{-1}$; convolution is a product.", "التأخير z^(−1) والالتفاف ضرب."]] }]
    ]
  });

  EX.add("ss-ch6-3", {
    chapter: CH, title: "Poles, Zeros, System Function and Stability",
    goals: [["Find poles and zeros including at $0$ and $\\infty$.", "تجد الأقطاب والأصفار بما فيها عند 0 و ∞."], ["Relate pole position to a causal signal's behavior.", "تربط موقع الأقطاب بسلوك الإشارة السببية."], ["Find $H(z)$ from a difference equation and test stability.", "تجد H(z) من معادلة فرقية وتختبر الاستقرار."]],
    items: [
      ["idea", { label: "Inside the unit circle", math: ["@text{causal and stable} @Leftrightarrow |p_k| @lt 1"], beats: [
        ["A pole at $p$ in a causal signal gives $p^n$. Inside the unit circle it decays, outside it grows.", "قطب عند p في إشارة سببية يعطي p^n؛ داخل دائرة الوحدة تتلاشى وخارجها تنمو."],
        ["So a causal system is stable exactly when all poles are inside the unit circle.", "فالنظام السببي مستقر تمامًا حين تكون كل الأقطاب داخل دائرة الوحدة."]] }],
      ["law", { label: "Rules", steps: [
        ["Y(z) = X(z) H(z)", "System function.", "دالة النظام."],
        ["@text{causal and stable} @Leftrightarrow |p_k| @lt 1 @text{ for all poles}", "Stability.", "الاستقرار."]] }],
      ["when", { beats: [["Stability test: compute $|p|$ for each pole and compare with 1.", "لاختبار الاستقرار احسب |p| لكل قطب وقارنه بـ 1."], ["Difference equation: each delay becomes $z^{-1}$, then $H = Y/X$.", "معادلة فرقية: كل تأخير z^(−1) ثم H = Y/X."]] }],
      ["ex", { title: "Example 1", q: ["Poles and zeros of $x[n] = a^n u[n]$.", "أقطاب وأصفار x[n] = a^n u[n]."], steps: [
        ["X = @frac{1}{1 - a z^{-1}} = @frac{z}{z - a}", "Rewrite in powers of $z$.", "نكتبها بقوى z."],
        ["@text{zero at } 0, @quad @text{pole at } a", "Read them.", "نقرأها."]],
        fig: ZP([[0.7, 0]], [[0, 0]]) }],
      ["ex", { title: "Example 2", q: ["Solve $y[n] = 0.5y[n-1] + 2x[n]$ with the z-transform (causal $h$).", "حل y[n] = 0.5y[n−1] + 2x[n] بتحويل Z (h سببي)."], steps: [
        ["Y = 0.5 z^{-1} Y + 2X", "Each delay is $z^{-1}$.", "كل تأخير z^(−1)."],
        ["H = @frac{2}{1 - 0.5 z^{-1}}", "$H = Y/X$.", "H = Y/X."],
        ["h[n] = 2 (0.5)^n u[n]", "Pole at 0.5 is inside the circle: stable.", "القطب 0.5 داخل الدائرة: مستقر."]] }],
      ["quiz", Q(0, "Causal system with poles $0.5$ and $1.2$:", ["unstable", "stable", "marginal"], ["1.2 is outside the circle.", "One bad pole is enough.", "Marginal is on the circle."], ["Compare $|p|$ with 1.", "قارن |p| بـ 1."])],
      ["quiz", Q(1, "$X = z/(z - 0.3)$. Its zero:", ["$z = 0$", "$z = 0.3$", "none"], ["The numerator is $z$.", "That is the pole.", "There is a zero at the origin."], ["Set the numerator to zero.", "ساوِ البسط بالصفر."])],
      ["quiz", Q(2, "Which decays faster: a pole at 0.2 or at 0.9?", ["0.2", "0.9", "same"], ["Closer to the origin.", "Near the circle decays slowly.", "Speed depends on $|p|$."], ["$p^n$.", "p^n."])],
      ["sum", { math: ["@text{causal stable} @Leftrightarrow |p| @lt 1"], beats: [["Poles inside the unit circle.", "الأقطاب داخل دائرة الوحدة."]] }]
    ]
  });

  EX.add("ss-ch6-4", {
    chapter: CH, title: "The Inverse Z-Transform",
    goals: [["Apply partial fractions to $X(z)/z$.", "تطبق الكسور الجزئية على X(z)/z."], ["Invert real, complex and repeated poles, causal and non-causal.", "تعكس أقطابًا حقيقية ومركّبة ومكررة سببية ولا سببية."], ["Check the result with the first samples.", "تتحقق بأول العيّنات."]],
    items: [
      ["idea", { label: "Expand $X(z)/z$", math: ["@frac{X(z)}{z} = @Sigma @frac{A_k}{z - p_k}"], beats: [
        ["Divide $X(z)$ by $z$ before expanding, so each term becomes $z/(z - p)$, a known pair.", "اقسم X(z) على z قبل التفكيك فيصير كل حد z/(z − p) وهو زوج معروف."],
        ["For each pole the ROC decides: outside the pole's circle means causal, inside means anti-causal.", "لكل قطب الـ ROC تحدد: خارج دائرته سببي وداخلها لاسببي."]] }],
      ["law", { label: "Rules", steps: [
        ["A_k = (z - p_k) @frac{X(z)}{z} |_{z = p_k}", "Coefficients.", "المعاملات."],
        ["@frac{1}{1 - p z^{-1}} @to p^n u[n] @text{ (causal)}", "ROC outside.", "ROC خارجية."],
        ["@frac{1}{1 - p z^{-1}} @to -p^n u[-n-1] @text{ (anti-causal)}", "ROC inside.", "ROC داخلية."]] }],
      ["when", { beats: [["For each pole decide whether the ROC is outside or inside it.", "لكل قطب حدّد: هل الـ ROC خارجه أم داخله؟"], ["Always check with the first samples by long division or iteration.", "تحقق دائمًا بأول العيّنات."]] }],
      ["ex", { title: "Example 1", q: ["$X = \\frac{1}{1 - 1.5z^{-1} + 0.5z^{-2}}$, $0.5 < |z| < 1$.", "X = 1/(1 − 1.5z⁻¹ + 0.5z⁻²) مع 0.5 < |z| < 1."], steps: [
        ["@frac{X}{z} = @frac{z}{(z - 1)(z - 0.5)}, @quad A_1 = 2, @ A_2 = -1", "Cover and evaluate.", "نغطي ونعوّض."],
        ["X = @frac{2}{1 - z^{-1}} - @frac{1}{1 - 0.5 z^{-1}}", "Two terms.", "حدّان."],
        ["x[n] = -2u[-n-1] - (0.5)^n u[n]", "The pole at 1 is outside the ROC: anti-causal.", "القطب 1 خارج الـ ROC فهو لاسببي."]] }],
      ["ex", { title: "Example 2 · complex poles", q: ["Causal $X = \\frac{1 + z^{-1}}{1 - z^{-1} + 0.5z^{-2}}$.", "سببي X = (1 + z⁻¹)/(1 − z⁻¹ + 0.5z⁻²)."], steps: [
        ["p = 0.5 @pm j0.5 = @frac{1}{@sqrt{2}} e^{@pm j@pi/4}", "Complex pair.", "زوج مركّب."],
        ["A_1 = 0.5 - j1.5 = @frac{@sqrt{10}}{2} e^{-j 71.56 @deg}", "Evaluate at one pole.", "نحسب عند قطب."],
        ["x[n] = @sqrt{10} (1/@sqrt{2})^n cos(@pi n/4 - 71.565 @deg) u[n]", "Combine the conjugate pair.", "ندمج الزوج المترافق."],
        ["x[0] = 1, @ x[1] = 2, @ x[2] = 1.5", "Check by iteration.", "تحقق بالتكرار."]],
        fig: P({ x: [-1, 12], y: [-0.7, 2.3], xl: "n", yl: "x[n]", items: [{ dt: function (n) { return n < 0 ? 0 : Math.sqrt(10) * Math.pow(2, -n / 2) * Math.cos(PI * n / 4 - 71.565 * PI / 180); }, c: 3 }] }) }],
      ["ex", { title: "Example 3 · repeated pole", q: ["Causal $X = \\frac{1}{(1 + z^{-1})(1 - z^{-1})^2}$.", "سببي X = 1/((1 + z⁻¹)(1 − z⁻¹)²)."], steps: [
        ["@frac{X}{z} = @frac{z^2}{(z + 1)(z - 1)^2}", "Three terms.", "ثلاثة حدود."],
        ["A_1 = @frac{1}{4}, @quad A_3 = @frac{1}{2}, @quad A_2 = @frac{3}{4}", "The repeated pole needs a derivative.", "القطب المكرر يحتاج مشتقة."],
        ["x[n] = [0.25(-1)^n + 0.75 + 0.5 n] u[n]", "First values 1, 1, 2, 2, 3, 3.", "أول القيم 1, 1, 2, 2, 3, 3."]] }],
      ["quiz", Q(0, "$\\frac{1}{1 - 0.5z^{-1}}$ with $|z| < 0.5$:", ["$-(0.5)^n u[-n-1]$", "$(0.5)^n u[n]$", "$2^n u[n]$"], ["Inside the circle: anti-causal.", "That is for $|z| > 0.5$.", "The pole is 0.5."], ["Which side is the ROC?", "على أي جانب الـ ROC؟"])],
      ["quiz", Q(1, "Why expand $X(z)/z$ instead of $X(z)$?", ["terms take the known form $z/(z-p)$", "it is only easier arithmetically", "no difference"], ["After multiplying by $z$.", "The reason is the form.", "The resulting form differs."], ["Match the table.", "طابق الجدول."])],
      ["quiz", Q(2, "A pole cancelled by a zero in $H(z)$:", ["lowers the order by one", "makes the system unstable", "doubles the pole"], ["That is cancellation.", "It adds no poles.", "It disappears."], ["Pole and zero annihilate.", "قطب وصفر يلغيان."])],
      ["sum", { math: ["@frac{X(z)}{z} @to @text{partial fractions} @to @text{ROC picks the side}"], beats: [["Expand, invert each term by its ROC side, then check.", "فكك واعكس كل حد حسب جانب الـ ROC ثم تحقق."]] }]
    ]
  });
})();
