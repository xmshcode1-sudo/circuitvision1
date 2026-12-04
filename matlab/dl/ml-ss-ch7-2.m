% Signals & Systems — The Zero-Order Hold
%title: The Zero-Order Hold
%ar-title: الإمساك من الرتبة الصفرية
%lesson: ss-ch7-2
%course: signals-systems

%% Step 1: The size of the hold response
%ar: المحوّل الرقمي-التناظري يمسك كل عينة ثابتة حتى العينة التالية. هذا الإمساك من الرتبة الصفرية. حجم استجابته |H0| = |2 sin(ωT ÷ 2) ÷ ω|. قرب التردد صفر يساوي T. وعند نصف تردد العيّنات يساوي 2T ÷ π، أي 0.637 من T.
T = 1e-3;
ws = 2 * pi / T;
H0 = @(w) abs(2 * sin(w * T / 2) ./ w);
fprintf('|H0| near 0 = %.6f ms\n', H0(1e-6) * 1e3)
fprintf('|H0| at ws/2 = %.6f ms (2T/pi = %.6f ms)\n', H0(ws / 2) * 1e3, 2 * T / pi * 1e3)

%% Step 2: Draw the response
%ar: نرسم |H0| ÷ T مقابل ω ÷ ωs. ينزل إلى 63.7% عند نصف تردد العيّنات (الخط الأحمر المتقطع). وأصفاره عند مضاعفات ωs.
w = linspace(1e-3, 3 * ws, 1000);
plot(w / ws, H0(w) / T)
grid on
xlabel('\omega / \omega_s')
ylabel('|H_0| / T')
title('The zero-order hold')
hold on
plot([0.5 0.5], [0 1], 'r--')
hold off

%% Step 3: The staircase
%ar: الأمر stairs يرسم الإشارة كما يخرجها المحوّل: كل عينة ثابتة حتى التالية. نقارنها بالإشارة الأصلية (100 هرتز).
f0 = 100;
n = 0:20;
xn = sin(2 * pi * f0 * n * T);
t = linspace(0, 20 * T, 1000);
figure
plot(t * 1e3, sin(2 * pi * f0 * t))
hold on
stairs(n * T * 1e3, xn, 'r')
hold off
grid on
xlabel('t (ms)')
legend('x(t)', 'the hold output')
title('A staircase recovery (100 Hz, T = 1 ms)')

%%! Project idea: fix the droop
%ar: مشروع: الإمساك يضعف الترددات العالية قليلًا. نضع بعده مرشحًا كسبه T ÷ |H0| ليعيد الاستجابة مسطحة. نحسب الكسب المطلوب بالديسيبل لعدة ترددات.
for f = [100 200 300 400 500]
    gain = T / H0(2 * pi * f);
    fprintf('f = %3d Hz: the hold loses %.2f dB -> the fix %+.2f dB\n', f, 20 * log10(H0(2 * pi * f) / T), 20 * log10(gain))
end
