% Signals & Systems — Processing Analog Signals Digitally
%title: Processing Analog Signals Digitally
%ar-title: معالجة الإشارات المستمرة رقميًا
%lesson: ss-ch7-4
%course: signals-systems

%% Step 1: Analog frequency to digital frequency
%ar: التردد الرقمي Ω = ω × T = 2π × f ÷ fs. إذا أردنا قطعًا عند 1 كيلو هرتز وأخذنا عينات بمعدل 8 كيلو هرتز فالتردد الرقمي Ωc = π ÷ 4.
%en: The digital frequency Ω = ω × T = 2π × f ÷ fs. If we want a cutoff at 1 kilohertz and we take samples at a rate of 8 kilohertz then the digital frequency Ωc = π ÷ 4.
fs = 8e3;
fc = 1e3;
Wc = 2 * pi * fc / fs;
fprintf('Omega_c = %.4f rad = pi / %g\n', Wc, pi / Wc)
%check: abs(Wc - pi / 4) < 1e-12

%% Step 2: A digital low-pass filter
%ar: نصمم مرشح FIR بقطع π ÷ 4 (ننحت المرشح المثالي بنافذة هامنج التي نكتبها بأنفسنا). ثم نمرر إشارة فيها 500 هرتز و 3 كيلو هرتز. المفروض أن يبقى 500 ويُحذف 3 كيلو.
%en: We design an FIR filter with a cutoff of π ÷ 4 (we cut the ideal filter with a Hamming window that we write ourselves). Then we pass a signal that has 500 hertz and 3 kilohertz. We should keep the 500 and remove the 3 kilohertz.
M = 30;
m = -M:M;
h = sin(Wc * m) ./ (pi * m);
h(m == 0) = Wc / pi;
h = h .* (0.54 - 0.46 * cos(2 * pi * (0:2 * M) / (2 * M)));
n = 0:399;
x = sin(2 * pi * 500 * n / fs) + sin(2 * pi * 3000 * n / fs);
y = filter(h, 1, x);
plot(n(200:300) / fs * 1e3, x(200:300), n(200:300) / fs * 1e3, y(200 + M:300 + M), 'LineWidth', 1.5)
grid on
xlabel('t (ms)')
legend('input: 500 Hz + 3 kHz', 'output (delay removed)')
title('A digital low-pass at 1 kHz, fs = 8 kHz')
rms_output = sqrt(mean(y(100:end) .^ 2));
fprintf('the output rms = %.3f (a pure 500 Hz sine has %.3f)\n', rms_output, 1 / sqrt(2))
%check: abs(rms_output - 0.704) < 0.01

%% Step 3: The digital differentiator of Example 7.2
%ar: المشتق الرقمي: hd[n] = (−1)^n ÷ (n × T) لـ n غير صفر، وصفر عند n = 0. استجابته الترددية تقترب من jΩ ÷ T أي مشتقة. نتحقق عند تردد منخفض Ω = 0.3.
%en: The digital differentiator: hd[n] = (−1)^n ÷ (n × T) for n not zero, and zero at n = 0. Its frequency response approaches jΩ ÷ T that is a derivative. We check at a low frequency Ω = 0.3.
T = 1;
nn = -400:400;
hd = ((-1) .^ nn) ./ (nn * T);
hd(nn == 0) = 0;
W = 0.3;
Hd = sum(hd .* exp(-1j * W * nn));
fprintf('Hd = %.4f %+.4fj\n', real(Hd), imag(Hd))
fprintf('the ideal jW/T = %+.4fj\n', W / T)
%check: abs(Hd - 1j * W / T) < 0.01

%%! Project idea: a block processor
%ar: مشروع: الأنظمة الحقيقية تعالج الصوت كتلة بعد كتلة. الدالة filter ترجع حالتها الداخلية لنكمل بها الكتلة التالية بلا انقطاع. نتأكد أن المعالجة بالكتل تساوي المعالجة دفعة واحدة.
%en: Project: real systems process sound block after block. The function filter returns its inside state so we continue with it in the next block without a break. We make sure that processing in blocks equals processing all at once.
block = 100;
y_blocks = [];
state = zeros(1, numel(h) - 1);
for k = 1:block:numel(x)
    [yk, state] = filter(h, 1, x(k:k + block - 1), state);
    y_blocks = [y_blocks, yk];
end
fprintf('processing in blocks equals processing at once: the biggest difference %.2e\n', max(abs(y_blocks - y)))
%check: max(abs(y_blocks - y)) < 1e-12
