% Signals & Systems — Linearity and Symmetry
%title: Linearity and Symmetry of the Fourier Transform
%ar-title: الخطية والتماثل في تحويل فورييه
%lesson: ss-ch4-4
%course: signals-systems

%% Step 1: Linearity
%ar: الإشارة x[n] = 4 × (−½)^n + (⅓)^n (لـ n ≥ 0). بالخطية نجمع تحويلي الحدين. والمثال يوحّد المقامين في كسر واحد. نتأكد أن الصيغتين متطابقتان عند كل ω.
w = linspace(-pi, pi, 1001);
z = exp(-1j * w);
X1 = 4 ./ (1 + 0.5 * z) + 1 ./ (1 - z / 3);
X2 = (5 - (5 / 6) * z) ./ (1 + z / 6 - z .^ 2 / 6);
fprintf('the biggest difference = %.2e\n', max(abs(X1 - X2)))

%% Step 2: A real signal has a symmetric spectrum
%ar: لأي إشارة حقيقية X(−ω) = المرافق المركب لـ X(ω). إذن حجم الطيف زوجي، والطور فردي، والجزء الحقيقي زوجي، والتخيلي فردي. نختبر مع a^n حيث a = 0.6 ونرسم الأربعة.
a = 0.6;
X = 1 ./ (1 - a * exp(-1j * w));
fprintf('the biggest |X(-w) - conj(X(w))| = %.2e\n', max(abs(fliplr(X) - conj(X))))
subplot(2, 2, 1)
plot(w / pi, real(X))
grid on
title('Re\{X\}: even')
subplot(2, 2, 2)
plot(w / pi, imag(X))
grid on
title('Im\{X\}: odd')
subplot(2, 2, 3)
plot(w / pi, abs(X))
grid on
title('|X|: even')
xlabel('\omega/\pi')
subplot(2, 2, 4)
plot(w / pi, angle(X))
grid on
title('phase: odd')
xlabel('\omega/\pi')

%% Step 3: The even part and the real part
%ar: تحويل الجزء الزوجي من الإشارة يساوي الجزء الحقيقي من التحويل. نحسب الجزء الزوجي لـ a^n ثم تحويله بالجمع المباشر ونقارن.
n = -100:100;
x = a .^ n .* (n >= 0);
x_even = (x + fliplr(x)) / 2;
X_even = exp(-1j * w.' * n) * x_even.';
fprintf('the biggest difference = %.2e\n', max(abs(X_even.' - real(X))))

%%! Project idea: half the work with symmetry
%ar: مشروع: لأن طيف الإشارة الحقيقية متماثل، يكفي حساب الترددات الموجبة. في fft نصف القيم يكفي، والباقي مرافقها المركب. هذا يوفر الحساب والذاكرة.
rng(7);
x_random = randn(1, 16);
F = fft(x_random);
holds = max(abs(F(16:-1:10) - conj(F(2:8)))) < 1e-12;
fprintf('the upper half is the conjugate of the lower half: %d\n', holds)
