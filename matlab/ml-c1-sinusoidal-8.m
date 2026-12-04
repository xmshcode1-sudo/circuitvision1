% Circuits 1 — Mesh Currents with Complex Numbers
%title: Mesh Currents with Complex Matrices (Example 9.12)
%ar-title: تيارات الحلقات بمصفوفة مركّبة (مثال 9.12)
%lesson: c1-sinusoidal-8
%course: circuits-1

%% Step 1: Write the mesh equations as a matrix
%ar: من المحاضرة معادلتا الحلقتين: 150 = (13 − j14) I1 − (12 − j16) I2، و 0 = (27 + j16) I1 − (26 + j13) I2. كل صف من المصفوفة A معادلة، والعمود b هو الطرف الأيمن.
%en: From the lecture the equations of the two loops: 150 = (13 − j14) I1 − (12 − j16) I2, and 0 = (27 + j16) I1 − (26 + j13) I2. Each row of the matrix A is an equation, and the column b is the right side.
A = [13 - 14j, -(12 - 16j); 27 + 16j, -(26 + 13j)];
b = [150; 0];
disp(A)
%check: abs(A(1, 1) - (13 - 14j)) < 1e-12

%% Step 2: Solve for the mesh currents
%ar: نحل بـ A \ b فنحصل على التيارين I1 و I2. وتيار الفرع المشترك Ix هو الفرق بينهما: Ix = I1 − I2.
%en: We solve with A \ b and get the two currents I1 and I2. And the current of the shared branch Ix is the difference between them: Ix = I1 − I2.
I = A \ b;
Ix = I(1) - I(2);
fprintf('I1 = %g %+gj A\n', real(I(1)), imag(I(1)))
fprintf('I2 = %g %+gj A\n', real(I(2)), imag(I(2)))
fprintf('Ix = %g %+gj A\n', real(Ix), imag(Ix))
%check: abs(I(1) - (-26 - 52j)) < 1e-9 && abs(I(2) - (-24 - 58j)) < 1e-9 && abs(Ix - (-2 + 6j)) < 1e-9

%% Step 3: The voltages
%ar: جهد كل جزء = ممانعته × تياره. V1 على الممانعة 1 + j2 بتيار I1. و V2 على 12 − j16 بتيار Ix. و V3 على 1 + j3 بتيار I2.
%en: The voltage of each part = its impedance × its current. V1 is on the impedance 1 + j2 with current I1. V2 is on 12 − j16 with current Ix. And V3 is on 1 + j3 with current I2.
V1 = (1 + 2j) * I(1);
V2 = (12 - 16j) * Ix;
V3 = (1 + 3j) * I(2);
fprintf('V1 = %g %+gj V\n', real(V1), imag(V1))
fprintf('V2 = %g %+gj V\n', real(V2), imag(V2))
fprintf('V3 = %g %+gj V\n', real(V3), imag(V3))
%check: abs(V1 - (78 - 104j)) < 1e-9 && abs(V2 - (72 + 104j)) < 1e-9 && abs(V3 - (150 - 130j)) < 1e-9

%% Step 4: Check KVL
%ar: في الحلقة الأولى: −150 + V1 + V2 يجب أن تساوي صفرًا. إذا خرج صفر فالحل صحيح.
%en: In the first loop: −150 + V1 + V2 must equal zero. If zero comes out the solution is right.
kvl = -150 + V1 + V2;
fprintf('-150 + V1 + V2 = %g\n', abs(kvl))
%check: abs(kvl) < 1e-9

%%! Project idea: three unknowns with a rule
%ar: مشروع: نجعل Ix مجهولًا ثالثًا، ونضيف معادلة ثالثة تقول Ix = I1 − I2 (أي I1 − I2 − Ix = 0). فلا نحتاج أن نعوّض باليد.
%en: Project: we make Ix a third unknown, and add a third equation that says Ix = I1 − I2 (that is I1 − I2 − Ix = 0). So we do not need to substitute by hand.
M = [13 - 14j, -(12 - 16j), 0; ...
     -(12 - 16j), 13 - 13j, 39; ...
     1, -1, -1];
x = M \ [150; 0; 0];
fprintf('I1 = %g %+gj\n', real(x(1)), imag(x(1)))
fprintf('I2 = %g %+gj\n', real(x(2)), imag(x(2)))
fprintf('Ix = %g %+gj\n', real(x(3)), imag(x(3)))
%check: abs(x(1) - I(1)) < 1e-9 && abs(x(3) - Ix) < 1e-9
