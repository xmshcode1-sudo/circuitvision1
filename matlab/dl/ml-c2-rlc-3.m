% Circuits 2 — Step Response of Parallel RLC
%title: The Step Response of a Parallel RLC Circuit (Examples 1 to 3)
%ar-title: الاستجابة الدرجية لدائرة RLC المتوازية (ثلاثة أمثلة)
%lesson: c2-rlc-3
%course: circuits-2

%% Step 1: Example 1, the roots
%ar: مصدر تيار 24 مللي أمبير يغذي RLC متوازية بلا طاقة في البداية: C = 25 نانو فاراد و L = 25 مللي هنري و R = 400 أوم. نحسب α و ω0² والجذرين.
I = 24e-3;
C = 25e-9;
L = 25e-3;
R = 400;
alpha = 1 / (2 * R * C);
w0_squared = 1 / (L * C);
s = sort(roots([1, 2 * alpha, w0_squared]), 'descend');
fprintf('alpha = %g, w0 squared = %g\n', alpha, w0_squared)
fprintf('roots: %g and %g\n', s(1), s(2))

%% Step 2: Example 1, the coil current
%ar: تيار الملف iL = I + A1 e^(s1 t) + A2 e^(s2 t). الشرطان: iL(0) = 0 و ميل iL(0) = 0. فنحل: A1 + A2 = −I و s1 A1 + s2 A2 = 0. ثم نحسب iL بعد 100 ميكرو ثانية.
A = [1 1; s(1) s(2)] \ [-I; 0];
iL = @(t) I + A(1) * exp(s(1) * t) + A(2) * exp(s(2) * t);
fprintf('A1 = %.1f mA, A2 = %.1f mA\n', A(1) * 1000, A(2) * 1000)
fprintf('iL after 100 us = %.4f mA\n', iL(100e-6) * 1000)

%% Step 3: Example 2, make it wiggle
%ar: R = 625 أوم: α = 32000 و ωd = 24000. iL = I + e^(−α t) × (B1 cos ωd t + B2 sin ωd t). الشرط الأول يعطي B1 = −24 مللي أمبير. وشرط الميل صفر يعطي B2 = α × B1 ÷ ωd = −32 مللي أمبير.
R = 625;
alpha = 1 / (2 * R * C);
wd = sqrt(w0_squared - alpha ^ 2);
B1 = -I;
B2 = alpha * B1 / wd;
iL2 = @(t) I + exp(-alpha * t) .* (B1 * cos(wd * t) + B2 * sin(wd * t));
fprintf('alpha = %g, wd = %g\n', alpha, wd)
fprintf('B1 = %g mA, B2 = %g mA\n', B1 * 1000, B2 * 1000)

%% Step 4: Example 2, the overshoot
%ar: تحت التخميد يتجاوز التيار قيمته النهائية 24 مللي أمبير قليلًا ثم يرجع. نبحث عن أكبر قيمة بين 0 و 300 ميكرو ثانية.
peak = max(iL2(linspace(0, 300e-6, 3000)));
fprintf('the peak of iL = %.2f mA\n', peak * 1000)

%% Step 5: Example 3, critical damping with starting energy
%ar: R = 500 أوم فيكون α = 40000 (حرج). في البداية تيار الملف 29 مللي أمبير والجهد 50 فولت. D2 = iL(0) − I = 5 مللي أمبير. وميل iL في البداية = الجهد ÷ L = 2000 أمبير/ثانية، فـ D1 = 2000 + α × D2 = 2200.
R = 500;
alpha = 1 / (2 * R * C);
D2 = 29e-3 - I;
D1 = 50 / L + alpha * D2;
iL3 = @(t) I + D1 * t .* exp(-alpha * t) + D2 * exp(-alpha * t);
v3 = @(t) L * (D1 * exp(-alpha * t) - alpha * D1 * t .* exp(-alpha * t) - alpha * D2 * exp(-alpha * t));
fprintf('alpha = %g\n', alpha)
fprintf('D2 = %g mA, D1 = %g A/s\n', D2 * 1000, D1)
fprintf('iL at the start = %g mA, v at the start = %g V\n', iL3(0) * 1000, v3(0))

%%! Project idea: three values of R
%ar: مشروع: نرسم تيار الملف للقيم R = 400 و 500 و 625 أوم بدون طاقة في البداية. كلها تستقر عند 24 مللي أمبير، وفقط تحت التخميد يتجاوز القيمة النهائية.
t = linspace(0, 400e-6, 500);
hold on
for resistor = [400 500 625]
    [tt, y] = ode45(@(t, y) [(I - y(1) / resistor - y(2)) / C; y(1) / L], t, [0; 0]);
    plot(tt * 1e6, y(:, 2) * 1000)
end
hold off
grid on
xlabel('t (\mus)')
ylabel('i_L (mA)')
legend('R = 400 \Omega', 'R = 500 \Omega', 'R = 625 \Omega')
title('Only the underdamped one overshoots 24 mA')
