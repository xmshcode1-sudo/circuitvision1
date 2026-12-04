% Circuits 2 — Step Response of an RL Circuit
%title: The Step Response of an RL Circuit (Examples 1 and 2)
%ar-title: الاستجابة الدرجية لدائرة RL (مثالان)
%lesson: c2-first-order-3
%course: circuits-2

%% Step 1: One formula for every first-order step
%ar: استجابة الدرجة لأي دائرة من الدرجة الأولى: x(t) = x(نهاية) + [x(بداية) − x(نهاية)] × e^(−t ÷ τ). نكتبها دالة مرة واحدة ونستخدمها بعد ذلك.
%en: The step response of any first-order circuit: x(t) = x(final) + [x(start) − x(final)] × e^(−t ÷ τ). We write it as a function once and use it afterwards.
step_response = @(t, x_start, x_final, tau) x_final + (x_start - x_final) * exp(-t / tau);
fprintf('at t = 0 : %g\n', step_response(0, -8, 12, 1))
fprintf('at t = 5 tau : %.4f\n', step_response(5, -8, 12, 1))
%check: step_response(0, -8, 12, 1) == -8 && abs(step_response(5, -8, 12, 1) - 11.8652) < 1e-4

%% Step 2: Example 1, the three numbers
%ar: المفتاح ينتقل إلى b: مصدر 24 فولت مع 2 أوم وملف 200 مللي هنري. التيار قبل ذلك −8 أمبير (عكس الاتجاه). نهاية التيار 24 ÷ 2 = 12 أمبير. وτ = L ÷ R = 0.2 ÷ 2 = 0.1 ثانية.
%en: The switch moves to b: a 24 volt source with 2 ohm and a 200 millihenry coil. The current before that was −8 amps (opposite direction). The final current is 24 ÷ 2 = 12 amps. And τ = L ÷ R = 0.2 ÷ 2 = 0.1 seconds.
L = 0.2;
R = 2;
i_start = -8;
i_final = 24 / R;
tau = L / R;
i = @(t) step_response(t, i_start, i_final, tau);
fprintf('final current = %g A, tau = %g s\n', i_final, tau)
fprintf('current after 0.1 s = %.4f A\n', i(0.1))
%check: i_final == 12 && abs(tau - 0.1) < 1e-12 && abs(i(0.1) - 4.6424) < 1e-4

%% Step 3: The coil voltage
%ar: جهد الملف v = L × di/dt = 40 × e^(−10 t) فولت (يقفز إلى 40 عند t = 0). نريد الزمن الذي يصير فيه v = 24 فولت: 40 e^(−10 t) = 24 ← t = 0.1 × ln(40 ÷ 24).
%en: The coil voltage v = L × di/dt = 40 × e^(−10 t) volts (it jumps to 40 at t = 0). We want the time when v = 24 volts: 40 e^(−10 t) = 24 → t = 0.1 × ln(40 ÷ 24).
v = @(t) 40 * exp(-10 * t);
t24 = tau * log(40 / 24);
fprintf('v = 24 V at t = %.2f ms\n', t24 * 1000)
%check: abs(t24 * 1000 - 51.08) < 0.01

%% Step 4: Check the voltage numerically
%ar: نتأكد من الصيغة: نحسب L × di/dt بفرق صغير جدًا h حول t = 0.05 ثانية، ونقارن بـ v(0.05).
%en: We check the formula: we find L × di/dt with a very small step h around t = 0.05 seconds, and compare with v(0.05).
h = 1e-7;
v_numeric = L * (i(0.05 + h) - i(0.05 - h)) / (2 * h);
fprintf('formula: %.4f V\n', v(0.05))
fprintf('numeric: %.4f V\n', v_numeric)
%check: abs(v(0.05) - v_numeric) < 1e-4 && abs(v(0.05) - 24.2612) < 1e-4

%% Step 5: Example 2, the three numbers
%ar: مصدر 10 فولت مع 2 أوم و 3 أوم وملف 1/3 هنري. المفتاح يقصر المقاومة 3 أوم ثم ينفتح عند t = 0. قبل: 10 ÷ 2 = 5 أمبير. بعد زمن طويل: 10 ÷ (2 + 3) = 2 أمبير. وτ = (1/3) ÷ 5 = 1/15 ثانية.
%en: A 10 volt source with 2 ohm and 3 ohm and a 1/3 henry coil. The switch shorts the 3 ohm resistor then opens at t = 0. Before: 10 ÷ 2 = 5 amps. After a long time: 10 ÷ (2 + 3) = 2 amps. And τ = (1/3) ÷ 5 = 1/15 seconds.
i_start2 = 10 / 2;
i_final2 = 10 / (2 + 3);
tau2 = (1 / 3) / (2 + 3);
i2 = @(t) step_response(t, i_start2, i_final2, tau2);
fprintf('start = %g A, final = %g A, tau = 1/%g s\n', i_start2, i_final2, 1 / tau2)
fprintf('current after 0.1 s = %.4f A\n', i2(0.1))
%check: i_start2 == 5 && i_final2 == 2 && abs(1 / tau2 - 15) < 1e-9 && abs(i2(0.1) - 2.6694) < 1e-4

%%! Project idea: current and voltage together
%ar: مشروع: نرسم تيار الملف وجهده في المثال الأول. التيار يتغير بسلاسة من −8 إلى 12 أمبير، أما الجهد فيقفز عند t = 0 إلى 40 فولت ثم يتلاشى.
%en: Project: we draw the coil current and voltage of the first example. The current changes smoothly from −8 to 12 amps, but the voltage jumps at t = 0 to 40 volts then fades away.
t = linspace(-0.05, 0.5, 600);
after = max(t, 0);
current_curve = (t < 0) * (-8) + (t >= 0) .* i(after);
voltage_curve = (t >= 0) .* v(after);
plot(t, current_curve, t, voltage_curve)
grid on
xlabel('t (s)')
legend('i (A)', 'v (V)')
title('RL step response: the current is smooth, the voltage jumps')
