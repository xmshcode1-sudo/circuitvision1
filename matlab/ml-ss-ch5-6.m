% Signals & Systems — Initial Conditions
%title: Initial Conditions: Zero-Input and Zero-State
%ar-title: الشروط الابتدائية: الدخل الصفري والحالة الصفرية
%lesson: ss-ch5-6
%course: signals-systems

%% Step 1: Solve with ode45
%ar: المعادلة y'' + 3y' + 2y = 2 (دخل خطوة) والشروط الابتدائية y(0) = 3 و y'(0) = −5. الدالة ode45 تحتاج معادلات من الرتبة الأولى فقط، فنجعل y1 = y و y2 = y'. القانون: y = 1 − e^(−t) + 3 e^(−2t).
%en: The equation y'' + 3y' + 2y = 2 (a step input) and the starting conditions y(0) = 3 and y'(0) = −5. The function ode45 needs first-order equations only, so we let y1 = y and y2 = y'. The law: y = 1 − e^(−t) + 3 e^(−2t).
f = @(t, y) [y(2); 2 - 3 * y(2) - 2 * y(1)];
[t, Y] = ode45(f, [0 6], [3; -5]);
by_law = 1 - exp(-t) + 3 * exp(-2 * t);
fprintf('the biggest error against the law: %.2e\n', max(abs(Y(:, 1) - by_law)))
%check: max(abs(Y(:, 1) - by_law)) < 1e-3

%% Step 2: Split the answer in two
%ar: الجواب كله = جزء من الشروط الابتدائية وحدها + جزء من الدخل وحده. الدخل الصفري: نفس المعادلة بلا دخل ومع الشروط الابتدائية. الحالة الصفرية: الدخل مع شروط ابتدائية صفر. مجموعهما هو الحل الكامل.
%en: The whole answer = a part from the starting conditions alone + a part from the input alone. Zero-input: the same equation with no input and with the starting conditions. Zero-state: the input with zero starting conditions. Their sum is the full solution.
[t1, Y_zi] = ode45(@(t, y) [y(2); -3 * y(2) - 2 * y(1)], t, [3; -5]);
[t2, Y_zs] = ode45(f, t, [0; 0]);
plot(t, Y_zi(:, 1), t, Y_zs(:, 1), t, Y_zi(:, 1) + Y_zs(:, 1), t, by_law, 'k--')
grid on
xlabel('t')
legend('zero-input e^{-t} + 2e^{-2t}', 'zero-state 1 - 2e^{-t} + e^{-2t}', 'sum', 'law')
title('y = zero-input + zero-state')
fprintf('the biggest |zi + zs - y| = %.2e\n', max(abs(Y_zi(:, 1) + Y_zs(:, 1) - by_law)))
%check: max(abs(Y_zi(:, 1) + Y_zs(:, 1) - by_law)) < 1e-3

%% Step 3: The same with residue
%ar: بلابلاس: Y = 2 ÷ (s (s + 1)(s + 2)) + (3s + 4) ÷ ((s + 1)(s + 2)). نجمع الاثنين في كسر واحد (نضرب كثيرات الحدود بـ conv) ونستعمل residue. النتيجة: 1 ÷ s − 1 ÷ (s + 1) + 3 ÷ (s + 2).
%en: With Laplace: Y = 2 ÷ (s (s + 1)(s + 2)) + (3s + 4) ÷ ((s + 1)(s + 2)). We put the two in one fraction (we multiply polynomials with conv) and use residue. The result: 1 ÷ s − 1 ÷ (s + 1) + 3 ÷ (s + 2).
top = conv([3 4], [1 0]) + [0 0 2];
bottom = conv([1 0], [1 3 2]);
[r, p] = residue(top, bottom);
fprintf('%+.4f / (s - (%g))\n', [r.'; p.'])
%check: abs(r(abs(p + 2) < 1e-9) - 3) < 1e-9 && abs(r(abs(p + 1) < 1e-9) + 1) < 1e-9 && abs(r(abs(p) < 1e-9) - 1) < 1e-9

%%! Project idea: an RC circuit with a charged capacitor
%ar: مشروع: مكثف مشحون في البداية بـ 5 فولت، ومصدر 10 فولت يتصل عند t = 0. نستعمل نفس الفكرة: جزء من الشحنة الأولى + جزء من المصدر. نرسم الجهد والجزأين.
%en: Project: a capacitor charged at the start to 5 volts, and a 10 volt source connected at t = 0. We use the same idea: a part from the first charge + a part from the source. We draw the voltage and the two parts.
RC = 1e-3;
v0 = 5;
Vs = 10;
t = linspace(0, 5e-3, 400);
v_zi = v0 * exp(-t / RC);
v_zs = Vs * (1 - exp(-t / RC));
figure
plot(t * 1e3, v_zi, t * 1e3, v_zs, t * 1e3, v_zi + v_zs)
grid on
xlabel('t (ms)')
ylabel('v_C (V)')
legend('zero-input', 'zero-state', 'total', 'Location', 'east')
title('An RC circuit with an initial charge')
%check: abs(v_zi(1) + v_zs(1) - 5) < 1e-12 && abs(v_zi(end) + v_zs(end) - 10) < 0.1
