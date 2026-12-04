% Circuits 1 — Node Voltages
%title: Node Voltages with a Conductance Matrix
%ar-title: جهود العقد بمصفوفة الموصلية
%lesson: c1-techniques-1
%course: circuits-1

%% Step 1: One equation for each node
%ar: في طريقة العقد نكتب قانون التيارات (KCL) لكل عقدة. العقدة 1: (v1 − 10) ÷ 1 + v1 ÷ 5 + (v1 − v2) ÷ 2 = 0. العقدة 2: (v2 − v1) ÷ 2 + v2 ÷ 10 − 2 = 0.
%ar: نرتبها بحيث تجمع كل v1 معًا وكل v2 معًا، والأرقام الثابتة نحملها إلى اليمين.
disp('(1 + 1/5 + 1/2) v1 - (1/2) v2 = 10')
disp('-(1/2) v1 + (1/2 + 1/10) v2 = 2')

%% Step 2: Write them as a matrix
%ar: نضع الأرقام التي أمام v1 و v2 في المصفوفة G. على القطر: مجموع موصلات العقدة. وخارج القطر: سالب الموصلة المشتركة بين العقدتين.
%ar: والأرقام على اليمين في العمود i.
G = [1/1 + 1/5 + 1/2, -1/2; -1/2, 1/2 + 1/10];
i = [10/1; 2];
disp(G)

%% Step 3: Solve
%ar: نحل بـ G \ i فنحصل على جهدي العقدتين. الجواب 100 ÷ 11 و 120 ÷ 11.
v = G \ i;
fprintf('v1 = %.4f V  (100/11)\n', v(1))
fprintf('v2 = %.4f V  (120/11)\n', v(2))

%% Step 4: Example 4.2, one node only
%ar: مثال 4.2: عقدة واحدة مجهولة v1. (v1 − 50) ÷ 5 + v1 ÷ 10 + v1 ÷ 40 − 3 = 0. نحمل الأرقام الثابتة إلى اليمين ونقسم: v1 = (50 ÷ 5 + 3) ÷ (1 ÷ 5 + 1 ÷ 10 + 1 ÷ 40).
v1 = (50 / 5 + 3) / (1 / 5 + 1 / 10 + 1 / 40);
fprintf('v1 = %g V\n', v1)

%% Step 5: Currents and powers
%ar: بعد جهد العقدة نجد التيارات بقانون أوم: تيار كل مقاومة = فرق الجهد ÷ المقاومة. ثم قدرة المصدرين: القدرة السالبة معناها أن المصدر يعطي.
ia = (50 - v1) / 5;
ib = v1 / 10;
ic = v1 / 40;
power_50V = -50 * ia;
power_3A = -3 * v1;
fprintf('ia = %g A, ib = %g A, ic = %g A\n', ia, ib, ic)
fprintf('power of the 50 V source = %g W\n', power_50V)
fprintf('power of the 3 A source = %g W\n', power_3A)

%%! Project idea: Problem 4.6, change the current source
%ar: مشروع: مسألة 4.6: مقاومتان 20 و 80 على التوالي مع مصدر 24 فولت، ومقاومة 25 أوم، ومصدر تيار 40 ميلي أمبير خارج من العقدة. نرسم الخرج vo مع تغيير تيار المصدر.
vo = (24 / 100 - 0.04) / (1 / 100 + 1 / 25);
fprintf('vo = %g V\n', vo)
source_current = linspace(0, 0.1, 50);
vo_list = (24 / 100 - source_current) / (1 / 100 + 1 / 25);
plot(source_current * 1000, vo_list)
grid on
xlabel('current source (mA)')
ylabel('v_o (V)')
title('Problem 4.6: vo falls in a straight line')
