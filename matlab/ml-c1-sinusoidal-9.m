% Circuits 1 — Phasor Diagrams
%title: Drawing Phasor Diagrams
%ar-title: رسم المخطط الفازوري
%lesson: c1-sinusoidal-9
%course: circuits-1

%% Step 1: The numbers of an RL circuit
%ar: دائرة فيها مقاومة 6 أوم وملف ممانعته j8 وراء بعض، والمصدر 100 فولت بزاوية صفر. الممانعة الكلية Z = 6 + j8. التيار = V ÷ Z.
%en: A circuit with a 6 ohm resistor and a coil with impedance j8 in a row, and the source is 100 volts at an angle of zero. The total impedance Z = 6 + j8. The current = V ÷ Z.
V = 100;                                 % volts
Z = 6 + 8j;                              % ohms
I = V / Z;
fprintf('I = %.2f A at %.2f degrees\n', abs(I), angle(I) * 180 / pi)
%check: abs(abs(I) - 10) < 1e-9 && abs(angle(I) * 180 / pi + 53.13) < 0.01

%% Step 2: The voltage of each part
%ar: جهد المقاومة VR = 6 × I، وجهد الملف VL = j8 × I. الملف يتقدم على المقاومة بزاوية 90 درجة. الحجمان 60 و 80، ومجموعهما كفيزورات 100.
%en: The voltage of the resistor VR = 6 × I, and the voltage of the coil VL = j8 × I. The coil leads the resistor by an angle of 90 degrees. The sizes are 60 and 80, and their sum as phasors is 100.
VR = 6 * I;
VL = 8j * I;
fprintf('VR = %.2f V at %.2f degrees\n', abs(VR), angle(VR) * 180 / pi)
fprintf('VL = %.2f V at %.2f degrees\n', abs(VL), angle(VL) * 180 / pi)
%check: abs(abs(VR) - 60) < 1e-9 && abs(abs(VL) - 80) < 1e-9 && abs(VR + VL - V) < 1e-9

%% Step 3: Draw the arrows
%ar: نرسم كل فيزور سهمًا يبدأ من الأصل. الخطوة المهمة أن سهم VL يبدأ من رأس VR، فيظهر أن VR + VL = V مثلثًا قائمًا. (ضربنا التيار في 5 ليظهر بحجم مناسب.)
%ar: التيار متأخر عن الجهد، فالدائرة حثية.
%en: We draw each phasor as an arrow starting from the origin. The important step is that the arrow of VL starts from the tip of VR, so it shows that VR + VL = V as a right triangle. (We multiplied the current by 5 so it looks a suitable size.)
%en: The current lags the voltage, so the circuit is inductive.
plot([0 real(V)], [0 imag(V)], 'k', 'LineWidth', 2)
hold on
plot([0 real(VR)], [0 imag(VR)], 'b', 'LineWidth', 2)
plot(real(VR) + [0 real(VL)], imag(VR) + [0 imag(VL)], 'r', 'LineWidth', 2)
plot([0 real(I)] * 5, [0 imag(I)] * 5, 'g--', 'LineWidth', 2)
hold off
axis equal
grid on
xlabel('real part')
ylabel('imaginary part')
legend('V', 'V_R', 'V_L', '5 I')
title('Phasor diagram of the RL circuit')

%%! Project idea: a phasor that rotates
%ar: مشروع ممتع: الفيزور يدور بسرعة ω، وظله على المحور الأفقي هو الموجة الجيبية. هنا نرسم ثلاث لقطات من الدوران: 0 و 60 و 120 درجة.
%en: A fun project: the phasor rotates with the speed ω, and its shadow on the horizontal axis is the sine wave. Here we draw three snapshots of the rotation: 0, 60 and 120 degrees.
figure
for k = 1:3
    angle_now = (k - 1) * pi / 3;
    arrow = 10 * exp(1j * angle_now);
    subplot(1, 3, k)
    plot([0 real(arrow)], [0 imag(arrow)], 'LineWidth', 2)
    axis([-11 11 -11 11])
    axis square
    grid on
    title(sprintf('wt = %d degrees', round(angle_now * 180 / pi)))
end
