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
if (fail) { console.error("arduino workbench: " + fail + " of " + checks + " checks failed"); process.exit(1); }
console.log("arduino workbench: " + EX.length + " examples, " + checks + " checks ✓");
