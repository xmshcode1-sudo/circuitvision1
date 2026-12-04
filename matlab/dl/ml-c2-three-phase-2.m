% Circuits 2 — Balanced Wye-Wye
%title: Analysis of the Balanced Wye-Wye Circuit (Examples 1 and 2)
%ar-title: تحليل دائرة نجمة-نجمة المتزنة (مثالان)
%lesson: c2-three-phase-2
%course: circuits-2

%% Step 1: Example 1, solve one phase only
%ar: الدائرة متزنة، فنحل طورًا واحدًا (a) فقط. المولد: جهد 120 فولت ومعاوقته 0.2 + j0.5 أوم. الخط 0.8 + j1.5 أوم. الحمل 39 + j28 أوم. التيار = الجهد ÷ مجموع المعاوقات.
to_degrees = @(z) angle(z) * 180 / pi;
Eg = 120;
Zg = 0.2 + 0.5j;
Zl = 0.8 + 1.5j;
ZL = 39 + 28j;
IaA = Eg / (Zg + Zl + ZL);
fprintf('IaA = %.2f A at %.2f degrees\n', abs(IaA), to_degrees(IaA))

%% Step 2: The other two phases are shifted copies
%ar: التيارات الأخرى نفس المقدار بإزاحة −120° و +120°.
IbB = IaA * exp(-1j * 2 * pi / 3);
IcC = IaA * exp(1j * 2 * pi / 3);
fprintf('IbB at %.2f degrees\n', to_degrees(IbB))
fprintf('IcC at %.2f degrees\n', to_degrees(IcC))

%% Step 3: The voltage at the load
%ar: جهد طور الحمل VAN = ZL × IaA. وجهد الخط عند الحمل VAB = جذر 3 × VAN مع إزاحة +30°.
VAN = ZL * IaA;
VAB = sqrt(3) * exp(1j * pi / 6) * VAN;
fprintf('VAN = %.2f V at %.2f degrees\n', abs(VAN), to_degrees(VAN))
fprintf('VAB = %.2f V at %.2f degrees\n', abs(VAB), to_degrees(VAB))

%% Step 4: Example 2, start from a line voltage
%ar: هنا المعطى جهد الخط عند المصدر Vab = 110 × جذر 3 بزاوية −60°. جهد الطور Van = Vab ÷ (جذر 3 بزاوية 30°) = 110 بزاوية −90°. الخط 3 + j2 والحمل 37 + j28 أوم.
Vab = 110 * sqrt(3) * exp(-1j * 60 * pi / 180);
Van = Vab / (sqrt(3) * exp(1j * 30 * pi / 180));
fprintf('Van = %.1f V at %.1f degrees\n', abs(Van), to_degrees(Van))

%% Step 5: Example 2, the current and the load voltage
%ar: التيار IaA = Van ÷ (الخط + الحمل). ثم جهد الحمل VAN = الحمل × التيار، وجهد الخط VAB.
IaA2 = Van / (3 + 2j + 37 + 28j);
VAN2 = (37 + 28j) * IaA2;
VAB2 = sqrt(3) * exp(1j * pi / 6) * VAN2;
fprintf('IaA = %.2f A at %.2f degrees\n', abs(IaA2), to_degrees(IaA2))
fprintf('VAN = %.2f V at %.2f degrees\n', abs(VAN2), to_degrees(VAN2))
fprintf('VAB = %.2f V at %.2f degrees\n', abs(VAB2), to_degrees(VAB2))

%% Step 6: The neutral wire carries nothing
%ar: في الحمل المتزن مجموع التيارات الثلاثة صفر، فلا يمر شيء في سلك الحياد. لذلك لا يتغير الحل لو حذفنا سلك الحياد.
Ia = 120 / (40 + 30j);
Ib = Ia * exp(-1j * 2 * pi / 3);
Ic = Ia * exp(1j * 2 * pi / 3);
fprintf('Ia + Ib + Ic = %.1e A\n', abs(Ia + Ib + Ic))

%%! Project idea: the three currents as arrows
%ar: مشروع: نرسم تيارات الخط الثلاثة كأسهم من نقطة واحدة. الأسهم متساوية الطول وبين كل اثنين 120°.
compass([Ia, Ib, Ic])
title('Balanced line currents: equal length, 120 degrees apart')
