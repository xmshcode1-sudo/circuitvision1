% Circuits 2 — Step Response of an RL Circuit
%title: The Step Response of an RL Circuit (Examples 1 and 2)
%ar-title: الاستجابة الدرجية لدائرة RL (مثالان)
%lesson: c2-first-order-3
%course: circuits-2

%% The general formula
%ar: كل استجابة درجية لدائرة من الدرجة الأولى: x(t) = x(∞) + [x(0) − x(∞)] e^(−t/τ). نكتبها دالة مرة واحدة ونستخدمها في المثالين.
step = @(t, x0, xf, tau) xf + (x0 - xf) * exp(-t/tau);
fprintf('step(0) = %g, step(5 tau) = %.4f for x0 = -8, xf = 12\n', step(0, -8, 12, 1), step(5, -8, 12, 1))
%check: step(0, -8, 12, 1) == -8 && abs(step(50, -8, 12, 1) - 12) < 1e-9

%% Example 1
%ar: المفتاح كان في الوضع a طويلًا والملف يحمل 8 A بالاتجاه المعاكس، ثم ينتقل إلى b: 24 V و 2 Ω و 200 mH. i(0) = −8 و i(∞) = 12 و τ = 0.1 s، والجهد v = L di/dt، ونجد متى v = 24 V.
L = 0.2; R = 2;
i0 = -8; iinf = 24 / R; tau = L / R;
i = @(t) step(t, i0, iinf, tau);
v = @(t) 40 * exp(-10*t);
t24 = tau * log(40 / 24);
h = 1e-7; vnum = L * (i(0.05 + h) - i(0.05 - h)) / (2*h);
fprintf('tau = %g s, i(0.1 s) = %.4f A, v = 24 V at t = %.2f ms, v(0.05) = %.4f V (numeric %.4f V)\n', tau, i(0.1), t24*1e3, v(0.05), vnum)
%check: abs(tau - 0.1) < 1e-12 && abs(t24*1e3 - 51.08) < 0.01 && abs(vnum - v(0.05)) < 1e-5

%% Example 2
%ar: مصدر 10 V مع 2 Ω و 3 Ω وملف 1/3 H، والمفتاح يقصر 3 Ω وينفتح عند t = 0. i(0⁻) = 10/2 = 5 A و i(∞) = 10/(2 + 3) = 2 A و τ = (1/3)/5 = 1/15 s.
i0 = 10 / 2; iinf = 10 / (2 + 3); tau = (1/3) / (2 + 3);
i2 = @(t) step(t, i0, iinf, tau);
fprintf('i0 = %g A, iinf = %g A, tau = 1/%g s, i(t) = 2 + 3 e^(-15 t); i(0.1) = %.4f A\n', i0, iinf, 1/tau, i2(0.1))
%check: i0 == 5 && iinf == 2 && abs(1/tau - 15) < 1e-12 && abs(i2(0.1) - (2 + 3*exp(-1.5))) < 1e-12

%%! Project idea: current and voltage of Example 1 together
%ar: مشروع: نرسم i(t) و v(t): التيار يتغير بسلاسة من −8 إلى 12 A، بينما الجهد يقفز عند t = 0 إلى 40 V ثم يتلاشى.
t = linspace(-0.05, 0.5, 600); tp = max(t, 0);
ip = (t < 0)*(-8) + (t >= 0).*i(tp); vp = (t >= 0).*v(tp);
plot(t, ip, t, vp); grid on
xlabel('t (s)'); legend('i (A)', 'v (V)'); title('RL step response: the current is continuous, the voltage jumps')
