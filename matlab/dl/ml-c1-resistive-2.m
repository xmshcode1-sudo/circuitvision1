% Circuits 1 — Series-Parallel Simplification
%title: Series-Parallel Simplification (Example 3.1)
%ar-title: التبسيط بالتوالي والتوازي (مثال 3.1)
%lesson: c1-resistive-2
%course: circuits-1

%% Step 1: Add the two in a row
%ar: مثال 3.1: المصدر 120 فولت. المقاومتان 3 و 6 وراء بعض، فنجمعهما ونحصل على مقاومة واحدة 9 أوم.
in_a_row = 3 + 6;
fprintf('3 and 6 in a row = %g ohm\n', in_a_row)

%% Step 2: The two side by side
%ar: المقاومة 9 والمقاومة 18 جنب بعض. لمقاومتين جنب بعض: المكافئة = حاصل الضرب ÷ المجموع. نصنع آلة صغيرة اسمها side_by_side لتفعل هذا.
side_by_side = @(a, b) a * b / (a + b);
parallel_part = side_by_side(18, in_a_row);
fprintf('9 and 18 side by side = %g ohm\n', parallel_part)

%% Step 3: Add the last resistor
%ar: المقاومة 4 أوم وراء الجزء الذي وجدناه. نجمعهما فنحصل على المقاومة الكلية التي يراها المصدر: 10 أوم.
total_resistance = 4 + parallel_part;
fprintf('Total resistance = %g ohm\n', total_resistance)

%% Step 4: Go back and find every current and voltage
%ar: تيار المصدر = 120 ÷ 10 = 12 أمبير. الجهد على الجزء الجانبي v1 = التيار × 6. ثم تيار كل فرع = v1 ÷ مقاومته.
source_current = 120 / total_resistance;
v1 = source_current * parallel_part;
i1 = v1 / 18;
i2 = v1 / in_a_row;
fprintf('source current = %g A, v1 = %g V\n', source_current, v1)
fprintf('i1 = %g A, i2 = %g A\n', i1, i2)

%% Step 5: Check with another method
%ar: للتأكد نحل بطريقة العقدة. نكتب مجموع التيارات الخارجة من العقدة v1 يساوي صفرًا: (v1 − 120) ÷ 4 + v1 ÷ 18 + v1 ÷ 9 = 0.
%ar: نجد v1 فنحصل على 72 فولت مرة ثانية.
v1_node = (120 / 4) / (1 / 4 + 1 / 18 + 1 / 9);
fprintf('v1 from the node method = %g V\n', v1_node)

%%! Project idea: add resistors side by side
%ar: مشروع: نضيف مقاومات 100 أوم جنب بعض واحدة بعد واحدة. كل فرع جديد يفتح طريقًا جديدًا للتيار فتنقص المقاومة الكلية: 100 ÷ n.
n = 1:10;
total = 1 ./ (n / 100);                  % n equal resistors of 100 ohm side by side
plot(n, total, '-o')
grid on
xlabel('number of 100 \Omega resistors side by side')
ylabel('total resistance (\Omega)')
title('Side by side: the total always falls')
