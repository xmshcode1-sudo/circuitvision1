% Signals & Systems — Complex Exponentials and Euler
%title: Complex Exponentials and Euler's Formula
%ar-title: الأسّيات المركّبة وصيغة أويلر
%lesson: ss-ch1-6
%course: signals-systems

%% Step 1: Euler's formula
%ar: الجيبية يمكن كتابتها كمجموع أسّيتين مركبتين: A cos(ω0 t + φ) = (A ÷ 2) e^(jφ) e^(jω0 t) + (A ÷ 2) e^(−jφ) e^(−jω0 t). نتأكد نقطة نقطة. الدالة exp تقبل أسًا مركبًا.
A = 3;
w0 = 5;
phi = 0.4;
t = linspace(0, 3, 500);
left_side = A * cos(w0 * t + phi);
right_side = (A / 2) * exp(1j * phi) * exp(1j * w0 * t) + (A / 2) * exp(-1j * phi) * exp(-1j * w0 * t);
fprintf('the biggest difference = %.2e\n', max(abs(left_side - right_side)))
fprintf('the biggest imaginary part = %.2e\n', max(abs(imag(right_side))))

%% Step 2: The period of e^(j5t)
%ar: زمن الدورة T0 = 2π ÷ ω0. نرسم الجزء الحقيقي (cos) والجزء التخيلي (sin) للأسّية e^(j5t).
T0 = 2 * pi / 5;
fprintf('T0 = %.4f s\n', T0)
z = exp(1j * 5 * t);
plot(t, real(z), t, imag(z), '--')
grid on
xlabel('t')
legend('Re = cos 5t', 'Im = sin 5t')
title('e^{j5t}')

%% Step 3: Discrete time, the frequency repeats
%ar: في الإشارة المتقطعة e^(j(ω0 + 2π) n) هي نفس e^(jω0 n) لكل n صحيح. لذلك يكفينا مجال ترددات طوله 2π فقط.
n = 0:20;
w0d = 0.3;
difference = max(abs(exp(1j * (w0d + 2 * pi) * n) - exp(1j * w0d * n)));
fprintf('the biggest difference = %.2e\n', difference)

%%! Project idea: a growing or fading spiral
%ar: مشروع: الأسّية e^((σ + jω) t) حلزون في المستوى المركب. الدالة plot3 ترسمه مع الزمن. إذا كانت σ سالبة يتلاشى الحلزون، وإذا كانت موجبة يكبر. هذه هي الأقطاب التي سنراها في لابلاس.
t = linspace(0, 6, 1500);
s = -0.3 + 4j;
z = exp(s * t);
figure
plot3(t, real(z), imag(z))
grid on
xlabel('t')
ylabel('Re')
zlabel('Im')
title('e^{(-0.3 + j4)t}')
view(35, 25)
