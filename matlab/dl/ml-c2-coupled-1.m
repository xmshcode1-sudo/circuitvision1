% Circuits 2 — Mutual Inductance and Two Coupled Loops
%title: Mutual Inductance, the Dot Convention and Two Coupled Loops (Example 13-1)
%ar-title: المحاثة المتبادلة واصطلاح النقطة وحلقتان مقترنتان (مثال 13-1)
%lesson: c2-coupled-1
%course: circuits-2

%% Step 1: Two coils in a row
%ar: ملفان L1 = 5 هنري و L2 = 4 هنري، والمحاثة المتبادلة بينهما M = 2.5 هنري. نوصلهما على التوالي. إذا دخل التيار من النقطتين معًا فالمحاثة الكلية L1 + L2 + 2M (يتعاونان).
L1 = 5;
L2 = 4;
M = 2.5;
L_helping = L1 + L2 + 2 * M;
fprintf('helping: L = %g H\n', L_helping)

%% Step 2: The coils fight each other
%ar: إذا دخل التيار من نقطة وخرج من الأخرى فالملفان يتعاكسان: L1 + L2 − 2M.
L_opposing = L1 + L2 - 2 * M;
fprintf('opposing: L = %g H\n', L_opposing)

%% Step 3: Example 13-1, the two loop equations
%ar: مصدر 12 فولت، والحلقة الأولى فيها j1 أوم صافي (j5 − j4)، والتقارن j3 أوم. الحلقة الثانية فيها 12 أوم و j6. معادلتا KVL: j·I1 − j3·I2 = 12 و −j3·I1 + (12 + j6)·I2 = 0.
%ar: نكتبهما في مصفوفة. الرمز j في MATLAB يكتب 1j.
A = [1j, -3j; -3j, 12 + 6j];
b = [12; 0];
disp(A)

%% Step 4: Solve
%ar: نحل بـ A \ b. نطبع كل تيار بالمقدار (abs) والزاوية (angle بالدرجات).
I = A \ b;
fprintf('I1 = %.2f A at %.2f degrees\n', abs(I(1)), angle(I(1)) * 180 / pi)
fprintf('I2 = %.2f A at %.2f degrees\n', abs(I(2)), angle(I(2)) * 180 / pi)

%% Step 5: Check by hand steps
%ar: من المعادلة الثانية I1 = (2 − j4)·I2. وبالتعويض في الأولى (4 − j)·I2 = 12. نتأكد أن الطريقتين تعطيان نفس الجواب.
I2_hand = 12 / (4 - 1j);
I1_hand = (2 - 4j) * I2_hand;
fprintf('difference = %g\n', norm([I1_hand; I2_hand] - I))

%%! Project idea: what the coupling does
%ar: مشروع: نغيّر التقارن ωM من 0 إلى 5 أوم ونرسم |I1| و |I2|. بدون تقارن لا يمر تيار في الحلقة الثانية. وكلما زاد التقارن مر تيار أكبر.
coupling = linspace(0, 5, 101);
size_I1 = zeros(size(coupling));
size_I2 = zeros(size(coupling));
for k = 1:numel(coupling)
    s = [1j, -1j * coupling(k); -1j * coupling(k), 12 + 6j] \ [12; 0];
    size_I1(k) = abs(s(1));
    size_I2(k) = abs(s(2));
end
plot(coupling, size_I1, coupling, size_I2)
grid on
xlabel('\omega M (\Omega)')
ylabel('|I| (A)')
legend('|I_1|', '|I_2|')
title('Coupling moves current into the second loop')
