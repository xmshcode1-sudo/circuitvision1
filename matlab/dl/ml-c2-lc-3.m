% Circuits 2 — Combining Inductors and Capacitors
%title: Series and Parallel Combinations of Inductors and Capacitors
%ar-title: توصيل الملفات والمكثفات على التوالي والتوازي
%lesson: c2-lc-3
%course: circuits-2

%% Step 1: Inductors behave like resistors
%ar: الملفات تتصرف مثل المقاومات. على التوالي تُجمع. وعلى التوازي: واحد ÷ المجموع = مجموع (واحد ÷ كل ملف). نكتب دالة side_by_side لأي عدد من العناصر.
side_by_side = @(x) 1 / sum(1 ./ x);
inductors_side = side_by_side([3 6]);
fprintf('3 H and 6 H side by side = %g H\n', inductors_side)

%% Step 2: The total inductance
%ar: المثال: ملف 9 هنري على التوالي مع (3 و 6 جنب بعض). نجمع: 9 + 2 = 11 هنري.
L_total = 9 + inductors_side;
fprintf('total inductance = %g H\n', L_total)

%% Step 3: Capacitors are the opposite
%ar: المكثفات بالعكس. على التوازي تُجمع السعات: 3 + 6 = 9 فاراد.
C_side = 3 + 6;
fprintf('3 F and 6 F side by side = %g F\n', C_side)

%% Step 4: The total capacitance
%ar: وعلى التوالي نستخدم قاعدة الجنب بجنب: 9 فاراد على التوالي مع الـ 9 فاراد. النتيجة 4.5 فاراد.
C_total = side_by_side([9 C_side]);
fprintf('total capacitance = %g F\n', C_total)

%% Step 5: The same rule for any number
%ar: الدالة تصلح لأي عدد: خمسة ملفات كل واحد 10 هنري على التوازي تعطي 2 هنري. وخمسة مكثفات كل واحد 10 فاراد على التوالي تعطي 2 فاراد.
five_coils = side_by_side(10 * ones(1, 5));
five_capacitors = side_by_side(10 * ones(1, 5));
fprintf('five 10 H side by side = %g H\n', five_coils)
fprintf('five 10 F in a row = %g F\n', five_capacitors)

%%! Project idea: change one coil
%ar: مشروع: نغيّر الملف 6 هنري إلى قيم من 1 إلى 40 ونرسم المجموع. الجنب بجنب يعطي دائمًا أقل من أصغر ملف، فالمجموع لا يصل أبدًا إلى 9 + 3 = 12 هنري.
second = linspace(1, 40, 200);
total = arrayfun(@(x) 9 + side_by_side([3 x]), second);
plot(second, total, 6, 11, 'o')
grid on
ylim([9 12.5])
xlabel('second coil (H)')
ylabel('total (H)')
title('The total 9 + 3 || L never reaches 12 H')
