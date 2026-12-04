% Signals & Systems — Memory and Causality
%title: Testing Systems: Memory and Causality
%ar-title: اختبار النظم: الذاكرة والسببية
%lesson: ss-ch1-8
%course: signals-systems

%% Step 1: Systems as functions
%ar: نمثل كل نظام كدالة تأخذ متجه الدخل x كله وترجع الخرج. التأخير y[n] = x[n−1]: نحرك المتجه خطوة ونضع صفرًا في أوله. والتقديم y[n] = x[n+1] عكسه. والتربيع y = (2x − x²)². والمجموع الجاري y[n] = مجموع x[k] حتى n.
%en: We represent each system as a function that takes the whole input vector x and returns the output. The delay y[n] = x[n−1]: we move the vector one step and put a zero at its start. The advance y[n] = x[n+1] is the opposite. The squaring y = (2x − x²)². And the running sum y[n] = the sum of x[k] up to n.
delay_sys = @(x) [0, x(1:end - 1)];
advance_sys = @(x) [x(2:end), 0];
square_sys = @(x) (2 * x - x .^ 2) .^ 2;
running_sum_sys = @(x) cumsum(x);
names = {'x[n-1]', 'x[n+1]', '(2x - x^2)^2', 'running sum'};
systems = {delay_sys, advance_sys, square_sys, running_sum_sys};
test_input = [1 2 3 4];
fprintf('delay of 1 2 3 4: %s\n', num2str(delay_sys(test_input)))
fprintf('advance of 1 2 3 4: %s\n', num2str(advance_sys(test_input)))
%check: isequal(delay_sys(test_input), [0 1 2 3]) && isequal(advance_sys(test_input), [2 3 4 0])

%% Step 2: A causality test
%ar: السببي لا يحتاج المستقبل. الاختبار: نأخذ دخلين متطابقين حتى n0 ومختلفين بعده. النظام السببي يعطي خرجين متطابقين حتى n0. إذا اختلفا قبل n0 فالنظام ينظر إلى المستقبل.
%en: A causal system does not need the future. The test: we take two inputs identical until n0 and different after it. A causal system gives two outputs identical until n0. If they differ before n0 the system looks at the future.
n = 0:20;
n0 = 10;
x1 = sin(0.3 * n);
x2 = x1;
x2(n > n0) = x2(n > n0) + 1;
is_causal = zeros(1, 4);
for k = 1:4
    y1 = systems{k}(x1);
    y2 = systems{k}(x2);
    is_causal(k) = all(abs(y1(n <= n0) - y2(n <= n0)) < 1e-12);
    fprintf('%-14s causal: %d\n', names{k}, is_causal(k))
end
%check: isequal(is_causal, [1 0 1 1])

%% Step 3: A memory test
%ar: بلا ذاكرة يعني أن الخرج عند n يعتمد على x[n] فقط. نغيّر الدخل عند لحظة واحدة ونرى متى يتغير الخرج. بلا ذاكرة: يتغير في نفس اللحظة فقط.
%en: Memoryless means the output at n depends on x[n] only. We change the input at one moment and see when the output changes. Memoryless: it changes at the same moment only.
x3 = x1;
x3(n == n0) = x3(n == n0) + 1;
is_memoryless = zeros(1, 4);
for k = 1:4
    changed_at = find(abs(systems{k}(x3) - systems{k}(x1)) > 1e-12) - 1;
    is_memoryless(k) = isequal(changed_at, n0);
    fprintf('%-14s the output changed at n = %s -> memoryless: %d\n', names{k}, num2str(changed_at), is_memoryless(k))
end
%check: isequal(is_memoryless, [0 0 1 0])

%%! Project idea: the response to an impulse
%ar: مشروع: نمرر دفعة واحدة في المجموع الجاري. الخرج 1 ثم 1 ثم 1 دائمًا: النظام يتذكر الدفعة للأبد. هذه ذاكرة لا نهائية. وفي الدرس القادم نجمع الاختبارات كلها في جدول.
%en: Project: we pass one impulse through the running sum. The output is 1 then 1 then 1 forever: the system remembers the impulse for ever. This is an infinite memory. And in the next lesson we put all the tests in one table.
y = running_sum_sys(double(n == 0));
fprintf('impulse response of the running sum: %s ...\n', num2str(y(1:6)))
%check: isequal(y(1:6), ones(1, 6))
