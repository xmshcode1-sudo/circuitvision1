% MATLAB from zero — 1: the Command Window, variables and arithmetic
%title: MATLAB from Zero 1: Variables and Arithmetic
%ar-title: MATLAB من الصفر 1: المتغيرات والعمليات الحسابية
%course: intro
%level: 1

%% Step 1: MATLAB is a calculator
%ar: افتح MATLAB: في المنتصف نافذة الأوامر (Command Window) وفيها العلامة >>. اكتب أي عملية واضغط Enter.
%ar: الأمر disp معناه «اعرض»: يعرض الجواب على الشاشة. هذه أربع عمليات: جمع وطرح وضرب وقسمة.
disp(2 + 3)       % add
disp(10 - 4)      % subtract
disp(6 * 7)       % multiply
disp(8 / 2)       % divide

%% Step 2: Which one goes first?
%ar: MATLAB يرتّب العمليات مثل الرياضيات: القوس أولًا، ثم القوة ^، ثم الضرب والقسمة، ثم الجمع والطرح.
disp(2 + 3 * 4)       % multiply first, then add: 14
disp((2 + 3) * 4)     % brackets first: 20
disp(2 ^ 10)          % 2 to the power 10: 1024

%% Step 3: A variable is a box with a name
%ar: المتغير صندوق له اسم نضع فيه رقمًا. نكتب الاسم ثم = ثم الرقم.
%ar: الفاصلة المنقوطة ; في آخر السطر تخفي الطباعة. وإذا لم نكتبها يطبع MATLAB الجواب.
voltage = 12;                       % put 12 in the box named voltage
resistance = 4;                     % put 4 in the box named resistance
current = voltage / resistance      % no semicolon, so the answer is printed

%% Step 4: Print a sentence with the number
%ar: لنطبع جملة فيها الرقم نستخدم fprintf. نكتب الجملة بين علامتي تنصيص، ونضع %g مكان الرقم.
%ar: العلامة \n تعني «انزل سطرًا جديدًا». بعد الجملة نكتب اسم المتغير الذي يدخل مكان %g.
watts = voltage * current;                          % power = voltage times current
fprintf('The current is %g amps\n', current)
fprintf('The voltage is %g volts\n', voltage)
fprintf('The power is %g watts\n', watts)

%% Step 5: Ready-made numbers and functions
%ar: MATLAB يعرف الرقم pi، ويعرف دوال جاهزة مثل sqrt للجذر. في fprintf العلامة %.4f تعني أربعة أرقام بعد الفاصلة.
%ar: الدالة sin تأخذ الزاوية بالراديان، أما sind فتأخذها بالدرجات.
fprintf('pi = %.4f\n', pi)
fprintf('square root of 2 = %.4f\n', sqrt(2))
fprintf('sin of pi/6 = %.4f\n', sin(pi / 6))
fprintf('sin of 30 degrees = %.4f\n', sind(30))

%% Step 6: Big and small numbers
%ar: لكتابة رقم كبير أو صغير نستخدم الحرف e. العدد 4.7e3 يعني 4.7 × 1000، أي 4.7 كيلو أوم. والعدد 10e-6 يعني 10 ميكرو.
%ar: نضرب المقاومة في السعة فنحصل على ثابت الزمن بالثواني.
resistance = 4.7e3;                   % 4.7 kilo-ohm
capacitance = 10e-6;                  % 10 micro-farad
time_constant = resistance * capacitance;
fprintf('time constant = %g seconds\n', time_constant)
fprintf('which is %g milliseconds\n', time_constant * 1000)

%% Step 7: Clean the boxes
%ar: الأمر clear يمسح كل الصناديق المحفوظة. ننصح أن يبدأ به كل سكربت حتى لا تختلط القيم القديمة بالجديدة.
%ar: الدالة exist تسأل: هل هذا الصندوق موجود؟ الجواب 1 يعني نعم، و 0 يعني لا.
clear
fprintf('Is the box voltage still there? %d  (0 means no)\n', exist('voltage', 'var'))

%%! Project idea: a small circuit calculator
%ar: فكرة مشروع: حاسبة صغيرة. نعطيها الجهد والمقاومة، فتطبع التيار والقدرة. غيّر الرقمين وشغّل القسم من جديد.
voltage = 9;                          % volts
resistance = 330;                     % ohms
current = voltage / resistance;       % Ohm's law
watts = voltage * current;            % power
fprintf('The current is %.2f mA\n', current * 1000)
fprintf('The power is %.1f mW\n', watts * 1000)
