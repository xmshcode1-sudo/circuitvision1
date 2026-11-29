/* Logic Design · Chapter 3 — Gate-level minimization (ld-ch3-1..5). */
(function () {
  "use strict";
  var CH = "Chapter 3 · Gate-Level Minimization";
  function Q(i, q, opts, whys, hint) { return { i: i, q: q, opts: opts, whys: whys, hints: [hint] }; }

  EX.add("ld-ch3-1", {
    chapter: CH, title: "The Map Method: Two- and Three-Variable K-Maps",
    goals: [["Draw a K-map in Gray order and place the minterms.", "ترسم خريطة كارنو بترتيب Gray وتضع الـ minterms."], ["Group adjacent squares in groups of 1, 2, 4, 8.", "تجمع المربعات المتجاورة في مجموعات 1 و 2 و 4 و 8."], ["Read the simplest SOP from the groups.", "تكتب أبسط SOP من المجموعات."]],
    items: [
      ["idea", { label: "Adjacent squares differ in one bit", math: ["@text{Gray order: } 00, 01, 11, 10"], beats: [
        ["A K-map lays out the truth table so that neighbouring squares differ in exactly one variable.", "خريطة كارنو تُرتّب جدول الحقيقة بحيث يختلف المربعان المتجاوران في متغير واحد فقط."],
        ["Two adjacent 1s merge and drop the variable that changes: $xy + xy' = x$.", "مربعان متجاوران من الآحاد يندمجان ويُحذف المتغير الذي يتغير: xy + xy' = x."],
        ["The left and right edges are neighbours too, as if the map wrapped around.", "والحافتان اليسرى واليمنى متجاورتان أيضًا كأن الخريطة ملفوفة."]] }],
      ["law", { label: "Group sizes", steps: [
        ["1 @text{ square} @to 3 @text{ literals}, @quad 2 @to 2, @quad 4 @to 1, @quad 8 @to F = 1", "For three variables.", "لثلاثة متغيرات."],
        ["@text{the variable that changes inside a group is dropped}", "Keep only what stays fixed.", "نبقي ما يثبت فقط."]] }],
      ["when", { beats: [["Start with the squares that can be grouped in only one way.", "ابدأ بالمربعات التي لها طريقة واحدة للتجميع."], ["A square may be reused in several groups if that makes a group bigger.", "يمكن إعادة استخدام المربع في أكثر من مجموعة إذا كبّر ذلك المجموعة."]] }],
      ["ex", { title: "Example 1", q: ["Simplify $F = \\Sigma(2, 3, 4, 5)$.", "بسّط F = Σ(2, 3, 4, 5)."], steps: [
        ["m_2, m_3 @text{ (row } x = 0) @Rightarrow x'y", "Two neighbours.", "مربعان متجاوران."],
        ["m_4, m_5 @text{ (row } x = 1) @Rightarrow x y'", "Two more.", "مربعان آخران."],
        ["F = x'y + x y'", "The simplest SOP.", "أبسط SOP."]] }],
      ["ex", { title: "Example 2", q: ["Simplify $F = \\Sigma(3, 4, 6, 7)$.", "بسّط F = Σ(3, 4, 6, 7)."], steps: [
        ["m_3, m_7 @Rightarrow yz", "Vertical neighbours.", "متجاوران عموديًا."],
        ["m_4, m_6 @Rightarrow x z'", "Neighbours across the edges.", "متجاوران عبر الحافتين."],
        ["F = yz + x z'", "Result.", "الناتج."]] }],
      ["ex", { title: "Example 3", q: ["Simplify $F = \\Sigma(0, 2, 4, 5, 6)$.", "بسّط F = Σ(0, 2, 4, 5, 6)."], steps: [
        ["m_0, m_2, m_4, m_6 @Rightarrow z'", "The two end columns form a group of four.", "العمودان الطرفيان يشكلان مجموعة رباعية."],
        ["m_4, m_5 @Rightarrow x y'", "Reuse $m_4$.", "نعيد استخدام m₄."],
        ["F = z' + x y'", "Result.", "الناتج."]] }],
      ["ex", { title: "Example 4", q: ["$F = A'C + A'B + AB'C + BC$. Write it as minterms, then simplify.", "F = A'C + A'B + AB'C + BC: اكتبها minterms ثم بسّطها."], steps: [
        ["A'C: m_1, m_3; @quad A'B: m_2, m_3; @quad AB'C: m_5; @quad BC: m_3, m_7", "Expand each term.", "نفكّ كل حد."],
        ["F = @Sigma(1, 2, 3, 5, 7)", "Collect.", "نجمع."],
        ["m_1, m_3, m_5, m_7 @Rightarrow C, @quad m_2, m_3 @Rightarrow A'B", "Two groups.", "مجموعتان."],
        ["F = C + A'B", "Result.", "الناتج."]] }],
      ["quiz", Q(0, "A group of 4 squares in a 3-variable map gives a term with:", ["one literal", "two literals", "three literals"], ["Two variables are dropped.", "That is for two squares.", "That is for one square."], ["3 − 2 = 1.", "3 − 2 = 1."])],
      ["quiz", Q(1, "Are $m_0$ and $m_2$ adjacent in a 3-variable map?", ["yes", "no", "only with 4 variables"], ["000 and 010 differ in one bit.", "They differ in one bit.", "In both cases."], ["Compare the bits.", "قارن البتات."])],
      ["quiz", Q(2, "The number of squares in any group:", ["a power of 2", "any number", "even only"], ["1, 2, 4, 8.", "3 is not allowed.", "1 is allowed."], ["Each merge halves the literals.", "كل دمج يحذف متغيرًا."])],
      ["sum", { math: ["@text{group in powers of 2, drop the changing variable}"], beats: [["Gray order makes neighbours differ in one bit.", "ترتيب Gray يجعل الجيران يختلفون في بت."], ["Bigger groups mean fewer literals.", "مجموعات أكبر تعني حروفًا أقل."]] }]
    ]
  });

  EX.add("ld-ch3-2", {
    chapter: CH, title: "Four-Variable K-Map and Prime Implicants",
    goals: [["Draw a 4-variable map and use the wrap-around adjacency.", "ترسم خريطة 4 متغيرات وتعرف تجاور الحواف."], ["Form groups up to 16 squares.", "تجمع مجموعات حتى 16 مربعًا."], ["Tell prime from essential prime implicants.", "تعرف الحد الأولي والأساسي."]],
    items: [
      ["idea", { label: "Edges and corners wrap around", math: ["16 @text{ squares: rows and columns } 00, 01, 11, 10"], beats: [
        ["A four-variable map has 16 squares. Top and bottom edges are neighbours, and so are left and right.", "خريطة 4 متغيرات فيها 16 مربعًا، والحافتان العليا والسفلى متجاورتان وكذلك اليسرى واليمنى."],
        ["So the four corners form a single group of four.", "ولذلك تشكل الأركان الأربعة مجموعة واحدة."]] }],
      ["law", { label: "Prime implicants", steps: [
        ["8 @text{ squares} @to 1 @text{ literal}, @quad 4 @to 2, @quad 2 @to 3", "Group size and literals.", "حجم المجموعة والحروف."],
        ["@text{prime implicant} = @text{largest possible group}", "It cannot be enlarged.", "لا يمكن تكبيرها."],
        ["@text{essential} = @text{covers a minterm no other group covers}", "Choose these first.", "نختارها أولًا."]] }],
      ["when", { beats: [["Look for corners and edges first; they are the groups people forget.", "ابحث أولًا عن الأركان والحواف فهي المجموعات التي تُنسى."], ["If a minterm still has several choices, take the group that covers the most remaining ones.", "إذا بقي minterm بعدة خيارات فاختر ما يغطي أكبر عدد من الباقي."]] }],
      ["ex", { title: "Example 1", q: ["Simplify $F = A'B'C' + B'CD' + A'BCD' + AB'C'$.", "بسّط F = A'B'C' + B'CD' + A'BCD' + AB'C'."], steps: [
        ["F = @Sigma(0, 1, 2, 6, 8, 9, 10)", "Expand the terms into minterms.", "نفكّ الحدود إلى minterms."],
        ["m_0, m_2, m_8, m_{10} @Rightarrow B'D'", "The four corners.", "الأركان الأربعة."],
        ["m_0, m_1, m_8, m_9 @Rightarrow B'C'", "The two left columns, top and bottom.", "العمودان الأيسران من الأعلى والأسفل."],
        ["m_2, m_6 @Rightarrow A'CD', @quad F = B'D' + B'C' + A'CD'", "The last minterm.", "آخر minterm."]] }],
      ["ex", { title: "Example 2", q: ["Simplify $F = \\Sigma(3, 7, 11, 13, 14, 15)$.", "بسّط F = Σ(3, 7, 11, 13, 14, 15)."], steps: [
        ["m_3, m_7, m_{11}, m_{15} @Rightarrow CD", "The whole column $CD = 11$.", "العمود CD = 11 كاملًا."],
        ["m_{13}, m_{15} @Rightarrow ABD, @quad m_{14}, m_{15} @Rightarrow ABC", "Two pairs.", "زوجان."],
        ["@text{each is essential}", "$m_3$, $m_{13}$ and $m_{14}$ are covered by one group only.", "m₃ و m₁₃ و m₁₄ لا يغطيها غير مجموعة واحدة."],
        ["F = CD + ABD + ABC", "Result.", "الناتج."]] }],
      ["quiz", Q(0, "A group of 8 squares in a 4-variable map gives:", ["one literal", "two literals", "three literals"], ["Three variables drop.", "That is for four squares.", "That is for two squares."], ["4 − 3 = 1.", "4 − 3 = 1."])],
      ["quiz", Q(1, "The corners $m_0, m_2, m_8, m_{10}$ give:", ["$B'D'$", "$A'C'$", "not adjacent"], ["$B = 0$ and $D = 0$ in all of them.", "$A$ and $C$ change.", "Corners are adjacent."], ["Which variables stay fixed?", "أي المتغيرات تثبت؟"])],
      ["quiz", Q(2, "An essential prime implicant:", ["covers a minterm no other prime covers", "is the biggest group in the map", "is any group of two"], ["That is its definition.", "Not necessarily.", "Size is not the criterion."], ["Think of a unique minterm.", "فكر في minterm وحيد."])],
      ["sum", { math: ["@text{essential primes first, then cover the rest}"], beats: [["Edges and corners wrap around.", "الحواف والأركان ملفوفة."], ["Take essential primes first, then cover what remains with the fewest groups.", "الأساسية أولًا ثم نغطي الباقي بأقل مجموعات."]] }]
    ]
  });

  EX.add("ld-ch3-3", {
    chapter: CH, title: "Product-of-Sums Simplification and Don't-Care Conditions",
    goals: [["Group the zeros to get $F'$, then POS by De Morgan.", "تجمع الأصفار لتحصل على F' ثم POS بدي مورغان."], ["Write both forms and compare them.", "تكتب الصيغتين وتقارنهما."], ["Use don't-cares to enlarge groups.", "تستخدم X لتكبير المجموعات."]],
    items: [
      ["idea", { label: "Zeros give POS", math: ["@text{zeros} @to F' @text{ (SOP)} @to @text{De Morgan} @to F @text{ (POS)}"], beats: [
        ["Group the 0s of the map to get $F'$ as a sum of products. Then complement with De Morgan to get $F$ as a product of sums.", "اجمع أصفار الخريطة لتحصل على F' بصيغة SOP، ثم دي مورغان لتحصل على F بصيغة POS."],
        ["A don't-care X is a combination that never occurs; we may treat it as 1 or 0, whichever helps.", "الـ X حالة لا تحدث أبدًا، ونعاملها 1 أو 0 حسب ما يفيد."]] }],
      ["law", { label: "Rules", steps: [
        ["F(...) = @Sigma(...) + d(...)", "Notation for don't-cares.", "ترميز حالات عدم الاهتمام."],
        ["X @text{ is used as 1 or 0 only if it enlarges a group}", "Never cover an X on its own.", "لا نغطي X وحده."]] }],
      ["when", { beats: [["Compare the literal count of SOP and POS and take the smaller.", "قارن عدد الحروف في SOP و POS وخذ الأقل."], ["Don't-cares are common in BCD: the codes 10 to 15 never occur.", "حالات عدم الاهتمام شائعة في BCD: الشفرات 10 إلى 15 لا تحدث."]] }],
      ["ex", { title: "Example 1", q: ["Simplify $F = \\Sigma(0, 1, 2, 5, 8, 9, 10)$ as SOP and POS.", "بسّط F = Σ(0, 1, 2, 5, 8, 9, 10) بصيغتي SOP و POS."], steps: [
        ["F = B'D' + B'C' + A'C'D", "SOP from the ones: corners, left columns, and $m_1, m_5$.", "SOP من الآحاد."],
        ["F' = AB + CD + BD'", "Group the zeros.", "نجمع الأصفار."],
        ["F = (A' + B')(C' + D')(B' + D)", "De Morgan: POS.", "دي مورغان: POS."]] }],
      ["ex", { title: "Example 2", q: ["$F = 1$ in rows 1, 3, 4, 6 (three variables). Find SOP and POS.", "F = 1 في الصفوف 1 و 3 و 4 و 6 (3 متغيرات). أوجد SOP و POS."], steps: [
        ["F = @Sigma(1, 3, 4, 6) = @Pi(0, 2, 5, 7)", "Both canonical forms.", "الصيغتان القانونيتان."],
        ["F = x'z + x z'", "SOP: $m_1, m_3$ and $m_4, m_6$.", "SOP من m₁,m₃ و m₄,m₆."],
        ["F' = xz + x'z' @Rightarrow F = (x' + z')(x + z)", "POS from the zeros.", "POS من الأصفار."]] }],
      ["ex", { title: "Example 3", q: ["Simplify $F = \\Sigma(1, 3, 7, 11, 15)$ with $d = \\Sigma(0, 2, 5)$.", "بسّط F = Σ(1, 3, 7, 11, 15) مع d = Σ(0, 2, 5)."], steps: [
        ["m_3, m_7, m_{11}, m_{15} @Rightarrow yz", "The column $yz = 11$.", "العمود yz = 11."],
        ["m_1, m_3, m_5, m_7 @Rightarrow w'z", "Use the X at $m_5$ as a 1.", "نستخدم X عند m₅ كـ 1."],
        ["F = yz + w'z = z (w' + y)", "SOP and POS.", "SOP و POS."]] }],
      ["quiz", Q(0, "Grouping the zeros of a map gives:", ["$F'$ as SOP", "$F$ as SOP", "$F$ as POS directly"], ["Then De Morgan.", "Zeros give the complement.", "You need De Morgan."], ["Zeros are for the complement.", "الأصفار للمتمم."])],
      ["quiz", Q(1, "A don't-care square:", ["is chosen as 1 or 0 to simplify", "must be covered", "is always 0"], ["Whatever helps.", "Not required.", "We choose."], ["It never occurs.", "لا تحدث أبدًا."])],
      ["quiz", Q(2, "$F' = AB + C'$. Then $F$ in POS:", ["$(A' + B')C$", "$A'B' + C$", "$(A + B)C'$"], ["De Morgan.", "The operations swap too.", "Complement the literals."], ["Complement and swap.", "اعكس وبدّل."])],
      ["sum", { math: ["@text{zeros} @to F' @to @text{De Morgan} @to @text{POS}"], beats: [["POS comes from the zeros.", "POS تأتي من الأصفار."], ["Don't-cares are free: use them only to grow groups.", "الـ X مجانية: نستخدمها لتكبير المجموعات فقط."]] }]
    ]
  });

  EX.add("ld-ch3-4", {
    chapter: CH, title: "NAND and NOR Implementation",
    goals: [["Know why NAND and NOR are universal.", "تعرف لماذا NAND و NOR بوابتان شاملتان."], ["Turn SOP into NAND-NAND and POS into NOR-NOR.", "تحوّل SOP إلى NAND-NAND و POS إلى NOR-NOR."], ["Use the bubble rule for multi-level circuits.", "تستخدم قاعدة الفقاعات للدوائر متعددة المستويات."]],
    items: [
      ["idea", { label: "Double inversion cancels", math: ["@text{AND-OR} = @text{NAND-NAND}"], beats: [
        ["NAND alone can build NOT, AND and OR, so it is a universal gate. NOR is universal too.", "NAND وحدها تبني NOT و AND و OR فهي بوابة شاملة، وكذلك NOR."],
        ["A NAND is an OR with inverted inputs, so two NAND levels reproduce AND-OR.", "NAND هي OR بمداخل معكوسة، فمستويا NAND يعيدان AND-OR."]] }],
      ["law", { label: "Conversions", steps: [
        ["(xx)' = x', @quad ((xy)')' = xy, @quad (x'y')' = x + y", "NAND as NOT, AND and OR.", "NAND كـ NOT و AND و OR."],
        ["@text{SOP: AND-OR} = @text{NAND-NAND}, @quad @text{POS: OR-AND} = @text{NOR-NOR}", "Direct replacement.", "استبدال مباشر."],
        ["(xyz)' = x' + y' + z'", "NAND is an invert-OR.", "NAND هي invert-OR."]] }],
      ["when", { beats: [["Standard ICs are often NAND (the 7400), so converting saves chips.", "الدوائر المتكاملة القياسية غالبًا NAND (7400) فالتحويل يوفر الشرائح."], ["If the function is not in a standard form, use the bubble rule.", "وإن لم تكن الدالة بصيغة معيارية فاستخدم قاعدة الفقاعات."]] }],
      ["ex", { title: "Example 1", q: ["Implement $F = AB + CD$ with NAND gates.", "نفّذ F = AB + CD ببوابات NAND."], steps: [
        ["@text{AND-OR: two ANDs into one OR}", "The usual two-level circuit.", "الدائرة المعتادة من مستويين."],
        ["@text{add two bubbles on each AND output and OR input}", "Double inversion changes nothing.", "العكس المزدوج لا يغير شيئًا."],
        ["F = ((AB)' (CD)')'", "NAND of $AB$, NAND of $CD$, then a NAND of the two.", "NAND لـ AB و NAND لـ CD ثم NAND لهما."]] }],
      ["ex", { title: "Example 2", q: ["Implement $F = \\Sigma(1, 2, 3, 4, 5, 7)$ with NAND gates.", "نفّذ F = Σ(1, 2, 3, 4, 5, 7) ببوابات NAND."], steps: [
        ["F = x y' + x' y + z", "From the K-map.", "من الخريطة."],
        ["@text{NAND for } x y' @text{ and } x' y", "Two first-level NANDs.", "NAND لكل من xy' و x'y."],
        ["@text{the single literal } z @text{ enters as } z'", "The second-level NAND inverts it back.", "NAND الثانية تعكسه."]] }],
      ["ex", { title: "Example 3", q: ["Implement $F = (A + B)(C + D)E$ with NOR gates.", "نفّذ F = (A + B)(C + D)E ببوابات NOR."], steps: [
        ["@text{POS: two ORs into a three-input AND}", "OR-AND circuit.", "دائرة OR-AND."],
        ["@text{OR} @to @text{NOR}, @quad @text{AND} @to @text{invert-AND (NOR)}", "Replace each level.", "نستبدل كل مستوى."],
        ["@text{the single literal } E @text{ enters as } E'", "Inverted for the last NOR.", "يدخل معكوسًا إلى NOR الأخيرة."]] }],
      ["quiz", Q(0, "A two-level SOP is implemented directly with:", ["NAND-NAND", "NOR-NOR", "NAND-NOR"], ["Same as AND-OR.", "That is for POS.", "Not a standard form."], ["NAND = invert-OR.", "NAND = invert-OR."])],
      ["quiz", Q(1, "A single literal $z$ in a NAND-NAND SOP:", ["enters as $z'$", "enters as is", "needs two NANDs"], ["The second NAND inverts.", "It would be inverted.", "One inverter is enough."], ["Two inversions must cancel.", "عكسان يجب أن يلغيا بعضهما."])],
      ["quiz", Q(2, "A NAND is equivalent to:", ["an OR with inverted inputs", "an AND with inverted inputs", "XOR"], ["De Morgan.", "That is NOR.", "No."], ["$(xy)' = x' + y'$.", "(xy)' = x' + y'."])],
      ["sum", { math: ["@text{SOP} = @text{NAND-NAND}, @quad @text{POS} = @text{NOR-NOR}"], beats: [["Replace every gate with NAND (or NOR).", "استبدل كل بوابة بـ NAND (أو NOR)."], ["Single literals at the second level need an inverter.", "الحروف المفردة في المستوى الثاني تحتاج عاكسًا."]] }]
    ]
  });

  EX.add("ld-ch3-5", {
    chapter: CH, title: "Other Two-Level Implementations, Exclusive-OR and Parity",
    goals: [["Know the degenerate and non-degenerate two-level forms.", "تعرف الصيغ المنحلّة وغير المنحلّة."], ["Apply AND-OR-INVERT and OR-AND-INVERT.", "تطبق AND-OR-INVERT و OR-AND-INVERT."], ["Use XOR for odd functions and parity.", "تستخدم XOR في الدوال الفردية والتماثل."]],
    items: [
      ["idea", { label: "Invert the output", math: ["F = (F')'"], beats: [
        ["If the map has fewer 0s than 1s, group the zeros to get $F'$ and add an inverting output stage.", "إذا كانت الأصفار أقل من الآحاد فاجمعها لتحصل على F' وأضف مرحلة خرج عاكسة."],
        ["That gives AND-NOR: AND-OR-INVERT.", "وهذا يعطي AND-NOR أي AND-OR-INVERT."],
        ["XOR detects an odd number of ones, which makes it the heart of parity circuits.", "XOR تكشف العدد الفردي من الآحاد، فهي قلب دوائر التماثل."]] }],
      ["law", { label: "XOR rules", steps: [
        ["x @oplus 0 = x, @quad x @oplus 1 = x', @quad x @oplus x = 0, @quad x @oplus x' = 1", "Basic identities.", "المتطابقات الأساسية."],
        ["x @oplus y' = x' @oplus y = (x @oplus y)'", "Moving an inverter.", "نقل العاكس."],
        ["A @oplus B @oplus C = @Sigma(1, 2, 4, 7)", "The odd function.", "الدالة الفردية."],
        ["P = x @oplus y @oplus z, @quad C = x @oplus y @oplus z @oplus P", "Parity generator and checker.", "مولّد ومدقق التماثل."]] }],
      ["when", { beats: [["Fewer zeros than ones: use AND-OR-INVERT.", "أصفار أقل من الآحاد: استخدم AND-OR-INVERT."], ["XOR is used for parity, adders and comparators.", "XOR تُستخدم للتماثل والمجمّعات والمقارنات."]] }],
      ["ex", { title: "Example 1", q: ["$F = x'y'z' + xyz'$. Show it in several two-level forms.", "F = x'y'z' + xyz'. أظهرها بعدة صيغ من مستويين."], steps: [
        ["F = x'y'z' + x y z' @quad @text{(AND-OR, NAND-NAND)}", "From the ones.", "من الآحاد."],
        ["F' = x'y + xy' + z @quad @text{(AND-NOR, NAND-AND)}", "From the zeros, then invert the output.", "من الأصفار ثم نعكس الخرج."],
        ["F = (x + y')(x' + y) z' @quad @text{(OR-AND, NOR-NOR)}", "POS form.", "صيغة POS."]] }],
      ["ex", { title: "Example 2", q: ["Design an even-parity generator for a 3-bit message, and its checker.", "صمم مولّد تماثل زوجي لرسالة 3 بت ومدققه."], steps: [
        ["P = 1 @text{ when the message has an odd number of ones}", "So the four bits together have an even count.", "فيصبح عدد الآحاد في البتات الأربعة زوجيًا."],
        ["P = x @oplus y @oplus z", "An odd function.", "دالة فردية."],
        ["C = x @oplus y @oplus z @oplus P", "The checker.", "المدقق."],
        ["C = 1 @text{ means an odd number of ones arrived: error}", "Single-bit errors are detected.", "نكشف خطأ البت الواحد."]] }],
      ["quiz", Q(0, "$x \\oplus x =$", ["0", "1", "$x$"], ["They are equal.", "That is $x \\oplus x'$.", "That is $x \\oplus 0$."], ["Same inputs: no difference.", "مدخلان متساويان."])],
      ["quiz", Q(1, "AND-NOR implements:", ["$F'$ as SOP, so the output is $F$", "$F$ as POS", "a degenerate form"], ["AND-OR-INVERT.", "That is OR-AND.", "AND-NOR is non-degenerate."], ["NOR is an OR followed by NOT.", "NOR هي OR ثم NOT."])],
      ["quiz", Q(2, "Even-parity bit for the message 101:", ["0", "1", "undefined"], ["Two ones: already even.", "The count is already even.", "It is defined."], ["Count the ones.", "عدّ الآحاد."])],
      ["sum", { math: ["P = x @oplus y @oplus z"], beats: [["Fewer zeros: AND-OR-INVERT.", "أصفار أقل: AND-OR-INVERT."], ["XOR chains make parity generators and checkers.", "سلاسل XOR تصنع مولّدات ومدققات التماثل."]] }]
    ]
  });
})();
