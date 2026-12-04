% Signals & Systems — The Fourier Transform
%title: The Fourier Transform, Numerically
%ar-title: تحويل فورييه عدديًا
%lesson: ss-ch4-1
%course: signals-systems

%% Step 1: The transform by integration
%ar: تحويل فورييه يقول كم من كل تردد داخل الإشارة: X(jω) = تكامل x(t) × e^(−jωt) من −∞ إلى ∞. نحسبه بـ integral لعدة ترددات للإشارة e^(−2t) (تبدأ عند الصفر). ونقارن بالقانون 1 ÷ (a + jω).
a = 2;
w = [-6 -2 0 2 6];
X = arrayfun(@(ww) integral(@(t) exp(-a * t) .* exp(-1j * ww * t), 0, Inf), w);
X_law = 1 ./ (a + 1j * w);
fprintf('w = %+g: size %.5f (law %.5f), phase %+7.2f degrees\n', [w; abs(X); abs(X_law); angle(X) * 180 / pi])

%% Step 2: The size and the phase
%ar: المقدار |X| = 1 ÷ جذر (a² + ω²) والطور = −atan(ω ÷ a). عند ω = ±a ينخفض المقدار إلى 1 ÷ جذر 2 من قمته، والطور ∓45°. نرسم الاثنين.
w = linspace(-20, 20, 1000);
X_law = 1 ./ (a + 1j * w);
subplot(2, 1, 1)
plot(w, abs(X_law))
grid on
ylabel('|X(j\omega)|')
title('e^{-2t}u(t)')
subplot(2, 1, 2)
plot(w, angle(X_law) * 180 / pi)
grid on
ylabel('phase (degrees)')
xlabel('\omega (rad/s)')

%% Step 3: The rectangular pulse
%ar: نبضة ارتفاعها 1 بين −T1 و T1. تحويلها 2 × sin(ω T1) ÷ ω ويسمى sinc، وأصفاره عند ω = kπ ÷ T1. نحسب نقطة واحدة (ω = 3) بالتكامل ونقارنها بالقانون، ثم نرسم الشكل.
T1 = 1;
w = linspace(-15, 15, 1501);
X_pulse = 2 * sin(w * T1) ./ w;
X_pulse(w == 0) = 2 * T1;
X_number = integral(@(t) exp(-1j * 3 * t), -T1, T1);
fprintf('X(j3): numerical %.6f, law %.6f\n', real(X_number), 2 * sin(3) / 3)
figure
plot(w, X_pulse)
grid on
xlabel('\omega')
ylabel('X(j\omega)')
title('A pulse of width 2: X = 2 sin(\omega) / \omega')

%%! Project idea: the spectrum of a signal with fft
%ar: مشروع: الدالة fft تعطي تقريبًا لتحويل فورييه من عينات الإشارة. نأخذ النبضة، نحسب fft، نضرب في dt، ونرتب الترددات بـ fftshift، ثم نقارن بالقانون. هذه أداة كل مهندس اتصالات.
dt = 1e-3;
t = -20:dt:20 - dt;
x = double(abs(t) < T1);
Xd = fftshift(fft(ifftshift(x))) * dt;
N = numel(t);
wd = (-N / 2:N / 2 - 1) * 2 * pi / (N * dt);
inside = abs(wd) < 15;
figure
plot(wd(inside), real(Xd(inside)), w, X_pulse, '--')
grid on
xlabel('\omega')
legend('fft \times dt', 'law')
title('fft approximates the Fourier transform')
fprintf('X(0): fft %.4f, law %.4f\n', real(Xd(N / 2 + 1)), 2 * T1)
