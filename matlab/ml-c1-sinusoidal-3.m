% Circuits 1 — Impedance of the Inductor and the Capacitor
%title: Impedance of L and C (Assessments 9.3 and 9.4)
%ar-title: معاوقة الملف والمكثف (تمرينا 9.3 و 9.4)
%lesson: c1-sinusoidal-3
%course: circuits-1

%% Step 1: The coil's resistance to AC
%ar: تمرين 9.3: ملف 20 ميلي هنري يمر فيه تيار 10 cos(10000t + 30°) ميلي أمبير. الملف يقاوم التيار المتردد بمقدار XL = ω × L، وكلما زاد التردد زادت مقاومته.
%en: Assessment 9.3: a 20 millihenry coil carrying a current 10 cos(10000t + 30°) milliamps. The coil resists AC by the amount XL = ω × L, and the higher the frequency, the more it resists.
w = 1e4;                                 % rad/s
L = 20e-3;                               % henry
XL = w * L;
fprintf('XL = %g ohm\n', XL)
%check: abs(XL - 200) < 1e-9

%% Step 2: The coil's voltage
%ar: ممانعة الملف ZL = j × XL، أي رقم تخيلي موجب. جهد الملف = ZL × التيار. نكتب التيار فيزورًا: 10 ميلي أمبير بزاوية 30 درجة.
%en: The impedance of the coil ZL = j × XL, a positive imaginary number. The voltage of the coil = ZL × the current. We write the current as a phasor: 10 milliamps at an angle of 30 degrees.
I = 10e-3 * exp(1j * 30 * pi / 180);
ZL = 1j * w * L;
VL = ZL * I;
fprintf('VL = %g V at %g degrees\n', abs(VL), angle(VL) * 180 / pi)
%check: abs(abs(VL) - 2) < 1e-12 && abs(angle(VL) * 180 / pi - 120) < 1e-9

%% Step 3: The capacitor's resistance to AC
%ar: تمرين 9.4: مكثف 5 ميكروفاراد وجهده 30 cos(4000t + 25°) فولت. ممانعة المكثف ZC = 1 ÷ (jωC) وهي رقم تخيلي سالب. كلما زاد التردد قلّت مقاومته.
%en: Assessment 9.4: a 5 microfarad capacitor with a voltage 30 cos(4000t + 25°) volts. The impedance of the capacitor ZC = 1 ÷ (jωC) and it is a negative imaginary number. The higher the frequency, the less it resists.
w = 4000;
C = 5e-6;
ZC = 1 / (1j * w * C);
fprintf('XC = %g ohm\n', imag(ZC))
%check: abs(imag(ZC) + 50) < 1e-9

%% Step 4: The capacitor's current
%ar: التيار = الجهد ÷ الممانعة. نكتب الجهد فيزورًا: 30 فولت بزاوية 25 درجة. فنحصل على 0.6 أمبير بزاوية 115 درجة، أي أن تيار المكثف يتقدم على جهده بـ 90 درجة.
%en: The current = the voltage ÷ the impedance. We write the voltage as a phasor: 30 volts at an angle of 25 degrees. We get 0.6 amps at an angle of 115 degrees, so the capacitor current leads its voltage by 90 degrees.
V = 30 * exp(1j * 25 * pi / 180);
Ic = V / ZC;
fprintf('I = %g A at %g degrees\n', abs(Ic), angle(Ic) * 180 / pi)
%check: abs(abs(Ic) - 0.6) < 1e-12 && abs(angle(Ic) * 180 / pi - 115) < 1e-9

%%! Project idea: reactance against frequency
%ar: مشروع: نرسم مقاومة الملف والمكثف على كل التردادات. مقاومة الملف تزيد مع التردد، ومقاومة المكثف تنقص.
%en: Project: we draw the resistance of the coil and the capacitor at all frequencies. The resistance of the coil rises with frequency, and the resistance of the capacitor falls.
w = logspace(2, 6, 300);
loglog(w, w * 20e-3, w, 1 ./ (w * 5e-6))
grid on
xlabel('\omega (rad/s)')
ylabel('|X| (\Omega)')
legend('20 mH', '5 \muF')
title('The coil rises, the capacitor falls')
