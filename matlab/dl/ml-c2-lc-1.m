% Circuits 2 — The Inductor
%title: The Inductor: Current, Voltage and Stored Energy (Examples 6.1 and 6.2)
%ar-title: الملف: التيار والجهد والطاقة المخزنة (مثالا 6.1 و 6.2)
%lesson: c2-lc-1
%course: circuits-2

%% Step 1: Example 6.1, the current and the voltage
%ar: ملف 100 مللي هنري يمر فيه تيار i = 10 t e^(−5t) أمبير. جهد الملف v = L × di/dt (سرعة تغير التيار). نكتب التيار ومشتقته كدالتين، والجهد = L × المشتقة.
L = 0.1;
i = @(t) 10 * t .* exp(-5 * t);
di = @(t) 10 * exp(-5 * t) .* (1 - 5 * t);
v = @(t) L * di(t);
fprintf('voltage at t = 0 : %g V\n', v(0))

%% Step 2: When is the current the biggest?
%ar: التيار أكبر ما يمكن عندما لا يتغير، أي di/dt = 0. الدالة fzero تجد الزمن الذي تساوي فيه di/dt صفرًا قرب التخمين 0.3. وعند هذا الزمن الجهد صفر.
t_max = fzero(di, 0.3);
fprintf('the current is biggest at t = %.3f s\n', t_max)
fprintf('the biggest current = %.4f A\n', i(t_max))
fprintf('the voltage at that time = %.4f V\n', v(t_max))

%% Step 3: Example 6.2, the stored energy
%ar: الملف يخزن طاقة في مجاله المغناطيسي: w = ½ × L × i². أكبر طاقة عند أكبر تيار.
w = @(t) 0.5 * L * i(t) .^ 2;
w_max = w(t_max);
fprintf('the biggest energy = %.2f mJ\n', w_max * 1000)

%% Step 4: Storing and giving back
%ar: القدرة p = v × i. قبل 0.2 ثانية القدرة موجبة: الملف يخزن. بعدها سالبة: الملف يرجع الطاقة. نحسب المساحتين بالتكامل (integral). الاثنتان متساويتان بإشارتين متعاكستين.
p = @(t) v(t) .* i(t);
stored = integral(p, 0, 0.2);
returned = integral(p, 0.2, 20);
fprintf('energy stored = %.2f mJ\n', stored * 1000)
fprintf('energy returned = %.2f mJ\n', returned * 1000)

%%! Project idea: i, v and p together
%ar: مشروع: نرسم التيار والجهد والقدرة معًا. القدرة موجبة أثناء التخزين وسالبة أثناء الإرجاع، والمساحتان تحت المنحنى متساويتان.
t = linspace(0, 1.2, 600);
plot(t, i(t), t, v(t), t, p(t))
grid on
xlabel('t (s)')
legend('i (A)', 'v (V)', 'p (W)')
title('Inductor: p > 0 while storing, p < 0 while returning')
