% Circuits 2 — Linear Transformers
%title: Linear Transformers: Input Impedance and the T and Pi Equivalents (Examples 13.4 - 13.6)
%ar-title: المحول الخطي: معاوقة الدخل والمكافئان T و Π (أمثلة 13.4 إلى 13.6)
%lesson: c2-coupled-3
%course: circuits-2

%% Example 13.4: input impedance
%ar: Zin = Z1 + jωL1 + (ωM)²/(Z2 + jωL2 + ZL). المقاومتان المعطاتان Z1 = 60 − j100 و Z2 = 30 + j40 و ZL = 80 + j60، و jωL1 = j20 و jωL2 = j40 و jωM = j5، والمصدر 50∠60° V.
Z1 = 60 - 100j; Z2 = 30 + 40j; ZL = 80 + 60j;
XL1 = 20; XL2 = 40; XM = 5;
Zin = Z1 + 1j*XL1 + XM^2 / (Z2 + 1j*XL2 + ZL);
I1 = 50*exp(1j*60*pi/180) / Zin;
fprintf('Zin = %.2f %+.2fj = %.2f at %.1f deg ohm, I1 = %.2f at %.1f deg A\n', real(Zin), imag(Zin), abs(Zin), angle(Zin)*180/pi, abs(I1), angle(I1)*180/pi)
%check: abs(Zin - (60.09 - 80.11j)) < 0.01 && abs(abs(I1) - 0.5) < 0.005 && abs(angle(I1)*180/pi - 113.1) < 0.1

%% Example 13.5: the T and Pi equivalents
%ar: المكافئ T: La = L1 − M و Lb = L2 − M و Lc = M. والمكافئ Π: LA = (L1L2 − M²)/(L2 − M) و LB = (L1L2 − M²)/(L1 − M) و LC = (L1L2 − M²)/M. المثال L1 = 10 H و L2 = 4 H و M = 2 H.
L1 = 10; L2 = 4; M = 2;
La = L1 - M; Lb = L2 - M; Lc = M;
D = L1*L2 - M^2;
LA = D/(L2 - M); LB = D/(L1 - M); LC = D/M;
fprintf('T: La = %g, Lb = %g, Lc = %g H;  Pi: LA = %g, LB = %g, LC = %g H\n', La, Lb, Lc, LA, LB, LC)
%check: La == 8 && Lb == 2 && Lc == 2 && abs(LA - 18) < 1e-12 && abs(LB - 4.5) < 1e-12 && abs(LC - 18) < 1e-12

%% Example 13.6: reversed current direction
%ar: بعكس اتجاه I2 يصير M ← −M: La = 9 و Lb = 6 و Lc = −1 (بوحدة jω). الحلقتان: j6 = (4 + j8) I1 − j1 I2 و 0 = −j1 I1 + (10 + j5) I2، و Vo = −10 I2.
A = [4 + 8j, -1j; -1j, 10 + 5j];
I = A \ [6j; 0];
Vo = -10*I(2);
fprintf('I1 = %.3f %+.3fj A, I2 = %.4f at %.2f deg A, Vo = %.2f at %.1f deg V\n', real(I(1)), imag(I(1)), abs(I(2)), angle(I(2))*180/pi, abs(Vo), angle(Vo)*180/pi)
%check: abs(I(1) - (0.597 + 0.306j)) < 2e-3 && abs(abs(I(2)) - 0.06) < 1e-4 && abs(angle(I(2))*180/pi - 90.57) < 0.02 && abs(abs(Vo) - 0.6) < 1e-3

%%! Project idea: the reflected impedance
%ar: مشروع: الجزء (ωM)²/(Z2 + jωL2 + ZL) هو المعاوقة المنعكسة من الثانوي. نرسم |Zin| لقيم متزايدة من ωM ونرى أثر الثانوي في الدخل.
XMs = linspace(0, 40, 201);
Zs = Z1 + 1j*XL1 + XMs.^2 ./ (Z2 + 1j*XL2 + ZL);
plot(XMs, abs(Zs), 5, abs(Zin), 'o'); grid on
xlabel('\omega M (\Omega)'); ylabel('|Z_{in}| (\Omega)'); title('Reflected impedance changes the input as the coupling grows')
