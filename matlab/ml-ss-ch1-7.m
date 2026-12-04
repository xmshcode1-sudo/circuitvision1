% Signals & Systems — Impulse, Step and Sifting
%title: Impulse, Step and the Sifting Property
%ar-title: الدفعة والخطوة وخاصية الانتقاء
%lesson: ss-ch1-7
%course: signals-systems

%% Step 1: The discrete impulse and step
%ar: الدفعة δ[n] تساوي 1 عند n = 0 فقط. والخطوة u[n] تساوي 1 عند كل n ≥ 0. نكتبهما بشرط منطقي على متجه n، ونحوله لأرقام بـ double.
%en: The impulse δ[n] equals 1 at n = 0 only. And the step u[n] equals 1 at every n ≥ 0. We write them with a logical condition on the vector n, and turn it into numbers with double.
n = -5:10;
impulse_signal = double(n == 0);
step_signal = double(n >= 0);
fprintf('the impulse is 1 at n = %s\n', num2str(n(impulse_signal == 1)))
%check: isequal(n(impulse_signal == 1), 0)

%% Step 2: A pulse from two steps
%ar: الفرق u[n] − u[n−4] يعطي نبضة: أربع عينات قيمتها 1 عند n = 0 و 1 و 2 و 3. نطرح خطوة متأخرة أربع خطوات من الخطوة الأصلية.
%en: The difference u[n] − u[n−4] gives a pulse: four samples with the value 1 at n = 0, 1, 2 and 3. We subtract a step delayed by four steps from the original step.
x = step_signal - double(n - 4 >= 0);
fprintf('u[n] - u[n-4] is 1 at n = %s\n', num2str(n(x == 1)))
%check: isequal(n(x == 1), 0:3)

%% Step 3: Draw it
%ar: الدالة stem ترسم الإشارة المتقطعة: خطًا رأسيًا عند كل n. 'filled' تملأ الدائرة. هي أنسب من plot لأن القيم موجودة عند الأعداد الصحيحة فقط. النبضة هي مجموع أربع دفعات.
%en: The function stem draws the discrete signal: a vertical line at each n. 'filled' fills the circle. It suits better than plot because the values exist only at whole numbers. The pulse is the sum of four impulses.
stem(n, x, 'filled')
grid on
xlabel('n')
title('u[n] - u[n-4] = \delta[n] + \delta[n-1] + \delta[n-2] + \delta[n-3]')

%% Step 4: The sifting property with a narrow pulse
%ar: الدفعة المستمرة δ(t) نقربها بنبضة عرضها ε وارتفاعها 1 ÷ ε، فمساحتها 1. التكامل ∫ (t² + 1) × δ(t − 2) dt يجب أن يعطي قيمة الدالة عند t = 2، وهي 5. كلما صغرت ε اقتربنا من 5.
%en: The continuous impulse δ(t) we approximate with a pulse of width ε and height 1 ÷ ε, so its area is 1. The integral ∫ (t² + 1) × δ(t − 2) dt should give the value of the function at t = 2, which is 5. The smaller ε is, the closer we get to 5.
f = @(t) t .^ 2 + 1;
for epsilon = [0.5 0.1 0.01 0.001]
    value = integral(@(t) f(t) / epsilon, 2 - epsilon / 2, 2 + epsilon / 2);
    fprintf('epsilon = %-6g -> %.6f\n', epsilon, value)
end
%check: abs(integral(@(t) f(t) / 0.001, 2 - 0.0005, 2 + 0.0005) - 5) < 1e-5

%% Step 5: The discrete sum
%ar: المجموع Σ cos(πn) × δ[n − 3] يلتقط قيمة واحدة فقط: القيمة عند n = 3، أي cos(3π) = −1. الدفعة تنتقي قيمة واحدة من الإشارة.
%en: The sum Σ cos(πn) × δ[n − 3] picks only one value: the value at n = 3, that is cos(3π) = −1. The impulse picks one value from the signal.
n = -10:10;
picked = sum(cos(pi * n) .* double(n == 3));
fprintf('sum = %g\n', picked)
%check: abs(picked + 1) < 1e-12

%%! Project idea: the step is a running sum of the impulse
%ar: مشروع: الخطوة هي المجموع الجاري للدفعة: u[n] = مجموع δ[k] حتى n. الدالة cumsum تحسب المجموع الجاري. وبالعكس الدفعة = الفرق بين خطوتين متتاليتين. هذا هو التكامل والاشتقاق في المتقطع.
%en: Project: the step is the running sum of the impulse: u[n] = the sum of δ[k] up to n. The function cumsum finds the running sum. And in reverse the impulse = the difference between two following steps. This is integration and differentiation in the discrete world.
n = -5:10;
impulse_signal = double(n == 0);
running = cumsum(impulse_signal);
fprintf('the running sum of the impulse equals the step: %d\n', isequal(running, double(n >= 0)))
%check: isequal(running, double(n >= 0))
