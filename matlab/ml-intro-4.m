% MATLAB from zero — 4: scripts, sections and functions
%title: MATLAB from Zero 4: Scripts and Functions
%ar-title: MATLAB من الصفر 4: السكربتات والدوال
%course: intro
%level: 4

%% Step 1: A script is a file of commands
%ar: السكربت ملف امتداده .m فيه أوامر تُنفَّذ بالترتيب. نصنعه من Home ثم New Script، ونحفظه باسم بدون مسافات مثل lab1.m.
%ar: السطر الذي يبدأ بـ % تعليق: MATLAB لا ينفذه، نكتبه لنشرح لأنفسنا.
%en: A script is a file ending in .m that holds commands that run in order. We make it from Home then New Script, and save it with a name without spaces like lab1.m.
%en: A line that starts with % is a comment: MATLAB does not run it, we write it to explain things to ourselves.
clear
clc                                  % clear the screen
source_voltage = 10;                 % volts
R1 = 1000;                           % ohms
R2 = 2000;                           % ohms
Vout = source_voltage * R2 / (R1 + R2);   % voltage divider
fprintf('Vout = %.4f V\n', Vout)
%check: abs(Vout - 20 / 3) < 1e-12

%% Step 2: Sections
%ar: السطر الذي يبدأ بـ %% يقسم السكربت إلى أقسام. نضع المؤشر داخل قسم ونضغط Ctrl+Enter فيشتغل هذا القسم وحده.
%ar: هكذا نجرب الفكرة الصغيرة دون أن نشغل السكربت كله.
%en: A line that starts with %% divides the script into sections. We put the cursor inside a section and press Ctrl+Enter, and only this section runs.
%en: This way we test a small idea without running the whole script.
fprintf('This section ran alone\n')

%% Step 3: Print with the right shape
%ar: داخل fprintf: العلامة %d لعدد صحيح، و %f لعدد عشري، و %.2f لخانتين بعد الفاصلة، و %g لأقصر شكل، و %s لنص.
%en: Inside fprintf: the sign %d is for a whole number, %f for a decimal number, %.2f for two digits after the point, %g for the shortest form, and %s for text.
name = 'R2';
fprintf('whole: %d\n', 7)
fprintf('decimal with two digits: %.2f\n', pi)
fprintf('shortest form: %g\n', 0.000125)
fprintf('%s is %g ohm\n', name, R2)

%% Step 4: Your own small function
%ar: الدالة آلة صغيرة: ندخل فيها أرقامًا وتخرج جوابًا. نكتب اسمها ثم = ثم @ ثم المدخلات بين قوسين ثم القانون.
%ar: هنا صنعنا آلة لمقسّم الجهد، وآلة للمقاومتين على التوازي.
%en: A function is a small machine: we put numbers in and an answer comes out. We write its name, then =, then @, then the inputs between brackets, then the rule.
%en: Here we made a machine for the voltage divider, and a machine for two resistors side by side.
divider = @(Vs, Ra, Rb) Vs .* Rb ./ (Ra + Rb);
side_by_side = @(a, b) a .* b ./ (a + b);
fprintf('divider(12, 6000, 3000) = %g V\n', divider(12, 6000, 3000))
fprintf('3000 and 6000 side by side = %g ohm\n', side_by_side(3000, 6000))
%check: abs(divider(12, 6000, 3000) - 4) < 1e-12 && abs(side_by_side(3000, 6000) - 2000) < 1e-9

%% Step 5: Give the machine a whole list
%ar: لأننا كتبنا النقطة في .* و ./ داخل الدالة، تقبل الدالة قائمة كاملة. نحسب الخرج لأربعة أحمال في سطر واحد.
%en: Because we wrote the dot in .* and ./ inside the function, it accepts a whole list. We find the output for four loads in one line.
load_R = [1000 3000 10000 100000];                       % four loads
Vo = divider(12, 6000, side_by_side(3000, load_R));      % the load sits beside the 3000 ohm
fprintf('load %8g ohm gives %.3f V\n', [load_R; Vo])
%check: Vo(1) < Vo(2) && Vo(2) < Vo(3) && Vo(3) < Vo(4)

%%! Project idea: a function that returns two answers
%ar: للدوال الأطول نكتب function في آخر السكربت. هذه الدالة تأخذ قائمة مقاومات وترجع جوابين: المجموع على التوالي وعلى التوازي.
%ar: قسّم مشروعك إلى دوال صغيرة، كل دالة تعمل شيئًا واحدًا، فيسهل اختبارها.
%en: For longer functions we write function at the end of the script. This function takes a list of resistors and returns two answers: the total in a row and side by side.
%en: Split your project into small functions, each doing one thing, so they are easy to test.
[in_a_row, side_by_side_total] = combine([2 3 6]);
fprintf('In a row: %g ohm\n', in_a_row)
fprintf('Side by side: %g ohm\n', side_by_side_total)
%check: in_a_row == 11 && abs(side_by_side_total - 1) < 1e-12

function [in_a_row, side_by_side_total] = combine(R)
% COMBINE  total resistance of a list, in a row and side by side
    in_a_row = sum(R);
    side_by_side_total = 1 / sum(1 ./ R);
end
