% Circuits 2 — Two-Port, y Parameters
%title: Admittance (y) Parameters of a Pi Network
%ar-title: معاملات المسامحة y لشبكة π
%lesson: c2-two-port-2
%course: circuits-2

%% Step 1: The y parameters of a Pi network
%ar: معاملات y تربط التيارات بالجهود: I = Y × V. شبكة π: 4 أوم عند المنفذ 1، و 2 أوم بين المنفذين، و 8 أوم عند المنفذ 2. نستعمل المسامحة Y = 1 ÷ R. إذا قصرنا المنفذ 2 نجد y11 و y21، وإذا قصرنا المنفذ 1 نجد y22 و y12.
Ya = 1 / 4;
Yb = 1 / 2;
Yc = 1 / 8;
y11 = Ya + Yb;
y22 = Yc + Yb;
y12 = -Yb;
y21 = -Yb;
Y = [y11 y12; y21 y22];
disp(Y)

%% Step 2: Check by node equations
%ar: نتحقق: نضع 1 فولت على المنفذ 1 و 0 على المنفذ 2، ونحسب التيارين بمعادلات العقد. العمود الأول من Y يجب أن يظهر.
V = [1; 0];
Y_nodes = [Ya + Yb, -Yb; -Yb, Yc + Yb];
I = Y_nodes * V;
fprintf('with V1 = 1 V and V2 = 0 : I1 = %.4f A, I2 = %.4f A\n', I(1), I(2))

%% Step 3: From y to z
%ar: V = Z × I و I = Y × V، فـ Z هو معكوس Y. الدالة inv تحسب المعكوس. نرى أن z12 = z21 (الشبكة متبادلة).
Z = inv(Y);
fprintf('z11 = %.4f, z12 = %.4f, z21 = %.4f, z22 = %.4f ohm\n', Z(1, 1), Z(1, 2), Z(2, 1), Z(2, 2))

%%! Project idea: a capacitor between the ports
%ar: مشروع: نستبدل الـ 2 أوم بين المنفذين بمكثف 0.1 فاراد، ونرسم |y21| و |y11| مع التردد. الشبكة تمرر الترددات العالية أكثر.
w = logspace(-1, 2, 300);
C = 0.1;
y21_w = -(1j * w * C);
y11_w = Ya + 1j * w * C;
loglog(w, abs(y21_w), w, abs(y11_w))
grid on
xlabel('\omega (rad/s)')
ylabel('|y| (S)')
legend('|y_{21}|', '|y_{11}|')
title('Pi network with a capacitor between the ports')
