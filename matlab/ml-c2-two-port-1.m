% Circuits 2 — Two-Port Networks and z Parameters
%title: Two-Port Networks and the Impedance (z) Parameters
%ar-title: شبكة المنفذين ومعاملات المعاوقة z
%lesson: c2-two-port-1
%course: circuits-2

%% The z parameters of a T network
%ar: شبكة T: 20 Ω و 30 Ω في الذراعين و 40 Ω في الفرع المشترك. نفتح المنفذ 2 (I2 = 0) فنجد z11 و z21، ثم نفتح المنفذ 1 فنجد z12 و z22.
Ra = 20; Rb = 30; Rc = 40;
z11 = Ra + Rc; z21 = Rc; z12 = Rc; z22 = Rb + Rc;
Z = [z11 z12; z21 z22];
disp(Z)
%check: isequal(Z, [60 40; 40 70]) && Z(1,2) == Z(2,1)

%% Using the matrix: a loaded two-port
%ar: نوصل مصدرًا V1 = 10 V بالمنفذ 1 وحمل RL = 10 Ω بالمنفذ 2 فيكون V2 = −RL I2. نحل V = Z I ثم نتحقق بتحليل الدائرة مباشرة بمقسمي جهد.
V1 = 10; RL = 10;
I = [z11, z12; z21, z22 + RL] \ [V1; 0];
V2 = -RL * I(2);
x = Rc * (Rb + RL) / (Rc + Rb + RL);
Vout = V1 * x / (Ra + x) * RL / (Rb + RL);
fprintf('I1 = %.4f A, I2 = %.4f A, V2 = %.4f V (direct analysis: %.4f V)\n', I(1), I(2), V2, Vout)
%check: abs(V2 - Vout) < 1e-12

%% Reciprocity
%ar: شبكة المقاومات وحدها متبادلة: z12 = z21. نتحقق بتبديل الدور: مصدر 10 V بالمنفذ 2 وقياس جهد الدائرة المفتوحة عند المنفذ 1، فنحصل على نفس النسبة z12/z22.
V2s = 10;
V1oc = z12 / z22 * V2s;
fprintf('open-circuit V1 = %.4f V when 10 V is applied to port 2; z12/z22 = %.4f\n', V1oc, z12/z22)
%check: abs(V1oc - 10*40/70) < 1e-12

%%! Project idea: gain and input impedance against the load
%ar: مشروع: نغيّر RL من 1 إلى 500 Ω ونرسم كسب الجهد V2/V1 = z21 RL/(z11 RL + det Z) ومعاوقة الدخل Zin = z11 − z12 z21/(z22 + RL).
RLs = logspace(0, log10(500), 200);
dz = det(Z);
Av = z21 * RLs ./ (z11*RLs + dz);
Zin = z11 - z12*z21 ./ (z22 + RLs);
subplot(2, 1, 1); semilogx(RLs, Av); grid on; ylabel('V_2 / V_1'); title('A loaded T network')
subplot(2, 1, 2); semilogx(RLs, Zin); grid on; xlabel('R_L (\Omega)'); ylabel('Z_{in} (\Omega)');
