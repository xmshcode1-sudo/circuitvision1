% MATLAB from zero — 2: vectors and matrices
%title: MATLAB from Zero 2: Vectors and Matrices
%ar-title: MATLAB من الصفر 2: المتجهات والمصفوفات
%course: intro
%level: 2

%% Step 1: A list of numbers
%ar: المتجه قائمة أرقام بين قوسين مربعين [ ]. المسافة تفصل بين الأرقام. الدالة length تعدّ كم رقمًا في القائمة.
%en: A vector is a list of numbers between square brackets [ ]. A space separates the numbers. The function length counts how many numbers are in the list.
R = [10 20 30 40];                       % four numbers side by side
disp(R)
fprintf('The list has %d numbers\n', length(R))
%check: length(R) == 4

%% Step 2: A list that goes down
%ar: لو كتبنا الفاصلة المنقوطة ; داخل القوسين تبدأ سطرًا جديدًا. فنحصل على قائمة تنزل إلى أسفل، وتسمى عمودًا.
%en: If we write a semicolon ; inside the brackets, it starts a new line. So we get a list that goes down, which is called a column.
c = [1; 2; 3];                           % a column: three lines
disp(c)
%check: size(c, 1) == 3 && size(c, 2) == 1

%% Step 3: Pick one number
%ar: نختار رقمًا بوضع رقم مكانه بين قوسين. العدّ يبدأ من 1 وليس من 0. والكلمة end تعني آخر رقم.
%ar: R(2:3) تعني من الرقم الثاني إلى الثالث.
%en: We pick a number by writing its place between round brackets. Counting starts from 1, not from 0. The word end means the last number.
%en: R(2:3) means from the second number to the third.
fprintf('The first number is %g\n', R(1))
fprintf('The last number is %g\n', R(end))
disp(R(2:3))                             % numbers 2 and 3
%check: R(1) == 10 && R(end) == 40

%% Step 4: Change one number
%ar: لنغيّر رقمًا نكتب مكانه ثم = ثم القيمة الجديدة. باقي الأرقام تبقى كما هي.
%en: To change a number we write its place, then =, then the new value. The other numbers stay as they are.
R(2) = 22;                               % number 2 becomes 22
disp(R)
%check: isequal(R, [10 22 30 40])

%% Step 5: Make a list by counting
%ar: الصيغة a:s:b تعدّ من a إلى b بخطوة s. والدالة linspace(a, b, N) تعطينا N نقطة متساوية البعد بين a و b.
%ar: سنحتاج هذا كثيرًا لصنع محور الزمن في الرسم.
%en: The form a:s:b counts from a to b with step s. And the function linspace(a, b, N) gives us N equally spaced points between a and b.
%en: We will need this a lot to make the time axis for plots.
n = 0:2:10;                              % 0, 2, 4, 6, 8, 10
t = linspace(0, 1, 5);                   % 5 points from 0 to 1
disp(n)
disp(t)
%check: numel(n) == 6 && abs(t(2) - 0.25) < 1e-12

%% Step 6: Do the same thing to every number
%ar: لنضرب كل رقم في الرقم المقابل له نضع نقطة قبل علامة الضرب: .* . وكذلك ./ و .^ للقسمة والقوة.
%ar: بدون النقطة يستخدم MATLAB قاعدة ثانية لضرب المصفوفات، وسنتعلمها لاحقًا.
%en: To multiply every number by its partner, we put a dot before the multiply sign: .* . Also ./ and .^ for divide and power.
%en: Without the dot, MATLAB uses another rule for multiplying matrices, and we will learn it later.
V = [5 10 15];                           % volts
I = [0.5 1 1.5];                         % amps
P = V .* I;                              % power of each pair
disp(P)
disp(V .^ 2)                             % square of each voltage
%check: abs(P(1) - 2.5) < 1e-12 && abs(P(3) - 22.5) < 1e-12

%% Step 7: One answer from the whole list
%ar: الدوال sum و max و min تعمل على القائمة كلها وتعطي رقمًا واحدًا. المقاومات على التوالي نجمعها بـ sum.
%ar: وعلى التوازي المقاومة الكلية = 1 ÷ مجموع (1 ÷ كل مقاومة).
%en: The functions sum, max and min work on the whole list and give one number. Resistors in a row are added with sum.
%en: And side by side the total resistance = 1 ÷ the sum of (1 ÷ each resistance).
R = [2 3 5 10];                          % four resistors in ohms
in_a_row = sum(R);
side_by_side = 1 / sum(1 ./ R);
fprintf('In a row: %g ohm\n', in_a_row)
fprintf('Side by side: %.4f ohm\n', side_by_side)
[biggest, place] = max(P);               % the largest power and its place
fprintf('The largest power is %g W, number %d in the list\n', biggest, place)
%check: in_a_row == 20 && abs(side_by_side - 0.8824) < 1e-4 && biggest == 22.5 && place == 3

%% Step 8: A table of numbers
%ar: المصفوفة جدول فيه صفوف وأعمدة. A(2,3) هو الرقم في الصف 2 والعمود 3.
%ar: وعلامة الفاصلة العليا ' تقلب الصفوف إلى أعمدة، ونسميها المنقول.
%en: A matrix is a table with rows and columns. A(2,3) is the number in row 2 and column 3.
%en: And the apostrophe ' turns rows into columns; we call it the transpose.
A = [1 2 3; 4 5 6];                      % 2 rows and 3 columns
disp(A)
fprintf('Row 2, column 3 holds %g\n', A(2, 3))
B = A';                                  % flip rows and columns
disp(B)
%check: A(2, 3) == 6 && isequal(size(B), [3 2])

%%! Project idea: Ohm's law table
%ar: مشروع: جدول لقانون أوم لعدة مقاومات في سطر واحد، بدل أن نكرر الحساب لكل مقاومة. هذه قوة القوائم.
%en: Project: an Ohm's law table for several resistors in one line, instead of repeating the work for each resistor. This is the power of lists.
voltage = 12;
R = [100 220 470 1000];                  % four resistors
I = voltage ./ R;                        % current in each
fprintf('R = %4g ohm    I = %5.2f mA    P = %5.1f mW\n', [R; I * 1000; voltage * I * 1000])
%check: abs(I(1) - 0.12) < 1e-12
