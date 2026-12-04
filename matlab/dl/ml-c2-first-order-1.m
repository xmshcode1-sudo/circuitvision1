% Circuits 2 — Natural Response of an RL Circuit
%title: The Natural Response of an RL Circuit (Examples 1 and 2)
%ar-title: الاستجابة الطبيعية لدائرة RL (مثالان)
%lesson: c2-first-order-1
%course: circuits-2

%% Step 1: Example 1, the resistance the coil sees
%ar: ملف 50 مللي هنري مع تيار ابتدائي 2 أمبير. بعد فتح المفتاح يرى الملف مقاومتين 10 و 10 جنب بعض: Req = 10 × 10 ÷ 20 = 5 أوم. ثابت الزمن τ = L ÷ Req.
L = 0.05;
i0 = 2;
Req = 10 * 10 / (10 + 10);
tau = L / Req;
fprintf('Req = %g ohm, tau = %g s\n', Req, tau)

%% Step 2: The coil voltage jumps
%ar: تيار الملف لا يقفز، لكن جهده يقفز. قبل المفتاح التيار في 10 أوم واحدة: 2 × 10 = 20 فولت. بعد المفتاح: 5 × 2 = 10 فولت. ثم يهبط: vL = 10 × e^(−t ÷ τ).
v_before = i0 * 10;
v_after = Req * i0;
vL = @(t) v_after * exp(-t / tau);
fprintf('voltage just before = %g V\n', v_before)
fprintf('voltage just after = %g V\n', v_after)
fprintf('voltage after one tau = %.3f V\n', vL(tau))

%% Step 3: Example 2, the first current
%ar: مصدر 40 فولت مع 2 أوم و 4 أوم و 12 أوم و 16 أوم وملف 2 هنري. المفتاح مغلق من زمن طويل فالملف قصر. التيار من المصدر: 40 ÷ (2 + 4 و 12 جنب بعض) = 8 أمبير.
i_source = 40 / (2 + 4 * 12 / (4 + 12));
fprintf('source current = %g A\n', i_source)

%% Step 4: The coil current at the start
%ar: هذا التيار ينقسم بين 12 و 16 (مقسم تيار)، والملف في فرع 16 أوم: i(0) = 12 ÷ 16 × 8 = 6 أمبير.
i_start = 12 / 16 * i_source;
fprintf('coil current at the start = %g A\n', i_start)

%% Step 5: The time constant and the current later
%ar: بعد فتح المفتاح يرى الملف: (12 + 4) و 16 جنب بعض = 8 أوم. τ = 2 ÷ 8 = 0.25 ثانية. بعد τ يبقى i = 6 × e^(−1).
Req2 = 16 * 16 / (16 + 16);
tau2 = 2 / Req2;
i = @(t) i_start * exp(-t / tau2);
fprintf('Req = %g ohm, tau = %g s\n', Req2, tau2)
fprintf('current after 0.25 s = %.4f A\n', i(0.25))

%%! Project idea: the time constant on a graph
%ar: مشروع: نرسم i(t) = 6 e^(−4t) ونعلّم النقاط عند τ و 2τ و 3τ و 5τ. بعد τ واحدة يبقى 36.8% من القيمة. وبعد 5τ يبقى أقل من 1% تقريبًا.
t = linspace(0, 5 * tau2, 400);
marks = 1:5;
plot(t, i(t), marks * tau2, i(marks * tau2), 'o')
grid on
xlabel('t (s)')
ylabel('i (A)')
title('Natural response of the RL circuit: i = 6 e^{-4t}')
left = 100 * exp(-[1 2 3 5]);
fprintf('after 1, 2, 3, 5 tau: %.1f %%, %.1f %%, %.1f %%, %.2f %% are left\n', left)
