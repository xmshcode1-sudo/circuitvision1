% Signals & Systems — Fourier Series Examples
%title: Fourier Series Examples, Checked Numerically
%ar-title: أمثلة متسلسلة فورييه والتحقق منها
%lesson: ss-ch3-2
%course: signals-systems

%% Step 1: One tool for any periodic signal
%ar: نصنع أداة واحدة coef_of(x, T0, k): تأخذ دالة x على دورة من −T0 ÷ 2 إلى T0 ÷ 2، وتحسب المعاملات ck بالتكامل لكل k. نستعملها في كل الأمثلة بعد ذلك.
%en: We make one tool coef_of(x, T0, k): it takes a function x over one period from −T0 ÷ 2 to T0 ÷ 2, and finds the coefficients ck by integration for each k. We use it in all the examples after that.
coef_of = @(x, T0, k) arrayfun(@(m) integral(@(t) x(t) .* exp(-1j * m * 2 * pi / T0 * t), -T0 / 2, T0 / 2, 'AbsTol', 1e-12) / T0, k);
test = coef_of(@(t) ones(size(t)), 2, 0);
fprintf('the average of the constant 1 = %g\n', test)
%check: abs(test - 1) < 1e-9

%% Step 2: Example 1, |cos t|
%ar: الإشارة |cos t| دورتها T0 = π. القانون: ck = 2 × (−1)^k ÷ (π × (1 − 4k²)). نقارن الأداة بالقانون.
%en: The signal |cos t| has the period T0 = π. The law: ck = 2 × (−1)^k ÷ (π × (1 − 4k²)). We compare the tool with the law.
k = 0:5;
c = coef_of(@(t) abs(cos(t)), pi, k);
c_law = 2 * (-1) .^ k ./ (pi * (1 - 4 * k .^ 2));
fprintf('k = %d: %9.6f   law %9.6f\n', [k; real(c); c_law])
%check: max(abs(c - c_law)) < 1e-9

%% Step 3: Example 4, x(t) = t on (−1, 1)
%ar: الإشارة t على الفترة من −1 إلى 1، ودورتها 2. المعاملات تخيلية بحتة لأن الإشارة فردية. المقادير |c1| = 1 ÷ π و |c2| = 1 ÷ 2π و |c3| = 1 ÷ 3π. نرسم طيف المقدار وطيف الطور.
%en: The signal t on the interval from −1 to 1, and its period is 2. The coefficients are purely imaginary because the signal is odd. The sizes |c1| = 1 ÷ π and |c2| = 1 ÷ 2π and |c3| = 1 ÷ 3π. We draw the size spectrum and the phase spectrum.
n = -6:6;
c2 = coef_of(@(t) t, 2, n);
fprintf('|c1| = %.4f, |c2| = %.4f, |c3| = %.4f\n', abs(c2(n == 1)), abs(c2(n == 2)), abs(c2(n == 3)))
subplot(2, 1, 1)
stem(n, abs(c2), 'filled')
grid on
ylabel('|c_n|')
title('Size spectrum of x(t) = t')
subplot(2, 1, 2)
stem(n(n ~= 0), angle(c2(n ~= 0)) * 180 / pi, 'filled')
grid on
ylabel('phase (degrees)')
xlabel('n')
%check: abs(abs(c2(n == 1)) - 1 / pi) < 1e-6 && abs(abs(c2(n == 2)) - 1 / (2 * pi)) < 1e-6 && abs(abs(c2(n == 3)) - 1 / (3 * pi)) < 1e-6

%% Step 4: Example 3, cos 4t + sin 6t
%ar: الدورة π فـ ω0 = 2. المعاملات غير الصفرية فقط عند k = ±2 و k = ±3 (لأن 4 = 2 × 2 و 6 = 3 × 2). نتأكد أن الباقي كله صفر.
%en: The period is π so ω0 = 2. The coefficients that are not zero are only at k = ±2 and k = ±3 (because 4 = 2 × 2 and 6 = 3 × 2). We make sure all the rest are zero.
k = -4:4;
c3 = coef_of(@(t) cos(4 * t) + sin(6 * t), pi, k);
fprintf('k = %+d: %7.4f %+7.4fj\n', [k; real(c3); imag(c3)])
%check: abs(c3(k == 2) - 0.5) < 1e-6 && abs(c3(k == 3) + 0.5j) < 1e-6 && abs(c3(k == -3) - 0.5j) < 1e-6 && abs(c3(k == 1)) < 1e-6 && abs(c3(k == 0)) < 1e-6

%%! Project idea: build a triangle wave
%ar: مشروع: موجة مثلثية نبنيها من التوافقيات الفردية فقط، ومعاملها −2 ÷ (π² k²). المعاملات تصغر كـ 1 ÷ k²، فيكفي عدد قليل منها لشكل ممتاز. (الموجة المربعة تصغر معاملاتها كـ 1 ÷ k فتحتاج أكثر.)
%en: Project: a triangle wave we build from the odd harmonics only, with the coefficient −2 ÷ (π² k²). The coefficients get smaller like 1 ÷ k², so a few of them are enough for an excellent shape. (The square wave's coefficients get smaller like 1 ÷ k so it needs more.)
t = linspace(0, 4, 2000);
x = 0.5 * ones(size(t));
for kk = 1:2:9
    x = x + 2 * real(-2 / (pi ^ 2 * kk ^ 2) * exp(1j * kk * pi * t));
end
figure
plot(t, x)
grid on
xlabel('t')
title('A triangle wave from 5 odd harmonics')
%check: max(x) < 1.0001 && min(x) > -0.0001
