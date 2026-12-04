% Circuits 1 — Source Transformation
%title: Source Transformation, Proved Numerically (Example 4.8)
%ar-title: تحويل المصادر بالأرقام (مثال 4.8)
%lesson: c1-techniques-8
%course: circuits-1

%% Step 1: Turn a voltage source into a current source
%ar: مثال 4.8: مصدر جهد 40 فولت وراءه مقاومة 5 أوم يساوي مصدر تيار 40 ÷ 5 = 8 أمبير جنب نفس المقاومة. هذا التحويل لا يغيّر شيئًا في باقي الدائرة.
%en: Example 4.8: a 40 volt voltage source with a 5 ohm resistor behind it equals a current source of 40 ÷ 5 = 8 amps beside the same resistor. This change does not alter anything in the rest of the circuit.
side_by_side = @(a, b) a * b / (a + b);
current_source = 40 / 5;
fprintf('current source = %g A\n', current_source)
%check: current_source == 8

%% Step 2: Join the resistors beside it, then go back
%ar: المقاومتان 20 و 5 جنب بعض: 4 أوم. نعيد مصدر التيار إلى مصدر جهد: الجهد = التيار × المقاومة = 8 × 4 = 32 فولت.
%en: The resistors 20 and 5 are side by side: 4 ohm. We turn the current source back into a voltage source: voltage = current × resistance = 8 × 4 = 32 volts.
R1 = side_by_side(20, 5);
v1 = current_source * R1;
fprintf('R = %g ohm, voltage source = %g V\n', R1, v1)
%check: R1 == 4 && v1 == 32

%% Step 3: Add the resistors in a row
%ar: صار عندنا 32 فولت وراءه 4 و 6 و 10 أوم، أي 20 أوم. نحوله إلى مصدر تيار: 32 ÷ 20 = 1.6 أمبير.
%en: Now we have 32 volts with 4, 6 and 10 ohm behind it, that is 20 ohm. We turn it into a current source: 32 ÷ 20 = 1.6 amps.
R2 = R1 + 6 + 10;
i2 = v1 / R2;
fprintf('R = %g ohm, current source = %g A\n', R2, i2)
%check: R2 == 20 && abs(i2 - 1.6) < 1e-12

%% Step 4: Join the 20 and 30 side by side
%ar: المقاومتان 20 و 30 جنب بعض: 12 أوم. نعيدها مصدر جهد: 1.6 × 12 = 19.2 فولت.
%en: The resistors 20 and 30 are side by side: 12 ohm. We turn it back into a voltage source: 1.6 × 12 = 19.2 volts.
R3 = side_by_side(R2, 30);
v3 = i2 * R3;
fprintf('R = %g ohm, voltage source = %g V\n', R3, v3)
%check: R3 == 12 && abs(v3 - 19.2) < 1e-12

%% Step 5: The current and the power of the 6 volt source
%ar: صارت الدائرة حلقة واحدة: 19.2 فولت و 6 فولت متقابلان، والمقاومة 4 + 12 = 16 أوم. التيار I = (19.2 − 6) ÷ 16. وقدرة مصدر 6 فولت = 6 × I، موجبة أي أنه يمتص.
%en: The circuit became one loop: 19.2 volts and 6 volts opposing each other, and the resistance is 4 + 12 = 16 ohm. The current I = (19.2 − 6) ÷ 16. And the power of the 6 volt source = 6 × I, positive, so it absorbs.
I = (v3 - 6) / (4 + R3);
power_6V = 6 * I;
fprintf('I = %g A\n', I)
fprintf('power of the 6 V source = %g W (absorbing)\n', power_6V)
%check: abs(I - 0.825) < 1e-12 && abs(power_6V - 4.95) < 1e-12

%% Step 6: Check with the node method
%ar: للتأكد نحل الدائرة الأصلية بطريقة العقد بدون أي تحويل. ثلاث عقد وثلاث معادلات. نحصل على نفس التيار 0.825 أمبير.
%en: To make sure we solve the original circuit with the node method without any transformation. Three nodes and three equations. We get the same current 0.825 amps.
G = [1/4 + 1/30 + 1/6, -1/6, 0; ...
     -1/6, 1/6 + 1/20 + 1/5, -1/20 - 1/5; ...
     0, -1/20 - 1/5, 1/20 + 1/10 + 1/5];
V = G \ [6 / 4; 40 / 5; -40 / 5];
I_check = (V(1) - 6) / 4;
fprintf('current into the 6 V source = %g A\n', I_check)
%check: abs(I_check - 0.825) < 1e-12

%%! Project idea: Example 4.9
%ar: مشروع: مثال 4.9: نهمل المقاومتين 125 و 10 لأنهما وراء مصادر لا تغيّر الخرج. يبقى تيار 10 − 8 = 2 أمبير على 25 و 100 و 20 جنب بعض (10 أوم). فالجهد vo = 20 فولت.
%en: Project: Example 4.9: we ignore the two resistors 125 and 10 because they are behind sources and do not change the output. What is left is a current of 10 − 8 = 2 amps on 25, 100 and 20 side by side (10 ohm). So the voltage vo = 20 volts.
Rp = 1 / (1 / 25 + 1 / 100 + 1 / 20);
vo = (250 / 25 - 8) * Rp;
fprintf('vo = %g V\n', vo)
%check: abs(vo - 20) < 1e-9
