% Circuits 2 — Ideal Transformer
%title: Ideal Transformers: Turns Ratio, Reflected Impedance and Matching (Examples 13.7 and 13.8)
%ar-title: المحول المثالي: نسبة اللفات والمعاوقة المنعكسة والمطابقة (مثالا 13.7 و 13.8)
%lesson: c2-coupled-4
%course: circuits-2

%% Step 1: Example 13.7, the turns ratio
%ar: محول مثالي 2400/120 فولت و 9600 فولت-أمبير، والثانوي 50 لفة. نسبة اللفات n = V2 ÷ V1. إذا كانت أصغر من 1 فالمحول يخفض الجهد.
%en: An ideal transformer 2400/120 volts and 9600 volt-amperes, and the secondary has 50 turns. The turns ratio n = V2 ÷ V1. If it is smaller than 1 the transformer lowers the voltage.
V1 = 2400;
V2 = 120;
S = 9600;
N2 = 50;
n = V2 / V1;
N1 = N2 / n;
fprintf('n = %g\n', n)
fprintf('primary turns = %g\n', N1)
%check: abs(n - 0.05) < 1e-12 && abs(N1 - 1000) < 1e-9

%% Step 2: The two currents
%ar: التيار في كل طرف = القدرة ÷ الجهد. ونلاحظ أن I1 ÷ I2 = n: الجهد الأعلى يعني تيارًا أقل.
%en: The current on each side = power ÷ voltage. And we notice that I1 ÷ I2 = n: higher voltage means less current.
I1 = S / V1;
I2 = S / V2;
fprintf('I1 = %g A, I2 = %g A\n', I1, I2)
fprintf('I1 / I2 = %g\n', I1 / I2)
%check: I1 == 4 && I2 == 80 && abs(I1 / I2 - n) < 1e-12

%% Step 3: Example 13.8, the reflected load
%ar: مصدر 120 فولت ثم 4 أوم و −j6 أوم، ثم محول n = 2، وحمل 20 أوم. نعكس الحمل إلى الجهة الأولى: Zin = ZL ÷ n² = 5 أوم.
%en: A 120 volt source then 4 ohm and −j6 ohm, then a transformer n = 2, and a 20 ohm load. We reflect the load to the first side: Zin = ZL ÷ n² = 5 ohm.
Vs = 120;
n = 2;
ZL = 20;
Zin = ZL / n ^ 2;
fprintf('Zin = %g ohm\n', Zin)
%check: Zin == 5

%% Step 4: The source current and the load voltage
%ar: الآن دائرة بحلقة واحدة: I1 = Vs ÷ (4 − j6 + 5). جهد الابتدائي V1 = Zin × I1، وجهد الحمل Vo = n × V1.
%en: Now a one-loop circuit: I1 = Vs ÷ (4 − j6 + 5). The primary voltage V1 = Zin × I1, and the load voltage Vo = n × V1.
I1 = Vs / (4 - 6j + Zin);
V1 = Zin * I1;
Vo = n * V1;
fprintf('I1 = %.2f A at %.2f degrees\n', abs(I1), angle(I1) * 180 / pi)
fprintf('|Vo| = %.1f V\n', abs(Vo))
%check: abs(abs(I1) - 11.09) < 0.01 && abs(angle(I1) * 180 / pi - 33.69) < 0.01 && abs(abs(Vo) - 110.9) < 0.05

%% Step 5: The power balance
%ar: المحول المثالي لا يستهلك قدرة. القدرة الداخلة للابتدائي تساوي قدرة الحمل. والمقاومة 4 أوم تستهلك |I1|² × 4. ومجموعهما قدرة المصدر.
%en: The ideal transformer does not use any power. The power entering the primary equals the load power. And the 4 ohm resistor uses |I1|² × 4. Their sum is the source power.
P_primary = real(V1 * conj(I1));
P_load = abs(Vo) ^ 2 / ZL;
P_4ohm = abs(I1) ^ 2 * 4;
fprintf('into the primary: %.2f W\n', P_primary)
fprintf('in the load: %.2f W\n', P_load)
fprintf('in the 4 ohm resistor: %.2f W\n', P_4ohm)
fprintf('source: %.2f W\n', real(Vs * conj(I1)))
%check: abs(P_primary - P_load) < 1e-9 && abs(P_primary + P_4ohm - real(Vs * conj(I1))) < 1e-9 && abs(P_load - 615.38) < 0.01

%%! Project idea: choose n for the most power
%ar: مشروع: مكبر صوت 8 أوم ومصدر مقاومته الداخلية 800 أوم. المصدر يرى المقاومة RL ÷ n². أكبر قدرة تصل عندما تصير 800 أوم، أي n = 0.1. نرسم القدرة ونعلّم القمة.
%en: Project: a loudspeaker of 8 ohm and a source whose inside resistance is 800 ohm. The source sees the resistance RL ÷ n². The most power arrives when it becomes 800 ohm, that is n = 0.1. We draw the power and mark the peak.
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
%check: abs(ratio(place) - 0.1) < 0.002 && abs(best_power * 1000 - 31.25) < 0.05
