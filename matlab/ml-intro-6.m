% MATLAB from zero — 6: complex numbers and systems of equations
%title: MATLAB from Zero 6: Complex Numbers and Linear Equations
%ar-title: MATLAB من الصفر 6: الأعداد المركبة وحل المعادلات
%course: intro
%level: 6

%% Step 1: A number with two parts
%ar: العدد المركب له جزءان: جزء حقيقي وجزء تخيلي. MATLAB يفهم الحرف j على أنه جذر −1، فنكتب 3 + 4j مباشرة.
%ar: الدالة real تعطي الجزء الحقيقي، والدالة imag تعطي الجزء التخيلي.
%en: A complex number has two parts: a real part and an imaginary part. MATLAB understands the letter j as the square root of −1, so we write 3 + 4j directly.
%en: The function real gives the real part, and the function imag gives the imaginary part.
z = 3 + 4j;
fprintf('real part = %g\n', real(z))
fprintf('imaginary part = %g\n', imag(z))
%check: real(z) == 3 && imag(z) == 4

%% Step 2: The size and the angle
%ar: نرسم العدد المركب سهمًا. الدالة abs تعطي طول السهم، والدالة angle تعطي زاويته بالراديان. نضرب في 180 ونقسم على pi لنحصل على الدرجات.
%en: We draw a complex number as an arrow. The function abs gives the length of the arrow, and the function angle gives its angle in radians. We multiply by 180 and divide by pi to get degrees.
fprintf('length = %g\n', abs(z))
fprintf('angle = %.2f degrees\n', angle(z) * 180 / pi)
%check: abs(z) == 5 && abs(angle(z) * 180 / pi - 53.13) < 0.01

%% Step 3: Write a phasor with size and angle
%ar: الفازور 20∠30° معناه طول 20 وزاوية 30 درجة. نكتبه في MATLAB: 20 * exp(1j * الزاوية بالراديان). نصنع آلة صغيرة اسمها pol تفعل هذا.
%en: The phasor 20∠30° means a length of 20 and an angle of 30 degrees. We write it in MATLAB as: 20 * exp(1j * the angle in radians). We make a small machine called pol that does this.
pol = @(amount, degrees) amount .* exp(1j * degrees * pi / 180);
V1 = pol(20, 30);
V2 = pol(40, -60);
fprintf('V1 = %.3f %+.3fj\n', real(V1), imag(V1))
fprintf('V2 = %.3f %+.3fj\n', real(V2), imag(V2))
%check: abs(abs(V1) - 20) < 1e-12 && abs(angle(V2) * 180 / pi + 60) < 1e-9

%% Step 4: Add two phasors
%ar: نجمع الفازورين بعلامة + كأي رقمين. ثم نطبع الجواب بالشكل القطبي: الطول والزاوية.
%en: We add the two phasors with + like any two numbers. Then we print the answer in polar form: the length and the angle.
V = V1 + V2;
fprintf('V = %.2f at %.2f degrees\n', abs(V), angle(V) * 180 / pi)
%check: abs(abs(V) - 44.72) < 0.01 && abs(angle(V) * 180 / pi + 33.43) < 0.01

%% Step 5: Impedance of a coil and a capacitor
%ar: ممانعة الملف jωL، وممانعة المكثف 1 ÷ (jωC). نحسبهما بعمليات عادية مع j.
%ar: الملف جزؤه التخيلي موجب، والمكثف جزؤه التخيلي سالب.
%en: The impedance of a coil is jωL, and the impedance of a capacitor is 1 ÷ (jωC). We find them with normal operations using j.
%en: The coil has a positive imaginary part, and the capacitor has a negative imaginary part.
w = 500;                                 % rad/s
L = 40e-3;                               % henry
C = 100e-6;                              % farad
ZL = 1j * w * L;
ZC = 1 / (1j * w * C);
fprintf('ZL = %+gj ohm\n', imag(ZL))
fprintf('ZC = %+gj ohm\n', imag(ZC))
%check: abs(imag(ZL) - 20) < 1e-9 && abs(imag(ZC) + 20) < 1e-9

%% Step 6: Solve equations A x = b
%ar: معادلات العقد والحلقات نكتبها كمصفوفة A وعمود b. الحل x = A \ b (الشرطة المائلة إلى اليسار). هذه أدق وأسرع من inv(A) * b.
%ar: المعادلتان: 13 i1 − 10 i2 = 40 و −10 i1 + 12 i2 = −20.
%en: We write the node and loop equations as a matrix A and a column b. The solution is x = A \ b (the slash leaning to the left). It is more accurate and faster than inv(A) * b.
%en: The two equations: 13 i1 − 10 i2 = 40 and −10 i1 + 12 i2 = −20.
A = [13 -10; -10 12];
b = [40; -20];
x = A \ b;
fprintf('i1 = %g A\n', x(1))
fprintf('i2 = %g A\n', x(2))
%check: abs(13 * x(1) - 10 * x(2) - 40) < 1e-9 && abs(-10 * x(1) + 12 * x(2) + 20) < 1e-9

%% Step 7: Polynomials and their roots
%ar: كثيرة الحدود نكتب معاملاتها من الأعلى إلى الأدنى: s² + 3s + 2 تُكتب [1 3 2]. الدالة roots تعطي الجذور، والدالة polyval تحسب قيمتها عند رقم.
%en: For a polynomial we write its coefficients from the highest to the lowest: s² + 3s + 2 is written [1 3 2]. The function roots gives the roots, and the function polyval finds its value at a number.
p = [1 3 2];
r = sort(roots(p));
fprintf('the roots are %g and %g\n', r(1), r(2))
fprintf('the value at s = 1 is %g\n', polyval(p, 1))
%check: abs(r(1) + 2) < 1e-9 && abs(r(2) + 1) < 1e-9 && polyval(p, 1) == 6

%%! Project idea: a phasor printer you can reuse
%ar: كل مشروع دوائر AC يحتاج طباعة الفازور بالشكل القطبي. نكتب هذه الدالة مرة واحدة في آخر السكربت ونستخدمها دائمًا.
%en: Every AC circuit project needs to print a phasor in polar form. We write this function once at the end of the script and use it always.
show('V1', V1);
show('V2', V2);
show('V1+V2', V);

function show(name, z)
% SHOW  print a phasor in rectangular and polar form
    fprintf('%-6s = %8.3f %+8.3fj = %7.3f at %7.2f deg\n', name, real(z), imag(z), abs(z), angle(z) * 180 / pi)
end
