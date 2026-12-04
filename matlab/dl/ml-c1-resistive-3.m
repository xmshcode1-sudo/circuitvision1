% Circuits 1 — Voltage and Current Dividers
%title: Dividers and the Loaded Divider (Problem 3.13)
%ar-title: المقسّمات والمقسّم المحمَّل (مسألة 3.13)
%lesson: c1-resistive-3
%course: circuits-1

%% Step 1: The voltage divider (Example 3.2)
%ar: مقسّم الجهد: مقاومتان وراء بعض يتقاسمان جهد المصدر بنسبة مقاومتيهما. مثال 3.2: المصدر 100 فولت، ونأخذ الخرج من المقاومة 100 كيلو أوم التي معها 25 كيلو أوم.
vo = 100 * 100e3 / (100e3 + 25e3);
fprintf('vo = %g V\n', vo)

%% Step 2: Simplify first (Example 3.3)
%ar: مثال 3.3: المقاومتان 4 و 6 جنب بعض، ثم 1.6 أوم وراءهما. نجمع الجزأين: (4 × 6 ÷ 10) + 1.6 = 4 أوم.
branch = 4 * 6 / (4 + 6) + 1.6;
fprintf('The branch is %g ohm\n', branch)

%% Step 3: The current divider
%ar: مقسّم التيار: التيار ينقسم بين طريقين، والطريق الأصغر مقاومة يأخذ تيارًا أكبر. التيار في الفرع الأول = (المقاومة الأخرى ÷ المجموع) × 10 أمبير.
%ar: ثم ننزل خطوة أخرى: التيار في المقاومة 6 = (4 ÷ (6 + 4)) × io، وقدرتها = التيار² × 6.
io = 16 / (16 + branch) * 10;
i6 = 4 / (6 + 4) * io;
p6 = i6 ^ 2 * 6;
fprintf('io = %g A\n', io)
fprintf('i6 = %g A, power = %g W\n', i6, p6)

%% Step 4: Problem 3.13, no load
%ar: مقسّم جهد: مصدر 20 فولت، ومقاومة 40 أوم، ثم R2. بدون حمل نريد خرجًا 4 فولت. من قانون المقسّم نجد R2 = (40 × 4) ÷ (20 − 4).
R2 = 40 * 4 / (20 - 4);
fprintf('R2 = %g ohm\n', R2)

%% Step 5: Problem 3.13, with a load
%ar: نوصل حملًا RL جنب R2 فينزل الخرج إلى 3 فولت. المقاومة الجانبية الجديدة Req = (40 × 3) ÷ (20 − 3). ثم نجد RL من: 1 ÷ RL = 1 ÷ Req − 1 ÷ R2.
Req = 40 * 3 / (20 - 3);
RL = 1 / (1 / Req - 1 / R2);
fprintf('Req = %.4f ohm\n', Req)
fprintf('RL = %g ohm\n', RL)

%%! Project idea: how the load pulls the output down
%ar: مشروع: نرسم الجهد الخارج مقابل الحمل RL. كلما كبر الحمل رجع الخرج إلى 4 فولت (بدون حمل). وكلما صغر انسحب الخرج إلى الأسفل.
loads = logspace(0, 4, 200);
side = R2 * loads ./ (R2 + loads);       % R2 and the load side by side
outputs = 20 * side ./ (40 + side);
semilogx(loads, outputs)
grid on
xlabel('load R_L (\Omega)')
ylabel('output voltage (V)')
title('The loaded divider of Problem 3.13 (no-load value 4 V)')
