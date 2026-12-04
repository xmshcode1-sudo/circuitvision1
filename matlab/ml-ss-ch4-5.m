% Signals & Systems — Fourier Transform Properties
%title: Fourier Transform Properties, Verified
%ar-title: خواص تحويل فورييه والتحقق منها
%lesson: ss-ch4-5
%course: signals-systems

%% Step 1: A time shift
%ar: نبضة بين 0 و 2T هي نبضة متمركزة مزاحة بمقدار T. التحويل = e^(−jωT) × 2 sin(ωT) ÷ ω. الإزاحة في الزمن تغيّر الطور فقط. نحسب بالتكامل عند ω = 1.3 ونقارن بالخاصية.
%en: A pulse between 0 and 2T is a centered pulse shifted by T. The transform = e^(−jωT) × 2 sin(ωT) ÷ ω. A shift in time changes the phase only. We find it with the integral at ω = 1.3 and compare with the property.
T = 1;
w = 1.3;
X_number = integral(@(t) exp(-1j * w * t), 0, 2 * T);
X_property = exp(-1j * w * T) * 2 * sin(w * T) / w;
fprintf('numerical %.6f %+.6fj\n', real(X_number), imag(X_number))
fprintf('property  %.6f %+.6fj\n', real(X_property), imag(X_property))
%check: abs(X_number - X_property) < 1e-9

%% Step 2: Scaling
%ar: إذا مددنا الإشارة في الزمن، ضاق طيفها وارتفع: x(t ÷ 2) تحويلها 2 × X(2ω). نرسم طيف نبضة عرضها 2 وطيف نبضة عرضها 4. الأعرض طيفها أضيق وأعلى.
%en: If we stretch the signal in time, its spectrum gets narrower and taller: x(t ÷ 2) has the transform 2 × X(2ω). We draw the spectrum of a pulse of width 2 and the spectrum of a pulse of width 4. The wider one has a narrower and taller spectrum.
w = linspace(-10, 10, 1001);
X_narrow = 2 * sin(w) ./ w;
X_narrow(w == 0) = 2;
X_wide = 2 * sin(2 * w) ./ w;
X_wide(w == 0) = 4;
plot(w, X_narrow, w, X_wide)
grid on
xlabel('\omega')
legend('|t| < 1', '|t| < 2')
title('Time scaling')
%check: max(X_wide) == 4 && max(X_narrow) == 2

%% Step 3: Parseval
%ar: الطاقة محفوظة: الطاقة في الزمن = الطاقة في التردد: تكامل |x|² = (1 ÷ 2π) × تكامل |X|². للإشارة e^(−3t) نجد الاثنين بالأرقام. والقانون 1 ÷ (2a).
%en: The energy is kept: the energy in time = the energy in frequency: the integral of |x|² = (1 ÷ 2π) × the integral of |X|². For the signal e^(−3t) we find the two with numbers. And the law 1 ÷ (2a).
a = 3;
E_time = integral(@(t) exp(-2 * a * t), 0, Inf);
E_frequency = integral(@(w) 1 ./ (a ^ 2 + w .^ 2), -Inf, Inf) / (2 * pi);
fprintf('in time: %.6f\n', E_time)
fprintf('in frequency: %.6f\n', E_frequency)
fprintf('1 / (2a) = %.6f\n', 1 / (2 * a))
%check: abs(E_time - 1 / 6) < 1e-9 && abs(E_frequency - 1 / 6) < 1e-9

%% Step 4: Convolution becomes multiplication
%ar: الالتفاف في الزمن يصير ضربًا في التردد. نلتف إشارتين بـ conv. ثم نقارن fft الناتج مع حاصل ضرب fft كل إشارة (بعد إضافة أصفار لتصير بنفس الطول).
%en: Convolution in time becomes multiplication in frequency. We convolve two signals with conv. Then we compare the fft of the result with the product of the fft of each signal (after adding zeros so they have the same length).
rng(8);
x = randn(1, 30);
h = randn(1, 12);
y = conv(x, h);
L = numel(y);
difference = max(abs(fft(y) - fft(x, L) .* fft(h, L)));
fprintf('the biggest difference = %.2e\n', difference)
%check: difference < 1e-9

%%! Project idea: fast convolution
%ar: مشروع: الالتفاف الطويل أسرع بالـ fft: y = ifft(fft(x) × fft(h)). هذه طريقة برامج الصوت. نتأكد أن النتيجة تطابق conv حتى لإشارة طولها عشرون ألف نقطة.
%en: Project: a long convolution is faster with the fft: y = ifft(fft(x) × fft(h)). This is the way audio programs work. We make sure the result matches conv even for a signal of twenty thousand points.
x_long = randn(1, 2e4);
h_long = randn(1, 2e3);
L = numel(x_long) + numel(h_long) - 1;
y1 = conv(x_long, h_long);
y2 = real(ifft(fft(x_long, L) .* fft(h_long, L)));
fprintf('the two results agree to %.1e\n', max(abs(y1 - y2)))
%check: max(abs(y1 - y2)) < 1e-8
