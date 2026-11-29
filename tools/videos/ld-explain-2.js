/* Logic Design · Chapter 2 — Boolean algebra and logic gates (ld-ch2-1..4). */
(function () {
  "use strict";
  var CH = "Chapter 2 · Boolean Algebra and Logic Gates";
  function Q(i, q, opts, whys, hint) { return { i: i, q: q, opts: opts, whys: whys, hints: [hint] }; }

  EX.add("ld-ch2-1", {
    chapter: CH, title: "Postulates and Basic Theorems of Boolean Algebra",
    goals: [["Know the postulates of two-valued Boolean algebra.", "تعرف مسلّمات الجبر ثنائي القيمة."], ["Apply the duality principle.", "تطبق مبدأ الثنائية."], ["Use the basic theorems, including De Morgan and absorption.", "تستخدم النظريات الأساسية ومنها دي مورغان والامتصاص."]],
    items: [
      ["idea", { label: "Duality", math: ["@text{swap } + @leftrightarrow @cdot, @quad 0 @leftrightarrow 1"], beats: [
        ["Boolean algebra works on two values, 0 and 1, with AND, OR and NOT.", "الجبر البولي يعمل على قيمتين 0 و 1 مع AND و OR و NOT."],
        ["Duality: swap AND with OR and 0 with 1 in any true statement, and the result is also true.", "الثنائية: بدّل AND بـ OR و 0 بـ 1 في أي عبارة صحيحة فتبقى صحيحة."]] }],
      ["law", { label: "Theorems", steps: [
        ["x + 0 = x, @quad x @cdot 1 = x, @quad x + x' = 1, @quad x x' = 0", "Identity and complement.", "المحايد والمتمم."],
        ["x + x = x, @quad x x = x, @quad x + 1 = 1, @quad x @cdot 0 = 0", "Idempotent and null.", "الجمود والصفر."],
        ["(x + y)' = x' y', @quad (x y)' = x' + y'", "De Morgan.", "دي مورغان."],
        ["x + x y = x, @quad x (x + y) = x", "Absorption.", "الامتصاص."]] }],
      ["when", { beats: [["To prove a theorem: go step by step from the postulates, or check a truth table for all values.", "لإثبات نظرية: خطوة بخطوة من المسلّمات أو بجدول الحقيقة."], ["De Morgan is the key to complementing functions and to NAND/NOR circuits.", "دي مورغان مفتاح متمم الدالة ودوائر NAND و NOR."]] }],
      ["ex", { title: "Example 1", q: ["Prove $x + x = x$ from the postulates.", "أثبت x + x = x من المسلّمات."], steps: [
        ["x + x = (x + x) @cdot 1", "Identity.", "المحايد."],
        ["= (x + x)(x + x') = x + x x'", "Complement, then distributive.", "المتمم ثم التوزيع."],
        ["= x + 0 = x", "Complement, then identity.", "المتمم ثم المحايد."]] }],
      ["ex", { title: "Example 2", q: ["Verify De Morgan $(x + y)' = x'y'$ with a truth table.", "تحقق من دي مورغان (x + y)' = x'y' بجدول الحقيقة."], steps: [
        ["(x + y): 0, 1, 1, 1 @quad @Rightarrow @quad (x + y)': 1, 0, 0, 0", "Rows 00, 01, 10, 11.", "الصفوف 00 و 01 و 10 و 11."],
        ["x'y': 1, 0, 0, 0", "Same four values.", "نفس القيم الأربع."]] }],
      ["ex", { title: "Example 3", q: ["Prove absorption $x + xy = x$.", "أثبت الامتصاص x + xy = x."], steps: [
        ["x + x y = x @cdot 1 + x y = x (1 + y)", "Distributive.", "التوزيع."],
        ["= x @cdot 1 = x", "Because $1 + y = 1$.", "لأن 1 + y = 1."]] }],
      ["quiz", Q(0, "The dual of $x + 0 = x$:", ["$x \\cdot 1 = x$", "$x \\cdot 0 = 0$", "$x + 1 = 1$"], ["+ ↔ · and 0 ↔ 1.", "Swap 0 with 1 too.", "A different theorem."], ["Swap both operations and constants.", "بدّل العمليات والثوابت."])],
      ["quiz", Q(1, "$(xy)' =$", ["$x' + y'$", "$x'y'$", "$x + y$"], ["De Morgan.", "That is $(x+y)'$.", "You dropped the complements."], ["Break the bar, change the operation.", "اكسر الشرطة وغيّر العملية."])],
      ["quiz", Q(2, "$x + xy =$", ["$x$", "$xy$", "$1$"], ["Absorption.", "$x$ absorbs $xy$.", "Not always 1."], ["Factor out $x$.", "أخرج x عاملًا."])],
      ["sum", { math: ["(x + y)' = x'y', @quad (xy)' = x' + y'"], beats: [["Every theorem has a dual.", "لكل نظرية ثنائي."], ["De Morgan and absorption do most of the work.", "دي مورغان والامتصاص يؤديان معظم العمل."]] }]
    ]
  });

  EX.add("ld-ch2-2", {
    chapter: CH, title: "Boolean Functions: Truth Tables, Simplification and Complement",
    goals: [["Write a truth table and draw the circuit of a function.", "تكتب جدول الحقيقة لدالة وترسم دائرتها."], ["Simplify algebraically to the fewest literals.", "تبسّط دالة جبريًا إلى أقل عدد من الحروف."], ["Find the complement with De Morgan or duality.", "تجد متمم دالة بدي مورغان أو بالثنائية."]],
    items: [
      ["idea", { label: "Simplify before you build", math: ["F = x'z + xy'"], beats: [
        ["A function can be written many ways, but the truth table is unique.", "الدالة تُكتب بصور كثيرة لكن جدول الحقيقة واحد."],
        ["Fewer literals mean fewer gates, so simplify first, then check with the truth table.", "حروف أقل تعني بوابات أقل، فبسّط أولًا ثم تحقق بجدول الحقيقة."]] }],
      ["law", { label: "Useful identities", steps: [
        ["x (x' + y) = x y, @quad x + x' y = x + y", "Two very common ones.", "متطابقتان شائعتان جدًا."],
        ["(x + y)(x + y') = x", "Combining.", "الدمج."],
        ["x y + x' z + y z = x y + x' z", "Consensus: the extra term is redundant.", "التوافق: الحد الإضافي زائد."],
        ["F' = @text{dual of } F @text{ with every literal complemented}", "Complement rule.", "قاعدة المتمم."]] }],
      ["when", { beats: [["Before drawing a circuit, simplify.", "قبل رسم الدائرة بسّط."], ["Always check the simplification: the original and simplified columns must match.", "تحقق دائمًا: عمودا الأصل والمبسط يجب أن يتطابقا."]] }],
      ["ex", { title: "Example 1", q: ["For $F_1 = x + y'z$, find where $F_1 = 1$ and describe the circuit.", "للدالة F₁ = x + y'z: أين تساوي 1 وما دائرتها؟"], steps: [
        ["F_1 = 1 @text{ when } x = 1 @text{ (rows 4–7) or } y = 0, z = 1 @text{ (row 1)}", "Read it off the expression.", "نقرأها من العبارة."],
        ["F_1 = @Sigma m(1, 4, 5, 6, 7)", "The minterm list.", "قائمة الـ minterms."],
        ["@text{NOT}(y) @to @text{AND with } z @to @text{OR with } x", "The circuit.", "الدائرة."]] }],
      ["ex", { title: "Example 2", q: ["Simplify $F_2 = x'y'z + x'yz + xy'$.", "بسّط F₂ = x'y'z + x'yz + xy'."], steps: [
        ["x'y'z + x'yz = x'z (y' + y) = x'z", "Factor out $x'z$.", "نخرج x'z عاملًا."],
        ["F_2 = x'z + xy'", "Two terms, four literals instead of eight.", "حدان بأربعة حروف بدل ثمانية."],
        ["@text{both give 1 in rows 1, 3, 4, 5}", "The truth tables match.", "جدولا الحقيقة متطابقان."]] }],
      ["ex", { title: "Example 3", q: ["Simplify $x + x'y$, $(x + y)(x + y')$ and $xy + x'z + yz$.", "بسّط x + x'y و (x + y)(x + y') و xy + x'z + yz."], steps: [
        ["x + x'y = (x + x')(x + y) = x + y", "Distribute the OR.", "نوزع OR."],
        ["(x + y)(x + y') = x + y y' = x", "Complement.", "المتمم."],
        ["xy + x'z + yz = xy + x'z", "Multiply $yz$ by $(x + x')$: the consensus term is absorbed.", "نضرب yz في (x + x') فيُمتص حد التوافق."]] }],
      ["ex", { title: "Example 4", q: ["Complement $F = x'yz' + x'y'z$.", "أوجد متمم F = x'yz' + x'y'z."], steps: [
        ["F' = (x'yz')' (x'y'z)'", "De Morgan on the OR.", "دي مورغان على OR."],
        ["F' = (x + y' + z)(x + y + z')", "De Morgan on each AND.", "دي مورغان على كل AND."]] }],
      ["quiz", Q(0, "$x + x'y =$", ["$x + y$", "$xy$", "$x$"], ["Distribute, then $x + x' = 1$.", "That is $x(x' + y)$.", "$y$ remains."], ["Distribute the OR.", "وزّع OR."])],
      ["quiz", Q(1, "Rows in the truth table of a 4-variable function:", ["16", "8", "4"], ["$2^4$.", "That is for three.", "It is $2^4$."], ["$2^n$.", "2^n."])],
      ["quiz", Q(2, "Complement of $xy + z$:", ["$(x' + y')z'$", "$x'y' + z'$", "$x' + y' + z'$"], ["De Morgan.", "The operations swap too.", "$z'$ is multiplied."], ["Swap operations and complement literals.", "بدّل العمليات واعكس الحروف."])],
      ["sum", { math: ["@text{simplify} @to @text{check the truth table}"], beats: [["Fewer literals, fewer gates.", "حروف أقل وبوابات أقل."], ["The truth table is the judge.", "جدول الحقيقة هو الحكم."]] }]
    ]
  });

  EX.add("ld-ch2-3", {
    chapter: CH, title: "Canonical Forms: Minterms and Maxterms",
    goals: [["Write the minterm and maxterm of each row.", "تكتب الـ minterm والـ maxterm لكل صف."], ["Express a function as a sum of minterms and a product of maxterms.", "تعبّر عن الدالة كمجموع minterms وحاصل ضرب maxterms."], ["Convert between the two forms.", "تحوّل بين الصيغتين."]],
    items: [
      ["idea", { label: "Read it off the table", math: ["F = @Sigma m_j @text{ (rows of 1)}, @quad F = @Pi M_j @text{ (rows of 0)}"], beats: [
        ["A minterm is an AND of all variables, true for exactly one row. A maxterm is an OR of all variables, false for exactly one row.", "الـ minterm هو AND لكل المتغيرات ويساوي 1 في صف واحد فقط، والـ maxterm هو OR ويساوي 0 في صف واحد فقط."],
        ["The sum of the minterms of the 1-rows, or the product of the maxterms of the 0-rows, gives the function.", "مجموع minterms صفوف الـ 1 أو حاصل ضرب maxterms صفوف الـ 0 يعطي الدالة."]] }],
      ["law", { label: "Conversions", steps: [
        ["m_j' = M_j", "A minterm and the maxterm of the same number are complements.", "الـ minterm والـ maxterm لنفس الرقم متمّمان."],
        ["F(x,y,z) = @Sigma(1,4,7) = @Pi(0,2,3,5,6)", "Same function, missing numbers.", "نفس الدالة بالأرقام الغائبة."],
        ["F' = @Sigma (@text{numbers missing from } F)", "Complement.", "المتمم."]] }],
      ["when", { beats: [["Canonical forms come straight from the truth table.", "الصيغ القانونية تأتي مباشرة من جدول الحقيقة."], ["Choose the shorter: if there are fewer 1s than 0s, use the sum.", "اختر الأقصر: إذا كانت الآحاد أقل فاستخدم المجموع."]] }],
      ["ex", { title: "Example 1", q: ["$f_1 = 1$ in rows 1, 4, 7 and $f_2 = 1$ in rows 3, 5, 6, 7. Write them as sums of minterms.", "f₁ = 1 في الصفوف 1 و 4 و 7 و f₂ = 1 في 3 و 5 و 6 و 7. اكتبهما مجموع minterms."], steps: [
        ["f_1 = x'y'z + xy'z' + xyz = m_1 + m_4 + m_7", "Row 1 is 001, row 4 is 100, row 7 is 111.", "الصف 1 هو 001 والصف 4 هو 100 والصف 7 هو 111."],
        ["f_2 = m_3 + m_5 + m_6 + m_7", "Rows 011, 101, 110, 111.", "الصفوف 011 و 101 و 110 و 111."]] }],
      ["ex", { title: "Example 2", q: ["Write $f_1$ as a product of maxterms.", "اكتب f₁ حاصل ضرب maxterms."], steps: [
        ["f_1' = m_0 + m_2 + m_3 + m_5 + m_6", "The rows where $f_1 = 0$.", "صفوف الـ 0."],
        ["f_1 = (x + y + z)(x + y' + z)(x + y' + z')(x' + y + z')(x' + y' + z)", "De Morgan on each minterm.", "دي مورغان على كل minterm."],
        ["f_1 = M_0 M_2 M_3 M_5 M_6", "Compact form.", "الصيغة المختصرة."]] }],
      ["ex", { title: "Example 3", q: ["Write $F = xy + x'z$ as a product of maxterms.", "اكتب F = xy + x'z حاصل ضرب maxterms."], steps: [
        ["F = (xy + x')(xy + z) = (x' + y)(x + z)(y + z)", "Distribute the OR over AND.", "نوزع OR على AND."],
        ["(x' + y + z z')(x + z + y y')(y + z + x x')", "Add the missing variable to each term.", "نضيف المتغير الناقص لكل حد."],
        ["F = M_0 M_2 M_4 M_5 = @Pi(0, 2, 4, 5)", "The ones are in rows 1, 3, 6, 7.", "الآحاد في الصفوف 1 و 3 و 6 و 7."]] }],
      ["quiz", Q(0, "$m_6$ for three variables $x, y, z$:", ["$xyz'$", "$x'y'z$", "$x' + y' + z$"], ["110.", "That is $m_1$.", "That is $M_6$."], ["6 = 110 in binary.", "6 = 110 بالثنائي."])],
      ["quiz", Q(1, "$F = \\Sigma(0, 2, 5)$ for three variables equals $\\Pi(\\dots)$:", ["$\\Pi(1,3,4,6,7)$", "$\\Pi(0,2,5)$", "$\\Pi(1,3,4)$"], ["The missing numbers.", "Π takes the 0-rows.", "You forgot 6 and 7."], ["Eight rows in total.", "ثمانية صفوف في المجموع."])],
      ["quiz", Q(2, "$m_3' =$", ["$M_3$", "$m_4$", "$M_4$"], ["De Morgan.", "Not the next number.", "Same number."], ["Same index.", "نفس الرقم."])],
      ["sum", { math: ["F = @Sigma m_j = @Pi M_k"], beats: [["Sum of minterms of the 1-rows; product of maxterms of the 0-rows.", "مجموع minterms صفوف الـ 1، وحاصل ضرب maxterms صفوف الـ 0."], ["The missing numbers switch between the two forms.", "الأرقام الغائبة تنقلك بين الصيغتين."]] }]
    ]
  });

  EX.add("ld-ch2-4", {
    chapter: CH, title: "Standard Forms and Digital Logic Gates",
    goals: [["Tell SOP from POS and build each in two levels.", "تفرّق بين SOP و POS وتنفذهما بمستويين."], ["Know the eight gates, symbols and tables.", "تعرف البوابات الثماني ورموزها وجداولها."], ["Know the sixteen two-variable functions.", "تعرف دوال المتغيرين الست عشرة."]],
    items: [
      ["idea", { label: "Two-level circuits", math: ["@text{SOP} @to @text{AND-OR}, @quad @text{POS} @to @text{OR-AND}"], beats: [
        ["Sum of products: AND terms feeding one OR gate. Product of sums: OR terms feeding one AND gate.", "SOP: حدود AND تدخل OR واحدة. POS: حدود OR تدخل AND واحدة."],
        ["Both are two-level circuits, so the delay is only two gates.", "كلاهما دائرة من مستويين فالتأخير بوابتان فقط."]] }],
      ["law", { label: "XOR and function count", steps: [
        ["x @oplus y = x y' + x' y, @quad (x @oplus y)' = x y + x' y'", "XOR and XNOR.", "XOR و XNOR."],
        ["x @oplus y @oplus z = 1 @Leftrightarrow @text{an odd number of 1s}", "Odd function.", "دالة الفردية."],
        ["@text{number of functions of } n @text{ variables} = 2^{2^n}", "For $n = 2$: 16.", "لـ n = 2: 16."]] }],
      ["when", { beats: [["If a function is multi-level and you want speed, convert it to SOP or POS.", "إذا كانت الدالة متعددة المستويات وتريد سرعة فحوّلها إلى SOP أو POS."], ["XOR is used in adders and parity circuits because it detects odd counts.", "تُستخدم XOR في المجمّعات ودوائر التماثل لأنها تكشف الفردية."]] }],
      ["ex", { title: "Example 1", q: ["Which form is $F_1 = y' + xy + x'yz'$, and which is $F_2 = x(y' + z)(x' + y + z')$?", "ما صيغة F₁ = y' + xy + x'yz' وما صيغة F₂ = x(y' + z)(x' + y + z')؟"], steps: [
        ["F_1: @text{three AND terms into one OR}", "SOP: AND-OR.", "SOP: ‏AND-OR."],
        ["F_2: @text{three OR terms into one AND}", "POS: OR-AND.", "POS: ‏OR-AND."]] }],
      ["ex", { title: "Example 2", q: ["Truth table of the three-input XOR $F = x \\oplus y \\oplus z$.", "جدول حقيقة XOR بثلاثة مداخل F = x ⊕ y ⊕ z."], steps: [
        ["x @oplus y @text{ first, then XOR with } z", "Two gates in a chain.", "بوابتان متتاليتان."],
        ["F = 1 @text{ for 001, 010, 100, 111}", "An odd number of ones.", "عدد فردي من الآحاد."],
        ["F = @Sigma m(1, 2, 4, 7)", "The minterm list.", "قائمة الـ minterms."]] }],
      ["quiz", Q(0, "$AB + CD + CE$ is:", ["a two-level SOP", "POS", "three levels"], ["AND terms, then OR.", "Its terms are products.", "It has two levels."], ["Products added together.", "حواصل ضرب مجموعة معًا."])],
      ["quiz", Q(1, "Four-input XOR with input 1101:", ["output 1", "output 0", "undefined"], ["Three ones: odd.", "The count is odd.", "XOR works for any number of inputs."], ["Count the ones.", "عدّ الآحاد."])],
      ["quiz", Q(2, "Number of two-variable functions:", ["16", "4", "8"], ["$2^{2^2}$.", "That is the number of rows.", "It is 16."], ["Four rows, each 0 or 1.", "أربعة صفوف لكل منها 0 أو 1."])],
      ["sum", { math: ["@text{SOP: AND-OR}, @quad @text{POS: OR-AND}"], beats: [["Two levels, two gate delays.", "مستويان وتأخير بوابتين."], ["XOR gives 1 for an odd number of ones.", "XOR تعطي 1 لعدد فردي من الآحاد."]] }]
    ]
  });
})();
