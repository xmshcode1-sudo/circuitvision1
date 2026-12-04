% Circuits 1 — Superposition
%title: Superposition, Checked Against the Full Solution
%ar-title: التراكب والتحقق بالحل الكامل
%lesson: c1-techniques-12
%course: circuits-1

%% Step 1: The 120 volt source alone
%ar: التراكب: نحل الدائرة والمصادر واحدًا واحدًا، ثم نجمع النتائج. أولًا مصدر 120 فولت وحده، ومصدر التيار 12 أمبير نرفعه (مفتوح).
%ar: معادلة العقدة: (v1 − 120) ÷ 6 + v1 ÷ 3 + v1 ÷ 6 = 0، فنجد v1 = 30. ثم تيار كل فرع = فرق الجهد ÷ مقاومته. نضع الاسم Ia للتيارات في هذه الحالة.
%en: Superposition: we solve the circuit with one source at a time, then add the results. First the 120 volt source alone, and the 12 amp current source is removed (open).
%en: The node equation: (v1 − 120) ÷ 6 + v1 ÷ 3 + v1 ÷ 6 = 0, so we find v1 = 30. Then the current of each branch = the voltage difference ÷ its resistance. We call the currents in this case Ia.
v1 = (120 / 6) / (1 / 6 + 1 / 3 + 1 / 6);
Ia = [(120 - v1) / 6, v1 / 3, v1 / 6, v1 / 6];
fprintf('v1 = %g V\n', v1)
disp(Ia)
%check: abs(v1 - 30) < 1e-12 && max(abs(Ia - [15 10 5 5])) < 1e-12

%% Step 2: The 12 amp source alone
%ar: ثانيًا مصدر 12 أمبير وحده، ومصدر الجهد 120 فولت نستبدله بسلك (قصر). نكتب معادلتي العقدتين v3 و v4 في مصفوفة ونحلها: v3 = −12 و v4 = −24. ثم نحسب التيارات Ib.
%en: Second the 12 amp source alone, and the 120 volt voltage source is replaced by a wire (short). We write the equations of the two nodes v3 and v4 in a matrix and solve them: v3 = −12 and v4 = −24. Then we find the currents Ib.
G = [1/3 + 1/6 + 1/2, -1/2; -1/2, 1/2 + 1/4];
v = G \ [0; -12];
Ib = [-v(1) / 6, v(1) / 3, (v(1) - v(2)) / 2, v(2) / 4];
fprintf('v3 = %g V, v4 = %g V\n', v(1), v(2))
disp(Ib)
%check: abs(v(1) + 12) < 1e-12 && abs(v(2) + 24) < 1e-12 && max(abs(Ib - [2 -4 6 -6])) < 1e-12

%% Step 3: Add the two results
%ar: التيار الحقيقي في كل فرع = ما يعطيه المصدر الأول وحده + ما يعطيه الثاني وحده. بالإشارات: التيار الرابع −1 أمبير، أي عكس السهم.
%en: The real current in each branch = what the first source gives alone + what the second gives alone. With the signs: the fourth current is −1 amp, that is opposite to the arrow.
I = Ia + Ib;
disp(I)
%check: max(abs(I - [17 6 11 -1])) < 1e-9

%% Step 4: Check with the full circuit
%ar: للتأكد نحل الدائرة كلها والمصدران معًا بمعادلتي عقدتين. إذا خرجت نفس التيارات فالتراكب صحيح.
%en: To make sure we solve the whole circuit with both sources together using two node equations. If the same currents come out, then superposition is right.
G2 = [1/6 + 1/3 + 1/2, -1/2; -1/2, 1/2 + 1/4];
v_full = G2 \ [120 / 6; -12];
I_full = [(120 - v_full(1)) / 6, v_full(1) / 3, (v_full(1) - v_full(2)) / 2, v_full(2) / 4];
disp(I_full)
%check: max(abs(I_full - I)) < 1e-9

%%! Project idea: power does not add up
%ar: مشروع: التراكب يصلح للجهد والتيار، لكن لا يصلح للقدرة لأن القدرة تعتمد على مربع التيار. قدرة المقاومة 3 أوم الحقيقية 108 واط، لكن جمع قدرتي الحالتين يعطي 348. خطأ!
%en: Project: superposition works for voltage and current, but not for power, because power depends on the square of the current. The real power of the 3 ohm resistor is 108 watts, but adding the powers of the two cases gives 348. Wrong!
true_power = 3 * I_full(2) ^ 2;
wrong_sum = 3 * Ia(2) ^ 2 + 3 * Ib(2) ^ 2;
fprintf('the real power in the 3 ohm resistor = %g W\n', true_power)
fprintf('the sum of the two partial powers = %g W (wrong)\n', wrong_sum)
%check: abs(true_power - 108) < 1e-9 && abs(wrong_sum - 348) < 1e-9
