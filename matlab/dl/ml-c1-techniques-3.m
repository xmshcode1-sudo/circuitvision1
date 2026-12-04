% Circuits 1 — The Supernode
%title: Supernode in MATLAB
%ar-title: العقدة الفائقة في MATLAB
%lesson: c1-techniques-3
%course: circuits-1

%% Step 1: A voltage source between two nodes
%ar: إذا كان مصدر جهد بين عقدة والمرجع فجهد العقدة معروف مباشرة: v1 = 50 فولت. ومصدر بين عقدتين يربطهما بمعادلة، ويجمعهما في عقدة فائقة واحدة.
v1 = 50;                                 % volts, known directly
fprintf('v1 = %g V\n', v1)

%% Step 2: The two equations
%ar: من المحاضرة: معادلة العقدة الأولى 22 v2 + v3 = 1400. ومعادلة المصدر الذي بين العقدتين v2 + 2 (v2 − 50) − v3 = 0، أي 3 v2 − v3 = 100. نضعهما في مصفوفة.
A = [22 1; 3 -1];
b = [1400; 100];
disp(A)

%% Step 3: Solve
%ar: نحل بـ A \ b فنحصل على v2 و v3. ثم نحسب iφ = (v2 − 50) ÷ 5.
v = A \ b;
v2 = v(1);
v3 = v(2);
i_phi = (v2 - 50) / 5;
fprintf('v2 = %g V, v3 = %g V\n', v2, v3)
fprintf('iphi = %g A\n', i_phi)

%% Step 4: Check the supernode with KCL
%ar: نكتب قانون التيارات على العقدة الفائقة كلها: (v2 − v1) ÷ 5 + v2 ÷ 50 + v3 ÷ 100 − 4 = 0. إذا خرج صفر فالحل صحيح.
residual = (v2 - 50) / 5 + v2 / 50 + v3 / 100 - 4;
fprintf('KCL residual = %.2e\n', residual)

%%! Project idea: add the source current as an unknown
%ar: مشروع: بدل العقدة الفائقة نجعل تيار المصدر الذي بين العقدتين مجهولًا ثالثًا. هذه طريقة برنامج SPICE. المجاهيل: v2 و v3 وتيار المصدر.
M = [1/5 + 1/50, 0, 1; 0, 1/100, -1; -1 - 10/5, 1, 0];
right_side = [50 / 5; 4; -10 * 50 / 5];
x = M \ right_side;
fprintf('v2 = %g, v3 = %g, source current = %g A\n', x(1), x(2), x(3))
