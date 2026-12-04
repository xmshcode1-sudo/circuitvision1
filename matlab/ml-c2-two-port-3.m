% Circuits 2 — Two-Port, h Parameters
%title: Hybrid (h) Parameters of a T Network
%ar-title: المعاملات الهجينة h لشبكة T
%lesson: c2-two-port-3
%course: circuits-2

%% Step 1: The h parameters from the circuit
%ar: المعاملات h خليط: V1 = h11 × I1 + h12 × V2 و I2 = h21 × I1 + h22 × V2. شبكة T: 2 أوم و 3 أوم في الذراعين و 6 أوم في الفرع المشترك. بتقصير المنفذ 2 نجد h11 و h21، وبفتح المنفذ 1 نجد h12 و h22.
%en: The h parameters are a mixture: V1 = h11 × I1 + h12 × V2 and I2 = h21 × I1 + h22 × V2. A T network: 2 ohm and 3 ohm in the two arms and 6 ohm in the shared branch. By shorting port 2 we find h11 and h21, and by opening port 1 we find h12 and h22.
Ra = 2;
Rb = 3;
Rc = 6;
h11 = Ra + Rb * Rc / (Rb + Rc);
h21 = -Rc / (Rc + Rb);
h12 = Rc / (Rc + Rb);
h22 = 1 / (Rb + Rc);
H = [h11 h12; h21 h22];
fprintf('h11 = %g ohm\n', h11)
fprintf('h21 = %.4f, h12 = %.4f\n', h21, h12)
fprintf('h22 = %.4f S\n', h22)
%check: abs(h11 - 4) < 1e-12 && abs(h21 + 2 / 3) < 1e-12 && abs(h12 - 2 / 3) < 1e-12 && abs(h22 - 1 / 9) < 1e-12

%% Step 2: The same numbers from the z parameters
%ar: نعيد الحساب من معاملات z: z11 = Ra + Rc و z12 = z21 = Rc و z22 = Rb + Rc. ثم h11 = (z11 z22 − z12 z21) ÷ z22 و h12 = z12 ÷ z22 و h21 = −z21 ÷ z22 و h22 = 1 ÷ z22.
%en: We find the numbers again from the z parameters: z11 = Ra + Rc and z12 = z21 = Rc and z22 = Rb + Rc. Then h11 = (z11 z22 − z12 z21) ÷ z22 and h12 = z12 ÷ z22 and h21 = −z21 ÷ z22 and h22 = 1 ÷ z22.
z11 = Ra + Rc;
z12 = Rc;
z21 = Rc;
z22 = Rb + Rc;
H_from_z = [(z11 * z22 - z12 * z21) / z22, z12 / z22; -z21 / z22, 1 / z22];
fprintf('the biggest difference = %.1e\n', max(max(abs(H - H_from_z))))
%check: max(max(abs(H - H_from_z))) < 1e-12

%% Step 3: A transistor-like use
%ar: المعاملات h تناسب الترانزستور. نوصل مصدر 1 فولت بالمنفذ 1 وحملًا 9 أوم بالمنفذ 2 (V2 = −9 × I2، أي I2 = −V2 ÷ 9). نحل المجهولين I1 و V2 بمصفوفة.
%en: The h parameters suit the transistor. We connect a 1 volt source to port 1 and a 9 ohm load to port 2 (V2 = −9 × I2, that is I2 = −V2 ÷ 9). We solve the two unknowns I1 and V2 with a matrix.
RL = 9;
V1 = 1;
M = [h11, h12; h21, h22 + 1 / RL];
x = M \ [V1; 0];
I1 = x(1);
V2 = x(2);
I2 = -V2 / RL;
fprintf('I1 = %.4f A, V2 = %.4f V\n', I1, V2)
fprintf('I2 = %.4f A\n', I2)
fprintf('current gain I2 / I1 = %.4f\n', I2 / I1)
%check: abs(I1 - 1 / 6) < 1e-12 && abs(V2 - 0.5) < 1e-12 && abs(I2 / I1 + 1 / 3) < 1e-12

%%! Project idea: the load changes the input and the gain
%ar: مشروع: نرسم مقاومة الدخل Zin = h11 − h12 × h21 × RL ÷ (1 + h22 × RL) وكسب التيار I2 ÷ I1 = h21 ÷ (1 + h22 × RL) عندما يتغير الحمل RL.
%en: Project: we draw the input resistance Zin = h11 − h12 × h21 × RL ÷ (1 + h22 × RL) and the current gain I2 ÷ I1 = h21 ÷ (1 + h22 × RL) when the load RL changes.
load_list = logspace(-1, 3, 200);
Zin = h11 - h12 * h21 * load_list ./ (1 + h22 * load_list);
gain = h21 ./ (1 + h22 * load_list);
subplot(2, 1, 1)
semilogx(load_list, Zin)
grid on
ylabel('Z_{in} (\Omega)')
title('h parameters of a T network with a load')
subplot(2, 1, 2)
semilogx(load_list, gain)
grid on
xlabel('R_L (\Omega)')
ylabel('I_2 / I_1')
