% Circuits 2 — Natural Response of an RC Circuit
%title: The Natural Response of an RC Circuit (Examples 1 and 2)
%ar-title: الاستجابة الطبيعية لدائرة RC (مثالان)
%lesson: c2-first-order-2
%course: circuits-2

%% Example 1
%ar: مكثف 0.1 F مشحون إلى 15 V مع 5 Ω ∥ (8 Ω + 12 Ω). Req = 5 ∥ 20 = 4 Ω و τ = Req C = 0.4 s. vx جهد 12 Ω بمقسم جهد، و ix = vx/12.
par = @(a, b) a*b/(a + b);
C = 0.1; v0 = 15;
Req = par(5, 8 + 12); tau = Req * C;
vC = @(t) v0 * exp(-t/tau);
vx = @(t) 12/(8 + 12) * vC(t); ix = @(t) vx(t) / 12;
fprintf('Req = %g ohm, tau = %g s, vx(0) = %g V, ix(0) = %g A\n', Req, tau, vx(0), ix(0))
%check: abs(Req - 4) < 1e-12 && abs(tau - 0.4) < 1e-12 && abs(vx(0) - 9) < 1e-12 && abs(ix(0) - 0.75) < 1e-12

%% Energy dissipated equals the energy stored
%ar: كل الطاقة المخزنة ½ C v0² = 11.25 J تتبدد في المقاومة المكافئة: نكامل vC²/Req من 0 إلى ما لا نهاية (هنا 20 s تكفي).
W0 = 0.5 * C * v0^2;
Wd = integral(@(t) vC(t).^2 / Req, 0, 20);
fprintf('stored: %.4f J, dissipated: %.4f J\n', W0, Wd)
%check: abs(W0 - 11.25) < 1e-12 && abs(Wd - W0) < 1e-5

%% Example 2: initial voltage from a divider
%ar: مصدر 20 V مع 3 Ω و 9 Ω و 1 Ω ومكثف 20 mF. قبل الفتح المكثف على 9 Ω: vC(0) = 9/(3 + 9) × 20 = 15 V. بعد الفتح Req = 1 + 9 = 10 Ω و τ = 0.2 s، والطاقة الابتدائية ½ C v².
C = 0.02; v0 = 9/(3 + 9) * 20; Req = 1 + 9; tau = Req * C;
v = @(t) v0 * exp(-t/tau);
fprintf('v(0) = %g V, tau = %g s, v(0.2 s) = %.3f V, w(0) = %g J\n', v0, tau, v(tau), 0.5*C*v0^2)
%check: abs(v0 - 15) < 1e-12 && abs(tau - 0.2) < 1e-12 && abs(0.5*C*v0^2 - 2.25) < 1e-12

%%! Project idea: discharge for different resistors
%ar: مشروع: نفرّغ نفس المكثف عبر ثلاث مقاومات ونرسم الجهد: كلما كبرت المقاومة طال الزمن τ، لكن الطاقة الابتدائية نفسها.
t = linspace(0, 2, 400); C = 0.02; R = [5 10 20];
hold on
for k = 1:3, plot(t, 15*exp(-t/(R(k)*C))); end
hold off; grid on
xlabel('t (s)'); ylabel('v_C (V)'); legend('R = 5 \Omega', 'R = 10 \Omega', 'R = 20 \Omega'); title('A larger resistor discharges the capacitor more slowly')
