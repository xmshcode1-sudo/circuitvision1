% Signals & Systems — Energy and Power
%title: Energy and Power, Numerically
%ar-title: الطاقة والقدرة عدديًا
%lesson: ss-ch1-3
%course: signals-systems

%% Step 1: The energy of a decaying signal
%ar: الطاقة E = مساحة مربع الإشارة، أي التكامل لـ |x|² من 0 إلى ما لا نهاية. الدالة integral تحسبه بالأرقام، والكلمة Inf تعني ما لا نهاية. الإشارة A × e^(−a t) مع A = 2 و a = 3. القانون: E = A² ÷ (2a).
%en: The energy E = the area of the square of the signal, that is the integral of |x|² from 0 to infinity. The function integral finds it with numbers, and the word Inf means infinity. The signal A × e^(−a t) with A = 2 and a = 3. The law: E = A² ÷ (2a).
A = 2;
a = 3;
E = integral(@(t) (A * exp(-a * t)) .^ 2, 0, Inf);
fprintf('E by numbers = %.6f\n', E)
fprintf('E by the law = %.6f\n', A ^ 2 / (2 * a))
%check: abs(E - A ^ 2 / (2 * a)) < 1e-9

%% Step 2: The power of a cosine
%ar: القدرة P = متوسط مربع الإشارة على دورة واحدة. للجيبية A × cos(...) القدرة A² ÷ 2 مهما كان التردد والطور. نتأكد بالتكامل على دورة واحدة ثم القسمة على زمنها.
%en: The power P = the average of the square of the signal over one period. For the sinusoid A × cos(...) the power is A² ÷ 2 whatever the frequency and the phase. We make sure with an integral over one period then dividing by its time.
w0 = 5;
phase = 0.7;
T0 = 2 * pi / w0;
P = integral(@(t) (A * cos(w0 * t + phase)) .^ 2, 0, T0) / T0;
fprintf('P = %.6f\n', P)
fprintf('A^2 / 2 = %g\n', A ^ 2 / 2)
%check: abs(P - 2) < 1e-9

%% Step 3: A discrete step
%ar: الإشارة x[n] = A لكل n ≥ 0 (درجة). نحسب الطاقة والقدرة على نافذة من −N إلى N. الطاقة تكبر بلا حد مع N، لكن القدرة تقترب من A² ÷ 2 = 2.
%en: The signal x[n] = A for every n ≥ 0 (a step). We find the energy and power over a window from −N to N. The energy grows without limit as N grows, but the power approaches A² ÷ 2 = 2.
for N = [10 100 1000 10000]
    energy_N = A ^ 2 * (N + 1);
    power_N = energy_N / (2 * N + 1);
    fprintf('N = %5d: energy = %8g, power = %.5f\n', N, energy_N, power_N)
end
%check: abs(A ^ 2 * 10001 / 20001 - 2) < 1e-3

%% Step 4: Draw the power
%ar: نرسم القدرة مقابل N. تقترب من الخط 2 وتستقر عنده.
%en: We draw the power against N. It approaches the line 2 and settles there.
N_list = 1:2000;
semilogx(N_list, A ^ 2 * (N_list + 1) ./ (2 * N_list + 1))
grid on
xlabel('N')
ylabel('P_N')
title('The power of a discrete step approaches A^2 / 2')

%%! Project idea: energy signal or power signal?
%ar: مشروع: نحكم على إشارة مسجلة. نحسب الطاقة حتى 25 ثانية ثم حتى 50 ثانية. إذا لم تتغير فهي إشارة طاقة (محدودة). إذا زادت فهي إشارة قدرة.
%en: Project: we judge a recorded signal. We find the energy up to 25 seconds then up to 50 seconds. If it did not change it is an energy signal (limited). If it grew it is a power signal.
t = linspace(0, 50, 50001);
dt = t(2) - t(1);
names = {'exp(-t)', 'cos(2t)'};
signals = {exp(-t), cos(2 * t)};
for k = 1:2
    x = signals{k};
    E_25 = sum(x(t <= 25) .^ 2) * dt;
    E_50 = sum(x .^ 2) * dt;
    if abs(E_50 - E_25) < 1e-3 * E_50
        kind = 'energy signal';
    else
        kind = 'power signal';
    end
    fprintf('%-8s E(25) = %8.3f, E(50) = %8.3f -> %s\n', names{k}, E_25, E_50, kind)
end
