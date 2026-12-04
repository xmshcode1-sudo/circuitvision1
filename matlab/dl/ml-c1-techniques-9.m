% Circuits 1 — Thevenin and Norton Equivalents
%title: Thevenin Equivalent: voc and isc
%ar-title: مكافئ ثيفنن: جهد الدائرة المفتوحة وتيار القصر
%lesson: c1-techniques-9
%course: circuits-1

%% Step 1: The open-circuit voltage
%ar: مكافئ ثيفنن يستبدل أي دائرة بمصدر جهد واحد ومقاومة واحدة. أول رقم هو جهد ثيفنن VTh: الجهد بين الطرفين عندما لا نوصل شيئًا (دائرة مفتوحة).
%ar: من المحاضرة: (v1 − 25) ÷ 5 + v1 ÷ 20 − 3 = 0. نحمل الثوابت ونقسم فنجد VTh = v1.
VTh = (25 / 5 + 3) / (1 / 5 + 1 / 20);
fprintf('VTh = %g V\n', VTh)

%% Step 2: The short-circuit current
%ar: الرقم الثاني هو تيار القصر isc: نوصل سلكًا بين الطرفين. الآن تظهر المقاومة 4 أوم جنب الطرفين. نجد جهد العقدة v2 ثم التيار في السلك = v2 ÷ 4.
v2 = (25 / 5 + 3) / (1 / 5 + 1 / 20 + 1 / 4);
isc = v2 / 4;
fprintf('isc = %g A\n', isc)

%% Step 3: The Thevenin resistance
%ar: مقاومة ثيفنن RTh = VTh ÷ isc. نفس المقاومة تصلح مع مكافئ نورتون: مصدر تيار isc جنب المقاومة RTh.
RTh = VTh / isc;
fprintf('RTh = %g ohm\n', RTh)
fprintf('Norton: %g A beside %g ohm\n', isc, RTh)

%% Step 4: Example 4.10, the open-circuit voltage
%ar: مثال 4.10: الدائرة فيها مصادر تابعة. جهد الدائرة المفتوحة VTh = −500 × i، والتيار i = (5 − 3 VTh) ÷ 2000. نعوّض فنجد VTh = −5 فولت.
VTh2 = (-500 * 5 / 2000) / (1 - 500 * 3 / 2000);
fprintf('VTh = %g V\n', VTh2)

%% Step 5: Example 4.10, short circuit and RTh
%ar: عند القصر يصير VTh = 0 فيكون التيار i = 5 ÷ 2000. وتيار القصر isc = −20 × i. ثم RTh = VTh ÷ isc = 100 أوم.
isc2 = -20 * 5 / 2000;
RTh2 = VTh2 / isc2;
fprintf('isc = %g mA\n', isc2 * 1000)
fprintf('RTh = %g ohm\n', RTh2)

%%! Project idea: the load line
%ar: مشروع: نوصل حملًا R بالمكافئ، فيكون التيار = VTh ÷ (RTh + R). نرسم جهد الحمل مقابل تياره لعدة قيم R: خط مستقيم من جهد الدائرة المفتوحة إلى تيار القصر.
R = logspace(-1, 3, 100);
load_current = VTh ./ (RTh + R);
load_voltage = load_current .* R;
plot(load_current, load_voltage)
grid on
xlabel('load current (A)')
ylabel('load voltage (V)')
title('The Thevenin line: from v_{oc} = 32 V to i_{sc} = 4 A')
