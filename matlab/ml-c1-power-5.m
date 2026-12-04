% Circuits 1 — Power in a Circuit with a Line
%title: Load, Line and Source Power (Example 10.5)
%ar-title: قدرة الحمل والخط والمصدر (مثال 10.5)
%lesson: c1-power-5
%course: circuits-1

%% Step 1: Find the current
%ar: مثال 10.5: مصدر 250 فولت (rms) يغذي حملًا ممانعته 39 + j26 عبر خط ممانعته 1 + j4. الممانعتان على التوالي، فنجمعهما ونقسم الجهد على المجموع.
%en: Example 10.5: a 250 volt (rms) source feeds a load with impedance 39 + j26 through a line with impedance 1 + j4. The two impedances are in series, so we add them and divide the voltage by the total.
load_impedance = 39 + 26j;               % ohms
line_impedance = 1 + 4j;                 % ohms
source_voltage = 250;                    % volts rms
load_current = source_voltage / (load_impedance + line_impedance);
fprintf('current = %g %+gj A\n', real(load_current), imag(load_current))
fprintf('size %.0f A at the angle %.2f degrees\n', abs(load_current), angle(load_current) * 180 / pi)
%check: abs(load_current - (4 - 3j)) < 1e-12

%% Step 2: Voltage and power of the load
%ar: جهد الحمل = ممانعة الحمل × التيار. وقدرة الحمل المركبة S = V × (مرافق I). الجزء الحقيقي 975 واط.
%en: The load voltage = the load impedance × the current. And the complex power of the load S = V × (the conjugate of I). The real part is 975 watts.
load_voltage = load_impedance * load_current;
load_power = load_voltage * conj(load_current);
fprintf('load voltage = %g %+gj V\n', real(load_voltage), imag(load_voltage))
fprintf('load power = %g %+gj VA\n', real(load_power), imag(load_power))
%check: abs(load_power - (975 + 650j)) < 1e-9

%% Step 3: Power lost in the line
%ar: القدرة في الخط = (التيار)² × ممانعة الخط. الجزء الحقيقي 25 واط ضاعت حرارة في سلك الخط.
%en: The power in the line = (the current)² × the line impedance. The real part, 25 watts, was lost as heat in the line wire.
line_power = abs(load_current) ^ 2 * line_impedance;
fprintf('line power = %g %+gj VA\n', real(line_power), imag(line_power))
%check: abs(line_power - (25 + 100j)) < 1e-9

%% Step 4: Power of the source
%ar: المصدر يعطي قدرة، فنكتبها بإشارة سالبة: S = −V × (مرافق I).
%en: The source delivers power, so we write it with a minus sign: S = −V × (the conjugate of I).
source_power = -source_voltage * conj(load_current);
fprintf('source power = %g %+gj VA\n', real(source_power), imag(source_power))
%check: abs(source_power - (-1000 - 750j)) < 1e-9

%% Step 5: Everything adds up to zero
%ar: ما يعطيه المصدر يأخذه الحمل والخط. فمجموع القدرات المركبة الثلاث يساوي صفرًا.
%en: What the source delivers is taken by the load and the line. So the sum of the three complex powers is zero.
balance = load_power + line_power + source_power;
fprintf('the sum = %g\n', abs(balance))
%check: abs(balance) < 1e-9

%%! Project idea: why do we send power at high voltage?
%ar: مشروع: لنفس قدرة الحمل (975 واط) نرفع جهد المصدر عدة مرات. التيار يصغر بنفس النسبة، وخسارة الخط (التيار² × R) تصغر بمربع النسبة.
%en: Project: for the same load power (975 watts) we raise the source voltage several times. The current gets smaller by the same ratio, and the line loss (current² × R) gets smaller by the square of the ratio.
factor = 1:10;                           % how many times the voltage is raised
loss = (abs(load_current) ./ factor) .^ 2 * real(line_impedance);
semilogy(factor, loss, '-o')
grid on
xlabel('how many times the voltage is raised')
ylabel('line loss (W)')
title('Higher voltage, smaller current, much smaller line loss')
%check: abs(loss(1) - 25) < 1e-9 && abs(loss(2) - 6.25) < 1e-9
