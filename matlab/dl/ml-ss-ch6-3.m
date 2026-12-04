% Signals & Systems — Poles, Zeros and Stability in z
%title: Poles, Zeros and Stability in z
%ar-title: الأقطاب والأصفار والاستقرار في مستوى z
%lesson: ss-ch6-3
%course: signals-systems

%% Step 1: A simple system
%ar: النظام y[n] = 0.5 × y[n−1] + 2 × x[n]. دالته H(z) = 2 ÷ (1 − 0.5 ÷ z). في MATLAB نكتب المعاملات بقوى 1 ÷ z: البسط b = 2 والمقام a = [1 −0.5]. القطب جذر المقام: 0.5، وهو داخل دائرة الوحدة، فالنظام مستقر.
b = 2;
a = [1 -0.5];
p = roots(a);
fprintf('the pole is at %g, |pole| = %g, stable: %d\n', p, abs(p), all(abs(p) < 1))

%% Step 2: The impulse response with filter
%ar: الاستجابة للدفعة h[n] = 2 × (0.5)^n. الدالة filter مع دخل دفعة تعطيها مباشرة. نقارن بالقانون ونرسم.
n = 0:15;
h = filter(b, a, double(n == 0));
fprintf('the biggest error against 2(0.5)^n = %.2e\n', max(abs(h - 2 * 0.5 .^ n)))
stem(n, h, 'filled')
grid on
xlabel('n')
title('h[n] = 2(0.5)^n')

%% Step 3: The pole location decides the shape
%ar: نقارن ثلاثة أقطاب: 0.9 (يتلاشى ببطء)، و −0.7 (يتذبذب ويتلاشى)، و 1.05 (ينمو). كل قطب خارج دائرة الوحدة يعني نظامًا سببيًا غير مستقر.
figure
P = [0.9 -0.7 1.05];
for k = 1:3
    subplot(3, 1, k)
    stem(n, filter(1, [1 -P(k)], double(n == 0)), 'filled')
    grid on
    title(sprintf('the pole at %g', P(k)))
end
xlabel('n')

%%! Project idea: a stability checker for digital filters
%ar: مشروع: أي مرشح IIR مستقر إذا كانت كل جذور المقام داخل دائرة الوحدة. نطبع أبعد قطب والنتيجة لأربعة مرشحات. نجرب قبل استعمال أي مرشح.
filters = {[1 -0.5], [1 -1.5 0.5], [1 -1 0.5], [1 -2.1 1.1]};
for k = 1:numel(filters)
    furthest = max(abs(roots(filters{k})));
    if furthest < 1 - 1e-9
        verdict = 'stable';
    else
        verdict = 'NOT stable';
    end
    fprintf('a = %-16s the furthest |pole| = %.4f -> %s\n', mat2str(filters{k}), furthest, verdict)
end
