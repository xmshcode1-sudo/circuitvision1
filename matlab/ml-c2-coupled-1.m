% Circuits 2 — Mutual Inductance and Two Coupled Loops
%title: Mutual Inductance, the Dot Convention and Two Coupled Loops (Example 13-1)
%ar-title: المحاثة المتبادلة واصطلاح النقطة وحلقتان مقترنتان (مثال 13-1)
%lesson: c2-coupled-1
%course: circuits-2

%% Step 1: Two coils in a row
%ar: ملفان L1 = 5 هنري و L2 = 4 هنري، والمحاثة المتبادلة بينهما M = 2.5 هنري. نوصلهما على التوالي. إذا دخل التيار من النقطتين معًا فالمحاثة الكلية L1 + L2 + 2M (يتعاونان).
%en: Two coils L1 = 5 henry and L2 = 4 henry, and the mutual inductance between them is M = 2.5 henry. We connect them in a row. If the current enters both dots, the total inductance is L1 + L2 + 2M (they help each other).
L1 = 5;
L2 = 4;
M = 2.5;
L_helping = L1 + L2 + 2 * M;
fprintf('helping: L = %g H\n', L_helping)
%check: L_helping == 14

%% Step 2: The coils fight each other
%ar: إذا دخل التيار من نقطة وخرج من الأخرى فالملفان يتعاكسان: L1 + L2 − 2M.
%en: If the current enters one dot and leaves from the other, the coils oppose each other: L1 + L2 − 2M.
L_opposing = L1 + L2 - 2 * M;
fprintf('opposing: L = %g H\n', L_opposing)
%check: L_opposing == 4

%% Step 3: Example 13-1, the two loop equations
%ar: مصدر 12 فولت، والحلقة الأولى فيها j1 أوم صافي (j5 − j4)، والتقارن j3 أوم. الحلقة الثانية فيها 12 أوم و j6. معادلتا KVL: j·I1 − j3·I2 = 12 و −j3·I1 + (12 + j6)·I2 = 0.
%ar: نكتبهما في مصفوفة. الرمز j في MATLAB يكتب 1j.
%en: A 12 volt source, and the first loop has a net j1 ohm (j5 − j4), and the coupling is j3 ohm. The second loop has 12 ohm and j6. The two KVL equations: j·I1 − j3·I2 = 12 and −j3·I1 + (12 + j6)·I2 = 0.
%en: We write them in a matrix. The symbol j in MATLAB is written 1j.
A = [1j, -3j; -3j, 12 + 6j];
b = [12; 0];
disp(A)
%check: A(2, 2) == 12 + 6j

%% Step 4: Solve
%ar: نحل بـ A \ b. نطبع كل تيار بالمقدار (abs) والزاوية (angle بالدرجات).
%en: We solve with A \ b. We print each current with its size (abs) and angle (angle, in degrees).
I = A \ b;
fprintf('I1 = %.2f A at %.2f degrees\n', abs(I(1)), angle(I(1)) * 180 / pi)
fprintf('I2 = %.2f A at %.2f degrees\n', abs(I(2)), angle(I(2)) * 180 / pi)
%check: abs(abs(I(1)) - 13.02) < 0.01 && abs(abs(I(2)) - 2.91) < 0.01 && abs(angle(I(2)) * 180 / pi - 14.04) < 0.01

%% Step 5: Check by hand steps
%ar: من المعادلة الثانية I1 = (2 − j4)·I2. وبالتعويض في الأولى (4 − j)·I2 = 12. نتأكد أن الطريقتين تعطيان نفس الجواب.
%en: From the second equation I1 = (2 − j4)·I2. Substituting in the first gives (4 − j)·I2 = 12. We make sure both ways give the same answer.
I2_hand = 12 / (4 - 1j);
I1_hand = (2 - 4j) * I2_hand;
fprintf('difference = %g\n', norm([I1_hand; I2_hand] - I))
%check: norm([I1_hand; I2_hand] - I) < 1e-9

%%! Project idea: what the coupling does
%ar: مشروع: نغيّر التقارن ωM من 0 إلى 5 أوم ونرسم |I1| و |I2|. بدون تقارن لا يمر تيار في الحلقة الثانية. وكلما زاد التقارن مر تيار أكبر.
%en: Project: we change the coupling ωM from 0 to 5 ohm and draw |I1| and |I2|. Without coupling no current flows in the second loop. And the more coupling, the more current flows.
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
%check: size_I2(1) == 0
