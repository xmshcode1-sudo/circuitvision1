% Circuits 2 — Two-Port, g Parameters in the s Domain
%title: Inverse Hybrid (g) Parameters of a T Network in the s Domain
%ar-title: المعاملات الهجينة العكسية g لشبكة T في مجال s
%lesson: c2-two-port-4
%course: circuits-2

%% Step 1: The z parameters in the s domain
%ar: شبكة T: ملف 1 هنري ومكثف 1 فاراد في الذراعين و 1 أوم في الفرع المشترك. في مجال s الملف 1 هنري يصير s، والمكثف 1 فاراد يصير 1 ÷ s. نكتب معاملات z كدوال في s.
z11 = @(s) s + 1;
z12 = @(s) 1 + 0 * s;
z21 = z12;
z22 = @(s) 1 ./ s + 1;
s0 = 2 + 3j;
fprintf('at s = 2 + 3j: z11 = %g + j%g\n', real(z11(s0)), imag(z11(s0)))

%% Step 2: The g parameters from z
%ar: المعاملات g معكوس h: g11 = 1 ÷ z11، و g12 = −z12 ÷ z11، و g21 = z21 ÷ z11، و g22 = (z11 z22 − z12 z21) ÷ z11.
g11 = @(s) 1 ./ z11(s);
g12 = @(s) -z12(s) ./ z11(s);
g21 = @(s) z21(s) ./ z11(s);
g22 = @(s) (z11(s) .* z22(s) - z12(s) .* z21(s)) ./ z11(s);
fprintf('at s = 2 + 3j: g11 = %.4f %+.4fj\n', real(g11(s0)), imag(g11(s0)))
fprintf('at s = 2 + 3j: g12 = %.4f %+.4fj\n', real(g12(s0)), imag(g12(s0)))
fprintf('at s = 2 + 3j: g22 = %.4f %+.4fj\n', real(g22(s0)), imag(g22(s0)))

%% Step 3: Compare with the closed forms
%ar: الصيغ المغلقة من الدرس: g11 = g21 = 1 ÷ (s + 1)، و g22 = (s² + s + 1) ÷ (s (s + 1)). نجرّبها على عدة نقاط مختلفة في مستوى s. الفرق شبه صفر.
s = [0.5, 1, 2, 1j, 3 + 4j, -0.2 + 1j];
g22_closed = @(s) (s .^ 2 + s + 1) ./ (s .* (s + 1));
difference22 = max(abs(g22(s) - g22_closed(s)));
difference11 = max(abs(g11(s) - 1 ./ (s + 1)));
fprintf('the difference of g22 = %.1e\n', difference22)
fprintf('the difference of g11 = %.1e\n', difference11)

%% Step 4: g21 on the frequency axis
%ar: على محور التردد s = jω، فـ g21 = 1 ÷ (1 + jω). عند ω = 1 المقدار 0.7071 والطور −45°. أي مرشح تمرير منخفض، تردد قطعه 1 راديان/ثانية.
w = 1;
fprintf('|g21(j1)| = %.4f\n', abs(g21(1j * w)))
fprintf('phase = %.1f degrees\n', angle(g21(1j * w)) * 180 / pi)

%%! Project idea: Bode size of g21 and g22
%ar: مشروع: نرسم |g21| و |g22| بالديسيبل. الأول يهبط بعد 1 راديان/ثانية بميل −20 ديسيبل لكل عقد. والثاني (معاوقة الخرج) يتصرف كمكثف عند التردد المنخفض وكملف عند العالي.
w_list = logspace(-2, 2, 400);
s_list = 1j * w_list;
semilogx(w_list, 20 * log10(abs(g21(s_list))), w_list, 20 * log10(abs(g22(s_list))))
grid on
xlabel('\omega (rad/s)')
ylabel('size (dB)')
legend('|g_{21}|', '|g_{22}|')
title('g parameters of the T network on the j\omega axis')
