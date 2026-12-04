% Circuits 1 — Node Voltages with Complex Numbers
%title: Node Voltages with Complex Matrices (Example 9.11)
%ar-title: جهود العقد بمصفوفة مركّبة (مثال 9.11)
%lesson: c1-sinusoidal-7
%course: circuits-1

%% Step 1: Write the node equations as a matrix
%ar: من المحاضرة معادلتا العقدتين: V1 (1.1 + j0.2) − V2 = 10.6 + j21.2، و −5 V1 + (4.8 + j0.6) V2 = 0. هما نفس معادلات الـ DC، لكن الأرقام مركبة.
%ar: نضع المعاملات في المصفوفة A، والطرف الأيمن في العمود b.
%en: From the lecture the equations of the two nodes: V1 (1.1 + j0.2) − V2 = 10.6 + j21.2, and −5 V1 + (4.8 + j0.6) V2 = 0. They are the same as the DC equations, but the numbers are complex.
%en: We put the numbers in front of the unknowns in the matrix A, and the right side in the column b.
A = [1.1 + 0.2j, -1; -5, 4.8 + 0.6j];
b = [10.6 + 21.2j; 0];
disp(A)
%check: size(A, 1) == 2 && abs(A(2, 2) - (4.8 + 0.6j)) < 1e-12

%% Step 2: Solve
%ar: الحل نفسه x = A \ b، حتى لو كانت الأرقام مركبة. MATLAB يتعامل معها تلقائيًا.
%en: The solution is the same x = A \ b, even if the numbers are complex. MATLAB handles them automatically.
V = A \ b;
fprintf('V1 = %.2f %+.2fj V\n', real(V(1)), imag(V(1)))
fprintf('V2 = %.2f %+.2fj V\n', real(V(2)), imag(V(2)))
%check: abs(V(1) - (68.4 - 16.8j)) < 0.01 && abs(V(2) - (68 - 26j)) < 0.01

%% Step 3: The currents of the branches
%ar: بعد جهود العقد نجد التيارات بقانون أوم: تيار كل فرع = فرق الجهد ÷ الممانعة. Ia من V1، و Ix بين العقدتين، و Ib و Ic من V2.
%en: After the node voltages we find the currents with Ohm's law: the current of each branch = the voltage difference ÷ the impedance. Ia from V1, Ix between the two nodes, and Ib and Ic from V2.
Ia = V(1) / 10;
Ix = (V(1) - V(2)) / (1 + 2j);
Ib = (V(2) - 20 * Ix) / 5;
Ic = V(2) / (-5j);
fprintf('Ia = %.2f %+.2fj A\n', real(Ia), imag(Ia))
fprintf('Ix = %.2f %+.2fj A\n', real(Ix), imag(Ix))
fprintf('Ib = %.2f %+.2fj A\n', real(Ib), imag(Ib))
fprintf('Ic = %.2f %+.2fj A\n', real(Ic), imag(Ic))
%check: abs(Ia - (6.84 - 1.68j)) < 0.01 && abs(Ix - (3.76 + 1.68j)) < 0.01 && abs(Ib - (-1.44 - 11.92j)) < 0.01 && abs(Ic - (5.2 + 13.6j)) < 0.01

%% Step 4: Check KCL
%ar: تيار المصدر 10.6 أمبير بزاوية صفر. يجب أن يتفرع إلى Ia و Ix، فمجموعهما يساوي 10.6. الجزء التخيلي شبه صفر.
%en: The source current is 10.6 amps at an angle of zero. It must split into Ia and Ix, so their sum equals 10.6. The imaginary part is almost zero.
total = Ia + Ix;
fprintf('Ia + Ix = %.4f %+.4fj A\n', real(total), imag(total))
%check: abs(total - 10.6) < 1e-9

%%! Project idea: the currents as arrows
%ar: مشروع: نرسم التيارات الأربعة أسهمًا في المستوى المركب. المجموع Ia + Ix يقع على المحور الحقيقي لأنه تيار المصدر.
%en: Project: we draw the four currents as arrows in the complex plane. The sum Ia + Ix lies on the real axis because it is the source current.
currents = [Ia Ix Ib Ic];
hold on
for k = 1:4
    plot([0 real(currents(k))], [0 imag(currents(k))], '-o', 'linewidth', 2)
end
hold off
grid on
axis equal
xlabel('real part (A)')
ylabel('imaginary part (A)')
legend('I_a', 'I_x', 'I_b', 'I_c')
title('Example 9.11: the branch currents as phasors')
