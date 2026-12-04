% Signals & Systems — The DTFS with fft
%title: The DTFS with fft
%ar-title: متسلسلة فورييه المتقطعة بالدالة fft
%lesson: ss-ch3-3
%course: signals-systems

%% Step 1: fft gives the coefficients
%ar: معاملات متسلسلة فورييه المتقطعة: ak = (1 ÷ N) × مجموع x[n] × e^(−jk(2π ÷ N)n) على دورة من n = 0 إلى N − 1. هذا بالضبط fft(x) ÷ N. المهم أن نرتب x بادئين من n = 0.
%ar: المثال: N = 6، و x[−1] = 2 و x[0] = 1 و x[1] = 2 والباقي صفر. القيمة x[−1] هي نفسها x[5] لأن الإشارة دورية.
%en: The coefficients of the discrete Fourier series: ak = (1 ÷ N) × the sum of x[n] × e^(−jk(2π ÷ N)n) over one period from n = 0 to N − 1. This is exactly fft(x) ÷ N. The important thing is to arrange x starting from n = 0.
%en: The example: N = 6, and x[−1] = 2, x[0] = 1, x[1] = 2 and the rest zero. The value x[−1] is the same as x[5] because the signal is periodic.
x = [1 2 0 0 0 2];
N = 6;
k = 0:N - 1;
a = fft(x) / N;
fprintf('a_%d = %8.4f %+8.4fj\n', [k; real(a); imag(a)])
%check: abs(a(1) - 5 / 6) < 1e-9 && abs(a(4) + 0.5) < 1e-9

%% Step 2: Compare with the formula
%ar: القانون لهذا المثال: ak = 1/6 + (2/3) × cos(k π ÷ 3). نقارن.
%en: The law for this example: ak = 1/6 + (2/3) × cos(k π ÷ 3). We compare.
a_law = 1 / 6 + (2 / 3) * cos(k * pi / 3);
fprintf('the biggest difference = %.2e\n', max(abs(a - a_law)))
%check: max(abs(a - a_law)) < 1e-12

%% Step 3: Example 2, sin(6πn ÷ 5)
%ar: N = 5. المعاملات غير الصفرية عند k = 2 و k = 3 فقط (k = 3 هو نفسه k = −2). قيمتاهما j × 0.5 و −j × 0.5.
%en: N = 5. The coefficients that are not zero are at k = 2 and k = 3 only (k = 3 is the same as k = −2). Their values are j × 0.5 and −j × 0.5.
n = 0:4;
x2 = sin(6 * pi * n / 5);
a2 = fft(x2) / 5;
fprintf('a_%d = %7.4f %+7.4fj\n', [0:4; real(a2); imag(a2)])
%check: abs(a2(3) - 0.5j) < 1e-9 && abs(a2(4) + 0.5j) < 1e-9 && abs(a2(1)) < 1e-9

%% Step 3b: Draw the spectrum
%ar: abs(a2) هي أحجام المعاملات. نرسمها مقابل k بـ stem لأن الطيف متقطع. نرى معاملين فقط، حجم كل منهما 0.5.
%en: abs(a2) are the sizes of the coefficients. We draw them against k with stem because the spectrum is discrete. We see only two coefficients, the size of each one is 0.5.
stem(0:4, abs(a2), 'filled')
grid on
xlabel('k')
ylabel('|a_k|')
title('The discrete Fourier series of sin(6\pi n/5), N = 5')

%%! Project idea: build the signal back with ifft
%ar: مشروع: الإشارة x[n] = مجموع ak × e^(jk(2π ÷ N)n) هي ifft(a) × N. نكتب المعاملات بأنفسنا ونرجع للإشارة، ثم نتحقق أنها تساوي الصيغة المعروفة.
%en: Project: the signal x[n] = the sum of ak × e^(jk(2π ÷ N)n) is ifft(a) × N. We write the coefficients ourselves and go back to the signal, then we check that it equals the known formula.
N = 16;
a3 = zeros(1, N);
a3(1) = 1;
a3(2) = 3 / 2 - 1j / 2;
a3(N) = 3 / 2 + 1j / 2;
a3(3) = 1j / 2;
a3(N - 1) = -1j / 2;
x3 = real(ifft(a3) * N);
n = 0:N - 1;
formula = 1 + sin(2 * pi * n / N) + 3 * cos(2 * pi * n / N) + cos(4 * pi * n / N + pi / 2);
fprintf('the biggest error = %.2e\n', max(abs(x3 - formula)))
%check: max(abs(x3 - formula)) < 1e-9
