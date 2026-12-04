% MATLAB from zero — 5: conditions and loops
%title: MATLAB from Zero 5: Conditions and Loops
%ar-title: MATLAB من الصفر 5: الشروط والحلقات
%course: intro
%level: 5

%% Step 1: Ask a question with if
%ar: الأمر if يسأل سؤالًا. إذا كان الجواب «نعم» ينفذ الأوامر التي بعده، وإذا كان «لا» يتجاوزها. وبعد else نكتب ما نفعله إذا كان الجواب لا.
%ar: علامات المقارنة: > أكبر، < أصغر، == يساوي. لاحظ أن المساواة علامتان ==.
%en: The command if asks a question. If the answer is "yes" it runs the commands after it, and if "no" it skips them. After else we write what to do when the answer is no.
%en: The comparison signs: > is bigger, < is smaller, == is equal. Notice that equal is two signs ==.
power_of_element = 24;                    % watts
if power_of_element > 0
    disp('The element absorbs power')
else
    disp('The element does not absorb power')
end
%check: power_of_element > 0

%% Step 2: Three answers with elseif
%ar: إذا كان عندنا أكثر من احتمال نضيف elseif. MATLAB يجرب الأسئلة بالترتيب، وينفذ أول جواب «نعم» ثم يخرج.
%ar: هنا القدرة سالبة، فالعنصر يعطي قدرة للدائرة.
%en: If we have more than two possibilities we add elseif. MATLAB tries the questions in order, runs the first "yes" and then leaves.
%en: Here the power is negative, so the element gives power to the circuit.
power_of_element = -24;                   % watts
if power_of_element > 0
    fprintf('absorbs %g W\n', power_of_element)
elseif power_of_element < 0
    fprintf('delivers %g W\n', -power_of_element)
else
    disp('no power')
end
%check: power_of_element < 0

%% Step 3: Repeat with for
%ar: الأمر for يكرر الأوامر لكل رقم في القائمة. في كل دورة يأخذ المتغير رقمًا جديدًا من القائمة حتى تنتهي.
%ar: هنا نجرب ثلاث مقاومات R2 في مقسّم الجهد، ونطبع سطرًا لكل واحدة.
%en: The command for repeats the commands for every number in the list. In each round the variable takes a new number from the list until it ends.
%en: Here we try three resistors R2 in a voltage divider, and print one line for each.
source_voltage = 12;
R1 = 1000;
for R2 = [1000 2000 5000]
    Vout = source_voltage * R2 / (R1 + R2);
    fprintf('R2 = %g ohm gives %.3f V\n', R2, Vout)
end
%check: abs(Vout - 12 * 5000 / 6000) < 1e-12

%% Step 4: Keep the answers in a list
%ar: لنحفظ نتائج الحلقة نجهز قائمة من الأصفار بـ zeros، ثم نملأ مكان كل دورة بالرقم k. كل رقم يساوي مجموع الرقمين قبله.
%en: To keep the answers of the loop we prepare a list of zeros with zeros, then fill the place number k in each round. Each number equals the sum of the two before it.
count = 6;
numbers = zeros(1, count);                % six empty places
numbers(1) = 1;
numbers(2) = 1;
for k = 3:count
    numbers(k) = numbers(k - 1) + numbers(k - 2);
end
disp(numbers)
%check: isequal(numbers, [1 1 2 3 5 8])

%% Step 5: Repeat until a goal with while
%ar: الأمر while يكرر ما دام الشرط صحيحًا. السؤال: كم ثابت زمن يحتاج المكثف ليصل إلى 99% من الشحنة الكاملة؟
%en: The command while repeats as long as the condition is true. The question: how many time constants does a capacitor need to reach 99% of the full charge?
k = 0;                                    % number of time constants
while 1 - exp(-k) < 0.99
    k = k + 1;
end
fprintf('%d time constants give %.2f%% of the final value\n', k, 100 * (1 - exp(-k)))
%check: k == 5

%% Step 6: Loop or list?
%ar: في MATLAB الحساب على القائمة كلها أقصر وأسرع غالبًا من الحلقة. السطران هنا يعطيان نفس الجواب.
%en: In MATLAB, working on the whole list is often shorter and faster than a loop. The two ways here give the same answer.
n = 0:9;
total_loop = 0;
for k = n
    total_loop = total_loop + 0.5 ^ k;     % add one number each round
end
total_list = sum(0.5 .^ n);                % all at once
fprintf('loop: %.6f   list: %.6f\n', total_loop, total_list)
%check: abs(total_loop - total_list) < 1e-12

%%! Project idea: search for the best resistor
%ar: مشروع: نريد خرجًا قريبًا من 5 فولت من مصدر 12 فولت مع R1 = 1 كيلو أوم. الحلقة تجرب قيم المقاومات القياسية E12 وتحتفظ بالأقرب.
%en: Project: we want an output close to 5 volts from a 12 volt source with R1 = 1 kilo-ohm. The loop tries the standard E12 resistor values and keeps the closest.
E12 = [1 1.2 1.5 1.8 2.2 2.7 3.3 3.9 4.7 5.6 6.8 8.2];
smallest_error = Inf;                     % start with a very big error
for multiplier = [100 1000 10000]
    for m = E12
        R2 = m * multiplier;
        Vout = 12 * R2 / (1000 + R2);
        if abs(Vout - 5) < smallest_error
            smallest_error = abs(Vout - 5);
            best_R2 = R2;
            best_Vout = Vout;
        end
    end
end
fprintf('The best R2 is %g ohm and it gives %.3f V\n', best_R2, best_Vout)
%check: best_R2 == 680
