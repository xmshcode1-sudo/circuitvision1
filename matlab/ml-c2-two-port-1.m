% Circuits 2 — Two-Port, z Parameters
%title: Two-Port Networks and the Impedance (z) Parameters
%ar-title: شبكة المنفذين ومعاملات المعاوقة z
%lesson: c2-two-port-1
%course: circuits-2

%% Step 1: The z parameters of a T network
%ar: شبكة المنفذين لها بوابتان: منفذ 1 ومنفذ 2. معاملات z تربط الجهود بالتيارات: V = Z × I. شبكة T: 20 أوم و 30 أوم في الذراعين و 40 أوم في الفرع المشترك. z11 = 20 + 40، و z12 = z21 = 40، و z22 = 30 + 40.
%en: A two-port network has two gates: port 1 and port 2. The z parameters connect the voltages with the currents: V = Z × I. A T network: 20 ohm and 30 ohm in the two arms and 40 ohm in the shared branch. z11 = 20 + 40, z12 = z21 = 40, and z22 = 30 + 40.
Ra = 20;
Rb = 30;
Rc = 40;
z11 = Ra + Rc;
z12 = Rc;
z21 = Rc;
z22 = Rb + Rc;
Z = [z11 z12; z21 z22];
disp(Z)
%check: isequal(Z, [60 40; 40 70])

%% Step 2: A loaded two-port
%ar: نوصل مصدرًا 10 فولت بالمنفذ 1 وحملًا 10 أوم بالمنفذ 2. الحمل يعطي V2 = −10 × I2، فنضيف 10 إلى z22. نحل المعادلتين بـ \.
%en: We connect a 10 volt source to port 1 and a 10 ohm load to port 2. The load gives V2 = −10 × I2, so we add 10 to z22. We solve the two equations with \.
V1 = 10;
RL = 10;
I = [z11, z12; z21, z22 + RL] \ [V1; 0];
V2 = -RL * I(2);
fprintf('I1 = %.4f A\n', I(1))
fprintf('I2 = %.4f A\n', I(2))
fprintf('V2 = %.4f V\n', V2)
%check: abs(I(1) - 0.25) < 1e-12 && abs(I(2) + 0.125) < 1e-12 && abs(V2 - 1.25) < 1e-12

%% Step 3: Check with two voltage dividers
%ar: نتحقق بتحليل الدائرة مباشرة: الفرع (30 + 10) جنب الـ 40 يعطي 20 أوم. مقسم جهد أول مع الـ 20، ثم مقسم ثانٍ بين 30 و 10. النتيجة نفسها.
%en: We check by analysing the circuit directly: the branch (30 + 10) side by side with the 40 gives 20 ohm. A first voltage divider with the 20, then a second divider between 30 and 10. The same result.
x = Rc * (Rb + RL) / (Rc + Rb + RL);
V_direct = V1 * x / (Ra + x) * RL / (Rb + RL);
fprintf('direct analysis: V2 = %.4f V\n', V_direct)
%check: abs(V_direct - V2) < 1e-12

%% Step 4: Reciprocity
%ar: شبكة المقاومات وحدها متبادلة: z12 = z21. نبدّل الدور: مصدر 10 فولت بالمنفذ 2 ونقيس جهد المنفذ 1 المفتوح. النسبة z12 ÷ z22 نفسها.
%en: A network of resistors alone is reciprocal: z12 = z21. We swap the roles: a 10 volt source at port 2 and we measure the open voltage at port 1. The ratio z12 ÷ z22 is the same.
V2_source = 10;
V1_open = z12 / z22 * V2_source;
fprintf('open V1 = %.4f V when 10 V is at port 2\n', V1_open)
fprintf('z12 / z22 = %.4f\n', z12 / z22)
%check: abs(V1_open - 5.7143) < 1e-4 && z12 == z21

%%! Project idea: gain and input impedance against the load
%ar: مشروع: نغيّر الحمل من 1 إلى 500 أوم. نرسم كسب الجهد V2 ÷ V1 = z21 × RL ÷ (z11 × RL + det Z)، ومعاوقة الدخل Zin = z11 − z12 × z21 ÷ (z22 + RL).
%en: Project: we change the load from 1 to 500 ohm. We draw the voltage gain V2 ÷ V1 = z21 × RL ÷ (z11 × RL + det Z), and the input impedance Zin = z11 − z12 × z21 ÷ (z22 + RL).
load_list = logspace(0, log10(500), 200);
determinant = det(Z);
gain = z21 * load_list ./ (z11 * load_list + determinant);
Zin = z11 - z12 * z21 ./ (z22 + load_list);
subplot(2, 1, 1)
semilogx(load_list, gain)
grid on
ylabel('V_2 / V_1')
title('A loaded T network')
subplot(2, 1, 2)
semilogx(load_list, Zin)
grid on
xlabel('R_L (\Omega)')
ylabel('Z_{in} (\Omega)')
