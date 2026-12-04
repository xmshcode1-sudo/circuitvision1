% Signals & Systems — The Convolution Sum
%title: The Convolution Sum with conv
%ar-title: مجموع الالتفاف بالدالة conv
%lesson: ss-ch2-1
%course: signals-systems

%% Step 1: Convolution with conv
%ar: نظام استجابته للدفعة h[n] = 1 عند n = 0 و 1 و 2. الدخل x[0] = 0.5 و x[1] = 2. الدالة conv(x, h) تحسب الخرج y[n] = مجموع x[k] × h[n − k] مباشرة. طول الناتج = طول x + طول h − 1، أي 4.
x = [0.5 2];
h = [1 1 1];
y = conv(x, h);
n = 0:numel(y) - 1;
fprintf('y[%d] = %g\n', [n; y])

%% Step 2: The same as shifted copies
%ar: الالتفاف هو مجموع نسخ من h، كل نسخة مزاحة ومضروبة في قيمة من الدخل: 0.5 × h[n] + 2 × h[n−1]. نبنيهما بأيدينا ونقارن.
copy1 = [0.5 * h, 0];
copy2 = [0, 2 * h];
by_hand = copy1 + copy2;
fprintf('by hand: %s\n', num2str(by_hand))

%% Step 3: Draw the pieces
%ar: الأمر subplot(3,1,k) يقسم النافذة إلى ثلاثة رسوم فوق بعض ويختار الرسم رقم k. الأول والثاني هما النسختان المزاحتان من h. والثالث مجموعهما، وهو نفس ناتج conv. هكذا نرى الالتفاف بأعيننا.
subplot(3, 1, 1)
stem(0:3, copy1, 'filled')
grid on
title('0.5 h[n]')
xlim([-0.5 3.5])
subplot(3, 1, 2)
stem(0:3, copy2, 'filled')
grid on
title('2 h[n-1]')
xlim([-0.5 3.5])
subplot(3, 1, 3)
stem(n, y, 'filled')
grid on
title('y[n] = x[n] * h[n]')
xlabel('n')
xlim([-0.5 3.5])

%%! Project idea: an echo
%ar: مشروع: الصدى نظام LTI استجابته h = δ[n] + 0.6 × δ[n − D]. أي الصوت الأصلي ثم نسخة أضعف بعد D خطوة. نجربه على إشارة قصيرة. وعلى تسجيل صوتي حقيقي نستخدم audioread ثم conv ثم sound.
D = 5;
h_echo = [1, zeros(1, D - 1), 0.6];
x_short = [1 0.5 0.25 0 0 0 0 0];
y_echo = conv(x_short, h_echo);
fprintf('the output with an echo: %s\n', num2str(y_echo))
