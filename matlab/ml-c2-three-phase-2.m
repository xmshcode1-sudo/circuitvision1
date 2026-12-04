% Circuits 2 — Balanced Wye-Wye
%title: Analysis of the Balanced Wye-Wye Circuit (Examples 1 and 2)
%ar-title: تحليل دائرة نجمة-نجمة المتزنة (مثالان)
%lesson: c2-three-phase-2
%course: circuits-2

%% Step 1: Example 1, solve one phase only
%ar: الدائرة متزنة، فنحل طورًا واحدًا (a) فقط. المولد: جهد 120 فولت ومعاوقته 0.2 + j0.5 أوم. الخط 0.8 + j1.5 أوم. الحمل 39 + j28 أوم. التيار = الجهد ÷ مجموع المعاوقات.
%en: The circuit is balanced, so we solve one phase (a) only. The generator: 120 volts and its impedance 0.2 + j0.5 ohm. The line 0.8 + j1.5 ohm. The load 39 + j28 ohm. The current = the voltage ÷ the sum of the impedances.
to_degrees = @(z) angle(z) * 180 / pi;
Eg = 120;
Zg = 0.2 + 0.5j;
Zl = 0.8 + 1.5j;
ZL = 39 + 28j;
IaA = Eg / (Zg + Zl + ZL);
fprintf('IaA = %.2f A at %.2f degrees\n', abs(IaA), to_degrees(IaA))
%check: abs(abs(IaA) - 2.40) < 0.01 && abs(to_degrees(IaA) + 36.87) < 0.01

%% Step 2: The other two phases are shifted copies
%ar: التيارات الأخرى نفس المقدار بإزاحة −120° و +120°.
%en: The other currents have the same size with a shift of −120° and +120°.
IbB = IaA * exp(-1j * 2 * pi / 3);
IcC = IaA * exp(1j * 2 * pi / 3);
fprintf('IbB at %.2f degrees\n', to_degrees(IbB))
fprintf('IcC at %.2f degrees\n', to_degrees(IcC))
%check: abs(to_degrees(IbB) + 156.87) < 0.01 && abs(to_degrees(IcC) - 83.13) < 0.01

%% Step 3: The voltage at the load
%ar: جهد طور الحمل VAN = ZL × IaA. وجهد الخط عند الحمل VAB = جذر 3 × VAN مع إزاحة +30°.
%en: The phase voltage of the load VAN = ZL × IaA. And the line voltage at the load VAB = square root of 3 × VAN with a shift of +30°.
VAN = ZL * IaA;
VAB = sqrt(3) * exp(1j * pi / 6) * VAN;
fprintf('VAN = %.2f V at %.2f degrees\n', abs(VAN), to_degrees(VAN))
fprintf('VAB = %.2f V at %.2f degrees\n', abs(VAB), to_degrees(VAB))
%check: abs(abs(VAN) - 115.22) < 0.01 && abs(abs(VAB) - 199.58) < 0.01 && abs(to_degrees(VAB) - 28.81) < 0.01

%% Step 4: Example 2, start from a line voltage
%ar: هنا المعطى جهد الخط عند المصدر Vab = 110 × جذر 3 بزاوية −60°. جهد الطور Van = Vab ÷ (جذر 3 بزاوية 30°) = 110 بزاوية −90°. الخط 3 + j2 والحمل 37 + j28 أوم.
%en: Here the given is the line voltage at the source Vab = 110 × square root of 3 at angle −60°. The phase voltage Van = Vab ÷ (square root of 3 at angle 30°) = 110 at angle −90°. The line 3 + j2 and the load 37 + j28 ohm.
Vab = 110 * sqrt(3) * exp(-1j * 60 * pi / 180);
Van = Vab / (sqrt(3) * exp(1j * 30 * pi / 180));
fprintf('Van = %.1f V at %.1f degrees\n', abs(Van), to_degrees(Van))
%check: abs(abs(Van) - 110) < 1e-9 && abs(to_degrees(Van) + 90) < 1e-9

%% Step 5: Example 2, the current and the load voltage
%ar: التيار IaA = Van ÷ (الخط + الحمل). ثم جهد الحمل VAN = الحمل × التيار، وجهد الخط VAB.
%en: The current IaA = Van ÷ (the line + the load). Then the load voltage VAN = the load × the current, and the line voltage VAB.
IaA2 = Van / (3 + 2j + 37 + 28j);
VAN2 = (37 + 28j) * IaA2;
VAB2 = sqrt(3) * exp(1j * pi / 6) * VAN2;
fprintf('IaA = %.2f A at %.2f degrees\n', abs(IaA2), to_degrees(IaA2))
fprintf('VAN = %.2f V at %.2f degrees\n', abs(VAN2), to_degrees(VAN2))
fprintf('VAB = %.2f V at %.2f degrees\n', abs(VAB2), to_degrees(VAB2))
%check: abs(abs(IaA2) - 2.20) < 0.01 && abs(to_degrees(IaA2) + 126.87) < 0.01 && abs(abs(VAN2) - 102.08) < 0.01 && abs(abs(VAB2) - 176.81) < 0.01

%% Step 6: The neutral wire carries nothing
%ar: في الحمل المتزن مجموع التيارات الثلاثة صفر، فلا يمر شيء في سلك الحياد. لذلك لا يتغير الحل لو حذفنا سلك الحياد.
%en: In a balanced load the sum of the three currents is zero, so nothing flows in the neutral wire. So the solution does not change if we remove the neutral wire.
Ia = 120 / (40 + 30j);
Ib = Ia * exp(-1j * 2 * pi / 3);
Ic = Ia * exp(1j * 2 * pi / 3);
fprintf('Ia + Ib + Ic = %.1e A\n', abs(Ia + Ib + Ic))
%check: abs(Ia + Ib + Ic) < 1e-9

%%! Project idea: the three currents as arrows
%ar: مشروع: نرسم تيارات الخط الثلاثة كأسهم من نقطة واحدة. الأسهم متساوية الطول وبين كل اثنين 120°.
%en: Project: we draw the three line currents as arrows from one point. The arrows have equal length and 120° between each two.
compass([Ia, Ib, Ic])
title('Balanced line currents: equal length, 120 degrees apart')
