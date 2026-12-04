% Circuits 1 — The Sinusoidal Source
%title: The Sinusoidal Source (Example 9.1)
%ar-title: المصدر الجيبي (مثال 9.1)
%lesson: c1-sinusoidal-1
%course: circuits-1

%% Step 1: Frequency from the period
%ar: مثال 9.1: تيار جيبي قيمته العظمى 20 أمبير، وزمن الموجة الواحدة (الدورة) 1 ميلي ثانية. التردد = عدد الموجات في الثانية = 1 ÷ زمن الدورة.
peak = 20;                               % amps
period = 1e-3;                           % seconds
frequency = 1 / period;                  % hertz
fprintf('Frequency = %g Hz\n', frequency)

%% Step 2: Angular frequency
%ar: التردد الزاوي ω يقيس السرعة بالراديان في الثانية. موجة كاملة تساوي 2π راديان، فنضرب التردد في 2π.
w = 2 * pi * frequency;
fprintf('w = %g rad/s  (that is 2000 pi)\n', w)

%% Step 3: The phase angle
%ar: عند اللحظة t = 0 قيمة التيار 10 أمبير. المعادلة i(0) = 20 cos φ = 10، فيكون cos φ = 10 ÷ 20 = 0.5. الدالة acosd تعطي الزاوية بالدرجات: 60.
value_at_zero = 10;                      % amps
phi = acosd(value_at_zero / peak);       % degrees
fprintf('Phase angle = %g degrees\n', phi)

%% Step 4: The rms value
%ar: القيمة الفعّالة rms للموجة الجيبية = القيمة العظمى ÷ جذر 2. وهي قيمة التيار المستمر الذي يعطي نفس الحرارة.
i_rms = peak / sqrt(2);
fprintf('Irms = %.2f A\n', i_rms)

%% Step 5: Check rms from its definition
%ar: القيمة الفعّالة معناها: جذر (متوسط المربّع) خلال دورة. نربّع التيار في كل لحظة، ونحسب متوسطه بـ trapz، ثم نأخذ الجذر. نحصل على نفس الرقم.
t = linspace(0, period, 20001);
i = peak * cos(w * t + phi * pi / 180);
i_rms_numeric = sqrt(trapz(t, i .^ 2) / period);
fprintf('rms from the definition = %.5f A\n', i_rms_numeric)

%%! Project idea: draw the current
%ar: مشروع: نرسم i(t) = 20 cos(2000πt + 60°) لدورتين، ونضع معه خطًا متقطعًا عند القيمة الفعّالة.
t2 = linspace(0, 2 * period, 800);
plot(t2 * 1000, peak * cos(w * t2 + pi / 3), t2 * 1000, i_rms * ones(size(t2)), '--')
grid on
xlabel('time (ms)')
ylabel('current (A)')
legend('i(t)', 'I_{rms}')
title('Example 9.1: i(t) = 20 cos(2000\pi t + 60^\circ) A')
