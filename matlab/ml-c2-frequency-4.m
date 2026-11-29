% Circuits 2 — Passive Filters
%title: Passive Filters: Cutoff Frequency and Component Values (Examples 1 and 2)
%ar-title: المرشحات الخاملة: تردد القطع وقيم العناصر (مثالان)
%lesson: c2-frequency-4
%course: circuits-2

%% Example 1: an LC-R low-pass filter
%ar: ملف L ثم R ∥ C والخرج على R: R = 2 kΩ و L = 2 H و C = 2 µF. H(s) = R/(s² RLC + sL + R)، و H(0) = 1 وH(∞) = 0 فهو تمرير منخفض. تردد القطع حيث |H|² = ½ نجده بـ fzero.
R = 2e3; L = 2; C = 2e-6;
H = @(w) R ./ (R - w.^2*R*L*C + 1j*w*L);
wc = fzero(@(w) abs(H(w))^2 - 0.5, 700);
fprintf('H(0) = %g, |H(1e6)| = %.2e, cutoff wc = %.1f rad/s (%.1f Hz)\n', abs(H(0)), abs(H(1e6)), wc, wc/(2*pi))
%check: abs(H(0) - 1) < 1e-12 && abs(H(1e6)) < 1e-6 && abs(wc - 742) < 1

%% The polynomial form of the cutoff
%ar: بتربيع الشرط نحصل على 16 ωc⁴ − 7 ωc² − 1 = 0 بوحدة krad/s، فنحلها كمعادلة في ωc² (جذرها الموجب 0.5509) ونقارن بـ fzero.
r = roots([16 -7 -1]); wc2 = max(r(r > 0));
fprintf('wc^2 = %.4f (krad/s)^2, wc = %.1f rad/s\n', wc2, 1000*sqrt(wc2))
%check: abs(wc2 - 0.5509) < 1e-4 && abs(1000*sqrt(wc2) - wc) < 0.1

%% Example 2: a series RLC band-stop filter
%ar: مرشح إيقاف نطاق (RLC توالي والخرج على L و C) يحجب 200 Hz بعرض نطاق 100 Hz و R = 150 Ω. B = 2π·100 = R/L فنجد L، ثم ω0 = 2π·200 و C = 1/(ω0² L).
R = 150; B = 2*pi*100; w0 = 2*pi*200;
L = R / B; C = 1 / (w0^2 * L);
Hs = @(w) (1 - w.^2*L*C) ./ (1 - w.^2*L*C + 1j*w*R*C);
fprintf('L = %.4f H, C = %.3f uF, |H(w0)| = %.1e, |H(0)| = %g\n', L, C*1e6, abs(Hs(w0)), abs(Hs(0)))
%check: abs(L - 0.2387) < 5e-5 && abs(C*1e6 - 2.653) < 5e-4 && abs(Hs(w0)) < 1e-12 && abs(abs(Hs(0)) - 1) < 1e-12

%%! Project idea: plot the notch
%ar: مشروع: نرسم |H| بين 50 و 500 Hz: يمر كل شيء تقريبًا، ويُحجب 200 Hz، وعند تردد نصف القدرة |H| = 0.707 على جانبي النطاق.
f = linspace(50, 500, 800);
plot(f, abs(Hs(2*pi*f))); grid on; hold on; plot([150 250], 0.707*[1 1], 'o'); hold off
xlabel('f (Hz)'); ylabel('|H|'); title('Band-stop filter: it rejects 200 Hz')
