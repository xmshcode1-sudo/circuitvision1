% Circuits 1 — Adding Sinusoids with Phasors
%title: Adding Sinusoids with Phasors (Example 9.5)
%ar-title: جمع الدوال الجيبية بالفيزورات (مثال 9.5)
%lesson: c1-sinusoidal-2
%course: circuits-1

%% Step 1: Write each wave as a phasor
%ar: مثال 9.5: نريد جمع الموجتين 20 cos(ωt − 30°) و 40 cos(ωt + 60°). الفيزور سهم له طول وزاوية. نكتبه في MATLAB: الطول × exp(1j × الزاوية بالراديان).
Y1 = 20 * exp(1j * (-30) * pi / 180);
Y2 = 40 * exp(1j * 60 * pi / 180);
fprintf('Y1 = %.2f %+.2fj\n', real(Y1), imag(Y1))
fprintf('Y2 = %.2f %+.2fj\n', real(Y2), imag(Y2))

%% Step 2: Add the arrows
%ar: جمع الموجتين الجيبيتين صعب بالزمن، لكنه سهل بالفيزورات: نجمع السهمين كأي عددين مركبين.
Y = Y1 + Y2;
fprintf('Y = %.2f %+.2fj\n', real(Y), imag(Y))

%% Step 3: Go back to a wave
%ar: نقرأ طول السهم الناتج بـ abs وزاويته بـ angle. فتكون الموجة الناتجة 44.72 cos(ωt + 33.43°).
fprintf('y = %.2f cos(wt %+.2f degrees)\n', abs(Y), angle(Y) * 180 / pi)

%% Step 4: Check in time
%ar: نتأكد في الزمن: نجمع الموجتين لحظة بلحظة، ونقارنهما بالموجة التي وجدناها. أكبر فرق بينهما شبه صفر.
w = 1;
t = linspace(0, 4 * pi, 400);
y_sum = 20 * cos(w * t - pi / 6) + 40 * cos(w * t + pi / 3);
y_found = abs(Y) * cos(w * t + angle(Y));
fprintf('biggest difference = %.2e\n', max(abs(y_sum - y_found)))

%%! Project idea: see the sum as arrows
%ar: مشروع: نرسم السهمين ومجموعهما في المستوى المركب. المجموع هو قطر متوازي الأضلاع الذي ضلعاه السهمان.
plot([0 real(Y1)], [0 imag(Y1)], '-o', [0 real(Y2)], [0 imag(Y2)], '-o', [0 real(Y)], [0 imag(Y)], '-o', 'linewidth', 2)
grid on
axis equal
xlabel('real part')
ylabel('imaginary part')
legend('Y_1 = 20\angle-30^\circ', 'Y_2 = 40\angle60^\circ', 'Y = 44.72\angle33.43^\circ')
title('Example 9.5 in the complex plane')
