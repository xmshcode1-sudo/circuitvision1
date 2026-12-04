% Signals & Systems — Laplace Transform and ROC
%title: The Laplace Transform and Its ROC
%ar-title: تحويل لابلاس ومنطقة التقارب
%lesson: ss-ch5-1
%course: signals-systems

%% Step 1: X(s) by integration
%ar: تحويل لابلاس X(s) = تكامل x(t) × e^(−st) من 0 إلى ∞. المثال x = 3 e^(−2t) − 2 e^(−t). نختار ثلاث قيم لـ s داخل منطقة التقارب (حيث Re{s} > −1) ونقارن بالقانون (s − 1) ÷ (s² + 3s + 2).
%ar: ملاحظة عملية: نكتب الأسّين معًا exp(−(2 + s)t) ولا نضرب exp(−2t) في exp(−st)، لأن الضرب عند t كبيرة جدًا قد يعطي Inf × 0 = NaN.
%en: The Laplace transform X(s) = the integral of x(t) × e^(−st) from 0 to ∞. The example x = 3 e^(−2t) − 2 e^(−t). We choose three values of s inside the region of convergence (where Re{s} > −1) and compare with the law (s − 1) ÷ (s² + 3s + 2).
%en: A practical note: we write the exponent together exp(−(2 + s)t) and we do not multiply exp(−2t) by exp(−st), because the multiplication at a very large t may give Inf × 0 = NaN.
s_list = [0.5, 1 + 2j, -0.5 + 3j];
differences = zeros(1, 3);
for k = 1:3
    s = s_list(k);
    X_number = integral(@(t) 3 * exp(-(2 + s) * t) - 2 * exp(-(1 + s) * t), 0, Inf);
    X_law = (s - 1) / (s ^ 2 + 3 * s + 2);
    differences(k) = abs(X_number - X_law);
    fprintf('s = %5.2f %+5.2fj: numerical %8.5f %+8.5fj, law %8.5f %+8.5fj\n', real(s), imag(s), real(X_number), imag(X_number), real(X_law), imag(X_law))
end
%check: max(differences) < 1e-6

%% Step 2: Outside the region the integral blows up
%ar: عند Re{s} = −1.5 (خارج المنطقة) نحسب التكامل إلى حدود أكبر وأكبر T. القيمة تكبر بلا حد. أي لا يوجد تحويل هناك.
%en: At Re{s} = −1.5 (outside the region) we find the integral up to bigger and bigger limits T. The value grows without limit. That is, there is no transform there.
s = -1.5;
last = 0;
for T = [5 10 20 40]
    last = integral(@(t) 3 * exp(-(2 + s) * t) - 2 * exp(-(1 + s) * t), 0, T);
    fprintf('the integral up to T = %2d: %12.2f\n', T, last)
end
%check: abs(last) > 1e6

%% Step 3: Poles, zeros and the region
%ar: الأقطاب جذور المقام، والأصفار جذور البسط. المنطقة تقع يمين أقصى قطب لأن الإشارة تبدأ من الصفر. نرسم X للأقطاب و O للصفر ونظلل المنطقة بالأمر fill.
%en: The poles are the roots of the bottom, and the zeros are the roots of the top. The region lies to the right of the furthest pole because the signal starts from zero. We draw X for the poles and O for the zero and shade the region with the command fill.
p = roots([1 3 2]);
z = roots([1 -1]);
fill([-1 3 3 -1], [-3 -3 3 3], [0.85 0.93 1])
hold on
plot(real(p), imag(p), 'kx', 'MarkerSize', 12, 'LineWidth', 2)
plot(real(z), imag(z), 'ko', 'MarkerSize', 10, 'LineWidth', 2)
hold off
grid on
axis([-3 3 -3 3])
xlabel('Re\{s\}')
ylabel('Im\{s\}')
title('Poles (x), zero (o) and the region: Re\{s\} > -1')
fprintf('poles: %g and %g, zero: %g\n', sort(p), z)
%check: max(abs(sort(p) - [-2; -1])) < 1e-9 && abs(z - 1) < 1e-9

%%! Project idea: a pole-zero plotter
%ar: مشروع: نرسم الأقطاب والأصفار لأي دالة تحويل من معاملاتها فقط. سنستعمل هذا الرسم في كل دروس لابلاس و Z.
%en: Project: we draw the poles and the zeros of any transfer function from its coefficients only. We will use this drawing in all the Laplace and Z lessons.
b = [1 -1];
a = [1 3 2];
zeros_found = roots(b);
poles_found = roots(a);
figure
plot(real(poles_found), imag(poles_found), 'x', 'MarkerSize', 12, 'LineWidth', 2)
hold on
plot(real(zeros_found), imag(zeros_found), 'o', 'MarkerSize', 10, 'LineWidth', 2)
hold off
grid on
axis equal
xlabel('Re')
ylabel('Im')
title('A pole-zero plot')
legend('poles', 'zeros')
