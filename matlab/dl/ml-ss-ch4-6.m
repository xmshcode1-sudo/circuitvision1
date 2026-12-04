% Signals & Systems — Frequency Response from the Equation
%title: Frequency Response from the Equation
%ar-title: الاستجابة الترددية من المعادلة
%lesson: ss-ch4-6
%course: signals-systems

%% Step 1: H(jω) from the coefficients
%ar: المعادلة y'' + 4y' + 3y = x' + 2x. نستبدل كل اشتقاق d/dt بـ jω فتصير الاستجابة الترددية H = (jω + 2) ÷ ((jω)² + 4jω + 3). الدالة polyval تحسب كثيرة الحدود عند قيمة مركبة. نرسم الحجم بالديسيبل.
b = [1 2];
a = [1 4 3];
w = logspace(-2, 2, 400);
s = 1j * w;
H = polyval(b, s) ./ polyval(a, s);
semilogx(w, 20 * log10(abs(H)))
grid on
xlabel('\omega (rad/s)')
ylabel('|H| (dB)')
title('H(j\omega) = (j\omega + 2) / ((j\omega + 1)(j\omega + 3))')

%% Step 2: Partial fractions with residue
%ar: الدالة residue(b, a) تفكك الكسر وتعطي البواقي r والأقطاب p: H = مجموع r ÷ (s − p). ومنها الاستجابة للدفعة h(t) = مجموع r × e^(p t). للمثال: النصف عند القطبين −1 و −3.
[r, p] = residue(b, a);
fprintf('pole %g: residue %g\n', [p.'; r.'])

%% Step 3: The response in time
%ar: نجمع الأسّيات: h(t) = 0.5 × e^(−t) + 0.5 × e^(−3t). نحسبها من البواقي والأقطاب ونقارن بالصيغة.
t = linspace(0, 5, 6);
h_calc = real(r.' * exp(p * t));
h_formula = 0.5 * exp(-t) + 0.5 * exp(-3 * t);
fprintf('the biggest error = %.2e\n', max(abs(h_calc - h_formula)))

%% Step 4: A discrete system with filter
%ar: المعادلة y[n] − ¾ y[n−1] + ⅛ y[n−2] = 2 x[n]. الدالة filter(2, [1 −3/4 1/8], x) تحلها. إذا كان الدخل دفعة فالخرج h[n]، ونقارنه بالقانون 4 × (½)^n − 2 × (¼)^n.
n = 0:20;
impulse_input = double(n == 0);
h = filter(2, [1 -3 / 4 1 / 8], impulse_input);
fprintf('the error of h = %.2e\n', max(abs(h - (4 * 0.5 .^ n - 2 * 0.25 .^ n))))

%% Step 5: The output for another input
%ar: إذا كان الدخل (¼)^n فالخرج بالقانون: 8 × (½)^n − 4 × (¼)^n − 2 × (n + 1) × (¼)^n. نقارن filter بالقانون.
y = filter(2, [1 -3 / 4 1 / 8], 0.25 .^ n);
y_law = 8 * 0.5 .^ n - 4 * 0.25 .^ n - 2 * (n + 1) .* 0.25 .^ n;
fprintf('the error of y = %.2e\n', max(abs(y - y_law)))

%%! Project idea: a Bode plot without toolboxes
%ar: مشروع: نرسم مخطط بود (الحجم بالديسيبل والطور) لأي نظام من معاملاته فقط. الحزمة Control فيها دالة bode لكن هذه تعمل في كل مكان، ونفهم ما يحدث داخلها.
w = logspace(-2, 3, 500);
H = polyval([1 2], 1j * w) ./ polyval([1 4 3], 1j * w);
figure
subplot(2, 1, 1)
semilogx(w, 20 * log10(abs(H)))
grid on
ylabel('dB')
title('A Bode plot')
subplot(2, 1, 2)
semilogx(w, angle(H) * 180 / pi)
grid on
ylabel('degrees')
xlabel('\omega (rad/s)')
