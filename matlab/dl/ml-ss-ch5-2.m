% Signals & Systems — One X(s), Three Signals
%title: One X(s), Three Possible Signals
%ar-title: X(s) واحدة وثلاث إشارات ممكنة
%lesson: ss-ch5-2
%course: signals-systems

%% Step 1: Poles and zeros
%ar: X = (2s + 4) ÷ (s² + 4s + 3). الدالة roots تعطي الصفر والأقطاب. والمعامل (الكسب) هو نسبة أول معاملين: 2.
b = [2 4];
a = [1 4 3];
fprintf('zero: %g\n', roots(b))
fprintf('poles: %g and %g\n', sort(roots(a)))
fprintf('gain: %g\n', b(1) / a(1))

%% Step 2: Partial fractions
%ar: نفكك 1 ÷ ((s + 1)(s + 2)) بالدالة residue: النتيجة 1 ÷ (s + 1) − 1 ÷ (s + 2). لكل حد شكلان ممكنان: يميني e^(−at) أو يساري −e^(−at) حسب منطقة التقارب.
[r, p] = residue(1, conv([1 1], [1 2]));
fprintf('residue %g at the pole %g\n', [r.'; p.'])

%% Step 3: The three signals
%ar: المنطقة يمين −1: إشارة يمينية. بين −2 و −1: إشارة من الجهتين. يسار −2: إشارة يسارية. ثلاث إشارات مختلفة ولها نفس X(s) بالضبط! u(t) هي الخطوة.
t = linspace(-3, 3, 1201);
u = @(t) double(t >= 0);
x1 = (exp(-t) - exp(-2 * t)) .* u(t);
x2 = -exp(-t) .* u(-t) - exp(-2 * t) .* u(t);
x3 = (-exp(-t) + exp(-2 * t)) .* u(-t);
subplot(3, 1, 1)
plot(t, x1)
grid on
title('Region Re\{s\} > -1: right-sided')
subplot(3, 1, 2)
plot(t, x2)
grid on
title('Region -2 < Re\{s\} < -1: two-sided')
subplot(3, 1, 3)
plot(t, x3)
grid on
title('Region Re\{s\} < -2: left-sided')
xlabel('t')

%% Step 4: Check the two-sided signal
%ar: الإشارة ذات الجهتين: نحسب تحويلها عند s = −1.5 (داخل منطقتها) بالتكامل على كل الزمن، ونقارن بـ 1 ÷ ((s + 1)(s + 2)).
s = -1.5;
X = integral(@(t) -exp(-(1 + s) * t), -Inf, 0) + integral(@(t) -exp(-(2 + s) * t), 0, Inf);
fprintf('the two-sided signal at s = -1.5: %.6f, law %.6f\n', X, 1 / ((s + 1) * (s + 2)))

%%! Project idea: a table of Laplace pairs that checks itself
%ar: مشروع: جدول لأزواج لابلاس المعروفة، وكل سطر فيه يتحقق بالأرقام عند s = 2 قبل أن يُطبع. أي خطأ في الجدول يظهر فورًا.
s = 2;
w0 = 3;
a0 = 1;
pairs = {'u(t)', @(t) ones(size(t)), 1 / s; 'e^{-t}u(t)', @(t) exp(-a0 * t), 1 / (s + a0); 't u(t)', @(t) t, 1 / s ^ 2; 'cos(3t)u(t)', @(t) cos(w0 * t), s / (s ^ 2 + w0 ^ 2); 'sin(3t)u(t)', @(t) sin(w0 * t), w0 / (s ^ 2 + w0 ^ 2)};
worst = 0;
for k = 1:size(pairs, 1)
    v = integral(@(t) pairs{k, 2}(t) .* exp(-s * t), 0, Inf);
    worst = max(worst, abs(v - pairs{k, 3}));
    fprintf('%-12s X(2) = %.6f   table %.6f\n', pairs{k, 1}, v, pairs{k, 3})
end
