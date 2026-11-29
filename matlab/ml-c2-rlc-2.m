% Circuits 2 — Parallel RLC: forms of the natural response
%title: Overdamped, Underdamped and Critically Damped Natural Responses (Examples 1 to 3)
%ar-title: أشكال الاستجابة الطبيعية: فوق وتحت وحرج التخميد (ثلاثة أمثلة)
%lesson: c2-rlc-2
%course: circuits-2

%% Example 1: overdamped
%ar: R = 200 Ω و L = 50 mH و C = 0.2 µF و V0 = 12 V و I0 = 30 mA. جذراها −5000 و −20000. المشتقة dv(0⁺)/dt = −(V0/R + I0)/C، ونحل معادلتين لـ A1 و A2: v = A1 e^(s1 t) + A2 e^(s2 t).
R = 200; L = 50e-3; C = 0.2e-6; V0 = 12; I0 = 30e-3;
s = roots([1, 1/(R*C), 1/(L*C)]); s = sort(s, 'descend');
dv0 = -(V0/R + I0) / C;
A = [1 1; s(1) s(2)] \ [V0; dv0];
fprintf('dv/dt(0+) = %g V/s, A1 = %g, A2 = %g (s1 = %g, s2 = %g)\n', dv0, A(1), A(2), s(1), s(2))
%check: abs(dv0 + 450000) < 1e-6 && abs(A(1) + 14) < 1e-9 && abs(A(2) - 26) < 1e-9

%% Example 2: underdamped
%ar: C = 0.125 µF و L = 8 H و R = 20 kΩ و V0 = 0 و I0 = −12.25 mA. α = 200 و ω0 = 1000 فـ ωd = √(ω0² − α²) = 979.80. B1 = v(0) = 0 و dv/dt(0⁺) = 98000 V/s = ωd B2 فنجد B2.
C = 0.125e-6; L = 8; R = 20e3; V0 = 0; I0 = -12.25e-3;
alpha = 1/(2*R*C); w0 = 1/sqrt(L*C); wd = sqrt(w0^2 - alpha^2);
dv0 = -(V0/R + I0) / C;
B1 = V0; B2 = (dv0 + alpha*B1) / wd;
fprintf('alpha = %g, w0 = %g, wd = %.2f rad/s, dv/dt(0+) = %g V/s, B2 = %.2f\n', alpha, w0, wd, dv0, B2)
%check: abs(alpha - 200) < 1e-9 && abs(w0 - 1000) < 1e-9 && abs(wd - 979.80) < 0.005 && abs(dv0 - 98000) < 1e-6 && abs(B2 - 100) < 0.05

%% Example 3: critical damping
%ar: لنفس L و C: التخميد الحرج عند α = ω0 = 1000 فـ R = 1/(2αC) = 4000 Ω. v = (D1 t + D2) e^(−αt) مع D2 = v(0) = 0 و D1 − α D2 = 98000 فـ D1 = 98000.
Rc = 1 / (2*w0*C);
D2 = V0; D1 = dv0 + w0*D2;
fprintf('critical R = %g ohm, D1 = %g, D2 = %g, so v = %g t e^(-%g t) V\n', Rc, D1, D2, D1, w0)
%check: abs(Rc - 4000) < 1e-9 && abs(D1 - 98000) < 1e-6 && D2 == 0

%%! Project idea: the three forms side by side
%ar: مشروع: نحل المعادلة التفاضلية رقميًا (ode45) لثلاث قيم من R بنفس L و C والشروط الابتدائية: الحرج يصل إلى الصفر بأسرع ما يمكن دون تذبذب، وتحت التخميد يتذبذب.
L = 50e-3; C = 0.2e-6; V0 = 12; I0 = 30e-3;
Rs = [200 250 312.5]; hold on
for k = 1:3
    dv = -(V0/Rs(k) + I0) / C;
    [tt, y] = ode45(@(t, y) [y(2); -y(2)/(Rs(k)*C) - y(1)/(L*C)], linspace(0, 1.5e-3, 300), [V0; dv]);
    plot(tt*1e3, y(:, 1));
end
hold off; grid on
xlabel('t (ms)'); ylabel('v (V)'); legend('R = 200 (over)', 'R = 250 (critical)', 'R = 312.5 (under)'); title('Parallel RLC: three forms of the natural response')
