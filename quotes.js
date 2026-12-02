/* CircuitVision — بانر عبارات العلماء المتغيّرة
 * الاستخدام: ضع <div id="cv-quote"></div> في الصفحة ثم <script src="quotes.js"></script>
 * كل مرة تُفتح الصفحة تظهر عبارة مختلفة (تدوير عشوائي بدون تكرار حتى تنتهي كل العبارات).
 *
 * في صفحة الدروس (data-mode="lesson") تُختار العبارة حسب الدرس: for: ["c1-elements-2"] = درس بعينه،
 *   "c1-elements" = فصل كامل، "c1" / "c2" / "ld" / "ss" = مقرر كامل.
 * لإضافة عبارة: أضف عنصرًا جديدًا في CV_QUOTES بالأسفل.
 *   id     : اسم العالم بالإنجليزي صغير بدون مسافات — وهو اسم صورته scientists/<id>.jpg (اختياري)
 *   device : اسم الأداة المرسومة بجانبه (انظر DEVICES)
 * صورة العالم: ضع scientists/<id>.jpg (أو .webp)؛ إن لم توجد تظهر صورة ظلّية بديلة.
 */
(function () {
  "use strict";

  var CV_QUOTES = [
    { id: "tesla", name: "Nikola Tesla", device: "coil", for: ["c2-three-phase", "c1-power-7"],
      en: "The present is theirs; the future, for which I really worked, is mine.",
      ar: "الحاضر لهم، أما المستقبل الذي عملت من أجله حقًا فهو لي." },
    { id: "faraday", name: "Michael Faraday", device: "toroid", for: ["c2-coupled-1", "c2-lc-1", "c2-coupled"],
      en: "Nothing is too wonderful to be true, if it be consistent with the laws of nature.",
      ar: "لا شيء أعجب من أن يكون حقيقة، ما دام متّسقًا مع قوانين الطبيعة." },
    { id: "faraday", name: "Michael Faraday", device: "motor", for: ["c1", "c2-two-port"],
      en: "Work. Finish. Publish.",
      ar: "اعمل. أنجِز. انشر." },
    { id: "faraday", name: "Michael Faraday", device: "leyden", for: ["c2-lc-2", "c1-techniques-6"],
      en: "But still try, for who knows what is possible?",
      ar: "لكن حاول مع ذلك، فمن يدري ما الممكن؟" },
    { id: "kelvin", name: "Lord Kelvin", device: "meter", for: ["c1-variables", "c1-elements-2"],
      en: "When you can measure what you are speaking about, and express it in numbers, you know something about it.",
      ar: "حين تستطيع قياس ما تتحدث عنه والتعبير عنه بالأرقام، فأنت تعرف عنه شيئًا." },
    { id: "edison", name: "Thomas Edison", device: "bulb", for: ["c1-techniques", "c1-power-5"],
      en: "Genius is one percent inspiration and ninety-nine percent perspiration.",
      ar: "العبقرية واحد بالمئة إلهام وتسعة وتسعون بالمئة عرق وجهد." },
    { id: "einstein", name: "Albert Einstein", device: "photocell", for: ["ss-ch1", "ld-ch4-5", "ss"],
      en: "Imagination is more important than knowledge.",
      ar: "الخيال أهم من المعرفة." },
    { id: "einstein", name: "Albert Einstein", device: "circuit", for: ["c1-variables-1", "c1"],
      en: "The important thing is not to stop questioning.",
      ar: "المهم ألّا تتوقف عن طرح الأسئلة." },
    { id: "feynman", name: "Richard Feynman", device: "scope", for: ["c1-elements-3", "c1-techniques-3", "ld-ch2-2"],
      en: "The first principle is that you must not fool yourself, and you are the easiest person to fool.",
      ar: "المبدأ الأول ألّا تخدع نفسك، وأنت أسهل شخص يمكن خداعه." },
    { id: "feynman", name: "Richard Feynman", device: "breadboard", for: ["c1-resistive", "ld-ch4", "c2-lc-3"],
      en: "What I cannot create, I do not understand.",
      ar: "ما لا أستطيع بناءه، لا أفهمه." },
    { id: "newton", name: "Isaac Newton", device: "prism", for: ["ss-ch5", "c1-techniques-9"],
      en: "If I have seen further, it is by standing on the shoulders of giants.",
      ar: "إن كنت قد رأيت أبعد، فذلك لأنني وقفت على أكتاف عمالقة." },
    { id: "maxwell", name: "James Clerk Maxwell", device: "antenna", for: ["ld-ch2", "ld-ch2-3"],
      en: "The true logic of this world is in the calculus of probabilities.",
      ar: "المنطق الحقيقي لهذا العالم يكمن في حساب الاحتمالات." },
    { id: "shannon", name: "Claude Shannon", device: "chip", for: ["ss-ch7-1", "ld-ch1-1", "ss-ch7"],
      en: "I just wondered how things were put together.",
      ar: "كنت فقط أتساءل كيف رُكّبت الأشياء." },
    { id: "lovelace", name: "Ada Lovelace", device: "gears", for: ["ld-ch4", "ld-ch4-3"],
      en: "The Analytical Engine weaves algebraical patterns just as the Jacquard loom weaves flowers and leaves.",
      ar: "المحرّك التحليلي ينسج أنماطًا جبرية كما ينسج نول جاكار الزهور والأوراق." },
    { id: "turing", name: "Alan Turing", device: "gate", for: ["ld-ch5-6", "ld-ch1"],
      en: "We can only see a short distance ahead, but we can see plenty there that needs to be done.",
      ar: "لا نرى إلا مسافة قصيرة أمامنا، لكنّنا نرى هناك الكثير مما ينبغي عمله." },
    { id: "gauss", name: "Carl Friedrich Gauss", device: "wave", for: ["c1-techniques-1", "c1-techniques-4"],
      en: "Mathematics is the queen of the sciences.",
      ar: "الرياضيات ملكة العلوم." },
    { id: "tesla", name: "Nikola Tesla", device: "motor", for: ["c2-three-phase-1", "c1-sinusoidal-1"],
      en: "The progressive development of man is vitally dependent on invention.",
      ar: "التطور التدريجي للإنسان يعتمد اعتمادًا حيويًا على الاختراع." },
    { id: "tesla", name: "Nikola Tesla", device: "coil", for: ["c1-power", "c2-coupled-3"],
      en: "Throughout space there is energy… it is a mere question of time when men will succeed in attaching their machinery to the very wheelwork of nature.",
      ar: "الطاقة موجودة في كل أرجاء الفضاء… وما هي إلا مسألة وقت حتى ينجح الإنسان في ربط آلاته بعجلات الطبيعة نفسها." },
    { id: "einstein", name: "Albert Einstein", device: "photocell", for: ["ld", "ss-ch2"],
      en: "Education is what remains after one has forgotten what one has learned in school.",
      ar: "التعليم هو ما يبقى بعد أن ينسى المرء ما تعلّمه في المدرسة." },
    { id: "einstein", name: "Albert Einstein", device: "bulb", for: ["c2", "ld-ch5-1"],
      en: "I have no special talent. I am only passionately curious.",
      ar: "ليست لدي موهبة خاصة، أنا فقط فضولي بشغف." },
    { id: "einstein", name: "Albert Einstein", device: "circuit", for: ["c1-elements", "c1-resistive-1"],
      en: "The whole of science is nothing more than a refinement of everyday thinking.",
      ar: "العلم كله ليس إلا صقلًا للتفكير اليومي." },
    { id: "einstein", name: "Albert Einstein", device: "atom", for: ["ss-ch7-3", "c2-rlc-2"],
      en: "The most beautiful thing we can experience is the mysterious.",
      ar: "أجمل ما يمكن أن نختبره هو الغامض." },
    { id: "edison", name: "Thomas Edison", device: "battery", for: ["c1-techniques-10", "c1-elements-4"],
      en: "Results! Why, man, I have gotten a lot of results! I know several thousand things that won't work.",
      ar: "نتائج؟ لقد حصلت على الكثير منها! أعرف آلاف الأشياء التي لا تنجح." },
    { id: "feynman", name: "Richard Feynman", device: "meter", for: ["c2-first-order", "c2-frequency-1"],
      en: "Reality must take precedence over public relations, for nature cannot be fooled.",
      ar: "يجب أن يتقدّم الواقع على العلاقات العامة، فالطبيعة لا يمكن خداعها." },
    { id: "feynman", name: "Richard Feynman", device: "magnet", for: ["ss-ch1", "c1-resistive-5"],
      en: "Science is the belief in the ignorance of experts.",
      ar: "العلم هو الإيمان بجهل الخبراء." },
    { id: "feynman", name: "Richard Feynman", device: "circuit", for: ["c1-variables", "c1-sinusoidal-3"],
      en: "I learned very early the difference between knowing the name of something and knowing something.",
      ar: "تعلّمت مبكرًا الفرق بين أن تعرف اسم الشيء وأن تعرف الشيء نفسه." },
    { id: "galileo", name: "Galileo Galilei", device: "wave", for: ["c1-variables-1", "ss-ch2-6"],
      en: "[The universe] is written in the language of mathematics.",
      ar: "الكون مكتوب بلغة الرياضيات." },
    { id: "curie", name: "Marie Curie", device: "atom", for: ["ss-ch6", "c1-sinusoidal-9"],
      en: "One never notices what has been done; one can only see what remains to be done.",
      ar: "لا ينتبه المرء لما أُنجز، بل يرى فقط ما بقي ليُنجز." },
    { id: "lovelace", name: "Ada Lovelace", device: "chip", for: ["ld-ch5", "ld-ch5-5"],
      en: "That brain of mine is something more than merely mortal, as time will show.",
      ar: "هذا الدماغ الذي عندي أكثر من مجرد فانٍ، وسيُثبت الزمن ذلك." },
    { id: "babbage", name: "Charles Babbage", device: "meter", for: ["ld-ch1-5", "ld-ch1-3"],
      en: "Errors using inadequate data are much less than those using no data at all.",
      ar: "الأخطاء الناتجة عن بيانات غير كافية أقل بكثير من تلك الناتجة عن غياب البيانات تمامًا." },
    { id: "hertz", name: "Heinrich Hertz", device: "antenna", for: ["c2-frequency-3", "c2-coupled-2", "c2-frequency"],
      en: "…it has an independent life and intelligence of its own, that it is wiser than we are, wiser even than its discoverers.",
      ar: "…لها حياة وذكاء مستقلان، وإنها أحكم منا، بل أحكم حتى من مكتشفيها. (عن نظرية ماكسويل)" },
    { id: "fourier", name: "Joseph Fourier", device: "wave", for: ["ss-ch3", "c1-sinusoidal-2", "ss-ch4-1", "c1-sinusoidal"],
      en: "Mathematics compares the most diverse phenomena and discovers the secret analogies that unite them.",
      ar: "الرياضيات تقارن بين أكثر الظواهر تباينًا وتكشف التشابهات الخفية التي تجمعها." },
    { id: "poincare", name: "Henri Poincaré", device: "breadboard", for: ["ss-ch1-1", "c1-techniques-7"],
      en: "Science is built up of facts, as a house is built of stones; but an accumulation of facts is no more a science than a heap of stones is a house.",
      ar: "العلم يُبنى من الحقائق كما يُبنى البيت من الحجارة، لكن تراكم الحقائق ليس علمًا، كما أن كومة الحجارة ليست بيتًا." },
    { id: "pasteur", name: "Louis Pasteur", device: "bulb", for: ["c2-rlc", "c2-first-order-3"],
      en: "Chance favors only the prepared mind.",
      ar: "الحظ لا يحالف إلا العقل المستعد." },
    { id: "dijkstra", name: "Edsger Dijkstra", device: "gate", for: ["ld-ch3", "ld-ch3-1"],
      en: "Simplicity is prerequisite for reliability.",
      ar: "البساطة شرط مسبق للموثوقية." },
    { id: "dijkstra", name: "Edsger Dijkstra", device: "chip", for: ["ld-ch4-1", "ld-ch5-3"],
      en: "Program testing can be used to show the presence of bugs, but never to show their absence!",
      ar: "اختبار البرنامج يُظهر وجود الأخطاء، لكنه لا يُثبت غيابها أبدًا!" },
    { id: "hopper", name: "Grace Hopper", device: "transistor", for: ["ld-ch3-4", "c1-power-3"],
      en: "The most dangerous phrase in the language is, “We’ve always done it this way.”",
      ar: "أخطر عبارة في اللغة هي: «هكذا كنا نفعلها دائمًا»." },
    { id: "knuth", name: "Donald Knuth", device: "gate", for: ["ld-ch3-5", "ss-ch2-2"],
      en: "Premature optimization is the root of all evil.",
      ar: "التحسين المبكر هو أصل كل شر." },
    { id: "knuth", name: "Donald Knuth", device: "breadboard", for: ["ld-ch5-4", "ld-ch4-2"],
      en: "Beware of bugs in the above code; I have only proved it correct, not tried it.",
      ar: "احذر من الأخطاء في الشيفرة أعلاه؛ فقد أثبتُّ صحتها فقط ولم أجرّبها." },
    { id: "kernighan", name: "Brian Kernighan", device: "scope", for: ["ld-ch4-1", "c1-techniques-2", "ld-ch5-3"],
      en: "Debugging is twice as hard as writing the code in the first place.",
      ar: "تصحيح الأخطاء أصعب مرتين من كتابة الشيفرة أصلًا." },
    { id: "kay", name: "Alan Kay", device: "coil", for: ["ld-ch5-2", "c2-lc"],
      en: "The best way to predict the future is to invent it.",
      ar: "أفضل طريقة للتنبؤ بالمستقبل هي أن تخترعه." },
    { id: "rutherford", name: "Ernest Rutherford", device: "atom", for: ["c1-power-1", "c1-variables-4"],
      en: "All science is either physics or stamp collecting.",
      ar: "كل العلوم إما فيزياء أو جمع طوابع." },
    { id: "alhaytham", name: "Ibn al-Haytham", device: "lens", for: ["c1-techniques-8", "ss-ch5-5"],
      en: "The seeker after truth is not one who studies the writings of the ancients and, following his natural disposition, puts his trust in them, but rather the one who suspects his faith in them and questions what he gathers from them.",
      ar: "طالب الحق ليس هو الناظر في كتب المتقدمين المسترسل مع طبعه في حسن الظن بهم، بل هو المتّهم لظنّه فيهم، المتوقّف فيما يفهمه عنهم." },
    { id: "maxwell", name: "James Clerk Maxwell", device: "antenna", for: ["ss-ch4", "c1-techniques-11"],
      en: "Thoroughly conscious ignorance is the prelude to every real advance in science.",
      ar: "الجهل الواعي تمامًا هو مقدمة كل تقدم حقيقي في العلم." },
    { id: "hamming", name: "Richard Hamming", device: "meter", for: ["ss-ch2-2", "c1-power-4"],
      en: "The purpose of computing is insight, not numbers.",
      ar: "الغاية من الحساب هي الفهم، لا الأرقام." },
    { id: "tukey", name: "John Tukey", device: "lens", for: ["c1-techniques-7", "c1-power-6"],
      en: "Far better an approximate answer to the right question than an exact answer to the wrong question.",
      ar: "الأفضل بكثير إجابة تقريبية عن السؤال الصحيح من إجابة دقيقة عن السؤال الخاطئ." },
    { id: "box", name: "George Box", device: "diode", for: ["c2-two-port", "c1-resistive-3"],
      en: "All models are wrong, but some are useful.",
      ar: "كل النماذج خاطئة، لكن بعضها مفيد." },
    { id: "heaviside", name: "Oliver Heaviside", device: "transformer", for: ["ss-ch5-1", "ss-ch5-4"],
      en: "Shall I refuse my dinner because I do not fully understand the process of digestion?",
      ar: "هل أرفض عشائي لأنني لا أفهم عملية الهضم فهمًا كاملًا؟" },
    { id: "laplace", name: "Pierre-Simon Laplace", device: "wave", for: ["ss-ch1-6","c1-sinusoidal-2","ss-ch5-1","c2-rlc-1"],
      en: "Read Euler, read Euler, he is the master of us all.",
      ar: "اقرأوا أويلر، اقرأوا أويلر، فهو أستاذنا جميعًا." }
  ];

  /* ---------- رسومات الأدوات (خطوط مضيئة، viewBox 120x120) ---------- */
  var S = 'fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"';
  var DEVICES = {
    coil: // ملف تسلا
      '<ellipse cx="60" cy="22" rx="30" ry="9"/><path d="M30 22v6c0 5 13 9 30 9s30-4 30-9v-6"/>' +
      '<rect x="40" y="40" width="40" height="52" rx="6"/>' +
      '<path d="M40 50h40M40 58h40M40 66h40M40 74h40M40 82h40"/>' +
      '<path d="M32 98h56M26 106h68"/>',
    toroid: // حلقة فاراداي
      '<circle cx="60" cy="60" r="38"/><circle cx="60" cy="60" r="20"/>' +
      '<path d="M60 22v18M60 80v18M22 60h18M80 60h18M33 33l13 13M74 74l13 13M87 33L74 46M46 74L33 87"/>' +
      '<path d="M8 60H22M98 60h14"/>',
    motor:
      '<rect x="22" y="36" width="62" height="48" rx="8"/><path d="M84 52h18v16H84"/>' +
      '<path d="M102 60h10"/><path d="M34 36V26h12v10M60 36V26h12v10"/>' +
      '<circle cx="53" cy="60" r="12"/><path d="M53 48v24M41 60h24"/><path d="M30 84v12h46V84"/>',
    leyden: // مكثّف / وعاء ليدن
      '<path d="M36 40h48v52a8 8 0 0 1-8 8H44a8 8 0 0 1-8-8z"/><path d="M36 56h48M36 84h48"/>' +
      '<path d="M60 40V18"/><circle cx="60" cy="14" r="5"/><path d="M50 100v8M70 100v8"/>',
    meter: // مقياس (جلفانومتر)
      '<rect x="14" y="26" width="92" height="70" rx="10"/>' +
      '<path d="M28 74a32 32 0 0 1 64 0"/><path d="M60 78l18-26"/><circle cx="60" cy="78" r="4"/>' +
      '<path d="M32 66l-4-3M60 44v-5M88 66l4-3M42 50l-3-4M78 50l3-4"/><path d="M36 100v8M84 100v8"/>',
    bulb:
      '<path d="M44 78c0-8-14-14-14-32a30 30 0 0 1 60 0c0 18-14 24-14 32z"/>' +
      '<path d="M44 90h32M48 100h24M54 108h12"/>' +
      '<path d="M50 78V62l10 8 10-8v16"/><path d="M60 8v-4M18 20l-4-3M102 20l4-3M8 46H4M112 46h4"/>',
    photocell: // خلية ضوئية
      '<circle cx="60" cy="60" r="34"/><path d="M60 26v68M26 60h68M36 36l48 48M84 36L36 84" stroke-opacity=".35"/>' +
      '<circle cx="60" cy="60" r="12"/>' +
      '<path d="M10 12l16 12M4 28l18 8M16 4l8 18" /><path d="M94 100h16M110 100v-24"/>',
    circuit:
      '<path d="M16 30h26l6-10 8 20 8-20 8 20 6-10h26a8 8 0 0 1 8 8v52H16z" />' +
      '<path d="M16 84h36"/><path d="M52 74v20M68 74v20"/><path d="M68 84h36"/>' +
      '<circle cx="16" cy="30" r="3" fill="currentColor"/><circle cx="104" cy="90" r="3" fill="currentColor"/>',
    scope: // أوسيلوسكوب
      '<rect x="14" y="20" width="92" height="72" rx="10"/><rect x="24" y="30" width="54" height="52" rx="5"/>' +
      '<path d="M26 56c6-18 10-18 14 0s10 18 14 0 10-18 14 0" stroke-width="2.2"/>' +
      '<circle cx="92" cy="40" r="6"/><circle cx="92" cy="60" r="6"/><path d="M88 78h8"/><path d="M34 100h52"/>',
    breadboard:
      '<rect x="12" y="30" width="96" height="58" rx="8"/><path d="M12 59h96"/>' +
      '<path d="M24 40h72M24 78h72" stroke-dasharray="1 7" stroke-width="3.2"/>' +
      '<path d="M24 48h72M24 70h72" stroke-dasharray="1 7" stroke-width="3.2"/>' +
      '<path d="M40 48v-24h22M76 70v28H92" /><circle cx="62" cy="24" r="3" fill="currentColor"/>',
    prism:
      '<path d="M60 22l34 62H26z"/><path d="M6 68l30-6"/>' +
      '<path d="M78 66l30-4M80 74l30 4M78 82l28 12" stroke-opacity=".8"/>',
    antenna:
      '<path d="M60 40v66M44 106h32"/><path d="M60 40L40 100M60 40l20 60" stroke-opacity=".5"/>' +
      '<circle cx="60" cy="34" r="6"/><path d="M42 24a26 26 0 0 0 0 20M78 24a26 26 0 0 1 0 20M30 14a44 44 0 0 0 0 40M90 14a44 44 0 0 1 0 40"/>',
    chip:
      '<rect x="32" y="32" width="56" height="56" rx="7"/><rect x="46" y="46" width="28" height="28" rx="3"/>' +
      '<path d="M44 32V16M60 32V16M76 32V16M44 104V88M60 104V88M76 104V88M32 44H16M32 60H16M32 76H16M104 44H88M104 60H88M104 76H88"/>',
    gears:
      '<circle cx="46" cy="64" r="14"/><circle cx="46" cy="64" r="26" stroke-dasharray="8 6" stroke-width="5"/>' +
      '<circle cx="86" cy="38" r="9"/><circle cx="86" cy="38" r="17" stroke-dasharray="6 5" stroke-width="4.5"/>' +
      '<path d="M26 104h60"/>',
    gate: // بوابة AND
      '<path d="M32 28h28a32 32 0 0 1 0 64H32z"/><path d="M10 44h22M10 76h22M92 60h18"/>' +
      '<circle cx="10" cy="44" r="3" fill="currentColor"/><circle cx="10" cy="76" r="3" fill="currentColor"/>',
    battery:
      '<rect x="18" y="40" width="72" height="40" rx="6"/><path d="M90 52h10v16H90"/><path d="M34 52v16M28 60h12"/><path d="M60 60h18"/><path d="M30 80v10M78 80v10"/>',
    magnet:
      '<path d="M30 20v40a30 30 0 0 0 60 0V20H72v40a12 12 0 0 1-24 0V20z"/><path d="M30 38h18M72 38h18"/><path d="M20 8c-10 8-10 22 0 30M100 8c10 8 10 22 0 30" stroke-opacity=".6"/>',
    atom:
      '<ellipse cx="60" cy="60" rx="46" ry="17"/><ellipse cx="60" cy="60" rx="46" ry="17" transform="rotate(60 60 60)"/><ellipse cx="60" cy="60" rx="46" ry="17" transform="rotate(120 60 60)"/><circle cx="60" cy="60" r="5" fill="currentColor"/>',
    transistor:
      '<circle cx="66" cy="60" r="34"/><path d="M8 60h34M42 38v44M42 52l32-24v-14M42 68l32 24v14"/><path d="M62 84l12 8-14 3"/>',
    transformer:
      '<path d="M34 20c14 0 14 13 0 13s-14 13 0 13 14 13 0 13-14 13 0 13 14 13 0 13"/><path d="M86 20c-14 0-14 13 0 13s14 13 0 13-14 13 0 13 14 13 0 13-14 13 0 13"/><path d="M56 14v84M64 14v84"/><path d="M34 20H10M34 85H10M86 20h24M86 85h24"/>',
    diode:
      '<path d="M8 60h34M78 60h34"/><path d="M42 34v52l36-26z"/><path d="M78 34v52"/>',
    lens:
      '<path d="M58 12c-26 22-26 74 0 96 26-22 26-74 0-96z"/><path d="M6 40h46M6 60h46M6 80h46M66 42L106 60M66 60h40M66 78L106 60"/>',
    wave:
      '<path d="M8 60h104" stroke-opacity=".4"/><path d="M8 60c10-40 16-40 26 0s16 40 26 0 16-40 26 0 14 30 26 8" />' +
      '<path d="M8 20v80" stroke-opacity=".4"/>'
  };

  /* ---------- صورة ظلّية بديلة عند غياب صورة العالم ---------- */
  var SILHOUETTE =
    '<svg viewBox="0 0 120 120" aria-hidden="true"><defs><linearGradient id="cvq-sil" x1="0" y1="0" x2="1" y2="1">' +
    '<stop offset="0" stop-color="#5aa2ff"/><stop offset="1" stop-color="#1d3f9c"/></linearGradient></defs>' +
    '<circle cx="60" cy="44" r="22" fill="url(#cvq-sil)" opacity=".85"/>' +
    '<path d="M16 118c2-30 20-44 44-44s42 14 44 44z" fill="url(#cvq-sil)" opacity=".85"/></svg>';

  /* ---------- التنسيق ---------- */
  var CSS =
    ".cvq{direction:ltr;position:relative;overflow:hidden;display:grid;grid-template-columns:minmax(120px,210px) minmax(0,1fr) minmax(90px,200px);align-items:center;gap:clamp(12px,3vw,32px);" +
    "min-height:150px;margin-block:18px;padding:14px clamp(12px,2.4vw,28px);border-radius:22px;border:1px solid rgba(80,140,255,.45);" +
    "background:radial-gradient(520px 220px at 14% 30%,rgba(47,123,255,.28),transparent 70%),radial-gradient(420px 220px at 92% 80%,rgba(63,182,255,.22),transparent 70%),linear-gradient(90deg,#050a1c,#07112b 55%,#06102a);" +
    "box-shadow:0 0 0 1px rgba(47,123,255,.12) inset,0 10px 40px rgba(20,60,160,.28);color:#eaf0ff}" +
    ".cvq::before{content:'';position:absolute;inset:0;pointer-events:none;opacity:.5;" +
    "background:linear-gradient(rgba(63,182,255,.07) 1px,transparent 1px) 0 0/28px 28px,linear-gradient(90deg,rgba(63,182,255,.07) 1px,transparent 1px) 0 0/28px 28px}" +
    ".cvq-portrait{position:relative;align-self:end;height:132px;display:flex;align-items:flex-end;justify-content:center;filter:drop-shadow(0 0 14px rgba(47,123,255,.55))}" +
    ".cvq-portrait img,.cvq-portrait svg{height:100%;width:auto;max-width:100%;object-fit:cover;object-position:center top;border-radius:14px;" +
    "-webkit-mask-image:linear-gradient(90deg,#000 62%,transparent);mask-image:linear-gradient(90deg,#000 62%,transparent)}" +
    ".cvq-body{position:relative;display:grid;gap:8px;min-width:0;text-align:left}" +
    ".cvq-mark{font:700 54px/0.6 Georgia,'Times New Roman',serif;color:#4c8dff;height:26px}" +
    ".cvq-en{margin:0;font:italic 500 clamp(17px,2.5vw,27px)/1.35 Georgia,'Times New Roman','Noto Serif',serif;color:#f4f7ff;text-wrap:balance}" +
    ".cvq-ar{margin:0;direction:rtl;text-align:left;font:400 clamp(13px,1.5vw,15.5px)/1.7 var(--font-body,'IBM Plex Sans Arabic',system-ui,sans-serif);color:#a9b8da}" +
    ".cvq-by{font:500 13.5px var(--font-display,'Readex Pro',system-ui,sans-serif);color:#9fb3e6;letter-spacing:.02em}" +
    ".cvq-by::before{content:'— '}" +
    ".cvq-dev{position:relative;justify-self:end;width:100%;max-width:170px;color:#4fa2ff;filter:drop-shadow(0 0 7px rgba(63,182,255,.9)) drop-shadow(0 0 20px rgba(47,123,255,.6))}" +
    ".cvq-dev svg{width:100%;height:auto;display:block;overflow:visible}" +
    ".cvq-dev svg *{vector-effect:non-scaling-stroke}" +
    ".cvq-lesson{min-height:110px;padding-block:10px}.cvq-lesson .cvq-portrait{height:96px}.cvq-lesson .cvq-en{font-size:clamp(15px,2vw,21px)}.cvq-lesson .cvq-mark{height:18px;font-size:42px}.cvq-lesson .cvq-dev{max-width:120px}" +
    "@keyframes cvq-in{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}" +
    ".cvq{animation:cvq-in .5s ease both}" +
    "@media (prefers-reduced-motion:reduce){.cvq{animation:none}}" +
    "@media (max-width:760px){.cvq{grid-template-columns:96px minmax(0,1fr);min-height:0}.cvq-dev{display:none}.cvq-portrait{height:104px}}" +
    "@media (max-width:420px){.cvq{grid-template-columns:1fr}.cvq-portrait{display:none}}";

  /* ---------- اختيار العبارة: تدوير بدون تكرار ---------- */
  var KEY = "cv_quote_bag_v2";
  function pickIndex(n) {
    var bag = [];
    try { bag = JSON.parse(localStorage.getItem(KEY) || "[]"); } catch (e) { bag = []; }
    if (!Array.isArray(bag)) bag = [];
    bag = bag.filter(function (i) { return Number.isInteger(i) && i >= 0 && i < n; });
    var last = -1;
    try { last = parseInt(localStorage.getItem(KEY + "_last"), 10); } catch (e) {}
    if (!bag.length) {
      for (var i = 0; i < n; i++) bag.push(i);
      for (var j = bag.length - 1; j > 0; j--) { var k = Math.floor(Math.random() * (j + 1)); var t = bag[j]; bag[j] = bag[k]; bag[k] = t; }
      if (bag.length > 1 && bag[bag.length - 1] === last) { var s = bag[0]; bag[0] = bag[bag.length - 1]; bag[bag.length - 1] = s; }
    }
    var idx = bag.pop();
    try { localStorage.setItem(KEY, JSON.stringify(bag)); localStorage.setItem(KEY + "_last", String(idx)); } catch (e) {}
    return idx;
  }

  /* اختيار عبارة مناسبة للدرس: الدرس نفسه ← فصله ← المقرر ← أي عبارة */
  function pickFor(lessonId) {
    var n = CV_QUOTES.length;
    if (!lessonId) return pickIndex(n);
    var chapter = lessonId.replace(/-\d+$/, "");
    var course = chapter.indexOf("c1-") === 0 ? "c1" : chapter.indexOf("c2-") === 0 ? "c2" : chapter.indexOf("ld-") === 0 ? "ld" : chapter.indexOf("ss-") === 0 ? "ss" : "";
    var tiers = [lessonId, chapter, course], last = -1;
    try { last = parseInt(localStorage.getItem(KEY + "_lastL"), 10); } catch (e) {}
    for (var t = 0; t < tiers.length; t++) {
      if (!tiers[t]) continue;
      var c = [];
      CV_QUOTES.forEach(function (q, i) { if (q.for && q.for.indexOf(tiers[t]) !== -1) c.push(i); });
      if (!c.length) continue;
      var pool = c.filter(function (i) { return i !== last; });
      var idx = (pool.length ? pool : c)[Math.floor(Math.random() * (pool.length ? pool : c).length)];
      try { localStorage.setItem(KEY + "_lastL", String(idx)); } catch (e) {}
      return idx;
    }
    return pickIndex(n);
  }

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  function render(host, lessonId) {
    var q = CV_QUOTES[pickFor(lessonId)];
    if (!document.getElementById("cvq-style")) {
      var st = document.createElement("style"); st.id = "cvq-style"; st.textContent = CSS; document.head.appendChild(st);
    }
    var box = document.createElement("figure");
    box.className = "cvq" + (host.getAttribute("data-mode") === "lesson" ? " cvq-lesson" : ""); box.style.margin = host.getAttribute("data-mode") === "lesson" ? "0 0 14px" : "18px 0";
    box.setAttribute("aria-label", "عبارة من " + q.name);
    box.innerHTML =
      '<div class="cvq-portrait"></div>' +
      '<div class="cvq-body"><div class="cvq-mark" aria-hidden="true">&ldquo;</div>' +
      '<blockquote class="cvq-en" style="margin:0">' + esc(q.en) + '</blockquote>' +
      '<p class="cvq-ar">' + esc(q.ar) + '</p>' +
      '<figcaption class="cvq-by">' + esc(q.name) + '</figcaption></div>' +
      '<div class="cvq-dev" aria-hidden="true"><svg viewBox="0 0 120 120" ' + S + '>' + (DEVICES[q.device] || DEVICES.circuit) + '</svg></div>';

    var pic = box.querySelector(".cvq-portrait");
    pic.innerHTML = SILHOUETTE;
    // صورة العالم إن وُجدت في scientists/
    [".jpg", ".webp"].reduce(function (chain, ext) {
      return chain.then(function (ok) {
        if (ok) return ok;
        return new Promise(function (res) {
          var im = new Image();
          im.alt = q.name;
          im.onload = function () { pic.innerHTML = ""; pic.appendChild(im); res(true); };
          im.onerror = function () { res(false); };
          im.src = "scientists/" + q.id + ext;
        });
      });
    }, Promise.resolve(false));

    host.innerHTML = ""; host.appendChild(box);
  }

  function init() {
    var host = document.getElementById("cv-quote");
    if (!host) return;
    if (host.getAttribute("data-mode") === "lesson") {
      // صفحة الدروس: العبارة تتبع الدرس المفتوح وتتغير عند الانتقال لدرس آخر
      if (window.CV_LESSON_ID) render(host, window.CV_LESSON_ID);
      window.addEventListener("cv:lesson", function (e) { render(host, e.detail && e.detail.id); });
    } else render(host);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
