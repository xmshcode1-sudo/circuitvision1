% Circuits 2 — Passive Filters
%title: Passive Filters: Cutoff Frequency and Component Values (Examples 1 and 2)
%ar-title: المرشحات الخاملة: تردد القطع وقيم العناصر (مثالان)
%lesson: c2-frequency-4
%course: circuits-2

%% Step 1: Example 1, a low-pass filter
%ar: المرشح يمرر ترددات ويحجب أخرى. ملف L ثم مقاومة R جنب مكثف C، والخرج على R. R = 2 كيلو أوم و L = 2 هنري و C = 2 ميكروفاراد. دالة النقل: H = R ÷ (R − ω² R L C + jωL).
%ar: عند التردد صفر H = 1 (يمر)، وعند تردد عالٍ جدًا يقترب من 0 (يُحجب). فهو مرشح تمرير منخفض.
R = 2e3;
L = 2;
C = 2e-6;
H = @(w) R ./ (R - w .^ 2 * R * L * C + 1j * w * L);
fprintf('|H| at 0 = %g\n', abs(H(0)))
fprintf('|H| at 1e6 = %.2e\n', abs(H(1e6)))

%% Step 2: The cutoff frequency
%ar: تردد القطع ωc هو الذي ينزل عنده مربع |H| إلى النصف. الدالة fzero تبحث عن الصفر لدالة قرب تخمين أول (700). نعطيها: |H|² − 0.5.
wc = fzero(@(w) abs(H(w)) ^ 2 - 0.5, 700);
fprintf('cutoff = %.1f rad/s\n', wc)
fprintf('cutoff = %.1f Hz\n', wc / (2 * pi))

%% Step 3: Check with a polynomial
%ar: بتربيع الشرط تصير المعادلة 16 x² − 7 x − 1 = 0 حيث x = ωc² بوحدة (كيلو راديان)². نحلها بـ roots ونأخذ الجذر الموجب، ونقارن بالنتيجة السابقة.
r = roots([16 -7 -1]);
x = max(r(r > 0));
wc_poly = 1000 * sqrt(x);
fprintf('x = %.4f\n', x)
fprintf('cutoff = %.1f rad/s\n', wc_poly)

%% Step 4: Example 2, a band-stop filter
%ar: مرشح إيقاف نطاق: RLC على التوالي والخرج على L و C معًا. نريد أن يحجب 200 هرتز بعرض نطاق 100 هرتز، و R = 150 أوم. B = 2π × 100 = R ÷ L، فنجد L. ثم ω0 = 2π × 200 و C = 1 ÷ (ω0² × L).
R2 = 150;
B = 2 * pi * 100;
w0 = 2 * pi * 200;
L2 = R2 / B;
C2 = 1 / (w0 ^ 2 * L2);
fprintf('L = %.4f H\n', L2)
fprintf('C = %.3f microfarad\n', C2 * 1e6)

%% Step 5: Does it block 200 Hz?
%ar: الدالة Hs = (1 − ω² L C) ÷ (1 − ω² L C + jωRC). عند 200 هرتز البسط صفر فلا يمر شيء. وعند التردد صفر Hs = 1 فيمر.
Hs = @(w) (1 - w .^ 2 * L2 * C2) ./ (1 - w .^ 2 * L2 * C2 + 1j * w * R2 * C2);
fprintf('|H| at 200 Hz = %.1e\n', abs(Hs(w0)))
fprintf('|H| at 0 = %g\n', abs(Hs(0)))

%%! Project idea: draw the notch
%ar: مشروع: نرسم |H| بين 50 و 500 هرتز. يمر كل شيء تقريبًا ويُحجب 200 هرتز. وعند 150 و 250 هرتز تقريبًا يكون |H| حوالي 0.707 على جانبي النطاق.
f = linspace(50, 500, 800);
plot(f, abs(Hs(2 * pi * f)))
grid on
hold on
plot([150 250], 0.707 * [1 1], 'o')
hold off
xlabel('f (Hz)')
ylabel('|H|')
title('Band-stop filter: it rejects 200 Hz')
