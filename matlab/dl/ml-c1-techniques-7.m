% Circuits 1 — Counting the Equations
%title: Counting Equations Before You Solve
%ar-title: عدّ المعادلات قبل الحل
%lesson: c1-techniques-7
%course: circuits-1

%% Step 1: Count the equations of each method
%ar: قبل أن نحل نعدّ كم معادلة نحتاج. بالعقد: عدد العقد الأساسية − 1، ثم نطرح مصادر الجهد الوحيدة في فرعها. وبالحلقات: عدد الحلقات − مصادر التيار الوحيدة في فرعها.
%ar: مسألة 4.13: عقدتان أساسيتان، وحلقتان، ومصدر تيار واحد.
essential_nodes = 2;
loops = 2;
lonely_voltage_sources = 0;              % none is alone: each has a resistor in its branch
lonely_current_sources = 1;
node_equations = essential_nodes - 1 - lonely_voltage_sources;
loop_equations = loops - lonely_current_sources;
fprintf('node equations = %d\n', node_equations)
fprintf('loop equations = %d (the supermesh), plus the source equation\n', loop_equations)

%% Step 2: Solve Problem 4.13 with the node method
%ar: معادلة العقدة الوحيدة: (v1 − 20) ÷ 15 − 2 + (v1 − 25) ÷ 10 = 0. نحملها ونقسم فنجد v1 = 35 فولت. وقدرة مصدر 2 أمبير = −2 × v1.
v1 = (20 / 15 + 2 + 25 / 10) / (1 / 15 + 1 / 10);
fprintf('v1 = %g V\n', v1)
fprintf('power of the 2 A source = %g W\n', -2 * v1)

%%! Project idea: the same answer by loops
%ar: مشروع: بالحلقة الفائقة: −20 + 15 ia + 10 ib + 25 = 0 مع ib − ia = 2. نغيّر تيار المصدر من 0 إلى 5 أمبير ونحسب v1 بالطريقتين. الخطان يتطابقان.
source_current = 0:0.5:5;
by_nodes = zeros(size(source_current));
by_loops = zeros(size(source_current));
for k = 1:numel(source_current)
    by_nodes(k) = (20 / 15 + source_current(k) + 25 / 10) / (1 / 15 + 1 / 10);
    x = [15 10; -1 1] \ [-5; source_current(k)];
    by_loops(k) = 20 - 15 * x(1);
end
plot(source_current, by_nodes, 'o', source_current, by_loops, '-')
grid on
xlabel('current source (A)')
ylabel('v_1 (V)')
legend('node method', 'mesh method')
title('Two methods, one answer')
