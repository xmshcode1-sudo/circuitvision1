% Circuits 2 — Natural Response of an RC Circuit
%title: The Natural Response of an RC Circuit (Examples 1 and 2)
%ar-title: الاستجابة الطبيعية لدائرة RC (مثالان)
%lesson: c2-first-order-2
%course: circuits-2

%% Step 1: Example 1, the time constant
%ar: مكثف 0.1 فاراد مشحون إلى 15 فولت، ومعه 5 أوم جنب (8 + 12 أوم على التوالي). Req = 5 × 20 ÷ 25 = 4 أوم. ثابت الزمن τ = Req × C = 0.4 ثانية.
%en: A 0.1 farad capacitor charged to 15 volts, with 5 ohm side by side with (8 + 12 ohm in a row). Req = 5 × 20 ÷ 25 = 4 ohm. The time constant τ = Req × C = 0.4 seconds.
C = 0.1;
v0 = 15;
Req = 5 * 20 / (5 + 20);
tau = Req * C;
fprintf('Req = %g ohm, tau = %g s\n', Req, tau)
%check: Req == 4 && abs(tau - 0.4) < 1e-12

%% Step 2: The voltage and current of the 12 ohm resistor
%ar: جهد المكثف يهبط: vC = 15 × e^(−t ÷ τ). جهد المقاومة 12 أوم بمقسم جهد: 12 ÷ (8 + 12) من جهد المكثف. وتياره = جهده ÷ 12.
%en: The capacitor voltage falls: vC = 15 × e^(−t ÷ τ). The voltage of the 12 ohm resistor by a voltage divider: 12 ÷ (8 + 12) of the capacitor voltage. And its current = its voltage ÷ 12.
vC = @(t) v0 * exp(-t / tau);
vx = @(t) 12 / (8 + 12) * vC(t);
ix = @(t) vx(t) / 12;
fprintf('vx at the start = %g V\n', vx(0))
fprintf('ix at the start = %g A\n', ix(0))
%check: abs(vx(0) - 9) < 1e-12 && abs(ix(0) - 0.75) < 1e-12

%% Step 3: All the stored energy becomes heat
%ar: الطاقة المخزنة في المكثف ½ C v² = 11.25 جول. كلها تتحول إلى حرارة في المقاومة. نحسب الطاقة المتبددة بالتكامل: القدرة vC² ÷ Req من 0 إلى 20 ثانية (تكفي).
%en: The energy stored in the capacitor ½ C v² = 11.25 joules. All of it becomes heat in the resistor. We find the lost energy with an integral: the power vC² ÷ Req from 0 to 20 seconds (enough).
stored = 0.5 * C * v0 ^ 2;
lost = integral(@(t) vC(t) .^ 2 / Req, 0, 20);
fprintf('stored = %.4f J\n', stored)
fprintf('lost as heat = %.4f J\n', lost)
%check: abs(stored - 11.25) < 1e-9 && abs(lost - stored) < 1e-6

%% Step 4: Example 2, the first voltage
%ar: مصدر 20 فولت مع 3 أوم و 9 أوم و 1 أوم ومكثف 20 مللي فاراد. قبل فتح المفتاح المكثف على المقاومة 9 أوم: مقسم جهد: v(0) = 9 ÷ (3 + 9) × 20 = 15 فولت.
%en: A 20 volt source with 3 ohm, 9 ohm, 1 ohm and a 20 millifarad capacitor. Before the switch opens the capacitor is across the 9 ohm resistor: a voltage divider: v(0) = 9 ÷ (3 + 9) × 20 = 15 volts.
C2 = 0.02;
v_start = 9 / (3 + 9) * 20;
fprintf('v(0) = %g V\n', v_start)
%check: abs(v_start - 15) < 1e-12

%% Step 5: The time constant and the voltage later
%ar: بعد فتح المفتاح يرى المكثف 1 + 9 = 10 أوم. τ = 10 × 0.02 = 0.2 ثانية. بعد τ يبقى الجهد 15 × e^(−1). والطاقة الابتدائية ½ C v².
%en: After the switch opens the capacitor sees 1 + 9 = 10 ohm. τ = 10 × 0.02 = 0.2 seconds. After τ the voltage is 15 × e^(−1). And the starting energy is ½ C v².
Req2 = 1 + 9;
tau2 = Req2 * C2;
v = @(t) v_start * exp(-t / tau2);
fprintf('tau = %g s\n', tau2)
fprintf('voltage after one tau = %.3f V\n', v(tau2))
fprintf('starting energy = %g J\n', 0.5 * C2 * v_start ^ 2)
%check: abs(tau2 - 0.2) < 1e-12 && abs(v(tau2) - 5.518) < 0.001 && abs(0.5 * C2 * v_start ^ 2 - 2.25) < 1e-9

%%! Project idea: three resistors, one capacitor
%ar: مشروع: نفرّغ نفس المكثف عبر ثلاث مقاومات 5 و 10 و 20 أوم. كلما كبرت المقاومة طال التفريغ لأن τ يكبر. والطاقة الابتدائية واحدة في الثلاث.
%en: Project: we discharge the same capacitor through three resistors 5, 10 and 20 ohm. The bigger the resistor, the longer the discharge because τ is bigger. And the starting energy is the same in all three.
t = linspace(0, 2, 400);
R = [5 10 20];
hold on
for k = 1:3
    plot(t, 15 * exp(-t / (R(k) * C2)))
end
hold off
grid on
xlabel('t (s)')
ylabel('v_C (V)')
legend('R = 5 \Omega', 'R = 10 \Omega', 'R = 20 \Omega')
title('A larger resistor discharges the capacitor more slowly')
