/* Circuits 2 · Chapter 1 — scripts of the animated lesson videos (explain.js): Inductance and Capacitance.
   English on screen; the Arabic of each beat becomes the subtitle track (c2-lc-*.ar.vtt). Content and order follow c2-ch1.js. */
(function () {
  "use strict";
  var CH = "Chapter 1 · Inductance and Capacitance";

  EX.add("c2-lc-1", {
    chapter: CH, title: "The Inductor",
    goals: [["Write the inductor's voltage-current relation with the derivative and with the integral.", "تكتب علاقة الجهد والتيار للملف بالاشتقاق وبالتكامل."],
      ["Know why the inductor current cannot jump, and why the inductor is a short circuit in DC.", "تعرف لماذا لا يتغير تيار الملف لحظيًا ولماذا يكون قصرًا في DC."],
      ["Compute the power and the energy stored in an inductor.", "تحسب القدرة والطاقة المخزنة في الملف."]],
    items: [
      ["idea", { label: "The inductor", math: ["v = L @frac{di}{dt}"], beats: [
        ["Inductance $L$ is measured in henries (H). With the current in the direction of the voltage drop, $v = L di/dt$.", "المحاثة L تقاس بالهنري (H). ومع اتجاه التيار في اتجاه هبوط الجهد: v = L di/dt."],
        ["So the voltage is proportional to the rate of change of the current, not to the current itself.", "إذن الجهد يتناسب مع معدل تغيّر التيار، وليس مع التيار نفسه."],
        ["If the current is constant (DC), $di/dt = 0$: the ideal inductor has zero voltage. It is a short circuit.", "إذا كان التيار ثابتًا (DC) فالجهد صفر، والملف المثالي قصر (short circuit)."]] }],
      ["idea", { label: "The current cannot jump", chain: ["Switch opens", "di/dt is huge", "Voltage spike $L di/dt$", "A spark"], beats: [
        ["The inductor current cannot change instantly: a jump in zero time would need an infinite voltage.", "تيار الملف لا يتغير لحظيًا، لأن تغيّره بمقدار محدود في زمن صفر يحتاج جهدًا لا نهائيًا."],
        ["That is why opening a switch in a circuit with an inductor makes a spark: the inductor tries to keep the current flowing.", "لذلك عند فتح مفتاح في دائرة فيها ملف تظهر شرارة: الملف يحاول إبقاء التيار."],
        ["The voltage, however, is free to jump.", "أما الجهد فيمكن أن يقفز."]] }],
      ["law", { label: "Current, power and energy", steps: [
        ["i(t) = @frac{1}{L} @int_{t_0}^{t} v(@tau) d@tau + i(t_0)", "Integrating $v = L di/dt$ gives the current, plus its initial value. That is why the starting current must be known.", "بتكامل v = L di/dt نحصل على التيار مضافًا إليه قيمته الابتدائية، لذلك يجب معرفة التيار الابتدائي."],
        ["p = v i = L i @frac{di}{dt}", "Power is voltage times current.", "القدرة = الجهد × التيار."],
        ["w = @int p dt = @frac{1}{2} L i^2", "Integrating the power gives the stored energy.", "بتكامل القدرة نحصل على الطاقة المخزنة."],
        ["p > 0 @Rightarrow @text{storing}, @quad p < 0 @Rightarrow @text{returning}", "The inductor stores energy and gives it back. It never dissipates it.", "الملف يخزن الطاقة ويعيدها ولا يستهلكها: p موجبة أثناء التخزين وسالبة أثناء الاسترجاع."]] }],
      ["when", { beats: [
        ["If the current is given, differentiate to find the voltage.", "إذا أُعطي التيار: اشتق لتجد الجهد."],
        ["If the voltage is given, integrate and add the initial current.", "إذا أُعطي الجهد: كامل وأضف التيار الابتدائي."],
        ["The inductor current at $0^+$ equals its value at $0^-$.", "تيار الملف عند 0⁺ يساوي قيمته عند 0⁻."]] }],
      ["ex", { title: "Example 6.1", q: ["A current source drives a 100 mH inductor with $i = 10te^{-5t}$ A for $t > 0$ (zero before). When is the current maximum, and what is the voltage?", "مصدر تيار يغذي ملفًا 100 mH بنبضة i = 10te^(−5t) A لـ t > 0 (وصفر قبلها). متى يكون التيار أقصى؟ وما الجهد؟"],
        steps: [
          ["@frac{di}{dt} = 10 e^{-5t}(1 - 5t) = 0 @Rightarrow t = 0.2 s", "The current is maximum where its derivative is zero.", "التيار أقصى حيث تنعدم مشتقته."],
          ["i(0.2) = 2 e^{-1} = 0.736 A", "Substitute: the peak current is 0.736 A.", "نعوّض: أقصى تيار 0.736 A."],
          ["v = L @frac{di}{dt} = 0.1 @times 10 e^{-5t}(1 - 5t) = e^{-5t}(1 - 5t) V", "The voltage is $L$ times the derivative we already found.", "الجهد = L × المشتقة التي أوجدناها."],
          ["v(0^+) = 1 V, @quad v(0.2) = 0 V", "The voltage is not maximum when the current is: at 0.2 s it is zero, and at $t = 0$ it jumps from 0 to 1 V.", "الجهد ليس أقصى عند أقصى تيار: عند 0.2 s يساوي صفرًا، وعند t = 0 يقفز من 0 إلى 1 V."]],
        check: [["The voltage changes sign at 0.2 s because the current stops rising and starts falling.", "ينعكس إشارة الجهد عند 0.2 s لأن التيار يتوقف عن الصعود ويبدأ بالنزول."]] }],
      ["ex", { title: "Example 6.2", q: ["For the same pulse, find the maximum stored energy, and what happens to the energy afterwards.", "لنفس النبضة: أوجد الطاقة المخزنة القصوى، وماذا يحدث للطاقة بعدها."],
        steps: [
          ["w_{max} = @frac{1}{2}(0.1)(2e^{-1})^2 = 0.2 e^{-2} = 27.07 mJ", "At the peak current the stored energy is $@frac{1}{2}Li^2$.", "عند أقصى تيار الطاقة المخزنة ½Li²."],
          ["p = v i = 10 t e^{-10t}(1 - 5t) W", "Power is $v$ times $i$. It is positive before 0.2 s (storing) and negative after (returning).", "القدرة = v × i: موجبة قبل 0.2 s (تخزين) وسالبة بعدها (استرجاع)."],
          ["@int_0^{0.2} p dt = 27.07 mJ, @quad @int_{0.2}^{@inf} p dt = -27.07 mJ", "Everything that was stored is returned.", "كل ما خُزّن أُعيد."]],
        check: [["The two integrals cancel, so the ideal inductor consumed no net energy.", "التكاملان يلغي أحدهما الآخر، فالملف المثالي لم يستهلك طاقة صافية."]] }],
      ["real", { beats: [
        ["In a car's ignition coil the current is cut suddenly, so $v = L di/dt$ becomes very large.", "في ملف إشعال السيارة يُقطع التيار فجأة، فيصبح الجهد v = L di/dt كبيرًا جدًا."],
        ["That voltage is enough to make the spark in the spark plug.", "وهذا الجهد يكفي لإحداث الشرارة في شمعة الاحتراق."]] }],
      ["quiz", { i: 0, q: "An ideal inductor in a DC circuit, after a long time:", opts: ["a short circuit", "an open circuit", "a large resistor"],
        whys: ["$di/dt = 0$, so the voltage is zero.", "That is the capacitor.", "The ideal inductor has no resistance."],
        hints: [["What is the voltage when the current is constant?", "كم الجهد عندما يكون التيار ثابتًا؟"]] }],
      ["quiz", { i: 1, q: "Which quantity cannot change instantly in an inductor?", opts: ["the current", "the voltage", "the power"],
        whys: ["It would need an infinite voltage.", "The voltage can jump.", "The power jumps with the voltage."],
        hints: [["Think of the spark when a switch opens.", "فكّر في الشرارة عند فتح المفتاح."]] }],
      ["quiz", { i: 2, q: "A 2 H inductor carries 3 A. The stored energy is:", opts: ["9 J", "6 J", "18 J"],
        whys: ["$@frac{1}{2} \\cdot 2 \\cdot 9 = 9$ J.", "The formula is $@frac{1}{2}Li^2$.", "You forgot the one half."],
        hints: [["$w = @frac{1}{2} L i^2$.", "w = ½Li²."]] }],
      ["sum", { math: ["v = L @frac{di}{dt} @quad w = @frac{1}{2} L i^2"], beats: [
        ["The inductor voltage follows the rate of change of the current; in DC it is a short circuit.", "جهد الملف يتبع معدل تغيّر التيار، وفي DC يكون قصرًا."],
        ["Its current cannot jump, its voltage can.", "تياره لا يقفز، أما جهده فيقفز."],
        ["It stores energy $@frac{1}{2}Li^2$ and returns it, never dissipating it.", "يخزن الطاقة ½Li² ويعيدها ولا يستهلكها."]] }]
    ]
  });

  EX.add("c2-lc-2", {
    chapter: CH, title: "The Capacitor",
    goals: [["Write the capacitor's current-voltage relation.", "تكتب علاقة التيار والجهد للمكثف."],
      ["Know why the capacitor voltage cannot jump, and why the capacitor is an open circuit in DC.", "تعرف لماذا لا يتغير جهد المكثف لحظيًا ولماذا يكون مفتوحًا في DC."],
      ["Compute the power and the energy stored in a capacitor.", "تحسب القدرة والطاقة المخزنة في المكثف."]],
    items: [
      ["idea", { label: "The capacitor", math: ["i = C @frac{dv}{dt}"], beats: [
        ["Capacitance $C$ is measured in farads (F). Practical values run from pF to µF, because the farad is very large.", "السعة C بالفاراد (F)، والقيم العملية من pF إلى µF لأن الفاراد كبير جدًا."],
        ["A capacitor is two conductors with an insulator between them. No charge crosses it, but the voltage displaces charge inside the insulator.", "يتكون المكثف من موصلين بينهما عازل، فلا تعبر الشحنة خلاله، لكن الجهد يزيح الشحنة داخل العازل."],
        ["With the passive sign convention, $i = C dv/dt$: the current follows the rate of change of the voltage.", "وبالاصطلاح السالب للإشارة: i = C dv/dt، أي أن التيار يتبع معدل تغيّر الجهد."]] }],
      ["idea", { label: "The voltage cannot jump", beats: [
        ["The capacitor voltage cannot change instantly, otherwise an infinite current would be needed.", "جهد المكثف لا يتغير لحظيًا، وإلا لزم تيار لا نهائي."],
        ["If the voltage is constant, the current is zero: in DC the capacitor is an open circuit.", "وإذا كان الجهد ثابتًا فالتيار صفر: المكثف دائرة مفتوحة في DC."],
        ["The current, however, is free to jump.", "أما التيار فيمكن أن يقفز."]] }],
      ["law", { label: "Voltage, power and energy", steps: [
        ["v(t) = @frac{1}{C} @int_{t_0}^{t} i(@tau) d@tau + v(t_0)", "Integrating $i = C dv/dt$ gives the voltage, plus its initial value.", "بتكامل i = C dv/dt نحصل على الجهد مضافًا إليه قيمته الابتدائية."],
        ["p = v i = C v @frac{dv}{dt}", "Power is voltage times current.", "القدرة = الجهد × التيار."],
        ["w = @frac{1}{2} C v^2", "Integrating the power gives the stored energy: it depends on the voltage squared.", "بتكامل القدرة نحصل على الطاقة المخزنة، وتعتمد على مربع الجهد."]] }],
      ["when", { beats: [
        ["If the voltage is given, differentiate to find the current.", "إذا أُعطي الجهد: اشتق لتجد التيار."],
        ["If the current is given, integrate and add the initial voltage.", "إذا أُعطي التيار: كامل وأضف الجهد الابتدائي."],
        ["The capacitor voltage at $0^+$ equals its value at $0^-$.", "جهد المكثف عند 0⁺ يساوي قيمته عند 0⁻."]] }],
      ["ex", { title: "Example 6.5", q: ["An uncharged 0.2 µF capacitor is driven by a triangular current: $5000t$ A for $0 \\le t \\le 20$ µs, $0.2 - 5000t$ A for 20 to 40 µs, zero afterwards. Find $v$.", "مثال 6.5: مكثف 0.2 µF غير مشحون، يغذيه تيار مثلثي: 5000t A عند 0 ≤ t ≤ 20 µs، و 0.2 − 5000t A عند 20 ≤ t ≤ 40 µs، وصفر بعدها. أوجد v."],
        steps: [
          ["v = @frac{1}{0.2 @mu}@int_0^t 5000 @tau d@tau = 12.5 @times 10^9 t^2 V", "First interval: integrate the current. At 20 µs the voltage is 5 V.", "الفترة الأولى: نكامل التيار، وعند 20 µs يكون الجهد 5 V."],
          ["v = 10^6 t - 12.5 @times 10^9 t^2 - 10 V", "Second interval: integrate again and add the 5 V we reached. At 40 µs the voltage is 10 V.", "الفترة الثانية: نكامل ونضيف الـ 5 V التي وصلنا إليها، وعند 40 µs يكون الجهد 10 V."],
          ["t > 40 @mu s: @quad v = 10 V", "After 40 µs the current is zero, so the voltage stays: the capacitor keeps its charge.", "بعد 40 µs التيار صفر فيبقى الجهد: المكثف يحفظ الشحنة."],
          ["w = @frac{1}{2}(0.2 @mu)(10)^2 = 10 @mu J", "The final stored energy.", "الطاقة المخزنة النهائية."]],
        check: [["The voltage never jumped: it climbs smoothly while the current is positive and then holds.", "الجهد لم يقفز أبدًا: يصعد بسلاسة ما دام التيار موجبًا ثم يثبت."]] }],
      ["ex", { title: "Example 2", q: ["A voltage $v = 4t$ V (for $0 \\le t \\le 1$ s) is applied to a 0.5 µF capacitor. Find the current and the energy at $t = 1$ s.", "جهد v = 4t V (عند 0 ≤ t ≤ 1 s) على مكثف 0.5 µF. أوجد التيار والطاقة عند t = 1 s."],
        steps: [
          ["i = C @frac{dv}{dt} = 0.5 @mu @times 4 = 2 @mu A", "A ramp of voltage gives a constant current.", "تزايد الجهد خطيًا يعطي تيارًا ثابتًا."],
          ["w(1) = @frac{1}{2}(0.5 @mu)(4)^2 = 4 @mu J", "The energy depends on the voltage reached, 4 V.", "الطاقة تعتمد على الجهد الذي وصل إليه المكثف 4 V."]] }],
      ["real", { beats: [
        ["The capacitors in a power supply hold the voltage steady between the peaks of the rectified wave.", "مكثفات مزود الطاقة تمسك الجهد ثابتًا بين قمم الموجة المقوَّمة."],
        ["They do this because a capacitor resists any change of voltage.", "لأنها تقاوم أي تغيّر في الجهد."]] }],
      ["quiz", { i: 0, q: "A capacitor in a DC circuit, after a long time:", opts: ["an open circuit", "a short circuit", "a 0 V source"],
        whys: ["$dv/dt = 0$, so the current is zero.", "That is the inductor.", "It holds its charged voltage."],
        hints: [["What is the current when the voltage is constant?", "كم التيار عندما يكون الجهد ثابتًا؟"]] }],
      ["quiz", { i: 1, q: "Which quantity cannot change instantly in a capacitor?", opts: ["the voltage", "the current", "charge and current together"],
        whys: ["It would need an infinite current.", "The current can jump.", "The current can jump."],
        hints: [["Compare with the inductor.", "قارن بالملف."]] }],
      ["quiz", { i: 2, q: "A 10 µF capacitor is charged to 100 V. Its energy is:", opts: ["0.05 J", "0.1 J", "1 mJ"],
        whys: ["$@frac{1}{2} \\cdot 10\\mu \\cdot 10^4 = 0.05$ J.", "You forgot the one half.", "$100^2 = 10^4$, not $10^2$."],
        hints: [["$w = @frac{1}{2} C v^2$.", "w = ½Cv²."]] }],
      ["sum", { math: ["i = C @frac{dv}{dt} @quad w = @frac{1}{2} C v^2"], beats: [
        ["The capacitor current follows the rate of change of the voltage; in DC it is an open circuit.", "تيار المكثف يتبع معدل تغيّر الجهد، وفي DC يكون مفتوحًا."],
        ["Its voltage cannot jump, its current can.", "جهده لا يقفز، أما تياره فيقفز."],
        ["It stores energy $@frac{1}{2}Cv^2$ and returns it.", "يخزن الطاقة ½Cv² ويعيدها."]] }]
    ]
  });

  EX.add("c2-lc-3", {
    chapter: CH, title: "Series and Parallel Inductors and Capacitors",
    goals: [["Combine inductors in series and in parallel.", "تجمع الملفات على التوالي والتوازي."],
      ["Combine capacitors in series and in parallel.", "تجمع المكثفات على التوالي والتوازي."],
      ["Find the initial conditions of the equivalent.", "تحسب الشروط الابتدائية للمكافئ."]],
    items: [
      ["idea", { label: "Inductors combine like resistors", table: [["Connection", "Equivalent inductance", "Initial current"], ["Series", "$L_{eq} = L_1 + L_2 + \\ldots$", "the same current"], ["Parallel", "$1/L_{eq} = 1/L_1 + 1/L_2 + \\ldots$", "$i(t_0) = @Sigma i_k(t_0)$"]], beats: [
        ["Inductors combine exactly like resistors: in series the inductances add.", "الملفات تُجمع مثل المقاومات: على التوالي تُجمع المحاثات."],
        ["In parallel the reciprocals add, and the initial current of the equivalent is the sum of the branch initial currents.", "وعلى التوازي تُجمع المقلوبات، والتيار الابتدائي للمكافئ مجموع التيارات الابتدائية للفروع."]] }],
      ["idea", { label: "Capacitors combine the opposite way", table: [["Connection", "Equivalent capacitance", "Initial voltage"], ["Series", "$1/C_{eq} = 1/C_1 + 1/C_2 + \\ldots$", "$v(t_0) = @Sigma v_k(t_0)$"], ["Parallel", "$C_{eq} = C_1 + C_2 + \\ldots$", "the same voltage"]], beats: [
        ["Capacitors are the opposite: in parallel the capacitances add.", "المكثفات بالعكس: على التوازي تُجمع السعات."],
        ["In series the reciprocals add, and the initial voltage of the equivalent is the sum of the initial voltages.", "وعلى التوالي تُجمع المقلوبات، والجهد الابتدائي للمكافئ مجموع الجهود الابتدائية."]] }],
      ["when", { beats: [
        ["The inductor behaves like a resistor, and the capacitor is its opposite.", "الملف مثل المقاومة، والمكثف عكسها."],
        ["Do not forget the initial conditions: currents add for parallel inductors, voltages add for series capacitors.", "لا تنسَ الشروط الابتدائية: التيارات تُجمع للملفات المتوازية، والجهود للمكثفات المتوالية."]] }],
      ["ex", { title: "Example 1", q: ["Find the equivalent inductance between a and b: 9 H in series with (3 H in parallel with 6 H).", "أوجد المحاثة المكافئة بين a و b: 9 H على التوالي مع (3 H ∥ 6 H)."],
        steps: [
          ["3 @par 6 = @frac{3 @times 6}{3 + 6} = 2 H", "Start with the parallel pair: product over sum.", "نبدأ بالمتوازيين: الضرب على المجموع."],
          ["L_{eq} = 9 + 2 = 11 H", "That 2 H is in series with 9 H, so they add.", "الـ 2 H على التوالي مع 9 H فنجمع."]],
        check: [["The result is larger than 9 H, as it must be for a series connection.", "الناتج أكبر من 9 H كما يجب في التوالي."]] }],
      ["ex", { title: "Example 2", q: ["Find the equivalent capacitance: 9 F in series with (3 F in parallel with 6 F).", "أوجد السعة المكافئة: 9 F على التوالي مع (3 F ∥ 6 F)."],
        steps: [
          ["3 + 6 = 9 F", "Capacitors in parallel simply add.", "المكثفات المتوازية تُجمع مباشرة."],
          ["@frac{1}{C_{eq}} = @frac{1}{9} + @frac{1}{9} @Rightarrow C_{eq} = 4.5 F", "Now two 9 F capacitors in series: reciprocals add.", "الآن مكثفان 9 F على التوالي: تُجمع المقلوبات."]],
        check: [["The result is smaller than 9 F, as it must be for a series connection.", "الناتج أصغر من 9 F كما يجب في التوالي."]] }],
      ["real", { beats: [
        ["If the lab has no capacitor with the value you need, join two: in parallel to increase the capacitance, in series to reduce it.", "إذا لم تجد مكثفًا بالقيمة المطلوبة في المعمل فصل اثنين: على التوازي لزيادة السعة وعلى التوالي لإنقاصها."]] }],
      ["quiz", { i: 0, q: "Two 4 µF capacitors in series:", opts: ["2 µF", "8 µF", "16 µF"],
        whys: ["$1/(1/4 + 1/4) = 2$ µF.", "That is the parallel result.", "Capacitances are never multiplied."],
        hints: [["Reciprocals add in series.", "في التوالي تُجمع المقلوبات."]] }],
      ["quiz", { i: 1, q: "Inductors of 2 H and 3 H in series:", opts: ["5 H", "1.2 H", "6 H"],
        whys: ["Like resistors, they add.", "That is the parallel result.", "Inductances are added, not multiplied."],
        hints: [["Inductors behave like resistors.", "الملفات تتصرف مثل المقاومات."]] }],
      ["quiz", { i: 2, q: "Two parallel inductors have initial currents 2 A and 3 A. The equivalent's initial current:", opts: ["5 A", "2.5 A", "1 A"],
        whys: ["KCL: the branch currents add.", "Never take the average.", "The currents add, not subtract."],
        hints: [["Apply KCL at the node.", "طبّق KCL عند العقدة."]] }],
      ["sum", { math: ["L_{s} = @Sigma L_k @quad C_{p} = @Sigma C_k"], beats: [
        ["Inductors add in series; capacitors add in parallel.", "الملفات تُجمع على التوالي، والمكثفات على التوازي."],
        ["Reciprocals add for parallel inductors and for series capacitors.", "المقلوبات تُجمع للملفات المتوازية وللمكثفات المتوالية."],
        ["Carry the initial conditions into the equivalent.", "انقل الشروط الابتدائية إلى المكافئ."]] }]
    ]
  });
})();
