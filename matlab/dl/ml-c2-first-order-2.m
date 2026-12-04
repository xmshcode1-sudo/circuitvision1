% Circuits 2 — Natural Response of an RC Circuit
%title: The Natural Response of an RC Circuit (Examples 1 and 2)
%ar-title: الاستجابة الطبيعية لدائرة RC (مثالان)
%lesson: c2-first-order-2
%course: circuits-2

%% Step 1: Example 1, the time constant
%ar: مكثف 0.1 فاراد مشحون إلى 15 فولت، ومعه 5 أوم جنب (8 + 12 أوم على التوالي). Req = 5 × 20 ÷ 25 = 4 أوم. ثابت الزمن τ = Req × C = 0.4 ثانية.
C = 0.1;
v0 = 15;
Req = 5 * 20 / (5 + 20);
tau = Req * C;
fprintf('Req = %g ohm, tau = %g s\n', Req, tau)

%% Step 2: The voltage and current of the 12 ohm resistor
%ar: جهد المكثف يهبط: vC = 15 × e^(−t ÷ τ). جهد المقاومة 12 أوم بمقسم جهد: 12 ÷ (8 + 12) من جهد المكثف. وتياره = جهده ÷ 12.
vC = @(t) v0 * exp(-t / tau);
vx = @(t) 12 / (8 + 12) * vC(t);
ix = @(t) vx(t) / 12;
fprintf('vx at the start = %g V\n', vx(0))
fprintf('ix at the start = %g A\n', ix(0))

%% Step 3: All the stored energy becomes heat
%ar: الطاقة المخزنة في المكثف ½ C v² = 11.25 جول. كلها تتحول إلى حرارة في المقاومة. نحسب الطاقة المتبددة بالتكامل: القدرة vC² ÷ Req من 0 إلى 20 ثانية (تكفي).
stored = 0.5 * C * v0 ^ 2;
lost = integral(@(t) vC(t) .^ 2 / Req, 0, 20);
fprintf('stored = %.4f J\n', stored)
fprintf('lost as heat = %.4f J\n', lost)

%% Step 4: Example 2, the first voltage
%ar: مصدر 20 فولت مع 3 أوم و 9 أوم و 1 أوم ومكثف 20 مللي فاراد. قبل فتح المفتاح المكثف على المقاومة 9 أوم: مقسم جهد: v(0) = 9 ÷ (3 + 9) × 20 = 15 فولت.
C2 = 0.02;
v_start = 9 / (3 + 9) * 20;
fprintf('v(0) = %g V\n', v_start)

%% Step 5: The time constant and the voltage later
%ar: بعد فتح المفتاح يرى المكثف 1 + 9 = 10 أوم. τ = 10 × 0.02 = 0.2 ثانية. بعد τ يبقى الجهد 15 × e^(−1). والطاقة الابتدائية ½ C v².
Req2 = 1 + 9;
tau2 = Req2 * C2;
v = @(t) v_start * exp(-t / tau2);
fprintf('tau = %g s\n', tau2)
fprintf('voltage after one tau = %.3f V\n', v(tau2))
fprintf('starting energy = %g J\n', 0.5 * C2 * v_start ^ 2)

%%! Project idea: three resistors, one capacitor
%ar: مشروع: نفرّغ نفس المكثف عبر ثلاث مقاومات 5 و 10 و 20 أوم. كلما كبرت المقاومة طال التفريغ لأن τ يكبر. والطاقة الابتدائية واحدة في الثلاث.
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
