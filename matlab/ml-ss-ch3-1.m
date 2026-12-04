% Signals & Systems — Fourier Series of a Pulse Train
%title: Fourier Series of a Pulse Train
%ar-title: متسلسلة فورييه لقطار النبضات
%lesson: ss-ch3-1
%course: signals-systems

%% Step 1: The coefficients by integration
%ar: كل إشارة دورية تُبنى من جيبيات. معامل كل جيبية ck = (1 ÷ T0) × تكامل x(t) × e^(−jkω0t) على دورة. النبضة سعتها 1 من −T إلى T. نختار T = 1 والدورة T0 = 4، ونحسب ck بـ integral لكل k.
%en: Every periodic signal is built from sinusoids. The coefficient of each sinusoid ck = (1 ÷ T0) × the integral of x(t) × e^(−jkω0t) over one period. The pulse has height 1 from −T to T. We choose T = 1 and the period T0 = 4, and find ck with integral for each k.
T = 1;
T0 = 4;
w0 = 2 * pi / T0;
k = -8:8;
c = zeros(size(k));
for m = 1:numel(k)
    c(m) = integral(@(t) exp(-1j * k(m) * w0 * t), -T, T) / T0;
end
fprintf('c0 = %.5f\n', real(c(k == 0)))
fprintf('c1 = %.5f\n', real(c(k == 1)))
fprintf('c3 = %.5f\n', real(c(k == 3)))
%check: abs(c(k == 0) - 0.5) < 1e-9 && abs(c(k == 1) - 0.31831) < 1e-5 && abs(c(k == 3) + 0.10610) < 1e-5

%% Step 2: Compare with the formula
%ar: القانون لهذه النبضة: ck = sin(k ω0 T) ÷ (k π) وc0 = 2T ÷ T0. نقارنه بالتكامل لكل k.
%en: The law for this pulse: ck = sin(k ω0 T) ÷ (k π) and c0 = 2T ÷ T0. We compare it with the integral for every k.
c_law = sin(k * w0 * T) ./ (k * pi);
c_law(k == 0) = 2 * T / T0;
fprintf('the biggest difference = %.2e\n', max(abs(c - c_law)))
%check: max(abs(c - c_law)) < 1e-9

%% Step 3: The line spectrum
%ar: نرسم ck مقابل k بـ stem. القيم حقيقية لأن الإشارة زوجية. الشكل شكل sinc، يصغر ويتأرجح.
%en: We draw ck against k with stem. The values are real because the signal is even. The shape is a sinc shape, it gets smaller and wiggles.
stem(k, real(c), 'filled')
grid on
xlabel('k')
ylabel('c_k')
title('Fourier coefficients of the pulse train (T = 1, T_0 = 4)')

%% Step 4: Rebuild the signal from N harmonics
%ar: نجمع الجيبيات من −N إلى N: x_N(t) = مجموع ck × e^(jkω0t). كلما زاد N اقترب الشكل من النبضة. لكن يبقى ارتفاع زائد قرب الحواف حوالي 9%. هذه ظاهرة جيبس.
%en: We add the sinusoids from −N to N: x_N(t) = the sum of ck × e^(jkω0t). The bigger N is, the closer the shape gets to the pulse. But an extra height of about 9% stays near the edges. This is the Gibbs phenomenon.
t = linspace(-4, 4, 4000);
figure
hold on
for N = [3 10 40]
    kk = -N:N;
    ck = sin(kk * w0 * T) ./ (kk * pi);
    ck(kk == 0) = 2 * T / T0;
    xN = real(ck * exp(1j * w0 * kk.' * t));
    plot(t, xN)
end
hold off
grid on
xlabel('t')
legend('N = 3', 'N = 10', 'N = 40')
title('Partial sums (the Gibbs phenomenon)')
fprintf('the overshoot with N = 40 is %.3f\n', max(xN) - 1)
%check: abs(max(xN) - 1 - 0.09) < 0.01

%%! Project idea: how many harmonics carry the power?
%ar: مشروع: قانون بارسفال: القدرة = مجموع |ck|². كم توافقية نحتاج لتحمل 95% من قدرة الإشارة؟ هذا السؤال هو تصميم عرض النطاق في الاتصالات.
%en: Project: Parseval's law: the power = the sum of |ck|². How many harmonics do we need to carry 95% of the signal power? This question is the design of the bandwidth in communications.
P = 2 * T / T0;
kk = -200:200;
ck = sin(kk * w0 * T) ./ (kk * pi);
ck(kk == 0) = 2 * T / T0;
needed = -1;
for N = 0:10
    PN = sum(abs(ck(abs(kk) <= N)) .^ 2);
    if PN >= 0.95 * P
        needed = N;
        fprintf('N = %d harmonics carry %.1f %% of the power\n', N, PN / P * 100)
        break
    end
end
%check: needed == 3
