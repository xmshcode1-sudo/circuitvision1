% Circuits 1 — Ohm's Law
%title: Ohm's Law and the Power of a Resistor
%ar-title: قانون أوم وقدرة المقاومة
%lesson: c1-elements-2
%course: circuits-1

%% Step 1: Voltage from current (circuit a)
%ar: قانون أوم: الجهد = المقاومة × التيار. في الدائرة (a) يمر 1 أمبير في مقاومة 8 أوم.
%ar: القدرة التي تضيعها المقاومة حرارة = الجهد × الجهد ÷ المقاومة.
current = 1;                             % amps
resistance = 8;                          % ohms
voltage_a = resistance * current;
power_a = voltage_a ^ 2 / resistance;
fprintf('(a) voltage = %g V, power = %g W\n', voltage_a, power_a)

%% Step 2: Current from voltage (circuit b)
%ar: أحيانًا يُعطى لنا مقلوب المقاومة، ويسمى الموصلية G وتقاس بالسيمنز. التيار = الموصلية × الجهد.
%ar: في الدائرة (b) الجهد 50 فولت والموصلية 0.2 سيمنز.
conductance = 0.2;                       % siemens
voltage = 50;                            % volts
current_b = conductance * voltage;
power_b = voltage ^ 2 * conductance;
fprintf('(b) current = %g A, power = %g W\n', current_b, power_b)

%% Step 3: When the arrow points the other way
%ar: قانون أوم يكون بدون إشارة سالبة إذا كان التيار داخلًا من الطرف الموجب. إذا كان السهم بالعكس نضع إشارة سالبة.
%ar: لاحظ أن القدرة تبقى موجبة دائمًا في المقاومة، لأن الجهد والتيار يربّعان.
voltage_c = -(1 * 20);                   % circuit (c): 1 A in 20 ohm, arrow the other way
power_c = voltage_c ^ 2 / 20;
current_d = -50 / 25;                    % circuit (d): 50 V on 25 ohm, arrow the other way
power_d = current_d ^ 2 * 25;
fprintf('(c) voltage = %g V, power = %g W\n', voltage_c, power_c)
fprintf('(d) current = %g A, power = %g W\n', current_d, power_d)

%% Step 4: Three ways to the same power
%ar: القدرة يمكن حسابها بثلاث طرق: الجهد × التيار، أو التيار × التيار × المقاومة، أو الجهد × الجهد ÷ المقاومة. كلها تعطي نفس الرقم.
resistance = 8;
current = 1;
voltage = current * resistance;
fprintf('voltage x current = %g W\n', voltage * current)
fprintf('current x current x resistance = %g W\n', current ^ 2 * resistance)
fprintf('voltage x voltage / resistance = %g W\n', voltage ^ 2 / resistance)

%%! Project idea: the i-v line of a resistor
%ar: مشروع: نرسم التيار مقابل الجهد لثلاث مقاومات. نحصل على خطوط مستقيمة، وميل كل خط يساوي الموصلية G = 1 ÷ R.
voltage = linspace(-50, 50, 101);
plot(voltage, voltage / 8, voltage, voltage / 20, voltage, voltage / 25)
grid on
xlabel('voltage (V)')
ylabel('current (A)')
legend('8 \Omega', '20 \Omega', '25 \Omega')
title('Current = G x voltage: the slope is the conductance')
