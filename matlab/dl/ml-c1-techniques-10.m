% Circuits 1 — Finding the Thevenin Resistance
%title: RTh by Deactivating Sources and by a Test Source
%ar-title: مقاومة ثيفنن بتعطيل المصادر وبمصدر الاختبار
%lesson: c1-techniques-10
%course: circuits-1

%% Step 1: Method 1, switch off the independent sources
%ar: الطريقة الأولى لدائرة فيها مصادر مستقلة فقط: نطفئ المصادر. مصدر الجهد 25 فولت نستبدله بسلك (قصر). ومصدر التيار 3 أمبير نرفعه (دائرة مفتوحة).
%ar: ثم نحسب المقاومة من الطرفين: 4 أوم وراء المقاومتين 5 و 20 الجنب بعض. RTh = 4 + (5 × 20 ÷ 25) = 8 أوم.
RTh = 4 + 5 * 20 / (5 + 20);
fprintf('RTh = %g ohm\n', RTh)

%% Step 2: Method 2, a test source (Example 4.11)
%ar: إذا كان في الدائرة مصدر تابع لا نستطيع إطفاءه. نطفئ المصادر المستقلة فقط، ونضع مصدر اختبار vT = 1 فولت بين الطرفين، ونحسب التيار iT الذي يعطيه. ثم RTh = vT ÷ iT.
%ar: مثال 4.11 دائرة أخرى فيها مصدر تابع: التيار iT = vT ÷ 25 + 20 i، مع i = −3 vT ÷ 2000.
vT = 1;                                  % volts
i = -3 * vT / 2000;
iT = vT / 25 + 20 * i;
fprintf('iT = %g A for vT = 1 V\n', iT)
fprintf('RTh = %g ohm\n', vT / iT)

%%! Project idea: the circuit is linear
%ar: مشروع: الدائرة خطية، فالتيار iT يتناسب مع vT مهما كانت قيمته. نرسم iT مقابل vT: خط مستقيم ميله 1 ÷ RTh = 0.01 سيمنز. الدالة polyfit تجد ميل الخط.
vT_list = linspace(-10, 10, 21);
iT_list = vT_list / 25 + 20 * (-3 * vT_list / 2000);
plot(vT_list, iT_list, '-o')
grid on
xlabel('v_T (V)')
ylabel('i_T (A)')
title('Test source: the slope = 1/R_{Th} = 0.01 S')
line_fit = polyfit(vT_list, iT_list, 1);
fprintf('slope = %g S\n', line_fit(1))
