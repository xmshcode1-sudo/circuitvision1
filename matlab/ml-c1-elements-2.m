% Circuits 1 — Ohm's Law
%title: Ohm's Law and the Power of a Resistor
%ar-title: قانون أوم وقدرة المقاومة
%lesson: c1-elements-2
%course: circuits-1

%% Step 1: Voltage from current (circuit a)
%ar: قانون أوم: الجهد = المقاومة × التيار. في الدائرة (a) يمر 1 أمبير في مقاومة 8 أوم.
%ar: القدرة التي تضيعها المقاومة حرارة = الجهد × الجهد ÷ المقاومة.
%en: Ohm's law: voltage = resistance × current. In circuit (a), 1 amp passes through an 8 ohm resistor.
%en: The power the resistor loses as heat = voltage × voltage ÷ resistance.
current = 1;                             % amps
resistance = 8;                          % ohms
voltage_a = resistance * current;
power_a = voltage_a ^ 2 / resistance;
fprintf('(a) voltage = %g V, power = %g W\n', voltage_a, power_a)
%check: voltage_a == 8 && power_a == 8

%% Step 2: Current from voltage (circuit b)
%ar: أحيانًا يُعطى لنا مقلوب المقاومة، ويسمى الموصلية G وتقاس بالسيمنز. التيار = الموصلية × الجهد.
%ar: في الدائرة (b) الجهد 50 فولت والموصلية 0.2 سيمنز.
%en: Sometimes we are given the inverse of the resistance, called the conductance G, measured in siemens. Current = conductance × voltage.
%en: In circuit (b) the voltage is 50 volts and the conductance is 0.2 siemens.
conductance = 0.2;                       % siemens
voltage = 50;                            % volts
current_b = conductance * voltage;
power_b = voltage ^ 2 * conductance;
fprintf('(b) current = %g A, power = %g W\n', current_b, power_b)
%check: current_b == 10 && power_b == 500

%% Step 3: When the arrow points the other way
%ar: قانون أوم يكون بدون إشارة سالبة إذا كان التيار داخلًا من الطرف الموجب. إذا كان السهم بالعكس نضع إشارة سالبة.
%ar: لاحظ أن القدرة تبقى موجبة دائمًا في المقاومة، لأن الجهد والتيار يربّعان.
%en: Ohm's law has no minus sign if the current enters from the positive end. If the arrow is the other way we put a minus sign.
%en: Notice that the power in a resistor is always positive, because the voltage and current are squared.
voltage_c = -(1 * 20);                   % circuit (c): 1 A in 20 ohm, arrow the other way
power_c = voltage_c ^ 2 / 20;
current_d = -50 / 25;                    % circuit (d): 50 V on 25 ohm, arrow the other way
power_d = current_d ^ 2 * 25;
fprintf('(c) voltage = %g V, power = %g W\n', voltage_c, power_c)
fprintf('(d) current = %g A, power = %g W\n', current_d, power_d)
%check: voltage_c == -20 && power_c == 20 && current_d == -2 && power_d == 100

%% Step 4: Three ways to the same power
%ar: القدرة يمكن حسابها بثلاث طرق: الجهد × التيار، أو التيار × التيار × المقاومة، أو الجهد × الجهد ÷ المقاومة. كلها تعطي نفس الرقم.
%en: The power can be found in three ways: voltage × current, or current × current × resistance, or voltage × voltage ÷ resistance. All give the same number.
resistance = 8;
current = 1;
voltage = current * resistance;
fprintf('voltage x current = %g W\n', voltage * current)
fprintf('current x current x resistance = %g W\n', current ^ 2 * resistance)
fprintf('voltage x voltage / resistance = %g W\n', voltage ^ 2 / resistance)
%check: voltage * current == current ^ 2 * resistance && current ^ 2 * resistance == voltage ^ 2 / resistance

%%! Project idea: the i-v line of a resistor
%ar: مشروع: نرسم التيار مقابل الجهد لثلاث مقاومات. نحصل على خطوط مستقيمة، وميل كل خط يساوي الموصلية G = 1 ÷ R.
%en: Project: we draw the current against the voltage for three resistors. We get straight lines, and the slope of each line equals the conductance G = 1 ÷ R.
voltage = linspace(-50, 50, 101);
plot(voltage, voltage / 8, voltage, voltage / 20, voltage, voltage / 25)
grid on
xlabel('voltage (V)')
ylabel('current (A)')
legend('8 \Omega', '20 \Omega', '25 \Omega')
title('Current = G x voltage: the slope is the conductance')
