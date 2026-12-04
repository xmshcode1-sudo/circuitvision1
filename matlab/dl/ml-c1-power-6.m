% Circuits 1 — Maximum Power Transfer with Impedances
%title: Maximum Power Transfer with Impedances (Example 10.8)
%ar-title: أقصى نقل للقدرة مع الممانعات (مثال 10.8)
%lesson: c1-power-6
%course: circuits-1

%% Step 1: The Thevenin voltage
%ar: مثال 10.8: بعد تحويل المصادر عندنا مصدر 16∠0° مع ممانعة 4 + j3، وممانعة −j6 بين الطرفين a و b. جهد ثيفنن هو جهد الممانعة −j6 بمقسّم الجهد.
VTh = 16 * (-6j) / (4 + 3j - 6j);
fprintf('VTh = %.2f V at %.2f degrees\n', abs(VTh), angle(VTh) * 180 / pi)

%% Step 2: The Thevenin impedance
%ar: نطفئ المصدر (نجعله سلكًا) فتصير الممانعتان 4 + j3 و −j6 جنب بعض. ممانعة ثيفنن = حاصل ضربهما ÷ مجموعهما.
ZTh = (4 + 3j) * (-6j) / (4 + 3j - 6j);
fprintf('ZTh = %.2f %+.2fj ohm\n', real(ZTh), imag(ZTh))

%% Step 3: The best load is the mirror of ZTh
%ar: لنحصل على أكبر قدرة يجب أن تكون ممانعة الحمل مرآة ممانعة ثيفنن: نفس الجزء الحقيقي وجزء تخيلي بإشارة معاكسة. هذا اسمه المرافق، ودالته conj.
ZL = conj(ZTh);
fprintf('best load = %.2f %+.2fj ohm\n', real(ZL), imag(ZL))

%% Step 4: The maximum power
%ar: عند هذا الحمل القدرة العظمى = (جهد ثيفنن)² ÷ (8 × الجزء الحقيقي للحمل). النتيجة 8 واط بالضبط.
Pmax = abs(VTh) ^ 2 / (8 * real(ZL));
fprintf('maximum power = %g W\n', Pmax)

%% Step 5: Search all the loads
%ar: لنتأكد نجرب شبكة كبيرة من الأحمال: قيم مختلفة للجزء الحقيقي RL وللتخيلي XL. نحسب القدرة لكل حمل ونأخذ الأكبر.
%ar: القمة تظهر قرب 5.76 + j1.68 كما توقعنا.
[RL, XL] = meshgrid(linspace(0.5, 15, 291), linspace(-6, 8, 281));
current = VTh ./ (ZTh + RL + 1j * XL);
load_power = 0.5 * abs(current) .^ 2 .* RL;
[biggest, place] = max(load_power(:));
fprintf('best load found: %.2f %+.2fj ohm, %.3f W\n', RL(place), XL(place), biggest)

%%! Project idea: a contour map of the load power
%ar: مشروع: نرسم خريطة خطوط تساوي القدرة في مستوى (RL, XL). القمة نقطة واحدة هي مرافق ممانعة ثيفنن.
contour(RL, XL, load_power, 20)
grid on
xlabel('R_L (\Omega)')
ylabel('X_L (\Omega)')
title('Load power: the peak is at Z_L = Z_{Th}^*')
