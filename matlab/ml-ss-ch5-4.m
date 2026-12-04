% Signals & Systems — Inverse Laplace with residue
%title: Inverse Laplace with residue
%ar-title: عكس لابلاس بالدالة residue
%lesson: ss-ch5-4
%course: signals-systems

%% Step 1: Example 1, simple poles
%ar: X = (s + 2) ÷ (s³ + 4s² + 3s). الدالة residue(b, a) تعطي ثلاثة أشياء: r المعاملات، و p الأقطاب، و k حدود القسمة المباشرة (إن وجدت). نكتب البسط b والمقام a كأرقام.
%en: X = (s + 2) ÷ (s³ + 4s² + 3s). The function residue(b, a) gives three things: r the coefficients, p the poles, and k the direct division terms (if there are any). We write the top b and the bottom a as numbers.
b = [1 2];
a = [1 4 3 0];
[r, p, k] = residue(b, a);
for m = 1:numel(r)
    fprintf('%+.4f / (s - (%g))\n', r(m), p(m))
end
%check: abs(r(abs(p + 3) < 1e-9) + 1 / 6) < 1e-9 && abs(r(abs(p + 1) < 1e-9) + 0.5) < 1e-9 && abs(r(abs(p) < 1e-9) - 2 / 3) < 1e-9

%% Step 2: Build x(t) and check it
%ar: الإشارة x(t) = مجموع r × e^(p t) لـ t ≥ 0. نتحقق بأخذ تحويل لابلاس لها بالأرقام عند s = 1 ومقارنته بـ X(1) = 3 ÷ 8.
%en: The signal x(t) = the sum of r × e^(p t) for t ≥ 0. We check by taking its Laplace transform with numbers at s = 1 and comparing it with X(1) = 3 ÷ 8.
x = @(t) real(r.' * exp(p * t));
v = integral(@(t) x(t) .* exp(-t), 0, Inf, 'ArrayValued', true);
X_at_1 = polyval(b, 1) / polyval(a, 1);
fprintf('the Laplace transform of x at s = 1: %.6f\n', v)
fprintf('X(1) = %.6f\n', X_at_1)
%check: abs(v - X_at_1) < 1e-6

%% Step 3: Example 2, complex poles
%ar: المقام s³ + 3s² + 4s + 2 أقطابه −1 ± j. البواقي مركبة ومترافقة ومجموعها حقيقي. النتيجة e^(−t) × (4 − 3 cos t − 4 sin t). نقارن.
%en: The bottom s³ + 3s² + 4s + 2 has the poles −1 ± j. The residues are complex and conjugates and their sum is real. The result e^(−t) × (4 − 3 cos t − 4 sin t). We compare.
[r2, p2] = residue([1 -2 1], [1 3 4 2]);
t = linspace(0, 6, 300);
x2 = real(r2.' * exp(p2 * t));
x2_law = exp(-t) .* (4 - 3 * cos(t) - 4 * sin(t));
fprintf('the biggest error against the law = %.2e\n', max(abs(x2 - x2_law)))
plot(t, x2, t, x2_law, '--')
grid on
xlabel('t')
legend('from residue', 'e^{-t}(4 - 3cos t - 4sin t)')
title('Example 2')
%check: max(abs(x2 - x2_law)) < 1e-9

%% Step 4: Example 3, the top is bigger
%ar: (s³ + 2s² + 6) ÷ (s² + 3s): درجة البسط أكبر من المقام. فالدالة تعطي k = حدود القسمة الطويلة [1 −1] أي s − 1. وهذا يقابل في الزمن دفعة مشتقة وناقص دفعة.
%en: (s³ + 2s² + 6) ÷ (s² + 3s): the degree of the top is bigger than the bottom. So the function gives k = the long division terms [1 −1] that is s − 1. And this matches in time a derivative of an impulse minus an impulse.
[r3, p3, k3] = residue([1 2 0 6], [1 3 0]);
fprintf('the direct terms k = %s\n', mat2str(k3))
fprintf('the residues %s at the poles %s\n', mat2str(r3.', 4), mat2str(p3.', 4))
%check: isequal(k3, [1 -1])

%%! Project idea: the step response of any circuit
%ar: مشروع: دائرة RLC على التوالي. استجابة الخطوة لجهد المكثف Vc(s) = 1 ÷ (s × (L C s² + R C s + 1)). الدالة residue تعطينا vc(t) لأي R و L و C بدون حل يدوي.
%en: Project: a series RLC circuit. The step response of the capacitor voltage Vc(s) = 1 ÷ (s × (L C s² + R C s + 1)). The function residue gives us vc(t) for any R, L and C with no hand solution.
R = 2;
L = 1;
C = 0.25;
[r4, p4] = residue(1, conv([L * C, R * C, 1], [1 0]));
t = linspace(0, 10, 500);
vc = real(r4.' * exp(p4 * t));
figure
plot(t, vc)
grid on
xlabel('t (s)')
ylabel('v_C (V)')
title(sprintf('RLC step response: R = %g, L = %g, C = %g', R, L, C))
fprintf('the final value %.4f V\n', vc(end))
%check: abs(vc(end) - 1) < 1e-3
