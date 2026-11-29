/* Logic Design · Chapter 4 — Combinational logic (ld-ch4-1..6). */
(function () {
  "use strict";
  var CH = "Chapter 4 · Combinational Logic";
  function Q(i, q, opts, whys, hint) { return { i: i, q: q, opts: opts, whys: whys, hints: [hint] }; }

  EX.add("ld-ch4-1", {
    chapter: CH, title: "Combinational Circuits: Analysis and Design Procedure",
    goals: [["Know what a combinational circuit is.", "تعرف الدائرة التوافقية ومداخلها ومخارجها."], ["Analyse a diagram: name the internal outputs and reach the functions.", "تحلل مخططًا: تسمي المخارج الوسيطة وتصل إلى الدوال."], ["Design from a description: truth table, simplify, draw.", "تصمم من وصف: جدول حقيقة ثم تبسيط ثم رسم."]],
    items: [
      ["idea", { label: "Analysis and design", math: ["@text{design: description} @to @text{truth table} @to @text{simplify} @to @text{circuit}"], beats: [
        ["A combinational circuit has outputs that depend only on the present inputs. There is no memory.", "الدائرة التوافقية مخارجها تعتمد على المداخل الحالية فقط، بلا ذاكرة."],
        ["Analysis asks: what does this circuit do? Design asks: which circuit does this?", "التحليل يسأل: ماذا تفعل هذه الدائرة؟ والتصميم يسأل: ما الدائرة التي تفعل هذا؟"]] }],
      ["law", { label: "Procedures", steps: [
        ["@text{analysis: name the internal outputs, substitute up to the outputs}", "Then build the truth table.", "ثم نبني جدول الحقيقة."],
        ["@text{design: inputs and outputs} @to @text{table} @to @text{K-map} @to @text{gates}", "In that order.", "بهذا الترتيب."],
        ["@text{Excess-3: } wxyz = @text{BCD} + 0011", "Codes 10 to 15 are don't-cares.", "الشفرات 10 إلى 15 لا تحدث."]] }],
      ["when", { beats: [["Analysis: you have a diagram and want the function.", "التحليل: لديك مخطط وتريد الدالة."], ["Design: you have a specification and want a circuit.", "التصميم: لديك وصف وتريد دائرة."]] }],
      ["ex", { title: "Example 1 · analysis", q: ["$F_2 = AB + AC + BC$, $T_1 = A + B + C$, $T_2 = ABC$, $T_3 = F_2'T_1$, $F_1 = T_3 + T_2$. What does it do?", "F₂ = AB + AC + BC و T₁ = A + B + C و T₂ = ABC و T₃ = F₂'T₁ و F₁ = T₃ + T₂. ماذا تفعل؟"], steps: [
        ["F_1 = (AB + AC + BC)'(A + B + C) + ABC", "Substitute the internal outputs.", "نعوّض المخارج الوسيطة."],
        ["F_1 = A'BC' + A'B'C + AB'C' + ABC", "Expand and simplify.", "نفك ونبسّط."],
        ["F_1 = 1 @text{ for an odd number of ones; } F_2 = 1 @text{ for two or more}", "Read from the truth table.", "من جدول الحقيقة."],
        ["@text{a full adder: } F_1 = @text{sum}, @ F_2 = @text{carry}", "The circuit adds three bits.", "الدائرة تجمع ثلاث بتات."]] }],
      ["ex", { title: "Example 2 · design", q: ["Design a BCD to Excess-3 converter.", "صمم محوّلًا من BCD إلى Excess-3."], steps: [
        ["4 @text{ inputs } ABCD, @ 4 @text{ outputs } wxyz, @ 1010 @text{ to } 1111 = X", "Output equals input plus 3.", "الخرج = المدخل + 3."],
        ["z = D', @quad y = CD + C'D'", "From the K-maps.", "من الخرائط."],
        ["x = B'C + B'D + B C'D', @quad w = A + BC + BD", "The other two outputs.", "المخرجان الآخران."]] }],
      ["quiz", Q(0, "The output of a combinational circuit depends on:", ["present inputs only", "past inputs", "the clock"], ["No memory.", "That is sequential.", "There is no clock."], ["No storage elements.", "لا عناصر تخزين."])],
      ["quiz", Q(1, "The first design step:", ["identify inputs and outputs from the description", "draw the circuit", "simplify"], ["Then the truth table.", "That is the last step.", "After the table."], ["Start from the specification.", "نبدأ من الوصف."])],
      ["quiz", Q(2, "In BCD to Excess-3, the input 1100 is:", ["a don't-care", "1111", "0000"], ["Not a BCD digit.", "It never occurs.", "It never occurs."], ["BCD stops at 1001.", "BCD تنتهي عند 1001."])],
      ["sum", { math: ["@text{description} @to @text{table} @to @text{simplify} @to @text{circuit}"], beats: [["Analysis goes from circuit to function; design goes back.", "التحليل من الدائرة إلى الدالة، والتصميم العكس."], ["Don't-cares make the design smaller.", "حالات عدم الاهتمام تصغّر التصميم."]] }]
    ]
  });

  EX.add("ld-ch4-2", {
    chapter: CH, title: "Half Adder and Full Adder",
    goals: [["Write the half-adder table and functions.", "تكتب جدول نصف الجامع ودالتيه."], ["Derive the full-adder functions by K-map and with XOR.", "تشتق دالتي الجامع الكامل بالخريطة وبـ XOR."], ["Build a full adder from two half adders and an OR.", "تبني جامعًا كاملًا من نصفي جامع وبوابة OR."]],
    items: [
      ["idea", { label: "Add bits", math: ["S = x @oplus y, @quad C = x y"], beats: [
        ["A half adder adds two bits: the sum is their XOR and the carry is their AND.", "نصف الجامع يجمع بتين: المجموع XOR والحمل AND."],
        ["A full adder also takes a carry in, so it adds three bits.", "والجامع الكامل يأخذ حملًا داخلًا أيضًا فيجمع ثلاث بتات."]] }],
      ["law", { label: "Adder functions", steps: [
        ["@text{half: } S = x @oplus y, @quad C = x y", "Two inputs.", "مدخلان."],
        ["@text{full: } S = x @oplus y @oplus z, @quad C = x y + x z + y z", "Three inputs.", "ثلاثة مداخل."],
        ["C = (x @oplus y) z + x y", "Built from two half adders and an OR.", "من نصفي جامع و OR."]] }],
      ["when", { beats: [["The lowest bit has no carry in: a half adder is enough.", "الخانة الأدنى بلا حمل داخل: يكفي نصف جامع."], ["Every higher bit needs a full adder.", "كل خانة أعلى تحتاج جامعًا كاملًا."]] }],
      ["ex", { title: "Example 1", q: ["Derive the full-adder functions from K-maps.", "اشتق دالتي الجامع الكامل بالخرائط."], steps: [
        ["S = @Sigma(1, 2, 4, 7)", "No adjacent ones: no simplification.", "لا مربعات متجاورة فلا تبسيط."],
        ["S = x'y'z + x'yz' + x y'z' + x y z", "Four minterms.", "أربعة minterms."],
        ["C = @Sigma(3, 5, 6, 7) = x y + x z + y z", "Three pairs around $m_7$.", "ثلاثة أزواج حول m₇."]] }],
      ["ex", { title: "Example 2", q: ["Show $S = z \\oplus (x \\oplus y)$ and $C = (x \\oplus y)z + xy$.", "أثبت S = z ⊕ (x ⊕ y) و C = (x ⊕ y)z + xy."], steps: [
        ["S = z (x'y' + x y) + z' (x'y + x y') = z (x @oplus y)' + z' (x @oplus y)", "Group by $z$.", "نجمع حسب z."],
        ["S = z @oplus (x @oplus y)", "That is the definition of XOR.", "هذا تعريف XOR."],
        ["C = x'yz + x y'z + x y = (x'y + x y') z + x y = (x @oplus y) z + x y", "Complete the carry.", "نكمل الحمل."]] }],
      ["quiz", Q(0, "The half-adder sum:", ["$x \\oplus y$", "$xy$", "$x + y$"], ["1 when they differ.", "That is the carry.", "1 + 1 gives S = 0."], ["Think of 1 + 1 = 10.", "1 + 1 = 10."])],
      ["quiz", Q(1, "A full adder with inputs 1, 1, 1:", ["S = 1, C = 1", "S = 0, C = 1", "S = 1, C = 0"], ["1 + 1 + 1 = 11.", "That is for 1 + 1.", "There is a carry."], ["Three is 11 in binary.", "3 = 11 بالثنائي."])],
      ["quiz", Q(2, "A full adder is built from:", ["two half adders and an OR", "one half adder", "two XORs only"], ["$C = (x \\oplus y)z + xy$.", "It needs three inputs.", "The carry needs AND and OR."], ["Two carries, so an OR.", "حملان فنحتاج OR."])],
      ["sum", { math: ["S = x @oplus y @oplus z, @quad C = x y + x z + y z"], beats: [["Half adder: XOR and AND.", "نصف الجامع: XOR و AND."], ["Full adder: sum is a 3-input XOR; carry is majority.", "الجامع الكامل: المجموع XOR ثلاثي والحمل هو الأغلبية."]] }]
    ]
  });

  EX.add("ld-ch4-3", {
    chapter: CH, title: "Binary Adder, Carry Lookahead and Binary Subtractor",
    goals: [["Build a 4-bit ripple-carry adder.", "تبني جامعًا من 4 بت بالحمل المتموج."], ["Write the lookahead carry equations with $G$ and $P$.", "تكتب معادلات الحمل السابق بـ G و P."], ["Build an adder-subtractor and detect overflow.", "تبني جامعًا-طارحًا وتكتشف الفيضان."]],
    items: [
      ["idea", { label: "Ripple versus lookahead", math: ["C_{i+1} = G_i + P_i C_i"], beats: [
        ["Chain full adders and the carry ripples from bit to bit. It is simple but slow.", "نربط جوامع كاملة فيتموّج الحمل من خانة إلى خانة، وهذا بسيط لكنه بطيء."],
        ["Carry lookahead computes every carry directly from $G$ and $P$, in two gate levels.", "الحمل السابق يحسب كل حمل مباشرة من G و P بمستويين."]] }],
      ["law", { label: "Equations", steps: [
        ["P_i = A_i @oplus B_i, @quad G_i = A_i B_i", "Propagate and generate.", "الانتشار والتوليد."],
        ["S_i = P_i @oplus C_i, @quad C_{i+1} = G_i + P_i C_i", "Sum and carry.", "المجموع والحمل."],
        ["C_2 = G_1 + P_1 G_0 + P_1 P_0 C_0", "Expanded: no waiting.", "مفكوكة: بلا انتظار."],
        ["M = 0: A + B, @quad M = 1: A + B' + 1 = A - B, @quad V = C_3 @oplus C_4", "Adder-subtractor and overflow.", "الجامع-الطارح والفيضان."]] }],
      ["when", { beats: [["Ripple for simplicity; lookahead for speed.", "المتموج للبساطة والسابق للسرعة."], ["Unsigned: a final carry $C_4 = 1$ means overflow. Signed: use $V$.", "بلا إشارة: C₄ = 1 تعني فيضانًا، وبإشارة نستخدم V."]] }],
      ["ex", { title: "Example 1", q: ["Add $A = 1011$ and $B = 0011$ with a 4-bit ripple adder.", "اجمع A = 1011 و B = 0011 بجامع متموج من 4 بت."], steps: [
        ["@text{bit 0: } 1 + 1 + 0 @Rightarrow S_0 = 0, @ C_1 = 1", "Start with no carry in.", "نبدأ بلا حمل داخل."],
        ["@text{bit 1: } 1 + 1 + 1 @Rightarrow S_1 = 1, @ C_2 = 1", "Carry in 1.", "حمل داخل 1."],
        ["@text{bit 2: } 0 + 0 + 1 @Rightarrow S_2 = 1, @ C_3 = 0", "Carry absorbed.", "الحمل يُمتص."],
        ["S = 1110 @quad (11 + 3 = 14)", "Bit 3 gives $S_3 = 1$.", "الخانة 3 تعطي S₃ = 1."]] }],
      ["ex", { title: "Example 2", q: ["Write the lookahead carries of a 4-bit adder.", "اكتب معادلات الحمل السابق لجامع 4 بت."], steps: [
        ["C_1 = G_0 + P_0 C_0", "First carry.", "الحمل الأول."],
        ["C_2 = G_1 + P_1 G_0 + P_1 P_0 C_0", "Substitute $C_1$.", "نعوّض C₁."],
        ["C_3 = G_2 + P_2 G_1 + P_2 P_1 G_0 + P_2 P_1 P_0 C_0", "Each carry is a two-level SOP.", "كل حمل SOP بمستويين."]] }],
      ["ex", { title: "Example 3", q: ["Compute $0110 - 0011$ with the adder-subtractor.", "احسب 0110 − 0011 بالجامع-الطارح."], steps: [
        ["M = 1 @Rightarrow B @text{ inverts: } 1100, @ C_0 = 1", "Subtraction mode.", "وضع الطرح."],
        ["0110 + 1100 + 1 = 1 0011", "Add.", "نجمع."],
        ["@text{drop the carry} @Rightarrow 0011 = 3", "Result.", "الناتج."]] }],
      ["quiz", Q(0, "$G_i = 1$ means:", ["the bit generates a carry whatever the carry in", "the bit propagates the carry", "no carry"], ["$A_i = B_i = 1$.", "That is $P_i$.", "The opposite."], ["Both inputs are 1.", "كلا المدخلين 1."])],
      ["quiz", Q(1, "In the adder-subtractor, $M = 1$ means:", ["subtract $A - B$", "add", "overflow"], ["$B' + 1$.", "That is $M = 0$.", "$V$ is overflow."], ["Invert $B$ and add 1.", "اعكس B وأضف 1."])],
      ["quiz", Q(2, "Rows in the truth table of a 4-bit full adder:", ["512", "256", "16"], ["9 inputs.", "You forgot the carry in.", "At least 8 inputs."], ["$2^9$.", "2⁹."])],
      ["sum", { math: ["C_{i+1} = G_i + P_i C_i"], beats: [["Ripple is simple, lookahead is fast.", "المتموج بسيط والسابق سريع."], ["XOR on $B$ with $M$ turns an adder into a subtractor.", "XOR على B مع M تحوّل الجامع إلى طارح."]] }]
    ]
  });

  EX.add("ld-ch4-4", {
    chapter: CH, title: "Decimal (BCD) Adder, Binary Multiplier and Magnitude Comparator",
    goals: [["Build a BCD adder with a correction circuit.", "تبني جامع BCD بدائرة تصحيح."], ["Build a binary multiplier from ANDs and adders.", "تبني مضاعِفًا ثنائيًا من AND وجوامع."], ["Design a magnitude comparator.", "تصمم مقارن مقدار."]],
    items: [
      ["idea", { label: "Correct, multiply, compare", math: ["C = K + Z_8 Z_4 + Z_8 Z_2"], beats: [
        ["A BCD adder is a binary adder plus a correction: add 0110 when the sum exceeds 9.", "جامع BCD هو جامع ثنائي مع تصحيح: نضيف 0110 عندما يتجاوز المجموع 9."],
        ["A multiplier ANDs every bit pair and adds the shifted rows.", "المضاعِف يضرب كل زوج بتات بـ AND ويجمع الصفوف المزاحة."],
        ["A comparator looks from the highest bit down: the first difference decides.", "المقارن ينظر من الخانة الأعلى: أول فرق يحدد النتيجة."]] }],
      ["law", { label: "Formulas", steps: [
        ["C = K + Z_8 Z_4 + Z_8 Z_2 = 1 @Rightarrow @text{add } 0110", "Correction condition.", "شرط التصحيح."],
        ["J @times K @text{ multiplier: } J K @text{ ANDs and } (J - 1) @text{ K-bit adders}", "Size of the multiplier.", "حجم المضاعِف."],
        ["x_i = A_i B_i + A_i' B_i', @quad (A = B) = x_3 x_2 x_1 x_0", "Equality.", "التساوي."],
        ["(A @text{ greater}) = A_3 B_3' + x_3 A_2 B_2' + x_3 x_2 A_1 B_1' + x_3 x_2 x_1 A_0 B_0'", "Greater than.", "أكبر من."]] }],
      ["when", { beats: [["Use BCD when working directly with decimal digits, as in counters and calculators.", "استخدم BCD مع الأرقام العشرية مباشرة كالعدادات والآلات الحاسبة."]] }],
      ["ex", { title: "Example 1", q: ["BCD adder: $8 + 9$ with carry in 0.", "جامع BCD: 8 + 9 بحمل داخل 0."], steps: [
        ["1000 + 1001 = 1 0001 @Rightarrow K = 1", "Binary sum.", "المجموع الثنائي."],
        ["C = K + Z_8 Z_4 + Z_8 Z_2 = 1", "Correction needed.", "التصحيح مطلوب."],
        ["0001 + 0110 = 0111, @text{ carry } 1 @Rightarrow 17", "Add 0110.", "نضيف 0110."]] }],
      ["ex", { title: "Example 2", q: ["A 4-bit number times a 3-bit number: how many ANDs and adders?", "ضرب عدد 4 بت في عدد 3 بت: كم AND وجامعًا؟"], steps: [
        ["K = 4, @quad J = 3", "Multiplicand and multiplier widths.", "عرض المضروب والمضروب فيه."],
        ["J @times K = 12 @text{ AND gates}", "One per bit pair.", "واحدة لكل زوج."],
        ["J - 1 = 2 @text{ four-bit adders, product } J + K = 7 @text{ bits}", "Result.", "الناتج."]] }],
      ["ex", { title: "Example 3", q: ["Compare $A = 1011$ and $B = 1001$.", "قارن A = 1011 و B = 1001."], steps: [
        ["x_3 = 1, @quad x_2 = 1", "Equal in bits 3 and 2.", "متساويتان في الخانتين 3 و 2."],
        ["A_1 = 1, B_1 = 0 @Rightarrow x_3 x_2 A_1 B_1' = 1", "The first difference.", "أول فرق."],
        ["@text{A is greater (11 against 9), and } (A = B) = 0 @text{ since } x_1 = 0", "Result.", "الناتج."]] }],
      ["quiz", Q(0, "A BCD adder corrects when:", ["the sum exceeds 9", "the sum is even", "always"], ["$C = 1$.", "Unrelated.", "Only above 9."], ["Digits stop at 9.", "الأرقام تتوقف عند 9."])],
      ["quiz", Q(1, "$(A < B)$ for one bit:", ["$A_0' B_0$", "$A_0 B_0'$", "$A_0 \\oplus B_0$"], ["$A = 0$ and $B = 1$.", "That is $A > B$.", "That is inequality."], ["A is 0, B is 1.", "A صفر و B واحد."])],
      ["quiz", Q(2, "A 2-bit by 2-bit multiplier has a product of:", ["4 bits", "2 bits", "3 bits"], ["$J + K$.", "More.", "$3 \\times 3 = 9$ needs 4."], ["$J + K$ bits.", "J + K بت."])],
      ["sum", { math: ["@text{BCD: } +0110 @text{ above 9}"], beats: [["Correction, AND-and-add, and top-down comparison.", "تصحيح، و AND وجمع، ومقارنة من الأعلى."]] }]
    ]
  });

  EX.add("ld-ch4-5", {
    chapter: CH, title: "Decoders and Encoders",
    goals: [["Describe an $n$-to-$2^n$ decoder and its enable input.", "تصف مفكّك n إلى 2^n ومدخل التمكين."], ["Implement a function with a decoder and OR gates.", "تنفذ دالة بمفكّك وبوابات OR."], ["Design an encoder and a priority encoder.", "تصمم مشفّرًا ومشفّر أولويات."]],
    items: [
      ["idea", { label: "Decoders make minterms", math: ["D_j = m_j"], beats: [
        ["A decoder turns an $n$-bit code into one active line out of $2^n$. Each output is a minterm.", "المفكّك يحوّل شفرة n بت إلى خط واحد فعّال من 2^n، وكل مخرج minterm."],
        ["So any function is an OR of decoder outputs.", "فأي دالة هي OR لمخارج المفكّك."],
        ["An encoder does the reverse: it turns one active line into a code.", "المشفّر يفعل العكس: يحوّل خطًا فعّالًا إلى شفرة."]] }],
      ["law", { label: "Equations", steps: [
        ["F = @Sigma m_j @Rightarrow @text{OR of the decoder outputs}", "Function from a decoder.", "دالة من مفكّك."],
        ["x = D_4 + D_5 + D_6 + D_7, @quad y = D_2 + D_3 + D_6 + D_7, @quad z = D_1 + D_3 + D_5 + D_7", "Octal-to-binary encoder.", "مشفّر ثماني إلى ثنائي."],
        ["@text{priority: } x = D_2 + D_3, @quad y = D_3 + D_1 D_2', @quad V = D_0 + D_1 + D_2 + D_3", "$D_3$ has the highest priority.", "D₃ الأعلى أولوية."]] }],
      ["when", { beats: [["Several functions of the same inputs: one decoder serves them all.", "عدة دوال بنفس المداخل: مفكّك واحد يخدمها."], ["Active-low outputs: use NAND instead of OR.", "مخارج active-low: استخدم NAND بدل OR."]] }],
      ["ex", { title: "Example 1", q: ["Implement the full adder with a 3-to-8 decoder and two OR gates.", "نفّذ الجامع الكامل بمفكّك 3 إلى 8 وبوابتي OR."], steps: [
        ["S = @Sigma(1, 2, 4, 7) @Rightarrow D_1 + D_2 + D_4 + D_7", "First OR gate.", "بوابة OR الأولى."],
        ["C = @Sigma(3, 5, 6, 7) @Rightarrow D_3 + D_5 + D_6 + D_7", "Second OR gate.", "بوابة OR الثانية."],
        ["xyz = 011 @Rightarrow D_3 @text{ only: } S = 0, @ C = 1", "Check one input.", "نتحقق من مدخل."]] }],
      ["ex", { title: "Example 2", q: ["Implement $f = \\Sigma m(0, 1, 4, 6, 7) = \\Pi M(2, 3, 5)$ in different ways.", "نفّذ f = Σm(0, 1, 4, 6, 7) = ΠM(2, 3, 5) بطرق مختلفة."], steps: [
        ["f = m_0 + m_1 + m_4 + m_6 + m_7 @text{ (active-high, OR)}", "Five terms.", "خمسة حدود."],
        ["f = (m_0' m_1' m_4' m_6' m_7')' @text{ (active-low, NAND)}", "NAND of the low outputs.", "NAND للمخارج الفعّالة منخفضة."],
        ["f = (m_2 + m_3 + m_5)' @text{ (active-high, NOR)}", "Shorter: only the zeros.", "الأقصر: الأصفار فقط."]] }],
      ["ex", { title: "Example 3", q: ["Design a 4-input priority encoder, $D_3$ highest.", "صمم مشفّر أولويات بأربعة مداخل D₃ الأعلى."], steps: [
        ["@text{no input is 1} @Rightarrow V = 0, @text{ outputs } X", "Validity bit.", "بت الصلاحية."],
        ["x = D_2 + D_3, @quad y = D_3 + D_1 D_2'", "From the K-maps.", "من الخرائط."],
        ["V = D_0 + D_1 + D_2 + D_3", "Any input active.", "أي مدخل فعّال."]] }],
      ["quiz", Q(0, "A 4-to-16 decoder can be built from:", ["two 3-to-8 decoders with enable", "one 2-to-4 decoder only", "two encoders"], ["The extra input selects one.", "Not enough.", "The reverse."], ["Use the enable input.", "استخدم التمكين."])],
      ["quiz", Q(1, "The active output of a 3-to-8 decoder at $xyz = 101$:", ["$D_5$", "$D_3$", "$D_6$"], ["101 = 5.", "011 = 3.", "110 = 6."], ["Read the code as a number.", "اقرأ الشفرة كرقم."])],
      ["quiz", Q(2, "$V$ in a priority encoder:", ["1 if any input is 1", "always 1", "the input number"], ["A validity flag.", "0 when no input.", "That is $x, y$."], ["It says the output is valid.", "تدل على صلاحية الخرج."])],
      ["sum", { math: ["F = @Sigma m_j = @text{OR of decoder outputs}"], beats: [["Decoder plus OR gates implements any function.", "مفكّك وبوابات OR ينفذان أي دالة."], ["A priority encoder resolves several active inputs.", "مشفّر الأولويات يحسم تعدد المداخل الفعّالة."]] }]
    ]
  });

  EX.add("ld-ch4-6", {
    chapter: CH, title: "Multiplexers, Demultiplexers and Three-State Gates",
    goals: [["Write the MUX equations.", "تكتب معادلة MUX."], ["Build a bigger MUX and implement functions with a MUX.", "تبني MUX أكبر وتنفذ دالة بـ MUX."], ["Describe the demultiplexer and the three-state gate.", "تصف الموزّع والبوابة ثلاثية الحالة."]],
    items: [
      ["idea", { label: "A data selector", math: ["Y = @Sigma I_k @cdot m_k(S)"], beats: [
        ["A multiplexer passes one of $2^n$ data inputs to the output, chosen by $n$ select lines.", "المضاعِف MUX يمرر أحد 2^n مدخل بيانات إلى الخرج باختيار n خط."],
        ["A $2^n$-to-1 MUX can implement any function of $n$ variables: tie each data input to 0 or 1.", "ويمكن لـ MUX من 2^n إلى 1 تنفيذ أي دالة بـ n متغير بربط كل مدخل بـ 0 أو 1."]] }],
      ["law", { label: "Equations", steps: [
        ["@text{2:1: } Y = S_0' I_0 + S_0 I_1", "Basic MUX.", "MUX أساسي."],
        ["@text{function of } n @text{ variables: } I_k = 1 @text{ if } k @text{ in } F", "Use a $2^n$:1 MUX.", "نستخدم MUX من 2^n إلى 1."],
        ["@text{or a } 2^{n-1}:1 @text{ MUX with inputs } 0, 1, z, z'", "Saves half the size.", "يوفر نصف الحجم."],
        ["@text{DEMUX: } Y_k = D @cdot m_k(S)", "Routes one input to one of many outputs.", "يوجّه مدخلًا واحدًا إلى أحد المخارج."]] }],
      ["when", { beats: [["A MUX implements a whole function in one chip, such as the 74151.", "المضاعِف ينفذ دالة كاملة بشريحة واحدة مثل 74151."], ["Use three-state gates when several sources share one wire, a bus.", "نستخدم الثلاثية الحالة عندما تتشارك مصادر سلكًا واحدًا (ناقل)."]] }],
      ["ex", { title: "Example 1", q: ["Implement $F = \\Sigma(1, 3, 5, 6)$ with an 8:1 MUX.", "نفّذ F = Σ(1, 3, 5, 6) بـ MUX 8:1."], steps: [
        ["A, B, C @to S_2, S_1, S_0", "Variables on the select lines.", "المتغيرات على خطوط الاختيار."],
        ["I_1 = I_3 = I_5 = I_6 = 1, @quad I_0 = I_2 = I_4 = I_7 = 0", "Tie the data inputs.", "نربط مداخل البيانات."],
        ["Y = m_1 + m_3 + m_5 + m_6", "That is $F$.", "وهذه F."]] }],
      ["ex", { title: "Example 2", q: ["Implement $F = \\Sigma(1, 2, 6, 7)$ with a 4:1 MUX.", "نفّذ F = Σ(1, 2, 6, 7) بـ MUX 4:1."], steps: [
        ["x, y @text{ on the select lines, } z @text{ on the data inputs}", "One variable goes to the data side.", "متغير واحد يذهب إلى البيانات."],
        ["xy = 00: F = z, @quad xy = 01: F = z'", "$I_0 = z$, $I_1 = z'$.", "I₀ = z و I₁ = z'."],
        ["xy = 10: F = 0, @quad xy = 11: F = 1", "$I_2 = 0$, $I_3 = 1$.", "I₂ = 0 و I₃ = 1."]] }],
      ["ex", { title: "Example 3", q: ["An 8:1 MUX from two 4:1 and one 2:1: what comes out for $S_2S_1S_0 = 110$?", "MUX 8:1 من اثنين 4:1 وواحد 2:1: ماذا يخرج عند S₂S₁S₀ = 110؟"], steps: [
        ["S_1 S_0 = 10 @text{ in both 4:1 MUXes}", "The upper outputs $I_2$, the lower outputs $I_6$.", "العلوي يخرج I₂ والسفلي I₆."],
        ["S_2 = 1 @text{ selects the lower one}", "The 2:1 MUX.", "الـ 2:1."],
        ["Y = I_6", "As in the 8:1 table.", "كما في جدول 8:1."]] }],
      ["quiz", Q(0, "A MUX with 3 select lines has data inputs:", ["8", "3", "6"], ["$2^3$.", "$2^n$.", "It is 8."], ["$2^n$.", "2^n."])],
      ["quiz", Q(1, "A three-state gate when its control is 0:", ["high impedance (disconnected)", "outputs 0", "outputs 1"], ["The third state.", "Not a logic 0.", "Not a logic 1."], ["It lets others drive the bus.", "تسمح للآخرين بقيادة الناقل."])],
      ["quiz", Q(2, "The most economical MUX for a 4-variable function:", ["8:1", "16:1", "4:1"], ["$2^{n-1}$.", "It works but is not the cheapest.", "It needs 3 select lines."], ["Use $n - 1$ select lines.", "n − 1 خط اختيار."])],
      ["sum", { math: ["Y = @Sigma I_k m_k(S)"], beats: [["A MUX selects; a DEMUX routes.", "MUX يختار و DEMUX يوجّه."], ["Tie the data inputs to 0, 1, $z$ or $z'$ to implement a function.", "اربط المداخل بـ 0 أو 1 أو z أو z' لتنفيذ دالة."]] }]
    ]
  });
})();
