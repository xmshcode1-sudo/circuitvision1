% Signals & Systems — The DTFT
%title: The DTFT: Periodic in Frequency
%ar-title: تحويل فورييه المتقطع: دوري في التردد
%lesson: ss-ch4-3
%course: signals-systems

%% Step 1: The DTFT by direct summation
%ar: تحويل فورييه للإشارة المتقطعة X(e^jω) = مجموع x[n] × e^(−jωn). الإشارة a^n مع a = 0.7. نجمع 200 حد (يكفي لأن a^n تتلاشى). ضرب المصفوفة يحسب كل الترددات دفعة واحدة. نقارن بالقانون 1 ÷ (1 − a e^(−jω)).
a = 0.7;
n = 0:199;
w = linspace(-pi, pi, 801);
X = exp(-1j * w.' * n) * (a .^ n).';
X_law = 1 ./ (1 - a * exp(-1j * w.'));
fprintf('the biggest error = %.2e\n', max(abs(X - X_law)))

%% Step 2: It repeats every 2π
%ar: نرسم على ثلاث فترات. الطيف يتكرر كل 2π. القمة عند ω = 0 لأن a موجبة، أي الإشارة بطيئة التغير.
w3 = linspace(-3 * pi, 3 * pi, 2000);
plot(w3 / pi, abs(1 ./ (1 - a * exp(-1j * w3))))
grid on
xlabel('\omega / \pi')
ylabel('|X(e^{j\omega})|')
title('The DTFT of 0.7^n u[n]: period 2\pi')

%% Step 3: Another signal, a^|n|
%ar: الإشارة a^|n| متماثلة، فتحويلها حقيقي: (1 − a²) ÷ (1 − 2a cos ω + a²). نجمع من −150 إلى 150 ونقارن.
n = -150:150;
x = a .^ abs(n);
X2 = real(exp(-1j * w.' * n) * x.');
X2_law = (1 - a ^ 2) ./ (1 - 2 * a * cos(w.') + a ^ 2);
fprintf('the biggest error = %.2e\n', max(abs(X2 - X2_law)))

%% Step 4: The ideal low-pass filter
%ar: المرشح المثالي يمرر |ω| < B فقط. استجابته للدفعة h[n] = sin(B n) ÷ (π n) وعند n = 0 القيمة B ÷ π. هنا B = π ÷ 4، فتكون h[0] = 0.25.
B = pi / 4;
h = sin(B * n) ./ (pi * n);
h(n == 0) = B / pi;
fprintf('h[0] = %.4f = B / pi\n', h(n == 0))

%%! Project idea: design a simple low-pass filter
%ar: مشروع: المرشح المثالي لا نهائي الطول. نقطعه إلى 41 عينة ونضربه في نافذة (Hamming نكتبها بأنفسنا) فنحصل على مرشح FIR حقيقي نطبقه بـ filter. ثم نرسم استجابته الترددية.
M = 20;
m = -M:M;
h_cut = sin(B * m) ./ (pi * m);
h_cut(m == 0) = B / pi;
window = 0.54 - 0.46 * cos(2 * pi * (0:2 * M) / (2 * M));
h_final = h_cut .* window;
H = exp(-1j * w.' * m) * h_final.';
figure
plot(w / pi, 20 * log10(abs(H)))
grid on
xlabel('\omega / \pi')
ylabel('|H| (dB)')
title('A 41-tap low-pass filter, cutoff \pi/4')
ylim([-90 5])
gain_zero = abs(H(w == 0));
gain_half = 20 * log10(abs(H(abs(w - pi / 2) < 1e-9)));
fprintf('the gain at w = 0 is %.3f, at w = pi/2 it is %.1f dB\n', gain_zero, gain_half)
