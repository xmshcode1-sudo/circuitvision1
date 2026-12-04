% Circuits 2 — The Capacitor
%title: The Capacitor: Voltage, Current and Energy (Example 6.5)
%ar-title: المكثف: الجهد والتيار والطاقة (مثال 6.5)
%lesson: c2-lc-2
%course: circuits-2

%% Step 1: Example 6.5, the current pulse
%ar: مكثف 0.2 ميكروفاراد فارغ. يمر فيه تيار على شكل مثلث: يرتفع 5000 × t حتى 20 ميكرو ثانية، ثم ينزل 0.2 − 5000 × t حتى 40 ميكرو ثانية، ثم صفر. نصنع الزمن t وقيم التيار i نقطة نقطة.
%en: An empty 0.2 microfarad capacitor. A current in the shape of a triangle flows through it: it rises 5000 × t until 20 microseconds, then falls 0.2 − 5000 × t until 40 microseconds, then zero. We make the time t and the values of the current i point by point.
C = 0.2e-6;
t = linspace(0, 60e-6, 60001);
i = zeros(size(t));
rising = t <= 20e-6;
falling = t > 20e-6 & t <= 40e-6;
i(rising) = 5000 * t(rising);
i(falling) = 0.2 - 5000 * t(falling);
fprintf('the biggest current = %g A\n', max(i))
%check: abs(max(i) - 0.1) < 1e-6

%% Step 2: The voltage
%ar: جهد المكثف v = (1 ÷ C) × مساحة التيار. الدالة cumtrapz تجمع المساحة خطوة خطوة. نطبع الجهد عند 20 و 40 و 60 ميكرو ثانية.
%en: The capacitor voltage v = (1 ÷ C) × the area of the current. The function cumtrapz adds up the area step by step. We print the voltage at 20, 40 and 60 microseconds.
v = cumtrapz(t, i) / C;
fprintf('v at 20 us = %.3f V\n', interp1(t, v, 20e-6))
fprintf('v at 40 us = %.3f V\n', interp1(t, v, 40e-6))
fprintf('v at 60 us = %.3f V\n', v(end))
%check: abs(interp1(t, v, 20e-6) - 5) < 1e-3 && abs(interp1(t, v, 40e-6) - 10) < 1e-3 && abs(v(end) - 10) < 1e-3

%% Step 3: The stored energy
%ar: بعد انتهاء النبضة التيار صفر لكن الجهد يبقى 10 فولت: المكثف يحتفظ بشحنته. الطاقة المخزنة w = ½ × C × v² = 10 ميكرو جول.
%en: After the pulse ends the current is zero but the voltage stays at 10 volts: the capacitor keeps its charge. The stored energy w = ½ × C × v² = 10 microjoules.
w = 0.5 * C * v(end) ^ 2;
fprintf('stored energy = %.2f uJ\n', w * 1e6)
%check: abs(w * 1e6 - 10) < 0.01

%% Step 4: Check with the formula
%ar: بين 20 و 40 ميكرو ثانية الجهد له صيغة مباشرة: v = 10⁶ t − 12.5×10⁹ t² − 10. نقارن الصيغة بحساب cumtrapz. الفرق شبه صفر.
%en: Between 20 and 40 microseconds the voltage has a direct formula: v = 10⁶ t − 12.5×10⁹ t² − 10. We compare the formula with the cumtrapz calculation. The difference is almost zero.
inside = t > 20e-6 & t <= 40e-6;
v_formula = 1e6 * t(inside) - 12.5e9 * t(inside) .^ 2 - 10;
fprintf('the biggest difference = %.1e V\n', max(abs(v(inside) - v_formula)))
%check: max(abs(v(inside) - v_formula)) < 1e-6

%% Step 5: Another example, v = 4t
%ar: جهد v = 4t على مكثف 0.5 ميكروفاراد. التيار i = C × dv/dt = 0.5µ × 4 = 2 ميكرو أمبير (ثابت). والطاقة عند t = 1 ثانية: ½ × C × 4² = 4 ميكرو جول.
%en: A voltage v = 4t on a 0.5 microfarad capacitor. The current i = C × dv/dt = 0.5µ × 4 = 2 microamps (constant). And the energy at t = 1 second: ½ × C × 4² = 4 microjoules.
C2 = 0.5e-6;
i2 = C2 * 4;
w2 = 0.5 * C2 * 4 ^ 2;
fprintf('current = %g uA\n', i2 * 1e6)
fprintf('energy at t = 1 s = %g uJ\n', w2 * 1e6)
%check: abs(i2 * 1e6 - 2) < 1e-9 && abs(w2 * 1e6 - 4) < 1e-9

%%! Project idea: the pulse and the voltage
%ar: مشروع: نرسم التيار فوق والجهد تحته. الجهد يرتفع ما دام التيار موجبًا، ويثبت عند 10 فولت عندما يصير التيار صفرًا.
%en: Project: we draw the current above and the voltage below. The voltage rises as long as the current is positive, and stays at 10 volts when the current becomes zero.
subplot(2, 1, 1)
plot(t * 1e6, i)
grid on
ylabel('i (A)')
title('A triangular current pulse')
subplot(2, 1, 2)
plot(t * 1e6, v)
grid on
xlabel('t (\mus)')
ylabel('v (V)')
title('The capacitor keeps its charge')
