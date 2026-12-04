% Circuits 2 — Balanced Three-Phase Voltages
%title: Balanced Three-Phase Voltages: Phase Sequence and Line Voltages
%ar-title: الجهود ثلاثية الطور المتزنة: تتابع الأطوار وجهود الخط
%lesson: c2-three-phase-1
%course: circuits-2

%% Step 1: Three equal voltages, 120 degrees apart
%ar: جهد ثلاثي الطور المتزن هو ثلاثة جهود متساوية في المقدار، بين كل اثنين 120°. في التتابع abc: Va زاويته 0، و Vb زاويته −120°، و Vc زاويته +120°. كل واحد مقداره 120 فولت.
%en: A balanced three-phase voltage is three voltages that are equal in size, with 120° between each two. In the sequence abc: Va has angle 0, Vb has angle −120°, and Vc has angle +120°. Each one is 120 volts.
to_degrees = @(z) angle(z) * 180 / pi;
Va = 120;
Vb = 120 * exp(-1j * 2 * pi / 3);
Vc = 120 * exp(1j * 2 * pi / 3);
fprintf('Va = %g V at %g degrees\n', abs(Va), to_degrees(Va))
fprintf('Vb = %g V at %g degrees\n', abs(Vb), to_degrees(Vb))
fprintf('Vc = %g V at %g degrees\n', abs(Vc), to_degrees(Vc))
%check: abs(to_degrees(Vb) + 120) < 1e-9 && abs(to_degrees(Vc) - 120) < 1e-9 && abs(abs(Vb) - 120) < 1e-9

%% Step 2: The sum is zero
%ar: مجموع الجهود الثلاثة صفر. هذا سر الدائرة المتزنة: لا يبقى شيء يمر في سلك الحياد.
%en: The sum of the three voltages is zero. This is the secret of the balanced circuit: nothing is left to flow in the neutral wire.
total = Va + Vb + Vc;
fprintf('Va + Vb + Vc = %.1e\n', abs(total))
%check: abs(total) < 1e-9

%% Step 3: The line voltages
%ar: جهد الخط هو الجهد بين طرفي طورين: Vab = Va − Vb، و Vbc = Vb − Vc، و Vca = Vc − Va. مقدار كل واحد جذر 3 × جهد الطور = 207.85 فولت. وزاوية Vab هي +30°.
%en: The line voltage is the voltage between the ends of two phases: Vab = Va − Vb, Vbc = Vb − Vc, and Vca = Vc − Va. The size of each one is the square root of 3 × the phase voltage = 207.85 volts. And the angle of Vab is +30°.
Vab = Va - Vb;
Vbc = Vb - Vc;
Vca = Vc - Va;
fprintf('|Vab| = %.2f V at %.1f degrees\n', abs(Vab), to_degrees(Vab))
fprintf('|Vbc| = %.2f V at %.1f degrees\n', abs(Vbc), to_degrees(Vbc))
fprintf('|Vca| = %.2f V at %.1f degrees\n', abs(Vca), to_degrees(Vca))
fprintf('square root of 3 x 120 = %.2f V\n', sqrt(3) * 120)
%check: abs(abs(Vab) - 207.85) < 0.01 && abs(to_degrees(Vab) - 30) < 1e-9 && abs(to_degrees(Vbc) + 90) < 1e-9 && abs(to_degrees(Vca) - 150) < 1e-9

%% Step 4: The other order, acb
%ar: في التتابع acb يتبدل الترتيب: Vb زاويته +120° و Vc زاويته −120°. المجموع ما زال صفرًا، لكن الدوران معاكس، فالمحرك يدور بالاتجاه الآخر.
%en: In the sequence acb the order changes: Vb has angle +120° and Vc has angle −120°. The sum is still zero, but the rotation is opposite, so a motor turns in the other direction.
Vb2 = 120 * exp(1j * 2 * pi / 3);
Vc2 = 120 * exp(-1j * 2 * pi / 3);
fprintf('Vb at %g degrees, Vc at %g degrees\n', to_degrees(Vb2), to_degrees(Vc2))
fprintf('sum = %.1e\n', abs(Va + Vb2 + Vc2))
%check: abs(to_degrees(Vb2) - 120) < 1e-9 && abs(Va + Vb2 + Vc2) < 1e-9

%%! Project idea: three waves that add to zero
%ar: مشروع: نرسم va و vb و vc ومجموعها. في كل لحظة مجموع الثلاثة صفر (الخط المتقطع). ولذلك تيار الحياد صفر في الحمل المتزن.
%en: Project: we draw va, vb and vc and their sum. At every moment the sum of the three is zero (the dashed line). That is why the neutral current is zero in a balanced load.
t = linspace(0, 2 / 60, 400);
w = 2 * pi * 60;
va = 120 * sqrt(2) * cos(w * t);
vb = 120 * sqrt(2) * cos(w * t - 2 * pi / 3);
vc = 120 * sqrt(2) * cos(w * t + 2 * pi / 3);
plot(t * 1000, va, t * 1000, vb, t * 1000, vc, t * 1000, va + vb + vc, 'k--')
grid on
xlabel('t (ms)')
ylabel('v (V)')
legend('v_a', 'v_b', 'v_c', 'sum')
title('Balanced three-phase voltages: the sum is zero at every moment')
%check: max(abs(va + vb + vc)) < 1e-9
