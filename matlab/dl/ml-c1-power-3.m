% Circuits 1 — rms Values
%title: rms Values and Average Power (Example 10.3)
%ar-title: القيمة الفعّالة والقدرة المتوسطة (مثال 10.3)
%lesson: c1-power-3
%course: circuits-1

%% Step 1: The rms value of a sine wave
%ar: القيمة الفعّالة (rms) هي قيمة الجهد المستمر DC الذي يعطي نفس الحرارة في المقاومة. للموجة الجيبية هي القيمة العظمى ÷ جذر 2.
%ar: مثال 10.3: القيمة العظمى 625 فولت على مقاومة 50 أوم.
voltage_peak = 625;                      % volts
resistance = 50;                         % ohms
voltage_rms = voltage_peak / sqrt(2);
fprintf('Vrms = %.2f V\n', voltage_rms)

%% Step 2: Power from the voltage
%ar: القدرة المتوسطة في المقاومة = (الجهد الفعّال)² ÷ المقاومة. نفس قانون DC لكن بالقيمة الفعّالة.
power_from_voltage = voltage_rms ^ 2 / resistance;
fprintf('P = %.2f W\n', power_from_voltage)

%% Step 3: Power from the current
%ar: نجد التيار الأعظم = 625 ÷ 50، ثم التيار الفعّال، ثم القدرة = (التيار الفعّال)² × المقاومة. نحصل على نفس الجواب.
current_peak = voltage_peak / resistance;
current_rms = current_peak / sqrt(2);
power_from_current = current_rms ^ 2 * resistance;
fprintf('Irms = %.2f A\n', current_rms)
fprintf('P = %.2f W\n', power_from_current)

%% Step 4: The rms value gives the same heat as DC
%ar: نتأكد بالحساب: نجمع الطاقة في دورة كاملة للجهد الجيبي بدالة trapz، ونقارنها بطاقة جهد DC يساوي القيمة الفعّالة. الرقمان متساويان.
w = 377;                                 % rad/s
period = 2 * pi / w;
t = linspace(0, period, 20001);
energy_ac = trapz(t, (voltage_peak * cos(w * t)) .^ 2 / resistance);
energy_dc = voltage_rms ^ 2 / resistance * period;
fprintf('energy in one period: AC = %.4f J, DC = %.4f J\n', energy_ac, energy_dc)

%%! Project idea: rms of other waves
%ar: مشروع: القيمة الفعّالة تعتمد على شكل الموجة. نقارن الجيبية (0.707) بالمربعة (1) والمثلثية (0.577) وكلها بسعة 1.
x = linspace(0, 1, 30001);
sine_wave = sin(2 * pi * x);
square_wave = sign(sin(2 * pi * x));
triangle_wave = 2 * abs(2 * (x - floor(x + 0.5))) - 1;
rms_values = [sqrt(mean(sine_wave .^ 2)), sqrt(mean(square_wave .^ 2)), sqrt(mean(triangle_wave .^ 2))];
fprintf('rms: sine %.4f, square %.4f, triangle %.4f\n', rms_values)
bar(rms_values)
grid on
set(gca, 'xticklabel', {'sine', 'square', 'triangle'})
ylabel('rms value (amplitude 1)')
title('The rms value depends on the shape')
