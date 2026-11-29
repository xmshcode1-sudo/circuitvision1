% Circuits 2 — The Capacitor
%title: The Capacitor: Voltage, Current and Energy (Example 6.5)
%ar-title: المكثف: الجهد والتيار والطاقة (مثال 6.5)
%lesson: c2-lc-2
%course: circuits-2

%% Example 6.5
%ar: مكثف 0.2 µF غير مشحون يغذيه تيار مثلثي: 5000t أمبير حتى 20 µs ثم 0.2 − 5000t حتى 40 µs ثم صفر. الجهد v = (1/C) ∫ i dt نحسبه بالتكامل العددي.
C = 0.2e-6;
t = linspace(0, 60e-6, 60001);
i = zeros(size(t));
a = t <= 20e-6; b = t > 20e-6 & t <= 40e-6;
i(a) = 5000*t(a); i(b) = 0.2 - 5000*t(b);
v = cumtrapz(t, i) / C;
fprintf('v(20 us) = %.3f V, v(40 us) = %.3f V, v(60 us) = %.3f V\n', interp1(t, v, 20e-6), interp1(t, v, 40e-6), v(end))
%check: abs(interp1(t, v, 20e-6) - 5) < 1e-3 && abs(v(end) - 10) < 1e-3

%% Stored energy and the closed forms
%ar: بعد انتهاء النبضة يبقى الجهد 10 V (المكثف يحتفظ بشحنته) والطاقة ½Cv² = 10 µJ. ونقارن بالصيغة المغلقة 10⁶t − 12.5×10⁹t² − 10 في المجال 20 إلى 40 µs.
w = 0.5*C*v(end)^2;
k = t > 20e-6 & t <= 40e-6;
vf = 1e6*t(k) - 12.5e9*t(k).^2 - 10;
fprintf('w = %.2f uJ, max |numeric - closed form| = %.2e V\n', w*1e6, max(abs(v(k) - vf)))
%check: abs(w - 10e-6) < 1e-9 && max(abs(v(k) - vf)) < 1e-3

%% Example 2: v = 4t on 0.5 uF
%ar: جهد v = 4t على مكثف 0.5 µF: التيار i = C dv/dt ثابت = 2 µA، والطاقة عند t = 1 s تساوي ½Cv² = 4 µJ.
C2 = 0.5e-6; i2 = C2*4; w2 = 0.5*C2*4^2;
fprintf('i = %g uA, w(1 s) = %g uJ\n', i2*1e6, w2*1e6)
%check: abs(i2 - 2e-6) < 1e-15 && abs(w2 - 4e-6) < 1e-15

%%! Project idea: plot the current pulse and the capacitor voltage
%ar: مشروع: نرسم التيار والجهد فوق بعضهما. الجهد يرتفع طالما التيار موجب ويثبت عند 10 V عندما يصير التيار صفرًا.
subplot(2, 1, 1); plot(t*1e6, i); grid on; ylabel('i (A)'); title('A triangular current pulse');
subplot(2, 1, 2); plot(t*1e6, v); grid on; xlabel('t (\mus)'); ylabel('v (V)'); title('The capacitor keeps its charge');
