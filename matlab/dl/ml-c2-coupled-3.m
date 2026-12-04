% Circuits 2 — Linear Transformer
%title: Linear Transformers: Input Impedance and the T and Pi Equivalents (Examples 13.4 - 13.6)
%ar-title: المحول الخطي: معاوقة الدخل والمكافئان T و Π (أمثلة 13.4 إلى 13.6)
%lesson: c2-coupled-3
%course: circuits-2

%% Step 1: Example 13.4, the input impedance
%ar: المحول الخطي ملفان مقترنان. المعاوقة التي يراها المصدر: Zin = Z1 + jωL1 + (ωM)² ÷ (Z2 + jωL2 + ZL). المعطيات: Z1 = 60 − j100 و Z2 = 30 + j40 و ZL = 80 + j60، و jωL1 = j20 و jωL2 = j40 و ωM = 5.
Z1 = 60 - 100j;
Z2 = 30 + 40j;
ZL = 80 + 60j;
XL1 = 20;
XL2 = 40;
XM = 5;
Zin = Z1 + 1j * XL1 + XM ^ 2 / (Z2 + 1j * XL2 + ZL);
fprintf('Zin = %.2f at %.1f degrees ohm\n', abs(Zin), angle(Zin) * 180 / pi)

%% Step 2: The source current
%ar: المصدر 50 فولت بزاوية 60°. التيار = الجهد ÷ Zin.
Vs = 50 * exp(1j * 60 * pi / 180);
I1 = Vs / Zin;
fprintf('I1 = %.2f A at %.1f degrees\n', abs(I1), angle(I1) * 180 / pi)

%% Step 3: Example 13.5, the T equivalent
%ar: نستبدل المحول بثلاثة ملفات على شكل T: La = L1 − M و Lb = L2 − M و Lc = M. المثال: L1 = 10 و L2 = 4 و M = 2 هنري.
L1 = 10;
L2 = 4;
M = 2;
La = L1 - M;
Lb = L2 - M;
Lc = M;
fprintf('T: La = %g H, Lb = %g H, Lc = %g H\n', La, Lb, Lc)

%% Step 4: The Pi equivalent
%ar: وبشكل Π ثلاثة ملفات أيضًا. نحسب أولًا D = L1·L2 − M². ثم LA = D ÷ (L2 − M) و LB = D ÷ (L1 − M) و LC = D ÷ M.
D = L1 * L2 - M ^ 2;
LA = D / (L2 - M);
LB = D / (L1 - M);
LC = D / M;
fprintf('Pi: LA = %g H, LB = %g H, LC = %g H\n', LA, LB, LC)

%% Step 5: Example 13.6, the current direction is reversed
%ar: إذا انعكس اتجاه I2 صارت M بإشارة سالبة. معادلتا الحلقتين: j6 = (4 + j8)·I1 − j·I2 و 0 = −j·I1 + (10 + j5)·I2. والجهد Vo = −10 × I2.
A = [4 + 8j, -1j; -1j, 10 + 5j];
I = A \ [6j; 0];
Vo = -10 * I(2);
fprintf('I2 = %.4f A at %.2f degrees\n', abs(I(2)), angle(I(2)) * 180 / pi)
fprintf('Vo = %.2f V at %.1f degrees\n', abs(Vo), angle(Vo) * 180 / pi)

%%! Project idea: the reflected impedance
%ar: مشروع: الجزء (ωM)² ÷ (...) هو المعاوقة المنعكسة من الثانوي إلى الدخل. نرسم |Zin| لقيم متزايدة من ωM، ونعلّم القيمة عند ωM = 5.
XL1 = 20;
XM_list = linspace(0, 40, 201);
Zin_list = Z1 + 1j * XL1 + XM_list .^ 2 ./ (Z2 + 1j * XL2 + ZL);
plot(XM_list, abs(Zin_list), 5, abs(Zin), 'o')
grid on
xlabel('\omega M (\Omega)')
ylabel('|Z_{in}| (\Omega)')
title('Reflected impedance changes the input as coupling grows')
