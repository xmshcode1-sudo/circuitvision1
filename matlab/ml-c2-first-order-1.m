% Circuits 2 — Natural Response of an RL Circuit
%title: The Natural Response of an RL Circuit (Examples 1 and 2)
%ar-title: الاستجابة الطبيعية لدائرة RL (مثالان)
%lesson: c2-first-order-1
%course: circuits-2

%% Example 1: the values at 0- and 0+
%ar: ملف 50 mH يمر فيه iL(0⁻) = 2 A وعلى التوازي مع 10 Ω، وبعد المفتاح يرى 10 Ω ∥ 10 Ω. التيار لا يقفز لكن الجهد يقفز: vL(0⁻) = 20 V و vL(0⁺) = 10 V.
L = 0.05; i0 = 2;
par = @(a, b) a*b/(a + b);
Req = par(10, 10); tau = L / Req;
vminus = i0 * 10; vplus = Req * i0;
vL = @(t) vplus * exp(-t/tau);
fprintf('Req = %g ohm, tau = %g s, vL(0-) = %g V, vL(0+) = %g V, vL(tau) = %.3f V\n', Req, tau, vminus, vplus, vL(tau))
%check: Req == 5 && abs(tau - 0.01) < 1e-12 && vminus == 20 && vplus == 10 && abs(vL(tau) - 10*exp(-1)) < 1e-12

%% Example 2: find i(0-) first
%ar: مصدر 40 V مع 2 Ω و 4 Ω و 12 Ω و 16 Ω وملف 2 H. المفتاح مغلق طويلًا: الملف قصر فنحسب i(0⁻) بمقسم تيار، ثم بعد الفتح Req = (12 + 4) ∥ 16 و τ = L/Req.
par = @(a, b) a*b/(a + b);
i1 = 40 / (2 + par(4, 12));
i0 = 12/16 * i1;
Req = par(12 + 4, 16); L = 2; tau = L / Req;
i = @(t) i0 * exp(-t/tau);
fprintf('i1 = %g A, i(0-) = %g A, Req = %g ohm, tau = %g s, i(0.25 s) = %.4f A\n', i1, i0, Req, tau, i(0.25))
%check: abs(i1 - 8) < 1e-12 && abs(i0 - 6) < 1e-12 && abs(Req - 8) < 1e-12 && abs(tau - 0.25) < 1e-12 && abs(i(0.25) - 6*exp(-1)) < 1e-12

%%! Project idea: the time constant on a graph
%ar: مشروع: نرسم i(t) = 6 e^(−4t) ونعلّم القيم عند τ و 2τ و 3τ و 5τ: بعد τ يبقى 36.8% من القيمة، وبعد 5τ تقريبًا 0.7%.
t = linspace(0, 5*tau, 400); k = 1:5;
plot(t, i(t), k*tau, i(k*tau), 'o'); grid on
xlabel('t (s)'); ylabel('i (A)'); title('Natural response of the RL circuit: i = 6 e^{-4t}')
fprintf('after 1, 2, 3, 5 tau the current is %.1f %%, %.1f %%, %.1f %%, %.2f %% of 6 A\n', 100*exp(-[1 2 3 5]))
