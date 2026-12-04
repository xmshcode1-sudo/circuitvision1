% Signals & Systems — Inverse Z
%title: Inverse Z with Partial Fractions
%ar-title: عكس تحويل Z بالكسور الجزئية
%lesson: ss-ch6-4
%course: signals-systems

%% Step 1: Example 1, partial fractions of X(z) ÷ z
%ar: X = 1 ÷ (1 − 1.5 ÷ z + 0.5 ÷ z²) = z² ÷ (z² − 1.5z + 0.5). نفك X(z) ÷ z = z ÷ (z² − 1.5z + 0.5) بالدالة residue فنحصل على حدود A ÷ (z − p).
%en: X = 1 ÷ (1 − 1.5 ÷ z + 0.5 ÷ z²) = z² ÷ (z² − 1.5z + 0.5). We break X(z) ÷ z = z ÷ (z² − 1.5z + 0.5) with the function residue and we get terms A ÷ (z − p).
[r, p] = residue([1 0], [1 -1.5 0.5]);
fprintf('X(z)/z: %+g / (z - %g)\n', [r.'; p.'])
%check: abs(r(abs(p - 1) < 1e-9) - 2) < 1e-9 && abs(r(abs(p - 0.5) < 1e-9) + 1) < 1e-9

%% Step 2: The region decides each term
%ar: منطقة التقارب 0.5 أصغر من |z| أصغر من 1. القطب 0.5 داخلها يعني حدًا يمينيًا (0.5)^n. والقطب 1 خارجها يعني حدًا يساريًا. نتحقق بإعادة الجمع عند z = 0.8 e^(j0.4).
%en: The region of convergence 0.5 is less than |z| is less than 1. The pole 0.5 is inside it which means a right-sided term (0.5)^n. And the pole 1 is outside it which means a left-sided term. We check by adding again at z = 0.8 e^(j0.4).
n = -200:200;
x = -2 * (n <= -1) - (0.5 .^ n) .* (n >= 0);
z = 0.8 * exp(1j * 0.4);
S = sum(x .* z .^ (-n));
X_at_z = 1 / (1 - 1.5 / z + 0.5 / z ^ 2);
fprintf('the sum = %.8f %+.8fj\n', real(S), imag(S))
fprintf('X(z) = %.8f %+.8fj\n', real(X_at_z), imag(X_at_z))
%check: abs(S - X_at_z) < 1e-6

%% Step 3: Example 2, complex poles with filter
%ar: نظام سببي X = (1 + 1 ÷ z) ÷ (1 − 1 ÷ z + 0.5 ÷ z²). الصيغة من المحاضرة: جذر 10 × (1 ÷ جذر 2)^n × cos(πn ÷ 4 − 71.565°). والدالة filter مع دخل دفعة تعطي العكس مباشرة. نقارن.
%en: A causal system X = (1 + 1 ÷ z) ÷ (1 − 1 ÷ z + 0.5 ÷ z²). The formula from the lecture: square root of 10 × (1 ÷ square root of 2)^n × cos(πn ÷ 4 − 71.565°). And the function filter with an impulse input gives the inverse directly. We compare.
n = 0:20;
x_formula = sqrt(10) * (1 / sqrt(2)) .^ n .* cos(pi * n / 4 - 71.565 * pi / 180);
x_filter = filter([1 1], [1 -1 0.5], double(n == 0));
fprintf('the first values: %s\n', num2str(x_filter(1:5), '%.4f  '))
fprintf('the biggest difference from the formula = %.2e\n', max(abs(x_filter - x_formula)))
stem(n, x_filter, 'filled')
hold on
plot(n, x_formula, 'r.')
hold off
grid on
xlabel('n')
legend('filter', 'formula')
title('Example 2')
%check: max(abs(x_filter - x_formula)) < 1e-4

%% Step 4: Example 3, a repeated pole
%ar: X = 1 ÷ ((1 + 1 ÷ z)(1 − 1 ÷ z)²). نبني المقام بضرب كثيرات الحدود بـ conv. النتيجة 0.25 × (−1)^n + 0.75 + 0.5 n، أي القيم 1 و 1 و 2 و 2 و 3 و 3.
%en: X = 1 ÷ ((1 + 1 ÷ z)(1 − 1 ÷ z)²). We build the bottom by multiplying polynomials with conv. The result 0.25 × (−1)^n + 0.75 + 0.5 n, that is the values 1, 1, 2, 2, 3, 3.
bottom = conv([1 1], conv([1 -1], [1 -1]));
x3 = filter(1, bottom, double(n == 0));
fprintf('x[0..5] = %s\n', num2str(x3(1:6)))
%check: isequal(round(x3(1:6)), [1 1 2 2 3 3])

%%! Project idea: inverse by long division
%ar: مشروع: للإشارات السببية، العكس هو معاملات القسمة الطويلة لـ b ÷ a. والدالة filter مع دخل دفعة تفعل هذه القسمة بالضبط. نستعملها لعكس أي X(z) بالأرقام عندما تصعب الكسور الجزئية.
%en: Project: for causal signals, the inverse is the coefficients of the long division of b ÷ a. And the function filter with an impulse input does exactly this division. We use it to invert any X(z) with numbers when partial fractions are hard.
b = [1 0.5];
a = [1 -0.9 0.2];
q = filter(b, a, [1 zeros(1, 9)]);
fprintf('the series coefficients: %s\n', num2str(q, '%.4f '))
%check: abs(q(2) - 1.4) < 1e-12 && abs(q(3) - 1.06) < 1e-12
