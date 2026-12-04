% Signals & Systems — Z-Transform Properties
%title: Z-Transform Properties: Convolution Is Multiplication
%ar-title: خواص تحويل Z: الالتفاف يصير ضربًا
%lesson: ss-ch6-2
%course: signals-systems

%% Step 1: A cosine
%ar: للإشارة cos(ω0 n) تحويل Z هو (1 − cos ω0 ÷ z) ÷ (1 − 2 cos ω0 ÷ z + 1 ÷ z²) عندما |z| أكبر من 1. نتحقق بجمع 2001 حد عند z = 1.5.
w0 = pi / 5;
z = 1.5;
n = 0:2000;
S = sum(cos(w0 * n) .* z .^ (-n));
S_formula = (1 - cos(w0) / z) / (1 - 2 * cos(w0) / z + z ^ (-2));
fprintf('the sum = %.10f\n', S)
fprintf('formula = %.10f\n', S_formula)

%% Step 2: Multiplying by a^n
%ar: الضرب في a^n يستبدل 1 ÷ z بـ a ÷ z. نفس الاختبار مع a = 0.8.
a = 0.8;
S2 = sum(a .^ n .* cos(w0 * n) .* z .^ (-n));
S2_formula = (1 - a * cos(w0) / z) / (1 - 2 * a * cos(w0) / z + a ^ 2 * z ^ (-2));
fprintf('the sum = %.10f\n', S2)
fprintf('formula = %.10f\n', S2_formula)

%% Step 3: Convolution is polynomial multiplication
%ar: لإشارة منتهية X(z) كثيرة حدود في 1 ÷ z. وضرب كثيرتي حدود هو نفسه الالتفاف على المعاملات. لذلك conv في MATLAB تضرب كثيرات الحدود أيضًا.
x1 = [1 -2 1];
x2 = ones(1, 6);
y = conv(x1, x2);
fprintf('x1 * x2 = %s\n', num2str(y))
stem(0:7, y, 'filled')
grid on
xlabel('n')
title('(1 - 2z^{-1} + z^{-2})(1 + z^{-1} + ... + z^{-5}) = 1 - z^{-1} - z^{-6} + z^{-7}')

%%! Project idea: the second difference kills a ramp
%ar: مشروع: المرشح (1 − 1 ÷ z)² هو الفرق الثاني. يحوّل أي خط مستقيم إلى صفر بعد أول عينتين. نجربه على إشارة فيها خط مستقيم وقفزة: الخرج يكشف القفزة فقط (كاشف حواف).
n = 0:30;
signal = 0.5 * n + 6 * (n >= 15);
second_difference = conv(signal, [1 -2 1]);
second_difference = second_difference(1:numel(n));
figure
stem(n, second_difference, 'filled')
grid on
xlabel('n')
title('The second difference: only the jump at n = 15 remains')
nonzero_at = n(abs(second_difference) > 1e-12 & n >= 2);
fprintf('the outputs that are not zero (n >= 2) are at n = %s\n', num2str(nonzero_at))
