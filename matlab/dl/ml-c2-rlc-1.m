% Circuits 2 — The Characteristic Equation of Parallel RLC
%title: The Characteristic Equation of the Parallel RLC Circuit and the Type of Response
%ar-title: المعادلة المميزة لدائرة RLC المتوازية ونوع الاستجابة
%lesson: c2-rlc-1
%course: circuits-2

%% Step 1: Two numbers decide everything
%ar: دائرة RLC متوازية لها رقمان: α = 1 ÷ (2 R C) و ω0² = 1 ÷ (L C). المثال: R = 200 أوم و L = 50 مللي هنري و C = 0.2 ميكروفاراد.
R = 200;
L = 50e-3;
C = 0.2e-6;
alpha = 1 / (2 * R * C);
w0_squared = 1 / (L * C);
fprintf('alpha = %g rad/s\n', alpha)
fprintf('w0 squared = %g\n', w0_squared)

%% Step 2: The roots
%ar: المعادلة المميزة s² + 2α s + ω0² = 0. الدالة roots تجد جذريها. هنا الجذران حقيقيان: −5000 و −20000.
s = sort(roots([1, 2 * alpha, w0_squared]), 'descend');
fprintf('roots: %g and %g rad/s\n', s(1), s(2))

%% Step 3: What type is it?
%ar: نقارن α² مع ω0². إذا كان α² أكبر فالاستجابة فوق التخميد (بطيئة بلا تذبذب). إذا تساويا فهي حرجة. إذا كان أصغر فهي تحت التخميد (تتذبذب).
if alpha ^ 2 > w0_squared
    disp('overdamped')
elseif alpha ^ 2 == w0_squared
    disp('critically damped')
else
    disp('underdamped')
end

%% Step 4: Make it wiggle, R = 312.5 ohm
%ar: نكبّر R إلى 312.5 أوم فيصغر α إلى 8000. الآن α² أصغر من ω0² والجذران مركبان: −8000 ± j6000. والاستجابة تحت التخميد.
R2 = 312.5;
alpha2 = 1 / (2 * R2 * C);
s2 = roots([1, 2 * alpha2, w0_squared]);
fprintf('alpha = %g\n', alpha2)
fprintf('roots: %g + j%g and %g - j%g\n', real(s2(1)), abs(imag(s2(1))), real(s2(2)), abs(imag(s2(2))))

%% Step 5: Critical damping
%ar: التخميد الحرج عندما α = ω0، أي 1 ÷ (2 R C) = جذر (1 ÷ L C). نحل R = 1 ÷ (2 × ω0 × C) فنجد 250 أوم.
w0 = sqrt(w0_squared);
R_critical = 1 / (2 * w0 * C);
fprintf('critical damping at R = %g ohm\n', R_critical)

%%! Project idea: where the roots go
%ar: مشروع: نرسم جذري المعادلة المميزة على المستوى المركب وR يتغير من 100 إلى 2000 أوم. جذران حقيقيان يقتربان ويلتقيان عند 250 أوم، ثم ينفصلان إلى زوج مركب على دائرة.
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
