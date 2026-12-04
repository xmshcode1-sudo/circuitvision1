% Signals & Systems — Downsampling and Upsampling
%title: Downsampling and Upsampling
%ar-title: التخفيض والرفع في معدل العيّنات
%lesson: ss-ch7-5
%course: signals-systems

%% Step 1: The biggest decimation factor
%ar: الإشارة طيفها صفر عند ω بين 2π ÷ 9 و π، أي أعلى تردد فيها ωM = 2π ÷ 9. حتى لا يحدث تداخل بعد التخفيض بمعامل N نحتاج 2π ÷ N ≥ 2 ωM، أي N ≤ 4.5. وأكبر عدد صحيح هو 4.
%en: The signal's spectrum is zero at ω between 2π ÷ 9 and π, that is its highest frequency is ωM = 2π ÷ 9. So that no aliasing happens after decimation by a factor N we need 2π ÷ N ≥ 2 ωM, that is N ≤ 4.5. And the biggest whole number is 4.
wM = 2 * pi / 9;
Nmax = floor(pi / wM);
fprintf('N <= %.2f -> the biggest N = %d\n', pi / wM, Nmax)
%check: Nmax == 4

%% Step 2: Decimation stretches the spectrum by N
%ar: نبني إشارة طيفها محدود عند 2π ÷ 9 (دالة sinc). نحسب طيفها قبل وبعد أخذ كل عينة رابعة x[4n]. الطيف يتمدد أربع مرات، فتصير حافته 8π ÷ 9، ويبقى بلا تداخل.
%en: We build a signal whose spectrum is limited at 2π ÷ 9 (a sinc function). We find its spectrum before and after taking every fourth sample x[4n]. The spectrum stretches four times, so its edge becomes 8π ÷ 9, and stays with no aliasing.
n = -400:400;
x = (wM / pi) * ((n == 0) + sin(wM * n) ./ (wM * n + (n == 0)) .* (n ~= 0));
w = linspace(-pi, pi, 801);
X = abs(exp(-1j * w.' * n) * x.');
x_down = x(mod(n, 4) == 0);
n_down = n(mod(n, 4) == 0) / 4;
X_down = abs(exp(-1j * w.' * n_down) * x_down.');
subplot(2, 1, 1)
plot(w / pi, X)
grid on
title('X(e^{j\omega}): the edge 2\pi/9')
subplot(2, 1, 2)
plot(w / pi, X_down)
grid on
title('after x[4n]: the edge 8\pi/9, no overlap')
xlabel('\omega / \pi')
edge = max(w(X_down > 0.5 * max(X_down)));
fprintf('the band edge after decimation by 4: %.3f pi (expected 8/9 = %.3f)\n', edge / pi, 8 / 9)
%check: abs(edge / pi - 8 / 9) < 0.01

%% Step 3: Up by 2 then down by 9
%ar: لتخفيض بمعامل غير صحيح 9 ÷ 2 نرفع أولًا بمعامل 2 (نضع صفرًا بين العينات ثم نرشح)، ثم نخفض بمعامل 9. الحافة تنتقل من 2π ÷ 9 إلى (2 ÷ 9) × (9 ÷ 2) = 1، أي π تمامًا.
%en: For a non-whole decimation by 9 ÷ 2 we first raise by a factor of 2 (we put a zero between the samples then filter), then we lower by a factor of 9. The edge moves from 2π ÷ 9 to (2 ÷ 9) × (9 ÷ 2) = 1, that is exactly π.
net_factor = 9 / 2;
new_edge = (2 / 9) * net_factor;
fprintf('the net factor 9/2 = %.1f -> the edge moves from 2pi/9 to %.3f pi\n', net_factor, new_edge)
%check: abs(new_edge - 1) < 1e-12

%%! Project idea: changing the sampling rate of audio
%ar: مشروع: تحويل تسجيل من 48 كيلو هرتز إلى 44.1 كيلو هرتز هو رفع بمعامل 147 ثم خفض بمعامل 160 مع مرشح بينهما. الدالة rat تعطي العاملين من النسبة. وهذه أول خطوة في أي محوّل معدل.
%en: Project: converting a recording from 48 kilohertz to 44.1 kilohertz is raising by a factor of 147 then lowering by a factor of 160 with a filter between them. The function rat gives the two factors from the ratio. And this is the first step in any rate converter.
[p, q] = rat(44100 / 48000);
fprintf('48 kHz -> 44.1 kHz: up by %d, down by %d\n', p, q)
%check: p == 147 && q == 160
