/* Logic Design · Chapter 1 — Digital systems and binary numbers (ld-ch1-1..5). */
(function () {
  "use strict";
  var CH = "Chapter 1 · Digital Systems and Binary Numbers";
  function Q(i, q, opts, whys, hint) { return { i: i, q: q, opts: opts, whys: whys, hints: [hint] }; }

  EX.add("ld-ch1-1", {
    chapter: CH, title: "Information Representation and Number Systems",
    goals: [["Find how many bits represent $M$ values.", "تحسب عدد البتات اللازمة لتمثيل M قيمة."], ["Know decimal, binary, octal, hex and base $R$.", "تعرف الأنظمة العشري والثنائي والثماني والسداسي عشر والأساس R."], ["Convert any base to decimal using weights.", "تحوّل أي أساس إلى العشري بالأوزان."]],
    items: [
      ["idea", { label: "Bits and weights", math: ["N @text{ bits} @Rightarrow 2^N @text{ values}"], beats: [
        ["Computer storage is made of switches with two states, on (1) or off (0). Each one is a bit.", "التخزين في الحاسب مفاتيح لها حالتان: تشغيل (1) أو إطفاء (0)، وكل مفتاح بت."],
        ["With $N$ bits we can represent $2^N$ different values.", "مع N بت نمثل 2^N قيمة مختلفة."],
        ["In base $R$, each digit has a weight that is a power of $R$: $R^0$, $R^1$, … left of the point and $R^{-1}$, … right of it.", "في الأساس R لكل خانة وزن هو قوة من R: R⁰ ثم R¹ يسار الفاصلة و R⁻¹ يمين الفاصلة."]] }],
      ["law", { label: "Key formulas", steps: [
        ["M @text{ values} @Rightarrow @lceil log_2 M @rceil @text{ bits}", "Smallest $N$ with $2^N \\geq M$.", "أصغر N يحقق 2^N ≥ M."],
        ["(a_n @cdots a_0 . a_{-1} @cdots)_R = @Sigma a_k R^k", "Sum of digit times weight.", "مجموع الرقم في وزنه."],
        ["@text{largest unsigned value} = 2^n - 1", "With $n$ bits.", "مع n بت."]] }],
      ["when", { beats: [["To convert any base to decimal, use the weights directly.", "للتحويل من أي أساس إلى العشري استخدم الأوزان مباشرة."]] }],
      ["ex", { title: "Example 1", q: ["How many bits for 40 values? 100? 1024?", "كم بت لتمثيل 40 قيمة؟ و 100؟ و 1024؟"], steps: [
        ["2^5 = 32 @text{ is too small}, @quad 2^6 = 64 @Rightarrow 6 @text{ bits}", "40 values need 6 bits.", "40 قيمة تحتاج 6 بت."],
        ["2^6 = 64 @text{ is too small}, @quad 2^7 = 128 @Rightarrow 7 @text{ bits}", "100 values need 7 bits.", "100 قيمة تحتاج 7 بت."],
        ["1024 = 2^{10} @Rightarrow 10 @text{ bits}", "Exactly 10 bits.", "10 بت بالضبط."]] }],
      ["ex", { title: "Example 2", q: ["Convert $(1101.101)_2$ and $(2A.8)_{16}$ to decimal.", "حوّل (1101.101)₂ و (2A.8)₁₆ إلى العشري."], steps: [
        ["8 + 4 + 0 + 1 + 0.5 + 0 + 0.125 = 13.625", "Binary: weights 8, 4, 2, 1 then 0.5, 0.25, 0.125.", "الثنائي: الأوزان 8 و 4 و 2 و 1 ثم 0.5 و 0.25 و 0.125."],
        ["2 @times 16 + 10 @times 1 + 8 @times 16^{-1} = 32 + 10 + 0.5 = 42.5", "Hex: A is 10.", "السداسي عشر: A تساوي 10."]] }],
      ["quiz", Q(0, "Largest unsigned number with 6 bits:", ["63", "64", "32"], ["$2^6 - 1$.", "64 is the number of values.", "That is $2^5$."], ["Start counting from 0.", "العد يبدأ من 0."])],
      ["quiz", Q(1, "$(1011)_2$ in decimal:", ["11", "13", "1011"], ["8 + 2 + 1.", "1011 = 8 + 0 + 2 + 1.", "Convert with weights."], ["Weights 8, 4, 2, 1.", "الأوزان 8 و 4 و 2 و 1."])],
      ["quiz", Q(2, "The hex digit C equals:", ["12", "13", "11"], ["A=10, B=11, C=12.", "D is 13.", "B is 11."], ["A is 10.", "A تساوي 10."])],
      ["sum", { math: ["N @text{ bits} @to 2^N @text{ values}"], beats: [["Bits double the values with each extra bit.", "كل بت إضافي يضاعف عدد القيم."], ["Digit times weight, summed, converts any base to decimal.", "الرقم × الوزن ثم الجمع يحوّل أي أساس إلى عشري."]] }]
    ]
  });

  EX.add("ld-ch1-2", {
    chapter: CH, title: "Decimal to Base-R Conversion, Octal and Hexadecimal",
    goals: [["Convert integers by repeated division and fractions by repeated multiplication.", "تحوّل الصحيح بالقسمة المتكررة والكسر بالضرب المتكرر."], ["Use the sum-of-weights method for binary.", "تستخدم طريقة مجموع الأوزان للثنائي."], ["Convert binary to octal and hex by grouping.", "تحوّل بين الثنائي والثماني والسداسي عشر بالتجميع."]],
    items: [
      ["idea", { label: "Divide, multiply, group", math: ["@text{integer: } @div R; @quad @text{fraction: } @times R"], beats: [
        ["For the integer part, divide by $R$ again and again and keep the remainders. The first remainder is the LSB.", "للجزء الصحيح اقسم على R مرارًا واحتفظ بالباقي؛ أول باقٍ هو الخانة الأدنى LSB."],
        ["For the fraction, multiply by $R$ and take the integer part each time.", "وللكسر اضرب في R وخذ الجزء الصحيح كل مرة."],
        ["Since $8 = 2^3$ and $16 = 2^4$, an octal digit is 3 bits and a hex digit is 4 bits.", "لأن 8 = 2³ و 16 = 2⁴ فالرقم الثماني 3 بت والسداسي عشر 4 بت."]] }],
      ["law", { label: "Rules", steps: [
        ["@text{integer: repeated } @div R, @text{ remainders LSB } @to @text{ MSB}", "Read the remainders from last to first.", "اقرأ البواقي من الأخير إلى الأول."],
        ["@text{fraction: repeated } @times R, @text{ integer parts, first digit first}", "Stop at zero or at the digits you need.", "توقف عند الصفر أو عند عدد الخانات المطلوب."],
        ["@text{octal digit} = 3 @text{ bits}, @quad @text{hex digit} = 4 @text{ bits}", "Group from the point outwards.", "جمّع من الفاصلة إلى الخارج."]] }],
      ["when", { beats: [["To go between octal and hex, pass through binary.", "للتحويل بين الثماني والسداسي عشر مرّ بالثنائي."]] }],
      ["ex", { title: "Example 1", q: ["Convert $(43)_{10}$ to binary.", "حوّل (43)₁₀ إلى الثنائي."], steps: [
        ["43 @div 2 = 21 @text{ r } 1, @quad 21 @div 2 = 10 @text{ r } 1, @quad 10 @div 2 = 5 @text{ r } 0", "Divide repeatedly.", "قسمة متكررة."],
        ["5 @div 2 = 2 @text{ r } 1, @quad 2 @div 2 = 1 @text{ r } 0, @quad 1 @div 2 = 0 @text{ r } 1", "Until the quotient is zero.", "حتى يصبح الناتج صفرًا."],
        ["(101011)_2 @quad 32 + 8 + 2 + 1 = 43", "Read from last remainder to first, then check.", "نقرأ من الأخير إلى الأول ثم نتحقق."]] }],
      ["ex", { title: "Example 2", q: ["Convert $(0.3125)_{10}$ to binary.", "حوّل (0.3125)₁₀ إلى الثنائي."], steps: [
        ["0.3125 @times 2 = 0.625 @to 0, @quad 0.625 @times 2 = 1.25 @to 1", "Take the integer part each time.", "نأخذ الجزء الصحيح كل مرة."],
        ["0.25 @times 2 = 0.5 @to 0, @quad 0.5 @times 2 = 1.0 @to 1", "The fraction reaches zero.", "الكسر يصل إلى صفر."],
        ["0.3125 = (0.0101)_2", "The result.", "الناتج."]] }],
      ["ex", { title: "Example 3", q: ["Convert $(10110001101011.111100000110)_2$ to octal and hex.", "حوّل (10110001101011.111100000110)₂ إلى الثماني والسداسي عشر."], steps: [
        ["10 | 110 | 001 | 101 | 011 . 111 | 100 | 000 | 110 @Rightarrow (26153.7406)_8", "Groups of 3 bits.", "مجموعات من 3 بت."],
        ["10 | 1100 | 0110 | 1011 . 1111 | 0000 | 0110 @Rightarrow (2C6B.F06)_{16}", "Groups of 4 bits.", "مجموعات من 4 بت."]] }],
      ["quiz", Q(0, "In repeated division, the first remainder is:", ["LSB", "MSB", "not used"], ["The lowest digit.", "The MSB is the last remainder.", "All remainders are digits."], ["It comes out first.", "يخرج أولًا."])],
      ["quiz", Q(1, "$(1F)_{16}$ in binary:", ["0001 1111", "1 1111 0", "0001 1110"], ["1 = 0001, F = 1111.", "Each digit is 4 bits.", "F = 1111."], ["4 bits per hex digit.", "4 بت لكل رقم."])],
      ["quiz", Q(2, "$(18)_{10}$ in binary:", ["10010", "10100", "1001"], ["16 + 2.", "That is 20.", "That is 9."], ["16 + 2.", "16 + 2."])],
      ["sum", { math: ["@div R @text{ (integer)}, @quad @times R @text{ (fraction)}"], beats: [["Division for integers, multiplication for fractions.", "قسمة للصحيح وضرب للكسر."], ["Group 3 bits for octal and 4 bits for hex.", "3 بت للثماني و 4 بت للسداسي عشر."]] }]
    ]
  });

  EX.add("ld-ch1-3", {
    chapter: CH, title: "Binary Arithmetic and Complements",
    goals: [["Add, subtract and multiply binary numbers.", "تجمع وتطرح وتضرب أعدادًا ثنائية."], ["Find the $(R-1)$'s and $R$'s complements.", "تحسب متمم (R−1) ومتمم R."], ["Subtract using complements.", "تطرح باستخدام المتممات."]],
    items: [
      ["idea", { label: "Subtract by adding", math: ["M - N = M + (R^n - N)"], beats: [
        ["Hardware prefers adding, so subtraction is done by adding a complement.", "العتاد يفضل الجمع، فيُنجز الطرح بجمع المتمم."],
        ["The $R$'s complement of $N$ is $R^n - N$. In binary, the 2's complement is the 1's complement plus 1.", "متمم R للعدد N هو R^n − N، وفي الثنائي متمم 2 = متمم 1 + 1."]] }],
      ["law", { label: "Complements", steps: [
        ["0+0=0, @quad 0+1=1, @quad 1+1=10", "Binary addition.", "الجمع الثنائي."],
        ["(R-1)@text{'s: } (R^n - 1) - N, @quad R@text{'s: } R^n - N", "Definitions.", "التعريفان."],
        ["@text{1's: flip all bits}, @quad @text{2's: 1's} + 1", "Binary shortcut.", "اختصار في الثنائي."],
        ["@text{final carry} @Rightarrow @text{drop it; result positive}", "With the R's complement.", "مع متمم R."]] }],
      ["when", { beats: [["With the $(R-1)$'s complement, the final carry is added back at the LSB (end-around carry).", "مع متمم (R−1) يُضاف الحمل النهائي إلى الخانة الأدنى."], ["With the $R$'s complement, the final carry is dropped.", "ومع متمم R يُهمل الحمل النهائي."]] }],
      ["ex", { title: "Example 1", q: ["Compute in binary: $13 + 11$, $13 - 9$, $13 \\times 11$.", "احسب بالثنائي: 13 + 11 و 13 − 9 و 13 × 11."], steps: [
        ["1101 + 1011 = 11000 = 24", "Add column by column with carries.", "جمع عمودي مع الحمل."],
        ["1101 - 1001 = 0100 = 4", "Subtract.", "الطرح."],
        ["1101 @times 1011 = 10001111 = 143", "Add shifted copies of 1101.", "نجمع نسخًا مزاحة من 1101."]] }],
      ["ex", { title: "Example 2", q: ["Find the 9's and 10's complement of 546700, and the 1's and 2's complement of 1011000.", "أوجد متمم 9 ومتمم 10 للعدد 546700، ومتمم 1 ومتمم 2 للعدد 1011000."], steps: [
        ["999999 - 546700 = 453299, @quad 453300", "9's, then 10's (add 1).", "متمم 9 ثم متمم 10 (نضيف 1)."],
        ["1's: 0100111", "Flip every bit.", "نقلب كل بت."],
        ["2's: 0101000", "1's complement plus 1.", "متمم 1 زائد 1."]] }],
      ["ex", { title: "Example 3", q: ["Compute $72532 - 3250$ and $3250 - 72532$ with the 10's complement.", "احسب 72532 − 3250 و 3250 − 72532 بمتمم 10."], steps: [
        ["10's @text{ of } 03250 = 96750", "Complement the smaller number.", "نأخذ متمم العدد الأصغر."],
        ["72532 + 96750 = 169282 @Rightarrow @text{drop the carry: } 69282", "A carry means a positive result.", "الحمل يعني ناتجًا موجبًا."],
        ["3250 + 27468 = 30718 @text{ (no carry)} @Rightarrow -69282", "No carry means negative: take the complement and add a minus.", "غياب الحمل يعني سالبًا: نأخذ المتمم ونضع إشارة سالبة."]] }],
      ["quiz", Q(0, "$1 + 1 + 1$ in binary:", ["11", "10", "111"], ["3 = 11.", "That is 2.", "That is 7."], ["Three ones sum to 3.", "ثلاثة آحاد تساوي 3."])],
      ["quiz", Q(1, "2's complement of $0110111$:", ["1001001", "1001000", "0110111"], ["1's is 1001000, then +1.", "That is the 1's complement.", "You must flip."], ["Flip, then add 1.", "اقلب ثم أضف 1."])],
      ["quiz", Q(2, "Subtracting with the $R$'s complement and a final carry appears:", ["drop it; result positive", "add it at the LSB", "result negative"], ["$M \\geq N$.", "That is the $(R-1)$'s complement.", "Negative when there is no carry."], ["R's complement: drop.", "متمم R: يُهمل."])],
      ["sum", { math: ["M - N = M + (R^n - N)"], beats: [["Subtraction becomes addition of a complement.", "الطرح يصبح جمع متمم."], ["Final carry: dropped (R's) or added back (R−1's).", "الحمل النهائي: يُهمل (متمم R) أو يُضاف (متمم R−1)."]] }]
    ]
  });

  EX.add("ld-ch1-4", {
    chapter: CH, title: "Signed Binary Numbers",
    goals: [["Represent negatives in sign-magnitude, 1's and 2's complement.", "تمثل السالب بالمقدار والإشارة ومتمم 1 ومتمم 2."], ["Add signed numbers using 2's complement.", "تجمع أعدادًا ذات إشارة بمتمم 2."], ["Detect overflow.", "تكتشف الفيضان."]],
    items: [
      ["idea", { label: "Sign bit and 2's complement", math: ["-N = @text{(flip bits of } +N) + 1"], beats: [
        ["The leftmost bit is the sign: 0 for positive, 1 for negative.", "البت الأيسر هو الإشارة: 0 موجب و 1 سالب."],
        ["Computers use 2's complement: one zero only, and addition with no special cases.", "الحواسيب تستخدم متمم 2: صفر واحد وجمع بلا حالات خاصة."]] }],
      ["law", { label: "Rules", steps: [
        ["-N @text{ in 2's complement} = @text{flip}(+N) + 1", "Negation.", "النفي."],
        ["A - B = A + @text{2's}(B), @quad @text{drop the carry out of the sign bit}", "Subtraction.", "الطرح."],
        ["@text{overflow} @Leftrightarrow @text{carry into sign} @neq @text{carry out of sign}", "Overflow test.", "اختبار الفيضان."]] }],
      ["when", { beats: [["Make sure there are enough bits: with 8 bits the range is −128 to +127.", "تأكد من كفاية البتات: مع 8 بت المدى من −128 إلى +127."]] }],
      ["ex", { title: "Example 1", q: ["Represent −9 in 8 bits in the three ways.", "مثّل −9 بثماني بتات بالطرق الثلاث."], steps: [
        ["+9 = 00001001", "Start from the positive value.", "نبدأ من القيمة الموجبة."],
        ["@text{sign-magnitude: } 10001001", "Change only the sign bit.", "نغير بت الإشارة فقط."],
        ["@text{1's: } 11110110, @quad @text{2's: } 11110111", "Flip all, then add 1.", "نقلب الكل ثم نضيف 1."]] }],
      ["ex", { title: "Example 2", q: ["Add in 8-bit 2's complement: $+6+13$, $-6+13$, $+6-13$, $-6-13$.", "اجمع بمتمم 2 (8 بت): +6+13 و −6+13 و +6−13 و −6−13."], steps: [
        ["00000110 + 00001101 = 00010011 = +19", "Both positive.", "كلاهما موجب."],
        ["11111010 + 00001101 = 1 00000111 @Rightarrow +7", "Drop the carry out.", "نهمل الحمل الخارج."],
        ["00000110 + 11110011 = 11111001 = -7", "Negative result.", "ناتج سالب."],
        ["11111010 + 11110011 = 11101101 = -19", "Both negative.", "كلاهما سالب."]] }],
      ["quiz", Q(0, "−1 in 4-bit 2's complement:", ["1111", "1001", "1110"], ["0001 → 1110 → 1111.", "That is sign-magnitude.", "That is 1's complement."], ["Flip 0001, add 1.", "اقلب 0001 وأضف 1."])],
      ["quiz", Q(1, "Range of 4-bit 2's complement:", ["−8 to +7", "−7 to +7", "0 to 15"], ["$-2^3$ to $2^3 - 1$.", "That is 1's complement.", "That is unsigned."], ["One more negative value.", "قيمة سالبة إضافية."])],
      ["quiz", Q(2, "$0111 + 0001$ in 4-bit 2's complement:", ["overflow", "+8", "0"], ["7 + 1 = 8 does not fit.", "1000 means −8.", "1000 is not zero."], ["Positive plus positive gave negative.", "موجب + موجب أعطى سالبًا."])],
      ["sum", { math: ["-N = @text{flip}(N) + 1"], beats: [["One zero, simple addition: that is why 2's complement wins.", "صفر واحد وجمع بسيط: لهذا ينتصر متمم 2."], ["Overflow: the two carries at the sign bit differ.", "الفيضان: يختلف الحملان عند بت الإشارة."]] }]
    ]
  });

  EX.add("ld-ch1-5", {
    chapter: CH, title: "Binary Codes: BCD, Gray, ASCII and Parity",
    goals: [["Write decimal numbers in BCD and add in BCD.", "تكتب عددًا عشريًا بشفرة BCD وتجمع بها."], ["Know 2421, Excess-3 and Gray codes.", "تعرف شفرات 2421 و Excess-3 و Gray."], ["Add an even or odd parity bit.", "تضيف بت تماثل زوجيًا أو فرديًا."]],
    items: [
      ["idea", { label: "Codes for special jobs", math: ["@text{BCD: one decimal digit} = 4 @text{ bits}"], beats: [
        ["BCD writes each decimal digit as its own 4-bit group. It is used in counters and digital displays.", "BCD تكتب كل رقم عشري في 4 بت، وتُستخدم في العدادات والشاشات الرقمية."],
        ["Gray code changes only one bit between consecutive numbers, which suits rotary encoders.", "شفرة Gray يتغير فيها بت واحد بين عددين متتاليين، وتناسب المشفرات الدوارة."],
        ["A parity bit lets us detect a single-bit error.", "بت التماثل يكشف خطأ في بت واحد."]] }],
      ["law", { label: "Rules", steps: [
        ["@text{BCD sum} @gt 9 @text{ or carry} @Rightarrow @text{add } 0110", "BCD correction.", "تصحيح BCD."],
        ["@text{Excess-3} = @text{BCD} + 0011", "Self-complementing code.", "شفرة ذاتية التتميم."],
        ["g_i = b_i @oplus b_{i+1}", "Binary to Gray.", "من الثنائي إلى Gray."]] }],
      ["when", { beats: [["Use even parity so the total number of ones is even; odd parity so it is odd.", "التماثل الزوجي يجعل عدد الآحاد زوجيًا، والفردي يجعله فرديًا."]] }],
      ["ex", { title: "Example 1", q: ["Add in BCD: $4+5$, $4+8$, $8+9$.", "اجمع بـ BCD: 4+5 و 4+8 و 8+9."], steps: [
        ["0100 + 0101 = 1001 = 9", "Not above 9: correct as is.", "لا يتجاوز 9: صحيح."],
        ["0100 + 1000 = 1100 @Rightarrow + 0110 = 1 0010 = 12", "Above 9: add 0110.", "تجاوز 9: نضيف 0110."],
        ["1000 + 1001 = 1 0001 @Rightarrow + 0110 = 1 0111 = 17", "A carry appeared: add 0110.", "ظهر حمل: نضيف 0110."]] }],
      ["ex", { title: "Example 2", q: ["Add in BCD: $184 + 576$.", "اجمع بـ BCD: 184 + 576."], steps: [
        ["4 + 6 = 1010 @Rightarrow + 0110 = 0000 @text{ carry } 1", "Units.", "الآحاد."],
        ["8 + 7 + 1 = 1 0000 @Rightarrow + 0110 = 0110 @text{ carry } 1", "Tens.", "العشرات."],
        ["1 + 5 + 1 = 0111 @Rightarrow 0111 0110 0000 = 760", "Hundreds.", "المئات."]] }],
      ["ex", { title: "Example 3", q: ["Add even and odd parity to ASCII A = 1000001 and T = 1010100.", "أضف بت تماثل زوجيًا وفرديًا إلى ASCII للحرف A = 1000001 والحرف T = 1010100."], steps: [
        ["A: @text{two ones} @Rightarrow @text{even } 0 1000001, @quad @text{odd } 1 1000001", "A already has an even count.", "A عدد آحادها زوجي."],
        ["T: @text{three ones} @Rightarrow @text{even } 1 1010100, @quad @text{odd } 0 1010100", "T has an odd count.", "T عدد آحادها فردي."]] }],
      ["quiz", Q(0, "37 in BCD:", ["0011 0111", "100101", "0011 0110"], ["3 then 7.", "That is plain binary.", "7 = 0111."], ["One group per digit.", "مجموعة لكل رقم."])],
      ["quiz", Q(1, "In BCD addition, add 0110 when:", ["the sum exceeds 9 or a carry appears", "always", "the sum is even"], ["That is the correction.", "Only when needed.", "Unrelated."], ["Invalid codes 1010–1111.", "الشفرات غير الصالحة 1010–1111."])],
      ["quiz", Q(2, "The advantage of Gray code:", ["one bit changes between consecutive values", "shorter than binary", "detects errors"], ["That is its definition.", "Same length.", "That is parity."], ["Think of a rotary encoder.", "فكر في مشفر دوار."])],
      ["sum", { math: ["@text{BCD: } +0110 @text{ when above 9}"], beats: [["BCD: a group per digit, correct with 0110.", "BCD: مجموعة لكل رقم وتصحيح بـ 0110."], ["Gray: one bit per step. Parity: detect single errors.", "Gray: بت واحد لكل خطوة. التماثل: كشف الخطأ المفرد."]] }]
    ]
  });
})();
