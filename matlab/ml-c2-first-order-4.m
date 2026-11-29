% Circuits 2 — Step Response of an RC Circuit and the General Solution
%title: The Step Response of an RC Circuit and the General Solution (Examples 1 to 3)
%ar-title: الاستجابة الدرجية لدائرة RC والحل العام (ثلاثة أمثلة)
%lesson: c2-first-order-4
%course: circuits-2

%% Example 1
%ar: المفتاح في الوضع 1 طويلًا (40 V مع 20 kΩ و 60 kΩ) ثم ينتقل إلى 2 (−75 V عبر 40 kΩ و 160 kΩ مع 8 kΩ على التوالي)، و C = 0.25 µF. v(0) = 30 V و Voc = −60 V و Rth = 40 kΩ، فيكون vo = −60 + 90 e^(−100t).
par = @(a, b) a*b/(a + b);
C = 0.25e-6;
v0 = 40 * 60/(20 + 60);
Voc = 160/(40 + 160) * (-75); Rth = 8e3 + par(40e3, 160e3);
tau = Rth * C;
vo = @(t) Voc + (v0 - Voc) * exp(-t/tau);
io = @(t) C * (-(v0 - Voc)/tau) * exp(-t/tau);
fprintf('v0 = %g V, Voc = %g V, Rth = %g kohm, tau = %g ms, io(0) = %.3f mA\n', v0, Voc, Rth/1e3, tau*1e3, io(0)*1e3)
%check: abs(v0 - 30) < 1e-12 && abs(Voc + 60) < 1e-12 && abs(Rth - 40e3) < 1e-6 && abs(tau - 0.01) < 1e-15 && abs(io(0)*1e3 + 2.25) < 1e-9

%% Example 2
%ar: المفتاح ينتقل من a (40 V مع 20 Ω و 60 Ω، والمكثف على 60 Ω بقطبية معاكسة) إلى b (90 V عبر 400 kΩ)، و C = 0.5 µF. vC = 90 − 120 e^(−5t) و i = 300 e^(−5t) µA، ونجد متى vC = 0.
C = 0.5e-6; v0 = -40 * 60/80; vinf = 90; tau = 400e3 * C;
vC = @(t) vinf + (v0 - vinf) * exp(-t/tau);
i = @(t) C * (vinf - v0)/tau * exp(-t/tau);
t0 = tau * log((vinf - v0) / vinf);
fprintf('v0 = %g V, tau = %g s, i(0) = %g uA, vC = 0 at t = %.2f ms\n', v0, tau, i(0)*1e6, t0*1e3)
%check: abs(v0 + 30) < 1e-12 && abs(tau - 0.2) < 1e-12 && abs(i(0)*1e6 - 300) < 1e-9 && abs(t0*1e3 - 57.54) < 0.01 && abs(vC(t0)) < 1e-9

%% Example 3
%ar: مصدر تيار 7.5 mA مع 20 kΩ و 30 kΩ ومكثف 0.1 µF غير مشحون. i(0⁺) = 7.5 × 20/50 = 3 mA و τ = 50k × 0.1µ = 5 ms، فـ i = 3 e^(−200t) mA و vC = 150 (1 − e^(−200t)) V، و v = vC + 30k i.
C = 0.1e-6; tau = 50e3 * C;
i = @(t) 3e-3 * exp(-t/tau);
vC = @(t) 150 * (1 - exp(-t/tau));
v = @(t) vC(t) + 30e3 * i(t);
fprintf('i(0+) = %g mA, tau = %g ms, v(0+) = %g V, v(inf) = %g V\n', i(0)*1e3, tau*1e3, v(0), v(1))
%check: abs(tau - 5e-3) < 1e-15 && abs(v(0) - 90) < 1e-9 && abs(v(1) - 150) < 1e-9 && abs(v(0.004) - (150 - 60*exp(-0.8))) < 1e-9

%%! Project idea: 63%, 86%, 95% and 99% of the way
%ar: مشروع: نرسم الاستجابة الدرجية المعيارية 1 − e^(−t/τ) ونعلّم τ و 2τ و 3τ و 5τ. هذا ما نقيسه بالمذبذب في المعمل لإيجاد τ.
x = linspace(0, 5, 400); k = 1:5;
plot(x, 1 - exp(-x), k, 1 - exp(-k), 'o'); grid on
xlabel('t / \tau'); ylabel('(x - x_0) / (x_\infty - x_0)'); title('Normalised first-order step response')
fprintf('after 1, 2, 3, 5 tau: %.1f %%, %.1f %%, %.1f %%, %.2f %% of the change\n', 100*(1 - exp(-[1 2 3 5])))
