% Circuits 2 — Transfer Function and the Decibel Scale
%title: The Transfer Function, Poles and Zeros, and the Decibel (Examples 1 to 3)
%ar-title: دالة النقل والأقطاب والأصفار والديسيبل (ثلاثة أمثلة)
%lesson: c2-frequency-1
%course: circuits-2

%% Example 1: the RC low-pass
%ar: دائرة RC والخرج على المكثف: H(ω) = 1/(1 + jωRC). عند ω = 0 تساوي 1 بطور صفر، وعند ω0 = 1/RC مقدارها 1/√2 وطورها −45°، وعند ما لا نهاية صفر بطور −90°.
R = 1e3; C = 1e-6; w0 = 1/(R*C);
H = @(w) 1 ./ (1 + 1j*w*R*C);
ang = @(z) angle(z)*180/pi;
fprintf('H(0) = %g, |H(w0)| = %.4f at %.1f deg, |H(100 w0)| = %.4f at %.1f deg\n', abs(H(0)), abs(H(w0)), ang(H(w0)), abs(H(100*w0)), ang(H(100*w0)))
%check: abs(H(0) - 1) < 1e-12 && abs(abs(H(w0)) - 1/sqrt(2)) < 1e-12 && abs(ang(H(w0)) + 45) < 1e-9 && abs(H(1e6*w0)) < 1e-5

%% Example 2: zeros and poles
%ar: H = j0.5ω(4 + j2ω)/(1 + j2ω + (jω)²) بتعويض s = jω تصير H(s) = s(s + 2)/(s² + 2s + 1). الأصفار جذور البسط والأقطاب جذور المقام.
num = [1 2 0]; den = [1 2 1];
z = roots(num); p = roots(den);
fprintf('zeros: %s\npoles: %s\n', mat2str(sort(z)', 4), mat2str(sort(p)', 4))
%check: abs(sort(z)' - [-2 0]) < 1e-9 && abs(p' + [1 1]) < 1e-6

%% Example 3: decibels
%ar: الديسيبل للجهد 20 log10 ولنسبة القدرة 10 log10: نسبة جهد 10 تساوي 20 dB، ونسبة قدرة 2 تساوي 3.01 dB، ونسبة جهد 0.5 تساوي −6.02 dB.
dbv = @(r) 20*log10(r); dbp = @(r) 10*log10(r);
fprintf('voltage ratio 10 = %.2f dB, power ratio 2 = %.2f dB, voltage ratio 0.5 = %.2f dB\n', dbv(10), dbp(2), dbv(0.5))
%check: abs(dbv(10) - 20) < 1e-12 && abs(dbp(2) - 3.01) < 5e-3 && abs(dbv(0.5) + 6.02) < 5e-3

%%! Project idea: the magnitude of H in dB
%ar: مشروع: نرسم |H| بالديسيبل بمحور تردد لوغاريتمي. عند ω0 ينخفض 3 dB ثم يهبط 20 dB لكل عقد.
w = logspace(1, 5, 400);
semilogx(w, 20*log10(abs(H(w))), w0, 20*log10(abs(H(w0))), 'o'); grid on
xlabel('\omega (rad/s)'); ylabel('|H| (dB)'); title('RC low-pass: -3 dB at \omega_0 = 1/RC, then -20 dB per decade')
