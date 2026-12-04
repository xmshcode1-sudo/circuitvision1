% Circuits 2 — Transfer Function, Poles and Zeros, Decibel
%title: The Transfer Function, Poles and Zeros, and the Decibel (Examples 1 to 3)
%ar-title: دالة النقل والأقطاب والأصفار والديسيبل (ثلاثة أمثلة)
%lesson: c2-frequency-1
%course: circuits-2

%% Step 1: Example 1, the RC low-pass
%ar: دالة النقل H تقول كم يمر من الدخل إلى الخرج عند كل تردد. دائرة RC والخرج على المكثف: H = 1 ÷ (1 + jωRC). نكتبها دالة. R = 1 كيلو أوم و C = 1 ميكروفاراد، فالتردد المميز ω0 = 1 ÷ RC = 1000.
%en: The transfer function H tells how much passes from input to output at each frequency. An RC circuit with the output on the capacitor: H = 1 ÷ (1 + jωRC). We write it as a function. R = 1 kilohm and C = 1 microfarad, so the special frequency ω0 = 1 ÷ RC = 1000.
R = 1e3;
C = 1e-6;
w0 = 1 / (R * C);
H = @(w) 1 ./ (1 + 1j * w * R * C);
to_degrees = @(z) angle(z) * 180 / pi;
fprintf('w0 = %g rad/s\n', w0)
%check: abs(w0 - 1000) < 1e-9

%% Step 2: Three frequencies
%ar: عند التردد صفر يمر كل شيء: المقدار 1 والطور 0. عند ω0 المقدار 0.7071 (أي 1 ÷ جذر 2) والطور −45°. عند تردد كبير جدًا يكاد لا يمر شيء: المقدار 0.01 والطور قريب من −90°.
%en: At zero frequency everything passes: size 1 and phase 0. At ω0 the size is 0.7071 (that is 1 ÷ square root of 2) and the phase is −45°. At a very large frequency almost nothing passes: size 0.01 and the phase is near −90°.
fprintf('at 0 : size %g\n', abs(H(0)))
fprintf('at w0 : size %.4f, phase %.1f degrees\n', abs(H(w0)), to_degrees(H(w0)))
fprintf('at 100 w0 : size %.4f, phase %.1f degrees\n', abs(H(100 * w0)), to_degrees(H(100 * w0)))
%check: abs(abs(H(0)) - 1) < 1e-12 && abs(abs(H(w0)) - 0.7071) < 1e-4 && abs(to_degrees(H(w0)) + 45) < 1e-9 && abs(abs(H(100 * w0)) - 0.0100) < 1e-4

%% Step 3: Example 2, zeros and poles
%ar: نكتب H على شكل كسر بدلالة s = jω: H(s) = s (s + 2) ÷ (s² + 2s + 1). الأصفار جذور البسط، والأقطاب جذور المقام. الدالة roots تجد الجذور من معاملات كثيرة الحدود.
%en: We write H as a fraction in terms of s = jω: H(s) = s (s + 2) ÷ (s² + 2s + 1). The zeros are the roots of the top, and the poles are the roots of the bottom. The function roots finds the roots from the coefficients of a polynomial.
top = [1 2 0];                 % s^2 + 2s + 0
bottom = [1 2 1];              % s^2 + 2s + 1
zeros_of_H = sort(roots(top));
poles_of_H = sort(roots(bottom));
disp(zeros_of_H')
disp(poles_of_H')
%check: max(abs(zeros_of_H - [-2; 0])) < 1e-9 && max(abs(poles_of_H - [-1; -1])) < 1e-6

%% Step 4: Example 3, the decibel
%ar: الديسيبل يقيس النسبة بالـ log. لنسبة الجهد: 20 × log10. لنسبة القدرة: 10 × log10. نسبة جهد 10 تساوي 20 dB. ونسبة قدرة 2 تساوي 3.01 dB. ونسبة جهد 0.5 تساوي −6.02 dB (سالب لأنها نقصان).
%en: The decibel measures the ratio with a log. For a voltage ratio: 20 × log10. For a power ratio: 10 × log10. A voltage ratio of 10 equals 20 dB. A power ratio of 2 equals 3.01 dB. A voltage ratio of 0.5 equals −6.02 dB (negative because it is a decrease).
db_voltage = @(ratio) 20 * log10(ratio);
db_power = @(ratio) 10 * log10(ratio);
fprintf('voltage ratio 10 = %.2f dB\n', db_voltage(10))
fprintf('power ratio 2 = %.2f dB\n', db_power(2))
fprintf('voltage ratio 0.5 = %.2f dB\n', db_voltage(0.5))
%check: abs(db_voltage(10) - 20) < 1e-12 && abs(db_power(2) - 3.01) < 0.005 && abs(db_voltage(0.5) + 6.02) < 0.005

%%! Project idea: the size of H in dB
%ar: مشروع: نرسم |H| بالديسيبل ومحور التردد لوغاريتمي (semilogx). عند ω0 ينزل 3 dB، وبعده ينزل 20 dB كل عشرة أضعاف التردد.
%en: Project: we draw |H| in decibels with a logarithmic frequency axis (semilogx). At ω0 it drops 3 dB, and after that it drops 20 dB for every ten times the frequency.
w = logspace(1, 5, 400);
size_dB = 20 * log10(abs(H(w)));
semilogx(w, size_dB, w0, 20 * log10(abs(H(w0))), 'o')
grid on
xlabel('\omega (rad/s)')
ylabel('|H| (dB)')
title('RC low-pass: -3 dB at \omega_0 = 1/RC, then -20 dB per decade')
%check: abs(20 * log10(abs(H(w0))) + 3.01) < 0.005
