% Circuits 1 — The Supermesh
%title: Supermesh in MATLAB
%ar-title: الحلقة الفائقة في MATLAB
%lesson: c1-techniques-6
%course: circuits-1

%% Step 1: The three equations
%ar: مصدر تيار 5 أمبير يقع بين حلقتين، ولا نعرف جهده. فندمج الحلقتين في حلقة فائقة ونكتب KVL حولها: 9 ia − 5 ib + 6 ic = 50. وحلقة b: −3 ia + 15 ib − 2 ic = 0.
%ar: والمصدر نفسه يعطينا معادلة التيارات: ic − ia = 5. نضع الثلاث في مصفوفة.
A = [9 -5 6; -3 15 -2; -1 0 1];
b = [50; 0; 5];
disp(A)

%% Step 2: Solve
%ar: نحل بـ A \ b فنحصل على التيارات الثلاثة.
I = A \ b;
fprintf('ia = %g A, ib = %g A, ic = %g A\n', I(1), I(2), I(3))

%% Step 3: The voltage of the current source
%ar: تجنبنا جهد مصدر 5 أمبير أثناء الحل. الآن نجده من معادلة الحلقة a: v = 100 − 3 (ia − ib) − 6 ia.
v = 100 - 3 * (I(1) - I(2)) - 6 * I(1);
fprintf('voltage across the 5 A source = %g V\n', v)

%%! Project idea: Problem 4.13 both ways
%ar: مشروع: مسألة 4.13 نحلها بطريقتين: بالعقد (معادلة واحدة)، وبالحلقات (حلقة فائقة). الطريقتان تعطيان v1 = 35 فولت، وقدرة مصدر 2 أمبير = −70 واط.
v1_nodes = (20 / 15 + 2 + 25 / 10) / (1 / 15 + 1 / 10);
I2 = [15 10; -1 1] \ [-5; 2];
v1_loops = 20 - 15 * I2(1);
fprintf('node method: v1 = %g V\n', v1_nodes)
fprintf('mesh method: v1 = %g V\n', v1_loops)
fprintf('power of the 2 A source = %g W\n', -v1_nodes * 2)
