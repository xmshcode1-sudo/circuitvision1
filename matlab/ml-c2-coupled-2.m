% Circuits 2 — Coupling Coefficient and Stored Energy
%title: The Coupling Coefficient k and the Stored Energy (Example 13-3)
%ar-title: معامل الاقتران k والطاقة المخزنة (مثال 13-3)
%lesson: c2-coupled-2
%course: circuits-2

%% Step 1: The coupling coefficient
%ar: معامل الاقتران k يقول كم يتشارك الملفان في المجال. M = k × جذر (L1 × L2)، فـ k = M ÷ جذر (L1 × L2). قيمته بين 0 و 1. هنا L1 = 5 و L2 = 4 و M = 2.5 هنري.
%en: The coupling coefficient k tells how much the two coils share their field. M = k × square root of (L1 × L2), so k = M ÷ square root of (L1 × L2). Its value is between 0 and 1. Here L1 = 5, L2 = 4 and M = 2.5 henry.
L1 = 5;
L2 = 4;
M = 2.5;
k = M / sqrt(L1 * L2);
fprintf('k = %.3f\n', k)
%check: abs(k - 0.559) < 0.001

%% Step 2: The loop equations at 4 rad/s
%ar: الدائرة: 10 أوم وملف L1 مع مصدر 60 cos(4t + 30°)، والحلقة الثانية فيها L2 ومكثف 1/16 فاراد. عند ω = 4 كل عنصر يصير عددًا مركبًا. نكتب KVL للحلقتين في مصفوفة.
%en: The circuit: 10 ohm and the coil L1 with a source 60 cos(4t + 30°), and the second loop has L2 and a capacitor 1/16 farad. At ω = 4 every element becomes a complex number. We write KVL for the two loops in a matrix.
w = 4;
Vs = 60 * exp(1j * 30 * pi / 180);
A = [10 + 1j * w * L1, 1j * w * M; 1j * w * M, 1j * w * L2 - 1j * 16 / w];
b = [Vs; 0];
disp(A)
%check: abs(A(2, 2) - 12j) < 1e-12

%% Step 3: Solve for the currents
%ar: نحل بـ A \ b. نطبع المقدار والزاوية لكل تيار.
%en: We solve with A \ b. We print the size and angle of each current.
I = A \ b;
fprintf('I1 = %.3f A at %.1f degrees\n', abs(I(1)), angle(I(1)) * 180 / pi)
fprintf('I2 = %.3f A at %.1f degrees\n', abs(I(2)), angle(I(2)) * 180 / pi)
%check: abs(abs(I(1)) - 3.905) < 0.001 && abs(abs(I(2)) - 3.254) < 0.001 && abs(angle(I(1)) * 180 / pi + 19.4) < 0.05

%% Step 4: The energy at t = 1 second
%ar: نرجع من الأعداد المركبة إلى الزمن: i = الجزء الحقيقي من (I × e^(jωt))، ونضع t = 1 ثانية. ثم الطاقة: w = ½ L1 i1² + ½ L2 i2² + M i1 i2.
%en: We go back from complex numbers to time: i = the real part of (I × e^(jωt)), and we set t = 1 second. Then the energy: w = ½ L1 i1² + ½ L2 i2² + M i1 i2.
t = 1;
i1 = real(I(1) * exp(1j * w * t));
i2 = real(I(2) * exp(1j * w * t));
energy = 0.5 * L1 * i1 ^ 2 + 0.5 * L2 * i2 ^ 2 + M * i1 * i2;
fprintf('i1 = %.3f A, i2 = %.3f A\n', i1, i2)
fprintf('stored energy = %.2f J\n', energy)
%check: abs(energy - 20.74) < 0.01

%%! Project idea: the energy is never negative
%ar: مشروع: نرسم الطاقة خلال دورتين. لأن k أصغر من 1 تبقى الطاقة أكبر من أو تساوي صفر دائمًا. لو كانت k أكبر من 1 لظهرت طاقة سالبة، وهذا مستحيل فيزيائيًا.
%en: Project: we draw the energy over two cycles. Because k is less than 1 the energy always stays greater than or equal to zero. If k were greater than 1 a negative energy would appear, which is physically impossible.
time = linspace(0, 4 * pi / w, 400);
current1 = real(I(1) * exp(1j * w * time));
current2 = real(I(2) * exp(1j * w * time));
energy_time = 0.5 * L1 * current1 .^ 2 + 0.5 * L2 * current2 .^ 2 + M * current1 .* current2;
plot(time, energy_time)
grid on
xlabel('t (s)')
ylabel('energy (J)')
title('Energy stored in the coupled coils, k = 0.56')
fprintf('smallest energy = %.4f J\n', min(energy_time))
%check: min(energy_time) > -1e-9
