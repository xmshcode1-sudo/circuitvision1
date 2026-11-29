% Circuits 2 — Unbalanced Three-Phase Systems
%title: An Unbalanced Wye Load: Line Currents and the Neutral Current
%ar-title: حمل Y غير متزن: تيارات الخط وتيار الحياد
%lesson: c2-three-phase-5
%course: circuits-2

%% The example
%ar: حمل Y غير متزن على جهود متزنة 100 V بتتابع acb: ZA = 15 Ω و ZB = 10 + j5 Ω و ZC = 6 − j8 Ω وحياد موصول. كل طور يرى جهده مباشرة: I = V/Z، ثم تيار الحياد In = −(Ia + Ib + Ic).
ang = @(z) angle(z)*180/pi;
VAN = 100; VBN = 100*exp(1j*2*pi/3); VCN = 100*exp(-1j*2*pi/3);
ZA = 15; ZB = 10 + 5j; ZC = 6 - 8j;
Ia = VAN/ZA; Ib = VBN/ZB; Ic = VCN/ZC;
In = -(Ia + Ib + Ic);
fprintf('Ia = %.3f at %.2f deg, Ib = %.3f at %.2f deg, Ic = %.3f at %.2f deg A\nIn = %.2f at %.2f deg A\n', abs(Ia), ang(Ia), abs(Ib), ang(Ib), abs(Ic), ang(Ic), abs(In), ang(In))
%check: abs(abs(Ia) - 6.667) < 1e-3 && abs(abs(Ib) - 8.944) < 1e-3 && abs(ang(Ib) - 93.43) < 0.01 && abs(abs(Ic) - 10) < 1e-9 && abs(ang(Ic) + 66.87) < 0.01 && abs(abs(In) - 10.06) < 0.01 && abs(ang(In) - 178.47) < 0.01

%% The same load without the neutral wire
%ar: إذا أزلنا الحياد يصير الحمل Y بلا حياد وتظهر إزاحة جهد النقطة المشتركة VnN = ΣV Y / ΣY. نحسب جهود الأطوار الجديدة، وهي لم تعد 100 V.
Y = [1/ZA, 1/ZB, 1/ZC]; V = [VAN, VBN, VCN];
VnN = sum(V .* Y) / sum(Y);
Vph = V - VnN;
fprintf('neutral shift = %.2f V, phase voltages at the load: %.1f, %.1f, %.1f V\n', abs(VnN), abs(Vph(1)), abs(Vph(2)), abs(Vph(3)))
%check: abs(sum(Vph .* Y)) < 1e-9 && abs(VnN) > 1

%%! Project idea: the phasor diagram of the line and neutral currents
%ar: مشروع: نرسم Ia و Ib و Ic و In كأسهم: لو كان الحمل متزنًا لكان مجموع الثلاثة صفرًا، والفرق الذي نراه هو تيار الحياد.
compass([Ia, Ib, Ic, In]); title('Unbalanced currents: In closes the sum to zero')
