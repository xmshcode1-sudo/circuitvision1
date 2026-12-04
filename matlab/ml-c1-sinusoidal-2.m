% Circuits 1 — Adding Sinusoids with Phasors
%title: Adding Sinusoids with Phasors (Example 9.5)
%ar-title: جمع الدوال الجيبية بالفيزورات (مثال 9.5)
%lesson: c1-sinusoidal-2
%course: circuits-1

%% Step 1: Write each wave as a phasor
%ar: مثال 9.5: نريد جمع الموجتين 20 cos(ωt − 30°) و 40 cos(ωt + 60°). الفيزور سهم له طول وزاوية. نكتبه في MATLAB: الطول × exp(1j × الزاوية بالراديان).
%en: Example 9.5: we want to add the two waves 20 cos(ωt − 30°) and 40 cos(ωt + 60°). A phasor is an arrow with a length and an angle. We write it in MATLAB: the length × exp(1j × the angle in radians).
Y1 = 20 * exp(1j * (-30) * pi / 180);
Y2 = 40 * exp(1j * 60 * pi / 180);
fprintf('Y1 = %.2f %+.2fj\n', real(Y1), imag(Y1))
fprintf('Y2 = %.2f %+.2fj\n', real(Y2), imag(Y2))
%check: abs(Y1 - (17.32 - 10j)) < 0.01 && abs(Y2 - (20 + 34.64j)) < 0.01

%% Step 2: Add the arrows
%ar: جمع الموجتين الجيبيتين صعب بالزمن، لكنه سهل بالفيزورات: نجمع السهمين كأي عددين مركبين.
%en: Adding the two sine waves is hard in time, but easy with phasors: we add the two arrows like any two complex numbers.
Y = Y1 + Y2;
fprintf('Y = %.2f %+.2fj\n', real(Y), imag(Y))
%check: abs(Y - (37.32 + 24.64j)) < 0.01

%% Step 3: Go back to a wave
%ar: نقرأ طول السهم الناتج بـ abs وزاويته بـ angle. فتكون الموجة الناتجة 44.72 cos(ωt + 33.43°).
%en: We read the length of the resulting arrow with abs and its angle with angle. So the resulting wave is 44.72 cos(ωt + 33.43°).
fprintf('y = %.2f cos(wt %+.2f degrees)\n', abs(Y), angle(Y) * 180 / pi)
%check: abs(abs(Y) - 44.72) < 0.01 && abs(angle(Y) * 180 / pi - 33.43) < 0.01

%% Step 4: Check in time
%ar: نتأكد في الزمن: نجمع الموجتين لحظة بلحظة، ونقارنهما بالموجة التي وجدناها. أكبر فرق بينهما شبه صفر.
%en: We check in time: we add the two waves moment by moment, and compare them with the wave we found. The biggest difference between them is almost zero.
w = 1;
t = linspace(0, 4 * pi, 400);
y_sum = 20 * cos(w * t - pi / 6) + 40 * cos(w * t + pi / 3);
y_found = abs(Y) * cos(w * t + angle(Y));
fprintf('biggest difference = %.2e\n', max(abs(y_sum - y_found)))
%check: max(abs(y_sum - y_found)) < 1e-9

%%! Project idea: see the sum as arrows
%ar: مشروع: نرسم السهمين ومجموعهما في المستوى المركب. المجموع هو قطر متوازي الأضلاع الذي ضلعاه السهمان.
%en: Project: we draw the two arrows and their sum in the complex plane. The sum is the diagonal of the parallelogram whose two sides are the arrows.
plot([0 real(Y1)], [0 imag(Y1)], '-o', [0 real(Y2)], [0 imag(Y2)], '-o', [0 real(Y)], [0 imag(Y)], '-o', 'linewidth', 2)
grid on
axis equal
xlabel('real part')
ylabel('imaginary part')
legend('Y_1 = 20\angle-30^\circ', 'Y_2 = 40\angle60^\circ', 'Y = 44.72\angle33.43^\circ')
title('Example 9.5 in the complex plane')
