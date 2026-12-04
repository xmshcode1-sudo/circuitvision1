% Signals & Systems — Sampling
%title: Continuous and Discrete Signals: Sampling
%ar-title: الإشارات المستمرة والمتقطعة وأخذ العيّنات
%lesson: ss-ch1-1
%course: signals-systems

%% Step 1: A continuous signal on the computer
%ar: الحاسوب لا يحفظ إشارة مستمرة حقًا. يحفظ نقاطًا كثيرة جدًا قريبة من بعض. هنا ألف نقطة بين 0 و 5 ثواني، فتبدو مستمرة عند الرسم. الإشارة هي e^(−t).
t = linspace(0, 5, 1000);
x = exp(-t);
fprintf('number of points = %d\n', numel(t))

%% Step 2: Sampling
%ar: أخذ العيّنات: نأخذ قيمة الإشارة كل Ts ثانية فقط. العيّنة رقم n تؤخذ عند الزمن t = n × Ts. هنا Ts = 0.5 ثانية. العيّنة x[2] هي قيمة الإشارة عند ثانية واحدة.
Ts = 0.5;
n = 0:10;
xn = exp(-n * Ts);
fprintf('x[2] = x(%g s) = %.4f\n', 2 * Ts, xn(n == 2))

%% Step 3: Draw both
%ar: نرسم المستمرة بـ plot والمتقطعة بـ stem فوق بعض. محور الأفقي هو الزمن t = n × Ts.
plot(t, x)
hold on
stem(n * Ts, xn, 'filled')
hold off
grid on
xlabel('t (s)')
ylabel('x')
legend('x(t) = e^{-t}', 'x[n] = x(nT_s)')
title('Sampling with T_s = 0.5 s')

%% Step 4: A random signal
%ar: الإشارة المحددة نعرف قيمتها من القانون. أما العشوائية، مثل الضوضاء، فنصنعها بـ randn وكل مرة تعطي قيمًا مختلفة. rng(1) يثبت البداية لنحصل كل مرة على نفس الأرقام.
rng(1);
noise = 0.05 * randn(size(t));
fprintf('noise: mean = %.4f, std = %.4f\n', mean(noise), std(noise))

%%! Project idea: a simple analog-to-digital converter
%ar: مشروع: المحول ADC يأخذ عيّنات ثم يقرّب كل عيّنة لأقرب مستوى. هذا هو التكميم. بعدد بتات B يوجد 2^B مستوى. نجرب B = 3 (ثمانية مستويات) ونرى أكبر خطأ.
B = 3;
levels = 2 ^ B;
xmax = 1;
quantized = round(xn / xmax * (levels - 1)) / (levels - 1) * xmax;
figure
stem(n, xn)
hold on
stairs(n, quantized, 'r')
hold off
grid on
xlabel('n')
legend('samples', sprintf('%d-bit ADC', B))
title('Quantization')
fprintf('biggest quantization error = %.4f\n', max(abs(quantized - xn)))
