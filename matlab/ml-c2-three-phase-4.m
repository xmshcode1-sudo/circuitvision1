% Circuits 2 — Power in Balanced Three-Phase Circuits
%title: Power Calculations in Balanced Three-Phase Circuits (Examples 1 and 2)
%ar-title: القدرة في الدوائر ثلاثية الطور المتزنة (مثالان)
%lesson: c2-three-phase-4
%course: circuits-2

%% Step 1: Example 1, where the power goes
%ar: دائرة نجمة-نجمة من الدرس السابق: التيار I = 2.4 أمبير. الحمل 39 + j28 أوم، والخط 0.8 أوم، والمولد 0.2 أوم. القدرة في الأطوار الثلاثة = 3 × I² × R لكل جزء.
%en: A wye-wye circuit from the previous lesson: the current I = 2.4 amps. The load 39 + j28 ohm, the line 0.8 ohm, and the generator 0.2 ohm. The power in the three phases = 3 × I² × R for each part.
I = 2.4;
Eg = 120;
R_load = 39;
R_line = 0.8;
R_gen = 0.2;
P_load = 3 * I ^ 2 * R_load;
P_line = 3 * I ^ 2 * R_line;
P_gen = 3 * I ^ 2 * R_gen;
fprintf('load: %.2f W\n', P_load)
fprintf('line loss: %.3f W\n', P_line)
fprintf('generator loss: %.3f W\n', P_gen)
%check: abs(P_load - 673.92) < 1e-9 && abs(P_line - 13.824) < 1e-9 && abs(P_gen - 3.456) < 1e-9

%% Step 2: The power of the source
%ar: القدرة المركبة للمصدر S = −3 × Eg × I* (الإشارة السالبة لأن المصدر يعطي). زاوية التيار −36.87°. الجزء الحقيقي من S هو القدرة الفعلية، والتخيلي هو القدرة غير الفعالة.
%en: The complex power of the source S = −3 × Eg × I* (the negative sign because the source gives). The angle of the current is −36.87°. The real part of S is the real power, and the imaginary part is the reactive power.
theta = 36.87 * pi / 180;
S = -3 * Eg * I * exp(1j * theta);
fprintf('source S = %.2f + j%.2f VA\n', real(S), imag(S))
%check: abs(real(S) + 691.2) < 0.01 && abs(imag(S) + 518.4) < 0.01

%% Step 3: Conservation of power
%ar: القدرة التي يعطيها المصدر تساوي مجموع ما يستهلكه الحمل والخط والمولد: 673.92 + 13.824 + 3.456 = 691.2 واط. لا تضيع قدرة.
%en: The power the source gives equals the sum of what the load, the line and the generator use: 673.92 + 13.824 + 3.456 = 691.2 watts. No power is lost.
total = P_load + P_line + P_gen;
fprintf('the sum of the three = %.3f W\n', total)
fprintf('given by the source = %.3f W\n', -real(S))
%check: abs(total - 691.2) < 1e-9 && abs(total + real(S)) < 0.01

%% Step 4: Example 2, a 480 kW load
%ar: حمل متزن 480 كيلو واط بمعامل قدرة 0.8 متأخر. جهد الخط عند الحمل 600 فولت، فجهد الطور 600 ÷ جذر 3. القدرة لكل طور S = 160 + j120 كيلو فولت-أمبير.
%en: A balanced load of 480 kilowatts with a power factor of 0.8 lagging. The line voltage at the load is 600 volts, so the phase voltage is 600 ÷ square root of 3. The power per phase S = 160 + j120 kilovolt-amperes.
to_degrees = @(z) angle(z) * 180 / pi;
V_phase = 600 / sqrt(3);
S_phase = (480e3 / 3) * (1 + 1j * tan(acos(0.8)));
fprintf('phase voltage = %.2f V\n', V_phase)
fprintf('S per phase = %g + j%g kVA\n', real(S_phase) / 1e3, imag(S_phase) / 1e3)
%check: abs(V_phase - 346.41) < 0.01 && abs(S_phase - (160e3 + 120e3j)) < 1e-6

%% Step 5: The current
%ar: التيار I = (S ÷ V)* (نأخذ المرافق conj). مقداره 577.35 أمبير وزاويته −36.87° (متأخر).
%en: The current I = (S ÷ V)* (we take the conjugate conj). Its size is 577.35 amps and its angle is −36.87° (lagging).
I2 = conj(S_phase / V_phase);
fprintf('I = %.2f A at %.2f degrees\n', abs(I2), to_degrees(I2))
%check: abs(abs(I2) - 577.35) < 0.01 && abs(to_degrees(I2) + 36.87) < 0.01

%% Step 6: The voltage at the sending end
%ar: الجهد في طرف الإرسال = جهد الحمل + (معاوقة الخط × التيار). الخط 0.005 + j0.025 أوم. ثم جهد الخط عند الإرسال = جذر 3 × المقدار.
%en: The voltage at the sending end = the load voltage + (the line impedance × the current). The line is 0.005 + j0.025 ohm. Then the line voltage at the sending end = square root of 3 × the size.
Van = V_phase + (0.005 + 0.025j) * I2;
fprintf('Van = %.2f V at %.2f degrees\n', abs(Van), to_degrees(Van))
fprintf('line voltage at the sending end = %.2f V\n', sqrt(3) * abs(Van))
%check: abs(abs(Van) - 357.51) < 0.01 && abs(to_degrees(Van) - 1.57) < 0.01 && abs(sqrt(3) * abs(Van) - 619.23) < 0.01

%% Step 7: The power factor at the sending end
%ar: معامل القدرة عند الإرسال = جيب تمام الفرق بين زاوية الجهد وزاوية التيار: 0.783 متأخر، أقل قليلًا من 0.8 بسبب الخط.
%en: The power factor at the sending end = the cosine of the difference between the angle of the voltage and the angle of the current: 0.783 lagging, a little less than 0.8 because of the line.
pf = cos((to_degrees(Van) - to_degrees(I2)) * pi / 180);
fprintf('power factor = %.3f lagging\n', pf)
%check: abs(pf - 0.783) < 0.001

%%! Project idea: the power factor and the sending voltage
%ar: مشروع: نبقي القدرة 480 كيلو واط ونغيّر معامل القدرة من 0.6 إلى 1، مرة متأخرًا ومرة متقدمًا. الحمل المتقدم (سعوي) يحتاج جهد إرسال أقل. المتأخر (حثي) يحتاج أكثر.
%en: Project: we keep the power at 480 kilowatts and change the power factor from 0.6 to 1, once lagging and once leading. A leading (capacitive) load needs less sending voltage. A lagging (inductive) one needs more.
P_phase = 480e3 / 3;
pf_list = linspace(0.6, 1, 60);
sending_lag = zeros(size(pf_list));
sending_lead = zeros(size(pf_list));
for k = 1:numel(pf_list)
    S_lag = P_phase * (1 + 1j * tan(acos(pf_list(k))));
    S_lead = P_phase * (1 - 1j * tan(acos(pf_list(k))));
    sending_lag(k) = sqrt(3) * abs(V_phase + (0.005 + 0.025j) * conj(S_lag / V_phase));
    sending_lead(k) = sqrt(3) * abs(V_phase + (0.005 + 0.025j) * conj(S_lead / V_phase));
end
plot(pf_list, sending_lag, pf_list, sending_lead)
grid on
xlabel('power factor')
ylabel('line voltage at the sending end (V)')
legend('lagging', 'leading')
title('A leading load needs less sending voltage for the same 600 V')
%check: max(sending_lead) < max(sending_lag)
