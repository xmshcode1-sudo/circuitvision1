% Circuits 2 — The Inductor
%title: The Inductor: Current, Voltage and Stored Energy (Examples 6.1 and 6.2)
%ar-title: الملف: التيار والجهد والطاقة المخزنة (مثالا 6.1 و 6.2)
%lesson: c2-lc-1
%course: circuits-2

%% Step 1: Example 6.1, the current and the voltage
%ar: ملف 100 مللي هنري يمر فيه تيار i = 10 t e^(−5t) أمبير. جهد الملف v = L × di/dt (سرعة تغير التيار). نكتب التيار ومشتقته كدالتين، والجهد = L × المشتقة.
%en: A 100 millihenry coil carries a current i = 10 t e^(−5t) amps. The coil voltage v = L × di/dt (how fast the current changes). We write the current and its derivative as two functions, and the voltage = L × the derivative.
L = 0.1;
i = @(t) 10 * t .* exp(-5 * t);
di = @(t) 10 * exp(-5 * t) .* (1 - 5 * t);
v = @(t) L * di(t);
fprintf('voltage at t = 0 : %g V\n', v(0))
%check: abs(v(0) - 1) < 1e-12

%% Step 2: When is the current the biggest?
%ar: التيار أكبر ما يمكن عندما لا يتغير، أي di/dt = 0. الدالة fzero تجد الزمن الذي تساوي فيه di/dt صفرًا قرب التخمين 0.3. وعند هذا الزمن الجهد صفر.
%en: The current is the biggest when it does not change, that is di/dt = 0. The function fzero finds the time when di/dt equals zero near the guess 0.3. And at this time the voltage is zero.
t_max = fzero(di, 0.3);
fprintf('the current is biggest at t = %.3f s\n', t_max)
fprintf('the biggest current = %.4f A\n', i(t_max))
fprintf('the voltage at that time = %.4f V\n', v(t_max))
%check: abs(t_max - 0.2) < 1e-9 && abs(i(t_max) - 0.7358) < 1e-4 && abs(v(t_max)) < 1e-9

%% Step 3: Example 6.2, the stored energy
%ar: الملف يخزن طاقة في مجاله المغناطيسي: w = ½ × L × i². أكبر طاقة عند أكبر تيار.
%en: The coil stores energy in its magnetic field: w = ½ × L × i². The most energy is at the biggest current.
w = @(t) 0.5 * L * i(t) .^ 2;
w_max = w(t_max);
fprintf('the biggest energy = %.2f mJ\n', w_max * 1000)
%check: abs(w_max * 1000 - 27.07) < 0.01

%% Step 4: Storing and giving back
%ar: القدرة p = v × i. قبل 0.2 ثانية القدرة موجبة: الملف يخزن. بعدها سالبة: الملف يرجع الطاقة. نحسب المساحتين بالتكامل (integral). الاثنتان متساويتان بإشارتين متعاكستين.
%en: The power p = v × i. Before 0.2 seconds the power is positive: the coil stores. After that it is negative: the coil gives the energy back. We find the two areas with an integral. The two are equal with opposite signs.
p = @(t) v(t) .* i(t);
stored = integral(p, 0, 0.2);
returned = integral(p, 0.2, 20);
fprintf('energy stored = %.2f mJ\n', stored * 1000)
fprintf('energy returned = %.2f mJ\n', returned * 1000)
%check: abs(stored - w_max) < 1e-9 && abs(returned + w_max) < 1e-9

%%! Project idea: i, v and p together
%ar: مشروع: نرسم التيار والجهد والقدرة معًا. القدرة موجبة أثناء التخزين وسالبة أثناء الإرجاع، والمساحتان تحت المنحنى متساويتان.
%en: Project: we draw the current, the voltage and the power together. The power is positive while storing and negative while giving back, and the two areas under the curve are equal.
t = linspace(0, 1.2, 600);
plot(t, i(t), t, v(t), t, p(t))
grid on
xlabel('t (s)')
legend('i (A)', 'v (V)', 'p (W)')
title('Inductor: p > 0 while storing, p < 0 while returning')
