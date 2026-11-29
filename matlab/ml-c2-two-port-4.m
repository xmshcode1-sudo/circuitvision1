% Circuits 2 — Inverse Hybrid (g) Parameters
%title: Inverse Hybrid (g) Parameters of a T Network in the s Domain
%ar-title: المعاملات الهجينة العكسية g لشبكة T في مجال s
%lesson: c2-two-port-4
%course: circuits-2

%% The g parameters from the z parameters
%ar: شبكة T: ملف 1 H ومكثف 1 F في الذراعين و 1 Ω في الفرع المشترك، فـ 1 H ← s و 1 F ← 1/s. من z نحصل على g: g11 = 1/z11 و g12 = −z12/z11 و g21 = z21/z11 و g22 = Δz/z11.
z11 = @(s) s + 1; z12 = @(s) 1 + 0*s; z21 = z12; z22 = @(s) 1./s + 1;
g11 = @(s) 1 ./ z11(s);
g12 = @(s) -z12(s) ./ z11(s);
g21 = @(s) z21(s) ./ z11(s);
g22 = @(s) (z11(s).*z22(s) - z12(s).*z21(s)) ./ z11(s);
s0 = 2 + 3j;
fprintf('at s = 2 + 3j: g11 = %.4f %+.4fj, g12 = %.4f %+.4fj, g22 = %.4f %+.4fj\n', real(g11(s0)), imag(g11(s0)), real(g12(s0)), imag(g12(s0)), real(g22(s0)), imag(g22(s0)))
%check: abs(g11(s0) - 1/(s0 + 1)) < 1e-12 && abs(g21(s0) - 1/(s0 + 1)) < 1e-12

%% Compare with the closed forms
%ar: الصيغ المغلقة من الدرس: g11 = g21 = 1/(s + 1) و g12 = −1/(s + 1) و g22 = (s² + s + 1)/(s(s + 1)). نقارنها بالحساب على مجموعة نقاط في مستوى s.
s = [0.5, 1, 2, 1j, 3 + 4j, -0.2 + 1j];
g22c = @(s) (s.^2 + s + 1) ./ (s .* (s + 1));
d = max(abs(g22(s) - g22c(s)));
fprintf('max |g22 - closed form| = %.1e, max |g11 - 1/(s+1)| = %.1e\n', d, max(abs(g11(s) - 1./(s + 1))))
%check: d < 1e-12 && max(abs(g12(s) + 1./(s + 1))) < 1e-12

%% Frequency response of g21
%ar: عند s = jω يصير g21 = 1/(1 + jω): مرشح تمرير منخفض بتردد قطع 1 rad/s، أي أن النسبة بين جهد المنفذ 2 وجهد المنفذ 1 عند فتح المنفذ 2 تنخفض 3 dB عند ω = 1.
w = 1;
fprintf('|g21(j1)| = %.4f, phase = %.1f deg\n', abs(g21(1j*w)), angle(g21(1j*w))*180/pi)
%check: abs(abs(g21(1j)) - 1/sqrt(2)) < 1e-12 && abs(angle(g21(1j))*180/pi + 45) < 1e-9

%%! Project idea: Bode magnitude of g21 and g22
%ar: مشروع: نرسم |g21(jω)| بالديسيبل و |g22(jω)|: الأول يهبط بعد 1 rad/s بميل −20 dB/dec، والثاني (معاوقة الخرج) يتغير بين سلوك مكثف في التردد المنخفض وملف في العالي.
w = logspace(-2, 2, 400); s = 1j*w;
semilogx(w, 20*log10(abs(g21(s))), w, 20*log10(abs(g22(s)))); grid on
xlabel('\omega (rad/s)'); ylabel('magnitude (dB)'); legend('|g_{21}|', '|g_{22}|'); title('g parameters of the T network on the j\omega axis')
