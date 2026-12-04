% Circuits 1 — Complex Power
%title: Complex Power and the Power Triangle (Example 10.4)
%ar-title: القدرة المركبة ومثلث القدرة (مثال 10.4)
%lesson: c1-power-4
%course: circuits-1

%% Step 1: Apparent power from the power factor
%ar: مثال 10.4: حمل يستهلك 8 كيلوواط بمعامل قدرة 0.8 متأخر. الزاوية θ = acos(0.8). والقدرة الظاهرة |S| = P ÷ معامل القدرة.
%en: Example 10.4: a load uses 8 kilowatts with a power factor of 0.8 lagging. The angle θ = acos(0.8). And the apparent power |S| = P ÷ the power factor.
P = 8000;                                % watts
power_factor = 0.8;
theta = acos(power_factor);              % in radians
S = P / power_factor;                    % volt-amps
fprintf('theta = %.2f degrees\n', theta * 180 / pi)
fprintf('|S| = %g VA\n', S)
%check: abs(S - 10000) < 1e-9 && abs(theta * 180 / pi - 36.87) < 0.01

%% Step 2: Reactive power
%ar: القدرة المفاعلة Q = |S| × sin θ. موجبة لأن الحمل حثي (متأخر). مع P ومع |S| نحصل على مثلث قائم.
%en: The reactive power Q = |S| × sin θ. It is positive because the load is inductive (lagging). With P and |S| we get a right triangle.
Q = S * sin(theta);
fprintf('Q = %g VAR\n', Q)
%check: abs(Q - 6000) < 1e-9

%% Step 3: The current and the impedance
%ar: الجهد 240 فولت (rms). التيار الفعّال = P ÷ (V × معامل القدرة). والممانعة Z = (V ÷ التيار) بزاوية θ.
%en: The voltage is 240 volts (rms). The rms current = P ÷ (V × the power factor). And the impedance Z = (V ÷ the current) at the angle θ.
V = 240;                                 % volts rms
current = P / (V * power_factor);
Z = V / current * exp(1j * theta);
fprintf('current = %.2f A\n', current)
fprintf('Z = %.3f %+.3fj ohm\n', real(Z), imag(Z))
%check: abs(current - 41.6667) < 1e-3 && abs(real(Z) - 4.608) < 1e-3 && abs(imag(Z) - 3.456) < 1e-3

%% Step 4: S from the phasors
%ar: مثال المحاضرة: الجهد 100∠15° والتيار 4∠−105° (قيم عظمى). القدرة المركبة S = ½ × V × (مرافق I). الجزء الحقيقي P والتخيلي Q.
%en: The lecture example: the voltage is 100∠15° and the current is 4∠−105° (peak values). The complex power S = ½ × V × (the conjugate of I). The real part is P and the imaginary part is Q.
V_phasor = 100 * exp(1j * 15 * pi / 180);
I_phasor = 4 * exp(-1j * 105 * pi / 180);
S_complex = 0.5 * V_phasor * conj(I_phasor);
fprintf('S = %.2f %+.2fj VA\n', real(S_complex), imag(S_complex))
%check: abs(real(S_complex) + 100) < 1e-9 && abs(imag(S_complex) - 173.2051) < 1e-4

%%! Project idea: draw the power triangle
%ar: مشروع: نرسم مثلث القدرة لمثال 10.4: P ضلع أفقي، و Q ضلع رأسي، و |S| الوتر.
%en: Project: we draw the power triangle of Example 10.4: P is the horizontal side, Q is the vertical side, and |S| is the long side.
plot([0 P] / 1000, [0 0], 'linewidth', 2)
hold on
plot([P P] / 1000, [0 Q] / 1000, 'linewidth', 2)
plot([0 P] / 1000, [0 Q] / 1000, 'linewidth', 2)
hold off
grid on
axis equal
xlabel('P (kW)')
ylabel('Q (kVAR)')
title('Power triangle: 8 kW, 6 kVAR, |S| = 10 kVA')
