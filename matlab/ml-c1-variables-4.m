% Circuits 1 — Power and Energy
%title: Power Balance and Energy
%ar-title: توازن القدرة والطاقة
%lesson: c1-variables-4
%course: circuits-1

%% Step 1: Power of an element
%ar: عنصر عليه 4 فولت ويدخل فيه 3 أمبير من طرفه الموجب. القدرة = الجهد × التيار = 12 واط.
%en: An element has 4 volts across it and 3 amps entering from its positive end. The power = voltage × current = 12 watts.
voltage = 4;                             % volts
current = 3;                             % amps
power_in_watts = voltage * current;
fprintf('Power = %g W\n', power_in_watts)
%check: power_in_watts == 12

%% Step 2: Energy in two minutes
%ar: الطاقة = القدرة × الزمن. دقيقتان تساويان 120 ثانية، فالطاقة 12 × 120 = 1440 جول.
%en: Energy = power × time. Two minutes equal 120 seconds, so the energy is 12 × 120 = 1440 joules.
seconds = 120;
energy = power_in_watts * seconds;
fprintf('Energy in 2 minutes = %g J\n', energy)
%check: energy == 1440

%% Step 3: When the power changes, add it up
%ar: إذا تغيرت القدرة مع الزمن فالطاقة هي المساحة تحت منحنى القدرة، أي تكامله. الدالة trapz تجمع هذه المساحة.
%ar: نتأكد بقدرة ثابتة 12 واط خلال 120 ثانية: يجب أن نحصل على 1440 جول.
%en: If the power changes with time, the energy is the area under the power curve, that is its integral. The function trapz adds up this area.
%en: We check with a constant power of 12 watts during 120 seconds: we must get 1440 joules.
t = linspace(0, 120, 1201);
p = 12 * ones(size(t));
area_under_p = trapz(t, p);
fprintf('Area under the power curve = %.4f J\n', area_under_p)
%check: abs(area_under_p - 1440) < 1e-9

%%! Project idea: the power balance of a circuit
%ar: مشروع: في مثال 2.8 (الفصل الثاني) قدرات العناصر الأربعة: 450 و 90 و 360 و −900 واط. القدرة الموجبة تُمتص والسالبة تُعطى. المجموع يجب أن يكون صفرًا.
%en: Project: in Example 2.8 (chapter two) the powers of the four elements are 450, 90, 360 and −900 watts. Positive power is absorbed and negative power is delivered. The sum must be zero.
names = {'50 ohm', '10 ohm', '120 V source', '6 A source'};
P = [450 90 360 -900];
for k = 1:4
    fprintf('%-13s %+6g W\n', names{k}, P(k))
end
fprintf('sum = %g W\n', sum(P))
bar(P)
grid on
set(gca, 'xticklabel', names)
ylabel('power (W)')
title('Power balance: the bars add up to zero')
%check: sum(P) == 0
