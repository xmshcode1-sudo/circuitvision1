% Circuits 2 — Natural Response of Parallel RLC
%title: Overdamped, Underdamped and Critically Damped Natural Responses (Examples 1 to 3)
%ar-title: أشكال الاستجابة الطبيعية: فوق وتحت وحرج التخميد (ثلاثة أمثلة)
%lesson: c2-rlc-2
%course: circuits-2

%% Step 1: Example 1, the roots and the slope at the start
%ar: R = 200 أوم و L = 50 مللي هنري و C = 0.2 ميكروفاراد. الجهد الأول V0 = 12 فولت والتيار الأول في الملف I0 = 30 مللي أمبير. الجذران −5000 و −20000. ميل الجهد في البداية dv/dt = −(V0 ÷ R + I0) ÷ C.
R = 200;
L = 50e-3;
C = 0.2e-6;
V0 = 12;
I0 = 30e-3;
s = sort(roots([1, 1 / (R * C), 1 / (L * C)]), 'descend');
slope0 = -(V0 / R + I0) / C;
fprintf('roots: %g and %g\n', s(1), s(2))
fprintf('slope at the start = %g V/s\n', slope0)

%% Step 2: Example 1, find A1 and A2
%ar: الجهد v = A1 e^(s1 t) + A2 e^(s2 t). عند t = 0 المجموع A1 + A2 = V0. والميل s1 A1 + s2 A2 = ميل البداية. معادلتان في مصفوفة نحلها بـ \.
A = [1 1; s(1) s(2)] \ [V0; slope0];
fprintf('A1 = %g, A2 = %g\n', A(1), A(2))

%% Step 3: Example 2, the wiggling circuit
%ar: C = 0.125 ميكروفاراد و L = 8 هنري و R = 20 كيلو أوم و V0 = 0 و I0 = −12.25 مللي أمبير. α = 200 و ω0 = 1000. والتردد المخمد ωd = جذر (ω0² − α²) = 979.80.
C = 0.125e-6;
L = 8;
R = 20e3;
V0 = 0;
I0 = -12.25e-3;
alpha = 1 / (2 * R * C);
w0 = 1 / sqrt(L * C);
wd = sqrt(w0 ^ 2 - alpha ^ 2);
fprintf('alpha = %g, w0 = %g, wd = %.2f rad/s\n', alpha, w0, wd)

%% Step 4: Example 2, find B2
%ar: الصيغة: v = e^(−α t) × (B1 cos ωd t + B2 sin ωd t). عند t = 0: B1 = V0 = 0. والميل في البداية 98000 فولت/ثانية، فنجد B2 = (الميل + α × B1) ÷ ωd.
slope0 = -(V0 / R + I0) / C;
B1 = V0;
B2 = (slope0 + alpha * B1) / wd;
fprintf('slope at the start = %g V/s\n', slope0)
fprintf('B2 = %.2f\n', B2)

%% Step 5: Example 3, critical damping
%ar: لنفس L و C: التخميد الحرج عند α = ω0 = 1000، فـ R = 1 ÷ (2 α C) = 4000 أوم. الصيغة v = (D1 t + D2) e^(−α t). و D2 = V0 = 0. و D1 = الميل + α × D2 = 98000.
R_critical = 1 / (2 * w0 * C);
D2 = V0;
D1 = slope0 + w0 * D2;
fprintf('critical R = %g ohm\n', R_critical)
fprintf('D1 = %g, D2 = %g\n', D1, D2)

%%! Project idea: the three forms side by side
%ar: مشروع: نحل المعادلة رقميًا (ode45) لثلاث قيم من R بنفس L و C والشروط الأولى. الحرج يصل للصفر أسرع ما يمكن بلا تذبذب. وتحت التخميد يتذبذب.
L = 50e-3;
C = 0.2e-6;
V0 = 12;
I0 = 30e-3;
R_list = [200 250 312.5];
hold on
for k = 1:3
    slope_k = -(V0 / R_list(k) + I0) / C;
    [tt, y] = ode45(@(t, y) [y(2); -y(2) / (R_list(k) * C) - y(1) / (L * C)], linspace(0, 1.5e-3, 300), [V0; slope_k]);
    plot(tt * 1e3, y(:, 1))
end
hold off
grid on
xlabel('t (ms)')
ylabel('v (V)')
legend('R = 200 (over)', 'R = 250 (critical)', 'R = 312.5 (under)')
title('Parallel RLC: three forms of the natural response')
