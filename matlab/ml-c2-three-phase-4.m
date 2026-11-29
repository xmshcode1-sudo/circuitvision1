% Circuits 2 — Power in Balanced Three-Phase Circuits
%title: Power Calculations in Balanced Three-Phase Circuits (Examples 1 and 2)
%ar-title: القدرة في الدوائر ثلاثية الطور المتزنة (مثالان)
%lesson: c2-three-phase-4
%course: circuits-2

%% Example 1: where the power goes
%ar: دائرة Y-Y من الدرس السابق: I = 2.4 A والحمل 39 + j28 Ω وخط 0.8 Ω ومولد 0.2 Ω. قدرة الحمل الكلية 3 I² R، وخسارة الخط والمولد بنفس الصيغة، وقدرة المصدر المركبة S = −3 Eg I*.
I = 2.4; Eg = 120; RL = 39; Rl = 0.8; Rg = 0.2; th = 36.87*pi/180;
PL = 3*I^2*RL; Pline = 3*I^2*Rl; Pgen = 3*I^2*Rg;
S = -3*Eg*I*exp(1j*th);
fprintf('load: %.2f W, line loss: %.3f W, generator loss: %.3f W\nsource S = %.2f %+.2fj VA\n', PL, Pline, Pgen, real(S), imag(S))
%check: abs(PL - 673.92) < 1e-9 && abs(Pline - 13.824) < 1e-9 && abs(Pgen - 3.456) < 1e-9 && abs(real(S) + 691.2) < 0.02 && abs(imag(S) + 518.4) < 0.02

%% Conservation of power
%ar: القدرة الفعلية التي يعطيها المصدر تساوي مجموع ما يستهلكه الحمل والخط والمولد: 673.92 + 13.824 + 3.456 = 691.2 W.
total = PL + Pline + Pgen;
fprintf('sum of the three = %.3f W, delivered by the source = %.3f W\n', total, -real(S))
%check: abs(total + real(S)) < 0.02

%% Example 2: a 480 kW load
%ar: حمل متزن 480 kW بمعامل قدرة 0.8 متأخر وخط 0.005 + j0.025 Ω وجهد خط الحمل 600 V. القدرة للطور Sφ = 160 + j120 kVA و I = (Sφ/Vφ)*، ثم جهد الطرف المرسل Van = Vφ + Zl I.
ang = @(z) angle(z)*180/pi;
Vphi = 600 / sqrt(3); Sphi = (480e3/3) * (1 + 1j*tan(acos(0.8)));
I = conj(Sphi / Vphi);
Van = Vphi + (0.005 + 0.025j) * I;
Vab = sqrt(3) * abs(Van);
pf = cos(ang(Van)*pi/180 - ang(I)*pi/180);
fprintf('Vphi = %.2f V, Sphi = %g %+gj kVA, I = %.2f at %.2f deg A\nVan = %.2f at %.2f deg V, |Vab| = %.2f V, pf = %.3f lagging\n', Vphi, real(Sphi)/1e3, imag(Sphi)/1e3, abs(I), ang(I), abs(Van), ang(Van), Vab, pf)
%check: abs(Vphi - 346.41) < 0.01 && abs(abs(I) - 577.35) < 0.01 && abs(ang(I) + 36.87) < 0.01 && abs(abs(Van) - 357.51) < 0.02 && abs(ang(Van) - 1.57) < 0.02 && abs(Vab - 619.23) < 0.05 && abs(pf - 0.783) < 0.001

%%! Project idea: the sending voltage against the load power factor
%ar: مشروع: نغيّر معامل قدرة الحمل من 0.6 متأخرًا إلى 0.6 متقدمًا (نفس 480 kW) ونرسم جهد الإرسال |Vab|. الحمل السعوي يرفع الجهد فيقل الهبوط، والحثي يزيده.
Pphi = 480e3/3; pfs = linspace(0.6, 1, 60); Vs = zeros(1, 120);
for k = 1:60
    Vs(k) = sqrt(3)*abs(Vphi + (0.005 + 0.025j)*conj((Pphi*(1 + 1j*tan(acos(pfs(k)))))/Vphi));
    Vs(61 + k - 1) = sqrt(3)*abs(Vphi + (0.005 + 0.025j)*conj((Pphi*(1 - 1j*tan(acos(pfs(k)))))/Vphi));
end
x = [-fliplr(pfs), pfs]; y = [fliplr(Vs(1:60)), Vs(61:120)];
plot(x, y); grid on
xlabel('power factor (negative = lagging, positive = leading)'); ylabel('|V_{ab}| at the sending end (V)'); title('A leading load needs less sending voltage for the same 600 V at the load')
