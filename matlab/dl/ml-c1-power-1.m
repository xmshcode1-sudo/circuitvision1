% Circuits 1 — Instantaneous Power
%title: Instantaneous Power p(t) = v(t) i(t)
%ar-title: القدرة اللحظية
%lesson: c1-power-1
%course: circuits-1

%% Step 1: The numbers of the lesson
%ar: الجهد v = 100 cos(ωt + 15°) والتيار i = 4 cos(ωt − 105°). نكتب القيمة العظمى والزاوية لكل واحد منهما.
voltage_peak = 100;                      % volts
voltage_angle = 15;                      % degrees
current_peak = 4;                        % amps
current_angle = -105;                    % degrees
angle_difference = voltage_angle - current_angle;
fprintf('The angle between voltage and current = %g degrees\n', angle_difference)

%% Step 2: Average power P
%ar: القدرة المتوسطة P هي القدرة الحقيقية التي تعمل شغلًا. القانون: P = (Vm × Im ÷ 2) × cos(الفرق بين الزاويتين).
%ar: ظهرت P سالبة، أي أن هذه الشبكة تعطي قدرة ولا تأخذها.
P = voltage_peak * current_peak / 2 * cosd(angle_difference);
fprintf('P = %.2f W\n', P)

%% Step 3: Reactive power Q
%ar: القدرة المفاعلة Q هي القدرة التي تروح وتجيء بين المصدر والملف أو المكثف دون أن تعمل شغلًا. القانون نفسه لكن مع sin.
Q = voltage_peak * current_peak / 2 * sind(angle_difference);
fprintf('Q = %.2f VAR\n', Q)

%% Step 4: The power at every moment
%ar: القدرة في كل لحظة = الجهد في تلك اللحظة × التيار في تلك اللحظة. نصنع قائمة زمن لموجتين كاملتين، ونضرب القائمتين بنقطة.
%ar: ننقل الزمن بحيث يصير التيار cos(ωt) فقط، والجهد يتقدم بفرق الزاويتين.
w = 377;                                           % rad/s
t = linspace(0, 2 * 2 * pi / w, 1000);             % two full waves
v = voltage_peak * cos(w * t + angle_difference * pi / 180);
i = current_peak * cos(w * t);
p = v .* i;                                        % power at every moment
fprintf('The average of p is %.3f W\n', mean(p(1:end - 1)))

%% Step 5: Check the lesson's formula
%ar: المحاضرة تقول إن p(t) = P + P cos 2ωt − Q sin 2ωt. نحسب الطرف الأيمن في كل لحظة ونرى أقصى فرق بينه وبين v × i.
%ar: الفرق أصغر من واحد على مليار، أي أن الصيغة صحيحة.
formula = P + P * cos(2 * w * t) - Q * sin(2 * w * t);
fprintf('The biggest difference = %.2e W\n', max(abs(p - formula)))

%%! Project idea: draw v, i and p
%ar: مشروع: نرسم الجهد والتيار والقدرة. القدرة تتذبذب بضعف التردد حول متوسطها P. (ضربنا التيار في 25 والقدرة مقسومة على 4 ليظهر الكل بحجم متقارب.)
plot(t * 1000, v, t * 1000, 25 * i, t * 1000, p / 4, t * 1000, P / 4 * ones(size(t)), '--')
grid on
xlabel('time (ms)')
legend('v (V)', '25 i (A)', 'p / 4 (W)', 'P / 4')
title('Instantaneous power has twice the frequency')
