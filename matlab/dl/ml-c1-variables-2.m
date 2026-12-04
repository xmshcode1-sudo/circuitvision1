% Circuits 1 — Charge, Current and Voltage
%title: Charge, Current and Voltage
%ar-title: الشحنة والتيار والجهد
%lesson: c1-variables-2
%course: circuits-1

%% Step 1: Current from charge
%ar: شحنة مقدارها 120 كولوم تمر بانتظام خلال دقيقة، أي 60 ثانية. التيار = الشحنة ÷ الزمن. هذا عدد الكولومات في كل ثانية، ويقاس بالأمبير.
charge = 120;                            % coulombs
time = 60;                               % seconds
current = charge / time;
fprintf('Current = %g A\n', current)

%% Step 2: Voltage from energy
%ar: نقل هذه الشحنة احتاج طاقة 1440 جول. الجهد = الطاقة ÷ الشحنة، أي كم جولًا نعطي لكل كولوم.
energy = 1440;                           % joules
voltage = energy / charge;
fprintf('Voltage = %g V\n', voltage)

%% Step 3: How many electrons?
%ar: كل أمبير يعني مرور 6.24 × 10 أس 18 إلكترونًا في الثانية. نضرب التيار في هذا الرقم الكبير، ونكتبه بالحرف e.
electrons_per_second = current * 6.24e18;
fprintf('Electrons per second = %.4g\n', electrons_per_second)

%% Step 4: Current as a slope
%ar: إذا تغيرت الشحنة مع الزمن فالتيار هو ميل منحنى الشحنة، أي مشتقتها. نأخذ q = 2t. الدالة diff تعطي الفرق بين كل نقطتين متجاورتين.
%ar: نقسم فرق الشحنة على فرق الزمن، فنحصل على 2 أمبير في كل لحظة.
t = linspace(0, 5, 501);
q = 2 * t;
i = diff(q) ./ diff(t);
fprintf('Current from the slope: smallest %.3f A, largest %.3f A\n', min(i), max(i))

%%! Project idea: direct and alternating current
%ar: مشروع: نرسم تيارًا مستمرًا DC يبقى ثابتًا، وتيارًا مترددًا AC يعكس اتجاهه دوريًا. التيار السالب يعني أنه يمشي في الاتجاه المعاكس.
ts = linspace(0, 0.05, 600);
plot(ts, 2 * ones(size(ts)), ts, 2 * cos(2 * pi * 60 * ts))
grid on
xlabel('time (s)')
ylabel('current (A)')
legend('DC', 'AC (60 Hz)')
title('Direct and alternating current')
