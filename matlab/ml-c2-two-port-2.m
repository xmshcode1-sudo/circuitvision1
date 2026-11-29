% Circuits 2 — Admittance (y) Parameters
%title: Admittance (y) Parameters of a Pi Network
%ar-title: معاملات المسامحة y لشبكة π
%lesson: c2-two-port-2
%course: circuits-2

%% The y parameters of a Pi network
%ar: شبكة π: 4 Ω عند المنفذ 1 و 2 Ω بين المنفذين و 8 Ω عند المنفذ 2. نقصر المنفذ 2 (V2 = 0) فنجد y11 و y21، ثم نقصر المنفذ 1 فنجد y22 و y12.
Ya = 1/4; Yb = 1/2; Yc = 1/8;
y11 = Ya + Yb; y22 = Yc + Yb; y12 = -Yb; y21 = -Yb;
Y = [y11 y12; y21 y22];
disp(Y)
%check: abs(Y - [0.75 -0.5; -0.5 0.625]) < 1e-12

%% Check by nodal analysis
%ar: نتحقق من y بتطبيق مصدر جهد على كل منفذ وحل التيارات: العمود الأول من Y هو التيارات (I1, I2) عندما V1 = 1 V و V2 = 0.
V = [1; 0];
Ynode = [Ya + Yb, -Yb; -Yb, Yc + Yb];
I = Ynode * V;
fprintf('with V1 = 1 V and V2 = 0: I1 = %.4f A, I2 = %.4f A\n', I(1), I(2))
%check: abs(I - Y(:, 1)) < 1e-12

%% From y to z
%ar: z = y⁻¹ لأن V = Z I و I = Y V. نحوّل ونتحقق أن z12 = z21 (الشبكة متبادلة) وأن Y Z = I.
Z = inv(Y);
fprintf('z11 = %.4f, z12 = %.4f, z21 = %.4f, z22 = %.4f ohm\n', Z(1,1), Z(1,2), Z(2,1), Z(2,2))
%check: abs(Z(1,2) - Z(2,1)) < 1e-12 && norm(Y*Z - eye(2)) < 1e-12

%%! Project idea: the same Pi network at several frequencies
%ar: مشروع: نبدّل 2 Ω بين المنفذين بمكثف 0.1 F ونحسب |y21(jω)| مع التردد: دالة النقل المتبادلة تصير مرشحًا يمرر الترددات العالية.
w = logspace(-1, 2, 300); C = 0.1;
y21w = -(1j*w*C);
y11w = Ya + 1j*w*C;
loglog(w, abs(y21w), w, abs(y11w)); grid on
xlabel('\omega (rad/s)'); ylabel('|y| (S)'); legend('|y_{21}|', '|y_{11}|'); title('Pi network with a capacitor between the ports')
