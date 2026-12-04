% Circuits 1 — Mesh Currents
%title: Mesh Currents with a Resistance Matrix (Example 4.4)
%ar-title: تيارات الحلقات بمصفوفة المقاومات (مثال 4.4)
%lesson: c1-techniques-4
%course: circuits-1

%% Step 1: One equation for each loop
%ar: في طريقة الحلقات نكتب قانون الجهود (KVL) لكل حلقة. بعد الترتيب في مثال 4.4: 10 ia − 8 ib = 40، و −8 ia + 20 ib − 6 ic = 0، و −6 ib + 10 ic = −20.
%ar: نضع الأرقام التي أمام التيارات في المصفوفة R، والجهود على اليمين في العمود v.
%en: In the mesh method we write Kirchhoff's voltage law (KVL) for each loop. After arranging, in Example 4.4: 10 ia − 8 ib = 40, −8 ia + 20 ib − 6 ic = 0, and −6 ib + 10 ic = −20.
%en: We put the numbers in front of the currents in the matrix R, and the voltages on the right in the column v.
R = [10 -8 0; -8 20 -6; 0 -6 10];
v = [40; 0; -20];
disp(R)
%check: isequal(R, R')

%% Step 2: Solve
%ar: نحل بـ R \ v فنحصل على تيارات الحلقات الثلاث. التيار السالب معناه أن اتجاهه الحقيقي عكس السهم الذي رسمناه.
%en: We solve with R \ v and get the three loop currents. A negative current means its real direction is opposite to the arrow we drew.
I = R \ v;
fprintf('ia = %g A\n', I(1))
fprintf('ib = %g A\n', I(2))
fprintf('ic = %g A\n', I(3))
%check: abs(I(1) - 5.6) < 1e-12 && abs(I(2) - 2) < 1e-12 && abs(I(3) + 0.8) < 1e-12

%% Step 3: Powers and the voltage vo
%ar: قدرة المصدر 40 فولت = −40 × ia، وقدرة المصدر 20 فولت = 20 × ic. والجهد vo على المقاومة 8 أوم = 8 × (ia − ib) لأن تياري الحلقتين يمران فيها.
%en: The power of the 40 volt source = −40 × ia, and the power of the 20 volt source = 20 × ic. And the voltage vo on the 8 ohm resistor = 8 × (ia − ib) because the currents of both loops pass through it.
power_40V = -40 * I(1);
power_20V = 20 * I(3);
vo = 8 * (I(1) - I(2));
fprintf('power of the 40 V source = %g W\n', power_40V)
fprintf('power of the 20 V source = %g W\n', power_20V)
fprintf('vo = %g V\n', vo)
%check: abs(power_40V + 224) < 1e-9 && abs(power_20V + 16) < 1e-9 && abs(vo - 28.8) < 1e-9

%%! Project idea: build the matrix R automatically
%ar: مشروع: نبني مصفوفة المقاومات بقاعدة بسيطة: على القطر مجموع مقاومات الحلقة كلها، وخارج القطر سالب المقاومة المشتركة بين حلقتين.
%en: Project: we build the resistance matrix with a simple rule: on the diagonal the sum of all the resistors of the loop, and off the diagonal minus the resistor shared between two loops.
resistors_in_loop = {[2 8], [8 6 6], [6 4]};      % the resistors around each loop
shared = [0 8 0; 8 0 6; 0 6 0];                   % the resistor shared between two loops
R_built = -shared;
for k = 1:3
    R_built(k, k) = sum(resistors_in_loop{k});
end
disp(R_built)
%check: isequal(R_built, R)
