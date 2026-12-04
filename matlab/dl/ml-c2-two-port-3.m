% Circuits 2 — Two-Port, h Parameters
%title: Hybrid (h) Parameters of a T Network
%ar-title: المعاملات الهجينة h لشبكة T
%lesson: c2-two-port-3
%course: circuits-2

%% Step 1: The h parameters from the circuit
%ar: المعاملات h خليط: V1 = h11 × I1 + h12 × V2 و I2 = h21 × I1 + h22 × V2. شبكة T: 2 أوم و 3 أوم في الذراعين و 6 أوم في الفرع المشترك. بتقصير المنفذ 2 نجد h11 و h21، وبفتح المنفذ 1 نجد h12 و h22.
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

%% Step 2: The same numbers from the z parameters
%ar: نعيد الحساب من معاملات z: z11 = Ra + Rc و z12 = z21 = Rc و z22 = Rb + Rc. ثم h11 = (z11 z22 − z12 z21) ÷ z22 و h12 = z12 ÷ z22 و h21 = −z21 ÷ z22 و h22 = 1 ÷ z22.
z11 = Ra + Rc;
z12 = Rc;
z21 = Rc;
z22 = Rb + Rc;
H_from_z = [(z11 * z22 - z12 * z21) / z22, z12 / z22; -z21 / z22, 1 / z22];
fprintf('the biggest difference = %.1e\n', max(max(abs(H - H_from_z))))

%% Step 3: A transistor-like use
%ar: المعاملات h تناسب الترانزستور. نوصل مصدر 1 فولت بالمنفذ 1 وحملًا 9 أوم بالمنفذ 2 (V2 = −9 × I2، أي I2 = −V2 ÷ 9). نحل المجهولين I1 و V2 بمصفوفة.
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

%%! Project idea: the load changes the input and the gain
%ar: مشروع: نرسم مقاومة الدخل Zin = h11 − h12 × h21 × RL ÷ (1 + h22 × RL) وكسب التيار I2 ÷ I1 = h21 ÷ (1 + h22 × RL) عندما يتغير الحمل RL.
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
