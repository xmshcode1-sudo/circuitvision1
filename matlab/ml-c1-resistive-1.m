% Circuits 1 — Resistors in Series
%title: Series Resistors and Voltage Sharing
%ar-title: المقاومات على التوالي وتقسيم الجهد
%lesson: c1-resistive-1
%course: circuits-1

%% Step 1: Add the resistors in a row
%ar: سبع مقاومات وراء بعض على مسار واحد. المقاومة الكلية تساوي مجموعها كلها. نضعها في قائمة ونستخدم sum.
%en: Seven resistors one after the other on one path. The total resistance is the sum of all of them. We put them in a list and use sum.
R = [2 3 5 10 4 6 5];                    % ohms: R1 to R7
total_resistance = sum(R);
fprintf('Total resistance = %g ohm\n', total_resistance)
%check: total_resistance == 35

%% Step 2: Find the current
%ar: المصدر 140 فولت. التيار = الجهد ÷ المقاومة الكلية. وفي المسار الواحد التيار نفسه يمر في المقاومات كلها، مثل سيارات في طريق واحد.
%en: The source is 140 volts. The current = the voltage ÷ the total resistance. On a single path the same current passes through all the resistors, like cars on one road.
source_voltage = 140;                    % volts
current = source_voltage / total_resistance;
fprintf('Current = %g A\n', current)
%check: current == 4

%% Step 3: The voltage on each resistor
%ar: جهد كل مقاومة = التيار × مقاومتها. التيار واحد، فالمقاومة الأكبر تأخذ جهدًا أكبر. الضرب بنقطة يضرب كل مقاومة بالتيار.
%en: The voltage of each resistor = the current × its resistance. The current is the same, so the bigger resistor takes more voltage. The dot multiplication multiplies each resistor by the current.
voltages = current .* R;
disp(voltages)
%check: isequal(voltages, [8 12 20 40 16 24 20])

%% Step 4: The voltages add up to the source
%ar: قانون كيرشوف للجهد (KVL): مجموع الجهود على المقاومات يساوي جهد المصدر. فالفرق بينهما صفر.
%en: Kirchhoff's voltage law (KVL): the sum of the voltages on the resistors equals the source voltage. So the difference between them is zero.
difference = sum(voltages) - source_voltage;
fprintf('sum of voltages - source = %g\n', difference)
%check: difference == 0

%%! Project idea: which resistor takes the most voltage?
%ar: مشروع: نرسم جهد كل مقاومة. العمود الأطول هو المقاومة الأكبر (10 أوم)، لأن التيار واحد.
%en: Project: we draw the voltage of each resistor. The tallest bar is the biggest resistor (10 ohm), because the current is the same.
bar(voltages)
grid on
xlabel('resistor number')
ylabel('voltage (V)')
title('In series: same current, voltage proportional to R')
[biggest, place] = max(voltages);
fprintf('The largest voltage is %g V on R%d\n', biggest, place)
%check: place == 4
