% Circuits 2 — Series and Parallel Inductors and Capacitors
%title: Series and Parallel Combinations of Inductors and Capacitors
%ar-title: توصيل الملفات والمكثفات على التوالي والتوازي
%lesson: c2-lc-3
%course: circuits-2

%% Equivalent inductance
%ar: الملفات تتصرف كالمقاومات: على التوالي تُجمع، وعلى التوازي نستخدم القاعدة 1/L = Σ 1/Lk. المثال: 9 H على التوالي مع (3 H ∥ 6 H).
par = @(x) 1 / sum(1 ./ x);
Leq = 9 + par([3 6]);
fprintf('3 H || 6 H = %g H, Leq = %g H\n', par([3 6]), Leq)
%check: abs(par([3 6]) - 2) < 1e-12 && abs(Leq - 11) < 1e-12

%% Equivalent capacitance
%ar: المكثفات عكس ذلك: على التوازي تُجمع السعات، وعلى التوالي 1/C = Σ 1/Ck. المثال: 9 F على التوالي مع (3 F ∥ 6 F).
Cpar = 3 + 6;
Ceq = par([9 Cpar]);
fprintf('3 F || 6 F = %g F, Ceq = %g F\n', Cpar, Ceq)
%check: abs(Cpar - 9) < 1e-12 && abs(Ceq - 4.5) < 1e-12

%% The same rule for any number of elements
%ar: نكتب الدالة مرة واحدة ونطبقها على أي عدد من العناصر: خمسة ملفات 10 H على التوازي تعطي 2 H، وخمسة مكثفات 10 F على التوالي تعطي 2 F.
fprintf('five 10 H in parallel: %g H, five 10 F in series: %g F\n', par(10*ones(1, 5)), par(10*ones(1, 5)))
%check: abs(par(10*ones(1, 5)) - 2) < 1e-12

%%! Project idea: sweep one inductor
%ar: مشروع: نغيّر الملف 6 H إلى قيم من 1 إلى 40 H ونرسم المكافئ. التوازي يجعل المكافئ أقل من أصغر ملف دائمًا، فلا يتجاوز 9 + 3 = 12 H أبدًا.
L2 = linspace(1, 40, 200);
Lq = arrayfun(@(x) 9 + par([3 x]), L2);
plot(L2, Lq, 6, 11, 'o'); grid on; ylim([9 12.5])
xlabel('L_2 (H)'); ylabel('L_{eq} (H)'); title('L_{eq} = 9 + 3 || L_2 never reaches 12 H')
