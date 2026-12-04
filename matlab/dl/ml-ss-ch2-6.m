% Signals & Systems — Differential and Difference Equations
%title: Solving Differential and Difference Equations
%ar-title: حل المعادلات التفاضلية والفرقية
%lesson: ss-ch2-6
%course: signals-systems

%% Step 1: A differential equation with ode45
%ar: المعادلة dy/dt + 2y = e^(3t) والنظام ساكن في البداية (y = 0). الدالة ode45 تريد المعادلة على شكل dy/dt = f(t, y). نكتبها دالة بدون اسم ونحل من 0 إلى 1.
K = 1;
f = @(t, y) -2 * y + K * exp(3 * t);
[t, y] = ode45(f, [0 1], 0);
by_law = (K / 5) * (exp(3 * t) - exp(-2 * t));
fprintf('y(1) by ode45 = %.6f\n', y(end))
fprintf('y(1) by the law = %.6f\n', by_law(end))
plot(t, y, 'o', t, by_law)
grid on
xlabel('t')
legend('ode45', '(K/5)(e^{3t} - e^{-2t})', 'Location', 'northwest')
title('dy/dt + 2y = e^{3t}')

%% Step 2: A difference equation with filter
%ar: المعادلة y[n] − ½ y[n−1] = x[n]. الدالة filter(b, a, x) تحل a(1) y[n] + a(2) y[n−1] + ... = b(1) x[n] + .... هنا b = 1 و a = [1 −0.5]. إذا كان الدخل دفعة فالخرج هو الاستجابة h[n].
n = 0:15;
impulse_input = double(n == 0);
h = filter(1, [1 -0.5], impulse_input);
fprintf('h[0..4] = %s\n', num2str(h(1:5)))
fprintf('the biggest error against 0.5^n = %.2e\n', max(abs(h - 0.5 .^ n)))

%% Step 3: The same recursion by hand
%ar: filter تعمل نفس هذه الحلقة: y[n] = ½ × y[n−1] + x[n]. نبدأ بـ y[−1] = 0. كل خطوة تتذكر الخطوة التي قبلها.
y_loop = zeros(size(n));
previous = 0;
for k = 1:numel(n)
    y_loop(k) = 0.5 * previous + impulse_input(k);
    previous = y_loop(k);
end
fprintf('the loop equals filter: %d\n', max(abs(y_loop - h)) < 1e-15)

%%! Project idea: a digital thermometer smoother
%ar: مشروع: المعادلة y[n] = a × y[n−1] + (1 − a) × x[n] مرشح أسي بسيط يستعمل في الحساسات. كلما اقتربت a من 1 صار الخرج أنعم وأبطأ. نطبقه بـ filter على قراءات حرارة فيها ضوضاء، ونقيس الضوضاء قبل قفزة الحرارة.
rng(6);
n = 0:199;
temperature = 25 + 3 * (n > 80) + 0.6 * randn(size(n));
noise_after = zeros(1, 2);
values = [0.5 0.9];
for k = 1:2
    a = values(k);
    smooth_temp = filter(1 - a, [1 -a], temperature, a * temperature(1));
    noise_after(k) = std(smooth_temp(1:70));
    fprintf('a = %.1f: the noise after the filter = %.3f\n', a, noise_after(k))
end
figure
plot(n, temperature, ':', n, filter(0.1, [1 -0.9], temperature, 0.9 * temperature(1)))
grid on
xlabel('n')
ylabel('T (C)')
legend('raw', 'a = 0.9')
title('Exponential smoothing')
