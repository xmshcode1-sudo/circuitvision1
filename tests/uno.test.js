/* Arduino workbench: every example compiles, every part sits on real holes with no shared hole,
   and the solver gives the physically expected values (LED ≈ 12 mA with 220 Ω, button pulls D2 low, dividers). */
const path = require("path"), R = path.join(__dirname, "..");
["arduino.js", "uno-sim.js", "uno-examples.js"].forEach((f) => require(path.join(R, f)));
const U = globalThis.CV.uno, EX = globalThis.CV.unoExamples;
let fail = 0, checks = 0;
const ok = (c, m) => { checks++; if (!c) { fail++; console.error("✗ " + m); } };
const near = (a, b, tol) => Math.abs(a - b) <= tol;
EX.forEach((ex) => {
  try { U.compile(ex.code); ok(true); } catch (e) { ok(false, ex.id + ": " + e.message); }
  const lay = { parts: JSON.parse(JSON.stringify(ex.parts)), wires: ex.wires }, m = U.build(lay);
  lay.parts.forEach((p) => ok(m.legs[p.id], ex.id + ": part " + p.id + " off the board"));
  ok(m.clash.length === 0, ex.id + ": two things in one hole " + JSON.stringify(m.clash));
  ex.wires.forEach((w) => ok(U.posOf(w.a, lay) && U.posOf(w.b, lay), ex.id + ": wire " + w.id + " has a bad end"));
});
const get = (id) => { const ex = EX.find((e) => e.id === id); const lay = { parts: JSON.parse(JSON.stringify(ex.parts)), wires: ex.wires }; return { lay, m: U.build(lay) }; };
const HI = { mode: "OUTPUT", out: 1, pwm: null };
{ const { lay, m } = get("led"); const s = U.solve(m, lay, { 13: HI }); ok(near(s.parts.L1.I, 0.0117, 0.001), "led: I = " + s.parts.L1.I);
  const s0 = U.solve(m, lay, { 13: { mode: "OUTPUT", out: 0 } }); ok(s0.parts.L1.I === 0, "led: off when LOW"); }
{ const { lay, m } = get("button"); const pins = { 2: { mode: "INPUT_PULLUP" } };
  ok(U.solve(m, lay, pins).V("D2") > 4.9, "button: D2 high when released");
  lay.parts.find((p) => p.type === "btn").props.pressed = true; ok(U.solve(m, lay, pins).V("D2") < 0.1, "button: D2 low when pressed"); }
{ const { lay, m } = get("pot"); [0, 0.5, 1].forEach((pos) => { lay.parts.find((p) => p.type === "pot").props.pos = pos; ok(near(U.solve(m, lay, {}).V("D14"), 5 * pos, 0.02), "pot: A0 at " + pos); }); }
{ const { lay, m } = get("ldr"); const bright = U.solve(m, lay, {}, { light: 90 }).V("D14"), dark = U.solve(m, lay, {}, { light: 10 }).V("D14");
  ok(bright > 3.5 && dark < 1, "ldr: bright " + bright + " dark " + dark); }
{ const { lay, m } = get("servo"); const s = U.solve(m, lay, { 9: { mode: "OUTPUT", servo: 45 } }); ok(s.parts.SV.powered && s.parts.SV.angle === 45, "servo follows pin 9"); }
{ const lay = { parts: [{ type: "led", id: "X", at: "f5", rot: 0, props: { color: "red" } }], wires: [{ id: "a", a: "uno:5V", b: "bb:j5" }, { id: "b", a: "bb:j6", b: "uno:GND1" }] };
  ok(U.solve(U.build(lay), lay, {}).parts.X.burn, "LED straight on 5V burns"); }
{ const lay = { parts: [], wires: [{ id: "a", a: "uno:5V", b: "uno:GNDt" }] }; ok(U.solve(U.build(lay), lay, {}).short === "5V", "5V–GND short is caught"); }
try { U.compile("void setup() {\n  pinMode(13, OUTPUT)\n}\nvoid loop() {}"); ok(false, "missing ; not caught"); } catch (e) { ok(e.line === 2, "missing ; on line " + e.line); }
try { U.compile("#include <Wire.h>\nvoid setup(){}\nvoid loop(){}"); ok(false, "unsupported library accepted"); } catch (e) { ok(/Wire/.test(e.message), "library message"); }
/* sketches that students write: the printed output must equal what a real Uno prints */
const CASES = [
  ["println(x, 2) is decimals, not BIN", "void setup(){Serial.begin(9600);Serial.println(3.14159, 2);Serial.println(10, BIN);Serial.println(255, HEX);}void loop(){}", "3.14\n1010\nFF"],
  ["integer division", "void setup(){Serial.begin(9600);int a=7,b=2;Serial.println(7/2);Serial.println(a/b);float f=a/b;Serial.println(f);Serial.println(7.0/2);Serial.println((float)a/b);Serial.println(a*3/b);}void loop(){}", "3\n3\n3.00\n3.50\n3.50\n10"],
  ["value*100/1023 style", "void setup(){Serial.begin(9600);int v=1000;Serial.println(v*5/1023);Serial.println(v*5.0/1023);Serial.println(analogRead(A0)*5/1023);}void loop(){}", "4\n4.89\n0"],
  ["#define constant division", "#define N 10\nvoid setup(){Serial.begin(9600);Serial.println(N/4);}void loop(){}", "2"],
  ["2-D array", "int g[2][3]={{1,2,3},{4,5,6}};void setup(){Serial.begin(9600);Serial.println(g[1][2]);int h[2][2];h[1][1]=9;Serial.println(h[1][1]);}void loop(){}", "6\n9"],
  ["char array", "char w[]=\"abc\";void setup(){Serial.begin(9600);Serial.println(w);}void loop(){}", "abc"],
  ["macro with argument", "#define SQ(x) ((x)*(x))\nvoid setup(){Serial.begin(9600);Serial.println(SQ(3));}void loop(){}", "9"],
  ["F() and String.length()", "void setup(){Serial.begin(9600);Serial.println(F(\"hi\"));String s=\"abcd\";Serial.println(s.length());}void loop(){}", "hi\n4"],
  ["char values", "void setup(){Serial.begin(9600);char c='A';Serial.println(c);Serial.println('B');Serial.println(c+1);if(c=='A')Serial.println(\"yes\");Serial.println('7'-'0');}void loop(){}", "A\nB\n66\nyes\n7"],
  ["serial input echo", "void setup(){Serial.begin(9600);}void loop(){if(Serial.available()>0){int n=Serial.parseInt();Serial.println(n*2);}}", "42\n", "21"],
  ["serial read chars", "void setup(){Serial.begin(9600);}void loop(){while(Serial.available()){char c=Serial.read();if(c=='a')Serial.println(\"A!\");}}", "A!\n", "xa\n"]
];
(async () => {
  for (const [name, code, want, input] of CASES) {
    let out = "", err = null;
    try {
      const r = U.run(code, { onPins() {}, onSerial(t) { out += t || ""; }, read() { return { v: 0, floating: false }; } });
      if (input) r.input(input);
      await new Promise((res) => setTimeout(res, 120)); r.stop();
      const d = await r.done; if (d.error) err = d.error;
    } catch (e) { err = e.message; }
    ok(!err && out.trim() === want.trim(), "sketch «" + name + "»: " + (err || JSON.stringify(out)) + " ≠ " + JSON.stringify(want));
  }
  if (fail) { console.error("arduino workbench: " + fail + " of " + checks + " checks failed"); process.exit(1); }
  console.log("arduino workbench: " + EX.length + " examples, " + CASES.length + " student sketches, " + checks + " checks ✓");
})();
