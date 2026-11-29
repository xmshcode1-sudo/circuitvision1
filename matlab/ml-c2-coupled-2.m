% Circuits 2 — Coupling Coefficient and Energy in Coupled Coils
%title: The Coupling Coefficient k and the Stored Energy (Example 13-3)
%ar-title: معامل الاقتران k والطاقة المخزنة (مثال 13-3)
%lesson: c2-coupled-2
%course: circuits-2

%% Coupling coefficient
%ar: M = k √(L1 L2) فمعامل الاقتران k = M/√(L1 L2) بين 0 و 1. هنا L1 = 5 H و L2 = 4 H و M = 2.5 H، فالاقتران قوي.
L1 = 5; L2 = 4; M = 2.5;
k = M / sqrt(L1*L2);
fprintf('k = %.3f\n', k)
%check: abs(k - 0.559) < 5e-4 && k >= 0 && k <= 1

%% Phasor currents at w = 4 rad/s
%ar: الدائرة: 10 Ω و ملف L1 مع مصدر 60 cos(4t + 30°)، وملف L2 مع مكثف 1/16 F. عند ω = 4 تصير المعاوقات j20 و j16 و j10 و −j4. نحل KVL للحلقتين بمصفوفة.
w = 4; Vs = 60*exp(1j*30*pi/180);
A = [10 + 1j*w*L1, 1j*w*M; 1j*w*M, 1j*w*L2 - 1j*16/w];
I = A \ [Vs; 0];
fprintf('I1 = %.3f at %.1f deg A, I2 = %.3f at %.1f deg A\n', abs(I(1)), angle(I(1))*180/pi, abs(I(2)), angle(I(2))*180/pi)
%check: abs(abs(I(1)) - 3.905) < 5e-3 && abs(angle(I(1))*180/pi + 19.4) < 0.1 && abs(abs(I(2)) - 3.254) < 5e-3 && abs(angle(I(2))*180/pi - 160.6) < 0.1

%% Energy at t = 1 s
%ar: نحوّل الفازورات إلى دوال زمنية i = Re(I e^(jωt)) ونعوّض t = 1 s (الزاوية 229.2°) في w = ½L1 i1² + ½L2 i2² + M i1 i2.
t = 1;
i1 = real(I(1)*exp(1j*w*t)); i2 = real(I(2)*exp(1j*w*t));
W = 0.5*L1*i1^2 + 0.5*L2*i2^2 + M*i1*i2;
fprintf('i1 = %.3f A, i2 = %.3f A, w = %.2f J\n', i1, i2, W)
%check: abs(i1 + 3.389) < 2e-3 && abs(i2 - 2.824) < 2e-3 && abs(W - 20.73) < 0.02

%%! Project idea: the stored energy is never negative when k <= 1
%ar: مشروع: نرسم الطاقة w(t) خلال دورتين. لأن k ≤ 1 تبقى w ≥ 0 دائمًا. جرّب M أكبر من 4.47 H (k > 1) لترى طاقة سالبة غير ممكنة فيزيائيًا.
tt = linspace(0, 4*pi/w, 400);
a = real(I(1)*exp(1j*w*tt)); c = real(I(2)*exp(1j*w*tt));
Wt = 0.5*L1*a.^2 + 0.5*L2*c.^2 + M*a.*c;
plot(tt, Wt); grid on; xlabel('t (s)'); ylabel('w (J)'); title('Energy stored in the coupled coils, k = 0.56')
fprintf('minimum stored energy = %.4f J\n', min(Wt))
