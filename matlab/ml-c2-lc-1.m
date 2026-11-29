% Circuits 2 — The Inductor
%title: The Inductor: Current, Voltage and Stored Energy (Examples 6.1 and 6.2)
%ar-title: الملف: التيار والجهد والطاقة المخزنة (مثالا 6.1 و 6.2)
%lesson: c2-lc-1
%course: circuits-2

%% Example 6.1
%ar: ملف 100 mH يمر فيه i = 10 t e^(−5t) A. التيار أقصى عندما di/dt = 0، والجهد v = L di/dt، وهو لا يكون أقصى عند أقصى تيار.
L = 0.1;
i  = @(t) 10*t.*exp(-5*t);
di = @(t) 10*exp(-5*t).*(1 - 5*t);
v  = @(t) L*di(t);
tm = fzero(di, 0.3);
fprintf('i is maximum at t = %.3f s, i = %.4f A, v(0+) = %g V, v(tm) = %.4f V\n', tm, i(tm), v(0), v(tm))
%check: abs(tm - 0.2) < 1e-6 && abs(i(tm) - 2*exp(-1)) < 1e-9 && abs(v(0) - 1) < 1e-12 && abs(v(tm)) < 1e-6

%% Example 6.2
%ar: الطاقة المخزنة القصوى ½L i² عند أقصى تيار. القدرة p = v i موجبة قبل 0.2 s (تخزين) وسالبة بعدها (استرجاع)، والتكاملان متساويان بإشارتين متعاكستين.
w = @(t) 0.5*L*i(t).^2;
p = @(t) v(t).*i(t);
Wmax = w(tm);
E1 = integral(p, 0, 0.2); E2 = integral(p, 0.2, 20);
fprintf('Wmax = %.2f mJ, energy stored = %.2f mJ, energy returned = %.2f mJ\n', Wmax*1e3, E1*1e3, E2*1e3)
%check: abs(Wmax - 0.2*exp(-2)) < 1e-9 && abs(E1 - Wmax) < 1e-8 && abs(E2 + Wmax) < 1e-8

%%! Project idea: plot i, v and p together
%ar: مشروع: نرسم i و v و p معًا. القدرة موجبة أثناء التخزين وسالبة أثناء الاسترجاع، والمساحتان تحت المنحنى متساويتان.
t = linspace(0, 1.2, 600);
plot(t, i(t), t, v(t), t, p(t)); grid on
xlabel('t (s)'); legend('i (A)', 'v (V)', 'p (W)'); title('Inductor: p > 0 while storing, p < 0 while returning')
