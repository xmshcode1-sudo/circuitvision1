% Circuits 1 — rms Values
%title: rms Values and Average Power (Example 10.3)
%ar-title: القيمة الفعّالة والقدرة المتوسطة (مثال 10.3)
%lesson: c1-power-3
%course: circuits-1

%% Step 1: The rms value of a sine wave
%ar: القيمة الفعّالة (rms) هي قيمة الجهد المستمر DC الذي يعطي نفس الحرارة في المقاومة. للموجة الجيبية هي القيمة العظمى ÷ جذر 2.
%ar: مثال 10.3: القيمة العظمى 625 فولت على مقاومة 50 أوم.
%en: The rms value is the value of the DC voltage that gives the same heat in the resistor. For a sine wave it is the peak value ÷ the square root of 2.
%en: Example 10.3: the peak value is 625 volts across a 50 ohm resistor.
voltage_peak = 625;                      % volts
resistance = 50;                         % ohms
voltage_rms = voltage_peak / sqrt(2);
fprintf('Vrms = %.2f V\n', voltage_rms)
%check: abs(voltage_rms - 441.94) < 0.01

%% Step 2: Power from the voltage
%ar: القدرة المتوسطة في المقاومة = (الجهد الفعّال)² ÷ المقاومة. نفس قانون DC لكن بالقيمة الفعّالة.
%en: The average power in the resistor = (the rms voltage)² ÷ the resistance. The same rule as DC but with the rms value.
power_from_voltage = voltage_rms ^ 2 / resistance;
fprintf('P = %.2f W\n', power_from_voltage)
%check: abs(power_from_voltage - 3906.25) < 1e-9

%% Step 3: Power from the current
%ar: نجد التيار الأعظم = 625 ÷ 50، ثم التيار الفعّال، ثم القدرة = (التيار الفعّال)² × المقاومة. نحصل على نفس الجواب.
%en: We find the peak current = 625 ÷ 50, then the rms current, then the power = (the rms current)² × the resistance. We get the same answer.
current_peak = voltage_peak / resistance;
current_rms = current_peak / sqrt(2);
power_from_current = current_rms ^ 2 * resistance;
fprintf('Irms = %.2f A\n', current_rms)
fprintf('P = %.2f W\n', power_from_current)
%check: abs(power_from_current - 3906.25) < 1e-9

%% Step 4: The rms value gives the same heat as DC
%ar: نتأكد بالحساب: نجمع الطاقة في دورة كاملة للجهد الجيبي بدالة trapz، ونقارنها بطاقة جهد DC يساوي القيمة الفعّالة. الرقمان متساويان.
%en: We make sure by calculating: we add up the energy in one full period of the sine voltage with the function trapz, and compare it with the energy of a DC voltage equal to the rms value. The two numbers are equal.
w = 377;                                 % rad/s
period = 2 * pi / w;
t = linspace(0, period, 20001);
energy_ac = trapz(t, (voltage_peak * cos(w * t)) .^ 2 / resistance);
energy_dc = voltage_rms ^ 2 / resistance * period;
fprintf('energy in one period: AC = %.4f J, DC = %.4f J\n', energy_ac, energy_dc)
%check: abs(energy_ac - energy_dc) < 1e-6

%%! Project idea: rms of other waves
%ar: مشروع: القيمة الفعّالة تعتمد على شكل الموجة. نقارن الجيبية (0.707) بالمربعة (1) والمثلثية (0.577) وكلها بسعة 1.
%en: Project: the rms value depends on the shape of the wave. We compare the sine (0.707) with the square (1) and the triangle (0.577), all with amplitude 1.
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
%check: abs(rms_values(1) - 0.7071) < 1e-3 && abs(rms_values(3) - 0.5774) < 1e-3
