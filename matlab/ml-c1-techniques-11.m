% Circuits 1 — Maximum Power Transfer
%title: Maximum Power Transfer (Example 4.12)
%ar-title: نقل القدرة القصوى (مثال 4.12)
%lesson: c1-techniques-11
%course: circuits-1

%% Step 1: Find the Thevenin equivalent
%ar: مثال 4.12: نريد أكبر قدرة تصل إلى حمل RL. أولًا نجد مكافئ ثيفنن للدائرة: VTh = (150 ÷ 180) × 360 = 300 فولت (مقسّم جهد). و RTh = 150 و 30 جنب بعض = 25 أوم.
%en: Example 4.12: we want the most power to reach a load RL. First we find the Thevenin equivalent of the circuit: VTh = (150 ÷ 180) × 360 = 300 volts (a voltage divider). And RTh = 150 and 30 side by side = 25 ohm.
VTh = 150 / 180 * 360;
RTh = 150 * 30 / 180;
fprintf('VTh = %g V\n', VTh)
fprintf('RTh = %g ohm\n', RTh)
%check: VTh == 300 && RTh == 25

%% Step 2: The maximum power
%ar: القاعدة: أكبر قدرة تصل إلى الحمل عندما تكون مقاومته مساوية لمقاومة ثيفنن: RL = RTh = 25 أوم. فيكون التيار VTh ÷ (2 RTh)، والقدرة = التيار² × RL.
%en: The rule: the most power reaches the load when its resistance equals the Thevenin resistance: RL = RTh = 25 ohm. Then the current is VTh ÷ (2 RTh), and the power = current² × RL.
current = VTh / (2 * RTh);
pmax = current ^ 2 * RTh;
fprintf('current = %g A\n', current)
fprintf('maximum power = %g W\n', pmax)
%check: current == 6 && pmax == 900

%% Step 3: How much of the source power arrives?
%ar: في الدائرة الأصلية جهد الحمل vab = 150 فولت (نصف VTh)، وتيار المصدر = (360 − 150) ÷ 30 = 7 أمبير. فالمصدر يعطي 360 × 7 = 2520 واط، والواصل للحمل 900 فقط، أي 35.71%.
%ar: إذن أكبر قدرة للحمل لا تعني أعلى كفاءة.
%en: In the original circuit the load voltage vab = 150 volts (half of VTh), and the source current = (360 − 150) ÷ 30 = 7 amps. So the source gives 360 × 7 = 2520 watts, and only 900 reach the load, that is 35.71%.
%en: So the most power for the load does not mean the highest efficiency.
vab = VTh / 2;
source_current = (360 - vab) / 30;
source_power = 360 * source_current;
fprintf('source current = %g A, source power = %g W\n', source_current, source_power)
fprintf('the load gets %.2f %% of it\n', 100 * pmax / source_power)
%check: source_current == 7 && source_power == 2520 && abs(100 * pmax / source_power - 35.71) < 0.01

%%! Project idea: the power curve
%ar: مشروع: نرسم قدرة الحمل مقابل مقاومته RL. القدرة تبدأ صغيرة، ثم تصل إلى قمة عند RL = 25 أوم، ثم تنزل من جديد.
%en: Project: we draw the load power against its resistance RL. The power starts small, then reaches a peak at RL = 25 ohm, then falls again.
RL = linspace(1, 150, 1500);
p = (VTh ./ (RTh + RL)) .^ 2 .* RL;
[peak, place] = max(p);
plot(RL, p)
grid on
xlabel('R_L (\Omega)')
ylabel('power (W)')
title('Load power: the peak is at R_L = R_{Th} = 25 \Omega')
fprintf('peak %.1f W at RL = %.1f ohm\n', peak, RL(place))
%check: abs(peak - 900) < 0.5 && abs(RL(place) - 25) < 0.1
