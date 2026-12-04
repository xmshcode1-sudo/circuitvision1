% Circuits 2 — Power in Balanced Three-Phase Circuits
%title: Power Calculations in Balanced Three-Phase Circuits (Examples 1 and 2)
%ar-title: القدرة في الدوائر ثلاثية الطور المتزنة (مثالان)
%lesson: c2-three-phase-4
%course: circuits-2

%% Step 1: Example 1, where the power goes
%ar: دائرة نجمة-نجمة من الدرس السابق: التيار I = 2.4 أمبير. الحمل 39 + j28 أوم، والخط 0.8 أوم، والمولد 0.2 أوم. القدرة في الأطوار الثلاثة = 3 × I² × R لكل جزء.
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

%% Step 2: The power of the source
%ar: القدرة المركبة للمصدر S = −3 × Eg × I* (الإشارة السالبة لأن المصدر يعطي). زاوية التيار −36.87°. الجزء الحقيقي من S هو القدرة الفعلية، والتخيلي هو القدرة غير الفعالة.
theta = 36.87 * pi / 180;
S = -3 * Eg * I * exp(1j * theta);
fprintf('source S = %.2f + j%.2f VA\n', real(S), imag(S))

%% Step 3: Conservation of power
%ar: القدرة التي يعطيها المصدر تساوي مجموع ما يستهلكه الحمل والخط والمولد: 673.92 + 13.824 + 3.456 = 691.2 واط. لا تضيع قدرة.
total = P_load + P_line + P_gen;
fprintf('the sum of the three = %.3f W\n', total)
fprintf('given by the source = %.3f W\n', -real(S))

%% Step 4: Example 2, a 480 kW load
%ar: حمل متزن 480 كيلو واط بمعامل قدرة 0.8 متأخر. جهد الخط عند الحمل 600 فولت، فجهد الطور 600 ÷ جذر 3. القدرة لكل طور S = 160 + j120 كيلو فولت-أمبير.
to_degrees = @(z) angle(z) * 180 / pi;
V_phase = 600 / sqrt(3);
S_phase = (480e3 / 3) * (1 + 1j * tan(acos(0.8)));
fprintf('phase voltage = %.2f V\n', V_phase)
fprintf('S per phase = %g + j%g kVA\n', real(S_phase) / 1e3, imag(S_phase) / 1e3)

%% Step 5: The current
%ar: التيار I = (S ÷ V)* (نأخذ المرافق conj). مقداره 577.35 أمبير وزاويته −36.87° (متأخر).
I2 = conj(S_phase / V_phase);
fprintf('I = %.2f A at %.2f degrees\n', abs(I2), to_degrees(I2))

%% Step 6: The voltage at the sending end
%ar: الجهد في طرف الإرسال = جهد الحمل + (معاوقة الخط × التيار). الخط 0.005 + j0.025 أوم. ثم جهد الخط عند الإرسال = جذر 3 × المقدار.
Van = V_phase + (0.005 + 0.025j) * I2;
fprintf('Van = %.2f V at %.2f degrees\n', abs(Van), to_degrees(Van))
fprintf('line voltage at the sending end = %.2f V\n', sqrt(3) * abs(Van))

%% Step 7: The power factor at the sending end
%ar: معامل القدرة عند الإرسال = جيب تمام الفرق بين زاوية الجهد وزاوية التيار: 0.783 متأخر، أقل قليلًا من 0.8 بسبب الخط.
pf = cos((to_degrees(Van) - to_degrees(I2)) * pi / 180);
fprintf('power factor = %.3f lagging\n', pf)

%%! Project idea: the power factor and the sending voltage
%ar: مشروع: نبقي القدرة 480 كيلو واط ونغيّر معامل القدرة من 0.6 إلى 1، مرة متأخرًا ومرة متقدمًا. الحمل المتقدم (سعوي) يحتاج جهد إرسال أقل. المتأخر (حثي) يحتاج أكثر.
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
