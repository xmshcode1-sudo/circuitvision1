% Circuits 1 — Voltage Division and Current Division
%title: Current Division then Voltage Division (Example 3.4)
%ar-title: قسمة التيار ثم قسمة الجهد (مثال 3.4)
%lesson: c1-resistive-4
%course: circuits-1

%% Step 1: Add the resistors that stand in a row
%ar: عندنا 4 طرق يمر منها التيار، وكل طريق فيه مقاومة. إذا وقفت مقاومتان وراء بعض نجمعهما، مثل 36 و 44.
road1 = 36 + 44;           % two resistors in a row: add them
road2 = 10;                % one resistor
road3 = 40 + 10 + 30;      % three resistors in a row: add them
road4 = 24;                % one resistor
fprintf('road 1 = %g ohm, road 2 = %g ohm\n', road1, road2)
fprintf('road 3 = %g ohm, road 4 = %g ohm\n', road3, road4)

%% Step 2: The four roads side by side
%ar: الطرق الأربعة جنب بعض. نحسب المقاومة الكلية: واحد على (مجموع واحد على كل طريق).
%ar: النتيجة أصغر من أصغر طريق، لأن التيار صار عنده طرق أكثر يمر منها.
total = 1 / (1/road1 + 1/road2 + 1/road3 + 1/road4);   % side by side
fprintf('Total resistance = %g ohm\n', total)

%% Step 3: How much current takes road 4?
%ar: المصدر يعطي 8 أمبير. حصة أي طريق = (المقاومة الكلية ÷ مقاومة الطريق) × 8.
%ar: الطريق الرابع مقاومته 24 فيأخذ 2 أمبير فقط.
source_current = 8;                                % amps from the source
current4 = total / road4 * source_current;         % share of road 4
fprintf('Current in road 4 = %g A\n', current4)

%% Step 4: The voltage across all the roads
%ar: الطرق الأربعة جنب بعض، فالجهد عليها كلها نفس الشيء. نستخدم قانون أوم على الطريق الرابع: الجهد = المقاومة × التيار.
voltage = road4 * current4;                        % Ohm's law
fprintf('Voltage across the roads = %g V\n', voltage)

%% Step 5: Split the voltage inside road 3
%ar: الطريق الثالث فيه 40 و 10 و 30 وراء بعض، والجهد 48 فولت ينقسم بينها بنسبة مقاوماتها.
%ar: المقاومة 30 تأخذ 30 من 80 من الجهد.
vo = 30 / road3 * voltage;                         % voltage division
fprintf('vo = %g V\n', vo)

%%! Project idea: who takes how much current?
%ar: مشروع: نحسب تيار كل طريق ونرسمها. الطريق الأصغر مقاومة يأخذ أكبر تيار، ومجموع التيارات يساوي 8 أمبير.
current1 = total / road1 * source_current;
current2 = total / road2 * source_current;
current3 = total / road3 * source_current;
fprintf('sum of the four currents = %g A\n', current1 + current2 + current3 + current4)
bar([current1, current2, current3, current4])
set(gca, 'xticklabel', {'80', '10', '80', '24'})
xlabel('resistance of the road (ohm)'); ylabel('current (A)'); title('Current division in Example 3.4'); grid on
