% Circuits 2 — Natural Response of an RL Circuit
%title: The Natural Response of an RL Circuit (Examples 1 and 2)
%ar-title: الاستجابة الطبيعية لدائرة RL (مثالان)
%lesson: c2-first-order-1
%course: circuits-2

%% Step 1: Example 1, the resistance the coil sees
%ar: ملف 50 مللي هنري مع تيار ابتدائي 2 أمبير. بعد فتح المفتاح يرى الملف مقاومتين 10 و 10 جنب بعض: Req = 10 × 10 ÷ 20 = 5 أوم. ثابت الزمن τ = L ÷ Req.
%en: A 50 millihenry coil with an initial current of 2 amps. After the switch opens the coil sees two resistors 10 and 10 side by side: Req = 10 × 10 ÷ 20 = 5 ohm. The time constant τ = L ÷ Req.
L = 0.05;
i0 = 2;
Req = 10 * 10 / (10 + 10);
tau = L / Req;
fprintf('Req = %g ohm, tau = %g s\n', Req, tau)
%check: Req == 5 && abs(tau - 0.01) < 1e-12

%% Step 2: The coil voltage jumps
%ar: تيار الملف لا يقفز، لكن جهده يقفز. قبل المفتاح التيار في 10 أوم واحدة: 2 × 10 = 20 فولت. بعد المفتاح: 5 × 2 = 10 فولت. ثم يهبط: vL = 10 × e^(−t ÷ τ).
%en: The coil current does not jump, but its voltage jumps. Before the switch the current is in one 10 ohm resistor: 2 × 10 = 20 volts. After the switch: 5 × 2 = 10 volts. Then it falls: vL = 10 × e^(−t ÷ τ).
v_before = i0 * 10;
v_after = Req * i0;
vL = @(t) v_after * exp(-t / tau);
fprintf('voltage just before = %g V\n', v_before)
fprintf('voltage just after = %g V\n', v_after)
fprintf('voltage after one tau = %.3f V\n', vL(tau))
%check: v_before == 20 && v_after == 10 && abs(vL(tau) - 3.679) < 0.001

%% Step 3: Example 2, the first current
%ar: مصدر 40 فولت مع 2 أوم و 4 أوم و 12 أوم و 16 أوم وملف 2 هنري. المفتاح مغلق من زمن طويل فالملف قصر. التيار من المصدر: 40 ÷ (2 + 4 و 12 جنب بعض) = 8 أمبير.
%en: A 40 volt source with 2 ohm, 4 ohm, 12 ohm, 16 ohm and a 2 henry coil. The switch was closed a long time so the coil is a short. The current from the source: 40 ÷ (2 + 4 and 12 side by side) = 8 amps.
i_source = 40 / (2 + 4 * 12 / (4 + 12));
fprintf('source current = %g A\n', i_source)
%check: i_source == 8

%% Step 4: The coil current at the start
%ar: هذا التيار ينقسم بين 12 و 16 (مقسم تيار)، والملف في فرع 16 أوم: i(0) = 12 ÷ 16 × 8 = 6 أمبير.
%en: This current splits between 12 and 16 (a current divider), and the coil is in the 16 ohm branch: i(0) = 12 ÷ 16 × 8 = 6 amps.
i_start = 12 / 16 * i_source;
fprintf('coil current at the start = %g A\n', i_start)
%check: i_start == 6

%% Step 5: The time constant and the current later
%ar: بعد فتح المفتاح يرى الملف: (12 + 4) و 16 جنب بعض = 8 أوم. τ = 2 ÷ 8 = 0.25 ثانية. بعد τ يبقى i = 6 × e^(−1).
%en: After the switch opens the coil sees: (12 + 4) and 16 side by side = 8 ohm. τ = 2 ÷ 8 = 0.25 seconds. After τ the current is i = 6 × e^(−1).
Req2 = 16 * 16 / (16 + 16);
tau2 = 2 / Req2;
i = @(t) i_start * exp(-t / tau2);
fprintf('Req = %g ohm, tau = %g s\n', Req2, tau2)
fprintf('current after 0.25 s = %.4f A\n', i(0.25))
%check: Req2 == 8 && tau2 == 0.25 && abs(i(0.25) - 2.2073) < 0.0001

%%! Project idea: the time constant on a graph
%ar: مشروع: نرسم i(t) = 6 e^(−4t) ونعلّم النقاط عند τ و 2τ و 3τ و 5τ. بعد τ واحدة يبقى 36.8% من القيمة. وبعد 5τ يبقى أقل من 1% تقريبًا.
%en: Project: we draw i(t) = 6 e^(−4t) and mark the points at τ, 2τ, 3τ and 5τ. After one τ, 36.8% of the value is left. And after 5τ less than 1% is left.
t = linspace(0, 5 * tau2, 400);
marks = 1:5;
plot(t, i(t), marks * tau2, i(marks * tau2), 'o')
grid on
xlabel('t (s)')
ylabel('i (A)')
title('Natural response of the RL circuit: i = 6 e^{-4t}')
left = 100 * exp(-[1 2 3 5]);
fprintf('after 1, 2, 3, 5 tau: %.1f %%, %.1f %%, %.1f %%, %.2f %% are left\n', left)
%check: abs(left(1) - 36.8) < 0.05 && abs(left(4) - 0.67) < 0.01
