% Signals & Systems — The Sampling Theorem
%title: The Sampling Theorem
%ar-title: نظرية أخذ العيّنات
%lesson: ss-ch7-1
%course: signals-systems

%% Step 1: The numbers of the example
%ar: إشارة صوتية أعلى تردد فيها fM = 4 كيلو هرتز. معدل نايكويست = 2 × fM = 8 كيلو هرتز، أي أقل معدل لأخذ العيّنات. إذا أخذنا عيّنات بمعدل fs = 10 كيلو هرتز فقطع مرشح الاسترجاع يجب أن يقع بين fM و fs − fM، أي بين 4 و 6.
%en: An audio signal whose highest frequency is fM = 4 kilohertz. The Nyquist rate = 2 × fM = 8 kilohertz, that is the lowest rate for taking samples. If we take samples at the rate fs = 10 kilohertz then the cutoff of the recovery filter must be between fM and fs − fM, that is between 4 and 6.
fM = 4e3;
fs = 10e3;
nyquist = 2 * fM;
fprintf('the Nyquist rate = %g kHz\n', nyquist / 1e3)
fprintf('the cutoff must be between %g and %g kHz\n', fM / 1e3, (fs - fM) / 1e3)
%check: nyquist == 8000 && fs - fM == 6000

%% Step 2: Recovery with sinc
%ar: الاسترجاع المثالي: x(t) = مجموع x[n] × sinc((t − nT) ÷ T). الدالة sinc موجودة في حزمة إضافية، فنكتبها بأنفسنا مع حالة الصفر. نسترجع جيبية 3 كيلو هرتز من عينات بمعدل 10 كيلو هرتز.
%en: Ideal recovery: x(t) = the sum of x[n] × sinc((t − nT) ÷ T). The function sinc is in an extra package, so we write it ourselves with the case of zero. We recover a 3 kilohertz sinusoid from samples at a rate of 10 kilohertz.
my_sinc = @(x) (x == 0) + sin(pi * x) ./ (pi * x + (x == 0));
f0 = 3e3;
T = 1 / fs;
n = 0:99;
xn = cos(2 * pi * f0 * n * T);
t = linspace(20 * T, 60 * T, 800);
recovered = zeros(size(t));
for k = 1:numel(n)
    recovered = recovered + xn(k) * my_sinc((t - n(k) * T) / T);
end
plot(t * 1e3, cos(2 * pi * f0 * t), t * 1e3, recovered, '--')
hold on
stem(n(21:61) * T * 1e3, xn(21:61), 'filled')
hold off
grid on
xlabel('t (ms)')
legend('original', 'recovered', 'samples')
title('3 kHz sampled at 10 kHz, then recovered with sinc')
error_middle = max(abs(recovered - cos(2 * pi * f0 * t)));
fprintf('the biggest error in the middle = %.3f\n', error_middle)
%check: error_middle < 0.05

%% Step 3: Too slow, it fails
%ar: نفس الجيبية 3 كيلو هرتز بعيّنات 4 كيلو هرتز فقط (أقل من 6). العيّنات تنطبق تمامًا على جيبية 1 كيلو هرتز. فالاسترجاع يعطي الإشارة الخطأ. هذا هو التداخل الطيفي.
%en: The same 3 kilohertz sinusoid with samples of only 4 kilohertz (less than 6). The samples match exactly a 1 kilohertz sinusoid. So the recovery gives the wrong signal. This is aliasing.
fs2 = 4e3;
n = 0:20;
tt = n / fs2;
same = max(abs(cos(2 * pi * 3e3 * tt) - cos(2 * pi * 1e3 * tt))) < 1e-9;
fprintf('the samples of 3 kHz and of 1 kHz at 4 kHz are identical: %d\n', same)
%check: same

%%! Project idea: choose the sampling rate
%ar: مشروع: نعطي أعلى تردد في الإشارة وعرض المنطقة الانتقالية للمرشح، فنحسب أقل معدل عملي: fs ≥ 2 × fM + عرض الانتقال. نجرب على الصوت (20 كيلو هرتز) وتخطيط القلب (150 هرتز).
%en: Project: we give the highest frequency in the signal and the width of the transition region of the filter, and we find the lowest practical rate: fs ≥ 2 × fM + the transition width. We try it on audio (20 kilohertz) and a heart recording (150 hertz).
top = [20e3, 150];
transition = [2.05e3, 50];
for k = 1:2
    fprintf('fM = %6g Hz, transition %5g Hz -> fs >= %g Hz\n', top(k), transition(k), 2 * top(k) + transition(k))
end
%check: 2 * top(1) + transition(1) == 42050 && 2 * top(2) + transition(2) == 350
