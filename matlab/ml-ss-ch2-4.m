% Signals & Systems — Cascade, Parallel, Inverse, Stability
%title: Cascade, Parallel, Inverse and Stability
%ar-title: التوالي والتوازي والعكس والاستقرار
%lesson: ss-ch2-4
%course: signals-systems

%% Step 1: The whole impulse response
%ar: نظامان على التوالي: نلتف استجابتيهما. نظامان على التوازي: نجمع استجابتيهما. هنا h = h1 * h2 + h3 * h4 مع h1 = 3 × دفعة (تضرب في 3 فقط). الجزء الثاني نحسبه بـ conv ونقارن بالقانون.
%en: Two systems in a row: we convolve their responses. Two systems side by side: we add their responses. Here h = h1 * h2 + h3 * h4 with h1 = 3 × an impulse (it only multiplies by 3). The second part we find with conv and compare with the law.
dt = 1e-3;
t = 0:dt:6;
h2 = 2 * exp(-t);
h3 = 4 * exp(-2 * t);
h4 = exp(-3 * t);
h34 = conv(h3, h4) * dt;
h34 = h34(1:numel(t));
h = 3 * h2 + h34;
by_law = 6 * exp(-t) + 4 * (exp(-2 * t) - exp(-3 * t));
fprintf('the biggest error = %.4f\n', max(abs(h - by_law)))
plot(t, h, t, by_law, '--')
grid on
xlabel('t')
legend('numerical', '6e^{-t} + 4(e^{-2t} - e^{-3t})')
title('The whole impulse response')
%check: max(abs(h - by_law)) < 0.01

%% Step 2: The inverse system
%ar: النظام العكسي يلغي أثر النظام. الخطوة u[n] والفرق h = [1 −1] عكس بعضهما: التفافهما يعطي دفعة واحدة، أي 1 ثم أصفار.
%en: The inverse system cancels the effect of the system. The step u[n] and the difference [1 −1] are opposite to each other: their convolution gives one impulse, that is 1 then zeros.
u = ones(1, 10);
h_inverse = [1 -1];
r = conv(u, h_inverse);
fprintf('u * h_inverse = %s\n', num2str(r(1:10)))
%check: isequal(r(1:10), [1 0 0 0 0 0 0 0 0 0])

%% Step 3: Stability
%ar: النظام LTI مستقر إذا كان مجموع |h| محدودًا. نجمع على نوافذ أطول وأطول. الخطوة u[n]: المجموع يكبر بلا حد (غير مستقر). و (1/2)^n: المجموع يقترب من 2 (مستقر).
%en: An LTI system is stable if the sum of |h| is limited. We add over longer and longer windows. The step u[n]: the sum grows without limit (not stable). And (1/2)^n: the sum approaches 2 (stable).
for N = [10 100 1000]
    fprintf('N = %4d: sum of |u| = %4d, sum of |0.5^n| = %.6f\n', N, N, sum(0.5 .^ (0:N - 1)))
end
%check: abs(sum(0.5 .^ (0:999)) - 2) < 1e-9

%%! Project idea: an FIR filter from its impulse response
%ar: مشروع: h[n] = (1/2)^n عند n من 0 إلى 3 تعني y[n] = x[n] + ½ x[n−1] + ¼ x[n−2] + ⅛ x[n−3]. الدالة filter(h, 1, x) تطبقها على أي دخل. نتأكد أنها تعطي نفس conv.
%en: Project: h[n] = (1/2)^n at n from 0 to 3 means y[n] = x[n] + ½ x[n−1] + ¼ x[n−2] + ⅛ x[n−3]. The function filter(h, 1, x) applies it to any input. We make sure it gives the same as conv.
h_fir = 0.5 .^ (0:3);
rng(4);
x = randn(1, 20);
y_filter = filter(h_fir, 1, x);
y_conv = conv(x, h_fir);
y_conv = y_conv(1:20);
fprintf('filter against conv: the biggest difference %.2e\n', max(abs(y_filter - y_conv)))
%check: max(abs(y_filter - y_conv)) < 1e-12
