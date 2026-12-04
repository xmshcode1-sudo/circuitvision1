% Circuits 2 — Ideal Transformer
%title: Ideal Transformers: Turns Ratio, Reflected Impedance and Matching (Examples 13.7 and 13.8)
%ar-title: المحول المثالي: نسبة اللفات والمعاوقة المنعكسة والمطابقة (مثالا 13.7 و 13.8)
%lesson: c2-coupled-4
%course: circuits-2

%% Step 1: Example 13.7, the turns ratio
%ar: محول مثالي 2400/120 فولت و 9600 فولت-أمبير، والثانوي 50 لفة. نسبة اللفات n = V2 ÷ V1. إذا كانت أصغر من 1 فالمحول يخفض الجهد.
V1 = 2400;
V2 = 120;
S = 9600;
N2 = 50;
n = V2 / V1;
N1 = N2 / n;
fprintf('n = %g\n', n)
fprintf('primary turns = %g\n', N1)

%% Step 2: The two currents
%ar: التيار في كل طرف = القدرة ÷ الجهد. ونلاحظ أن I1 ÷ I2 = n: الجهد الأعلى يعني تيارًا أقل.
I1 = S / V1;
I2 = S / V2;
fprintf('I1 = %g A, I2 = %g A\n', I1, I2)
fprintf('I1 / I2 = %g\n', I1 / I2)

%% Step 3: Example 13.8, the reflected load
%ar: مصدر 120 فولت ثم 4 أوم و −j6 أوم، ثم محول n = 2، وحمل 20 أوم. نعكس الحمل إلى الجهة الأولى: Zin = ZL ÷ n² = 5 أوم.
Vs = 120;
n = 2;
ZL = 20;
Zin = ZL / n ^ 2;
fprintf('Zin = %g ohm\n', Zin)

%% Step 4: The source current and the load voltage
%ar: الآن دائرة بحلقة واحدة: I1 = Vs ÷ (4 − j6 + 5). جهد الابتدائي V1 = Zin × I1، وجهد الحمل Vo = n × V1.
I1 = Vs / (4 - 6j + Zin);
V1 = Zin * I1;
Vo = n * V1;
fprintf('I1 = %.2f A at %.2f degrees\n', abs(I1), angle(I1) * 180 / pi)
fprintf('|Vo| = %.1f V\n', abs(Vo))

%% Step 5: The power balance
%ar: المحول المثالي لا يستهلك قدرة. القدرة الداخلة للابتدائي تساوي قدرة الحمل. والمقاومة 4 أوم تستهلك |I1|² × 4. ومجموعهما قدرة المصدر.
P_primary = real(V1 * conj(I1));
P_load = abs(Vo) ^ 2 / ZL;
P_4ohm = abs(I1) ^ 2 * 4;
fprintf('into the primary: %.2f W\n', P_primary)
fprintf('in the load: %.2f W\n', P_load)
fprintf('in the 4 ohm resistor: %.2f W\n', P_4ohm)
fprintf('source: %.2f W\n', real(Vs * conj(I1)))

%%! Project idea: choose n for the most power
%ar: مشروع: مكبر صوت 8 أوم ومصدر مقاومته الداخلية 800 أوم. المصدر يرى المقاومة RL ÷ n². أكبر قدرة تصل عندما تصير 800 أوم، أي n = 0.1. نرسم القدرة ونعلّم القمة.
Rs = 800;
RL = 8;
Vg = 10;
ratio = linspace(0.02, 0.4, 400);
seen = RL ./ ratio .^ 2;
power_load = (Vg ./ (Rs + seen)) .^ 2 .* seen;
[best_power, place] = max(power_load);
plot(ratio, power_load * 1000)
hold on
plot(ratio(place), best_power * 1000, 'o')
hold off
grid on
xlabel('turns ratio n')
ylabel('power in the load (mW)')
title('Most power when n^2 = R_L / R_s')
fprintf('best n = %.3f, power = %.2f mW\n', ratio(place), best_power * 1000)
