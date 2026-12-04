% Signals & Systems — The Convolution Integral
%title: The Convolution Integral, Numerically
%ar-title: تكامل الالتفاف عدديًا
%lesson: ss-ch2-3
%course: signals-systems

%% Step 1: The integral becomes conv
%ar: تكامل الالتفاف ∫ x(τ) h(t − τ) dτ نقربه بمجموع: conv(x, h) × dt. dt هي الخطوة الصغيرة بين نقطتين. كلما صغرت dt زادت الدقة.
%en: The convolution integral ∫ x(τ) h(t − τ) dτ we approximate with a sum: conv(x, h) × dt. dt is the small step between two points. The smaller dt is, the more accurate it is.
dt = 1e-3;
t = 0:dt:5;
a = 2;
x = exp(-a * t);
h = ones(size(t));
fprintf('the number of points = %d\n', numel(t))
%check: numel(t) == 5001

%% Step 2: Example 1
%ar: x = e^(−2t) و h = u(t) (خطوة). نضرب ناتج conv في dt ونأخذ أول عدد بعدد نقاط الزمن. القانون: y = (1 ÷ a) × (1 − e^(−a t)). نقارن.
%en: x = e^(−2t) and h = u(t) (a step). We multiply the result of conv by dt and keep the first part with the same number of points as the time. The law: y = (1 ÷ a) × (1 − e^(−a t)). We compare.
y = conv(x, h) * dt;
y = y(1:numel(t));
by_law = (1 / a) * (1 - exp(-a * t));
fprintf('the biggest error = %.4f (it gets smaller when dt gets smaller)\n', max(abs(y - by_law)))
plot(t, y, t, by_law, '--')
grid on
xlabel('t')
legend('conv \times dt', '(1/a)(1 - e^{-at})', 'Location', 'southeast')
title('Example 1')
%check: max(abs(y - by_law)) < 0.01

%% Step 3: Example 3, two signals that start at different times
%ar: الإشارة الأولى t² بين 0 و 1. والثانية نبضة بين −1 و 1. تبدآن في زمنين مختلفين، فبداية الناتج = مجموع البدايتين = −1. نبني محور الزمن للناتج ونقارن بالقوانين الثلاثة.
%en: The first signal is t² between 0 and 1. The second is a pulse between −1 and 1. They start at different times, so the start of the result = the sum of the two starts = −1. We build the time axis for the result and compare with the three laws.
t1 = 0:dt:1;
t2 = -1:dt:1;
x1 = t1 .^ 2;
x2 = ones(size(t2));
y3 = conv(x1, x2) * dt;
ty = (0:numel(y3) - 1) * dt + t1(1) + t2(1);
law3 = (ty + 1) .^ 3 / 3 .* (ty >= -1 & ty < 0) + (1 / 3) .* (ty >= 0 & ty < 1) + (1 / 3 - (ty - 1) .^ 3 / 3) .* (ty >= 1 & ty <= 2);
fprintf('the biggest error = %.4f\n', max(abs(y3 - law3)))
figure
plot(ty, y3, ty, law3, '--')
grid on
xlabel('t')
legend('numerical', 'piecewise law')
title('Example 3')
%check: max(abs(y3 - law3)) < 0.01

%%! Project idea: the response of an RC circuit to any input
%ar: مشروع: استجابة دائرة RC للدفعة h(t) = (1 ÷ τ) × e^(−t ÷ τ). الخرج لأي دخل هو التفاف الدخل مع h. نجرب موجة مربعة: نرى الشحن والتفريغ كما في معمل الدوائر.
%en: Project: the response of an RC circuit to an impulse h(t) = (1 ÷ τ) × e^(−t ÷ τ). The output for any input is the convolution of the input with h. We try a square wave: we see the charging and discharging like in the circuits lab.
tau = 0.47e-3;
dt = 1e-6;
t = 0:dt:10e-3;
h_rc = (1 / tau) * exp(-t / tau);
v_in = 10 * (mod(t, 5e-3) < 2.5e-3);
v_c = conv(v_in, h_rc) * dt;
v_c = v_c(1:numel(t));
figure
plot(t * 1e3, v_in, t * 1e3, v_c)
grid on
xlabel('t (ms)')
ylabel('V')
legend('input', 'v_C')
title('RC response by convolution')
%check: max(v_c) <= 10.001
