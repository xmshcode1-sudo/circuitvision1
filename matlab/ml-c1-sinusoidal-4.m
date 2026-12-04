% Circuits 1 — KVL with Phasors
%title: KVL with Phasors (Example 9.6)
%ar-title: KVL بالفيزورات (مثال 9.6)
%lesson: c1-sinusoidal-4
%course: circuits-1

%% Step 1: The impedance of each part
%ar: مثال 9.6: مقاومة 90 أوم وملف 32 ميلي هنري ومكثف 5 ميكروفاراد وراء بعض، والمصدر 750∠30° عند ω = 5000. نحسب ممانعة كل جزء.
%en: Example 9.6: a 90 ohm resistor, a 32 millihenry coil and a 5 microfarad capacitor in a row, and the source is 750∠30° at ω = 5000. We find the impedance of each part.
w = 5000;                                % rad/s
Z_resistor = 90;
Z_coil = 1j * w * 32e-3;
Z_capacitor = 1 / (1j * w * 5e-6);
fprintf('resistor = %g ohm\n', Z_resistor)
fprintf('coil = %+gj ohm\n', imag(Z_coil))
fprintf('capacitor = %+gj ohm\n', imag(Z_capacitor))
%check: abs(Z_coil - 160j) < 1e-9 && abs(Z_capacitor + 40j) < 1e-9

%% Step 2: The total impedance
%ar: الأجزاء الثلاثة وراء بعض، فنجمع ممانعاتها. الجزء التخيلي الموجب للملف ينقص منه السالب للمكثف.
%en: The three parts are in a row, so we add their impedances. The positive imaginary part of the coil is reduced by the negative one of the capacitor.
Z = Z_resistor + Z_coil + Z_capacitor;
fprintf('Z = %g %+gj ohm\n', real(Z), imag(Z))
fprintf('that is %g ohm at %.2f degrees\n', abs(Z), angle(Z) * 180 / pi)
%check: abs(Z - (90 + 120j)) < 1e-9

%% Step 3: The current
%ar: التيار = جهد المصدر ÷ الممانعة الكلية. نكتب المصدر فيزورًا: 750 بزاوية 30 درجة. فنحصل على 5 أمبير بزاوية −23.13 درجة.
%en: The current = the source voltage ÷ the total impedance. We write the source as a phasor: 750 at an angle of 30 degrees. We get 5 amps at an angle of −23.13 degrees.
Vs = 750 * exp(1j * 30 * pi / 180);
I = Vs / Z;
fprintf('I = %g A at %.2f degrees\n', abs(I), angle(I) * 180 / pi)
%check: abs(abs(I) - 5) < 1e-12 && abs(angle(I) * 180 / pi + 23.13) < 0.01

%% Step 4: KVL works with phasors, not with sizes
%ar: نحسب جهد كل جزء. مجموع الفيزورات يساوي جهد المصدر 750 بالضبط. لكن مجموع الأطوال وحدها 1450، لأن الجهود ليست في نفس الاتجاه.
%en: We find the voltage of each part. The sum of the phasors equals the source voltage 750 exactly. But the sum of the lengths alone is 1450, because the voltages do not point the same way.
VR = Z_resistor * I;
VL = Z_coil * I;
VC = Z_capacitor * I;
fprintf('sum of the lengths = %.1f V\n', abs(VR) + abs(VL) + abs(VC))
fprintf('length of the sum = %.1f V\n', abs(VR + VL + VC))
%check: abs(VR + VL + VC - Vs) < 1e-9 && abs(abs(VR) + abs(VL) + abs(VC) - 1450) < 1e-6

%%! Project idea: KVL in time
%ar: مشروع: نرسم جهود الأجزاء الثلاثة ومجموعها مع الزمن. المجموع يطابق جهد المصدر في كل لحظة.
%en: Project: we draw the voltages of the three parts and their sum against time. The sum matches the source voltage at every moment.
t = linspace(0, 2 * 2 * pi / w, 600);
to_time = @(P) abs(P) * cos(w * t + angle(P));     % phasor to wave
plot(t * 1000, to_time(VR), t * 1000, to_time(VL), t * 1000, to_time(VC), t * 1000, to_time(VR) + to_time(VL) + to_time(VC), 'k--')
grid on
xlabel('time (ms)')
ylabel('voltage (V)')
legend('v_R', 'v_L', 'v_C', 'sum = v_s')
title('Example 9.6: KVL in time')
