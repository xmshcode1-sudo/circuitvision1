% Circuits 1 — Instantaneous Power
%title: Instantaneous Power p(t) = v(t) i(t)
%ar-title: القدرة اللحظية
%lesson: c1-power-1
%course: circuits-1

%% Step 1: The numbers of the lesson
%ar: الجهد v = 100 cos(ωt + 15°) والتيار i = 4 cos(ωt − 105°). نكتب القيمة العظمى والزاوية لكل واحد منهما.
%en: The voltage is v = 100 cos(ωt + 15°) and the current is i = 4 cos(ωt − 105°). We write the peak value and the angle of each of them.
voltage_peak = 100;                      % volts
voltage_angle = 15;                      % degrees
current_peak = 4;                        % amps
current_angle = -105;                    % degrees
angle_difference = voltage_angle - current_angle;
fprintf('The angle between voltage and current = %g degrees\n', angle_difference)
%check: angle_difference == 120

%% Step 2: Average power P
%ar: القدرة المتوسطة P هي القدرة الحقيقية التي تعمل شغلًا. القانون: P = (Vm × Im ÷ 2) × cos(الفرق بين الزاويتين).
%ar: ظهرت P سالبة، أي أن هذه الشبكة تعطي قدرة ولا تأخذها.
%en: The average power P is the real power that does work. The rule: P = (Vm × Im ÷ 2) × cos(the difference between the two angles).
%en: P came out negative, so this network delivers power and does not absorb it.
P = voltage_peak * current_peak / 2 * cosd(angle_difference);
fprintf('P = %.2f W\n', P)
%check: abs(P + 100) < 1e-9

%% Step 3: Reactive power Q
%ar: القدرة المفاعلة Q هي القدرة التي تروح وتجيء بين المصدر والملف أو المكثف دون أن تعمل شغلًا. القانون نفسه لكن مع sin.
%en: The reactive power Q is the power that goes back and forth between the source and the coil or capacitor without doing work. The same rule but with sin.
Q = voltage_peak * current_peak / 2 * sind(angle_difference);
fprintf('Q = %.2f VAR\n', Q)
%check: abs(Q - 173.2051) < 1e-4

%% Step 4: The power at every moment
%ar: القدرة في كل لحظة = الجهد في تلك اللحظة × التيار في تلك اللحظة. نصنع قائمة زمن لموجتين كاملتين، ونضرب القائمتين بنقطة.
%ar: ننقل الزمن بحيث يصير التيار cos(ωt) فقط، والجهد يتقدم بفرق الزاويتين.
%en: The power at every moment = the voltage at that moment × the current at that moment. We make a time list for two full waves, and multiply the two lists with a dot.
%en: We shift the time so the current becomes just cos(ωt), and the voltage leads by the difference of the two angles.
w = 377;                                           % rad/s
t = linspace(0, 2 * 2 * pi / w, 1000);             % two full waves
v = voltage_peak * cos(w * t + angle_difference * pi / 180);
i = current_peak * cos(w * t);
p = v .* i;                                        % power at every moment
fprintf('The average of p is %.3f W\n', mean(p(1:end - 1)))
%check: abs(mean(p(1:end - 1)) - P) < 0.1

%% Step 5: Check the lesson's formula
%ar: المحاضرة تقول إن p(t) = P + P cos 2ωt − Q sin 2ωt. نحسب الطرف الأيمن في كل لحظة ونرى أقصى فرق بينه وبين v × i.
%ar: الفرق أصغر من واحد على مليار، أي أن الصيغة صحيحة.
%en: The lecture says p(t) = P + P cos 2ωt − Q sin 2ωt. We calculate the right side at every moment and look at the biggest difference from v × i.
%en: The difference is smaller than one in a billion, so the formula is right.
formula = P + P * cos(2 * w * t) - Q * sin(2 * w * t);
fprintf('The biggest difference = %.2e W\n', max(abs(p - formula)))
%check: max(abs(p - formula)) < 1e-9

%%! Project idea: draw v, i and p
%ar: مشروع: نرسم الجهد والتيار والقدرة. القدرة تتذبذب بضعف التردد حول متوسطها P. (ضربنا التيار في 25 والقدرة مقسومة على 4 ليظهر الكل بحجم متقارب.)
%en: Project: we draw the voltage, the current and the power. The power oscillates at twice the frequency around its average P. (We multiplied the current by 25 and divided the power by 4 so everything looks about the same size.)
plot(t * 1000, v, t * 1000, 25 * i, t * 1000, p / 4, t * 1000, P / 4 * ones(size(t)), '--')
grid on
xlabel('time (ms)')
legend('v (V)', '25 i (A)', 'p / 4 (W)', 'P / 4')
title('Instantaneous power has twice the frequency')
