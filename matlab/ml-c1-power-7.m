% Circuits 1 — Power Factor Correction
%title: Power Factor Correction (Example 10.6)
%ar-title: تصحيح معامل القدرة (مثال 10.6)
%lesson: c1-power-7
%course: circuits-1

%% Step 1: The power of each load
%ar: مثال 10.6: الحمل الأول 8 كيلوواط بمعامل قدرة 0.8 متقدم (Q سالبة). الحمل الثاني 20 كيلو فولت أمبير بمعامل قدرة 0.6 متأخر (Q موجبة).
%ar: نكتب قدرة كل حمل مركبة: P + jQ.
%en: Example 10.6: the first load is 8 kilowatts with a power factor of 0.8 leading (Q is negative). The second load is 20 kilovolt-amps with a power factor of 0.6 lagging (Q is positive).
%en: We write the power of each load as a complex number: P + jQ.
S1 = 8000 - 1j * 8000 * tan(acos(0.8));            % leading load
S2 = 20000 * 0.6 + 1j * 20000 * sin(acos(0.6));    % lagging load
fprintf('S1 = %g %+gj VA\n', real(S1), imag(S1))
fprintf('S2 = %g %+gj VA\n', real(S2), imag(S2))
%check: abs(S1 - (8000 - 6000j)) < 1e-9 && abs(S2 - (12000 + 16000j)) < 1e-9

%% Step 2: The total, the current and the line loss
%ar: الحملان جنب بعض، فنجمع قدرتيهما. تيار الخط = مرافق (S ÷ 250). معامل القدرة = cos لزاوية S. وخسارة الخط = (التيار)² × 0.05 أوم.
%en: The two loads are side by side, so we add their powers. The line current = the conjugate of (S ÷ 250). The power factor = cos of the angle of S. And the line loss = (the current)² × 0.05 ohm.
S = S1 + S2;
line_current = conj(S / 250);
power_factor = cos(angle(S));
line_loss = abs(line_current) ^ 2 * 0.05;
fprintf('S = %g %+gj VA\n', real(S), imag(S))
fprintf('line current = %.2f A\n', abs(line_current))
fprintf('power factor = %.4f lagging\n', power_factor)
fprintf('line loss = %.1f W\n', line_loss)
%check: abs(S - (20000 + 10000j)) < 1e-9 && abs(abs(line_current) - 89.44) < 0.01 && abs(line_loss - 400) < 1e-6

%% Step 3: How much reactive power must we cancel?
%ar: الحمل الكلي فيه Q = +10000 VAR متأخرة. نريد مكثفًا يعطي −10000 VAR فيلغيها، فيصير معامل القدرة 1. الجهد 250 فولت.
%ar: ممانعة المكثف التخيلية X = (250)² ÷ Qc، وتخرج سالبة لأنه مكثف.
%en: The total load has Q = +10000 VAR lagging. We want a capacitor that gives −10000 VAR to cancel it, so the power factor becomes 1. The voltage is 250 volts.
%en: The imaginary impedance of the capacitor X = (250)² ÷ Qc, and it comes out negative because it is a capacitor.
Qc = -imag(S);
X = 250 ^ 2 / Qc;
fprintf('capacitor reactance X = %g ohm\n', X)
%check: abs(X + 6.25) < 1e-12

%% Step 4: The size of the capacitor
%ar: التردد 60 هرتز، فالتردد الزاوي ω = 2π × 60. وسعة المكثف C = −1 ÷ (ω × X). النتيجة حوالي 424 ميكروفاراد.
%en: The frequency is 60 hertz, so the angular frequency ω = 2π × 60. And the capacitance C = −1 ÷ (ω × X). The result is about 424 microfarads.
w = 2 * pi * 60;
C = -1 / (w * X);
fprintf('C = %.1f microfarad\n', C * 1e6)
%check: abs(C * 1e6 - 424.4) < 0.1

%% Step 5: After the correction
%ar: بعد المكثف لم يبق إلا القدرة الحقيقية، فالتيار = P ÷ 250 = 80 أمبير فقط بدل 89.4. وخسارة الخط تنزل من 400 إلى 320 واط.
%en: After the capacitor only the real power is left, so the current = P ÷ 250 = only 80 amps instead of 89.4. And the line loss falls from 400 to 320 watts.
new_current = real(S) / 250;
new_loss = new_current ^ 2 * 0.05;
fprintf('new current = %g A\n', new_current)
fprintf('new line loss = %g W\n', new_loss)
%check: new_current == 80 && abs(new_loss - 320) < 1e-9

%%! Project idea: line loss against the capacitor size
%ar: مشروع: نغيّر سعة المكثف من 0 إلى 800 ميكروفاراد ونرسم خسارة الخط. أقل خسارة عند 424 ميكروفاراد، أي عند معامل قدرة يساوي 1.
%en: Project: we change the capacitor from 0 to 800 microfarads and draw the line loss. The smallest loss is at 424 microfarads, that is at a power factor of 1.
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
%check: abs(smallest - 320) < 1 && abs(capacitor_sizes(place) * 1e6 - 424) < 3
