% Circuits 1 — Admittance and Delta-to-Wye with Impedances
%title: Admittances in Parallel (Example 9.7) and Delta-to-Wye (Example 9.8)
%ar-title: المسامحات على التوازي (مثال 9.7) ودلتا إلى واي (مثال 9.8)
%lesson: c1-sinusoidal-5
%course: circuits-1

%% Step 1: Admittance is the inverse of impedance
%ar: مثال 9.7: ثلاثة فروع جنب بعض يغذيها مصدر تيار 8∠0° أمبير: مقاومة 10 أوم، وفرع 6 + j8، ومكثف −j5. المسامحة Y هي مقلوب الممانعة: 1 ÷ Z. وعند التوازي تُجمع المسامحات.
%en: Example 9.7: three branches side by side fed by a current source 8∠0° amps: a 10 ohm resistor, a branch 6 + j8, and a capacitor −j5. The admittance Y is the inverse of the impedance: 1 ÷ Z. In parallel the admittances are added.
branches = [10, 6 + 8j, -5j];            % impedances in ohm
Y_each = 1 ./ branches;
disp(Y_each)
%check: abs(Y_each(1) - 0.1) < 1e-12

%% Step 2: The total admittance and the voltage
%ar: نجمع المسامحات الثلاث بـ sum. الجهد على الفروع كلها = تيار المصدر ÷ المسامحة الكلية.
%en: We add the three admittances with sum. The voltage across all the branches = the source current ÷ the total admittance.
Y = sum(Y_each);
V = 8 / Y;
fprintf('Y = %g %+gj S\n', real(Y), imag(Y))
fprintf('V = %g V at %.2f degrees\n', abs(V), angle(V) * 180 / pi)
%check: abs(Y - (0.16 + 0.12j)) < 1e-12 && abs(abs(V) - 40) < 1e-9

%% Step 3: The current of every branch
%ar: الجهد واحد على الفروع كلها، فتيار كل فرع = V ÷ ممانعته. التيار الثالث أكبرها 8 أمبير، والأول والثاني 4 أمبير لكل منهما.
%en: The voltage is the same across all the branches, so the current of each branch = V ÷ its impedance. The third current is the biggest, 8 amps, and the first and second are 4 amps each.
branch_currents = V ./ branches;
for k = 1:3
    fprintf('I%d = %g A at %.2f degrees\n', k, abs(branch_currents(k)), angle(branch_currents(k)) * 180 / pi)
end
%check: abs(abs(branch_currents(3)) - 8) < 1e-9

%% Step 4: A delta of impedances (Example 9.8)
%ar: مثال 9.8: دلتا من ثلاث ممانعات: 10 و 20 + j60 و −j20. نجمعها لنحصل على 30 + j40. ثم نحولها إلى واي: كل ممانعة = حاصل ضرب المجاورتين ÷ المجموع.
%en: Example 9.8: a delta of three impedances: 10, 20 + j60 and −j20. We add them to get 30 + j40. Then we turn it into a wye: each impedance = the product of the two next to it ÷ the total.
Zbc = 10;
Zbd = 20 + 60j;
Zcd = -20j;
delta_total = Zbc + Zbd + Zcd;
Z1 = Zbd * Zbc / delta_total;
Z2 = Zbc * Zcd / delta_total;
Z3 = Zbd * Zcd / delta_total;
fprintf('Z1 = %g %+gj\n', real(Z1), imag(Z1))
fprintf('Z2 = %g %+gj\n', real(Z2), imag(Z2))
fprintf('Z3 = %g %+gj\n', real(Z3), imag(Z3))
%check: abs(Z1 - (12 + 4j)) < 1e-9 && abs(Z2 - (-3.2 - 2.4j)) < 1e-9 && abs(Z3 - (8 - 24j)) < 1e-9

%% Step 5: The total impedance of the circuit
%ar: بعد التحويل نضيف كل واي إلى الفرع الذي بجانبه: فرعان جنب بعض، ثم Z3 وراءهما. الناتج 18 − j24.
%en: After the change we add each wye part to the branch beside it: two branches side by side, then Z3 in a row with them. The result is 18 − j24.
branch_b = -4j + Z1;
branch_c = 63.2 + 2.4j + Z2;
Z = branch_b * branch_c / (branch_b + branch_c) + Z3;
fprintf('Z = %g %+gj ohm\n', real(Z), imag(Z))
%check: abs(Z - (18 - 24j)) < 1e-9

%% Step 6: The source current
%ar: المصدر 120 فولت. التيار Io = 120 ÷ Z = 2.4 + j3.2 أمبير.
%en: The source is 120 volts. The current Io = 120 ÷ Z = 2.4 + j3.2 amps.
Io = 120 / Z;
fprintf('Io = %g %+gj A\n', real(Io), imag(Io))
%check: abs(Io - (2.4 + 3.2j)) < 1e-9

%%! Project idea: KCL in time
%ar: مشروع: نرسم التيارات الثلاثة ومجموعها مع الزمن. المجموع يساوي تيار المصدر 8 cos(200000t) في كل لحظة.
%en: Project: we draw the three currents and their sum against time. The sum equals the source current 8 cos(200000t) at every moment.
w = 2e5;
t = linspace(0, 2 * 2 * pi / w, 600);
to_time = @(P) abs(P) * cos(w * t + angle(P));
plot(t * 1e6, to_time(branch_currents(1)), t * 1e6, to_time(branch_currents(2)), t * 1e6, to_time(branch_currents(3)), t * 1e6, to_time(branch_currents(1)) + to_time(branch_currents(2)) + to_time(branch_currents(3)), 'k--')
grid on
xlabel('time (\mus)')
ylabel('current (A)')
legend('i_1', 'i_2', 'i_3', 'sum = i_s')
title('Example 9.7: KCL in time')
