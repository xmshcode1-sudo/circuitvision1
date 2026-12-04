% Circuits 1 — Resistors in Series
%title: Series Resistors and Voltage Sharing
%ar-title: المقاومات على التوالي وتقسيم الجهد
%lesson: c1-resistive-1
%course: circuits-1

%% Step 1: Add the resistors in a row
%ar: سبع مقاومات وراء بعض على مسار واحد. المقاومة الكلية تساوي مجموعها كلها. نضعها في قائمة ونستخدم sum.
R = [2 3 5 10 4 6 5];                    % ohms: R1 to R7
total_resistance = sum(R);
fprintf('Total resistance = %g ohm\n', total_resistance)

%% Step 2: Find the current
%ar: المصدر 140 فولت. التيار = الجهد ÷ المقاومة الكلية. وفي المسار الواحد التيار نفسه يمر في المقاومات كلها، مثل سيارات في طريق واحد.
source_voltage = 140;                    % volts
current = source_voltage / total_resistance;
fprintf('Current = %g A\n', current)

%% Step 3: The voltage on each resistor
%ar: جهد كل مقاومة = التيار × مقاومتها. التيار واحد، فالمقاومة الأكبر تأخذ جهدًا أكبر. الضرب بنقطة يضرب كل مقاومة بالتيار.
voltages = current .* R;
disp(voltages)

%% Step 4: The voltages add up to the source
%ar: قانون كيرشوف للجهد (KVL): مجموع الجهود على المقاومات يساوي جهد المصدر. فالفرق بينهما صفر.
difference = sum(voltages) - source_voltage;
fprintf('sum of voltages - source = %g\n', difference)

%%! Project idea: which resistor takes the most voltage?
%ar: مشروع: نرسم جهد كل مقاومة. العمود الأطول هو المقاومة الأكبر (10 أوم)، لأن التيار واحد.
bar(voltages)
grid on
xlabel('resistor number')
ylabel('voltage (V)')
title('In series: same current, voltage proportional to R')
[biggest, place] = max(voltages);
fprintf('The largest voltage is %g V on R%d\n', biggest, place)
