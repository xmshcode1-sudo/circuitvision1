% MATLAB from zero — 3: plotting
%title: MATLAB from Zero 3: Plotting
%ar-title: MATLAB من الصفر 3: الرسم البياني
%course: intro
%level: 3

%% Step 1: Make the time points
%ar: لنرسم شيئًا نحتاج قائمة للزمن. نصنعها بـ linspace: هنا 400 نقطة من 0 إلى 2 ميلي ثانية.
%en: To draw something we need a list for the time. We make it with linspace: here 400 points from 0 to 2 milliseconds.
t = linspace(0, 2e-3, 400);                 % time in seconds
fprintf('We made %d time points\n', length(t))
%check: length(t) == 400

%% Step 2: Calculate the wave
%ar: نحسب الجهد في كل لحظة: موجة جيبية قيمتها العظمى 10 فولت وترددها 1000 هرتز.
%ar: النتيجة قائمة فيها 400 جهد، واحد لكل لحظة.
%en: We calculate the voltage at every moment: a sine wave with a peak of 10 volts and a frequency of 1000 hertz.
%en: The result is a list of 400 voltages, one for each moment.
voltage = 10 * sin(2 * pi * 1000 * t);      % 1000 Hz, 10 V peak
fprintf('The largest voltage is %.2f V\n', max(voltage))
%check: max(voltage) > 9.99 && max(voltage) <= 10

%% Step 3: Draw it
%ar: الأمر plot يأخذ قائمتين: الأولى للمحور الأفقي والثانية للرأسي. ضربنا الزمن في 1000 ليصير بالمللي ثانية.
%ar: لا ننسى أبدًا اسم كل محور ووحدته، وعنوانًا للرسم.
%en: The command plot takes two lists: the first for the horizontal axis and the second for the vertical one. We multiplied the time by 1000 to get milliseconds.
%en: We never forget a name and a unit for each axis, and a title for the plot.
plot(t * 1000, voltage)
xlabel('time (ms)')
ylabel('voltage (V)')
title('A 1 kHz sine wave')
grid on

%% Step 4: Two curves in one picture
%ar: الأمر hold on يبقي الرسم القديم ويضيف فوقه. 'r--' تعني خطًا أحمر متقطعًا. و legend يكتب اسم كل منحنى بنفس الترتيب.
%en: The command hold on keeps the old plot and adds on top of it. 'r--' means a red dashed line. And legend writes the name of each curve in the same order.
current = 2 * sin(2 * pi * 1000 * t - pi / 3);     % current is a little late
figure
plot(t * 1000, voltage)
hold on
plot(t * 1000, 5 * current, 'r--')
hold off
xlabel('time (ms)')
legend('voltage (V)', '5 x current (A)')
title('Voltage and current')
grid on

%% Step 5: Two pictures in one window
%ar: subplot(2,1,k) يقسم النافذة إلى صفين وعمود واحد ويرسم في الجزء رقم k. مفيد لوضع الدخل فوق الخرج.
%en: subplot(2,1,k) divides the window into two rows and one column and draws in part number k. It is useful to put the input above the output.
figure
subplot(2, 1, 1)
plot(t * 1000, voltage)
ylabel('voltage (V)')
title('The voltage')
subplot(2, 1, 2)
plot(t * 1000, voltage .* current)
ylabel('power (W)')
xlabel('time (ms)')
title('The power')

%% Step 6: Draw separate dots with stem
%ar: الإشارة المتقطعة نرسمها بـ stem: عمود صغير عند كل رقم صحيح n. وليس بـ plot الذي يصل النقاط بخط.
%ar: سنحتاج هذا كثيرًا في مادة الإشارات والنظم.
%en: A discrete signal is drawn with stem: a small stick at every whole number n. Not with plot, which joins the points with a line.
%en: We will need this a lot in the Signals and Systems course.
n = 0:15;
x = 0.8 .^ n;                                % each number is 0.8 times the one before
figure
stem(n, x, 'filled')
xlabel('n')
ylabel('x[n]')
title('x[n] = 0.8^n')
grid on
%check: abs(x(2) - 0.8) < 1e-12

%%! Project idea: a wave from three numbers
%ar: فكرة مشروع: موجة جيبية نصنعها من ثلاثة أرقام فقط: السعة والتردد والطور. غيّرها وشاهد الرسم يتغير.
%ar: ولحفظ الرسم صورةً للتقرير نكتب saveas(gcf, 'wave.png') بعد الرسم.
%en: Project idea: a sine wave made from only three numbers: the amplitude, the frequency and the phase. Change them and watch the plot change.
%en: To save the plot as a picture for your report, we write saveas(gcf, 'wave.png') after drawing it.
amplitude = 5;                               % volts
frequency = 50;                              % hertz
phase = pi / 4;                              % radians
t = linspace(0, 3 / frequency, 600);         % three full waves
figure
plot(t * 1000, amplitude * cos(2 * pi * frequency * t + phase))
xlabel('time (ms)')
ylabel('voltage (V)')
title(sprintf('A = %g V, f = %g Hz', amplitude, frequency))
grid on
