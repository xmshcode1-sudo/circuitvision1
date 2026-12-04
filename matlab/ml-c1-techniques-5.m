% Circuits 1 — Mesh Method with a Dependent Source
%title: Mesh Analysis with a Dependent Source (Example 4.5)
%ar-title: تيارات الحلقات مع مصدر تابع (مثال 4.5)
%lesson: c1-techniques-5
%course: circuits-1

%% Step 1: The equations after substituting the controlling current
%ar: مثال 4.5: المصدر التابع يعتمد على التيار iφ، وهو تيار المقاومة 20 أوم: iφ = i1 − i3. بعد التعويض تصير المعادلات الثلاث: 25 i1 − 5 i2 − 20 i3 = 50، و −5 i1 + 10 i2 − 4 i3 = 0، و −5 i1 − 4 i2 + 9 i3 = 0.
%en: Example 4.5: the dependent source depends on the current iφ, which is the current of the 20 ohm resistor: iφ = i1 − i3. After substituting, the three equations become: 25 i1 − 5 i2 − 20 i3 = 50, −5 i1 + 10 i2 − 4 i3 = 0, and −5 i1 − 4 i2 + 9 i3 = 0.
A = [25 -5 -20; -5 10 -4; -5 -4 9];
b = [50; 0; 0];
disp(A)
%check: A(3, 3) == 9

%% Step 2: Solve and find the power of the 4 ohm resistor
%ar: نحل بـ A \ b فنحصل على i1 و i2 و i3. المقاومة 4 أوم يمر فيها تيار الحلقتين الثانية والثالثة، فتيارها i3 − i2، وقدرتها = التيار² × 4.
%en: We solve with A \ b and get i1, i2 and i3. The 4 ohm resistor carries the currents of the second and third loops, so its current is i3 − i2, and its power = current² × 4.
I = A \ b;
power_4 = (I(3) - I(2)) ^ 2 * 4;
fprintf('i1 = %g A, i2 = %g A, i3 = %g A\n', I(1), I(2), I(3))
fprintf('power of the 4 ohm resistor = %g W\n', power_4)
%check: abs(I(1) - 29.6) < 1e-9 && abs(I(2) - 26) < 1e-9 && abs(I(3) - 28) < 1e-9 && abs(power_4 - 16) < 1e-9

%% Step 3: The controlling current
%ar: التيار iφ = i1 − i3 هو تيار المقاومة 20 أوم. وقيمة المصدر التابع 15 × iφ.
%en: The current iφ = i1 − i3 is the current of the 20 ohm resistor. And the value of the dependent source is 15 × iφ.
i_phi = I(1) - I(3);
fprintf('iphi = %g A\n', i_phi)
fprintf('the dependent source = %g V\n', 15 * i_phi)
%check: abs(i_phi - 1.6) < 1e-9 && abs(15 * i_phi - 24) < 1e-9

%%! Project idea: four unknowns, no substitution by hand
%ar: مشروع: نجعل iφ مجهولًا رابعًا ونضيف معادلة رابعة تقول i1 − i3 − iφ = 0. فلا نحتاج أن نعوّض باليد، والحاسوب يحل الأربع كلها.
%en: Project: we make iφ a fourth unknown and add a fourth equation that says i1 − i3 − iφ = 0. So we do not need to substitute by hand, and the computer solves all four.
M = [25 -5 -20 0; -5 10 -4 0; -20 -4 24 15; 1 0 -1 -1];
x = M \ [50; 0; 0; 0];
fprintf('i1 = %g, i2 = %g, i3 = %g, iphi = %g\n', x(1), x(2), x(3), x(4))
%check: abs(x(1) - 29.6) < 1e-9 && abs(x(4) - 1.6) < 1e-9
