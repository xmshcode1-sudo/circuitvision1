/* Circuits 2 · Chapter 3 — Three-phase circuits (c2-three-phase-1..5) and the transfer function (c2-frequency-1).
   English on screen; Arabic of each beat = subtitle track. Numbers follow c2-ch3.js. */
(function () {
  "use strict";
  var CH = "Chapter 3 · Three-Phase Circuits and Frequency Response";

  EX.add("c2-three-phase-1", {
    chapter: CH, title: "Balanced Three-Phase Voltages and Sources",
    goals: [["Define balanced three-phase voltages.", "تعرّف الجهود ثلاثية الطور المتزنة."],
      ["Tell the positive (abc) sequence from the negative (acb) one.", "تفرّق بين التتابع الموجب abc والسالب acb."],
      ["Know the wye (Y) and delta (Δ) connections of sources and loads.", "تعرف توصيل Y و Δ للمصدر والحمل."]],
    items: [
      ["idea", { label: "Three voltages, 120° apart", math: ["V_a = V_m @angle 0@deg, @quad V_b = V_m @angle -120@deg, @quad V_c = V_m @angle 120@deg"], beats: [
        ["A balanced three-phase source has three voltages with the same magnitude, each 120° from the next.", "المصدر ثلاثي الطور المتزن ثلاثة جهود لها نفس المقدار، بين كل منها والتالي 120°."],
        ["This is the abc (positive) sequence. Swapping $b$ and $c$ gives the acb (negative) sequence.", "هذا هو التتابع abc (الموجب). وتبديل b و c يعطي التتابع acb (السالب)."],
        ["The three voltages always add to zero: $V_a + V_b + V_c = 0$.", "مجموع الجهود الثلاثة دائمًا صفر: V_a + V_b + V_c = 0."]] }],
      ["law", { label: "Two sequences", steps: [
        ["@text{abc:} @quad V_a = V_m @angle 0@deg, @quad V_b = V_m @angle -120@deg, @quad V_c = V_m @angle +120@deg", "Positive sequence.", "التتابع الموجب."],
        ["@text{acb:} @quad V_a = V_m @angle 0@deg, @quad V_b = V_m @angle +120@deg, @quad V_c = V_m @angle -120@deg", "Negative sequence: $b$ and $c$ swap.", "التتابع السالب: يتبادل b و c."]] }],
      ["when", { beats: [
        ["Identify the sequence first: the signs of ±120° in $b$ and $c$ follow from it.", "حدد التتابع أولًا: إشارة ±120° في b و c تتبعه."],
        ["In a balanced load, every phase carries the same current, 120° apart.", "في حمل متزن كل طور يحمل نفس التيار بفرق 120°."]] }],
      ["ex", { title: "Example", q: ["$V_b = 120\\angle -120^\\circ$, sequence abc, phase $a$ as reference. Write $V_a$ and $V_c$ and check that the sum is zero.", "إذا كان V_b = 120∠−120° والتتابع abc والطور a مرجعًا، اكتب V_a و V_c وتحقق أن المجموع صفر."],
        steps: [
          ["V_a = 120 @angle 0@deg, @quad V_c = 120 @angle 120@deg", "Phase $a$ is the reference; $c$ leads by 120°.", "الطور a مرجع و c يتقدم 120°."],
          ["120[1 + (-0.5 - j0.866) + (-0.5 + j0.866)] = 0", "The imaginary parts cancel and so do the real parts.", "الأجزاء التخيلية تلغي بعضها وكذلك الحقيقية."]] }],
      ["quiz", { i: 0, q: "In the acb sequence, $V_b =$", opts: ["$V_m\\angle +120^\\circ$", "$V_m\\angle -120^\\circ$", "$V_m\\angle 0^\\circ$"],
        whys: ["$b$ and $c$ swap.", "That is abc.", "That is $a$."], hints: [["Swap $b$ and $c$ from abc.", "بدّل b و c من abc."]] }],
      ["quiz", { i: 1, q: "The sum of balanced three-phase voltages:", opts: ["zero", "$3V_m$", "$V_m$"],
        whys: ["The angles cancel them.", "They are 120° apart.", "It is zero."], hints: [["Draw three equal vectors 120° apart.", "ارسم ثلاثة متجهات متساوية بينها 120°."]] }],
      ["quiz", { i: 2, q: "The common terminal of a Y connection:", opts: ["the neutral", "the line", "phase $a$"],
        whys: ["It is called neutral.", "Lines go to the load.", "No."], hints: [["Where do the three phases meet?", "أين تلتقي الأطوار الثلاثة؟"]] }],
      ["sum", { math: ["V_a + V_b + V_c = 0"], beats: [
        ["Equal magnitudes, 120° apart; the sequence decides the signs.", "مقادير متساوية وبينها 120°، والتتابع يحدد الإشارات."],
        ["The sum is always zero, in the Y and the Δ connections alike.", "المجموع صفر دائمًا، في توصيل Y و Δ."]] }]
    ]
  });

  EX.add("c2-three-phase-2", {
    chapter: CH, title: "Analysis of the Wye-Wye Circuit",
    goals: [["Build the single-phase equivalent of a balanced Y-Y circuit.", "تبني المكافئ أحادي الطور لدائرة Y-Y متزنة."],
      ["Relate line and phase voltages: $\\sqrt{3}$ and 30°.", "تربط جهد الخط بجهد الطور: √3 و 30°."],
      ["Find line currents, load voltages and source voltages.", "تحسب تيارات الخطوط وجهود الحمل والمصدر."]],
    items: [
      ["idea", { label: "One phase is enough", math: ["I_{aA} = @frac{V_{a'n}}{Z_g + Z_l + Z_A}"], beats: [
        ["In a balanced Y-Y circuit the neutral current is zero, so one phase tells the whole story.", "في دائرة Y-Y المتزنة تيار المحايد صفر، فطور واحد يكفي لمعرفة الباقي."],
        ["Solve phase $a$ only, then add −120° and +120° for the other two phases.", "حل الطور a فقط، ثم أضف −120° و +120° للطورين الآخرين."]] }],
      ["law", { label: "Line and phase voltages", steps: [
        ["V_{AB} = @sqrt{3} V_{AN} @angle 30@deg @quad (@text{abc})", "In the positive sequence the line voltage leads the phase voltage by 30°.", "في التتابع الموجب يتقدم جهد الخط على جهد الطور بـ 30°."],
        ["V_{AB} = @sqrt{3} V_{AN} @angle -30@deg @quad (@text{acb})", "In the negative sequence it lags by 30°.", "وفي التتابع السالب يتأخر 30°."],
        ["|V_L| = @sqrt{3} |V_{@phi}|", "The line voltage is $\\sqrt{3}$ times the phase voltage.", "جهد الخط يساوي √3 مرة جهد الطور."]] }],
      ["when", { beats: [
        ["Changing the sequence does not change the single-phase equivalent, only the signs of the angles.", "تغيير التتابع لا يغير المكافئ أحادي الطور، بل إشارات الزوايا فقط."]] }],
      ["ex", { title: "Example 1", q: ["A balanced Y generator, positive sequence: internal voltage 120 V per phase, $0.2 + j0.5\\ \\Omega$ per phase; line $0.8 + j1.5\\ \\Omega$; Y load $39 + j28\\ \\Omega$. Find the currents and voltages.", "مولد Y متزن، تتابع موجب: جهده الداخلي 120 V/φ ومعاوقته 0.2 + j0.5 Ω/φ، وخط 0.8 + j1.5 Ω/φ، وحمل Y 39 + j28 Ω/φ. أوجد التيارات والجهود."],
        steps: [
          ["I_{aA} = @frac{120 @angle 0@deg}{40 + j30} = 2.4 @angle -36.87@deg A", "The total impedance of phase $a$ is $40 + j30\\ \\Omega$.", "المعاوقة الكلية للطور a هي 40 + j30 Ω."],
          ["I_{bB} = 2.4 @angle -156.87@deg, @quad I_{cC} = 2.4 @angle 83.13@deg A", "The other phases are shifted by ∓120°.", "الطوران الآخران بإزاحة ∓120°."],
          ["V_{AN} = (39 + j28)(2.4 @angle -36.87@deg) = 115.22 @angle -1.19@deg V", "The load phase voltage.", "جهد طور الحمل."],
          ["V_{AB} = @sqrt{3} @angle 30@deg @times V_{AN} = 199.58 @angle 28.81@deg V", "The load line voltage.", "جهد الخط عند الحمل."]] }],
      ["ex", { title: "Example 2", q: ["A balanced Y-Y circuit with $V_{ab} = 110\\sqrt{3}\\angle -60^\\circ$ V at the source, positive sequence; line $3 + j2\\ \\Omega$; load $37 + j28\\ \\Omega$. Find the line current and the load line voltage.", "Y-Y متزنة، V_ab = 110√3∠−60° V عند المصدر، تتابع موجب، خط 3 + j2 Ω، حمل 37 + j28 Ω. أوجد تيار الخط وجهد الخط عند الحمل."],
        steps: [
          ["V_{an} = @frac{110 @sqrt{3}}{@sqrt{3}} @angle (-60@deg - 30@deg) = 110 @angle -90@deg V", "Go from the line voltage to the phase voltage.", "ننتقل من جهد الخط إلى جهد الطور."],
          ["I_{aA} = @frac{110 @angle -90@deg}{40 + j30} = 2.2 @angle -126.87@deg A", "Divide by the total phase impedance.", "نقسم على معاوقة الطور الكلية."],
          ["V_{AN} = (37 + j28) I_{aA} = 102.08 @angle -89.75@deg V", "The load phase voltage.", "جهد طور الحمل."],
          ["V_{AB} = @sqrt{3} @angle 30@deg @times V_{AN} = 176.81 @angle -59.75@deg V", "Convert back to a line voltage.", "نعود إلى جهد الخط."]] }],
      ["quiz", { i: 0, q: "The phase voltage is 120 V. The line voltage magnitude:", opts: ["207.8 V", "69.3 V", "360 V"],
        whys: ["$120\\sqrt{3}$.", "Multiply by $\\sqrt{3}$, not divide.", "It is $\\sqrt{3}$, not 3."], hints: [["$V_L = \\sqrt{3}V_\\phi$.", "V_L = √3 V_φ."]] }],
      ["quiz", { i: 1, q: "In abc, $V_{AB}$ relative to $V_{AN}$:", opts: ["leads by 30°", "lags by 30°", "same angle"],
        whys: ["$\\angle +30^\\circ$.", "That is acb.", "They differ by 30°."], hints: [["Positive sequence: +30°.", "التتابع الموجب: +30°."]] }],
      ["quiz", { i: 2, q: "The neutral current in a balanced Y-Y circuit:", opts: ["zero", "$3I_{aA}$", "$I_{aA}$"],
        whys: ["The sum cancels.", "The angles cancel it.", "It is zero."], hints: [["Add three currents 120° apart.", "اجمع ثلاثة تيارات بينها 120°."]] }],
      ["sum", { math: ["|V_L| = @sqrt{3} |V_{@phi}|"], beats: [
        ["Solve one phase, then shift ∓120° for the others.", "حل طورًا واحدًا ثم أزح ∓120° للباقي."],
        ["The line voltage is $\\sqrt{3}$ times the phase voltage, and shifted by 30°.", "جهد الخط √3 مرة جهد الطور ومزاح 30°."]] }]
    ]
  });

  EX.add("c2-three-phase-3", {
    chapter: CH, title: "Analysis of the Wye-Delta Circuit",
    goals: [["Convert a Δ load to Y with $Z_Y = Z_\\Delta/3$.", "تحوّل الحمل Δ إلى Y بـ Z_Y = Z_Δ/3."],
      ["Relate line and phase currents in a Δ: $\\sqrt{3}$ and 30°.", "تربط تيار الخط بتيار الطور في Δ: √3 و 30°."],
      ["Solve Y-Δ circuits and find the load phase currents.", "تحل دائرة Y-Δ وتحسب تيارات أطوار الحمل."]],
    items: [
      ["idea", { label: "Turn the delta into a wye", math: ["Z_Y = @frac{Z_{@Delta}}{3}"], beats: [
        ["A balanced delta load is equivalent to a wye load with one third of the impedance.", "الحمل Δ المتزن مكافئ لحمل Y بثلث المعاوقة."],
        ["Then the single-phase method of the Y-Y circuit applies.", "وعندها تنطبق طريقة الطور الواحد المستخدمة في Y-Y."]] }],
      ["law", { label: "Inside the delta", steps: [
        ["I_{aA} = @sqrt{3} I_{AB} @angle -30@deg @quad (@text{abc})", "The line current is $\\sqrt{3}$ times the phase current of the delta.", "تيار الخط √3 مرة تيار طور الدلتا."],
        ["V_{AB} = V_{@phi(@Delta)}", "In a delta the phase voltage is the line voltage.", "في الدلتا جهد الطور هو جهد الخط."]] }],
      ["when", { beats: [
        ["For the delta phase current: $I_{AB} = V_{AB}/Z_\\Delta$, or $I_{AB} = (I_{aA}/\\sqrt{3})\\angle 30^\\circ$ in abc.", "لتيار ضلع الدلتا: I_AB = V_AB/Z_Δ أو I_AB = (I_aA/√3)∠30° في abc."]] }],
      ["ex", { title: "Example 1", q: ["The source of the previous example feeds a Δ load $118.5 + j85.8\\ \\Omega$ per phase through a line $0.3 + j0.9\\ \\Omega$. Find the currents and voltages.", "مصدر المثال السابق يغذي حمل Δ قدره 118.5 + j85.8 Ω/φ عبر خط 0.3 + j0.9 Ω/φ. أوجد التيارات والجهود."],
        steps: [
          ["Z_Y = @frac{118.5 + j85.8}{3} = 39.5 + j28.6 @Omega", "Convert the delta to a wye.", "نحوّل الدلتا إلى Y."],
          ["I_{aA} = @frac{120 @angle 0@deg}{40 + j30} = 2.4 @angle -36.87@deg A", "The total impedance is again $40 + j30\\ \\Omega$.", "المعاوقة الكلية مرة أخرى 40 + j30 Ω."],
          ["V_{AN} = 117.04 @angle -0.96@deg V @quad @Rightarrow @quad V_{AB} = 202.72 @angle 29.04@deg V", "The load voltages.", "جهود الحمل."],
          ["I_{AB} = @frac{I_{aA}}{@sqrt{3}} @angle 30@deg = 1.39 @angle -6.87@deg A", "The current inside the delta.", "التيار داخل الدلتا."]] }],
      ["ex", { title: "Example 2", q: ["A Δ generator, internal impedance $9 + j90$ mΩ per phase, no-load voltage 13 800 V, feeds a Δ load $7.056 + j3.417\\ \\Omega$ through a line $20 + j180$ mΩ. Find the line current and the load phase current.", "مولد Δ معاوقته الداخلية 9 + j90 mΩ/φ وجهده دون حمل 13 800 V، يغذي حمل Δ 7.056 + j3.417 Ω/φ عبر خط 20 + j180 mΩ. أوجد تيار الخط وتيار طور الحمل."],
        steps: [
          ["V_{an} = @frac{13800}{@sqrt{3}} = 7967.4 V", "The equivalent Y source.", "المصدر المكافئ Y."],
          ["2.375 + j1.349 @Omega", "Generator/3 + line + load/3: $(3 + j30)$ mΩ + $(20 + j180)$ mΩ + $(2.352 + j1.139)\\ \\Omega$.", "المولد/3 + الخط + الحمل/3."],
          ["|I_{aA}| = @frac{7967.4}{|2.375 + j1.349|} = 2917 A", "The line current.", "تيار الخط."],
          ["|I_{@phi}| = @frac{2917}{@sqrt{3}} = 1684.1 A", "The load phase current is the line current over $\\sqrt{3}$.", "تيار طور الحمل = تيار الخط ÷ √3."]] }],
      ["quiz", { i: 0, q: "A delta load of 30 Ω per phase. The wye equivalent:", opts: ["10 Ω", "90 Ω", "17.3 Ω"],
        whys: ["$Z/3$.", "You divide, not multiply.", "It is 3, not $\\sqrt{3}$."], hints: [["$Z_Y = Z_\\Delta/3$.", "Z_Y = Z_Δ/3."]] }],
      ["quiz", { i: 1, q: "The phase current in a delta is 10 A. The line current:", opts: ["17.32 A", "5.77 A", "10 A"],
        whys: ["$\\sqrt{3} \\times 10$.", "The line current is larger.", "That is in a wye."], hints: [["$I_L = \\sqrt{3}I_\\phi$ in a delta.", "I_L = √3 I_φ في الدلتا."]] }],
      ["quiz", { i: 2, q: "In a delta load, the phase voltage:", opts: ["equals the line voltage", "equals the line voltage over $\\sqrt{3}$", "equals $\\sqrt{3}$ times the line voltage"],
        whys: ["Each side is between two lines.", "That is the wye.", "No."], hints: [["Each delta side connects two lines.", "كل ضلع في الدلتا يصل بين خطين."]] }],
      ["sum", { math: ["Z_Y = @frac{Z_{@Delta}}{3}, @quad I_L = @sqrt{3} I_{@phi}"], beats: [
        ["Convert Δ to Y, solve one phase, then go back for the delta currents.", "حوّل Δ إلى Y، حل طورًا واحدًا، ثم ارجع لتيارات الدلتا."]] }]
    ]
  });

  EX.add("c2-three-phase-4", {
    chapter: CH, title: "Power Calculations in Balanced Three-Phase Circuits",
    goals: [["Compute average, reactive and complex power per phase and in total.", "تحسب القدرة المتوسطة والمتفاعلة والمركبة لكل طور وللكل."],
      ["Use $P = \\sqrt{3}V_LI_L\\cos\\theta$.", "تستخدم P = √3 V_L I_L cos θ."],
      ["Compute the losses in the lines and the generator.", "تحسب الفقد في الخطوط والمولد."]],
    items: [
      ["idea", { label: "Total power", math: ["P_T = @sqrt{3} V_L I_L cos @theta_{@phi}"], beats: [
        ["The total power is three times the power of one phase.", "القدرة الكلية ثلاثة أضعاف قدرة طور واحد."],
        ["In terms of line values it becomes $\\sqrt{3}V_LI_L\\cos\\theta_\\phi$, where $\\theta_\\phi$ is the angle of the load impedance.", "وبقيم الخط تصبح √3 V_L I_L cos θ_φ حيث θ_φ زاوية معاوقة الحمل."],
        ["The instantaneous total power is constant: $1.5V_mI_m\\cos\\theta_\\phi$.", "والقدرة اللحظية الكلية ثابتة: 1.5 V_m I_m cos θ_φ."]] }],
      ["law", { label: "Power formulas", steps: [
        ["P_T = 3 V_{@phi} I_{@phi} cos @theta_{@phi} = @sqrt{3} V_L I_L cos @theta_{@phi}", "Average power.", "القدرة المتوسطة."],
        ["Q_T = @sqrt{3} V_L I_L sin @theta_{@phi}", "Reactive power.", "القدرة المتفاعلة."],
        ["S_T = 3 V_{@phi} I_{@phi}^* = @sqrt{3} V_L I_L @angle @theta_{@phi}", "Complex power.", "القدرة المركبة."]] }],
      ["ex", { title: "Example 1", q: ["For the Y-Y circuit of the previous lesson ($I = 2.4$ A, $V_{AN} = 115.22$ V, load $39 + j28\\ \\Omega$), find the load power, the line and generator losses, and the source complex power.", "لدائرة Y-Y السابقة (I = 2.4 A و V_AN = 115.22 V وحمل 39 + j28 Ω) أوجد قدرة الحمل وفقد الخط والمولد والقدرة المركبة للمصدر."],
        steps: [
          ["P_{@phi} = 2.4^2 @times 39 = 224.64 W, @quad P_T = 673.92 W", "Load power per phase, and in total.", "قدرة الحمل لكل طور وللكل."],
          ["3(2.4)^2(0.8) = 13.824 W, @quad 3(2.4)^2(0.2) = 3.456 W", "Losses in the line and in the generator.", "فقد الخط وفقد المولد."],
          ["S_T = -3(120)(2.4) @angle 36.87@deg = -691.20 - j518.40 VA", "The minus sign: the source delivers power.", "الإشارة السالبة: المصدر يعطي قدرة."],
          ["673.92 + 13.824 + 3.456 = 691.20 W", "The power balances.", "القدرة متوازنة."]] }],
      ["ex", { title: "Example 2", q: ["A balanced load of 480 kW at power factor 0.8 lagging, a line $0.005 + j0.025\\ \\Omega$ and a load line voltage of 600 V. Find the line current, the sending-end line voltage and the power factor there.", "حمل متزن 480 kW بمعامل قدرة 0.8 متأخر، وخط 0.005 + j0.025 Ω، وجهد خط الحمل 600 V. أوجد تيار الخط وجهد الخط عند المرسل ومعامل القدرة هناك."],
        steps: [
          ["V_{@phi} = @frac{600}{@sqrt{3}} = 346.41 V, @quad S_{@phi} = 160 + j120 kVA", "Per-phase values.", "القيم لكل طور."],
          ["I_{aA} = (S_{@phi} / V_{@phi})^* = 577.35 @angle -36.87@deg A", "The line current.", "تيار الخط."],
          ["V_{an} = 346.41 + (0.005 + j0.025)(577.35 @angle -36.87@deg) = 357.51 @angle 1.57@deg V", "Add the line drop.", "نضيف هبوط الخط."],
          ["|V_{ab}| = 619.23 V, @quad pf = cos(1.57@deg + 36.87@deg) = 0.783 @text{ lagging}", "Sending-end line voltage and power factor.", "جهد الخط عند المرسل ومعامل القدرة."]] }],
      ["quiz", { i: 0, q: "$V_L = 400$ V, $I_L = 10$ A, $\\cos\\theta = 0.8$. $P_T$:", opts: ["5.54 kW", "3.2 kW", "9.6 kW"],
        whys: ["$\\sqrt{3} \\cdot 400 \\cdot 10 \\cdot 0.8$.", "You forgot $\\sqrt{3}$.", "With line values the factor is $\\sqrt{3}$, not 3."], hints: [["$P = \\sqrt{3}V_LI_L\\cos\\theta$.", "P = √3 V_L I_L cos θ."]] }],
      ["quiz", { i: 1, q: "The total instantaneous power of a balanced system:", opts: ["constant", "oscillates at twice the frequency", "zero"],
        whys: ["$1.5V_mI_m\\cos\\theta_\\phi$.", "That is for each phase alone.", "No."], hints: [["The three oscillations cancel.", "التذبذبات الثلاثة تلغي بعضها."]] }],
      ["quiz", { i: 2, q: "The angle $\\theta_\\phi$ in $P = \\sqrt{3}V_LI_L\\cos\\theta_\\phi$ is:", opts: ["the angle of the load impedance", "between line voltage and line current", "30°"],
        whys: ["Between phase voltage and phase current.", "There is an extra 30°.", "No."], hints: [["It is the load's own angle.", "هي زاوية الحمل نفسه."]] }],
      ["sum", { math: ["P_T = @sqrt{3} V_L I_L cos @theta_{@phi}"], beats: [
        ["Total power is three times one phase; the line loss is $3|I_L|^2R_{line}$.", "القدرة الكلية ثلاثة أضعاف طور واحد، وفقد الخط 3|I_L|²R_line."],
        ["The total instantaneous power is constant.", "القدرة اللحظية الكلية ثابتة."]] }]
    ]
  });

  EX.add("c2-three-phase-5", {
    chapter: CH, title: "Unbalanced Three-Phase Systems",
    goals: [["Know when a system is unbalanced.", "تعرف متى يكون النظام غير متزن."],
      ["Find line and neutral currents of an unbalanced four-wire Y load.", "تحسب تيارات الخطوط وتيار المحايد لحمل Y غير متزن بأربعة أسلاك."],
      ["Know why the single-phase equivalent does not apply here.", "تعرف لماذا لا يصلح المكافئ أحادي الطور هنا."]],
    items: [
      ["idea", { label: "Every phase on its own", math: ["I_n = -(I_a + I_b + I_c)"], beats: [
        ["If even one phase has a different impedance, the whole system is unbalanced.", "إذا اختلفت معاوقة طور واحد فقط فالنظام كله غير متزن."],
        ["With a neutral wire each phase is solved on its own: $I_a = V_{AN}/Z_A$, and the neutral carries what does not cancel.", "مع سلك المحايد يُحل كل طور وحده: I_a = V_AN/Z_A، والمحايد يحمل ما لا يتلاشى."]] }],
      ["when", { beats: [
        ["Always check: the currents entering the node add up to zero.", "تحقق دائمًا: مجموع التيارات الداخلة للعقدة صفر."]] }],
      ["ex", { title: "Example", q: ["An unbalanced Y load on balanced 100 V voltages, sequence acb: $Z_A = 15\\ \\Omega$, $Z_B = 10 + j5\\ \\Omega$, $Z_C = 6 - j8\\ \\Omega$. Find the line and neutral currents.", "حمل Y غير متزن على جهود متزنة 100 V بتتابع acb: Z_A = 15 Ω و Z_B = 10 + j5 Ω و Z_C = 6 − j8 Ω. أوجد تيارات الخطوط والمحايد."],
        steps: [
          ["V_{AN} = 100 @angle 0@deg, @quad V_{BN} = 100 @angle 120@deg, @quad V_{CN} = 100 @angle -120@deg V", "Sequence acb.", "التتابع acb."],
          ["I_a = @frac{100}{15} = 6.667 @angle 0@deg A, @quad I_b = @frac{100 @angle 120@deg}{10 + j5} = 8.944 @angle 93.43@deg A", "Each phase on its own.", "كل طور على حدة."],
          ["I_c = @frac{100 @angle -120@deg}{6 - j8} = 10 @angle -66.87@deg A", "Phase $c$.", "الطور c."],
          ["I_n = -(I_a + I_b + I_c) = 10.06 @angle 178.47@deg A", "The neutral carries the imbalance.", "المحايد يحمل عدم الاتزان."]] }],
      ["quiz", { i: 0, q: "An unbalanced Y load with three wires and no neutral:", opts: ["the star-point voltage shifts", "everything stays balanced", "the currents are zero"],
        whys: ["There is no path for the extra current.", "No.", "No."], hints: [["Where would the unbalanced current go?", "أين يذهب التيار الزائد؟"]] }],
      ["quiz", { i: 1, q: "The neutral current in an unbalanced four-wire system:", opts: ["usually not zero", "always zero", "equals $I_a$"],
        whys: ["It is $-(I_a + I_b + I_c)$.", "That is for the balanced case.", "It is the sum of all three."], hints: [["KCL at the neutral node.", "KCL عند عقدة المحايد."]] }],
      ["quiz", { i: 2, q: "Does the single-phase equivalent work for an unbalanced load?", opts: ["no", "yes", "only for delta"],
        whys: ["Every phase is different.", "Only for balanced systems.", "No."], hints: [["The method assumes identical phases.", "الطريقة تفترض أطوارًا متطابقة."]] }],
      ["sum", { math: ["I_n = -(I_a + I_b + I_c)"], beats: [
        ["Solve each phase separately; the neutral carries the sum.", "حل كل طور منفصلًا، والمحايد يحمل المجموع."]] }]
    ]
  });

  EX.add("c2-frequency-1", {
    chapter: CH, title: "Transfer Function and the Decibel Scale",
    goals: [["Define the transfer function $H(\\omega)$ and its four types.", "تعرّف دالة النقل H(ω) وأنواعها الأربعة."],
      ["Find $H(\\omega)$ for RC and RL circuits and plot magnitude and phase.", "تحسب H(ω) لدائرة RC و RL وترسم مقدارها وطورها."],
      ["Convert a gain to decibels.", "تحول الكسب إلى ديسيبل."]],
    items: [
      ["idea", { label: "Output over input", math: ["H(@omega) = @frac{Y(@omega)}{X(@omega)} = |H(@omega)| @angle @phi"], beats: [
        ["The transfer function is the ratio of the output phasor to the input phasor, as a function of frequency.", "دالة النقل نسبة الخرج إلى الدخل كدالة في التردد."],
        ["It has a magnitude and a phase, and it tells how the circuit treats each frequency.", "لها مقدار وطور، وتبين كيف تعامل الدائرة كل تردد."]] }],
      ["law", { label: "RC low-pass and the decibel", steps: [
        ["H = @frac{1}{1 + j @omega RC}, @quad @omega_0 = @frac{1}{RC}", "Voltage divider, with the output on the capacitor.", "مقسم جهد والخرج على المكثف."],
        ["|H| = @frac{1}{@sqrt{1 + (@omega/@omega_0)^2}}, @quad @phi = -tan^{-1}(@omega/@omega_0)", "Magnitude and phase.", "المقدار والطور."],
        ["G_{dB} = 20 log_{10} @frac{V_2}{V_1} = 10 log_{10} @frac{P_2}{P_1}", "Use 20 log for voltage and current, 10 log for power.", "نستخدم 20 log للجهد والتيار و 10 log للقدرة."]] }],
      ["when", { beats: [
        ["Check $H$ at $\\omega = 0$ (the capacitor is open, the inductor is a short) and at $\\omega \\to \\infty$ (the opposite).", "تحقق من H عند ω = 0 (المكثف مفتوح والملف قصر) وعند ω → ∞ (العكس)."]] }],
      ["ex", { title: "Example 1", q: ["An RC circuit with the output across the capacitor. Find $H(\\omega)$ and its value at $0$, $\\omega_0$ and $\\infty$.", "دائرة RC والخرج على المكثف. أوجد H(ω) وقيمها عند 0 و ω₀ و ∞."],
        steps: [
          ["H = @frac{1/(j @omega C)}{R + 1/(j @omega C)} = @frac{1}{1 + j @omega RC}", "A voltage divider.", "مقسم جهد."],
          ["@omega = 0: @quad H = 1, @quad @phi = 0", "The capacitor is open: everything passes.", "المكثف مفتوح: كل شيء يمر."],
          ["@omega = @omega_0: @quad H = @frac{1}{@sqrt{2}}, @quad @phi = -45@deg", "The half-power point.", "نقطة نصف القدرة."],
          ["@omega @to @inf: @quad H = 0, @quad @phi = -90@deg", "A low-pass filter.", "مرشح تمرير منخفض."]] }],
      ["ex", { title: "Example 2", q: ["Find the zeros and poles of $H = j0.5\\omega(4 + j2\\omega) / (1 + j2\\omega + (j\\omega)^2)$.", "أوجد الأصفار والأقطاب لـ H = j0.5ω(4 + j2ω)/(1 + j2ω + (jω)²)."],
        steps: [
          ["H(s) = @frac{s(s + 2)}{s^2 + 2s + 1}", "Substitute $s = j\\omega$.", "نعوّض s = jω."],
          ["@text{zeros: } s = 0, @quad s = -2", "The roots of the numerator.", "جذور البسط."],
          ["(s + 1)^2 = 0 @quad @Rightarrow @quad @text{double pole at } s = -1", "The roots of the denominator.", "جذور المقام."]] }],
      ["ex", { title: "Example 3", q: ["Convert to dB: a voltage ratio of 10, a power ratio of 2, and a voltage ratio of 0.5.", "حوّل إلى dB: نسبة جهد 10، ونسبة قدرة 2، ونسبة جهد 0.5."],
        steps: [
          ["20 log 10 = 20 dB", "Voltage ratio 10.", "نسبة جهد 10."],
          ["10 log 2 = 3.01 dB", "Power ratio 2: doubling the power is about 3 dB.", "نسبة قدرة 2: مضاعفة القدرة تعني 3 dB تقريبًا."],
          ["20 log 0.5 = -6.02 dB", "Half the voltage is about −6 dB.", "نصف الجهد يعني −6 dB تقريبًا."]] }],
      ["quiz", { i: 0, q: "A voltage gain of 100 in decibels:", opts: ["40 dB", "20 dB", "100 dB"],
        whys: ["$20\\log 100 = 40$.", "That is $20\\log 10$.", "It is a logarithm."], hints: [["Use $20\\log$ for voltage.", "استخدم 20 log للجهد."]] }],
      ["quiz", { i: 1, q: "RC with the output on the capacitor: $H(\\infty) =$", opts: ["0", "1", "0.707"],
        whys: ["The capacitor is a short at infinity.", "That is at $\\omega = 0$.", "That is at $\\omega_0$."], hints: [["What is a capacitor at very high frequency?", "ماذا يكون المكثف عند تردد عالٍ جدًا؟"]] }],
      ["quiz", { i: 2, q: "Half the power corresponds to:", opts: ["−3 dB", "−6 dB", "−0.5 dB"],
        whys: ["$10\\log 0.5$.", "That is half the voltage.", "It is a logarithm."], hints: [["$10\\log 0.5 \\approx -3$.", "10 log 0.5 ≈ −3."]] }],
      ["sum", { math: ["H(@omega) = |H| @angle @phi, @quad G_{dB} = 20 log |H|"], beats: [
        ["The transfer function gives magnitude and phase at every frequency.", "دالة النقل تعطي المقدار والطور عند كل تردد."],
        ["Decibels turn products into sums: 20 log for voltage, 10 log for power.", "الديسيبل يحوّل الضرب إلى جمع: 20 log للجهد و 10 log للقدرة."]] }]
    ]
  });
})();
