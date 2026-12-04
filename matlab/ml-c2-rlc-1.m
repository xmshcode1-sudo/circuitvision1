% Circuits 2 — The Characteristic Equation of Parallel RLC
%title: The Characteristic Equation of the Parallel RLC Circuit and the Type of Response
%ar-title: المعادلة المميزة لدائرة RLC المتوازية ونوع الاستجابة
%lesson: c2-rlc-1
%course: circuits-2

%% Step 1: Two numbers decide everything
%ar: دائرة RLC متوازية لها رقمان: α = 1 ÷ (2 R C) و ω0² = 1 ÷ (L C). المثال: R = 200 أوم و L = 50 مللي هنري و C = 0.2 ميكروفاراد.
%en: A parallel RLC circuit has two numbers: α = 1 ÷ (2 R C) and ω0² = 1 ÷ (L C). The example: R = 200 ohm, L = 50 millihenry, C = 0.2 microfarad.
R = 200;
L = 50e-3;
C = 0.2e-6;
alpha = 1 / (2 * R * C);
w0_squared = 1 / (L * C);
fprintf('alpha = %g rad/s\n', alpha)
fprintf('w0 squared = %g\n', w0_squared)
%check: abs(alpha - 12500) < 1e-9 && abs(w0_squared - 1e8) < 1

%% Step 2: The roots
%ar: المعادلة المميزة s² + 2α s + ω0² = 0. الدالة roots تجد جذريها. هنا الجذران حقيقيان: −5000 و −20000.
%en: The characteristic equation s² + 2α s + ω0² = 0. The function roots finds its two roots. Here the two roots are real: −5000 and −20000.
s = sort(roots([1, 2 * alpha, w0_squared]), 'descend');
fprintf('roots: %g and %g rad/s\n', s(1), s(2))
%check: abs(s(1) + 5000) < 1e-6 && abs(s(2) + 20000) < 1e-6

%% Step 3: What type is it?
%ar: نقارن α² مع ω0². إذا كان α² أكبر فالاستجابة فوق التخميد (بطيئة بلا تذبذب). إذا تساويا فهي حرجة. إذا كان أصغر فهي تحت التخميد (تتذبذب).
%en: We compare α² with ω0². If α² is bigger the response is overdamped (slow with no wiggles). If they are equal it is critical. If it is smaller it is underdamped (it wiggles).
if alpha ^ 2 > w0_squared
    disp('overdamped')
elseif alpha ^ 2 == w0_squared
    disp('critically damped')
else
    disp('underdamped')
end
%check: alpha ^ 2 > w0_squared

%% Step 4: Make it wiggle, R = 312.5 ohm
%ar: نكبّر R إلى 312.5 أوم فيصغر α إلى 8000. الآن α² أصغر من ω0² والجذران مركبان: −8000 ± j6000. والاستجابة تحت التخميد.
%en: We increase R to 312.5 ohm so α becomes 8000. Now α² is smaller than ω0² and the two roots are complex: −8000 ± j6000. And the response is underdamped.
R2 = 312.5;
alpha2 = 1 / (2 * R2 * C);
s2 = roots([1, 2 * alpha2, w0_squared]);
fprintf('alpha = %g\n', alpha2)
fprintf('roots: %g + j%g and %g - j%g\n', real(s2(1)), abs(imag(s2(1))), real(s2(2)), abs(imag(s2(2))))
%check: abs(alpha2 - 8000) < 1e-9 && abs(abs(imag(s2(1))) - 6000) < 1e-6 && abs(real(s2(1)) + 8000) < 1e-6

%% Step 5: Critical damping
%ar: التخميد الحرج عندما α = ω0، أي 1 ÷ (2 R C) = جذر (1 ÷ L C). نحل R = 1 ÷ (2 × ω0 × C) فنجد 250 أوم.
%en: Critical damping is when α = ω0, that is 1 ÷ (2 R C) = square root of (1 ÷ L C). We solve R = 1 ÷ (2 × ω0 × C) and find 250 ohm.
w0 = sqrt(w0_squared);
R_critical = 1 / (2 * w0 * C);
fprintf('critical damping at R = %g ohm\n', R_critical)
%check: abs(R_critical - 250) < 1e-9

%%! Project idea: where the roots go
%ar: مشروع: نرسم جذري المعادلة المميزة على المستوى المركب وR يتغير من 100 إلى 2000 أوم. جذران حقيقيان يقتربان ويلتقيان عند 250 أوم، ثم ينفصلان إلى زوج مركب على دائرة.
%en: Project: we draw the two roots of the characteristic equation on the complex plane while R changes from 100 to 2000 ohm. Two real roots come close and meet at 250 ohm, then separate into a complex pair on a circle.
R_list = linspace(100, 2000, 400);
P = zeros(2, numel(R_list));
for k = 1:numel(R_list)
    P(:, k) = roots([1, 1 / (R_list(k) * C), w0_squared]);
end
plot(real(P(1, :)), imag(P(1, :)), '.', real(P(2, :)), imag(P(2, :)), '.')
grid on
axis equal
xlabel('Re(s) (rad/s)')
ylabel('Im(s) (rad/s)')
title('Roots of the parallel RLC as R grows from 100 to 2000 \Omega')
