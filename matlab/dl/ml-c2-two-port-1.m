% Circuits 2 — Two-Port, z Parameters
%title: Two-Port Networks and the Impedance (z) Parameters
%ar-title: شبكة المنفذين ومعاملات المعاوقة z
%lesson: c2-two-port-1
%course: circuits-2

%% Step 1: The z parameters of a T network
%ar: شبكة المنفذين لها بوابتان: منفذ 1 ومنفذ 2. معاملات z تربط الجهود بالتيارات: V = Z × I. شبكة T: 20 أوم و 30 أوم في الذراعين و 40 أوم في الفرع المشترك. z11 = 20 + 40، و z12 = z21 = 40، و z22 = 30 + 40.
Ra = 20;
Rb = 30;
Rc = 40;
z11 = Ra + Rc;
z12 = Rc;
z21 = Rc;
z22 = Rb + Rc;
Z = [z11 z12; z21 z22];
disp(Z)

%% Step 2: A loaded two-port
%ar: نوصل مصدرًا 10 فولت بالمنفذ 1 وحملًا 10 أوم بالمنفذ 2. الحمل يعطي V2 = −10 × I2، فنضيف 10 إلى z22. نحل المعادلتين بـ \.
V1 = 10;
RL = 10;
I = [z11, z12; z21, z22 + RL] \ [V1; 0];
V2 = -RL * I(2);
fprintf('I1 = %.4f A\n', I(1))
fprintf('I2 = %.4f A\n', I(2))
fprintf('V2 = %.4f V\n', V2)

%% Step 3: Check with two voltage dividers
%ar: نتحقق بتحليل الدائرة مباشرة: الفرع (30 + 10) جنب الـ 40 يعطي 20 أوم. مقسم جهد أول مع الـ 20، ثم مقسم ثانٍ بين 30 و 10. النتيجة نفسها.
x = Rc * (Rb + RL) / (Rc + Rb + RL);
V_direct = V1 * x / (Ra + x) * RL / (Rb + RL);
fprintf('direct analysis: V2 = %.4f V\n', V_direct)

%% Step 4: Reciprocity
%ar: شبكة المقاومات وحدها متبادلة: z12 = z21. نبدّل الدور: مصدر 10 فولت بالمنفذ 2 ونقيس جهد المنفذ 1 المفتوح. النسبة z12 ÷ z22 نفسها.
V2_source = 10;
V1_open = z12 / z22 * V2_source;
fprintf('open V1 = %.4f V when 10 V is at port 2\n', V1_open)
fprintf('z12 / z22 = %.4f\n', z12 / z22)

%%! Project idea: gain and input impedance against the load
%ar: مشروع: نغيّر الحمل من 1 إلى 500 أوم. نرسم كسب الجهد V2 ÷ V1 = z21 × RL ÷ (z11 × RL + det Z)، ومعاوقة الدخل Zin = z11 − z12 × z21 ÷ (z22 + RL).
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
