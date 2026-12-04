% Signals & Systems — Causality and Stability from the Poles
%title: Causality and Stability from the Poles
%ar-title: السببية والاستقرار من الأقطاب
%lesson: ss-ch5-5
%course: signals-systems

%% Step 1: Partial fractions
%ar: النظام H = (s − 1) ÷ ((s + 1)(s − 2)). نفكك بـ residue فنحصل على: (2/3) ÷ (s + 1) + (1/3) ÷ (s − 2). له قطبان: −1 في اليسار، و 2 في اليمين.
[r, p] = residue([1 -1], conv([1 1], [1 -2]));
fprintf('%.4f / (s - (%g))\n', [r.'; p.'])

%% Step 2: The two possible impulse responses
%ar: القطب 2 في النصف الأيمن. إذا أردنا النظام سببيًا فحد هذا القطب ينمو بلا حد، فالنظام غير مستقر. وإذا أردناه مستقرًا فحد هذا القطب يصير يساريًا، فالنظام غير سببي. لا يمكن الاثنان معًا.
t = linspace(-3, 3, 1201);
u = @(t) double(t >= 0);
h_causal = (2 / 3) * exp(-t) .* u(t) + (1 / 3) * exp(2 * t) .* u(t);
h_stable = (2 / 3) * exp(-t) .* u(t) - (1 / 3) * exp(2 * t) .* u(-t);
subplot(2, 1, 1)
plot(t, h_causal)
grid on
title('causal (Re\{s\} > 2): it grows, so not stable')
subplot(2, 1, 2)
plot(t, h_stable)
grid on
title('stable (-1 < Re\{s\} < 2): two-sided, so not causal')
xlabel('t')

%% Step 3: Is the total area limited?
%ar: النظام المستقر مساحة |h| الكلية محدودة. للسببي نكامل إلى t = 10 فنجد رقمًا ضخمًا. للمستقر نحصل على 0.8333.
area_causal = integral(@(t) (2 / 3) * exp(-t) + (1 / 3) * exp(2 * t), 0, 10);
area_stable = integral(@(t) (2 / 3) * exp(-t), 0, Inf) + integral(@(t) (1 / 3) * exp(2 * t), -Inf, 0);
fprintf('the area of the causal one (up to t = 10) = %.1f\n', area_causal)
fprintf('the area of the stable one = %.4f\n', area_stable)

%% Step 4: The quick rule
%ar: القاعدة السريعة: النظام السببي مستقر إذا كانت كل أقطابه في اليسار (Re أقل من صفر). نكتبها دالة. نختبر النظام H = (s² + 2s − 3) ÷ (s + 2) وعكسه.
is_stable = @(a) all(real(roots(a)) < 0);
fprintf('H = (s^2 + 2s - 3) / (s + 2): causal and stable? %d\n', is_stable([1 2]))
fprintf('the inverse (s + 2) / (s^2 + 2s - 3): causal and stable? %d (a pole at %g)\n', is_stable([1 2 -3]), max(roots([1 2 -3])))

%%! Project idea: the stability margin of a feedback design
%ar: مشروع تحكم: نظام بتغذية راجعة مقامه s³ + 3s² + 3s + 1 + K. نغيّر K ونرسم أكبر جزء حقيقي بين الأقطاب. النظام مستقر ما دام المنحنى تحت الصفر. نجد أكبر K مستقر. هذا عمل مهندس التحكم.
K = linspace(0, 12, 241);
biggest_real = arrayfun(@(k) max(real(roots([1 3 3 1 + k]))), K);
figure
plot(K, biggest_real)
grid on
hold on
plot(K, 0 * K, 'r--')
hold off
xlabel('K')
ylabel('biggest real part of the poles')
title('Stable while the curve is below zero')
K_largest = K(find(biggest_real < 0, 1, 'last'));
fprintf('the largest stable K = %.2f (the theory: 8)\n', K_largest)
