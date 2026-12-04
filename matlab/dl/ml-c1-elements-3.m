% Circuits 1 — Kirchhoff's Laws
%title: KCL and KVL as a Matrix Equation
%ar-title: قانونا كيرشوف كمعادلة مصفوفات
%lesson: c1-elements-3
%course: circuits-1

%% Step 1: Write the two equations as numbers
%ar: عندنا مجهولان: التياران i0 و i1. قانون التيارات (KCL) عند العقدة b يعطي: −i0 + i1 = 6. وقانون الجهود (KVL) في الحلقة اليسرى يعطي: 10 i0 + 50 i1 = 120.
%ar: نضع معاملات كل معادلة في صف من المصفوفة A، والأرقام التي على اليمين في العمود b.
A = [-1 1; 10 50];                       % one row for each equation
b = [6; 120];                            % the numbers on the right side
disp(A)
disp(b)

%% Step 2: Let MATLAB solve it
%ar: الحل في MATLAB سطر واحد: x = A \ b (الشرطة المائلة إلى اليسار). الجواب عمود فيه i0 ثم i1.
x = A \ b;
i0 = x(1);
i1 = x(2);
fprintf('i0 = %g A\n', i0)
fprintf('i1 = %g A\n', i1)

%% Step 3: Do the powers add up to zero?
%ar: نحسب قدرة كل عنصر: المقاومة 50 والمقاومة 10 ومصدر 120 فولت ومصدر 6 أمبير. القدرة الموجبة تُمتص والسالبة تُعطى.
%ar: الطاقة لا تضيع ولا تُخلق، فمجموع القدرات يجب أن يكون صفرًا.
power_50 = i1 ^ 2 * 50;
power_10 = i0 ^ 2 * 10;
power_120V = -120 * i0;
power_6A = -(50 * i1) * 6;
fprintf('50 ohm: %g W,  10 ohm: %g W\n', power_50, power_10)
fprintf('120 V source: %g W,  6 A source: %g W\n', power_120V, power_6A)
fprintf('sum = %g W\n', power_50 + power_10 + power_120V + power_6A)

%%! Project idea: KCL for a whole network as a table
%ar: مشروع: شبكة فيها أربع عقد A و B و C و D وستة فروع. نكتب KCL في جدول: صف لكل عقدة، وعمود لكل فرع. الرقم 1 يعني أن التيار يخرج، و −1 يعني يدخل.
%ar: كل عمود فيه 1 و −1 فقط، فمجموع الأعمدة صفر. هذا يعني أن إحدى المعادلات الأربع زائدة، فالرتبة 3 وليست 4.
table_kcl = [ 1 -1  0  0  0  0; ...      % node A
              0  1 -1 -1  0  0; ...      % node B
              0  0  0  1 -1 -1; ...      % node C
             -1  0  1  0  1  1];         % node D
disp(sum(table_kcl))
fprintf('rank of the table = %d (the number of nodes minus 1)\n', rank(table_kcl))
