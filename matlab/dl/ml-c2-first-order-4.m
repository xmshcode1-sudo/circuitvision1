% Circuits 2 — Step Response of an RC Circuit
%title: The Step Response of an RC Circuit and the General Solution (Examples 1 to 3)
%ar-title: الاستجابة الدرجية لدائرة RC والحل العام (ثلاثة أمثلة)
%lesson: c2-first-order-4
%course: circuits-2

%% Step 1: Example 1, the starting voltage
%ar: المفتاح في الوضع 1 زمنًا طويلًا: مصدر 40 فولت مع 20 كيلو أوم و 60 كيلو أوم، والمكثف على الـ 60. مقسم جهد: v(0) = 40 × 60 ÷ 80 = 30 فولت.
C = 0.25e-6;
v_start = 40 * 60 / (20 + 60);
fprintf('starting voltage = %g V\n', v_start)

%% Step 2: The final voltage and the resistance
%ar: بعد انتقال المفتاح إلى 2: مصدر −75 فولت. الجهد النهائي بمقسم جهد: 160 ÷ 200 × (−75) = −60 فولت. المقاومة التي يراها المكثف: 8 كيلو + (40 و 160 جنب بعض) = 40 كيلو أوم. فيكون τ = R × C = 10 مللي ثانية.
v_final = 160 / (40 + 160) * (-75);
R_seen = 8e3 + 40e3 * 160e3 / (40e3 + 160e3);
tau = R_seen * C;
fprintf('final voltage = %g V\n', v_final)
fprintf('R = %g kilohm, tau = %g ms\n', R_seen / 1e3, tau * 1000)

%% Step 3: The voltage and the current
%ar: نضع الأرقام في الصيغة العامة: vo = −60 + 90 e^(−100 t). والتيار = C × dv/dt، وعند t = 0 يساوي C × (−90 ÷ τ) = −2.25 مللي أمبير.
vo = @(t) v_final + (v_start - v_final) * exp(-t / tau);
io = @(t) C * (-(v_start - v_final) / tau) * exp(-t / tau);
fprintf('current at t = 0 : %.3f mA\n', io(0) * 1000)

%% Step 4: Example 2, the time when the voltage is zero
%ar: المكثف 0.5 ميكروفاراد بدأ بجهد −30 فولت (عكس القطبية)، والنهاية 90 فولت عبر 400 كيلو أوم. τ = 400k × 0.5µ = 0.2 ثانية. vC = 90 − 120 e^(−5 t). يصير صفرًا عند t = τ × ln(120 ÷ 90).
C2 = 0.5e-6;
v_start2 = -40 * 60 / 80;
v_final2 = 90;
tau2 = 400e3 * C2;
t_zero = tau2 * log((v_final2 - v_start2) / v_final2);
i_first = C2 * (v_final2 - v_start2) / tau2;
fprintf('start = %g V, tau = %g s\n', v_start2, tau2)
fprintf('first current = %g microamps\n', i_first * 1e6)
fprintf('the voltage is zero at t = %.2f ms\n', t_zero * 1000)

%% Step 5: Example 3, a current source
%ar: مصدر تيار 7.5 مللي أمبير مع 20 و 30 كيلو أوم ومكثف 0.1 ميكروفاراد فارغ. في اللحظة الأولى المكثف قصر، فالتيار فيه 7.5 × 20 ÷ 50 = 3 مللي أمبير. τ = 50k × 0.1µ = 5 مللي ثانية.
C3 = 0.1e-6;
tau3 = 50e3 * C3;
i3 = @(t) 3e-3 * exp(-t / tau3);
vC3 = @(t) 150 * (1 - exp(-t / tau3));
v3 = @(t) vC3(t) + 30e3 * i3(t);
fprintf('first current = %g mA, tau = %g ms\n', i3(0) * 1000, tau3 * 1000)

%% Step 6: The voltage at the start and at the end
%ar: الجهد الكلي v = جهد المكثف + 30 كيلو × التيار. في البداية 0 + 30k × 3m = 90 فولت. وفي النهاية يختفي التيار فيبقى جهد المكثف 150 فولت.
fprintf('v at the start = %g V\n', v3(0))
fprintf('v at the end = %g V\n', v3(1))

%%! Project idea: 63%, 86%, 95%, 99%
%ar: مشروع: نرسم الاستجابة المعيارية 1 − e^(−t ÷ τ) ونعلّم τ و 2τ و 3τ و 5τ. هذا ما نقيسه بالمذبذب في المعمل لنجد τ.
x = linspace(0, 5, 400);
marks = 1:5;
plot(x, 1 - exp(-x), marks, 1 - exp(-marks), 'o')
grid on
xlabel('t / \tau')
ylabel('fraction of the change')
title('Normalised first-order step response')
done = 100 * (1 - exp(-[1 2 3 5]));
fprintf('after 1, 2, 3, 5 tau: %.1f %%, %.1f %%, %.1f %%, %.2f %% of the change\n', done)
