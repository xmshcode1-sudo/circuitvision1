% Circuits 2 — Bode Plots
%title: Bode Plots: Standard Form, Asymptotes and Phase (Examples 1 and 2)
%ar-title: مخططات بود: الصيغة القياسية والخطوط التقريبية والطور (مثالان)
%lesson: c2-frequency-2
%course: circuits-2

%% Example 1: standard form
%ar: H = 200 jω/((jω + 2)(jω + 10)) = 10 jω/((1 + jω/2)(1 + jω/10)). الثابت 10 يعطي 20 dB، والصفر عند الأصل +20 dB/dec، وقطبان عند 2 و 10 يغيّران الميل.
w = logspace(-2, 3, 501);
H1 = 200*1j*w ./ ((1j*w + 2).*(1j*w + 10));
H1s = 10*1j*w ./ ((1 + 1j*w/2).*(1 + 1j*w/10));
dB = @(h) 20*log10(abs(h));
fprintf('difference between the two forms = %.1e, constant = %.1f dB\n', max(abs(H1 - H1s)), dB(10))
%check: max(abs(H1 - H1s)) < 1e-9 && abs(dB(10) - 20) < 1e-12

%% Example 1: the slopes
%ar: عند التردد المنخفض الميل +20 dB/dec، وبين 2 و 10 يسطح (صفر)، وبعد 10 يصير −20 dB/dec. نقيس الميل رقميًا في ثلاث مناطق.
H = @(x) 200*1j*x ./ ((1j*x + 2).*(1j*x + 10));
sl = @(a, b) (dB(H(b)) - dB(H(a))) / log10(b/a);
fprintf('slope below 2: %.1f, between 2 and 10: %.1f, above 10: %.1f dB/dec\n', sl(0.01, 0.1), sl(3.5, 6), sl(300, 3000))
%check: abs(sl(0.01, 0.1) - 20) < 0.1 && abs(sl(300, 3000) + 20) < 0.5 && abs(sl(3.5, 6)) < 4

%% Example 2: another standard form
%ar: H = (jω + 10)/(jω (jω + 5)²) = 0.4 (1 + jω/10)/(jω (1 + jω/5)²). الثابت 0.4 هو −7.96 dB، والميل يبدأ −20 ثم −60 بعد 5 ثم −40 بعد 10.
H2 = @(x) (1j*x + 10) ./ (1j*x .* (1j*x + 5).^2);
H2s = @(x) 0.4*(1 + 1j*x/10) ./ (1j*x .* (1 + 1j*x/5).^2);
fprintf('constant = %.2f dB, forms differ by %.1e; slopes: %.1f (low), %.1f (high) dB/dec\n', dB(0.4), max(abs(H2(w) - H2s(w))), dB(H2(0.002)) - dB(H2(0.0002)), dB(H2(5000)) - dB(H2(500)))
%check: abs(dB(0.4) + 7.96) < 5e-3 && max(abs(H2(w) - H2s(w))) < 1e-9 && abs((dB(H2(0.002)) - dB(H2(0.0002))) + 20) < 0.1 && abs((dB(H2(5000)) - dB(H2(500))) + 40) < 0.5

%%! Project idea: the real curve against the straight-line asymptotes
%ar: مشروع: نرسم المنحنى الحقيقي لمثال 1 مع الخطوط التقريبية. الفرق الأكبر عند الترددين الركنيين (حوالي 3 dB) ونراه بالعين.
asym = 20 + 20*log10(w) - 20*log10(max(1, w/2)) - 20*log10(max(1, w/10));
subplot(2, 1, 1); semilogx(w, dB(H1), w, asym, '--'); grid on; ylabel('|H| (dB)'); legend('exact', 'asymptotes'); title('Bode plot of 200 j\omega / ((j\omega + 2)(j\omega + 10))')
subplot(2, 1, 2); semilogx(w, angle(H1)*180/pi); grid on; xlabel('\omega (rad/s)'); ylabel('phase (deg)');
