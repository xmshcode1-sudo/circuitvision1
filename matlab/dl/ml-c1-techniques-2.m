% Circuits 1 — Node Method with a Dependent Source
%title: Nodal Analysis with a Dependent Source (Example 4.3)
%ar-title: جهود العقد مع مصدر تابع (مثال 4.3)
%lesson: c1-techniques-2
%course: circuits-1

%% Step 1: Two equations, after removing the dependent variable
%ar: من المحاضرة: معادلة العقدة الأولى 15 v1 − 4 v2 = 200، والثانية 8 v2 − 2 v1 − 40 iφ = 0. المصدر التابع يعتمد على iφ = (v1 − v2) ÷ 5. نعوّض فتصير الثانية 16 v2 − 10 v1 = 0.
A = [15 -4; -10 16];
b = [200; 0];
disp(A)

%% Step 2: Solve and find iφ
%ar: نحل بـ A \ b. ثم نحسب iφ = (v1 − v2) ÷ 5، وقدرة المقاومة 5 أوم = 5 × iφ².
v = A \ b;
i_phi = (v(1) - v(2)) / 5;
power_5 = 5 * i_phi ^ 2;
fprintf('v1 = %g V, v2 = %g V\n', v(1), v(2))
fprintf('iphi = %g A\n', i_phi)
fprintf('power of the 5 ohm resistor = %g W\n', power_5)

%% Step 3: Three unknowns, no substitution by hand
%ar: بدل أن نعوّض باليد نجعل iφ مجهولًا ثالثًا. ونضيف معادلة ثالثة تقول iφ = (v1 − v2) ÷ 5. كل المعادلات تدخل المصفوفة والحاسوب يحلها كلها. النتيجة نفسها.
A3 = [1/2 + 1/20 + 1/5, -1/5, 0; -1/5, 1/5 + 1/10 + 1/2, -8/2; 1/5, -1/5, -1];
x = A3 \ [20 / 2; 0; 0];
fprintf('v1 = %g, v2 = %g, iphi = %g\n', x(1), x(2), x(3))

%%! Project idea: the power balance
%ar: مشروع: نحسب قدرة كل عنصر في الدائرة: المصدر 20 فولت والمقاومات والمصدر التابع. القدرة الموجبة تُمتص والسالبة تُعطى، ومجموعها يجب أن يكون صفرًا.
v1 = x(1);
v2 = x(2);
ip = x(3);
i20 = (20 - v1) / 2;
i_dep = (v2 - 8 * ip) / 2;
P = [-20 * i20, (20 - v1) ^ 2 / 2, v1 ^ 2 / 20, (v1 - v2) ^ 2 / 5, v2 ^ 2 / 10, (v2 - 8 * ip) ^ 2 / 2, 8 * ip * i_dep];
fprintf('sum of the powers = %.2e W\n', sum(P))
bar(P)
grid on
ylabel('power (W)')
title('Example 4.3: the power of every element (sum = 0)')
