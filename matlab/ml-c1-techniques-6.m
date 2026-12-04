% Circuits 1 — The Supermesh
%title: Supermesh in MATLAB
%ar-title: الحلقة الفائقة في MATLAB
%lesson: c1-techniques-6
%course: circuits-1

%% Step 1: The three equations
%ar: مصدر تيار 5 أمبير يقع بين حلقتين، ولا نعرف جهده. فندمج الحلقتين في حلقة فائقة ونكتب KVL حولها: 9 ia − 5 ib + 6 ic = 50. وحلقة b: −3 ia + 15 ib − 2 ic = 0.
%ar: والمصدر نفسه يعطينا معادلة التيارات: ic − ia = 5. نضع الثلاث في مصفوفة.
%en: A 5 amp current source sits between two loops, and we do not know its voltage. So we merge the two loops into a supermesh and write KVL around it: 9 ia − 5 ib + 6 ic = 50. And loop b: −3 ia + 15 ib − 2 ic = 0.
%en: And the source itself gives us the currents equation: ic − ia = 5. We put the three in a matrix.
A = [9 -5 6; -3 15 -2; -1 0 1];
b = [50; 0; 5];
disp(A)
%check: A(3, 1) == -1 && b(3) == 5

%% Step 2: Solve
%ar: نحل بـ A \ b فنحصل على التيارات الثلاثة.
%en: We solve with A \ b and get the three currents.
I = A \ b;
fprintf('ia = %g A, ib = %g A, ic = %g A\n', I(1), I(2), I(3))
%check: abs(I(1) - 1.75) < 1e-12 && abs(I(2) - 1.25) < 1e-12 && abs(I(3) - 6.75) < 1e-12

%% Step 3: The voltage of the current source
%ar: تجنبنا جهد مصدر 5 أمبير أثناء الحل. الآن نجده من معادلة الحلقة a: v = 100 − 3 (ia − ib) − 6 ia.
%en: We avoided the voltage of the 5 amp source during the solution. Now we find it from the equation of loop a: v = 100 − 3 (ia − ib) − 6 ia.
v = 100 - 3 * (I(1) - I(2)) - 6 * I(1);
fprintf('voltage across the 5 A source = %g V\n', v)
%check: abs(v - 88) < 1e-9

%%! Project idea: Problem 4.13 both ways
%ar: مشروع: مسألة 4.13 نحلها بطريقتين: بالعقد (معادلة واحدة)، وبالحلقات (حلقة فائقة). الطريقتان تعطيان v1 = 35 فولت، وقدرة مصدر 2 أمبير = −70 واط.
%en: Project: Problem 4.13 we solve in two ways: with nodes (one equation), and with loops (a supermesh). Both ways give v1 = 35 volts, and the power of the 2 amp source = −70 watts.
v1_nodes = (20 / 15 + 2 + 25 / 10) / (1 / 15 + 1 / 10);
I2 = [15 10; -1 1] \ [-5; 2];
v1_loops = 20 - 15 * I2(1);
fprintf('node method: v1 = %g V\n', v1_nodes)
fprintf('mesh method: v1 = %g V\n', v1_loops)
fprintf('power of the 2 A source = %g W\n', -v1_nodes * 2)
%check: abs(v1_nodes - 35) < 1e-9 && abs(v1_loops - 35) < 1e-9
