% Circuits 2 — Balanced Wye-Delta
%title: Analysis of the Balanced Wye-Delta Circuit (Examples 1 and 2)
%ar-title: تحليل دائرة نجمة-دلتا المتزنة (مثالان)
%lesson: c2-three-phase-3
%course: circuits-2

%% Step 1: Example 1, turn the delta load into a wye
%ar: نفس المولد (120 فولت ومعاوقته 0.2 + j0.5 أوم) يغذي حملًا على شكل دلتا قدره 118.5 + j85.8 أوم لكل طور، عبر خط 0.3 + j0.9 أوم. نحوّل الدلتا إلى نجمة بقسمة المعاوقة على 3.
to_degrees = @(z) angle(z) * 180 / pi;
Z_delta = 118.5 + 85.8j;
Z_wye = Z_delta / 3;
Zg = 0.2 + 0.5j;
Zl = 0.3 + 0.9j;
fprintf('Z wye = %.1f + j%.1f ohm\n', real(Z_wye), imag(Z_wye))

%% Step 2: One phase
%ar: الآن نحل طورًا واحدًا كالنجمة-نجمة: التيار IaA = 120 ÷ (المولد + الخط + الحمل).
IaA = 120 / (Zg + Zl + Z_wye);
fprintf('IaA = %.2f A at %.2f degrees\n', abs(IaA), to_degrees(IaA))

%% Step 3: The load voltages and the delta current
%ar: جهد الطور VAN = Z نجمة × IaA. وجهد الخط VAB = جذر 3 × VAN بإزاحة +30°. وتيار ضلع الدلتا IAB = IaA ÷ جذر 3 بإزاحة +30°، أي أصغر من تيار الخط.
VAN = Z_wye * IaA;
VAB = sqrt(3) * exp(1j * pi / 6) * VAN;
IAB = IaA / sqrt(3) * exp(1j * pi / 6);
fprintf('VAN = %.2f V at %.2f degrees\n', abs(VAN), to_degrees(VAN))
fprintf('VAB = %.2f V at %.2f degrees\n', abs(VAB), to_degrees(VAB))
fprintf('IAB = %.2f A at %.2f degrees\n', abs(IAB), to_degrees(IAB))

%% Step 4: Example 2, a generator in delta shape
%ar: مولد على شكل دلتا بمعاوقة 9 + j90 مللي أوم لكل طور، وجهد خط 13800 فولت. الحمل دلتا 7.056 + j3.417 أوم، والخط 20 + j180 مللي أوم. نحوّل كل الدلتات إلى نجمة (÷ 3)، ونجمع، والجهد الطوري = 13800 ÷ جذر 3.
Zg2 = (9 + 90j) * 1e-3;
Zl2 = (20 + 180j) * 1e-3;
ZD2 = 7.056 + 3.417j;
Van = 13800 / sqrt(3);
Z_total = Zg2 / 3 + Zl2 + ZD2 / 3;
fprintf('Van = %.1f V\n', Van)
fprintf('total impedance = %.3f + j%.3f ohm\n', real(Z_total), imag(Z_total))

%% Step 5: The currents
%ar: تيار الخط = Van ÷ المعاوقة الكلية. وتيار ضلع الدلتا = تيار الخط ÷ جذر 3.
Ia = Van / Z_total;
I_phase = abs(Ia) / sqrt(3);
fprintf('line current = %.0f A\n', abs(Ia))
fprintf('delta side current = %.1f A\n', I_phase)

%% Step 6: Wye and delta are equivalent from outside
%ar: نتأكد: حمل دلتا معاوقة طوره Z وحمل نجمة معاوقة طوره Z ÷ 3 يسحبان نفس تيار الخط عند نفس جهد الخط.
Vline = 208;
Z = 12 + 9j;
I_line_delta = sqrt(3) * (Vline / abs(Z));
I_line_wye = (Vline / sqrt(3)) / abs(Z / 3);
fprintf('line current of the delta = %.4f A\n', I_line_delta)
fprintf('line current of the wye = %.4f A\n', I_line_wye)

%%! Project idea: a heavier load, a lower voltage
%ar: مشروع: نضرب معاوقة الحمل بعامل من 0.5 إلى 4 ونرسم جهد الخط عند الحمل |VAB|. كلما صغر العامل ثقل الحمل وزاد هبوط الجهد في الخط والمولد.
factor = linspace(0.5, 4, 100);
load_voltage = zeros(size(factor));
for k = 1:numel(factor)
    Zk = factor(k) * Z_delta / 3;
    Ik = 120 / (Zg + Zl + Zk);
    load_voltage(k) = sqrt(3) * abs(Zk * Ik);
end
plot(factor, load_voltage)
grid on
xlabel('load impedance factor (small = heavy load)')
ylabel('|V_{AB}| at the load (V)')
title('The load voltage falls as the load gets heavier')
