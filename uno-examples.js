/* CircuitVision — ready examples for the Arduino workbench.
   parts: [type, id, anchor hole (or {x,y} for free parts), rotation, props]
   wires: [from, to, colour] — endpoint keys as in uno-sim.js ("bb:j12", "uno:13", "pt:sv:2"). */
(function (root) {
  "use strict";
  var CV = root.CV = root.CV || {};
  function ex(id, title, en, level, idea, parts, wires, code) {
    return { id: id, title: title, en: en, level: level, idea: idea, parts: parts.map(function (p) { return { type: p[0], id: p[1], at: p[2], rot: p[3] || 0, props: p[4] || {} }; }), wires: wires.map(function (w, i) { return { id: "w" + (i + 1), a: w[0], b: w[1], color: w[2] }; }), code: code.replace(/^\n/, "") };
  }
  var GND = ["uno:GNDt", "bb:B-1", "black"];
  var LIST = [
    ex("blink", "وميض الليد المدمج", "Blink", 1, "أول برنامج في عالم Arduino: الليد الصغير L على اللوحة (موصول بالمنفذ 13) يضيء ثانية وينطفئ ثانية. لا يحتاج أي توصيلات.", [], [], `
// Blink: الليد المدمج على اللوحة (L) موصول بالمنفذ 13
void setup() {
  pinMode(LED_BUILTIN, OUTPUT);   // نجعل المنفذ 13 مخرجًا
}

void loop() {
  digitalWrite(LED_BUILTIN, HIGH); // تشغيل (5V)
  delay(1000);                     // انتظر ثانية
  digitalWrite(LED_BUILTIN, LOW);  // إطفاء (0V)
  delay(1000);
}
`),
    ex("serial", "العدّاد على الشاشة التسلسلية", "Serial counter", 1, "Arduino يرسل رسائل للكمبيوتر عبر Serial. افتح «الشاشة التسلسلية» تحت المحرر وشاهد العدّاد يزيد كل نصف ثانية.", [], [], `
// يطبع عدّادًا كل نصف ثانية على الشاشة التسلسلية
int counter = 0;

void setup() {
  Serial.begin(9600);            // سرعة الاتصال 9600 baud
  Serial.println("Hello CircuitVision!");
}

void loop() {
  Serial.print("Count = ");
  Serial.println(counter);
  counter++;
  delay(500);
}
`),
    ex("led", "ليد خارجي مع مقاومة", "External LED", 1, "المنفذ 13 ← الرجل الطويلة لليد (+). الرجل القصيرة ← مقاومة 220Ω ← خط GND. المقاومة تحدّ التيار إلى ≈ 12 mA فلا يحترق الليد.",
      [["led", "L1", "f12", 0, { color: "red" }], ["res", "R1", "i13", 90, { ohm: 220 }]],
      [["uno:13", "bb:j12", "orange"], GND], `
// ليد خارجي على المنفذ 13 عبر مقاومة 220 أوم
const int ledPin = 13;

void setup() {
  pinMode(ledPin, OUTPUT);
}

void loop() {
  digitalWrite(ledPin, HIGH);
  delay(500);
  digitalWrite(ledPin, LOW);
  delay(500);
}
`),
    ex("traffic", "إشارة المرور", "Traffic light", 2, "ثلاثة ليدات على المنافذ 12 و11 و10، لكل ليد مقاومته. الكود ينتقل بين الأحمر والأخضر والأصفر مثل الإشارة الحقيقية.",
      [["led", "LR", "f8", 0, { color: "red" }], ["res", "R1", "i9", 90, { ohm: 220 }], ["led", "LY", "f14", 0, { color: "yellow" }], ["res", "R2", "i15", 90, { ohm: 220 }], ["led", "LG", "f20", 0, { color: "green" }], ["res", "R3", "i21", 90, { ohm: 220 }]],
      [["uno:12", "bb:j8", "red"], ["uno:11", "bb:j14", "yellow"], ["uno:10", "bb:j20", "green"], GND], `
// إشارة مرور: أحمر ← أخضر ← أصفر
const int red = 12;
const int yellow = 11;
const int green = 10;

void setup() {
  pinMode(red, OUTPUT);
  pinMode(yellow, OUTPUT);
  pinMode(green, OUTPUT);
}

void light(int pin, int ms) {
  digitalWrite(red, LOW);
  digitalWrite(yellow, LOW);
  digitalWrite(green, LOW);
  digitalWrite(pin, HIGH);
  delay(ms);
}

void loop() {
  light(red, 3000);
  light(green, 3000);
  light(yellow, 1000);
}
`),
    ex("button", "زر يتحكم في ليد", "Push button", 2, "الزر موصول بين المنفذ 2 و GND، والمقاومة الداخلية INPUT_PULLUP تجعل القراءة HIGH وهو متروك و LOW وهو مضغوط. اضغط الزر على اللوحة أثناء التشغيل.",
      [["btn", "B1", "e20", 0], ["led", "L1", "f10", 0, { color: "yellow" }], ["res", "R1", "i11", 90, { ohm: 220 }]],
      [["uno:2", "bb:j20", "blue"], ["bb:j22", "bb:B-22", "black"], ["uno:13", "bb:j10", "orange"], GND], `
// زر على المنفذ 2 (INPUT_PULLUP) يشغّل ليد المنفذ 13
const int buttonPin = 2;
const int ledPin = 13;

void setup() {
  pinMode(buttonPin, INPUT_PULLUP);
  pinMode(ledPin, OUTPUT);
}

void loop() {
  int state = digitalRead(buttonPin);
  if (state == LOW) {          // LOW = مضغوط
    digitalWrite(ledPin, HIGH);
  } else {
    digitalWrite(ledPin, LOW);
  }
}
`),
    ex("fade", "تدرّج الإضاءة PWM", "Fade (PWM)", 2, "analogWrite على منفذ PWM (عليه ~) يغيّر متوسط الجهد من 0 إلى 5V، فيتدرج الليد بين الإطفاء والإضاءة الكاملة.",
      [["led", "L1", "f12", 0, { color: "blue" }], ["res", "R1", "i13", 90, { ohm: 220 }]],
      [["uno:9", "bb:j12", "blue"], GND], `
// تدرّج إضاءة الليد على المنفذ 9 (PWM)
int brightness = 0;
int step = 5;

void setup() {
  pinMode(9, OUTPUT);
}

void loop() {
  analogWrite(9, brightness);   // من 0 إلى 255
  brightness = brightness + step;
  if (brightness <= 0 || brightness >= 255) {
    step = -step;               // اعكس الاتجاه
  }
  delay(20);
}
`),
    ex("pot", "مقاومة متغيرة تتحكم في الإضاءة", "Potentiometer", 2, "المقاومة المتغيرة مقسّم جهد: طرفاها على 5V و GND والمنزلق على A0. حرّك المؤشر في «لوحة التحكم» وشاهد القراءة 0–1023 والليد يتغير.",
      [["pot", "POT", "f20", 0, { pos: 0.5 }], ["led", "L1", "f10", 0, { color: "red" }], ["res", "R1", "i11", 90, { ohm: 220 }]],
      [["uno:5V", "bb:B+1", "red"], ["uno:GND1", "bb:B-2", "black"], ["bb:j20", "bb:B-20", "black"], ["bb:j22", "bb:B+22", "red"], ["bb:j21", "uno:A0", "yellow"], ["uno:9", "bb:j10", "green"]], `
// قراءة المقاومة المتغيرة على A0 والتحكم في سطوع الليد
void setup() {
  Serial.begin(9600);
  pinMode(9, OUTPUT);
}

void loop() {
  int value = analogRead(A0);          // 0 .. 1023
  int bright = map(value, 0, 1023, 0, 255);
  analogWrite(9, bright);
  float volts = value * 5.0 / 1023.0;
  Serial.print("A0 = ");
  Serial.print(value);
  Serial.print("   V = ");
  Serial.println(volts);
  delay(200);
}
`),
    ex("ldr", "إنارة ليلية بحساس الضوء", "Night light (LDR)", 3, "الحساس LDR مع مقاومة 10kΩ يكوّنان مقسّم جهد على A0: في الظلام تقل القراءة فيضيء الليد. غيّر «ضوء الغرفة» من لوحة التحكم.",
      [["ldr", "LDR", "f19", 0], ["res", "R2", "i21", 90, { ohm: 10000 }], ["led", "L1", "f10", 0, { color: "white" }], ["res", "R1", "i11", 90, { ohm: 220 }]],
      [["uno:5V", "bb:B+1", "red"], ["uno:GND1", "bb:B-2", "black"], ["bb:j19", "bb:B+19", "red"], ["bb:h21", "uno:A0", "yellow"], ["uno:9", "bb:j10", "green"]], `
// إنارة ليلية: يضيء الليد عندما يقل الضوء
const int threshold = 400;

void setup() {
  Serial.begin(9600);
  pinMode(9, OUTPUT);
}

void loop() {
  int light = analogRead(A0);
  Serial.print("Light = ");
  Serial.println(light);
  if (light < threshold) {
    digitalWrite(9, HIGH);   // ظلام → شغّل الإنارة
  } else {
    digitalWrite(9, LOW);
  }
  delay(250);
}
`),
    ex("melody", "لحن بالصفارة", "Buzzer melody", 2, "tone(pin, f) يُخرج موجة مربعة بتردد f على المنفذ فتصدر الصفارة نغمة. شغّل الصوت من زر 🔊 أعلى اللوحة.",
      [["buzz", "BZ", "f14", 0]],
      [["uno:8", "bb:j14", "orange"], ["bb:j17", "bb:B-17", "black"], ["uno:GND1", "bb:B-2", "black"]], `
// لحن قصير على المنفذ 8 (do re mi fa sol la si do)
int notes[] = {262, 294, 330, 349, 392, 440, 494, 523};

void setup() {
  for (int i = 0; i < 8; i++) {
    tone(8, notes[i], 250);
    delay(320);
  }
  noTone(8);
}

void loop() {
  // اللحن يُعزف مرة واحدة في setup
}
`),
    ex("servo", "تحريك محرك سيرفو", "Servo sweep", 3, "سلك السيرفو البني إلى GND، والأحمر إلى 5V، والبرتقالي (الإشارة) إلى المنفذ 9. مكتبة Servo تحرّك الذراع بين 0° و 180°.",
      [["servo", "SV", { x: 150, y: 965 }, 0]],
      [["pt:SV:0", "uno:GND2", "black"], ["pt:SV:1", "uno:5V", "red"], ["pt:SV:2", "uno:9", "orange"]], `
// Sweep: السيرفو يتحرك ذهابًا وإيابًا
#include <Servo.h>

Servo myServo;

void setup() {
  myServo.attach(9);
}

void loop() {
  for (int angle = 0; angle <= 180; angle += 2) {
    myServo.write(angle);
    delay(15);
  }
  for (int angle = 180; angle >= 0; angle -= 2) {
    myServo.write(angle);
    delay(15);
  }
}
`),
    ex("rgb", "ليد RGB بألوان متعددة", "RGB LED", 3, "ليد RGB فيه ثلاثة ليدات بكاثود مشترك (الرجل الأطول إلى GND). نتحكم بكل لون عبر منفذ PWM ومقاومة، فنخلط الألوان.",
      [["rgb", "RGB", "f14", 0], ["res", "R1", "g14", 270, { ohm: 220 }], ["res", "R2", "g16", 270, { ohm: 220 }], ["res", "R3", "g17", 270, { ohm: 220 }]],
      [["uno:11", "bb:a14", "red"], ["uno:10", "bb:a16", "green"], ["uno:9", "bb:a17", "blue"], ["bb:j15", "bb:B-15", "black"], ["uno:GND1", "bb:B-2", "black"]], `
// ليد RGB: R على 11، G على 10، B على 9
void setColor(int r, int g, int b) {
  analogWrite(11, r);
  analogWrite(10, g);
  analogWrite(9, b);
}

void setup() {
  pinMode(9, OUTPUT);
  pinMode(10, OUTPUT);
  pinMode(11, OUTPUT);
}

void loop() {
  setColor(255, 0, 0);     // أحمر
  delay(800);
  setColor(0, 255, 0);     // أخضر
  delay(800);
  setColor(0, 0, 255);     // أزرق
  delay(800);
  setColor(255, 200, 0);   // أصفر
  delay(800);
  setColor(180, 0, 255);   // بنفسجي
  delay(800);
}
`)
  ];
  CV.unoExamples = LIST;
})(typeof window !== "undefined" ? window : globalThis);
