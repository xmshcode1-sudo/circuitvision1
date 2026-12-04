% Circuits 2 — Bode Plots
%title: Bode Plots: Standard Form, Asymptotes and Phase (Examples 1 and 2)
%ar-title: مخططات بود: الصيغة القياسية والخطوط التقريبية والطور (مثالان)
%lesson: c2-frequency-2
%course: circuits-2

%% Step 1: Example 1, the standard form
%ar: مخطط بود يرسم المقدار بالديسيبل مقابل التردد. نكتب H بالصيغة القياسية: H = 200 jω ÷ ((jω + 2)(jω + 10)) = 10 jω ÷ ((1 + jω ÷ 2)(1 + jω ÷ 10)). الثابت 10 يساوي 20 dB.
%en: A Bode plot draws the size in decibels against frequency. We write H in the standard form: H = 200 jω ÷ ((jω + 2)(jω + 10)) = 10 jω ÷ ((1 + jω ÷ 2)(1 + jω ÷ 10)). The constant 10 equals 20 dB.
w = logspace(-2, 3, 501);
H_original = 200 * 1j * w ./ ((1j * w + 2) .* (1j * w + 10));
H_standard = 10 * 1j * w ./ ((1 + 1j * w / 2) .* (1 + 1j * w / 10));
to_dB = @(h) 20 * log10(abs(h));
fprintf('the two forms differ by %g\n', max(abs(H_original - H_standard)))
fprintf('the constant 10 = %.1f dB\n', to_dB(10))
%check: max(abs(H_original - H_standard)) < 1e-9 && abs(to_dB(10) - 20) < 1e-12

%% Step 2: The slopes
%ar: الصفر عند الأصل يعطي ميل +20 dB لكل عقد (عقد = عشرة أضعاف التردد). وكل قطب يغيّر الميل بمقدار −20 بعد تردده 2 ثم 10. فالميل: +20 ثم 0 ثم −20. نقيس الميل بين نقطتين في ثلاث مناطق.
%en: The zero at the origin gives a slope of +20 dB per decade (a decade is ten times the frequency). Each pole changes the slope by −20 after its frequency 2 then 10. So the slope: +20 then 0 then −20. We measure the slope between two points in three regions.
H = @(x) 200 * 1j * x ./ ((1j * x + 2) .* (1j * x + 10));
slope = @(a, b) (to_dB(H(b)) - to_dB(H(a))) / log10(b / a);
fprintf('below 2 : %.1f dB per decade\n', slope(0.01, 0.1))
fprintf('between 2 and 10 : %.1f dB per decade\n', slope(3.5, 6))
fprintf('above 10 : %.1f dB per decade\n', slope(300, 3000))
%check: abs(slope(0.01, 0.1) - 20) < 0.1 && abs(slope(3.5, 6)) < 1 && abs(slope(300, 3000) + 20) < 0.1

%% Step 3: Example 2, another standard form
%ar: H = (jω + 10) ÷ (jω (jω + 5)²) = 0.4 (1 + jω ÷ 10) ÷ (jω (1 + jω ÷ 5)²). الثابت 0.4 يساوي −7.96 dB. الميل يبدأ −20 (بسبب jω في المقام)، ثم −60 بعد 5 (قطب مكرر)، ثم −40 بعد 10 (صفر).
%en: H = (jω + 10) ÷ (jω (jω + 5)²) = 0.4 (1 + jω ÷ 10) ÷ (jω (1 + jω ÷ 5)²). The constant 0.4 equals −7.96 dB. The slope starts at −20 (because of jω in the bottom), then −60 after 5 (a double pole), then −40 after 10 (a zero).
H2 = @(x) (1j * x + 10) ./ (1j * x .* (1j * x + 5) .^ 2);
H2_standard = @(x) 0.4 * (1 + 1j * x / 10) ./ (1j * x .* (1 + 1j * x / 5) .^ 2);
fprintf('the constant 0.4 = %.2f dB\n', to_dB(0.4))
fprintf('the two forms differ by %g\n', max(abs(H2(w) - H2_standard(w))))
%check: abs(to_dB(0.4) + 7.96) < 0.005 && max(abs(H2(w) - H2_standard(w))) < 1e-9

%% Step 4: The slopes at the two ends
%ar: نقيس الميل عند التردد المنخفض جدًا وعند التردد العالي جدًا. المنخفض −20، والعالي −40 (مقام من الدرجة 3 وبسط من الدرجة 1، أي −2 × 20).
%en: We measure the slope at a very low frequency and at a very high frequency. The low one is −20, and the high one is −40 (the bottom is degree 3 and the top is degree 1, that is −2 × 20).
low_slope = to_dB(H2(0.002)) - to_dB(H2(0.0002));
high_slope = to_dB(H2(5000)) - to_dB(H2(500));
fprintf('slope at very low frequency = %.1f dB per decade\n', low_slope)
fprintf('slope at very high frequency = %.1f dB per decade\n', high_slope)
%check: abs(low_slope + 20) < 0.1 && abs(high_slope + 40) < 0.1

%%! Project idea: the real curve and the straight lines
%ar: مشروع: نرسم المنحنى الحقيقي للمثال الأول ومعه الخطوط المستقيمة التقريبية. أكبر فرق بينهما عند الترددين 2 و 10، وهو حوالي 3 dB. وتحته مخطط الطور.
%en: Project: we draw the real curve of the first example with the straight-line approximation. The biggest difference between them is at the frequencies 2 and 10, about 3 dB. And below it the phase plot.
straight = 20 + 20 * log10(w) - 20 * log10(max(1, w / 2)) - 20 * log10(max(1, w / 10));
subplot(2, 1, 1)
semilogx(w, to_dB(H_original), w, straight, '--')
grid on
ylabel('|H| (dB)')
legend('exact', 'straight lines')
title('Bode plot of 200 j\omega / ((j\omega + 2)(j\omega + 10))')
subplot(2, 1, 2)
semilogx(w, angle(H_original) * 180 / pi)
grid on
xlabel('\omega (rad/s)')
ylabel('phase (degrees)')
