% Signals & Systems — The Z-Transform and ROC
%title: The Z-Transform and Its ROC
%ar-title: تحويل Z ومنطقة التقارب
%lesson: ss-ch6-1
%course: signals-systems

%% Step 1: A finite sequence
%ar: تحويل Z هو المجموع X(z) = مجموع x[n] × z^(−n). المتتابعة x = {1, 2, 5, 7, 0, 1} والقيمة 5 عند n = 0، أي n من −2 إلى 3. نحسب X عند نقطة z مركبة ونقارن بالصيغة z² + 2z + 5 + 7 ÷ z + z^(−3).
%en: The Z-transform is the sum X(z) = the sum of x[n] × z^(−n). The sequence x = {1, 2, 5, 7, 0, 1} and the value 5 is at n = 0, that is n from −2 to 3. We find X at a complex point z and compare with the formula z² + 2z + 5 + 7 ÷ z + z^(−3).
x = [1 2 5 7 0 1];
n = -2:3;
z = 1.3 * exp(1j * 0.7);
X = sum(x .* z .^ (-n));
X_formula = z ^ 2 + 2 * z + 5 + 7 / z + z ^ (-3);
fprintf('X(z) = %.6f %+.6fj\n', real(X), imag(X))
fprintf('formula = %.6f %+.6fj\n', real(X_formula), imag(X_formula))
%check: abs(X - X_formula) < 1e-9

%% Step 2: A two-sided sequence
%ar: المتتابعة a^n للـ n ≥ 0 ناقص b^n للـ n سالب، مع a = 0.5 و b = 2. منطقة التقارب حلقة: 0.5 أصغر من |z| أصغر من 2. نجمع عددًا كبيرًا من الحدود عند z داخل الحلقة ونقارن بـ 1 ÷ (1 − a ÷ z) + 1 ÷ (1 − b ÷ z).
%en: The sequence a^n for n ≥ 0 minus b^n for negative n, with a = 0.5 and b = 2. The region of convergence is a ring: 0.5 is less than |z| is less than 2. We add a large number of terms at a z inside the ring and compare with 1 ÷ (1 − a ÷ z) + 1 ÷ (1 − b ÷ z).
a = 0.5;
b = 2;
z = 1.2 * exp(1j * 0.3);
n1 = 0:300;
n2 = -300:-1;
S = sum(a .^ n1 .* z .^ (-n1)) - sum(b .^ n2 .* z .^ (-n2));
S_formula = 1 / (1 - a / z) + 1 / (1 - b / z);
fprintf('the sum = %.8f %+.8fj\n', real(S), imag(S))
fprintf('formula = %.8f %+.8fj\n', real(S_formula), imag(S_formula))
%check: abs(S - S_formula) < 1e-9

%% Step 3: Draw the ring
%ar: نرسم الدائرتين |z| = 0.5 و |z| = 2 ونظلل الحلقة بينهما. ونضع القطبين عند a و b. وندائرة الوحدة بخط متقطع.
%en: We draw the two circles |z| = 0.5 and |z| = 2 and shade the ring between them. And we put the two poles at a and b. And the unit circle with a dashed line.
th = linspace(0, 2 * pi, 400);
fill([2 * cos(th), 0.5 * cos(fliplr(th))], [2 * sin(th), 0.5 * sin(fliplr(th))], [0.85 0.93 1], 'EdgeColor', 'none')
hold on
plot(cos(th), sin(th), 'k--')
plot([a b], [0 0], 'rx', 'MarkerSize', 12, 'LineWidth', 2)
hold off
axis equal
grid on
xlabel('Re\{z\}')
ylabel('Im\{z\}')
title('The region 0.5 < |z| < 2 (the unit circle is dashed)')

%%! Project idea: the DTFT is X(z) on the unit circle
%ar: مشروع: إذا كانت دائرة الوحدة داخل منطقة التقارب فقيم X(z) عليها هي الاستجابة الترددية (DTFT). نحسب |X| على الدائرة من نفس الصيغة ونرسمها.
%en: Project: if the unit circle is inside the region of convergence then the values of X(z) on it are the frequency response (the DTFT). We find |X| on the circle from the same formula and draw it.
w = linspace(-pi, pi, 600);
zz = exp(1j * w);
Xw = 1 ./ (1 - a ./ zz) + 1 ./ (1 - b ./ zz);
figure
plot(w / pi, abs(Xw))
grid on
xlabel('\omega / \pi')
ylabel('|X(e^{j\omega})|')
title('X(z) on the circle |z| = 1')
%check: all(isfinite(Xw))
