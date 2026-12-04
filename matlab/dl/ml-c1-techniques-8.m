% Circuits 1 — Source Transformation
%title: Source Transformation, Proved Numerically (Example 4.8)
%ar-title: تحويل المصادر بالأرقام (مثال 4.8)
%lesson: c1-techniques-8
%course: circuits-1

%% Step 1: Turn a voltage source into a current source
%ar: مثال 4.8: مصدر جهد 40 فولت وراءه مقاومة 5 أوم يساوي مصدر تيار 40 ÷ 5 = 8 أمبير جنب نفس المقاومة. هذا التحويل لا يغيّر شيئًا في باقي الدائرة.
side_by_side = @(a, b) a * b / (a + b);
current_source = 40 / 5;
fprintf('current source = %g A\n', current_source)

%% Step 2: Join the resistors beside it, then go back
%ar: المقاومتان 20 و 5 جنب بعض: 4 أوم. نعيد مصدر التيار إلى مصدر جهد: الجهد = التيار × المقاومة = 8 × 4 = 32 فولت.
R1 = side_by_side(20, 5);
v1 = current_source * R1;
fprintf('R = %g ohm, voltage source = %g V\n', R1, v1)

%% Step 3: Add the resistors in a row
%ar: صار عندنا 32 فولت وراءه 4 و 6 و 10 أوم، أي 20 أوم. نحوله إلى مصدر تيار: 32 ÷ 20 = 1.6 أمبير.
R2 = R1 + 6 + 10;
i2 = v1 / R2;
fprintf('R = %g ohm, current source = %g A\n', R2, i2)

%% Step 4: Join the 20 and 30 side by side
%ar: المقاومتان 20 و 30 جنب بعض: 12 أوم. نعيدها مصدر جهد: 1.6 × 12 = 19.2 فولت.
R3 = side_by_side(R2, 30);
v3 = i2 * R3;
fprintf('R = %g ohm, voltage source = %g V\n', R3, v3)

%% Step 5: The current and the power of the 6 volt source
%ar: صارت الدائرة حلقة واحدة: 19.2 فولت و 6 فولت متقابلان، والمقاومة 4 + 12 = 16 أوم. التيار I = (19.2 − 6) ÷ 16. وقدرة مصدر 6 فولت = 6 × I، موجبة أي أنه يمتص.
I = (v3 - 6) / (4 + R3);
power_6V = 6 * I;
fprintf('I = %g A\n', I)
fprintf('power of the 6 V source = %g W (absorbing)\n', power_6V)

%% Step 6: Check with the node method
%ar: للتأكد نحل الدائرة الأصلية بطريقة العقد بدون أي تحويل. ثلاث عقد وثلاث معادلات. نحصل على نفس التيار 0.825 أمبير.
G = [1/4 + 1/30 + 1/6, -1/6, 0; ...
     -1/6, 1/6 + 1/20 + 1/5, -1/20 - 1/5; ...
     0, -1/20 - 1/5, 1/20 + 1/10 + 1/5];
V = G \ [6 / 4; 40 / 5; -40 / 5];
I_check = (V(1) - 6) / 4;
fprintf('current into the 6 V source = %g A\n', I_check)

%%! Project idea: Example 4.9
%ar: مشروع: مثال 4.9: نهمل المقاومتين 125 و 10 لأنهما وراء مصادر لا تغيّر الخرج. يبقى تيار 10 − 8 = 2 أمبير على 25 و 100 و 20 جنب بعض (10 أوم). فالجهد vo = 20 فولت.
Rp = 1 / (1 / 25 + 1 / 100 + 1 / 20);
vo = (250 / 25 - 8) * Rp;
fprintf('vo = %g V\n', vo)
