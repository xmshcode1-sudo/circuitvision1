% Circuits 1 — Maximum Power Transfer with Impedances
%title: Maximum Power Transfer with Impedances (Example 10.8)
%ar-title: أقصى نقل للقدرة مع الممانعات (مثال 10.8)
%lesson: c1-power-6
%course: circuits-1

%% Step 1: The Thevenin voltage
%ar: مثال 10.8: بعد تحويل المصادر عندنا مصدر 16∠0° مع ممانعة 4 + j3، وممانعة −j6 بين الطرفين a و b. جهد ثيفنن هو جهد الممانعة −j6 بمقسّم الجهد.
%en: Example 10.8: after source transformation we have a 16∠0° source with an impedance 4 + j3, and an impedance −j6 between the terminals a and b. The Thevenin voltage is the voltage of the −j6 impedance, by voltage division.
VTh = 16 * (-6j) / (4 + 3j - 6j);
fprintf('VTh = %.2f V at %.2f degrees\n', abs(VTh), angle(VTh) * 180 / pi)
%check: abs(abs(VTh) - 19.2) < 1e-9 && abs(angle(VTh) * 180 / pi + 53.13) < 0.01

%% Step 2: The Thevenin impedance
%ar: نطفئ المصدر (نجعله سلكًا) فتصير الممانعتان 4 + j3 و −j6 جنب بعض. ممانعة ثيفنن = حاصل ضربهما ÷ مجموعهما.
%en: We turn off the source (make it a wire), so the two impedances 4 + j3 and −j6 are side by side. The Thevenin impedance = their product ÷ their sum.
ZTh = (4 + 3j) * (-6j) / (4 + 3j - 6j);
fprintf('ZTh = %.2f %+.2fj ohm\n', real(ZTh), imag(ZTh))
%check: abs(ZTh - (5.76 - 1.68j)) < 1e-9

%% Step 3: The best load is the mirror of ZTh
%ar: لنحصل على أكبر قدرة يجب أن تكون ممانعة الحمل مرآة ممانعة ثيفنن: نفس الجزء الحقيقي وجزء تخيلي بإشارة معاكسة. هذا اسمه المرافق، ودالته conj.
%en: To get the most power, the load impedance must be the mirror of the Thevenin impedance: the same real part and an imaginary part with the opposite sign. This is called the conjugate, and its function is conj.
ZL = conj(ZTh);
fprintf('best load = %.2f %+.2fj ohm\n', real(ZL), imag(ZL))
%check: abs(ZL - (5.76 + 1.68j)) < 1e-9

%% Step 4: The maximum power
%ar: عند هذا الحمل القدرة العظمى = (جهد ثيفنن)² ÷ (8 × الجزء الحقيقي للحمل). النتيجة 8 واط بالضبط.
%en: With this load the maximum power = (the Thevenin voltage)² ÷ (8 × the real part of the load). The result is exactly 8 watts.
Pmax = abs(VTh) ^ 2 / (8 * real(ZL));
fprintf('maximum power = %g W\n', Pmax)
%check: abs(Pmax - 8) < 1e-9

%% Step 5: Search all the loads
%ar: لنتأكد نجرب شبكة كبيرة من الأحمال: قيم مختلفة للجزء الحقيقي RL وللتخيلي XL. نحسب القدرة لكل حمل ونأخذ الأكبر.
%ar: القمة تظهر قرب 5.76 + j1.68 كما توقعنا.
%en: To make sure we try a big grid of loads: different values for the real part RL and the imaginary part XL. We find the power for every load and take the biggest.
%en: The peak appears near 5.76 + j1.68 as we expected.
[RL, XL] = meshgrid(linspace(0.5, 15, 291), linspace(-6, 8, 281));
current = VTh ./ (ZTh + RL + 1j * XL);
load_power = 0.5 * abs(current) .^ 2 .* RL;
[biggest, place] = max(load_power(:));
fprintf('best load found: %.2f %+.2fj ohm, %.3f W\n', RL(place), XL(place), biggest)
%check: abs(RL(place) - 5.76) < 0.06 && abs(XL(place) - 1.68) < 0.06 && abs(biggest - 8) < 0.01

%%! Project idea: a contour map of the load power
%ar: مشروع: نرسم خريطة خطوط تساوي القدرة في مستوى (RL, XL). القمة نقطة واحدة هي مرافق ممانعة ثيفنن.
%en: Project: we draw a map of equal-power lines in the (RL, XL) plane. The peak is one point, the conjugate of the Thevenin impedance.
contour(RL, XL, load_power, 20)
grid on
xlabel('R_L (\Omega)')
ylabel('X_L (\Omega)')
title('Load power: the peak is at Z_L = Z_{Th}^*')
