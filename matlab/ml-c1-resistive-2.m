% Circuits 1 — Series-Parallel Simplification
%title: Series-Parallel Simplification (Example 3.1)
%ar-title: التبسيط بالتوالي والتوازي (مثال 3.1)
%lesson: c1-resistive-2
%course: circuits-1

%% Step 1: Add the two in a row
%ar: مثال 3.1: المصدر 120 فولت. المقاومتان 3 و 6 وراء بعض، فنجمعهما ونحصل على مقاومة واحدة 9 أوم.
%en: Example 3.1: the source is 120 volts. The resistors 3 and 6 are one after the other, so we add them and get one resistor of 9 ohm.
in_a_row = 3 + 6;
fprintf('3 and 6 in a row = %g ohm\n', in_a_row)
%check: in_a_row == 9

%% Step 2: The two side by side
%ar: المقاومة 9 والمقاومة 18 جنب بعض. لمقاومتين جنب بعض: المكافئة = حاصل الضرب ÷ المجموع. نصنع آلة صغيرة اسمها side_by_side لتفعل هذا.
%en: The 9 ohm and the 18 ohm resistors are side by side. For two resistors side by side: the equivalent = the product ÷ the sum. We make a small machine called side_by_side that does this.
side_by_side = @(a, b) a * b / (a + b);
parallel_part = side_by_side(18, in_a_row);
fprintf('9 and 18 side by side = %g ohm\n', parallel_part)
%check: parallel_part == 6

%% Step 3: Add the last resistor
%ar: المقاومة 4 أوم وراء الجزء الذي وجدناه. نجمعهما فنحصل على المقاومة الكلية التي يراها المصدر: 10 أوم.
%en: The 4 ohm resistor is in a row with the part we found. We add them and get the total resistance that the source sees: 10 ohm.
total_resistance = 4 + parallel_part;
fprintf('Total resistance = %g ohm\n', total_resistance)
%check: total_resistance == 10

%% Step 4: Go back and find every current and voltage
%ar: تيار المصدر = 120 ÷ 10 = 12 أمبير. الجهد على الجزء الجانبي v1 = التيار × 6. ثم تيار كل فرع = v1 ÷ مقاومته.
%en: The source current = 120 ÷ 10 = 12 amps. The voltage on the side-by-side part v1 = the current × 6. Then the current of each branch = v1 ÷ its resistance.
source_current = 120 / total_resistance;
v1 = source_current * parallel_part;
i1 = v1 / 18;
i2 = v1 / in_a_row;
fprintf('source current = %g A, v1 = %g V\n', source_current, v1)
fprintf('i1 = %g A, i2 = %g A\n', i1, i2)
%check: source_current == 12 && v1 == 72 && i1 == 4 && i2 == 8

%% Step 5: Check with another method
%ar: للتأكد نحل بطريقة العقدة. نكتب مجموع التيارات الخارجة من العقدة v1 يساوي صفرًا: (v1 − 120) ÷ 4 + v1 ÷ 18 + v1 ÷ 9 = 0.
%ar: نجد v1 فنحصل على 72 فولت مرة ثانية.
%en: To make sure we solve with the node method. We write that the sum of the currents leaving the node v1 is zero: (v1 − 120) ÷ 4 + v1 ÷ 18 + v1 ÷ 9 = 0.
%en: We find v1 and get 72 volts again.
v1_node = (120 / 4) / (1 / 4 + 1 / 18 + 1 / 9);
fprintf('v1 from the node method = %g V\n', v1_node)
%check: abs(v1_node - 72) < 1e-12

%%! Project idea: add resistors side by side
%ar: مشروع: نضيف مقاومات 100 أوم جنب بعض واحدة بعد واحدة. كل فرع جديد يفتح طريقًا جديدًا للتيار فتنقص المقاومة الكلية: 100 ÷ n.
%en: Project: we add 100 ohm resistors side by side one after another. Each new branch opens a new road for the current, so the total resistance falls: 100 ÷ n.
n = 1:10;
total = 1 ./ (n / 100);                  % n equal resistors of 100 ohm side by side
plot(n, total, '-o')
grid on
xlabel('number of 100 \Omega resistors side by side')
ylabel('total resistance (\Omega)')
title('Side by side: the total always falls')
%check: abs(total(4) - 25) < 1e-12
