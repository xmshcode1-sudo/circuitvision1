% Circuits 2 — Series and Parallel Resonance
%title: Series and Parallel Resonance: omega0, Q, Bandwidth and Power (Examples 1 and 2)
%ar-title: الرنين على التوالي وعلى التوازي: ω0 و Q وعرض النطاق والقدرة (مثالان)
%lesson: c2-frequency-3
%course: circuits-2

%% Example 1: series RLC
%ar: R = 2 Ω و L = 1 mH و C = 0.4 µF ومصدر 20 sin ωt. ω0 = 1/√(LC) و Q = ω0 L/R و B = R/L. عند الرنين التيار 20/R = 10 A، وعند تردد نصف القدرة 10/√2.
R = 2; L = 1e-3; C = 0.4e-6; Vm = 20;
w0 = 1/sqrt(L*C); Q = w0*L/R; B = R/L;
I = @(w) Vm ./ abs(R + 1j*(w*L - 1./(w*C)));
w1 = -B/2 + sqrt((B/2)^2 + w0^2); w2 = B/2 + sqrt((B/2)^2 + w0^2);
fprintf('w0 = %g krad/s, Q = %g, B = %g krad/s\nI(w0) = %.3f A, I(w1) = %.3f A, I(w2) = %.3f A, w2 - w1 = %.1f rad/s\n', w0/1e3, Q, B/1e3, I(w0), I(w1), I(w2), w2 - w1)
%check: abs(w0 - 50e3) < 1e-6 && abs(Q - 25) < 1e-9 && abs(B - 2e3) < 1e-9 && abs(I(w0) - 10) < 1e-9 && abs(I(w1) - 10/sqrt(2)) < 1e-9 && abs(I(w2) - 10/sqrt(2)) < 1e-9 && abs((w2 - w1) - B) < 1e-6

%% Example 2: parallel RLC
%ar: R = 8 kΩ و L = 0.2 mH و C = 8 µF ومصدر تيار يعطي جهدًا عظمًا 10 V عند الرنين. ω0 = 25 krad/s و Q = R/(ω0 L) = 1600 و B = ω0/Q، والقدرة عند الرنين Vm²/(2R) = 6.25 mW وعند تردد النصف 3.125 mW.
R = 8e3; L = 0.2e-3; C = 8e-6; Im = 10 / R;
w0 = 1/sqrt(L*C); Q = R/(w0*L); B = w0/Q;
Z = @(w) 1 ./ (1/R + 1j*(w*C - 1./(w*L)));
P = @(w) 0.5 * (Im*abs(Z(w))).^2 / R;
w1 = -B/2 + sqrt((B/2)^2 + w0^2); w2 = B/2 + sqrt((B/2)^2 + w0^2);
fprintf('w0 = %g krad/s, Q = %g, B = %g rad/s\nP(w0) = %.3f mW, P(w1) = %.3f mW, P(w2) = %.3f mW\n', w0/1e3, Q, B, P(w0)*1e3, P(w1)*1e3, P(w2)*1e3)
%check: abs(w0 - 25e3) < 1e-6 && abs(Q - 1600) < 1e-6 && abs(B - 15.625) < 1e-9 && abs(P(w0) - 6.25e-3) < 1e-9 && abs(P(w1) - 3.125e-3) < 1e-9 && abs(P(w2) - 3.125e-3) < 1e-9

%%! Project idea: the resonance curve for different resistors
%ar: مشروع: نرسم تيار الدائرة التوالي للمقاومات 2 و 5 و 10 Ω: كلما قلّت R زاد Q وضاقت القمة وارتفعت، وعرض النطاق B = R/L يتناسب مع R.
L = 1e-3; C = 0.4e-6; w0 = 1/sqrt(L*C); w = linspace(0.8*w0, 1.2*w0, 800); hold on
for Rk = [2 5 10], plot(w/1e3, 20 ./ abs(Rk + 1j*(w*L - 1./(w*C)))); end
hold off; grid on
xlabel('\omega (krad/s)'); ylabel('|I| (A)'); legend('R = 2 \Omega (Q = 25)', 'R = 5 \Omega (Q = 10)', 'R = 10 \Omega (Q = 5)'); title('Series RLC: a larger R gives a lower Q and a wider band')
