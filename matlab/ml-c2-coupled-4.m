% Circuits 2 — Ideal Transformers
%title: Ideal Transformers: Turns Ratio, Reflected Impedance and Matching (Examples 13.7 and 13.8)
%ar-title: المحول المثالي: نسبة اللفات والمعاوقة المنعكسة والمطابقة (مثالا 13.7 و 13.8)
%lesson: c2-coupled-4
%course: circuits-2

%% Example 13.7
%ar: محول مثالي 2400/120 V و 9.6 kVA، والثانوي 50 لفة. n = V2/V1 فهو خافض، و N1 = N2/n، وتياراهما I1 = S/V1 و I2 = S/V2، ويتحقق I1/I2 = n.
V1 = 2400; V2 = 120; S = 9600; N2 = 50;
n = V2 / V1; N1 = N2 / n; I1 = S / V1; I2 = S / V2;
fprintf('n = %g, N1 = %g turns, I1 = %g A, I2 = %g A, I1/I2 = %g\n', n, N1, I1, I2, I1/I2)
%check: abs(n - 0.05) < 1e-12 && abs(N1 - 1000) < 1e-9 && I1 == 4 && I2 == 80 && abs(I1/I2 - n) < 1e-12

%% Example 13.8
%ar: مصدر 120∠0° V rms ثم 4 Ω و −j6 Ω، ومحول 1:2، وحمل 20 Ω. نعكس الحمل إلى الابتدائي Zin = ZL/n² = 5 Ω ثم نحسب تيار المصدر وجهد الحمل والقدرة المركبة.
Vs = 120; n = 2; ZL = 20;
Zin = ZL / n^2;
I1 = Vs / (4 - 6j + Zin);
V1 = Zin * I1; Vo = n * V1;
Ssrc = Vs * conj(I1);
fprintf('Zin = %g ohm, I1 = %.2f at %.2f deg A, |Vo| = %.1f V\nS = %.1f %+.1fj VA (%.0f at %.2f deg)\n', Zin, abs(I1), angle(I1)*180/pi, abs(Vo), real(Ssrc), imag(Ssrc), abs(Ssrc), angle(Ssrc)*180/pi)
%check: Zin == 5 && abs(abs(I1) - 11.09) < 0.01 && abs(angle(I1)*180/pi - 33.69) < 0.01 && abs(abs(Vo) - 110.9) < 0.1 && abs(abs(Ssrc) - 1331) < 1

%% Power balance
%ar: المحول المثالي لا يستهلك قدرة: القدرة الداخلة إلى الابتدائي V1 I1* تساوي القدرة في الحمل |Vo|²/ZL، والمقاومة 4 Ω تستهلك |I1|² × 4.
Pin = real(V1 * conj(I1)); Pload = abs(Vo)^2 / ZL; P4 = abs(I1)^2 * 4;
fprintf('into the primary: %.2f W, in the load: %.2f W, in the 4 ohm resistor: %.2f W, source: %.2f W\n', Pin, Pload, P4, real(Ssrc))
%check: abs(Pin - Pload) < 1e-9 && abs(Pin + P4 - real(Ssrc)) < 1e-9

%%! Project idea: choose the turns ratio for maximum power
%ar: مشروع: مكبر صوت 8 Ω على مصدر مقاومته الداخلية 800 Ω. المحول يغيّر ما يراه المصدر ZL/n²، وأكبر قدرة عندما يساوي 800 Ω أي n = 0.1.
Rs = 800; RL = 8; Vg = 10;
nn = linspace(0.02, 0.4, 400);
Pn = (Vg ./ (Rs + RL./nn.^2)).^2 .* (RL./nn.^2);
[Pm, k] = max(Pn);
plot(nn, Pn*1000); grid on; hold on; plot(nn(k), Pm*1000, 'o'); hold off
xlabel('turns ratio n'); ylabel('power in the load (mW)'); title('Maximum power when n^2 = R_L / R_s')
fprintf('best n = %.3f, power = %.2f mW\n', nn(k), Pm*1000)
%check: abs(nn(k) - 0.1) < 0.002
