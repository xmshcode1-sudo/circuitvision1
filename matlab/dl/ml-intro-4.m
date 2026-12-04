% MATLAB from zero — 4: scripts, sections and functions
%title: MATLAB from Zero 4: Scripts and Functions
%ar-title: MATLAB من الصفر 4: السكربتات والدوال
%course: intro
%level: 4

%% Step 1: A script is a file of commands
%ar: السكربت ملف امتداده .m فيه أوامر تُنفَّذ بالترتيب. نصنعه من Home ثم New Script، ونحفظه باسم بدون مسافات مثل lab1.m.
%ar: السطر الذي يبدأ بـ % تعليق: MATLAB لا ينفذه، نكتبه لنشرح لأنفسنا.
clear
clc                                  % clear the screen
source_voltage = 10;                 % volts
R1 = 1000;                           % ohms
R2 = 2000;                           % ohms
Vout = source_voltage * R2 / (R1 + R2);   % voltage divider
fprintf('Vout = %.4f V\n', Vout)

%% Step 2: Sections
%ar: السطر الذي يبدأ بـ %% يقسم السكربت إلى أقسام. نضع المؤشر داخل قسم ونضغط Ctrl+Enter فيشتغل هذا القسم وحده.
%ar: هكذا نجرب الفكرة الصغيرة دون أن نشغل السكربت كله.
fprintf('This section ran alone\n')

%% Step 3: Print with the right shape
%ar: داخل fprintf: العلامة %d لعدد صحيح، و %f لعدد عشري، و %.2f لخانتين بعد الفاصلة، و %g لأقصر شكل، و %s لنص.
name = 'R2';
fprintf('whole: %d\n', 7)
fprintf('decimal with two digits: %.2f\n', pi)
fprintf('shortest form: %g\n', 0.000125)
fprintf('%s is %g ohm\n', name, R2)

%% Step 4: Your own small function
%ar: الدالة آلة صغيرة: ندخل فيها أرقامًا وتخرج جوابًا. نكتب اسمها ثم = ثم @ ثم المدخلات بين قوسين ثم القانون.
%ar: هنا صنعنا آلة لمقسّم الجهد، وآلة للمقاومتين على التوازي.
divider = @(Vs, Ra, Rb) Vs .* Rb ./ (Ra + Rb);
side_by_side = @(a, b) a .* b ./ (a + b);
fprintf('divider(12, 6000, 3000) = %g V\n', divider(12, 6000, 3000))
fprintf('3000 and 6000 side by side = %g ohm\n', side_by_side(3000, 6000))

%% Step 5: Give the machine a whole list
%ar: لأننا كتبنا النقطة في .* و ./ داخل الدالة، تقبل الدالة قائمة كاملة. نحسب الخرج لأربعة أحمال في سطر واحد.
load_R = [1000 3000 10000 100000];                       % four loads
Vo = divider(12, 6000, side_by_side(3000, load_R));      % the load sits beside the 3000 ohm
fprintf('load %8g ohm gives %.3f V\n', [load_R; Vo])

%%! Project idea: a function that returns two answers
%ar: للدوال الأطول نكتب function في آخر السكربت. هذه الدالة تأخذ قائمة مقاومات وترجع جوابين: المجموع على التوالي وعلى التوازي.
%ar: قسّم مشروعك إلى دوال صغيرة، كل دالة تعمل شيئًا واحدًا، فيسهل اختبارها.
[in_a_row, side_by_side_total] = combine([2 3 6]);
fprintf('In a row: %g ohm\n', in_a_row)
fprintf('Side by side: %g ohm\n', side_by_side_total)

function [in_a_row, side_by_side_total] = combine(R)
% COMBINE  total resistance of a list, in a row and side by side
    in_a_row = sum(R);
    side_by_side_total = 1 / sum(1 ./ R);
end
