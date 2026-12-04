% Circuits 2 — Passive Filters
%title: Passive Filters: Cutoff Frequency and Component Values (Examples 1 and 2)
%ar-title: المرشحات الخاملة: تردد القطع وقيم العناصر (مثالان)
%lesson: c2-frequency-4
%course: circuits-2

%% Step 1: Example 1, a low-pass filter
%ar: المرشح يمرر ترددات ويحجب أخرى. ملف L ثم مقاومة R جنب مكثف C، والخرج على R. R = 2 كيلو أوم و L = 2 هنري و C = 2 ميكروفاراد. دالة النقل: H = R ÷ (R − ω² R L C + jωL).
%ar: عند التردد صفر H = 1 (يمر)، وعند تردد عالٍ جدًا يقترب من 0 (يُحجب). فهو مرشح تمرير منخفض.
%en: A filter passes some frequencies and blocks others. A coil L then a resistor R beside a capacitor C, and the output is on R. R = 2 kilohm, L = 2 henry, C = 2 microfarad. The transfer function: H = R ÷ (R − ω² R L C + jωL).
%en: At zero frequency H = 1 (passes), and at a very high frequency it approaches 0 (blocked). So it is a low-pass filter.
R = 2e3;
L = 2;
C = 2e-6;
H = @(w) R ./ (R - w .^ 2 * R * L * C + 1j * w * L);
fprintf('|H| at 0 = %g\n', abs(H(0)))
fprintf('|H| at 1e6 = %.2e\n', abs(H(1e6)))
%check: abs(abs(H(0)) - 1) < 1e-12 && abs(H(1e6)) < 1e-6

%% Step 2: The cutoff frequency
%ar: تردد القطع ωc هو الذي ينزل عنده مربع |H| إلى النصف. الدالة fzero تبحث عن الصفر لدالة قرب تخمين أول (700). نعطيها: |H|² − 0.5.
%en: The cutoff frequency ωc is where the square of |H| falls to a half. The function fzero looks for the zero of a function near a first guess (700). We give it: |H|² − 0.5.
wc = fzero(@(w) abs(H(w)) ^ 2 - 0.5, 700);
fprintf('cutoff = %.1f rad/s\n', wc)
fprintf('cutoff = %.1f Hz\n', wc / (2 * pi))
%check: abs(wc - 742.3) < 0.1 && abs(wc / (2 * pi) - 118.1) < 0.1

%% Step 3: Check with a polynomial
%ar: بتربيع الشرط تصير المعادلة 16 x² − 7 x − 1 = 0 حيث x = ωc² بوحدة (كيلو راديان)². نحلها بـ roots ونأخذ الجذر الموجب، ونقارن بالنتيجة السابقة.
%en: By squaring the condition the equation becomes 16 x² − 7 x − 1 = 0 where x = ωc² in units of (kiloradian)². We solve it with roots and take the positive root, and compare with the previous result.
r = roots([16 -7 -1]);
x = max(r(r > 0));
wc_poly = 1000 * sqrt(x);
fprintf('x = %.4f\n', x)
fprintf('cutoff = %.1f rad/s\n', wc_poly)
%check: abs(x - 0.5509) < 1e-4 && abs(wc_poly - wc) < 1e-3

%% Step 4: Example 2, a band-stop filter
%ar: مرشح إيقاف نطاق: RLC على التوالي والخرج على L و C معًا. نريد أن يحجب 200 هرتز بعرض نطاق 100 هرتز، و R = 150 أوم. B = 2π × 100 = R ÷ L، فنجد L. ثم ω0 = 2π × 200 و C = 1 ÷ (ω0² × L).
%en: A band-stop filter: an RLC in a row and the output across L and C together. We want it to block 200 hertz with a bandwidth of 100 hertz, and R = 150 ohm. B = 2π × 100 = R ÷ L, so we find L. Then ω0 = 2π × 200 and C = 1 ÷ (ω0² × L).
R2 = 150;
B = 2 * pi * 100;
w0 = 2 * pi * 200;
L2 = R2 / B;
C2 = 1 / (w0 ^ 2 * L2);
fprintf('L = %.4f H\n', L2)
fprintf('C = %.3f microfarad\n', C2 * 1e6)
%check: abs(L2 - 0.2387) < 1e-4 && abs(C2 * 1e6 - 2.653) < 1e-3

%% Step 5: Does it block 200 Hz?
%ar: الدالة Hs = (1 − ω² L C) ÷ (1 − ω² L C + jωRC). عند 200 هرتز البسط صفر فلا يمر شيء. وعند التردد صفر Hs = 1 فيمر.
%en: The function Hs = (1 − ω² L C) ÷ (1 − ω² L C + jωRC). At 200 hertz the top is zero so nothing passes. And at zero frequency Hs = 1 so it passes.
Hs = @(w) (1 - w .^ 2 * L2 * C2) ./ (1 - w .^ 2 * L2 * C2 + 1j * w * R2 * C2);
fprintf('|H| at 200 Hz = %.1e\n', abs(Hs(w0)))
fprintf('|H| at 0 = %g\n', abs(Hs(0)))
%check: abs(Hs(w0)) < 1e-9 && abs(abs(Hs(0)) - 1) < 1e-12

%%! Project idea: draw the notch
%ar: مشروع: نرسم |H| بين 50 و 500 هرتز. يمر كل شيء تقريبًا ويُحجب 200 هرتز. وعند 150 و 250 هرتز تقريبًا يكون |H| حوالي 0.707 على جانبي النطاق.
%en: Project: we draw |H| between 50 and 500 hertz. Almost everything passes and 200 hertz is blocked. And at about 150 and 250 hertz |H| is about 0.707 on the two sides of the band.
f = linspace(50, 500, 800);
plot(f, abs(Hs(2 * pi * f)))
grid on
hold on
plot([150 250], 0.707 * [1 1], 'o')
hold off
xlabel('f (Hz)')
ylabel('|H|')
title('Band-stop filter: it rejects 200 Hz')
