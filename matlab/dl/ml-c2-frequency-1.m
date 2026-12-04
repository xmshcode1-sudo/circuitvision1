% Circuits 2 — Transfer Function, Poles and Zeros, Decibel
%title: The Transfer Function, Poles and Zeros, and the Decibel (Examples 1 to 3)
%ar-title: دالة النقل والأقطاب والأصفار والديسيبل (ثلاثة أمثلة)
%lesson: c2-frequency-1
%course: circuits-2

%% Step 1: Example 1, the RC low-pass
%ar: دالة النقل H تقول كم يمر من الدخل إلى الخرج عند كل تردد. دائرة RC والخرج على المكثف: H = 1 ÷ (1 + jωRC). نكتبها دالة. R = 1 كيلو أوم و C = 1 ميكروفاراد، فالتردد المميز ω0 = 1 ÷ RC = 1000.
R = 1e3;
C = 1e-6;
w0 = 1 / (R * C);
H = @(w) 1 ./ (1 + 1j * w * R * C);
to_degrees = @(z) angle(z) * 180 / pi;
fprintf('w0 = %g rad/s\n', w0)

%% Step 2: Three frequencies
%ar: عند التردد صفر يمر كل شيء: المقدار 1 والطور 0. عند ω0 المقدار 0.7071 (أي 1 ÷ جذر 2) والطور −45°. عند تردد كبير جدًا يكاد لا يمر شيء: المقدار 0.01 والطور قريب من −90°.
fprintf('at 0 : size %g\n', abs(H(0)))
fprintf('at w0 : size %.4f, phase %.1f degrees\n', abs(H(w0)), to_degrees(H(w0)))
fprintf('at 100 w0 : size %.4f, phase %.1f degrees\n', abs(H(100 * w0)), to_degrees(H(100 * w0)))

%% Step 3: Example 2, zeros and poles
%ar: نكتب H على شكل كسر بدلالة s = jω: H(s) = s (s + 2) ÷ (s² + 2s + 1). الأصفار جذور البسط، والأقطاب جذور المقام. الدالة roots تجد الجذور من معاملات كثيرة الحدود.
top = [1 2 0];                 % s^2 + 2s + 0
bottom = [1 2 1];              % s^2 + 2s + 1
zeros_of_H = sort(roots(top));
poles_of_H = sort(roots(bottom));
disp(zeros_of_H')
disp(poles_of_H')

%% Step 4: Example 3, the decibel
%ar: الديسيبل يقيس النسبة بالـ log. لنسبة الجهد: 20 × log10. لنسبة القدرة: 10 × log10. نسبة جهد 10 تساوي 20 dB. ونسبة قدرة 2 تساوي 3.01 dB. ونسبة جهد 0.5 تساوي −6.02 dB (سالب لأنها نقصان).
db_voltage = @(ratio) 20 * log10(ratio);
db_power = @(ratio) 10 * log10(ratio);
fprintf('voltage ratio 10 = %.2f dB\n', db_voltage(10))
fprintf('power ratio 2 = %.2f dB\n', db_power(2))
fprintf('voltage ratio 0.5 = %.2f dB\n', db_voltage(0.5))

%%! Project idea: the size of H in dB
%ar: مشروع: نرسم |H| بالديسيبل ومحور التردد لوغاريتمي (semilogx). عند ω0 ينزل 3 dB، وبعده ينزل 20 dB كل عشرة أضعاف التردد.
w = logspace(1, 5, 400);
size_dB = 20 * log10(abs(H(w)));
semilogx(w, size_dB, w0, 20 * log10(abs(H(w0))), 'o')
grid on
xlabel('\omega (rad/s)')
ylabel('|H| (dB)')
title('RC low-pass: -3 dB at \omega_0 = 1/RC, then -20 dB per decade')
