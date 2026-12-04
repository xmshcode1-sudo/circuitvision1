% Signals & Systems — Is the Sum Periodic?
%title: Is the Sum Periodic?
%ar-title: هل المجموع دوري؟
%lesson: ss-ch1-2
%course: signals-systems

%% Step 1: The period of each sinusoid
%ar: زمن الدورة T = 2π ÷ ω. نضع الترددات الزاوية الثلاثة في متجه واحد، فنحسب الأزمنة الثلاثة دفعة واحدة.
%en: The period T = 2π ÷ ω. We put the three angular frequencies in one vector, so we find the three periods at once.
w = [10 * pi, 20 * pi, 31];
T = 2 * pi ./ w;
fprintf('T1 = %.4f s\n', T(1))
fprintf('T2 = %.4f s\n', T(2))
fprintf('T3 = %.4f s\n', T(3))
%check: abs(T(1) - 0.2) < 1e-12 && abs(T(2) - 0.1) < 1e-12 && abs(T(3) - 0.2027) < 1e-4

%% Step 2: The sum of the first two
%ar: المجموع دوري إذا كانت نسبة الزمنين عددًا كسريًا. الدالة rat تكتب العدد على شكل كسر p ÷ q. هنا T1 ÷ T2 = 2 = 2 ÷ 1 بالضبط، فالمجموع دوري. وزمنه الجديد = q × T1.
%en: The sum is periodic if the ratio of the two periods is a fraction. The function rat writes a number as a fraction p ÷ q. Here T1 ÷ T2 = 2 = 2 ÷ 1 exactly, so the sum is periodic. And its new period = q × T1.
ratio = T(1) / T(2);
[p, q] = rat(ratio);
T_sum = q * T(1);
fprintf('T1 / T2 = %g = %d / %d\n', ratio, p, q)
fprintf('the sum is periodic, its period = %g s\n', T_sum)
%check: p == 2 && q == 1 && abs(T_sum - 0.2) < 1e-12

%% Step 3: The sum of the first and the third
%ar: الآن النسبة T1 ÷ T3 = 31 ÷ (10π). فيها π، فهي ليست كسرًا. حتى لو طلبنا من rat دقة 12 رقمًا لا تجد إلا كسرًا ضخمًا. فهذا المجموع ليس دوريًا.
%en: Now the ratio T1 ÷ T3 = 31 ÷ (10π). It has π in it, so it is not a fraction. Even if we ask rat for 12 digits it finds only a huge fraction. So this sum is not periodic.
ratio2 = T(1) / T(3);
[p2, q2] = rat(ratio2, 1e-12);
fprintf('T1 / T3 = %.10f\n', ratio2)
fprintf('needs the huge fraction %d / %d, so it is not periodic\n', p2, q2)
%check: q2 > 100000

%% Step 4: See it
%ar: نرسم المجموعين. الأول يتكرر كل 0.2 ثانية. الثاني لا يكرر نفسه تمامًا أبدًا.
%en: We draw the two sums. The first repeats every 0.2 seconds. The second never repeats itself exactly.
time = linspace(0, 1, 4000);
x4 = sin(10 * pi * time) + sin(20 * pi * time);
x5 = sin(10 * pi * time) + sin(31 * time);
subplot(2, 1, 1)
plot(time, x4)
grid on
title('x_4 = sin(10\pi t) + sin(20\pi t): period 0.2 s')
subplot(2, 1, 2)
plot(time, x5)
grid on
title('x_5 = sin(10\pi t) + sin(31t): not periodic')
xlabel('t (s)')

%% Step 5: Discrete signals
%ar: في الإشارة المتقطعة الدورة N = 2π × k ÷ ω0 ويجب أن تكون عددًا صحيحًا. للمجموع نأخذ المضاعف المشترك الأصغر lcm: lcm(6, 8) = 24.
%en: In a discrete signal the period N = 2π × k ÷ ω0 and it must be a whole number. For the sum we take the least common multiple lcm: lcm(6, 8) = 24.
N1 = 2 * pi / (pi / 3);
N2 = 2 * pi / (pi / 4);
N0 = lcm(round(N1), round(N2));
fprintf('N1 = %g, N2 = %g, N0 = %d\n', N1, N2, N0)
%check: abs(N1 - 6) < 1e-9 && abs(N2 - 8) < 1e-9 && N0 == 24

%% Step 6: Check that it repeats
%ar: نتأكد: نحسب الإشارة ونقارن كل قيمة بالقيمة بعدها بـ 24 خطوة. الفرق شبه صفر.
%en: We make sure: we compute the signal and compare each value with the value 24 steps later. The difference is almost zero.
n = 0:100;
x = cos(pi * n / 3) + sin(pi * n / 4);
difference = max(abs(x(1 + 24:end) - x(1:end - 24)));
fprintf('the biggest difference = %.2e\n', difference)
%check: difference < 1e-9

%%! Project idea: a periodicity tester
%ar: مشروع: نختبر ثلاث مجموعات من الترددات: هل مجموعها دوري، وما زمنه؟ لكل مجموعة نقارن النسبة بكسر بسيط، فإن كان المقام صغيرًا فهي دورية.
%en: Project: we test three sets of frequencies: is their sum periodic, and what is its period? For each set we compare the ratio with a simple fraction, and if the bottom is small it is periodic.
tests = {[10 * pi, 20 * pi], [10 * pi, 31], [4, 6]};
for k = 1:numel(tests)
    w_set = tests{k};
    T_set = 2 * pi ./ w_set;
    ratio_k = T_set(1) / T_set(2);
    [pk, qk] = rat(ratio_k, 1e-9);
    if qk < 1000
        fprintf('set %d: periodic, period = %.4f s\n', k, qk * T_set(1))
    else
        fprintf('set %d: not periodic\n', k)
    end
end
