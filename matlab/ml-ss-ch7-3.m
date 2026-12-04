% Signals & Systems — Aliasing
%title: Aliasing: Which Frequency Comes Back?
%ar-title: التداخل الطيفي: أي تردد يرجع؟
%lesson: ss-ch7-3
%course: signals-systems

%% Step 1: The apparent frequency
%ar: بعد أخذ العيّنات بالتردد ωs ثم الاسترجاع بمرشح قطعه ωs ÷ 2، التردد الذي يظهر هو المسافة إلى أقرب مضاعف لـ ωs. القانون: |ω0 − ωs × round(ω0 ÷ ωs)|. نستعمل وحدة ωs ÷ 6، فـ ωs = 6.
%en: After taking samples at the frequency ωs then recovering with a filter whose cutoff is ωs ÷ 2, the frequency that appears is the distance to the nearest multiple of ωs. The law: |ω0 − ωs × round(ω0 ÷ ωs)|. We use the unit ωs ÷ 6, so ωs = 6.
ws = 6;
alias = @(w0) abs(w0 - ws * round(w0 / ws));
w0 = [1 2 4 5];
fprintf('w0 = %d ws/6 -> recovered %g ws/6\n', [w0; alias(w0)])
%check: isequal(alias(w0), [1 2 2 1])

%% Step 2: See the four cases
%ar: لكل حالة: الأصل (أزرق) والمسترجع (أحمر متقطع) والعينات (أسود). في الحالتين الأخيرتين المسترجع تردد أقل من الأصل: هذا هو التداخل.
%en: For each case: the original (blue) and the recovered (dashed red) and the samples (black). In the last two cases the recovered one is a lower frequency than the original: this is aliasing.
t = linspace(0, 3, 1500);
Ts = 2 * pi / ws;
n = 0:floor(3 / Ts);
for k = 1:4
    subplot(4, 1, k)
    plot(t, cos(w0(k) * t), t, cos(alias(w0(k)) * t), 'r--')
    hold on
    stem(n * Ts, cos(w0(k) * n * Ts), 'k', 'filled')
    hold off
    grid on
    title(sprintf('\\omega_0 = %d\\omega_s/6', w0(k)))
end
xlabel('t')

%% Step 3: The phase matters at exactly ωs ÷ 2
%ar: الإشارة cos(ωs t ÷ 2 + φ). عيناتها cos(πn + φ) = cos φ × (−1)^n. عند φ = −π ÷ 2 كل العينات صفر: اختفت الإشارة كلها!
%en: The signal cos(ωs t ÷ 2 + φ). Its samples cos(πn + φ) = cos φ × (−1)^n. At φ = −π ÷ 2 all the samples are zero: the whole signal disappeared!
n = 0:7;
for phi = [0 -pi / 4 -pi / 2]
    fprintf('phi = %6.3f: the samples %s\n', phi, num2str(round(cos(pi * n + phi) * 1e6) / 1e6))
end
%check: max(abs(cos(pi * n - pi / 2))) < 1e-12

%%! Project idea: the wagon-wheel effect
%ar: مشروع ممتع: عجلة تدور 23 دورة في الثانية وتصورها كاميرا 24 إطارًا في الثانية، فتبدو كأنها تدور ببطء إلى الخلف (−1 دورة في الثانية). نحسب الدوران الظاهر لعدة سرعات بنفس القانون.
%en: A fun project: a wheel turns 23 turns per second and a camera films it at 24 frames per second, so it looks like it turns slowly backwards (−1 turn per second). We find the apparent turning for a few speeds with the same law.
fps = 24;
speeds = [5 12 23 24 25 47];
shown = speeds - fps * round(speeds / fps);
for k = 1:numel(speeds)
    fprintf('the wheel %2d turns/s -> the camera shows %+g turns/s\n', speeds(k), shown(k))
end
%check: shown(3) == -1 && shown(4) == 0 && shown(5) == 1
