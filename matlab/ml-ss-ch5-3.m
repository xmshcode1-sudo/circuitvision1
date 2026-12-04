% Signals & Systems — Laplace Properties
%title: Laplace Properties, Verified
%ar-title: خواص تحويل لابلاس والتحقق منها
%lesson: ss-ch5-3
%course: signals-systems

%% Step 1: Multiplying by t
%ar: الضرب في t يعني اشتقاق التحويل (مع إشارة سالبة). لذلك t × e^(−at) تحويلها 1 ÷ (s + a)². نتحقق بالتكامل عند ثلاث قيم لـ s.
%en: Multiplying by t means differentiating the transform (with a negative sign). So t × e^(−at) has the transform 1 ÷ (s + a)². We check with the integral at three values of s.
a = 2;
s_list = [0, 1, 0.5 + 2j];
differences = zeros(1, 3);
for k = 1:3
    s = s_list(k);
    v = integral(@(t) t .* exp(-(a + s) * t), 0, Inf);
    differences(k) = abs(v - 1 / (s + a) ^ 2);
    fprintf('s = %4.1f %+4.1fj: %9.6f %+9.6fj   1/(s+a)^2 = %9.6f %+9.6fj\n', real(s), imag(s), real(v), imag(v), real(1 / (s + a) ^ 2), imag(1 / (s + a) ^ 2))
end
%check: max(differences) < 1e-6

%% Step 2: Multiplying by an exponential
%ar: الضرب في e^(−at) يزيح المتغير: s يصير s + a. فالنتيجة للإشارة e^(−at) × cos(ω0 t) هي (s + a) ÷ ((s + a)² + ω0²). نتحقق عند s = 1.5.
%en: Multiplying by e^(−at) shifts the variable: s becomes s + a. So the result for the signal e^(−at) × cos(ω0 t) is (s + a) ÷ ((s + a)² + ω0²). We check at s = 1.5.
w0 = 4;
s = 1.5;
v = integral(@(t) exp(-(a + s) * t) .* cos(w0 * t), 0, Inf);
property = (s + a) / ((s + a) ^ 2 + w0 ^ 2);
fprintf('numerical %.6f, property %.6f\n', v, property)
%check: abs(v - property) < 1e-6

%% Step 3: What the shift does to the poles
%ar: قطبا cos(4t) على المحور التخيلي عند ±4j. بعد الضرب في e^(−2t) ينتقلان يسارًا إلى −2 ± 4j. فالإشارة تتذبذب وتتلاشى. نرسم الأقطاب والإشارتين.
%en: The poles of cos(4t) are on the imaginary axis at ±4j. After multiplying by e^(−2t) they move left to −2 ± 4j. So the signal wiggles and fades. We draw the poles and the two signals.
t = linspace(0, 3, 600);
subplot(1, 2, 1)
plot([0 0], [4 -4], 'x', [-2 -2], [4 -4], 'x', 'MarkerSize', 12, 'LineWidth', 2)
grid on
axis([-3 1 -5 5])
xlabel('Re')
ylabel('Im')
title('The poles move left by a')
subplot(1, 2, 2)
plot(t, cos(w0 * t), t, exp(-a * t) .* cos(w0 * t))
grid on
xlabel('t')
legend('cos 4t', 'e^{-2t}cos 4t')
title('The signals')
%check: abs(exp(-a * t(end)) * cos(w0 * t(end))) < 0.01

%%! Project idea: the final value without simulation
%ar: مشروع: نظرية القيمة النهائية: القيمة النهائية = قيمة s × Y(s) عندما s تؤول إلى 0 (إذا كان النظام مستقرًا). نحسبها لاستجابة الخطوة بسطر واحد، ونتحقق بمحاكاة.
%en: Project: the final value theorem: the final value = the value of s × Y(s) when s goes to 0 (if the system is stable). We find it for the step response in one line, and check with a simulation.
b = 5;
aa = [1 3 2];
final_value = polyval(b, 0) / polyval(aa, 0);
[tt, yy] = ode45(@(t, y) [y(2); 5 - 3 * y(2) - 2 * y(1)], [0 15], [0; 0]);
fprintf('the final value theorem: %g, the simulation at t = 15: %.4f\n', final_value, yy(end, 1))
%check: abs(final_value - 2.5) < 1e-12 && abs(yy(end, 1) - 2.5) < 1e-3
