% Circuits 1 — Delta-to-Wye Transformation
%title: Delta-to-Wye in Example 3.7
%ar-title: تحويل دلتا إلى واي في مثال 3.7
%lesson: c1-resistive-5
%course: circuits-1

%% Step 1: The three sides of the delta
%ar: الدلتا مثلث من ثلاث مقاومات: 125 و 100 و 25 أوم. نجمعها لنحصل على المجموع 250. نحتاجه في كل قوانين التحويل.
%en: The delta is a triangle of three resistors: 125, 100 and 25 ohm. We add them to get the total 250. We need it in all the transformation rules.
Ra = 125;                                % ohms
Rb = 100;
Rc = 25;
delta_total = Ra + Rb + Rc;
fprintf('Total of the delta = %g ohm\n', delta_total)
%check: delta_total == 250

%% Step 2: Turn the delta into a wye
%ar: الواي نجمة من ثلاث مقاومات تلتقي في نقطة. كل مقاومة في الواي = حاصل ضرب المقاومتين المجاورتين لها في الدلتا ÷ مجموع الدلتا.
%en: The wye is a star of three resistors meeting at one point. Each resistor in the wye = the product of the two delta resistors next to it ÷ the total of the delta.
R1 = Rb * Ra / delta_total;
R2 = Ra * Rc / delta_total;
R3 = Rb * Rc / delta_total;
fprintf('R1 = %g, R2 = %g, R3 = %g ohm\n', R1, R2, R3)
%check: R1 == 50 && R2 == 12.5 && R3 == 10

%% Step 3: Now the circuit is easy
%ar: بعد التحويل صار عندنا مقاومات وراء بعض وجنب بعض: (10 + 40) جنب (12.5 + 37.5) = 25 أوم. ثم نضيف 5 و 50. المقاومة الكلية 80 أوم.
%en: After the change we have resistors in a row and side by side: (10 + 40) beside (12.5 + 37.5) = 25 ohm. Then we add 5 and 50. The total resistance is 80 ohm.
left_branch = R3 + 40;
right_branch = R2 + 37.5;
both_branches = left_branch * right_branch / (left_branch + right_branch);
total_resistance = 5 + R1 + both_branches;
fprintf('Total resistance = %g ohm\n', total_resistance)
%check: both_branches == 25 && total_resistance == 80

%% Step 4: The source current and power
%ar: المصدر 40 فولت. التيار = 40 ÷ 80 = 0.5 أمبير. والقدرة p = −التيار × 40، والإشارة السالبة تعني أن المصدر يعطي قدرة.
%en: The source is 40 volts. The current = 40 ÷ 80 = 0.5 amps. And the power p = −the current × 40, and the minus sign means the source delivers power.
source_current = 40 / total_resistance;
source_power = -source_current * 40;
fprintf('current = %g A\n', source_current)
fprintf('power of the source = %g W\n', source_power)
%check: source_current == 0.5 && source_power == -20

%%! Project idea: check without any transformation
%ar: مشروع: نحل نفس الدائرة بطريقة العقد بلا تحويل. ثلاث عقد وثلاث معادلات في مصفوفة. نتأكد أن تيار المصدر يخرج 0.5 أمبير أيضًا.
%en: Project: we solve the same circuit with the node method without any transformation. Three nodes and three equations in a matrix. We check that the source current comes out 0.5 amps too.
G = [1/5 + 1/100 + 1/125, -1/100, -1/125; ...
     -1/100, 1/100 + 1/25 + 1/40, -1/25; ...
     -1/125, -1/25, 1/125 + 1/25 + 1/37.5];
V = G \ [40 / 5; 0; 0];
current_from_nodes = (40 - V(1)) / 5;
fprintf('source current from the nodes = %g A\n', current_from_nodes)
%check: abs(current_from_nodes - 0.5) < 1e-12
