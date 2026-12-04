% Circuits 1 — Source Transformation and Thevenin with Phasors
%title: Source Transformation (Example 9.9) and Thevenin (Example 9.10)
%ar-title: تحويل المصادر (مثال 9.9) ومكافئ ثيفنن (مثال 9.10)
%lesson: c1-sinusoidal-6
%course: circuits-1

%% Step 1: Turn a voltage source into a current source
%ar: مثال 9.9: مصدر جهد 40∠0° وراءه ممانعة 1 + j3. نحوله إلى مصدر تيار: التيار = الجهد ÷ الممانعة. وتبقى الممانعة نفسها جنب المصدر.
%en: Example 9.9: a voltage source 40∠0° with an impedance 1 + j3 behind it. We turn it into a current source: the current = the voltage ÷ the impedance. And the impedance stays beside the source.
source_current = 40 / (1 + 3j);
fprintf('current source = %g %+gj A\n', real(source_current), imag(source_current))
%check: abs(source_current - (4 - 12j)) < 1e-12

%% Step 2: Join the two impedances side by side
%ar: الممانعتان 1 + j3 و 9 − j3 صارتا جنب بعض. لمقاومتين جنب بعض: حاصل الضرب ÷ المجموع. وهذا يصلح للممانعات المركبة أيضًا.
%en: The two impedances 1 + j3 and 9 − j3 are now side by side. For two resistances side by side: the product ÷ the sum. This works for complex impedances too.
Zp = (1 + 3j) * (9 - 3j) / ((1 + 3j) + (9 - 3j));
fprintf('Zp = %g %+gj ohm\n', real(Zp), imag(Zp))
%check: abs(Zp - (1.8 + 2.4j)) < 1e-12

%% Step 3: Turn it back into a voltage source
%ar: نعيد مصدر التيار إلى مصدر جهد: الجهد = التيار × الممانعة. ثم نضيف الممانعة 0.2 + j0.6 التي كانت وراءه.
%en: We turn the current source back into a voltage source: the voltage = the current × the impedance. Then we add the impedance 0.2 + j0.6 that was behind it.
Veq = source_current * Zp;
Zs = Zp + 0.2 + 0.6j;
fprintf('Veq = %g %+gj V\n', real(Veq), imag(Veq))
%check: abs(Veq - (36 - 12j)) < 1e-12 && abs(Zs - (2 + 3j)) < 1e-12

%% Step 4: The output with a voltage divider
%ar: الخرج على فرع ممانعته 10 − j19. نستخدم مقسّم الجهد: الجهد × (ممانعة الخرج ÷ مجموع الممانعات).
%en: The output is on a branch with an impedance of 10 − j19. We use the voltage divider: the voltage × (the output impedance ÷ the sum of the impedances).
Vo = Veq * (10 - 19j) / (Zs + 10 - 19j);
fprintf('Vo = %.2f %+.2fj V\n', real(Vo), imag(Vo))
%check: abs(Vo - (36.12 - 18.84j)) < 0.01

%% Step 5: Thevenin, find the loop current (Example 9.10)
%ar: مثال 9.10: بعد تحويل المصدر نكتب معادلة الحلقة: 100 = (130 − j40) I + 10 Vx، مع Vx = 100 − 10 I. نعوّض فنجد I = −900 ÷ (30 − j40).
%en: Example 9.10: after the source transformation we write the loop equation: 100 = (130 − j40) I + 10 Vx, with Vx = 100 − 10 I. We substitute and find I = −900 ÷ (30 − j40).
I = -900 / (30 - 40j);
Vx = 100 - 10 * I;
fprintf('I = %.2f A at %.2f degrees\n', abs(I), angle(I) * 180 / pi)
%check: abs(abs(I) - 18) < 1e-9 && abs(angle(I) * 180 / pi + 126.87) < 0.01

%% Step 6: Thevenin voltage
%ar: جهد ثيفنن هو الجهد بين a و b عندما لا نوصل شيئًا: VTh = 10 Vx + 120 I. النتيجة 784 − j288 فولت.
%en: The Thevenin voltage is the voltage between a and b when nothing is connected: VTh = 10 Vx + 120 I. The result is 784 − j288 volts.
VTh = 10 * Vx + 120 * I;
fprintf('VTh = %g %+gj V\n', real(VTh), imag(VTh))
fprintf('that is %.2f V at %.2f degrees\n', abs(VTh), angle(VTh) * 180 / pi)
%check: abs(VTh - (784 - 288j)) < 1e-9

%%! Project idea: Thevenin impedance with a test source
%ar: مشروع: نطفئ المصدر 120 فولت (نجعله سلكًا) ونضع مصدر اختبار 1 فولت بين a و b. نحسب التيار الذي يعطيه، وممانعة ثيفنن = الجهد ÷ ذلك التيار.
%en: Project: we turn off the 120 volt source (make it a wire) and put a 1 volt test source between a and b. We find the current it gives, and the Thevenin impedance = the voltage ÷ that current.
test_voltage = 1;
Ia = test_voltage / (10 - 40j);          % current through the first path
Vx_test = 10 * Ia;
Ib = (test_voltage - 10 * Vx_test) / 120;   % current through the 120 ohm path
test_current = Ia + Ib;
ZTh = test_voltage / test_current;
fprintf('ZTh = %.1f %+.1fj ohm\n', real(ZTh), imag(ZTh))
%check: abs(ZTh - (91.2 - 38.4j)) < 1e-9
