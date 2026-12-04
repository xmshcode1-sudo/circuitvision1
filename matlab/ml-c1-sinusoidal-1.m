% Circuits 1 — The Sinusoidal Source
%title: The Sinusoidal Source (Example 9.1)
%ar-title: المصدر الجيبي (مثال 9.1)
%lesson: c1-sinusoidal-1
%course: circuits-1

%% Step 1: Frequency from the period
%ar: مثال 9.1: تيار جيبي قيمته العظمى 20 أمبير، وزمن الموجة الواحدة (الدورة) 1 ميلي ثانية. التردد = عدد الموجات في الثانية = 1 ÷ زمن الدورة.
%en: Example 9.1: a sinusoidal current with a peak value of 20 amps, and the time of one wave (the period) is 1 millisecond. The frequency = the number of waves in one second = 1 ÷ the period.
peak = 20;                               % amps
period = 1e-3;                           % seconds
frequency = 1 / period;                  % hertz
fprintf('Frequency = %g Hz\n', frequency)
%check: abs(frequency - 1000) < 1e-9

%% Step 2: Angular frequency
%ar: التردد الزاوي ω يقيس السرعة بالراديان في الثانية. موجة كاملة تساوي 2π راديان، فنضرب التردد في 2π.
%en: The angular frequency ω measures the speed in radians per second. One full wave equals 2π radians, so we multiply the frequency by 2π.
w = 2 * pi * frequency;
fprintf('w = %g rad/s  (that is 2000 pi)\n', w)
%check: abs(w - 2000 * pi) < 1e-9

%% Step 3: The phase angle
%ar: عند اللحظة t = 0 قيمة التيار 10 أمبير. المعادلة i(0) = 20 cos φ = 10، فيكون cos φ = 10 ÷ 20 = 0.5. الدالة acosd تعطي الزاوية بالدرجات: 60.
%en: At the moment t = 0 the current is 10 amps. The equation i(0) = 20 cos φ = 10, so cos φ = 10 ÷ 20 = 0.5. The function acosd gives the angle in degrees: 60.
value_at_zero = 10;                      % amps
phi = acosd(value_at_zero / peak);       % degrees
fprintf('Phase angle = %g degrees\n', phi)
%check: abs(phi - 60) < 1e-9

%% Step 4: The rms value
%ar: القيمة الفعّالة rms للموجة الجيبية = القيمة العظمى ÷ جذر 2. وهي قيمة التيار المستمر الذي يعطي نفس الحرارة.
%en: The rms value of a sine wave = the peak value ÷ the square root of 2. It is the value of the DC current that gives the same heat.
i_rms = peak / sqrt(2);
fprintf('Irms = %.2f A\n', i_rms)
%check: abs(i_rms - 14.142) < 1e-3

%% Step 5: Check rms from its definition
%ar: القيمة الفعّالة معناها: جذر (متوسط المربّع) خلال دورة. نربّع التيار في كل لحظة، ونحسب متوسطه بـ trapz، ثم نأخذ الجذر. نحصل على نفس الرقم.
%en: The rms value means: the root of (the average of the square) over one period. We square the current at every moment, find its average with trapz, then take the root. We get the same number.
t = linspace(0, period, 20001);
i = peak * cos(w * t + phi * pi / 180);
i_rms_numeric = sqrt(trapz(t, i .^ 2) / period);
fprintf('rms from the definition = %.5f A\n', i_rms_numeric)
%check: abs(i_rms_numeric - peak / sqrt(2)) < 1e-6

%%! Project idea: draw the current
%ar: مشروع: نرسم i(t) = 20 cos(2000πt + 60°) لدورتين، ونضع معه خطًا متقطعًا عند القيمة الفعّالة.
%en: Project: we draw i(t) = 20 cos(2000πt + 60°) for two periods, and put a dashed line at the rms value next to it.
t2 = linspace(0, 2 * period, 800);
plot(t2 * 1000, peak * cos(w * t2 + pi / 3), t2 * 1000, i_rms * ones(size(t2)), '--')
grid on
xlabel('time (ms)')
ylabel('current (A)')
legend('i(t)', 'I_{rms}')
title('Example 9.1: i(t) = 20 cos(2000\pi t + 60^\circ) A')
