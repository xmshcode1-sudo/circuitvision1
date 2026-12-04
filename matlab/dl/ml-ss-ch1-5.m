% Signals & Systems — Shift, Scale and Reverse
%title: Shift, Scale and Reverse Time
%ar-title: الإزاحة والتحجيم والانعكاس في الزمن
%lesson: ss-ch1-5
%course: signals-systems

%% Step 1: The signal as a function
%ar: نكتب الإشارة x(t) كدالة بدون اسم. تساوي 1 بين −1 و 0. وتساوي 1 − 0.5 t بين 0 و 2. وصفر في غير ذلك. الشرط المنطقي مثل (t >= 0) يعطي 1 إذا تحقق و 0 إذا لم يتحقق.
x = @(t) 1 .* (t > -1 & t < 0) + (1 - 0.5 * t) .* (t >= 0 & t < 2);
fprintf('x(-0.5) = %g, x(1) = %g, x(3) = %g\n', x(-0.5), x(1), x(3))

%% Step 2: The new signal y(t) = x(−3t − 4)
%ar: لا نحتاج حسابًا يدويًا. نضع (−3t − 4) مكان t داخل الدالة، وMATLAB يحسب القيم كلها. نرسم الأصل والجديد.
t = linspace(-3, 3, 3001);
y = x(-3 * t - 4);
subplot(2, 1, 1)
plot(t, x(t))
grid on
title('x(t)')
ylim([-0.2 1.2])
subplot(2, 1, 2)
plot(t, y)
grid on
title('y(t) = x(-3t - 4)')
xlabel('t')
ylim([-0.2 3.2])
fprintf('y is not zero for t between %.4f and %.4f\n', min(t(y > 0)), max(t(y > 0)))

%% Step 3: Check one point by hand
%ar: عند t = −1.5: الحساب −3 × (−1.5) − 4 = 0.5. إذن y(−1.5) = x(0.5) = 1 − 0.25 = 0.75. نطابق مع الحاسوب.
fprintf('y(-1.5) = %.4f\n', x(-3 * (-1.5) - 4))
fprintf('x(0.5) = %.4f\n', x(0.5))

%%! Project idea: a playground for transformations
%ar: مشروع: نجرب تحويلين: الأول x(2t − 1) (ضغط مرتين وإزاحة)، والثاني x(0.5t + 1) (مط مرتين). نرسم الأصل والمحوّل معًا. ضغط الإشارة في الزمن يشبه تسريع تسجيل صوتي.
t = linspace(-6, 6, 2001);
scales = [2, 0.5];
shifts = [1, -1];
for k = 1:2
    figure
    plot(t, x(t), t, x(scales(k) * t - shifts(k)), '--')
    grid on
    legend('x(t)', sprintf('x(%gt %+g)', scales(k), -shifts(k)))
    xlabel('t')
    title('Time scaling and shifting')
end
