% Circuits 1 — Voltage and Current Dividers
%title: Dividers and the Loaded Divider (Problem 3.13)
%ar-title: المقسّمات والمقسّم المحمَّل (مسألة 3.13)
%lesson: c1-resistive-3
%course: circuits-1

%% Step 1: The voltage divider (Example 3.2)
%ar: مقسّم الجهد: مقاومتان وراء بعض يتقاسمان جهد المصدر بنسبة مقاومتيهما. مثال 3.2: المصدر 100 فولت، ونأخذ الخرج من المقاومة 100 كيلو أوم التي معها 25 كيلو أوم.
%en: The voltage divider: two resistors in a row share the source voltage in the ratio of their resistances. Example 3.2: the source is 100 volts, and we take the output from the 100 kilo-ohm resistor that has 25 kilo-ohm with it.
vo = 100 * 100e3 / (100e3 + 25e3);
fprintf('vo = %g V\n', vo)
%check: abs(vo - 80) < 1e-12

%% Step 2: Simplify first (Example 3.3)
%ar: مثال 3.3: المقاومتان 4 و 6 جنب بعض، ثم 1.6 أوم وراءهما. نجمع الجزأين: (4 × 6 ÷ 10) + 1.6 = 4 أوم.
%en: Example 3.3: the resistors 4 and 6 are side by side, then 1.6 ohm is in a row with them. We add the parts: (4 × 6 ÷ 10) + 1.6 = 4 ohm.
branch = 4 * 6 / (4 + 6) + 1.6;
fprintf('The branch is %g ohm\n', branch)
%check: abs(branch - 4) < 1e-12

%% Step 3: The current divider
%ar: مقسّم التيار: التيار ينقسم بين طريقين، والطريق الأصغر مقاومة يأخذ تيارًا أكبر. التيار في الفرع الأول = (المقاومة الأخرى ÷ المجموع) × 10 أمبير.
%ar: ثم ننزل خطوة أخرى: التيار في المقاومة 6 = (4 ÷ (6 + 4)) × io، وقدرتها = التيار² × 6.
%en: The current divider: the current splits between two roads, and the road with the smaller resistance takes more current. The current in the first branch = (the other resistance ÷ the sum) × 10 amps.
%en: Then we go one more step: the current in the 6 ohm resistor = (4 ÷ (6 + 4)) × io, and its power = current² × 6.
io = 16 / (16 + branch) * 10;
i6 = 4 / (6 + 4) * io;
p6 = i6 ^ 2 * 6;
fprintf('io = %g A\n', io)
fprintf('i6 = %g A, power = %g W\n', i6, p6)
%check: abs(io - 8) < 1e-12 && abs(i6 - 3.2) < 1e-12 && abs(p6 - 61.44) < 1e-9

%% Step 4: Problem 3.13, no load
%ar: مقسّم جهد: مصدر 20 فولت، ومقاومة 40 أوم، ثم R2. بدون حمل نريد خرجًا 4 فولت. من قانون المقسّم نجد R2 = (40 × 4) ÷ (20 − 4).
%en: A voltage divider: a 20 volt source, a 40 ohm resistor, then R2. With no load we want an output of 4 volts. From the divider rule we find R2 = (40 × 4) ÷ (20 − 4).
R2 = 40 * 4 / (20 - 4);
fprintf('R2 = %g ohm\n', R2)
%check: R2 == 10

%% Step 5: Problem 3.13, with a load
%ar: نوصل حملًا RL جنب R2 فينزل الخرج إلى 3 فولت. المقاومة الجانبية الجديدة Req = (40 × 3) ÷ (20 − 3). ثم نجد RL من: 1 ÷ RL = 1 ÷ Req − 1 ÷ R2.
%en: We connect a load RL beside R2 and the output falls to 3 volts. The new side resistance Req = (40 × 3) ÷ (20 − 3). Then we find RL from: 1 ÷ RL = 1 ÷ Req − 1 ÷ R2.
Req = 40 * 3 / (20 - 3);
RL = 1 / (1 / Req - 1 / R2);
fprintf('Req = %.4f ohm\n', Req)
fprintf('RL = %g ohm\n', RL)
%check: abs(RL - 24) < 1e-9

%%! Project idea: how the load pulls the output down
%ar: مشروع: نرسم الجهد الخارج مقابل الحمل RL. كلما كبر الحمل رجع الخرج إلى 4 فولت (بدون حمل). وكلما صغر انسحب الخرج إلى الأسفل.
%en: Project: we draw the output voltage against the load RL. The bigger the load, the more the output returns to 4 volts (no load). The smaller the load, the more the output is pulled down.
loads = logspace(0, 4, 200);
side = R2 * loads ./ (R2 + loads);       % R2 and the load side by side
outputs = 20 * side ./ (40 + side);
semilogx(loads, outputs)
grid on
xlabel('load R_L (\Omega)')
ylabel('output voltage (V)')
title('The loaded divider of Problem 3.13 (no-load value 4 V)')
%check: abs(outputs(end) - 4) < 0.01
