% Circuits 2 — Resonance
%title: Series and Parallel Resonance: omega0, Q, Bandwidth and Power (Examples 1 and 2)
%ar-title: الرنين على التوالي وعلى التوازي: ω0 و Q وعرض النطاق والقدرة (مثالان)
%lesson: c2-frequency-3
%course: circuits-2

%% Step 1: Example 1, the three numbers of series resonance
%ar: دائرة توالي: R = 2 أوم و L = 1 مللي هنري و C = 0.4 ميكروفاراد، ومصدر سعته 20 فولت. التردد الرنيني ω0 = 1 ÷ جذر (L × C). عامل الجودة Q = ω0 × L ÷ R. وعرض النطاق B = R ÷ L.
%en: A series circuit: R = 2 ohm, L = 1 millihenry, C = 0.4 microfarad, and a source of size 20 volts. The resonant frequency ω0 = 1 ÷ square root of (L × C). The quality factor Q = ω0 × L ÷ R. And the bandwidth B = R ÷ L.
R = 2;
L = 1e-3;
C = 0.4e-6;
Vm = 20;
w0 = 1 / sqrt(L * C);
Q = w0 * L / R;
B = R / L;
fprintf('w0 = %g krad/s\n', w0 / 1000)
fprintf('Q = %g\n', Q)
fprintf('B = %g krad/s\n', B / 1000)
%check: abs(w0 - 50e3) < 1e-6 && abs(Q - 25) < 1e-9 && abs(B - 2000) < 1e-9

%% Step 2: The current at resonance
%ar: التيار = الجهد ÷ المعاوقة الكلية. عند الرنين الملف والمكثف يلغيان بعض، فتبقى R فقط: التيار 20 ÷ 2 = 10 أمبير، وهو أكبر تيار.
%en: The current = the voltage ÷ the total impedance. At resonance the coil and the capacitor cancel each other, so only R is left: the current is 20 ÷ 2 = 10 amps, and it is the largest current.
current = @(w) Vm ./ abs(R + 1j * (w * L - 1 ./ (w * C)));
fprintf('current at resonance = %.3f A\n', current(w0))
%check: abs(current(w0) - 10) < 1e-9

%% Step 3: The half-power frequencies
%ar: عند ترددي نصف القدرة ينزل التيار إلى 10 ÷ جذر 2 = 7.071 أمبير. التردد الأدنى ω1 والأعلى ω2 يحصران عرض النطاق: ω2 − ω1 = B.
%en: At the half-power frequencies the current falls to 10 ÷ square root of 2 = 7.071 amps. The lower frequency ω1 and the higher ω2 enclose the bandwidth: ω2 − ω1 = B.
w1 = -B / 2 + sqrt((B / 2) ^ 2 + w0 ^ 2);
w2 = B / 2 + sqrt((B / 2) ^ 2 + w0 ^ 2);
fprintf('current at w1 = %.3f A\n', current(w1))
fprintf('current at w2 = %.3f A\n', current(w2))
fprintf('w2 - w1 = %.1f rad/s\n', w2 - w1)
%check: abs(current(w1) - 7.071) < 0.001 && abs(current(w2) - 7.071) < 0.001 && abs(w2 - w1 - 2000) < 1e-6

%% Step 4: Example 2, parallel resonance
%ar: دائرة توازي: R = 8 كيلو أوم و L = 0.2 مللي هنري و C = 8 ميكروفاراد، والجهد الأعظم عند الرنين 10 فولت. ω0 = 25 ألف راديان لكل ثانية. Q = R ÷ (ω0 × L) = 1600. و B = ω0 ÷ Q.
%en: A parallel circuit: R = 8 kilohm, L = 0.2 millihenry, C = 8 microfarad, and the greatest voltage at resonance is 10 volts. ω0 = 25 thousand radians per second. Q = R ÷ (ω0 × L) = 1600. And B = ω0 ÷ Q.
R2 = 8e3;
L2 = 0.2e-3;
C2 = 8e-6;
Im = 10 / R2;
w02 = 1 / sqrt(L2 * C2);
Q2 = R2 / (w02 * L2);
B2 = w02 / Q2;
fprintf('w0 = %g krad/s\n', w02 / 1000)
fprintf('Q = %g\n', Q2)
fprintf('B = %g rad/s\n', B2)
%check: abs(w02 - 25e3) < 1e-6 && abs(Q2 - 1600) < 1e-6 && abs(B2 - 15.625) < 1e-9

%% Step 5: The power at resonance and at the half-power points
%ar: القدرة في R = (الجهد الأعظم)² ÷ (2 R). عند الرنين 10² ÷ 16000 = 6.25 مللي واط. وعند ترددي النصف تنزل للنصف: 3.125 مللي واط.
%en: The power in R = (the greatest voltage)² ÷ (2 R). At resonance 10² ÷ 16000 = 6.25 milliwatts. And at the half-power frequencies it falls to half: 3.125 milliwatts.
impedance = @(w) 1 ./ (1 / R2 + 1j * (w * C2 - 1 ./ (w * L2)));
power = @(w) 0.5 * (Im * abs(impedance(w))) .^ 2 / R2;
w1b = -B2 / 2 + sqrt((B2 / 2) ^ 2 + w02 ^ 2);
w2b = B2 / 2 + sqrt((B2 / 2) ^ 2 + w02 ^ 2);
fprintf('power at w0 = %.3f mW\n', power(w02) * 1000)
fprintf('power at w1 = %.3f mW\n', power(w1b) * 1000)
fprintf('power at w2 = %.3f mW\n', power(w2b) * 1000)
%check: abs(power(w02) * 1000 - 6.25) < 1e-6 && abs(power(w1b) * 1000 - 3.125) < 1e-6 && abs(power(w2b) * 1000 - 3.125) < 1e-6

%%! Project idea: three resistors, three curves
%ar: مشروع: نرسم تيار الدائرة التوالي لثلاث مقاومات 2 و 5 و 10 أوم. كلما صغرت R كبر Q وضاقت القمة وارتفعت. وعرض النطاق B = R ÷ L يكبر مع R.
%en: Project: we draw the current of the series circuit for three resistors 2, 5 and 10 ohm. The smaller R is, the bigger Q is, and the peak gets narrower and higher. And the bandwidth B = R ÷ L grows with R.
w = linspace(0.8 * w0, 1.2 * w0, 800);
hold on
for resistor = [2 5 10]
    plot(w / 1000, 20 ./ abs(resistor + 1j * (w * L - 1 ./ (w * C))))
end
hold off
grid on
xlabel('\omega (krad/s)')
ylabel('|I| (A)')
legend('R = 2 \Omega (Q = 25)', 'R = 5 \Omega (Q = 10)', 'R = 10 \Omega (Q = 5)')
title('Series RLC: a larger R gives a lower Q and a wider band')
