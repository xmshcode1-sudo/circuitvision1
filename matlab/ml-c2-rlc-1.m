% Circuits 2 — Parallel RLC: the characteristic equation
%title: The Characteristic Equation of the Parallel RLC Circuit and the Type of Response
%ar-title: المعادلة المميزة لدائرة RLC المتوازية ونوع الاستجابة
%lesson: c2-rlc-1
%course: circuits-2

%% Roots and the type
%ar: المعادلة المميزة s² + (1/RC) s + 1/(LC) = 0 جذراها s = −α ± √(α² − ω0²) حيث α = 1/(2RC) و ω0² = 1/(LC). المثال R = 200 Ω و L = 50 mH و C = 0.2 µF: فوق التخميد.
R = 200; L = 50e-3; C = 0.2e-6;
alpha = 1 / (2*R*C); w02 = 1 / (L*C);
s = roots([1, 2*alpha, w02]);
fprintf('alpha = %g rad/s, w0^2 = %g, roots: %g and %g rad/s\n', alpha, w02, s(1), s(2))
if alpha^2 > w02, disp('overdamped'), elseif alpha^2 == w02, disp('critically damped'), else, disp('underdamped'), end
%check: abs(alpha - 1.25e4) < 1e-6 && abs(w02 - 1e8) < 1e-3 && abs(sort(s)' - [-20000 -5000]) < 1e-3

%% Underdamped: R = 312.5 ohm
%ar: بزيادة R إلى 312.5 Ω يصغر α إلى 8000 فيصير α² < ω0² والجذران مركبان: s = −8000 ± j6000 والاستجابة تحت التخميد.
R2 = 312.5; alpha2 = 1 / (2*R2*C);
s2 = roots([1, 2*alpha2, w02]);
fprintf('R = %g ohm: alpha = %g, roots = %g %+gj and %g %+gj\n', R2, alpha2, real(s2(1)), imag(s2(1)), real(s2(2)), imag(s2(2)))
%check: abs(alpha2 - 8000) < 1e-6 && abs(abs(imag(s2(1))) - 6000) < 1e-6 && abs(real(s2(1)) + 8000) < 1e-6

%% Critical damping
%ar: التخميد الحرج عندما α = ω0 أي 1/(2RC) = √(1/LC)، فنحل R = 1/(2 ω0 C) = 250 Ω.
w0 = sqrt(w02); Rc = 1 / (2*w0*C);
fprintf('critical damping at R = %g ohm\n', Rc)
%check: abs(Rc - 250) < 1e-9

%%! Project idea: where the roots go as R changes
%ar: مشروع: نرسم جذري المعادلة المميزة في المستوى المركب لقيم R من 100 إلى 2000 Ω: جذران حقيقيان ثم يندمجان عند 250 Ω ثم ينفصلان إلى زوج مركب على دائرة نصف قطرها ω0.
Rs = linspace(100, 2000, 400); P = zeros(2, numel(Rs));
for k = 1:numel(Rs), P(:, k) = roots([1, 1/(Rs(k)*C), w02]); end
plot(real(P(1,:)), imag(P(1,:)), '.', real(P(2,:)), imag(P(2,:)), '.'); grid on; axis equal
xlabel('Re(s) (rad/s)'); ylabel('Im(s) (rad/s)'); title('Roots of the parallel RLC as R grows from 100 to 2000 \Omega')
