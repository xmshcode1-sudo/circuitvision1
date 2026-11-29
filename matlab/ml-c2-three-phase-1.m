% Circuits 2 — Balanced Three-Phase Voltages
%title: Balanced Three-Phase Voltages: Phase Sequence and Line Voltages
%ar-title: الجهود ثلاثية الطور المتزنة: تتابع الأطوار وجهود الخط
%lesson: c2-three-phase-1
%course: circuits-2

%% Phase sequence abc
%ar: جهود متزنة: ثلاثة جهود متساوية المقدار بينها 120°. في التتابع abc يتأخر b عن a بـ 120° ويتقدم c عنه بـ 120°. إذا كان Vb = 120∠−120° فالمرجع Va = 120∠0° و Vc = 120∠120°، ومجموعها صفر.
ang = @(z) angle(z)*180/pi;
Va = 120; Vb = 120*exp(-1j*2*pi/3); Vc = 120*exp(1j*2*pi/3);
fprintf('Va = %g at %g deg, Vb = %g at %g deg, Vc = %g at %g deg\n', abs(Va), ang(Va), abs(Vb), ang(Vb), abs(Vc), ang(Vc))
fprintf('Va + Vb + Vc = %.1e\n', abs(Va + Vb + Vc))
%check: abs(Va + Vb + Vc) < 1e-12 && abs(ang(Vb) + 120) < 1e-9 && abs(ang(Vc) - 120) < 1e-9

%% Line voltages
%ar: جهد الخط Vab = Va − Vb (بين طرفي طورين) مقداره √3 مرة جهد الطور، ويتقدم على Va بـ 30°. وكذلك Vbc و Vca.
Vab = Va - Vb; Vbc = Vb - Vc; Vca = Vc - Va;
fprintf('|Vab| = %.2f V at %.1f deg, |Vbc| = %.2f V at %.1f deg, |Vca| = %.2f V at %.1f deg\n', abs(Vab), ang(Vab), abs(Vbc), ang(Vbc), abs(Vca), ang(Vca))
fprintf('sqrt(3) x 120 = %.2f V\n', sqrt(3)*120)
%check: abs(abs(Vab) - sqrt(3)*120) < 1e-9 && abs(ang(Vab) - 30) < 1e-9 && abs(ang(Vbc) + 90) < 1e-9 && abs(ang(Vca) - 150) < 1e-9

%% Sequence acb
%ar: في التتابع acb يتبدل الترتيب: Vb = 120∠+120° و Vc = 120∠−120°، ومجموع الجهود ما زال صفرًا، لكن الاتجاه المعاكس يغيّر دوران المحرك.
Vb2 = 120*exp(1j*2*pi/3); Vc2 = 120*exp(-1j*2*pi/3);
fprintf('acb: Vb = %g at %g deg, Vc = %g at %g deg, sum = %.1e\n', abs(Vb2), ang(Vb2), abs(Vc2), ang(Vc2), abs(Va + Vb2 + Vc2))
%check: abs(Va + Vb2 + Vc2) < 1e-12 && abs(ang(Vb2) - 120) < 1e-9

%%! Project idea: three sinusoids whose sum is zero
%ar: مشروع: نرسم va و vb و vc وجمعها. في كل لحظة يساوي مجموع الجهود الثلاثة صفرًا، وهذا سبب أن تيار الحياد صفر في الحمل المتزن.
t = linspace(0, 2/60, 400); w = 2*pi*60;
va = 120*sqrt(2)*cos(w*t); vb = 120*sqrt(2)*cos(w*t - 2*pi/3); vc = 120*sqrt(2)*cos(w*t + 2*pi/3);
plot(t*1000, va, t*1000, vb, t*1000, vc, t*1000, va + vb + vc, 'k--'); grid on
xlabel('t (ms)'); ylabel('v (V)'); legend('v_a', 'v_b', 'v_c', 'sum'); title('Balanced three-phase voltages: the sum is zero at every instant')
