% Circuits 1 — Power Factor Correction
%title: Power Factor Correction (Example 10.6)
%ar-title: تصحيح معامل القدرة (مثال 10.6)
%lesson: c1-power-7
%course: circuits-1

%% Step 1: The power of each load
%ar: مثال 10.6: الحمل الأول 8 كيلوواط بمعامل قدرة 0.8 متقدم (Q سالبة). الحمل الثاني 20 كيلو فولت أمبير بمعامل قدرة 0.6 متأخر (Q موجبة).
%ar: نكتب قدرة كل حمل مركبة: P + jQ.
S1 = 8000 - 1j * 8000 * tan(acos(0.8));            % leading load
S2 = 20000 * 0.6 + 1j * 20000 * sin(acos(0.6));    % lagging load
fprintf('S1 = %g %+gj VA\n', real(S1), imag(S1))
fprintf('S2 = %g %+gj VA\n', real(S2), imag(S2))

%% Step 2: The total, the current and the line loss
%ar: الحملان جنب بعض، فنجمع قدرتيهما. تيار الخط = مرافق (S ÷ 250). معامل القدرة = cos لزاوية S. وخسارة الخط = (التيار)² × 0.05 أوم.
S = S1 + S2;
line_current = conj(S / 250);
power_factor = cos(angle(S));
line_loss = abs(line_current) ^ 2 * 0.05;
fprintf('S = %g %+gj VA\n', real(S), imag(S))
fprintf('line current = %.2f A\n', abs(line_current))
fprintf('power factor = %.4f lagging\n', power_factor)
fprintf('line loss = %.1f W\n', line_loss)

%% Step 3: How much reactive power must we cancel?
%ar: الحمل الكلي فيه Q = +10000 VAR متأخرة. نريد مكثفًا يعطي −10000 VAR فيلغيها، فيصير معامل القدرة 1. الجهد 250 فولت.
%ar: ممانعة المكثف التخيلية X = (250)² ÷ Qc، وتخرج سالبة لأنه مكثف.
Qc = -imag(S);
X = 250 ^ 2 / Qc;
fprintf('capacitor reactance X = %g ohm\n', X)

%% Step 4: The size of the capacitor
%ar: التردد 60 هرتز، فالتردد الزاوي ω = 2π × 60. وسعة المكثف C = −1 ÷ (ω × X). النتيجة حوالي 424 ميكروفاراد.
w = 2 * pi * 60;
C = -1 / (w * X);
fprintf('C = %.1f microfarad\n', C * 1e6)

%% Step 5: After the correction
%ar: بعد المكثف لم يبق إلا القدرة الحقيقية، فالتيار = P ÷ 250 = 80 أمبير فقط بدل 89.4. وخسارة الخط تنزل من 400 إلى 320 واط.
new_current = real(S) / 250;
new_loss = new_current ^ 2 * 0.05;
fprintf('new current = %g A\n', new_current)
fprintf('new line loss = %g W\n', new_loss)

%%! Project idea: line loss against the capacitor size
%ar: مشروع: نغيّر سعة المكثف من 0 إلى 800 ميكروفاراد ونرسم خسارة الخط. أقل خسارة عند 424 ميكروفاراد، أي عند معامل قدرة يساوي 1.
capacitor_sizes = linspace(0, 800e-6, 401);
Qcap = -250 ^ 2 * w * capacitor_sizes;
loss = abs((S + 1j * Qcap) / 250) .^ 2 * 0.05;
[smallest, place] = min(loss);
plot(capacitor_sizes * 1e6, loss)
grid on
xlabel('capacitor C (\muF)')
ylabel('line loss (W)')
title('The line loss is smallest at power factor 1')
fprintf('smallest loss %.1f W at C = %.0f microfarad\n', smallest, capacitor_sizes(place) * 1e6)
