% Circuits 1 — The Circuit Variables
%title: The Four Circuit Variables
%ar-title: متغيرات الدائرة الأربعة
%lesson: c1-variables-1
%course: circuits-1

%% Step 1: Current
%ar: عندنا مصدر 12 فولت يغذي حملًا مقاومته 6 أوم. التيار هو كمية الشحنة التي تمر في الثانية. نحسبه من قانون أوم: التيار = الجهد ÷ المقاومة.
%en: We have a 12 volt source feeding a load of 6 ohm. Current is the amount of charge passing each second. We find it from Ohm's law: current = voltage ÷ resistance.
voltage = 12;                            % volts
resistance = 6;                          % ohms
current = voltage / resistance;          % amps
fprintf('Current = %g A\n', current)
%check: current == 2

%% Step 2: Power
%ar: القدرة هي سرعة تحويل الطاقة، وتقاس بالواط. القدرة = الجهد × التيار.
%en: Power is how fast energy is converted, measured in watts. Power = voltage × current.
power_in_watts = voltage * current;
fprintf('Power = %g W\n', power_in_watts)
%check: power_in_watts == 24

%% Step 3: Energy
%ar: الطاقة هي القدرة مضروبة في الزمن، وتقاس بالجول. إذا عمل الحمل دقيقة واحدة، أي 60 ثانية: الطاقة = 24 × 60.
%en: Energy is power multiplied by time, measured in joules. If the load works for one minute, that is 60 seconds: energy = 24 × 60.
seconds = 60;
energy = power_in_watts * seconds;
fprintf('Energy = %g J\n', energy)
%check: energy == 1440

%% Step 4: Which element is which?
%ar: نصنّف العناصر: المصدر يعطي طاقة. المقاومة عنصر خامل، تأخذ الطاقة ولا تخزنها. والمكثف والملف عنصران مفاعلان يخزنان الطاقة ثم يعيدانها.
%en: We sort the elements: the source gives energy. The resistor is a passive element, it takes the energy and does not store it. The capacitor and the coil are reactive elements, they store the energy and then give it back.
names = {'battery', 'resistor', 'capacitor', 'coil'};
kinds = {'source', 'passive, does not store', 'reactive, stores energy', 'reactive, stores energy'};
for k = 1:4
    fprintf('%-10s : %s\n', names{k}, kinds{k})
end

%%! Project idea: energy over a day
%ar: مشروع: نفس الحمل (24 واط) يعمل ساعات مختلفة. نرسم الطاقة بالكيلوواط ساعة، وهي الوحدة التي في فاتورة الكهرباء. الطاقة تكبر بانتظام مع الزمن.
%en: Project: the same load (24 watts) works for different hours. We draw the energy in kilowatt-hours, the unit on the electricity bill. The energy grows steadily with time.
hours = 0:24;
energy_kwh = power_in_watts * hours / 1000;
plot(hours, energy_kwh, '-o')
grid on
xlabel('hours of work')
ylabel('energy (kWh)')
title('Energy = power x time (a 24 W load)')
fprintf('Energy after 24 hours = %.3f kWh\n', energy_kwh(end))
%check: abs(energy_kwh(end) - 0.576) < 1e-12
