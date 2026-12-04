% MATLAB from zero — 7: from a script to a project
%title: MATLAB from Zero 7: From a Script to a Project
%ar-title: MATLAB من الصفر 7: من سكربت إلى مشروع
%course: intro
%level: 7

%% Step 1: Start with a small script that works
%ar: كل مشروع يبدأ بسكربت صغير يعمل ونتيجته صحيحة. هنا: شحن مكثف عبر مقاومة. نتأكد من ثابت الزمن قبل أي توسعة.
%en: Every project starts with a small script that works and gives a correct answer. Here: charging a capacitor through a resistor. We check the time constant before any growth.
R = 10e3;                                % ohms
C = 47e-9;                               % farads
Vs = 10;                                 % volts
tau = R * C;                             % time constant
t = linspace(0, 5 * tau, 500);           % from 0 to 5 time constants
vc = Vs * (1 - exp(-t / tau));           % capacitor voltage
fprintf('tau = %.3f ms\n', tau * 1000)
fprintf('after one tau the voltage is %.3f V\n', interp1(t, vc, tau))
%check: abs(tau - 0.47e-3) < 1e-12 && abs(interp1(t, vc, tau) - 6.321) < 0.01

%% Step 2: Put the numbers in one drawer
%ar: اجمع كل الأرقام التي قد تتغير في مكان واحد في أول الملف. نستخدم درجًا اسمه p فيه صناديق مكتوب عليها: p.R و p.C و p.Vs.
%ar: هكذا نغيّر التصميم من مكان واحد فقط.
%en: Put all the numbers that may change in one place at the top of the file. We use a drawer called p that has boxes with labels: p.R, p.C and p.Vs.
%en: This way we change the design from one place only.
p.R = 10e3;
p.C = 47e-9;
p.Vs = 10;
fprintf('R = %g, C = %g, Vs = %g\n', p.R, p.C, p.Vs)
%check: p.R * p.C == tau

%% Step 3: Ask "what if?"
%ar: المشروع الحقيقي يجيب عن سؤال «ماذا لو؟». نرسم الشحن لأربع قيم للمقاومة فوق بعض بحلقة for.
%ar: كلما كبرت المقاومة صار الشحن أبطأ.
%en: A real project answers the question "what if?". We draw the charging for four resistor values on top of each other with a for loop.
%en: The bigger the resistor, the slower the charging.
figure
hold on
for Rk = [2.2e3 4.7e3 10e3 22e3]
    tau_k = Rk * p.C;
    plot(t * 1000, p.Vs * (1 - exp(-t / tau_k)))
end
hold off
grid on
xlabel('time (ms)')
ylabel('capacitor voltage (V)')
legend('2.2 k', '4.7 k', '10 k', '22 k', 'Location', 'southeast')
title('Charging for four values of R')

%% Step 4: Save the answers in a file
%ar: نحفظ النتائج في ملف CSV يفتحه Excel: fopen يفتح الملف، fprintf يكتب فيه، fclose يغلقه.
%en: We save the answers in a CSV file that Excel can open: fopen opens the file, fprintf writes in it, fclose closes it.
f = fopen('charging.csv', 'w');
fprintf(f, 'time_ms,voltage_V\n');
fprintf(f, '%.5f,%.5f\n', [t(1:50:end) * 1000; vc(1:50:end)]);
fclose(f);
fprintf('saved %d rows to charging.csv\n', numel(t(1:50:end)))
delete('charging.csv');
%check: numel(t(1:50:end)) == 10

%% Step 5: Let the program check itself
%ar: نكتب اختبارًا يتأكد بنفسه: assert يوقف البرنامج ويكتب رسالة إذا كان الشرط خطأ. هكذا نعرف فورًا إذا كسر تعديلٌ شيئًا.
%en: We write a test that checks by itself: assert stops the program and writes a message if the condition is wrong. This way we know at once if a change broke something.
assert(abs(p.R * p.C - 0.47e-3) < 1e-12, 'The time constant changed!')
disp('All checks passed')

%%! Project idea: compare theory with your lab readings
%ar: فكرة المشروع: قارن النظرية بقياساتك من المعمل. ضع قراءاتك في قائمة، وارسمها فوق المنحنى النظري، واحسب نسبة الخطأ. هذا تقرير معمل كامل.
%ar: ويمكنك بعد ذلك تحويل الحساب إلى دالة، أو بناء واجهة بأزرار من App Designer في MATLAB.
%en: Project idea: compare the theory with your lab readings. Put your readings in a list, draw them on top of the theory curve, and find the percentage error. This is a complete lab report.
%en: After that you can turn the calculation into a function, or build a window with buttons from App Designer in MATLAB.
measured_time = [0.47 1.0 1.5 2.0];            % milliseconds (example readings)
measured_voltage = [6.34 8.81 9.59 9.86];      % volts (from the virtual lab, Experiment 1)
theory = p.Vs * (1 - exp(-measured_time * 1e-3 / tau));
error_percent = abs(theory - measured_voltage) ./ theory * 100;
fprintf('t = %.2f ms: theory %.3f V, measured %.2f V, error %.2f%%\n', [measured_time; theory; measured_voltage; error_percent])
figure
plot(t * 1000, vc)
hold on
plot(measured_time, measured_voltage, 'o')
hold off
grid on
xlabel('time (ms)')
ylabel('capacitor voltage (V)')
legend('theory', 'measured', 'Location', 'southeast')
title('Theory against the lab')
