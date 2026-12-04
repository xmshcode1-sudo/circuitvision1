% MATLAB from zero — 3: plotting
%title: MATLAB from Zero 3: Plotting
%ar-title: MATLAB من الصفر 3: الرسم البياني
%course: intro
%level: 3

%% Step 1: Make the time points
%ar: لنرسم شيئًا نحتاج قائمة للزمن. نصنعها بـ linspace: هنا 400 نقطة من 0 إلى 2 ميلي ثانية.
t = linspace(0, 2e-3, 400);                 % time in seconds
fprintf('We made %d time points\n', length(t))

%% Step 2: Calculate the wave
%ar: نحسب الجهد في كل لحظة: موجة جيبية قيمتها العظمى 10 فولت وترددها 1000 هرتز.
%ar: النتيجة قائمة فيها 400 جهد، واحد لكل لحظة.
voltage = 10 * sin(2 * pi * 1000 * t);      % 1000 Hz, 10 V peak
fprintf('The largest voltage is %.2f V\n', max(voltage))

%% Step 3: Draw it
%ar: الأمر plot يأخذ قائمتين: الأولى للمحور الأفقي والثانية للرأسي. ضربنا الزمن في 1000 ليصير بالمللي ثانية.
%ar: لا ننسى أبدًا اسم كل محور ووحدته، وعنوانًا للرسم.
plot(t * 1000, voltage)
xlabel('time (ms)')
ylabel('voltage (V)')
title('A 1 kHz sine wave')
grid on

%% Step 4: Two curves in one picture
%ar: الأمر hold on يبقي الرسم القديم ويضيف فوقه. 'r--' تعني خطًا أحمر متقطعًا. و legend يكتب اسم كل منحنى بنفس الترتيب.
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
n = 0:15;
x = 0.8 .^ n;                                % each number is 0.8 times the one before
figure
stem(n, x, 'filled')
xlabel('n')
ylabel('x[n]')
title('x[n] = 0.8^n')
grid on

%%! Project idea: a wave from three numbers
%ar: فكرة مشروع: موجة جيبية نصنعها من ثلاثة أرقام فقط: السعة والتردد والطور. غيّرها وشاهد الرسم يتغير.
%ar: ولحفظ الرسم صورةً للتقرير نكتب saveas(gcf, 'wave.png') بعد الرسم.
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
