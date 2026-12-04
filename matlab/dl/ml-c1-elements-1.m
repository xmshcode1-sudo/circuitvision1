% Circuits 1 — Voltage and Current Sources
%title: Valid and Invalid Source Connections
%ar-title: توصيلات المصادر الصحيحة وغير المسموحة
%lesson: c1-elements-1
%course: circuits-1

%% Step 1: Two voltage sources side by side
%ar: مصدرا جهد جنب بعض (على التوازي) يجب أن يكون لهما نفس الجهد. وإلا يتعاركان: كل واحد يريد جهدًا مختلفًا على نفس السلكين.
first_source = 10;                       % volts
second_source = 10;                      % volts
if first_source == second_source
    disp('(a) valid: the two voltages agree')
else
    disp('(a) not permissible: the two voltages fight')
end
first_source = 10;
second_source = 5;
if first_source == second_source
    disp('(c) valid: the two voltages agree')
else
    disp('(c) not permissible: the two voltages fight')
end

%% Step 2: Two current sources in a row
%ar: مصدرا تيار وراء بعض (على التوالي) يجب أن يعطيا نفس التيار. لأن التيار في السلك الواحد لا يمكن أن يكون رقمين.
first_source = 5;                        % amps
second_source = 5;                       % amps
if first_source == second_source
    disp('(b) valid: the two currents agree')
else
    disp('(b) not permissible: the two currents fight')
end
first_source = 2;
second_source = 5;
if first_source == second_source
    disp('(d) valid: the two currents agree')
else
    disp('(d) not permissible: the two currents fight')
end

%% Step 3: A voltage source with a current source
%ar: مصدر جهد مع مصدر تيار: لا يوجد تعارض أبدًا. المصدر الأول يحدد الجهد، والثاني يحدد التيار.
disp('(e) valid: one decides the voltage, the other decides the current')

%% Step 4: A source that depends on something
%ar: مصدر جهد تابع قيمته ib ÷ 4 وضعناه جنب مصدر الجهد vg، والتيار ib = −8 أمبير. حتى يصح التوصيل يجب أن يساوي vg قيمة المصدر التابع.
%ar: ثم قدرة مصدر 8 أمبير = vg × 8.
ib = -8;                                 % amps
vg = ib / 4;                             % must be equal to the dependent source
power_of_8A = vg * 8;                    % watts
fprintf('vg = %g V\n', vg)
fprintf('Power of the 8 A source = %g W\n', power_of_8A)

%%! Project idea: find alpha (Example 4)
%ar: مشروع: مصدر تيار تابع قيمته α × vx مع مصدر تيار 15 أمبير، و vx = −25 فولت. حتى يصح التوصيل يجب أن يكون α × vx = −15. نجد α، ثم قدرة مصدر 25 فولت.
vx = -25;                                % volts
alpha = -15 / vx;                        % from alpha * vx = -15
power_of_25V = 25 * 15;                  % watts, absorbed
fprintf('alpha = %g A/V\n', alpha)
fprintf('Power of the 25 V source = %g W (absorbed)\n', power_of_25V)
