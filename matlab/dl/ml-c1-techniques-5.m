% Circuits 1 — Mesh Method with a Dependent Source
%title: Mesh Analysis with a Dependent Source (Example 4.5)
%ar-title: تيارات الحلقات مع مصدر تابع (مثال 4.5)
%lesson: c1-techniques-5
%course: circuits-1

%% Step 1: The equations after substituting the controlling current
%ar: مثال 4.5: المصدر التابع يعتمد على التيار iφ، وهو تيار المقاومة 20 أوم: iφ = i1 − i3. بعد التعويض تصير المعادلات الثلاث: 25 i1 − 5 i2 − 20 i3 = 50، و −5 i1 + 10 i2 − 4 i3 = 0، و −5 i1 − 4 i2 + 9 i3 = 0.
A = [25 -5 -20; -5 10 -4; -5 -4 9];
b = [50; 0; 0];
disp(A)

%% Step 2: Solve and find the power of the 4 ohm resistor
%ar: نحل بـ A \ b فنحصل على i1 و i2 و i3. المقاومة 4 أوم يمر فيها تيار الحلقتين الثانية والثالثة، فتيارها i3 − i2، وقدرتها = التيار² × 4.
I = A \ b;
power_4 = (I(3) - I(2)) ^ 2 * 4;
fprintf('i1 = %g A, i2 = %g A, i3 = %g A\n', I(1), I(2), I(3))
fprintf('power of the 4 ohm resistor = %g W\n', power_4)

%% Step 3: The controlling current
%ar: التيار iφ = i1 − i3 هو تيار المقاومة 20 أوم. وقيمة المصدر التابع 15 × iφ.
i_phi = I(1) - I(3);
fprintf('iphi = %g A\n', i_phi)
fprintf('the dependent source = %g V\n', 15 * i_phi)

%%! Project idea: four unknowns, no substitution by hand
%ar: مشروع: نجعل iφ مجهولًا رابعًا ونضيف معادلة رابعة تقول i1 − i3 − iφ = 0. فلا نحتاج أن نعوّض باليد، والحاسوب يحل الأربع كلها.
M = [25 -5 -20 0; -5 10 -4 0; -20 -4 24 15; 1 0 -1 -1];
x = M \ [50; 0; 0; 0];
fprintf('i1 = %g, i2 = %g, i3 = %g, iphi = %g\n', x(1), x(2), x(3), x(4))
