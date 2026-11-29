% Circuits 2 — Hybrid (h) Parameters
%title: Hybrid (h) Parameters of a T Network
%ar-title: المعاملات الهجينة h لشبكة T
%lesson: c2-two-port-3
%course: circuits-2

%% The h parameters from the circuit
%ar: شبكة T: 2 Ω و 3 Ω في الذراعين و 6 Ω في الفرع المشترك. نقصر المنفذ 2 (V2 = 0) فنجد h11 و h21، ثم نفتح المنفذ 1 (I1 = 0) فنجد h12 و h22.
par = @(a, b) a*b/(a + b);
Ra = 2; Rb = 3; Rc = 6;
h11 = Ra + par(Rb, Rc);
h21 = -Rc / (Rc + Rb);
h12 = Rc / (Rc + Rb);
h22 = 1 / (Rb + Rc);
H = [h11 h12; h21 h22];
fprintf('h11 = %g ohm, h21 = %.4f, h12 = %.4f, h22 = %.4f S\n', h11, h21, h12, h22)
%check: abs(h11 - 4) < 1e-12 && abs(h21 + 2/3) < 1e-12 && abs(h12 - 2/3) < 1e-12 && abs(h22 - 1/9) < 1e-12

%% From the z parameters
%ar: نعيد الحساب من z: z11 = Ra + Rc و z12 = z21 = Rc و z22 = Rb + Rc، ثم h11 = Δz/z22 و h12 = z12/z22 و h21 = −z21/z22 و h22 = 1/z22.
z11 = Ra + Rc; z12 = Rc; z21 = Rc; z22 = Rb + Rc;
Hz = [(z11*z22 - z12*z21)/z22, z12/z22; -z21/z22, 1/z22];
fprintf('max difference from the direct h parameters = %.1e\n', max(max(abs(H - Hz))))
%check: max(max(abs(H - Hz))) < 1e-12

%% A transistor-like use
%ar: المعاملات h تناسب الترانزستور: بمصدر V1 = 1 V وحمل RL = 9 Ω على المنفذ 2 نجد التيارين من V1 = h11 I1 + h12 V2 و I2 = h21 I1 + h22 V2 مع V2 = −RL I2.
RL = 9; V1 = 1;
M = [h11, h12; h21, h22 + 1/RL];   % unknowns: I1 and V2
x = M \ [V1; 0];
I1 = x(1); V2 = x(2); I2 = -V2 / RL;
fprintf('I1 = %.4f A, V2 = %.4f V, I2 = %.4f A, current gain I2/I1 = %.4f\n', I1, V2, I2, I2/I1)
%check: abs(V1 - (h11*I1 + h12*V2)) < 1e-12 && abs(I2 - (h21*I1 + h22*V2)) < 1e-12

%%! Project idea: input resistance and current gain against the load
%ar: مشروع: نرسم مقاومة الدخل Zin = h11 − h12 h21 RL/(1 + h22 RL) والكسب I2/I1 = h21/(1 + h22 RL) عندما يتغير الحمل RL.
RLs = logspace(-1, 3, 200);
Zin = h11 - h12*h21*RLs ./ (1 + h22*RLs);
Ai = h21 ./ (1 + h22*RLs);
subplot(2, 1, 1); semilogx(RLs, Zin); grid on; ylabel('Z_{in} (\Omega)'); title('h parameters of a T network with a load')
subplot(2, 1, 2); semilogx(RLs, Ai); grid on; xlabel('R_L (\Omega)'); ylabel('I_2 / I_1');
