% Signals & Systems — Step Response and Correlation
%title: Step Response and Correlation
%ar-title: استجابة الخطوة والارتباط
%lesson: ss-ch2-5
%course: signals-systems

%% Step 1: The step response
%ar: استجابة الخطوة s(t) هي التكامل الجاري للاستجابة h. بالأرقام: cumsum(h) × dt. للاستجابة h = e^(−2t) القانون: s = (1 − e^(−2t)) ÷ 2.
%en: The step response s(t) is the running integral of the response h. With numbers: cumsum(h) × dt. For the response h = e^(−2t) the law: s = (1 − e^(−2t)) ÷ 2.
dt = 1e-3;
t = 0:dt:4;
h = exp(-2 * t);
s = cumsum(h) * dt;
by_law = (1 - exp(-2 * t)) / 2;
fprintf('the biggest error = %.4f\n', max(abs(s - by_law)))
%check: max(abs(s - by_law)) < 0.01

%% Step 2: Autocorrelation
%ar: الارتباط الذاتي R(τ) هو التفاف الإشارة مع نفسها معكوسة. العكس بـ fliplr. للإشارة 2 e^(−3t) القانون: R = (4 ÷ 6) × e^(−3|τ|). وقيمته عند صفر هي الطاقة.
%en: The autocorrelation R(τ) is the convolution of the signal with itself reversed. The reverse is with fliplr. For the signal 2 e^(−3t) the law: R = (4 ÷ 6) × e^(−3|τ|). And its value at zero is the energy.
x = 2 * exp(-3 * t);
R = conv(x, fliplr(x)) * dt;
tau = (-(numel(t) - 1):(numel(t) - 1)) * dt;
R_law = (4 / 6) * exp(-3 * abs(tau));
center = numel(t);
fprintf('R(0) = %.4f (the energy = %.4f)\n', R(center), 4 / 6)
fprintf('the biggest error = %.4f\n', max(abs(R - R_law)))
plot(tau, R, tau, R_law, '--')
grid on
xlabel('\tau')
legend('numerical', '0.67 e^{-3|\tau|}')
title('Autocorrelation')
%check: abs(R(center) - 4 / 6) < 0.01 && max(abs(R - R_law)) < 0.01

%% Step 3: Cross-correlation finds a delay
%ar: الإشارة y هي x نفسها متأخرة 1.5 ثانية. قمة الارتباط المتبادل تقع عند زمن التأخير. هذا مبدأ الرادار وقياس المسافة بالصدى.
%en: The signal y is the same x delayed by 1.5 seconds. The peak of the cross-correlation is at the delay time. This is the principle of radar and measuring distance with an echo.
t = -1:dt:5;
x_pulse = double(t >= 0 & t < 1);
y_pulse = double(t >= 1.5 & t < 2.5);
Rxy = conv(y_pulse, fliplr(x_pulse)) * dt;
lag = (-(numel(t) - 1):(numel(t) - 1)) * dt;
[peak, place] = max(Rxy);
fprintf('the peak %.3f is at a lag of %.3f s\n', peak, lag(place))
%check: abs(peak - 1) < 0.01 && abs(lag(place) - 1.5) < 0.01

%%! Project idea: a sonar distance meter
%ar: مشروع: نرسل نبضة صوت ونستقبل صداها مع ضوضاء. نجد التأخير من قمة الارتباط. المسافة = سرعة الصوت 343 × التأخير ÷ 2 (ذهاب وإياب).
%en: Project: we send a sound pulse and receive its echo with noise. We find the delay from the peak of the correlation. The distance = the speed of sound 343 × the delay ÷ 2 (there and back).
rng(5);
fs_rate = 10e3;
tt = 0:1 / fs_rate:0.1;
sent = sin(2 * pi * 2e3 * tt(1:50));
true_delay = 0.0234;
received = zeros(size(tt));
start = round(true_delay * fs_rate);
received(start + 1:start + 50) = 0.4 * sent;
received = received + 0.1 * randn(size(tt));
c = conv(received, fliplr(sent));
[~, best] = max(c);
estimated = (best - 50) / fs_rate;
fprintf('estimated delay %.4f s -> distance %.2f m (true %.2f m)\n', estimated, 343 * estimated / 2, 343 * true_delay / 2)
%check: abs(estimated - true_delay) < 0.001
