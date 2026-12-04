% Circuits 2 — Linear Transformer
%title: Linear Transformers: Input Impedance and the T and Pi Equivalents (Examples 13.4 - 13.6)
%ar-title: المحول الخطي: معاوقة الدخل والمكافئان T و Π (أمثلة 13.4 إلى 13.6)
%lesson: c2-coupled-3
%course: circuits-2

%% Step 1: Example 13.4, the input impedance
%ar: المحول الخطي ملفان مقترنان. المعاوقة التي يراها المصدر: Zin = Z1 + jωL1 + (ωM)² ÷ (Z2 + jωL2 + ZL). المعطيات: Z1 = 60 − j100 و Z2 = 30 + j40 و ZL = 80 + j60، و jωL1 = j20 و jωL2 = j40 و ωM = 5.
%en: A linear transformer is two coupled coils. The impedance the source sees: Zin = Z1 + jωL1 + (ωM)² ÷ (Z2 + jωL2 + ZL). The data: Z1 = 60 − j100 and Z2 = 30 + j40 and ZL = 80 + j60, and jωL1 = j20 and jωL2 = j40 and ωM = 5.
Z1 = 60 - 100j;
Z2 = 30 + 40j;
ZL = 80 + 60j;
XL1 = 20;
XL2 = 40;
XM = 5;
Zin = Z1 + 1j * XL1 + XM ^ 2 / (Z2 + 1j * XL2 + ZL);
fprintf('Zin = %.2f at %.1f degrees ohm\n', abs(Zin), angle(Zin) * 180 / pi)
%check: abs(abs(Zin) - 100.14) < 0.01 && abs(angle(Zin) * 180 / pi + 53.1) < 0.05

%% Step 2: The source current
%ar: المصدر 50 فولت بزاوية 60°. التيار = الجهد ÷ Zin.
%en: The source is 50 volts at 60°. The current = voltage ÷ Zin.
Vs = 50 * exp(1j * 60 * pi / 180);
I1 = Vs / Zin;
fprintf('I1 = %.2f A at %.1f degrees\n', abs(I1), angle(I1) * 180 / pi)
%check: abs(abs(I1) - 0.50) < 0.01 && abs(angle(I1) * 180 / pi - 113.1) < 0.05

%% Step 3: Example 13.5, the T equivalent
%ar: نستبدل المحول بثلاثة ملفات على شكل T: La = L1 − M و Lb = L2 − M و Lc = M. المثال: L1 = 10 و L2 = 4 و M = 2 هنري.
%en: We replace the transformer with three coils in a T shape: La = L1 − M and Lb = L2 − M and Lc = M. The example: L1 = 10 and L2 = 4 and M = 2 henry.
L1 = 10;
L2 = 4;
M = 2;
La = L1 - M;
Lb = L2 - M;
Lc = M;
fprintf('T: La = %g H, Lb = %g H, Lc = %g H\n', La, Lb, Lc)
%check: La == 8 && Lb == 2 && Lc == 2

%% Step 4: The Pi equivalent
%ar: وبشكل Π ثلاثة ملفات أيضًا. نحسب أولًا D = L1·L2 − M². ثم LA = D ÷ (L2 − M) و LB = D ÷ (L1 − M) و LC = D ÷ M.
%en: And with a Pi shape also three coils. First we find D = L1·L2 − M². Then LA = D ÷ (L2 − M) and LB = D ÷ (L1 − M) and LC = D ÷ M.
D = L1 * L2 - M ^ 2;
LA = D / (L2 - M);
LB = D / (L1 - M);
LC = D / M;
fprintf('Pi: LA = %g H, LB = %g H, LC = %g H\n', LA, LB, LC)
%check: LA == 18 && LB == 4.5 && LC == 18

%% Step 5: Example 13.6, the current direction is reversed
%ar: إذا انعكس اتجاه I2 صارت M بإشارة سالبة. معادلتا الحلقتين: j6 = (4 + j8)·I1 − j·I2 و 0 = −j·I1 + (10 + j5)·I2. والجهد Vo = −10 × I2.
%en: If the direction of I2 is reversed, M gets a negative sign. The two loop equations: j6 = (4 + j8)·I1 − j·I2 and 0 = −j·I1 + (10 + j5)·I2. And the voltage Vo = −10 × I2.
A = [4 + 8j, -1j; -1j, 10 + 5j];
I = A \ [6j; 0];
Vo = -10 * I(2);
fprintf('I2 = %.4f A at %.2f degrees\n', abs(I(2)), angle(I(2)) * 180 / pi)
fprintf('Vo = %.2f V at %.1f degrees\n', abs(Vo), angle(Vo) * 180 / pi)
%check: abs(abs(I(2)) - 0.0600) < 0.0001 && abs(abs(Vo) - 0.60) < 0.01 && abs(angle(Vo) * 180 / pi + 89.4) < 0.1

%%! Project idea: the reflected impedance
%ar: مشروع: الجزء (ωM)² ÷ (...) هو المعاوقة المنعكسة من الثانوي إلى الدخل. نرسم |Zin| لقيم متزايدة من ωM، ونعلّم القيمة عند ωM = 5.
%en: Project: the part (ωM)² ÷ (...) is the impedance reflected from the secondary to the input. We draw |Zin| for increasing values of ωM, and mark the value at ωM = 5.
XL1 = 20;
XM_list = linspace(0, 40, 201);
Zin_list = Z1 + 1j * XL1 + XM_list .^ 2 ./ (Z2 + 1j * XL2 + ZL);
plot(XM_list, abs(Zin_list), 5, abs(Zin), 'o')
grid on
xlabel('\omega M (\Omega)')
ylabel('|Z_{in}| (\Omega)')
title('Reflected impedance changes the input as coupling grows')
