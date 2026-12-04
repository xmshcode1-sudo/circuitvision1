% Signals & Systems — Linearity, Time Invariance, Stability
%title: Testing Linearity, Time Invariance and Stability
%ar-title: اختبار الخطية وعدم التغيّر مع الزمن والاستقرار
%lesson: ss-ch1-9
%course: signals-systems

%% Step 1: The four systems
%ar: أربعة نظم من الدرس: y[n] = n × x[n]، و y = x²، و y = 2x + 3، و y[n] = x[2n]. نمثل كل نظام كدالة على محور n من 0 إلى 40.
%en: Four systems from the lesson: y[n] = n × x[n], y = x², y = 2x + 3, and y[n] = x[2n]. We represent each system as a function on the n axis from 0 to 40.
n = 0:40;
systems = {@(x) n .* x, @(x) x .^ 2, @(x) 2 * x + 3, @(x) [x(1:2:end), zeros(1, 20)]};
names = {'n x[n]', 'x^2', '2x + 3', 'x[2n]'};
fprintf('the number of systems = %d\n', numel(systems))
%check: numel(systems) == 4

%% Step 2: Linearity
%ar: النظام الخطي يحقق التراكب: T{a x1 + b x2} = a T{x1} + b T{x2}. نختبر بإشارتين عشوائيتين وعددين a و b. rng(2) يثبت الأرقام العشوائية.
%en: A linear system satisfies superposition: T{a x1 + b x2} = a T{x1} + b T{x2}. We test with two random signals and two numbers a and b. rng(2) fixes the random numbers.
rng(2);
x1 = randn(1, 41);
x2 = randn(1, 41);
a = 1.7;
b = -0.6;
is_linear = zeros(1, 4);
for k = 1:4
    difference = max(abs(systems{k}(a * x1 + b * x2) - (a * systems{k}(x1) + b * systems{k}(x2))));
    is_linear(k) = difference < 1e-9;
    fprintf('%-7s linear: %d\n', names{k}, is_linear(k))
end
%check: isequal(is_linear, [1 0 0 1])

%% Step 3: Time invariance
%ar: ثابت مع الزمن يعني أن إزاحة الدخل تزيح الخرج بنفس المقدار. نقارن: (أزح ثم طبّق النظام) مع (طبّق النظام ثم أزح). نزيح بثلاث خطوات.
%en: Time invariant means that shifting the input shifts the output by the same amount. We compare: (shift then apply the system) with (apply the system then shift). We shift by three steps.
n0 = 3;
x = [zeros(1, 5), randn(1, 10), zeros(1, 26)];
shift_by_3 = @(v) [zeros(1, n0), v(1:end - n0)];
is_invariant = zeros(1, 4);
for k = 1:4
    d = systems{k}(shift_by_3(x)) - shift_by_3(systems{k}(x));
    is_invariant(k) = max(abs(d(1:20))) < 1e-9;
    fprintf('%-7s time invariant: %d\n', names{k}, is_invariant(k))
end
%check: isequal(is_invariant, [0 1 0 0])

%% Step 4: Stability
%ar: مستقر يعني أن كل دخل محدود يعطي خرجًا محدودًا. نعطي دخلًا ثابتًا x = 1. النظام y = t × x(t) يعطي خرجًا يكبر بلا حد مع طول النافذة. والنظام y = e^x يبقى محدودًا.
%en: Stable means that every limited input gives a limited output. We give a constant input x = 1. The system y = t × x(t) gives an output that grows without limit as the window gets longer. And the system y = e^x stays limited.
t = linspace(0, 100, 1001);
one = ones(size(t));
fprintf('y = t x(t): the biggest |y| = %g (grows with the window)\n', max(abs(t .* one)))
fprintf('y = e^x(t): the biggest |y| = %g\n', max(abs(exp(one))))
plot(t, t .* one, t, exp(one))
grid on
xlabel('t')
legend('t x(t)', 'e^{x(t)}', 'Location', 'northwest')
title('A limited input x = 1')
%check: max(abs(t .* one)) == 100 && abs(max(exp(one)) - exp(1)) < 1e-12

%%! Project idea: one table for all the systems
%ar: مشروع: نجمع الاختبارين في جدول لكل نظام. انتبه: الاختبار العددي إذا فشل يثبت أن الخاصية غير موجودة. وإذا نجح فهو دليل قوي لكنه ليس برهانًا رياضيًا.
%en: Project: we put the two tests in one table for each system. Take care: if the numeric test fails it proves the property is absent. If it passes it is strong evidence but not a mathematical proof.
fprintf('%-8s linear | time invariant\n', 'system')
for k = 1:4
    fprintf('%-8s %6d | %d\n', names{k}, is_linear(k), is_invariant(k))
end
