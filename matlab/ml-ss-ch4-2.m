% Signals & Systems — Line Spectra
%title: Periodic Signals Have Line Spectra
%ar-title: الإشارات الدورية لها طيف خطوط
%lesson: ss-ch4-2
%course: signals-systems

%% Step 1: A cosine has two lines
%ar: الجيبية cos ω0 t طيفها خطان فقط عند +ω0 و −ω0. نأخذ عشر ثوان من جيبية 5 هرتز (عدد صحيح من الدورات) ونحسب fft. نقسم على عدد النقاط، فنرى خطين ارتفاع كل منهما 0.5 والباقي صفر.
%en: The sinusoid cos ω0 t has only two lines in its spectrum at +ω0 and −ω0. We take ten seconds of a 5 hertz sinusoid (a whole number of periods) and find fft. We divide by the number of points, and we see two lines each of height 0.5 and the rest zero.
fs = 100;
t = 0:1 / fs:10 - 1 / fs;
f0 = 5;
x = cos(2 * pi * f0 * t);
X = fftshift(fft(x)) / numel(x);
f = (-numel(x) / 2:numel(x) / 2 - 1) * fs / numel(x);
[~, order] = sort(abs(X), 'descend');
fprintf('the two biggest lines: f = %g Hz and %g Hz, height %.3f each\n', f(order(1)), f(order(2)), abs(X(order(1))))
stem(f, abs(X), '.')
grid on
xlim([-10 10])
xlabel('f (Hz)')
ylabel('|X| / N')
title('cos(2\pi 5 t): two lines at \pm 5 Hz')
%check: abs(abs(f(order(1))) - 5) < 1e-9 && abs(abs(X(order(1))) - 0.5) < 1e-9

%% Step 2: An impulse train
%ar: قطار الدفعات نقربه بنبضات ضيقة جدًا مساحة كل منها 1. معاملات فورييه كلها تساوي 1 ÷ T0 تقريبًا. لذلك طيفه هو أيضًا قطار دفعات.
%en: An impulse train we approximate with very narrow pulses, each of area 1. The Fourier coefficients are all about 1 ÷ T0. So its spectrum is also an impulse train.
T0 = 2;
epsilon = 1e-3;
for k = [0 1 5 20]
    ck = integral(@(t) exp(-1j * k * 2 * pi / T0 * t) / epsilon, -epsilon / 2, epsilon / 2) / T0;
    fprintf('k = %2d: ck = %.5f (1 / T0 = %g)\n', k, real(ck), 1 / T0)
end
%check: abs(integral(@(t) exp(-1j * 5 * 2 * pi / T0 * t) / epsilon, -epsilon / 2, epsilon / 2) / T0 - 0.5) < 1e-3

%%! Project idea: find the notes of a chord
%ar: مشروع ممتع: الوتر الموسيقي مجموع جيبيات. الدالة fft تكشف ترددات النغمات. هنا ثلاث نغمات (دو، مي، صول) والبرنامج يجدها بقمم الطيف.
%en: A fun project: a musical chord is a sum of sinusoids. The function fft shows the frequencies of the notes. Here three notes (C, E, G) and the program finds them from the peaks of the spectrum.
fs = 8000;
t = 0:1 / fs:1 - 1 / fs;
chord = sin(2 * pi * 261.6 * t) + sin(2 * pi * 329.6 * t) + sin(2 * pi * 392.0 * t);
C = abs(fft(chord));
fr = (0:numel(t) - 1) * fs / numel(t);
C = C(fr < 1000);
fr = fr(fr < 1000);
[~, order] = sort(C, 'descend');
found = sort(fr(order(1:3)));
fprintf('the notes are found at %g, %g, %g Hz\n', found)
figure
plot(fr, C / max(C))
grid on
xlabel('f (Hz)')
title('The spectrum of a C-major chord')
xlim([200 450])
%check: max(abs(found - [262 330 392])) <= 1
