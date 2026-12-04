% MATLAB from zero — 2: vectors and matrices
%title: MATLAB from Zero 2: Vectors and Matrices
%ar-title: MATLAB من الصفر 2: المتجهات والمصفوفات
%course: intro
%level: 2

%% Step 1: A list of numbers
%ar: المتجه قائمة أرقام بين قوسين مربعين [ ]. المسافة تفصل بين الأرقام. الدالة length تعدّ كم رقمًا في القائمة.
R = [10 20 30 40];                       % four numbers side by side
disp(R)
fprintf('The list has %d numbers\n', length(R))

%% Step 2: A list that goes down
%ar: لو كتبنا الفاصلة المنقوطة ; داخل القوسين تبدأ سطرًا جديدًا. فنحصل على قائمة تنزل إلى أسفل، وتسمى عمودًا.
c = [1; 2; 3];                           % a column: three lines
disp(c)

%% Step 3: Pick one number
%ar: نختار رقمًا بوضع رقم مكانه بين قوسين. العدّ يبدأ من 1 وليس من 0. والكلمة end تعني آخر رقم.
%ar: R(2:3) تعني من الرقم الثاني إلى الثالث.
fprintf('The first number is %g\n', R(1))
fprintf('The last number is %g\n', R(end))
disp(R(2:3))                             % numbers 2 and 3

%% Step 4: Change one number
%ar: لنغيّر رقمًا نكتب مكانه ثم = ثم القيمة الجديدة. باقي الأرقام تبقى كما هي.
R(2) = 22;                               % number 2 becomes 22
disp(R)

%% Step 5: Make a list by counting
%ar: الصيغة a:s:b تعدّ من a إلى b بخطوة s. والدالة linspace(a, b, N) تعطينا N نقطة متساوية البعد بين a و b.
%ar: سنحتاج هذا كثيرًا لصنع محور الزمن في الرسم.
n = 0:2:10;                              % 0, 2, 4, 6, 8, 10
t = linspace(0, 1, 5);                   % 5 points from 0 to 1
disp(n)
disp(t)

%% Step 6: Do the same thing to every number
%ar: لنضرب كل رقم في الرقم المقابل له نضع نقطة قبل علامة الضرب: .* . وكذلك ./ و .^ للقسمة والقوة.
%ar: بدون النقطة يستخدم MATLAB قاعدة ثانية لضرب المصفوفات، وسنتعلمها لاحقًا.
V = [5 10 15];                           % volts
I = [0.5 1 1.5];                         % amps
P = V .* I;                              % power of each pair
disp(P)
disp(V .^ 2)                             % square of each voltage

%% Step 7: One answer from the whole list
%ar: الدوال sum و max و min تعمل على القائمة كلها وتعطي رقمًا واحدًا. المقاومات على التوالي نجمعها بـ sum.
%ar: وعلى التوازي المقاومة الكلية = 1 ÷ مجموع (1 ÷ كل مقاومة).
R = [2 3 5 10];                          % four resistors in ohms
in_a_row = sum(R);
side_by_side = 1 / sum(1 ./ R);
fprintf('In a row: %g ohm\n', in_a_row)
fprintf('Side by side: %.4f ohm\n', side_by_side)
[biggest, place] = max(P);               % the largest power and its place
fprintf('The largest power is %g W, number %d in the list\n', biggest, place)

%% Step 8: A table of numbers
%ar: المصفوفة جدول فيه صفوف وأعمدة. A(2,3) هو الرقم في الصف 2 والعمود 3.
%ar: وعلامة الفاصلة العليا ' تقلب الصفوف إلى أعمدة، ونسميها المنقول.
A = [1 2 3; 4 5 6];                      % 2 rows and 3 columns
disp(A)
fprintf('Row 2, column 3 holds %g\n', A(2, 3))
B = A';                                  % flip rows and columns
disp(B)

%%! Project idea: Ohm's law table
%ar: مشروع: جدول لقانون أوم لعدة مقاومات في سطر واحد، بدل أن نكرر الحساب لكل مقاومة. هذه قوة القوائم.
voltage = 12;
R = [100 220 470 1000];                  % four resistors
I = voltage ./ R;                        % current in each
fprintf('R = %4g ohm    I = %5.2f mA    P = %5.1f mW\n', [R; I * 1000; voltage * I * 1000])
