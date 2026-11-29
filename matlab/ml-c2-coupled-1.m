% Circuits 2 — Mutual Inductance and the Dot Convention
%title: Mutual Inductance, the Dot Convention and Two Coupled Loops (Example 13-1)
%ar-title: المحاثة المتبادلة واصطلاح النقطة وحلقتان مقترنتان (مثال 13-1)
%lesson: c2-coupled-1
%course: circuits-2

%% Series connection: aiding and opposing
%ar: ملفان L1 = 5 H و L2 = 4 H و M = 2.5 H على التوالي. إذا دخل التيار من النقطتين معًا فالمحاثة L1 + L2 + 2M، وإذا دخل من نقطة وخرج من الأخرى فهي L1 + L2 − 2M.
L1 = 5; L2 = 4; M = 2.5;
Laid = L1 + L2 + 2*M; Lopp = L1 + L2 - 2*M;
fprintf('aiding: L = %g H, opposing: L = %g H\n', Laid, Lopp)
%check: Laid == 14 && Lopp == 4

%% Example 13-1
%ar: مصدر 12∠0° V مع −j4 Ω و j5 Ω، والملف الثاني j6 Ω مع حمل 12 Ω، والتقارن j3 Ω. KVL للحلقتين: j I1 − j3 I2 = 12 و −j3 I1 + (12 + j6) I2 = 0، نكتبهما مصفوفة ونحل بـ A\b.
A = [1j, -3j; -3j, 12 + 6j]; b = [12; 0];
I = A \ b;
fprintf('I1 = %.2f at %.2f deg A, I2 = %.2f at %.2f deg A\n', abs(I(1)), angle(I(1))*180/pi, abs(I(2)), angle(I(2))*180/pi)
%check: abs(abs(I(2)) - 2.91) < 0.01 && abs(angle(I(2))*180/pi - 14.04) < 0.01 && abs(abs(I(1)) - 13.02) < 0.02 && abs(angle(I(1))*180/pi + 49.4) < 0.05

%% Check with the lecture's shortcut
%ar: من المعادلة الثانية I1 = (2 − j4) I2، وبالتعويض (4 − j) I2 = 12. نتحقق أن الحل المصفوفي يطابق هذه الخطوات.
I2 = 12 / (4 - 1j); I1 = (2 - 4j) * I2;
fprintf('shortcut: I2 = %.4f %+.4fj, I1 = %.4f %+.4fj, difference = %.1e\n', real(I2), imag(I2), real(I1), imag(I1), norm([I1; I2] - I))
%check: norm([I1; I2] - I) < 1e-12

%%! Project idea: how the coupling M changes the currents
%ar: مشروع: نغيّر التقارن jωM من 0 إلى 5 Ω ونرسم |I1| و |I2|. بلا تقارن لا يوجد تيار في الحلقة الثانية، وكلما زاد التقارن زاد.
Mx = linspace(0, 5, 101); I1m = zeros(size(Mx)); I2m = I1m;
for k = 1:numel(Mx)
    s = [1j, -1j*Mx(k); -1j*Mx(k), 12 + 6j] \ [12; 0];
    I1m(k) = abs(s(1)); I2m(k) = abs(s(2));
end
plot(Mx, I1m, Mx, I2m); grid on
xlabel('\omega M (\Omega)'); ylabel('|I| (A)'); legend('|I_1|', '|I_2|'); title('Mutual coupling moves current into the second loop')
