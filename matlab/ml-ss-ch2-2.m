% Signals & Systems — Flip, Shift, Multiply, Add
%title: Flip, Shift, Multiply and Add
%ar-title: اعكس، أزح، اضرب واجمع
%lesson: ss-ch2-2
%course: signals-systems

%% Step 1: Example 1 with conv
%ar: الدخل x = 1 و 2 و 1 و 2، والاستجابة h = 1 و 1. طول الناتج = 4 + 2 − 1 = 5.
%en: The input x = 1, 2, 1, 2, and the response h = 1, 1. The length of the result = 4 + 2 − 1 = 5.
x = [1 2 1 2];
h = [1 1];
y = conv(x, h);
fprintf('y = %s\n', num2str(y))
%check: isequal(y, [1 3 3 3 2])

%% Step 2: The same with two loops
%ar: نكتب الحساب نفسه بحلقتين: لكل n نعكس h ونزيحها، ونضرب في x ونجمع. هذا ما نفعله بأيدينا على الورق، والدالة conv تفعله أسرع.
%en: We write the same calculation with two loops: for each n we flip h and shift it, and multiply with x and add. This is what we do by hand on paper, and the function conv does it faster.
N = numel(x) + numel(h) - 1;
y_loop = zeros(1, N);
for n = 0:N - 1
    for k = 0:numel(x) - 1
        if n - k >= 0 && n - k < numel(h)
            y_loop(n + 1) = y_loop(n + 1) + x(k + 1) * h(n - k + 1);
        end
    end
end
fprintf('with loops: %s\n', num2str(y_loop))
%check: isequal(y_loop, y)

%% Step 3: Example 2, infinite signals cut short
%ar: x[n] = (1/2)^(n−1) للـ n ≥ 1، و h = u[n]. الإشارتان لا نهائيتان، فنأخذ 30 عينة من كل منهما. أول 30 قيمة من الناتج صحيحة تمامًا. نقارن بالقانون 2 × (1 − (1/2)^n).
%en: x[n] = (1/2)^(n−1) for n ≥ 1, and h = u[n]. The two signals are infinite, so we take 30 samples of each. The first 30 values of the result are exactly right. We compare with the law 2 × (1 − (1/2)^n).
n = 0:29;
x2 = (0.5) .^ (n - 1) .* (n >= 1);
h2 = ones(1, 30);
y2 = conv(x2, h2);
y2 = y2(1:30);
by_law = 2 * (1 - 0.5 .^ n);
fprintf('the biggest error against the law = %.2e\n', max(abs(y2 - by_law)))
stem(n, y2, 'filled')
hold on
plot(n, by_law, 'r--')
hold off
grid on
xlabel('n')
legend('conv', '2(1 - 0.5^n)')
title('Example 2')
%check: max(abs(y2 - by_law)) < 1e-9

%% Step 4: Example 3, three regions
%ar: x = 1 عند n من 0 إلى 4، و h = α^n عند n من 0 إلى 6. نختار α = 1.2. للناتج ثلاث مناطق لكل منها قانون. نقارن conv بالقوانين الثلاثة.
%en: x = 1 at n from 0 to 4, and h = α^n at n from 0 to 6. We choose α = 1.2. The result has three regions and each has a law. We compare conv with the three laws.
alpha = 1.2;
x3 = ones(1, 5);
h3 = alpha .^ (0:6);
y3 = conv(x3, h3);
by_laws = zeros(size(y3));
for k = 0:numel(y3) - 1
    if k <= 4
        by_laws(k + 1) = (1 - alpha ^ (k + 1)) / (1 - alpha);
    elseif k <= 6
        by_laws(k + 1) = (alpha ^ (k - 4) - alpha ^ (k + 1)) / (1 - alpha);
    else
        by_laws(k + 1) = (alpha ^ (k - 4) - alpha ^ 7) / (1 - alpha);
    end
end
fprintf('the biggest error = %.2e\n', max(abs(y3 - by_laws)))
%check: max(abs(y3 - by_laws)) < 1e-9

%%! Project idea: a moving-average filter
%ar: مشروع: المتوسط المتحرك لـ M عينة هو التفاف مع h = ones(1, M) ÷ M. يزيل الضوضاء من قراءات حساس. نجرب M = 5 على موجة مشوشة، ونقارن الخطأ قبل وبعد.
%en: Project: a moving average of M samples is a convolution with h = ones(1, M) ÷ M. It removes noise from a sensor's readings. We try M = 5 on a noisy wave, and compare the error before and after.
rng(3);
n = 0:99;
clean = sin(2 * pi * n / 50);
noisy = clean + 0.3 * randn(size(n));
M = 5;
smooth = conv(noisy, ones(1, M) / M, 'same');
figure
plot(n, noisy, ':', n, smooth, n, clean, '--')
grid on
legend('noisy', 'moving average', 'clean')
xlabel('n')
title('A moving-average filter')
error_before = sqrt(mean((noisy - clean) .^ 2));
error_after = sqrt(mean((smooth(3:end - 2) - clean(3:end - 2)) .^ 2));
fprintf('RMS error: noisy %.3f, filtered %.3f\n', error_before, error_after)
%check: error_after < error_before
