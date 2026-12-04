% Circuits 1 — Circuits Containing Dependent Sources
%title: A Dependent Source in the Equations
%ar-title: المصدر التابع داخل المعادلات
%lesson: c1-elements-4
%course: circuits-1

%% Step 1: Write the equations of Fig. 2.22
%ar: المجهولان هما iΔ و i0. KVL في الحلقة اليسرى: 5 iΔ + 20 i0 = 500. و KCL عند العقدة b: التيار i0 = iΔ + 5 iΔ، أي 6 iΔ − i0 = 0.
%ar: المصدر التابع لا يحتاج حيلة خاصة: يدخل في المعادلة كأنه معامل عادي في المصفوفة.
%en: The unknowns are iΔ and i0. KVL in the left loop: 5 iΔ + 20 i0 = 500. And KCL at node b: the current i0 = iΔ + 5 iΔ, that is 6 iΔ − i0 = 0.
%en: The dependent source needs no special trick: it enters the equation like an ordinary number in the matrix.
A = [5 20; 6 -1];                        % one row for each equation
b = [500; 0];
disp(A)
%check: A(2, 1) == 6

%% Step 2: Solve and find v0
%ar: نحل بـ A \ b فنحصل على iΔ ثم i0. بعدها الجهد v0 هو جهد المقاومة 20 أوم: v0 = 20 × i0.
%en: We solve with A \ b and get iΔ and then i0. Then the voltage v0 is the voltage of the 20 ohm resistor: v0 = 20 × i0.
x = A \ b;
i_delta = x(1);
i0 = x(2);
v0 = 20 * i0;
fprintf('iDelta = %g A\n', i_delta)
fprintf('i0 = %g A\n', i0)
fprintf('v0 = %g V\n', v0)
%check: abs(i_delta - 4) < 1e-12 && abs(i0 - 24) < 1e-12 && abs(v0 - 480) < 1e-9

%% Step 3: Example 2.10, find the currents
%ar: مثال 2.10: من الحلقة اليسرى 10 = 6 is، فنجد is. ومن الحلقة الثانية 3 is = (2 + 3) i0، فنجد i0. ثم vo = 3 × i0.
%en: Example 2.10: from the left loop 10 = 6 is, so we find is. And from the second loop 3 is = (2 + 3) i0, so we find i0. Then vo = 3 × i0.
is = 10 / 6;
i0 = 3 * is / 5;
vo = 3 * i0;
fprintf('is = %.3f A\n', is)
fprintf('i0 = %g A\n', i0)
fprintf('vo = %g V\n', vo)
%check: abs(is - 5 / 3) < 1e-12 && abs(i0 - 1) < 1e-12 && abs(vo - 3) < 1e-12

%% Step 4: Do the powers add up?
%ar: نحسب القدرة التي يعطيها المصدران، والقدرة التي تأخذها المقاومات. المصدر التابع يعطي أو يأخذ مثل أي عنصر.
%ar: النتيجة: ما يعطيه المصدران يساوي ما تأخذه المقاومات، وهو 21.7 واط.
%en: We find the power the two sources deliver, and the power the resistors absorb. The dependent source delivers or absorbs like any element.
%en: The result: what the two sources deliver equals what the resistors absorb, which is 21.7 watts.
delivered = (10 * is) + (3 * is) * i0;
absorbed = is ^ 2 * 6 + i0 ^ 2 * 2 + i0 ^ 2 * 3;
fprintf('sources deliver %.2f W\n', delivered)
fprintf('resistors absorb %.2f W\n', absorbed)
%check: abs(delivered - absorbed) < 1e-9 && abs(absorbed - 21.67) < 0.01

%%! Project idea: change the gain of the dependent source
%ar: مشروع: نغيّر معامل المصدر التابع (في المثال هو 5) من 0 إلى 10، ونرسم v0 في كل مرة. كلما زاد المعامل زاد التيار في المقاومة 20 أوم.
%en: Project: we change the gain of the dependent source (it is 5 in the example) from 0 to 10, and draw v0 each time. The bigger the gain, the bigger the current in the 20 ohm resistor.
gain = 0:0.5:10;
v0_list = zeros(size(gain));
for k = 1:numel(gain)
    x = [5 20; 1 + gain(k) -1] \ [500; 0];
    v0_list(k) = 20 * x(2);
end
plot(gain, v0_list, '-o')
grid on
xlabel('gain of the dependent source')
ylabel('v_0 (V)')
title('v_0 against the gain (the lecture uses 5)')
fprintf('gain 5 gives v0 = %g V\n', v0_list(gain == 5))
%check: abs(v0_list(gain == 5) - 480) < 1e-9
