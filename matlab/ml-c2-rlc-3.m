% Circuits 2 — Parallel RLC: step response
%title: The Step Response of a Parallel RLC Circuit (Examples 1 to 3)
%ar-title: الاستجابة الدرجية لدائرة RLC المتوازية (ثلاثة أمثلة)
%lesson: c2-rlc-3
%course: circuits-2

%% Example 1: overdamped
%ar: مصدر تيار 24 mA يغذي RLC متوازية: C = 25 nF و L = 25 mH و R = 400 Ω بلا طاقة ابتدائية. iL = I + A1' e^(s1 t) + A2' e^(s2 t)، والشرطان iL(0) = 0 و diL/dt(0) = 0 يعطيان A1' و A2'.
I = 24e-3; C = 25e-9; L = 25e-3; R = 400;
alpha = 1/(2*R*C); w02 = 1/(L*C);
s = roots([1, 2*alpha, w02]); s = sort(s, 'descend');
A = [1 1; s(1) s(2)] \ [-I; 0];
iL = @(t) I + A(1)*exp(s(1)*t) + A(2)*exp(s(2)*t);
fprintf('w0^2 = %g, alpha = %g, s1 = %g, s2 = %g\nA1 = %.1f mA, A2 = %.1f mA, iL(100 us) = %.4f mA\n', w02, alpha, s(1), s(2), A(1)*1e3, A(2)*1e3, iL(100e-6)*1e3)
%check: abs(alpha - 5e4) < 1e-6 && abs(s(1) + 20000) < 1e-6 && abs(s(2) + 80000) < 1e-6 && abs(A(1)*1e3 + 32) < 1e-9 && abs(A(2)*1e3 - 8) < 1e-9

%% Example 2: underdamped
%ar: R = 625 Ω: α = 32000 و ωd = 24000. iL = I + e^(−αt)(B1' cos ωd t + B2' sin ωd t) مع B1' = −24 mA و ωd B2' − α B1' = 0 فـ B2' = −32 mA.
R = 625; alpha = 1/(2*R*C); wd = sqrt(w02 - alpha^2);
B1 = -I; B2 = alpha*B1 / wd;
iL2 = @(t) I + exp(-alpha*t).*(B1*cos(wd*t) + B2*sin(wd*t));
fprintf('alpha = %g, wd = %g, B1 = %g mA, B2 = %g mA, peak of iL = %.2f mA\n', alpha, wd, B1*1e3, B2*1e3, max(iL2(linspace(0, 300e-6, 3000)))*1e3)
%check: abs(alpha - 32000) < 1e-6 && abs(wd - 24000) < 1e-6 && abs(B2*1e3 + 32) < 1e-9

%% Example 3: critical damping with initial energy
%ar: R = 500 Ω (α = 40000 حرج) و iL(0) = 29 mA و v(0) = 50 V. D2' = iL(0) − I = 5 mA و diL/dt(0) = v(0)/L = 2000 A/s = D1' − α D2' فـ D1' = 2200 A/s، و v = L diL/dt.
R = 500; alpha = 1/(2*R*C);
D2 = 29e-3 - I; D1 = 50/L + alpha*D2;
iL3 = @(t) I + D1*t.*exp(-alpha*t) + D2*exp(-alpha*t);
v3 = @(t) L * (D1*exp(-alpha*t) - alpha*D1*t.*exp(-alpha*t) - alpha*D2*exp(-alpha*t));
fprintf('alpha = %g, D2 = %g mA, D1 = %g A/s, iL(0) = %g mA, v(0) = %g V\n', alpha, D2*1e3, D1, iL3(0)*1e3, v3(0))
%check: abs(alpha - 4e4) < 1e-6 && abs(D2*1e3 - 5) < 1e-9 && abs(D1 - 2200) < 1e-6 && abs(iL3(0) - 29e-3) < 1e-12 && abs(v3(0) - 50) < 1e-9

%%! Project idea: step response for three values of R
%ar: مشروع: نرسم iL للقيم R = 400 و 500 و 625 Ω مع طاقة ابتدائية صفرية: كلها تستقر عند 24 mA، وتحت التخميد فقط يتجاوز التيار القيمة النهائية.
t = linspace(0, 400e-6, 500); hold on
for Rk = [400 500 625]
    [tt, y] = ode45(@(t, y) [(I - y(1)/Rk - y(2))/C; y(1)/L], t, [0; 0]);
    plot(tt*1e6, y(:, 2)*1e3);
end
hold off; grid on
xlabel('t (\mus)'); ylabel('i_L (mA)'); legend('R = 400 \Omega', 'R = 500 \Omega', 'R = 625 \Omega'); title('Step response of the parallel RLC: only the underdamped one overshoots 24 mA')
