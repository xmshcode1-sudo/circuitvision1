% Signals & Systems — Fourier Series Examples
%title: Fourier Series Examples, Checked Numerically
%ar-title: أمثلة متسلسلة فورييه والتحقق منها
%lesson: ss-ch3-2
%course: signals-systems

%% Step 1: One tool for any periodic signal
%ar: نصنع أداة واحدة coef_of(x, T0, k): تأخذ دالة x على دورة من −T0 ÷ 2 إلى T0 ÷ 2، وتحسب المعاملات ck بالتكامل لكل k. نستعملها في كل الأمثلة بعد ذلك.
coef_of = @(x, T0, k) arrayfun(@(m) integral(@(t) x(t) .* exp(-1j * m * 2 * pi / T0 * t), -T0 / 2, T0 / 2, 'AbsTol', 1e-12) / T0, k);
test = coef_of(@(t) ones(size(t)), 2, 0);
fprintf('the average of the constant 1 = %g\n', test)

%% Step 2: Example 1, |cos t|
%ar: الإشارة |cos t| دورتها T0 = π. القانون: ck = 2 × (−1)^k ÷ (π × (1 − 4k²)). نقارن الأداة بالقانون.
k = 0:5;
c = coef_of(@(t) abs(cos(t)), pi, k);
c_law = 2 * (-1) .^ k ./ (pi * (1 - 4 * k .^ 2));
fprintf('k = %d: %9.6f   law %9.6f\n', [k; real(c); c_law])

%% Step 3: Example 4, x(t) = t on (−1, 1)
%ar: الإشارة t على الفترة من −1 إلى 1، ودورتها 2. المعاملات تخيلية بحتة لأن الإشارة فردية. المقادير |c1| = 1 ÷ π و |c2| = 1 ÷ 2π و |c3| = 1 ÷ 3π. نرسم طيف المقدار وطيف الطور.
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

%% Step 4: Example 3, cos 4t + sin 6t
%ar: الدورة π فـ ω0 = 2. المعاملات غير الصفرية فقط عند k = ±2 و k = ±3 (لأن 4 = 2 × 2 و 6 = 3 × 2). نتأكد أن الباقي كله صفر.
k = -4:4;
c3 = coef_of(@(t) cos(4 * t) + sin(6 * t), pi, k);
fprintf('k = %+d: %7.4f %+7.4fj\n', [k; real(c3); imag(c3)])

%%! Project idea: build a triangle wave
%ar: مشروع: موجة مثلثية نبنيها من التوافقيات الفردية فقط، ومعاملها −2 ÷ (π² k²). المعاملات تصغر كـ 1 ÷ k²، فيكفي عدد قليل منها لشكل ممتاز. (الموجة المربعة تصغر معاملاتها كـ 1 ÷ k فتحتاج أكثر.)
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
