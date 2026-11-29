/* Logic Design · Chapter 5 — Synchronous sequential logic (ld-ch5-1..6). */
(function () {
  "use strict";
  var CH = "Chapter 5 · Synchronous Sequential Logic";
  function Q(i, q, opts, whys, hint) { return { i: i, q: q, opts: opts, whys: whys, hints: [hint] }; }

  EX.add("ld-ch5-1", {
    chapter: CH, title: "Sequential Circuits and Latches",
    goals: [["Tell synchronous from asynchronous sequential circuits.", "تفرّق بين الدوائر التتابعية المتزامنة وغير المتزامنة."], ["Analyse the NOR SR latch and the NAND S'R' latch.", "تحلل ماسك SR بـ NOR و S'R' بـ NAND."], ["Describe the gated SR latch and the D latch.", "تصف ماسك SR بمدخل تحكم وماسك D."]],
    items: [
      ["idea", { label: "Feedback gives memory", math: ["@text{memory} = @text{feedback}"], beats: [
        ["A sequential circuit has storage elements, so its outputs depend on the inputs and on the stored state.", "الدائرة التتابعية فيها عناصر تخزين فمخارجها تعتمد على المداخل وعلى الحالة المخزنة."],
        ["The simplest storage element is a latch: two cross-coupled gates feed back on each other.", "أبسط عنصر تخزين هو الماسك: بوابتان متصلتان تغذيان بعضهما."]] }],
      ["law", { label: "Latch behaviour", steps: [
        ["@text{SR (NOR): } S = 1 @Rightarrow Q = 1, @quad R = 1 @Rightarrow Q = 0", "Set and reset.", "ضبط وإعادة ضبط."],
        ["S = R = 0 @Rightarrow @text{hold}, @quad S = R = 1 @Rightarrow @text{forbidden}", "Memory and the illegal input.", "ذاكرة ومدخل ممنوع."],
        ["@text{D latch: } En = 1 @Rightarrow Q = D, @quad En = 0 @Rightarrow @text{hold}", "Level sensitive.", "حساس للمستوى."]] }],
      ["when", { beats: [["A latch is level sensitive: any change in $D$ while $En = 1$ reaches $Q$.", "الماسك حساس للمستوى: أي تغير في D أثناء En = 1 يصل إلى Q."], ["That is why synchronous systems use edge-triggered flip-flops.", "ولذلك تستخدم الأنظمة المتزامنة قلّابات حساسة للحافة."]] }],
      ["ex", { title: "Example", q: ["NOR SR latch: $S = 1, R = 0$, then $S = R = 0$, then $R = 1$, then $S = R = 0$. What is $Q$ at each stage?", "ماسك SR من NOR: S = 1 و R = 0 ثم S = R = 0 ثم R = 1 ثم S = R = 0. ما Q؟"], steps: [
        ["S = 1 @Rightarrow Q = 1", "Set.", "ضبط."],
        ["S = R = 0 @Rightarrow Q = 1", "The latch remembers.", "الماسك يتذكر."],
        ["R = 1 @Rightarrow Q = 0", "Reset.", "إعادة ضبط."],
        ["S = R = 0 @Rightarrow Q = 0", "Same inputs as stage 2, different output: that is memory.", "نفس مدخلات المرحلة 2 بخرج مختلف: هذه هي الذاكرة."]] }],
      ["quiz", Q(0, "NOR SR latch with $S = R = 0$:", ["keeps the previous state", "$Q = 0$", "undefined"], ["Memory.", "It depends on the past.", "That is $S = R = 1$."], ["No input to change it.", "لا مدخل يغيرها."])],
      ["quiz", Q(1, "D latch when $En = 0$:", ["holds $Q$", "$Q = D$", "$Q = 0$"], ["$D$ has no effect.", "That is for $En = 1$.", "It holds."], ["It is closed.", "مغلق."])],
      ["quiz", Q(2, "A sequential circuit differs from a combinational one by having:", ["storage elements and feedback", "more gates", "other gate types"], ["That is the definition.", "Not the point.", "Same gates."], ["Think of memory.", "فكر في الذاكرة."])],
      ["sum", { math: ["@text{latch: level sensitive memory}"], beats: [["Cross-coupled gates store one bit.", "بوابتان متقاطعتان تخزنان بتًا."], ["The D latch removes the forbidden input.", "ماسك D يزيل المدخل الممنوع."]] }]
    ]
  });

  EX.add("ld-ch5-2", {
    chapter: CH, title: "Flip-Flops: D, JK and T",
    goals: [["Describe the D flip-flop on positive and negative edges.", "تصف القلّاب D الحساس للحافة الموجبة والسالبة."], ["Write the characteristic tables and equations of D, JK and T.", "تكتب جداول الخصائص ومعادلاتها."], ["Build JK and T from a D flip-flop.", "تبني JK و T من قلّاب D."]],
    items: [
      ["idea", { label: "Change only on the clock edge", math: ["Q(t+1) = D @text{ at the active edge}"], beats: [
        ["A flip-flop samples its input only at the active clock edge, so changes between edges are ignored.", "القلّاب يأخذ مدخله عند حافة الساعة الفعّالة فقط فتُهمل التغيرات بين الحواف."],
        ["D stores, JK is flexible, and T toggles.", "D يخزّن، و JK مرن، و T يعكس."]] }],
      ["law", { label: "Characteristic equations", steps: [
        ["D: Q(t+1) = D", "Copies the input.", "ينسخ المدخل."],
        ["JK: Q(t+1) = J Q' + K' Q", "Set, reset, hold, toggle.", "ضبط وإعادة وحفظ وعكس."],
        ["T: Q(t+1) = T ⊕ Q", "Toggles when $T = 1$.", "يعكس عند T = 1."],
        ["@text{JK from D: } D = J Q' + K' Q, @quad @text{T from D: } D = T ⊕ Q", "Conversions.", "التحويلات."]] }],
      ["when", { beats: [["D for storage and registers, JK for flexibility, T for counters.", "D للتخزين والسجلات، JK للمرونة، T للعدادات."], ["Always read the next state only at the active clock edge.", "اقرأ الحالة التالية عند حافة الساعة الفعّالة فقط."]] }],
      ["ex", { title: "Example 1", q: ["Derive the JK equation from its characteristic table.", "اشتق معادلة JK من جدول الخصائص."], steps: [
        ["Q(t+1) = 1 @text{ for } (Q,J,K) = 010, 011, 100, 110", "The rows with a 1.", "الصفوف التي فيها 1."],
        ["Q' J @text{ (row } Q = 0, J = 1)", "First group.", "المجموعة الأولى."],
        ["Q K' @text{ (row } Q = 1, K = 0)", "Second group.", "المجموعة الثانية."],
        ["Q(t+1) = J Q' + K' Q", "Result.", "الناتج."]] }],
      ["ex", { title: "Example 2", q: ["A positive-edge D flip-flop sees $D = 0, 1, 1, 0, 1$ at successive rising edges, $Q = 0$ at first. What is $Q$ after each edge?", "قلّاب D بحافة موجبة: D = 0, 1, 1, 0, 1 عند الحواف الصاعدة المتتالية و Q = 0 في البداية. ما Q بعد كل حافة؟"], steps: [
        ["Q @text{ takes } D @text{ at each rising edge}", "That is all it does.", "هذا كل ما يفعله."],
        ["Q = 0, 1, 1, 0, 1", "After each edge.", "بعد كل حافة."],
        ["@text{changes of } D @text{ between edges are ignored}", "Edge triggering.", "الحساسية للحافة."]] }],
      ["quiz", Q(0, "JK with $J = K = 1$:", ["toggles", "holds", "undefined"], ["$Q'(t)$.", "That is $J = K = 0$.", "That is for SR."], ["Both inputs high.", "المدخلان 1."])],
      ["quiz", Q(1, "A T flip-flop from a D flip-flop:", ["$D = T \\oplus Q$", "$D = T$", "$D = TQ$"], ["Toggles when $T = 1$.", "That makes it a D.", "Not an XOR."], ["Use XOR.", "استخدم XOR."])],
      ["quiz", Q(2, "T flip-flop with $T = 1$ and a 1 kHz clock: the frequency of $Q$:", ["500 Hz", "1 kHz", "2 kHz"], ["$f_{CK}/2$.", "It changes once per edge.", "Half, not double."], ["It toggles on each edge.", "ينعكس عند كل حافة."])],
      ["sum", { math: ["Q(t+1) = J Q' + K' Q"], beats: [["Edge triggering ignores changes between edges.", "الحساسية للحافة تتجاهل التغيرات بين الحواف."], ["T with $T = 1$ divides the clock by 2.", "T عند T = 1 يقسم الساعة على 2."]] }]
    ]
  });

  EX.add("ld-ch5-3", {
    chapter: CH, title: "Analysis of Clocked Sequential Circuits",
    goals: [["Write state equations, flip-flop input equations and the output.", "تكتب معادلات الحالة ومعادلات مداخل القلّابات والخرج."], ["Build the state table and state diagram.", "تبني جدول الحالة ومخطط الحالة."], ["Tell Mealy from Moore.", "تفرّق بين Mealy و Moore."]],
    items: [
      ["idea", { label: "From circuit to state diagram", math: ["@text{rows} = 2^{@text{flip-flops} + @text{inputs}}"], beats: [
        ["To analyse: write the flip-flop input equations, substitute them into the flip-flop equation, then fill the state table.", "للتحليل: اكتب معادلات المداخل ثم عوّضها في معادلة القلّاب ثم املأ جدول الحالة."],
        ["The state diagram shows the same information as a picture.", "مخطط الحالة يعرض المعلومات نفسها كصورة."]] }],
      ["law", { label: "Rules", steps: [
        ["D: Q(t+1) = D, @quad JK: J Q' + K' Q, @quad T: T ⊕ Q", "Flip-flop equations.", "معادلات القلّابات."],
        ["@text{Mealy: } x/y @text{ on the arrows}, @quad @text{Moore: } y @text{ inside the state}", "Two models.", "نموذجان."]] }],
      ["when", { beats: [["The state diagram is easier to understand, the table is easier to compute.", "المخطط أسهل للفهم والجدول أسهل للحساب."]] }],
      ["ex", { title: "Example 1", q: ["Analyse: $D_A = Ax + Bx$, $D_B = A'x$, $y = (A + B)x'$.", "حلل: D_A = Ax + Bx و D_B = A'x و y = (A + B)x'."], steps: [
        ["A(t+1) = Ax + Bx, @quad B(t+1) = A'x", "D flip-flops copy their inputs.", "قلّابات D تنسخ مداخلها."],
        ["x = 0 @Rightarrow @text{next state } 00", "Both inputs vanish.", "المدخلان يختفيان."],
        ["00 @to 01 @to 11 @to 10 @to 10 @text{ for } x = 1", "Follow the ones.", "نتتبع حالة x = 1."],
        ["y = 1 @text{ only when } x = 0 @text{ and the state is not } 00", "Mealy output.", "خرج Mealy."]] }],
      ["ex", { title: "Example 2", q: ["Analyse a single D flip-flop with $D_A = A \\oplus x \\oplus y$.", "حلل قلّاب D واحدًا بـ D_A = A ⊕ x ⊕ y."], steps: [
        ["A(t+1) = A ⊕ x ⊕ y", "The state equation.", "معادلة الحالة."],
        ["x = y @Rightarrow @text{stay}, @quad x @ne y @Rightarrow @text{toggle}", "Two cases.", "حالتان."],
        ["@text{two states; inputs } 01, 10 @text{ switch, } 00, 11 @text{ hold}", "The diagram.", "المخطط."]] }],
      ["quiz", Q(0, "A state table for two flip-flops and one input has:", ["8 rows", "4 rows", "6 rows"], ["$2^3$.", "You forgot the input.", "$2^{m+n}$."], ["Count flip-flops plus inputs.", "عدّ القلّابات والمداخل."])],
      ["quiz", Q(1, "In a Moore machine the output is written:", ["inside the state", "on the arrows", "nowhere"], ["It depends on the state only.", "That is Mealy.", "It is written."], ["Output depends on state alone.", "الخرج يعتمد على الحالة فقط."])],
      ["quiz", Q(2, "$D_B = A'x$ with $AB = 00$ and $x = 1$. Next $B$:", ["1", "0", "unchanged"], ["$A' = 1$.", "$A'x = 1$.", "D takes the value."], ["Evaluate $A'x$.", "احسب A'x."])],
      ["sum", { math: ["@text{equations} @to @text{table} @to @text{diagram}"], beats: [["Flip-flop equations, state table, state diagram.", "معادلات القلّابات ثم الجدول ثم المخطط."], ["Mealy has outputs on arrows; Moore inside states.", "Mealy الخرج على الأسهم و Moore داخل الحالات."]] }]
    ]
  });

  EX.add("ld-ch5-4", {
    chapter: CH, title: "Analysis with JK and T Flip-Flops",
    goals: [["Substitute input equations into the JK or T equation.", "تعوّض معادلات المداخل في معادلة JK أو T."], ["Build the state table with flip-flop input columns.", "تبني جدول الحالة بأعمدة مداخل القلّابات."], ["Draw the state diagram of a T circuit.", "ترسم مخطط الحالة لدائرة T."]],
    items: [
      ["idea", { label: "Same method, other equations", math: ["A(t+1) = J_A A' + K_A' A"], beats: [
        ["With JK or T flip-flops the method is the same, but the next-state equation is different.", "مع JK أو T الطريقة نفسها لكن معادلة الحالة التالية مختلفة."],
        ["Check the flip-flop type before substituting.", "تأكد من نوع القلّاب قبل التعويض."]] }],
      ["law", { label: "Substitution", steps: [
        ["A(t+1) = J_A A' + K_A' A", "JK flip-flop.", "قلّاب JK."],
        ["A(t+1) = T_A ⊕ A", "T flip-flop.", "قلّاب T."]] }],
      ["when", { beats: [["The algebraic route is faster to check; the table is clearer for beginners.", "الطريقة الجبرية أسرع للتحقق والجدولية أوضح للمبتدئ."]] }],
      ["ex", { title: "Example 1", q: ["JK circuit: $J_A = B$, $K_A = Bx'$, $J_B = x'$, $K_B = A \\oplus x$. Find the next-state equations.", "دائرة JK: J_A = B و K_A = Bx' و J_B = x' و K_B = A ⊕ x. أوجد معادلات الحالة التالية."], steps: [
        ["A(t+1) = B A' + (B x')' A = A'B + A B' + A x", "$(Bx')' = B' + x$.", "(Bx')' = B' + x."],
        ["B(t+1) = x' B' + (A ⊕ x)' B = B'x' + A B x + A'B x'", "$(A \\oplus x)' = Ax + A'x'$.", "(A ⊕ x)' = Ax + A'x'."],
        ["@text{fill the state table row by row}", "Eight rows.", "ثمانية صفوف."]] }],
      ["ex", { title: "Example 2", q: ["T circuit: $T_A = Bx$, $T_B = x$, $y = AB$.", "دائرة T: T_A = Bx و T_B = x و y = AB."], steps: [
        ["A(t+1) = A ⊕ B x, @quad B(t+1) = x ⊕ B", "Toggle equations.", "معادلات العكس."],
        ["x = 1: 00 @to 01 @to 10 @to 11 @to 00", "It counts.", "تعدّ."],
        ["x = 0: @text{the state stays}", "No toggling.", "لا عكس."],
        ["y = 1 @text{ only in state } 11", "Moore output.", "خرج Moore."]] }],
      ["quiz", Q(0, "JK with $J = 1$, $K = 0$, state 0:", ["1", "0", "unchanged"], ["Set.", "J sets.", "$J = 1$ changes it."], ["J sets the flip-flop.", "J يضبط القلّاب."])],
      ["quiz", Q(1, "$T = 1$ and state 1:", ["0", "1", "undefined"], ["Toggle.", "$T = 1$ toggles.", "It is defined."], ["T toggles.", "T يعكس."])],
      ["quiz", Q(2, "A circuit whose output is $y = AB$ only:", ["Moore", "Mealy", "combinational"], ["No input in the output.", "Mealy depends on the input.", "It has flip-flops."], ["Output depends on state.", "الخرج يعتمد على الحالة."])],
      ["sum", { math: ["JK: J Q' + K' Q, @quad T: T ⊕ Q"], beats: [["Substitute, tabulate, draw.", "عوّض ثم جدول ثم ارسم."]] }]
    ]
  });

  EX.add("ld-ch5-5", {
    chapter: CH, title: "State Reduction and Assignment",
    goals: [["Remove equivalent states.", "تحذف الحالات المتكافئة."], ["Know the equivalence condition.", "تعرف شرط التكافؤ."], ["Assign binary, Gray or one-hot codes.", "تخصص شفرات ثنائية أو Gray أو One-Hot."]],
    items: [
      ["idea", { label: "Fewer states, fewer flip-flops", math: ["2^n @ge m"], beats: [
        ["Two states are equivalent if they give the same output and the same next states for every input.", "حالتان متكافئتان إذا أعطتا نفس الخرج ونفس الحالات التالية لكل مدخل."],
        ["Removing one of them can save a flip-flop.", "حذف إحداهما قد يوفر قلّابًا."]] }],
      ["law", { label: "Rules", steps: [
        ["@text{equivalent} @Leftrightarrow @text{same output and same next states}", "Both conditions.", "الشرطان معًا."],
        ["n @text{ bits for } m @text{ states: } 2^n @ge m", "Binary assignment.", "التخصيص الثنائي."],
        ["@text{unused codes} @Rightarrow @text{don't-care}", "Free simplification.", "تبسيط مجاني."]] }],
      ["when", { beats: [["Start with states that have the same output row.", "ابدأ بالحالات التي لها نفس صف الخرج."], ["One-hot uses more flip-flops but simpler logic.", "One-Hot تستخدم قلّابات أكثر ومنطقًا أبسط."]] }],
      ["ex", { title: "Example 1", q: ["Seven-state table a to g: reduce it.", "جدول من 7 حالات a إلى g: قلّله."], steps: [
        ["e: a/f @text{ out } 0/1, @quad g: a/f @text{ out } 0/1", "Same next states and outputs: $e \\equiv g$.", "نفس التالية والخرج: e ≡ g."],
        ["@text{remove } g, @text{ replace it by } e", "First reduction.", "الحذف الأول."],
        ["d: e/f, @quad f: e/f @quad (@text{out } 0/1)", "Now $d \\equiv f$.", "الآن d ≡ f."],
        ["@text{remove } f: @text{ five states } a, b, c, d, e", "Result.", "الناتج."]] }],
      ["ex", { title: "Example 2", q: ["Assign binary codes to the reduced five-state table.", "خصص شفرات ثنائية للجدول المقلّل ذي 5 حالات."], steps: [
        ["5 @text{ states} @Rightarrow 3 @text{ bits } (2^3 = 8 @ge 5)", "Number of flip-flops.", "عدد القلّابات."],
        ["a = 000, @ b = 001, @ c = 010, @ d = 011, @ e = 100", "One choice.", "اختيار واحد."],
        ["101, 110, 111 @text{ unused: don't-care}", "Use them in the K-maps.", "نستخدمها في الخرائط."]] }],
      ["quiz", Q(0, "Equivalent states have:", ["the same output and same next states", "the same name", "the same output only"], ["Both conditions.", "No.", "Next states must match too."], ["Both together.", "الشرطان معًا."])],
      ["quiz", Q(1, "Flip-flops needed for 9 states:", ["4", "3", "9"], ["$2^4 = 16 \\geq 9$.", "$8 < 9$.", "That is one-hot."], ["$2^n \\geq 9$.", "2^n ≥ 9."])],
      ["quiz", Q(2, "One-hot for 6 states:", ["6 flip-flops", "3", "64"], ["One per state.", "That is binary.", "No."], ["One bit per state.", "بت لكل حالة."])],
      ["sum", { math: ["@text{equivalent} = @text{same output and same next}"], beats: [["Merge equivalent states.", "ادمج الحالات المتكافئة."], ["Unused codes are don't-cares.", "الشفرات غير المستخدمة حالات عدم اهتمام."]] }]
    ]
  });

  EX.add("ld-ch5-6", {
    chapter: CH, title: "Design Procedure of Synchronous Sequential Circuits",
    goals: [["Follow the design steps from description to circuit.", "تتبع خطوات التصميم من الوصف إلى الدائرة."], ["Design a sequence detector with D flip-flops.", "تصمم كاشف تسلسل بقلّابات D."], ["Use the excitation tables for JK and T (a 3-bit counter).", "تستخدم جدول الإثارة لـ JK و T."]],
    items: [
      ["idea", { label: "Design is analysis backwards", math: ["@text{diagram} @to @text{table} @to @text{flip-flop inputs} @to @text{circuit}"], beats: [
        ["Draw the state diagram, reduce it, assign codes, build the state table, choose the flip-flop, derive the input equations, draw the circuit.", "ارسم المخطط وقلّله وخصص الشفرات وابنِ الجدول واختر القلّاب واشتق معادلات المداخل ثم ارسم الدائرة."],
        ["For D flip-flops the input equals the next state. JK and T need the excitation table.", "في D المدخل يساوي الحالة التالية، أما JK و T فيحتاجان جدول الإثارة."]] }],
      ["law", { label: "Excitation", steps: [
        ["D = Q(t+1)", "D flip-flop.", "قلّاب D."],
        ["0 @to 0: (0, X), @quad 0 @to 1: (1, X), @quad 1 @to 0: (X, 1), @quad 1 @to 1: (X, 0)", "JK as $(J, K)$.", "JK على الشكل (J, K)."],
        ["T = Q(t) ⊕ Q(t+1)", "T flip-flop.", "قلّاب T."]] }],
      ["when", { beats: [["D is fastest to design; JK uses the X values to shrink the logic; T suits counters.", "D الأسرع تصميمًا، JK يستغل X لتقليل المنطق، و T للعدادات."], ["Unused states become X in the input maps.", "الحالات غير المستخدمة تصبح X في خرائط المداخل."]] }],
      ["ex", { title: "Example 1", q: ["Design a detector of three consecutive ones with D flip-flops ($S_0 = 00$ to $S_3 = 11$).", "صمم كاشف ثلاثة آحاد متتالية بقلّابات D (S₀ = 00 إلى S₃ = 11)."], steps: [
        ["A(t+1) = @Sigma(3, 5, 7), @quad B(t+1) = @Sigma(1, 5, 7), @quad y = @Sigma(6, 7)", "Variables $A, B, x$.", "المتغيرات A و B و x."],
        ["D_A = A x + B x", "From the K-map.", "من الخريطة."],
        ["D_B = A x + B' x, @quad y = A B", "The rest.", "الباقي."]] }],
      ["ex", { title: "Example 2", q: ["Design a 2-bit binary counter with JK flip-flops.", "صمم عدادًا ثنائيًا من 2 بت بقلّابات JK."], steps: [
        ["00 @to 01 @to 10 @to 11 @to 00", "The count sequence.", "تسلسل العد."],
        ["J_{A0} = K_{A0} = 1", "The low bit toggles every clock.", "البت الأدنى ينعكس مع كل ساعة."],
        ["J_{A1} = K_{A1} = A_0", "The high bit toggles when $A_0 = 1$.", "البت الأعلى ينعكس عندما A₀ = 1."]] }],
      ["ex", { title: "Example 3", q: ["Design a 3-bit binary counter with T flip-flops.", "صمم عدادًا ثنائيًا من 3 بت بقلّابات T."], steps: [
        ["000 @to 001 @to @ldots @to 111 @to 000", "Count sequence.", "تسلسل العد."],
        ["T_{A0} = 1", "The low bit changes every time.", "البت الأدنى يتغير دائمًا."],
        ["T_{A1} = A_0, @quad T_{A2} = A_1 A_0", "A bit toggles when all lower bits are 1.", "البت ينعكس عندما كل البتات الأدنى 1."]] }],
      ["quiz", Q(0, "JK for the transition 1 to 1:", ["$J = X$, $K = 0$", "$J = 1$, $K = 0$", "$J = 0$, $K = 1$"], ["From the excitation table.", "$J$ does not matter.", "That resets."], ["Holding a 1.", "حفظ الواحد."])],
      ["quiz", Q(1, "T for the transition 0 to 1:", ["1", "0", "X"], ["The state changed.", "0 would hold.", "T is determined."], ["$T = Q \\oplus Q^+$.", "T = Q ⊕ Q⁺."])],
      ["quiz", Q(2, "In a 3-bit T counter, $T_{A2} =$", ["$A_1 A_0$", "$A_0$", "1"], ["It toggles after 011 and 111.", "That is $T_{A1}$.", "That is $T_{A0}$."], ["All lower bits must be 1.", "كل البتات الأدنى 1."])],
      ["sum", { math: ["D = Q(t+1), @quad T = Q ⊕ Q(t+1)"], beats: [["Seven steps from diagram to circuit.", "سبع خطوات من المخطط إلى الدائرة."], ["A T counter toggles a bit when all lower bits are 1.", "عداد T ينعكس بت عندما كل البتات الأدنى 1."]] }]
    ]
  });
})();
