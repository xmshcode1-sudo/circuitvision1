% Circuits 1 — Impedance of the Inductor and the Capacitor
%title: Impedance of L and C (Assessments 9.3 and 9.4)
%ar-title: معاوقة الملف والمكثف (تمرينا 9.3 و 9.4)
%lesson: c1-sinusoidal-3
%course: circuits-1

%% Step 1: The coil's resistance to AC
%ar: تمرين 9.3: ملف 20 ميلي هنري يمر فيه تيار 10 cos(10000t + 30°) ميلي أمبير. الملف يقاوم التيار المتردد بمقدار XL = ω × L، وكلما زاد التردد زادت مقاومته.
w = 1e4;                                 % rad/s
L = 20e-3;                               % henry
XL = w * L;
fprintf('XL = %g ohm\n', XL)

%% Step 2: The coil's voltage
%ar: ممانعة الملف ZL = j × XL، أي رقم تخيلي موجب. جهد الملف = ZL × التيار. نكتب التيار فيزورًا: 10 ميلي أمبير بزاوية 30 درجة.
I = 10e-3 * exp(1j * 30 * pi / 180);
ZL = 1j * w * L;
VL = ZL * I;
fprintf('VL = %g V at %g degrees\n', abs(VL), angle(VL) * 180 / pi)

%% Step 3: The capacitor's resistance to AC
%ar: تمرين 9.4: مكثف 5 ميكروفاراد وجهده 30 cos(4000t + 25°) فولت. ممانعة المكثف ZC = 1 ÷ (jωC) وهي رقم تخيلي سالب. كلما زاد التردد قلّت مقاومته.
w = 4000;
C = 5e-6;
ZC = 1 / (1j * w * C);
fprintf('XC = %g ohm\n', imag(ZC))

%% Step 4: The capacitor's current
%ar: التيار = الجهد ÷ الممانعة. نكتب الجهد فيزورًا: 30 فولت بزاوية 25 درجة. فنحصل على 0.6 أمبير بزاوية 115 درجة، أي أن تيار المكثف يتقدم على جهده بـ 90 درجة.
V = 30 * exp(1j * 25 * pi / 180);
Ic = V / ZC;
fprintf('I = %g A at %g degrees\n', abs(Ic), angle(Ic) * 180 / pi)

%%! Project idea: reactance against frequency
%ar: مشروع: نرسم مقاومة الملف والمكثف على كل التردادات. مقاومة الملف تزيد مع التردد، ومقاومة المكثف تنقص.
w = logspace(2, 6, 300);
loglog(w, w * 20e-3, w, 1 ./ (w * 5e-6))
grid on
xlabel('\omega (rad/s)')
ylabel('|X| (\Omega)')
legend('20 mH', '5 \muF')
title('The coil rises, the capacitor falls')
