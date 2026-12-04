% Circuits 1 — Average and Reactive Power
%title: Average and Reactive Power (Example 10.1)
%ar-title: القدرة المتوسطة والمفاعلة (مثال 10.1)
%lesson: c1-power-2
%course: circuits-1

%% Step 1: Write the current as a cosine
%ar: مثال 10.1: التيار i = 4 sin(ωt − 15°). قوانين القدرة تريد cos، ونعلم أن sin(x) = cos(x − 90°). فتصير زاوية التيار −15 − 90 = −105 درجة.
voltage_angle = 15;                      % degrees
current_angle = -15 - 90;                % sin turned into cos
fprintf('The current angle is %g degrees\n', current_angle)

%% Step 2: Find P and Q
%ar: الجهد 100 فولت والتيار 4 أمبير (قيمتان عظميان). P = (100 × 4 ÷ 2) cos(الفرق)، و Q = (100 × 4 ÷ 2) sin(الفرق).
difference = voltage_angle - current_angle;
P = 0.5 * 100 * 4 * cosd(difference);
Q = 0.5 * 100 * 4 * sind(difference);
fprintf('P = %.2f W\n', P)
fprintf('Q = %.2f VAR\n', Q)

%% Step 3: Read the signs
%ar: إذا كانت P سالبة فالشبكة تعطي قدرة متوسطة، وإذا كانت موجبة فهي تمتصها. والأمر نفسه مع Q للقدرة المفاعلة.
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

%% Step 4: A pure resistor, coil and capacitor
%ar: المقاومة: الفرق بين الزاويتين صفر، فتكون Q = 0. الملف: الفرق 90 درجة، فتكون P = 0. المكثف: الفرق −90 درجة، فتكون P = 0 و Q سالبة.
%ar: يعني المقاومة تستهلك قدرة حقيقية فقط، والملف والمكثف يتبادلان القدرة فقط.
angles = [0 90 -90];
names = {'resistor', 'coil', 'capacitor'};
for k = 1:3
    fprintf('%s: P = %g W, Q = %g VAR\n', names{k}, 50 * cosd(angles(k)), 50 * sind(angles(k)))
end

%%! Project idea: the power factor
%ar: مشروع: نرسم معامل القدرة cos(θ) من −90 إلى 90 درجة. على اليسار الحمل سعوي (المكثف)، وعلى اليمين حثي (الملف). وفي الوسط الحمل مقاومة وقيمته 1.
theta = -90:90;
plot(theta, cosd(theta))
grid on
xlabel('angle between voltage and current (degrees)')
ylabel('power factor')
title('Power factor: leading (left) and lagging (right)')
