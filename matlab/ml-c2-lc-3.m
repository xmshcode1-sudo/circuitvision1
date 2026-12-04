% Circuits 2 — Combining Inductors and Capacitors
%title: Series and Parallel Combinations of Inductors and Capacitors
%ar-title: توصيل الملفات والمكثفات على التوالي والتوازي
%lesson: c2-lc-3
%course: circuits-2

%% Step 1: Inductors behave like resistors
%ar: الملفات تتصرف مثل المقاومات. على التوالي تُجمع. وعلى التوازي: واحد ÷ المجموع = مجموع (واحد ÷ كل ملف). نكتب دالة side_by_side لأي عدد من العناصر.
%en: Inductors behave like resistors. In a row they add up. Side by side: one ÷ the total = the sum of (one ÷ each coil). We write a function side_by_side for any number of elements.
side_by_side = @(x) 1 / sum(1 ./ x);
inductors_side = side_by_side([3 6]);
fprintf('3 H and 6 H side by side = %g H\n', inductors_side)
%check: abs(inductors_side - 2) < 1e-12

%% Step 2: The total inductance
%ar: المثال: ملف 9 هنري على التوالي مع (3 و 6 جنب بعض). نجمع: 9 + 2 = 11 هنري.
%en: The example: a 9 henry coil in a row with (3 and 6 side by side). We add: 9 + 2 = 11 henry.
L_total = 9 + inductors_side;
fprintf('total inductance = %g H\n', L_total)
%check: abs(L_total - 11) < 1e-12

%% Step 3: Capacitors are the opposite
%ar: المكثفات بالعكس. على التوازي تُجمع السعات: 3 + 6 = 9 فاراد.
%en: Capacitors are the opposite. Side by side the capacitances add up: 3 + 6 = 9 farad.
C_side = 3 + 6;
fprintf('3 F and 6 F side by side = %g F\n', C_side)
%check: C_side == 9

%% Step 4: The total capacitance
%ar: وعلى التوالي نستخدم قاعدة الجنب بجنب: 9 فاراد على التوالي مع الـ 9 فاراد. النتيجة 4.5 فاراد.
%en: And in a row we use the side-by-side rule: 9 farad in a row with the 9 farad. The result is 4.5 farad.
C_total = side_by_side([9 C_side]);
fprintf('total capacitance = %g F\n', C_total)
%check: abs(C_total - 4.5) < 1e-12

%% Step 5: The same rule for any number
%ar: الدالة تصلح لأي عدد: خمسة ملفات كل واحد 10 هنري على التوازي تعطي 2 هنري. وخمسة مكثفات كل واحد 10 فاراد على التوالي تعطي 2 فاراد.
%en: The function works for any number: five coils of 10 henry each side by side give 2 henry. And five capacitors of 10 farad each in a row give 2 farad.
five_coils = side_by_side(10 * ones(1, 5));
five_capacitors = side_by_side(10 * ones(1, 5));
fprintf('five 10 H side by side = %g H\n', five_coils)
fprintf('five 10 F in a row = %g F\n', five_capacitors)
%check: abs(five_coils - 2) < 1e-12 && abs(five_capacitors - 2) < 1e-12

%%! Project idea: change one coil
%ar: مشروع: نغيّر الملف 6 هنري إلى قيم من 1 إلى 40 ونرسم المجموع. الجنب بجنب يعطي دائمًا أقل من أصغر ملف، فالمجموع لا يصل أبدًا إلى 9 + 3 = 12 هنري.
%en: Project: we change the 6 henry coil to values from 1 to 40 and draw the total. Side by side always gives less than the smallest coil, so the total never reaches 9 + 3 = 12 henry.
second = linspace(1, 40, 200);
total = arrayfun(@(x) 9 + side_by_side([3 x]), second);
plot(second, total, 6, 11, 'o')
grid on
ylim([9 12.5])
xlabel('second coil (H)')
ylabel('total (H)')
title('The total 9 + 3 || L never reaches 12 H')
%check: max(total) < 12
