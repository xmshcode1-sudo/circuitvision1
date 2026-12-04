% Circuits 2 — Unbalanced Wye Load
%title: An Unbalanced Wye Load: Line Currents and the Neutral Current
%ar-title: حمل Y غير متزن: تيارات الخط وتيار الحياد
%lesson: c2-three-phase-5
%course: circuits-2

%% Step 1: Three different loads
%ar: الحمل غير المتزن: الأطوار الثلاثة مختلفة. الجهود متزنة 100 فولت بتتابع acb. ZA = 15 أوم، و ZB = 10 + j5، و ZC = 6 − j8. الحياد موصول، فكل طور يرى جهده مباشرة.
to_degrees = @(z) angle(z) * 180 / pi;
VAN = 100;
VBN = 100 * exp(1j * 2 * pi / 3);
VCN = 100 * exp(-1j * 2 * pi / 3);
ZA = 15;
ZB = 10 + 5j;
ZC = 6 - 8j;
fprintf('ZA = %g, ZB = %g + j%g, ZC = %g - j%g ohm\n', ZA, real(ZB), imag(ZB), real(ZC), abs(imag(ZC)))

%% Step 2: The three line currents
%ar: كل تيار = جهد طوره ÷ معاوقة طوره. ثلاثة تيارات بمقادير وزوايا مختلفة.
Ia = VAN / ZA;
Ib = VBN / ZB;
Ic = VCN / ZC;
fprintf('Ia = %.3f A at %.2f degrees\n', abs(Ia), to_degrees(Ia))
fprintf('Ib = %.3f A at %.2f degrees\n', abs(Ib), to_degrees(Ib))
fprintf('Ic = %.3f A at %.2f degrees\n', abs(Ic), to_degrees(Ic))

%% Step 3: The neutral current
%ar: في الحمل المتزن كان مجموع التيارات صفرًا. هنا لا، والباقي يمر في سلك الحياد: In = −(Ia + Ib + Ic).
In = -(Ia + Ib + Ic);
fprintf('In = %.2f A at %.2f degrees\n', abs(In), to_degrees(In))

%% Step 4: Remove the neutral wire
%ar: بدون سلك الحياد تظهر إزاحة في الجهد عند النقطة المشتركة: VnN = (مجموع V × Y) ÷ (مجموع Y)، حيث Y = 1 ÷ Z. نحسب جهود الأطوار الجديدة.
Y = [1 / ZA, 1 / ZB, 1 / ZC];
V = [VAN, VBN, VCN];
shift = sum(V .* Y) / sum(Y);
new_phase = V - shift;
fprintf('neutral shift = %.2f V\n', abs(shift))
fprintf('phase voltages at the load: %.1f, %.1f, %.1f V\n', abs(new_phase(1)), abs(new_phase(2)), abs(new_phase(3)))

%%! Project idea: the currents as arrows
%ar: مشروع: نرسم Ia و Ib و Ic و In كأسهم. لو كان الحمل متزنًا لكان مجموع الثلاثة الأولى صفرًا. الفرق هو In.
compass([Ia, Ib, Ic, In])
title('Unbalanced currents: In closes the sum to zero')
