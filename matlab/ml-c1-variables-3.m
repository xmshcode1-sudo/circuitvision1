% Circuits 1 — The Passive Sign Convention
%title: The Passive Sign Convention
%ar-title: اصطلاح الإشارة الخاملة
%lesson: c1-variables-3
%course: circuits-1

%% Step 1: The rule
%ar: القاعدة: إذا دخل التيار من الطرف الموجب (+) للعنصر فالقدرة p = v × i. إذا خرجت القدرة موجبة فالعنصر يمتص قدرة، وإذا خرجت سالبة فهو يعطي قدرة.
%ar: مثال: هبوط جهد 4 فولت وتيار 3 أمبير يدخل من الطرف الموجب.
%en: The rule: if the current enters from the positive end (+) of the element then the power p = v × i. If the power comes out positive the element absorbs power, and if it comes out negative it delivers power.
%en: Example: a voltage drop of 4 volts and a current of 3 amps entering from the positive end.
v = 4;                                   % volts
i = 3;                                   % amps, entering at +
p = v * i;
fprintf('p = %g W\n', p)
if p > 0
    disp('The element absorbs power')
else
    disp('The element delivers power')
end
%check: p == 12

%% Step 2: The four cases of the lecture
%ar: في الحالتين الأوليين يدخل التيار من الطرف الموجب فـ i = +3. وفي الأخيرتين يخرج منه فنكتب i = −3. ثم نحسب p = v × i لكل حالة ونحكم.
%en: In the first two cases the current enters from the positive end so i = +3. In the last two it leaves from it so we write i = −3. Then we find p = v × i for each case and decide.
voltages = [4 4 4 4];
currents = [3 3 -3 -3];
powers = voltages .* currents;
letters = 'abcd';
for k = 1:4
    if powers(k) > 0
        kind = 'absorbing';
    else
        kind = 'delivering';
    end
    fprintf('(%c) v = %+g V, i = %+g A, p = %+g W: %s\n', letters(k), voltages(k), currents(k), powers(k), kind)
end
%check: isequal(powers, [12 12 -12 -12])

%% Step 3: The same element with the arrow reversed
%ar: إذا عكسنا سهم التيار فإن التيار يدخل من الطرف السالب، فنكتب p = −v × i. القيمة الجديدة لـ i معكوسة أيضًا، فيبقى الجواب الفيزيائي نفسه.
%en: If we reverse the current arrow the current enters from the negative end, so we write p = −v × i. The new value of i is also reversed, so the physical answer stays the same.
p_first = v * i;                         % current enters at +
p_reversed = -v * (-i);                  % arrow reversed
fprintf('first arrow: %g W, reversed arrow: %g W\n', p_first, p_reversed)
%check: p_first == p_reversed

%%! Project idea: a helper for any case
%ar: مشروع: جدول فيه أربع حالات: الجهد والتيار وهل يدخل التيار من + (الرقم 1) أو من − (الرقم 0). نحسب القدرة بإشارتها الصحيحة ونرسمها.
%en: Project: a table with four cases: the voltage, the current and whether the current enters at + (the number 1) or at − (the number 0). We find the power with the right sign and draw it.
cases = [4 3 1; 4 3 0; -5 2 1; 6 -2 0];
powers = zeros(1, 4);
for k = 1:4
    if cases(k, 3) == 1
        sign_of_rule = 1;                % enters at +
    else
        sign_of_rule = -1;               % enters at -
    end
    powers(k) = sign_of_rule * cases(k, 1) * cases(k, 2);
    fprintf('case %d: p = %+g W\n', k, powers(k))
end
bar(powers)
grid on
xlabel('case')
ylabel('power (W)')
title('Positive = absorbing, negative = delivering')
%check: isequal(powers, [12 -12 -10 12])
