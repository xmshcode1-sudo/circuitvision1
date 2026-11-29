% Circuits 2 — Wye-Wye Circuit
%title: Analysis of the Balanced Wye-Wye Circuit (Examples 1 and 2)
%ar-title: تحليل دائرة نجمة-نجمة المتزنة (مثالان)
%lesson: c2-three-phase-2
%course: circuits-2

%% Example 1
%ar: مولد Y متزن بتتابع موجب: جهد داخلي 120 V للطور ومعاوقة 0.2 + j0.5 Ω، وخط 0.8 + j1.5 Ω، وحمل Y قدره 39 + j28 Ω. نحل طورًا واحدًا (a) ثم نزيح الباقي بـ ∓120°.
ang = @(z) angle(z)*180/pi;
Eg = 120; Zg = 0.2 + 0.5j; Zl = 0.8 + 1.5j; ZL = 39 + 28j;
IaA = Eg / (Zg + Zl + ZL);
IbB = IaA * exp(-1j*2*pi/3); IcC = IaA * exp(1j*2*pi/3);
VAN = ZL * IaA; VAB = sqrt(3) * exp(1j*pi/6) * VAN;
fprintf('IaA = %.2f at %.2f deg A, IbB at %.2f deg, IcC at %.2f deg\n', abs(IaA), ang(IaA), ang(IbB), ang(IcC))
fprintf('VAN = %.2f at %.2f deg V, VAB = %.2f at %.2f deg V\n', abs(VAN), ang(VAN), abs(VAB), ang(VAB))
%check: abs(abs(IaA) - 2.4) < 1e-9 && abs(ang(IaA) + 36.87) < 0.01 && abs(ang(IbB) + 156.87) < 0.01 && abs(ang(IcC) - 83.13) < 0.01 && abs(abs(VAN) - 115.22) < 0.01 && abs(ang(VAN) + 1.19) < 0.01 && abs(abs(VAB) - 199.58) < 0.02 && abs(ang(VAB) - 28.81) < 0.01

%% Example 2
%ar: جهد الخط عند المصدر Vab = 110√3∠−60° V بتتابع موجب، وخط 3 + j2 Ω وحمل 37 + j28 Ω. جهد الطور Van = Vab/(√3∠30°) = 110∠−90° V، ثم نكمل بنفس الخطوات.
Vab = 110*sqrt(3)*exp(-1j*60*pi/180);
Van = Vab / (sqrt(3)*exp(1j*30*pi/180));
IaA = Van / (3 + 2j + 37 + 28j);
VAN = (37 + 28j) * IaA; VAB = sqrt(3)*exp(1j*pi/6) * VAN;
fprintf('Van = %.1f at %.1f deg V, IaA = %.2f at %.2f deg A\nVAN = %.2f at %.2f deg V, VAB = %.2f at %.2f deg V\n', abs(Van), ang(Van), abs(IaA), ang(IaA), abs(VAN), ang(VAN), abs(VAB), ang(VAB))
%check: abs(abs(Van) - 110) < 1e-9 && abs(ang(Van) + 90) < 1e-9 && abs(abs(IaA) - 2.2) < 1e-9 && abs(ang(IaA) + 126.87) < 0.01 && abs(abs(VAN) - 102.08) < 0.01 && abs(ang(VAN) + 89.75) < 0.01 && abs(abs(VAB) - 176.81) < 0.02 && abs(ang(VAB) + 59.75) < 0.01

%% The neutral carries no current
%ar: في الحمل المتزن يكون Ia + Ib + Ic = 0 فلا يمر تيار في سلك الحياد، ولذلك لا يتغير الحل لو أزلنا سلك الحياد.
IaA = 120 / (40 + 30j); Ib = IaA*exp(-1j*2*pi/3); Ic = IaA*exp(1j*2*pi/3);
fprintf('|IaA + IbB + IcC| = %.1e A\n', abs(IaA + Ib + Ic))
%check: abs(IaA + Ib + Ic) < 1e-12

%%! Project idea: the phasor diagram of the currents
%ar: مشروع: نرسم تيارات الخط الثلاثة كأسهم من الأصل: متساوية الطول وبينها 120°، وتتأخر جميعها عن جهد الطور بزاوية الحمل 36.87°.
compass([IaA, Ib, Ic]); title('Balanced line currents: equal lengths, 120 degrees apart')
