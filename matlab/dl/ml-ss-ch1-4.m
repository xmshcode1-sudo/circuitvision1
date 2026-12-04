% Signals & Systems — Even and Odd Parts
%title: Even and Odd Parts
%ar-title: الجزء الزوجي والجزء الفردي
%lesson: ss-ch1-4
%course: signals-systems

%% Step 1: A signal on a balanced axis
%ar: لنحسب x[−n] بسهولة نجعل محور n متماثلًا حول الصفر، من −8 إلى 8. عندها x[−n] هي نفس المتجه مقلوبًا، وهذا ما تفعله fliplr. الإشارة درجة: A لـ n ≥ 0 وصفر قبل ذلك.
A = 1;
n = -8:8;
x = A * (n >= 0);
x_reversed = fliplr(x);
fprintf('x[0] = %g, x[-1] = %g\n', x(n == 0), x(n == -1))

%% Step 2: The two parts
%ar: الجزء الزوجي xe = ½ × (x[n] + x[−n]). والجزء الفردي xo = ½ × (x[n] − x[−n]). مجموعهما يعطي x. الزوجي متماثل، والفردي متماثل بإشارة عكسية.
xe = (x + x_reversed) / 2;
xo = (x - x_reversed) / 2;
fprintf('xe at n = -1, 0, 1: %g %g %g\n', xe(n == -1), xe(n == 0), xe(n == 1))
fprintf('xo at n = -1, 0, 1: %g %g %g\n', xo(n == -1), xo(n == 0), xo(n == 1))

%% Step 3: Check the sum
%ar: نتأكد أن xe + xo يساوي x فعلًا. أكبر فرق صفر.
difference = max(abs(xe + xo - x));
fprintf('the biggest difference = %g\n', difference)

%% Step 4: Draw
%ar: ثلاثة رسومات stem فوق بعض: الإشارة، ثم جزؤها الزوجي، ثم جزؤها الفردي.
subplot(3, 1, 1)
stem(n, x, 'filled')
grid on
title('x[n] = A u[n]')
subplot(3, 1, 2)
stem(n, xe, 'filled')
grid on
title('even part')
subplot(3, 1, 3)
stem(n, xo, 'filled')
grid on
title('odd part')
xlabel('n')

%%! Project idea: the energy splits too
%ar: مشروع: نأخذ إشارة أخرى ونقسمها إلى زوجي وفردي. نتأكد أن الطاقة تنقسم أيضًا: E = Ee + Eo. لأن الجزأين لا يتداخلان.
y = (0.8 .^ abs(n)) .* (n >= -3) + 0.3 * n .* (abs(n) <= 4);
y_reversed = fliplr(y);
ye = (y + y_reversed) / 2;
yo = (y - y_reversed) / 2;
fprintf('E = %.4f\n', sum(y .^ 2))
fprintf('Ee + Eo = %.4f\n', sum(ye .^ 2) + sum(yo .^ 2))
