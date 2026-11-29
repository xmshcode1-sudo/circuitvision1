% Circuits 2 — Wye-Delta Circuit
%title: Analysis of the Balanced Wye-Delta Circuit (Examples 1 and 2)
%ar-title: تحليل دائرة نجمة-دلتا المتزنة (مثالان)
%lesson: c2-three-phase-3
%course: circuits-2

%% Example 1
%ar: نفس المولد (120 V بمعاوقة 0.2 + j0.5 Ω) يغذي حمل Δ قدره 118.5 + j85.8 Ω للطور عبر خط 0.3 + j0.9 Ω. نحوّل الحمل إلى Y: ZY = ZΔ/3 ثم نحل طورًا واحدًا.
ang = @(z) angle(z)*180/pi;
ZD = 118.5 + 85.8j; ZY = ZD / 3;
Zg = 0.2 + 0.5j; Zl = 0.3 + 0.9j;
IaA = 120 / (Zg + Zl + ZY);
VAN = ZY * IaA; VAB = sqrt(3)*exp(1j*pi/6) * VAN;
IAB = IaA / sqrt(3) * exp(1j*pi/6);
fprintf('ZY = %.1f %+.1fj ohm, IaA = %.2f at %.2f deg A\nVAN = %.2f at %.2f deg V, VAB = %.2f at %.2f deg V, IAB = %.2f at %.2f deg A\n', real(ZY), imag(ZY), abs(IaA), ang(IaA), abs(VAN), ang(VAN), abs(VAB), ang(VAB), abs(IAB), ang(IAB))
%check: abs(ZY - (39.5 + 28.6j)) < 1e-9 && abs(abs(IaA) - 2.4) < 1e-9 && abs(abs(VAN) - 117.04) < 0.01 && abs(ang(VAN) + 0.96) < 0.01 && abs(abs(VAB) - 202.72) < 0.02 && abs(ang(VAB) - 29.04) < 0.01 && abs(abs(IAB) - 1.39) < 0.005 && abs(ang(IAB) + 6.87) < 0.01

%% Example 2: a delta generator
%ar: مولد Δ معاوقته الداخلية 9 + j90 mΩ للطور وجهد الخط بلا حمل 13800 V، يغذي حمل Δ قدره 7.056 + j3.417 Ω عبر خط 20 + j180 mΩ. نحوّل المولد والحمل إلى Y فيصير الطور المكافئ 2.375 + j1.349 Ω.
Zg = (9 + 90j)*1e-3; Zl = (20 + 180j)*1e-3; ZD = 7.056 + 3.417j;
Van = 13800 / sqrt(3);
Ztot = Zg/3 + Zl + ZD/3;
IaA = Van / Ztot; Iphi = abs(IaA) / sqrt(3);
fprintf('Van = %.1f V, Ztot = %.3f %+.3fj ohm, |IaA| = %.0f A, |Iphi| = %.1f A\n', Van, real(Ztot), imag(Ztot), abs(IaA), Iphi)
%check: abs(Van - 7967.4) < 0.05 && abs(Ztot - (2.375 + 1.349j)) < 1e-3 && abs(abs(IaA) - 2917) < 1 && abs(Iphi - 1684.1) < 0.5

%% Y and Delta are equivalent for a balanced load
%ar: نتحقق أن حمل Δ بمعاوقة Z للطور وحمل Y بمعاوقة Z/3 يسحبان نفس تيار الخط عند نفس جهد الخط، فهما متكافئان من الخارج.
Vl = 208; Z = 12 + 9j;
Iline_D = sqrt(3) * (Vl / abs(Z));
Iline_Y = (Vl/sqrt(3)) / abs(Z/3);
fprintf('line current: delta %.4f A, wye %.4f A\n', Iline_D, Iline_Y)
%check: abs(Iline_D - Iline_Y) < 1e-9

%%! Project idea: how the load changes the load voltage
%ar: مشروع: نضرب حمل Δ في عامل من 0.5 إلى 4 (حمل خفيف إلى ثقيل) ونرسم جهد الخط عند الحمل |VAB|: كلما ثقل الحمل زاد هبوط الجهد في الخط والمولد.
Zl = 0.3 + 0.9j; Zg = 0.2 + 0.5j; ZD = 118.5 + 85.8j;
f = linspace(0.5, 4, 100); VL = zeros(size(f));
for k = 1:numel(f)
    ZYk = f(k)*ZD/3; Ik = 120 / (Zg + Zl + ZYk); VL(k) = sqrt(3)*abs(ZYk*Ik);
end
plot(f, VL); grid on
xlabel('load impedance factor'); ylabel('|V_{AB}| at the load (V)'); title('The load voltage falls as the load gets heavier (smaller factor = heavier)')
