% Circuits 1 — Average and Reactive Power
%title: Average and Reactive Power (Example 10.1)
%ar-title: القدرة المتوسطة والمفاعلة (مثال 10.1)
%lesson: c1-power-2
%course: circuits-1

%% Step 1: Write the current as a cosine
%ar: مثال 10.1: التيار i = 4 sin(ωt − 15°). قوانين القدرة تريد cos، ونعلم أن sin(x) = cos(x − 90°). فتصير زاوية التيار −15 − 90 = −105 درجة.
%en: Example 10.1: the current is i = 4 sin(ωt − 15°). The power rules want cos, and we know sin(x) = cos(x − 90°). So the current angle becomes −15 − 90 = −105 degrees.
voltage_angle = 15;                      % degrees
current_angle = -15 - 90;                % sin turned into cos
fprintf('The current angle is %g degrees\n', current_angle)
%check: current_angle == -105

%% Step 2: Find P and Q
%ar: الجهد 100 فولت والتيار 4 أمبير (قيمتان عظميان). P = (100 × 4 ÷ 2) cos(الفرق)، و Q = (100 × 4 ÷ 2) sin(الفرق).
%en: The voltage is 100 volts and the current is 4 amps (peak values). P = (100 × 4 ÷ 2) cos(the difference), and Q = (100 × 4 ÷ 2) sin(the difference).
difference = voltage_angle - current_angle;
P = 0.5 * 100 * 4 * cosd(difference);
Q = 0.5 * 100 * 4 * sind(difference);
fprintf('P = %.2f W\n', P)
fprintf('Q = %.2f VAR\n', Q)
%check: abs(P + 100) < 1e-9 && abs(Q - 173.2051) < 1e-4

%% Step 3: Read the signs
%ar: إذا كانت P سالبة فالشبكة تعطي قدرة متوسطة، وإذا كانت موجبة فهي تمتصها. والأمر نفسه مع Q للقدرة المفاعلة.
%en: If P is negative the network delivers average power, and if it is positive it absorbs it. The same goes for Q with the reactive power.
if P < 0
    disp('P is negative: the network delivers average power')
else
    disp('P is positive: the network absorbs average power')
end
if Q < 0
    disp('Q is negative: the network delivers reactive power')
else
    disp('Q is positive: the network absorbs reactive power')
end
%check: P < 0 && Q > 0

%% Step 4: A pure resistor, coil and capacitor
%ar: المقاومة: الفرق بين الزاويتين صفر، فتكون Q = 0. الملف: الفرق 90 درجة، فتكون P = 0. المكثف: الفرق −90 درجة، فتكون P = 0 و Q سالبة.
%ar: يعني المقاومة تستهلك قدرة حقيقية فقط، والملف والمكثف يتبادلان القدرة فقط.
%en: The resistor: the difference between the two angles is zero, so Q = 0. The coil: the difference is 90 degrees, so P = 0. The capacitor: the difference is −90 degrees, so P = 0 and Q is negative.
%en: So the resistor uses only real power, and the coil and the capacitor only exchange power.
angles = [0 90 -90];
names = {'resistor', 'coil', 'capacitor'};
for k = 1:3
    fprintf('%s: P = %g W, Q = %g VAR\n', names{k}, 50 * cosd(angles(k)), 50 * sind(angles(k)))
end
%check: 50 * cosd(90) == 0 && 50 * sind(0) == 0 && 50 * sind(-90) == -50

%%! Project idea: the power factor
%ar: مشروع: نرسم معامل القدرة cos(θ) من −90 إلى 90 درجة. على اليسار الحمل سعوي (المكثف)، وعلى اليمين حثي (الملف). وفي الوسط الحمل مقاومة وقيمته 1.
%en: Project: we draw the power factor cos(θ) from −90 to 90 degrees. On the left the load is capacitive (a capacitor), on the right it is inductive (a coil). In the middle the load is a resistor and the value is 1.
theta = -90:90;
plot(theta, cosd(theta))
grid on
xlabel('angle between voltage and current (degrees)')
ylabel('power factor')
title('Power factor: leading (left) and lagging (right)')
