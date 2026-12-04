% Circuits 1 — Thevenin and Norton Equivalents
%title: Thevenin Equivalent: voc and isc
%ar-title: مكافئ ثيفنن: جهد الدائرة المفتوحة وتيار القصر
%lesson: c1-techniques-9
%course: circuits-1

%% Step 1: The open-circuit voltage
%ar: مكافئ ثيفنن يستبدل أي دائرة بمصدر جهد واحد ومقاومة واحدة. أول رقم هو جهد ثيفنن VTh: الجهد بين الطرفين عندما لا نوصل شيئًا (دائرة مفتوحة).
%ar: من المحاضرة: (v1 − 25) ÷ 5 + v1 ÷ 20 − 3 = 0. نحمل الثوابت ونقسم فنجد VTh = v1.
%en: The Thevenin equivalent replaces any circuit with one voltage source and one resistor. The first number is the Thevenin voltage VTh: the voltage between the two terminals when nothing is connected (open circuit).
%en: From the lecture: (v1 − 25) ÷ 5 + v1 ÷ 20 − 3 = 0. We move the constants and divide and find VTh = v1.
VTh = (25 / 5 + 3) / (1 / 5 + 1 / 20);
fprintf('VTh = %g V\n', VTh)
%check: abs(VTh - 32) < 1e-12

%% Step 2: The short-circuit current
%ar: الرقم الثاني هو تيار القصر isc: نوصل سلكًا بين الطرفين. الآن تظهر المقاومة 4 أوم جنب الطرفين. نجد جهد العقدة v2 ثم التيار في السلك = v2 ÷ 4.
%en: The second number is the short-circuit current isc: we connect a wire between the two terminals. Now the 4 ohm resistor appears beside the terminals. We find the node voltage v2 then the current in the wire = v2 ÷ 4.
v2 = (25 / 5 + 3) / (1 / 5 + 1 / 20 + 1 / 4);
isc = v2 / 4;
fprintf('isc = %g A\n', isc)
%check: abs(isc - 4) < 1e-12

%% Step 3: The Thevenin resistance
%ar: مقاومة ثيفنن RTh = VTh ÷ isc. نفس المقاومة تصلح مع مكافئ نورتون: مصدر تيار isc جنب المقاومة RTh.
%en: The Thevenin resistance RTh = VTh ÷ isc. The same resistance works with the Norton equivalent: a current source isc beside the resistor RTh.
RTh = VTh / isc;
fprintf('RTh = %g ohm\n', RTh)
fprintf('Norton: %g A beside %g ohm\n', isc, RTh)
%check: abs(RTh - 8) < 1e-12

%% Step 4: Example 4.10, the open-circuit voltage
%ar: مثال 4.10: الدائرة فيها مصادر تابعة. جهد الدائرة المفتوحة VTh = −500 × i، والتيار i = (5 − 3 VTh) ÷ 2000. نعوّض فنجد VTh = −5 فولت.
%en: Example 4.10: the circuit has dependent sources. The open-circuit voltage VTh = −500 × i, and the current i = (5 − 3 VTh) ÷ 2000. We substitute and find VTh = −5 volts.
VTh2 = (-500 * 5 / 2000) / (1 - 500 * 3 / 2000);
fprintf('VTh = %g V\n', VTh2)
%check: abs(VTh2 + 5) < 1e-12

%% Step 5: Example 4.10, short circuit and RTh
%ar: عند القصر يصير VTh = 0 فيكون التيار i = 5 ÷ 2000. وتيار القصر isc = −20 × i. ثم RTh = VTh ÷ isc = 100 أوم.
%en: With the short circuit VTh = 0 so the current i = 5 ÷ 2000. And the short-circuit current isc = −20 × i. Then RTh = VTh ÷ isc = 100 ohm.
isc2 = -20 * 5 / 2000;
RTh2 = VTh2 / isc2;
fprintf('isc = %g mA\n', isc2 * 1000)
fprintf('RTh = %g ohm\n', RTh2)
%check: abs(isc2 + 0.05) < 1e-12 && abs(RTh2 - 100) < 1e-9

%%! Project idea: the load line
%ar: مشروع: نوصل حملًا R بالمكافئ، فيكون التيار = VTh ÷ (RTh + R). نرسم جهد الحمل مقابل تياره لعدة قيم R: خط مستقيم من جهد الدائرة المفتوحة إلى تيار القصر.
%en: Project: we connect a load R to the equivalent, so the current = VTh ÷ (RTh + R). We draw the load voltage against its current for many values of R: a straight line from the open-circuit voltage to the short-circuit current.
R = logspace(-1, 3, 100);
load_current = VTh ./ (RTh + R);
load_voltage = load_current .* R;
plot(load_current, load_voltage)
grid on
xlabel('load current (A)')
ylabel('load voltage (V)')
title('The Thevenin line: from v_{oc} = 32 V to i_{sc} = 4 A')
