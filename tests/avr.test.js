/* ATmega328P emulator layer (avr-runner.js = avr8js + pin/PWM/Serial plumbing).
   No compiler needed: programs are hand-assembled AVR machine code. */
const path = require("path");
require(path.join(__dirname, "..", "avr-runner.js"));
const A = globalThis.CV.avr;
let fail = 0, checks = 0;
const ok = (c, m) => { checks++; if (!c) { fail++; console.error("✗ " + m); } };

/* bytes → Intel HEX */
function hex(bytes) {
  const rec = (addr, type, data) => { const a = [data.length, addr >> 8, addr & 255, type, ...data]; const s = (256 - (a.reduce((x, y) => x + y, 0) & 255)) & 255; return ":" + [...a, s].map((b) => b.toString(16).padStart(2, "0")).join("").toUpperCase(); };
  return rec(0, 0, bytes) + "\n" + rec(0, 1, []) + "\n";
}
const mk = (bytes, read) => {
  const log = { pins: null, ser: "", errs: [] };
  const r = A.create(hex(bytes), { read: read || (() => ({ v: 0, floating: false })), onPins: (p) => (log.pins = p), onSerial: (s) => (log.ser += s), onError: (m) => log.errs.push(m) });
  return { r, log };
};

/* 1. parseHex + checksum guard */
ok(A.parseHex(hex([0x25, 0x9A])).size === 2, "parseHex size");
let bad = false; try { A.parseHex(":02000000259A00\n"); } catch (e) { bad = true; } ok(bad, "bad checksum rejected");

/* 2. D13 high: SBI DDRB,5 ; SBI PORTB,5 ; RJMP . */
{ const { r, log } = mk([0x25, 0x9A, 0x2D, 0x9A, 0xFF, 0xCF]);
  r.runCycles(20000);
  ok(log.pins && log.pins[13].mode === "OUTPUT" && log.pins[13].out === 1, "D13 OUTPUT high: " + JSON.stringify(log.pins && log.pins[13]));
  ok(log.pins[12].mode === "INPUT", "D12 stays INPUT"); }

/* 3. D13 low (never set PORTB) */
{ const { r, log } = mk([0x25, 0x9A, 0xFF, 0xCF]);
  r.runCycles(20000); ok(log.pins[13].mode === "OUTPUT" && log.pins[13].out === 0, "D13 OUTPUT low"); }

/* 4. fast toggle → ~50 % duty reported as PWM ≈ 128 : SBI DDRB ; loop: SBI PORTB ; CBI PORTB ; RJMP loop */
{ const { r, log } = mk([0x25, 0x9A, 0x2D, 0x9A, 0x2D, 0x98, 0xFD, 0xCF]);
  r.runCycles(160000);
  const p = log.pins[13]; ok(p.pwm !== null && Math.abs(p.pwm - 128) <= 40, "toggling pin → pwm≈128, got " + (p && p.pwm)); }

/* 5. input pin follows the circuit: D2 = PORTD.2 with pull-up (SBI PORTD=0x0B,2 → 0x5A 9A ; stays input) */
{ let v = 5;
  const { r, log } = mk([0x5A, 0x9A, 0xFF, 0xCF], (n) => (n === 2 ? { v, floating: false } : { v: 0, floating: false }));
  r.runCycles(5000); ok(log.pins[2].mode === "INPUT_PULLUP", "D2 INPUT_PULLUP");
  ok(((r.cpu.data[0x29] >> 2) & 1) === 1, "PIND.2 high while circuit gives 5 V");
  v = 0; r.runCycles(5000); ok(((r.cpu.data[0x29] >> 2) & 1) === 0, "PIND.2 low once the circuit pulls it to 0 V"); }

/* 6. clock: 16 MHz → 1 s = 16e6 cycles; loop runs without errors */
{ const { r, log } = mk([0xFF, 0xCF]); r.runCycles(1000000); ok(r.cpu.cycles >= 1000000 && log.errs.length === 0, "cpu runs"); }

/* 7. firmware built by the real avr-gcc (Arduino core 1.8.6, Blink on D13): runs on the emulator and blinks every 500 ms */
{ const fs = require("fs"), hx = fs.readFileSync(path.join(__dirname, "fixtures", "blink.hex"), "utf8");
  const log = { pins: [], errs: [] };
  const r = A.create(hx, { read: () => ({ v: 0, floating: false }), onPins: (p) => log.pins.push(p[13] && p[13].out), onSerial: () => {}, onError: (m) => log.errs.push(m) });
  ok(r.flashBytes > 2000, "blink.hex parsed, " + r.flashBytes + " bytes");
  for (let i = 0; i < 40; i++) r.runCycles(16000000 / 10);   // 4 s in 100 ms slices
  const seq = log.pins.filter((v, i, a) => i === 0 || v !== a[i - 1]);
  ok(log.errs.length === 0, "real firmware runs without a CPU fault");
  ok(seq.length >= 7 && seq.length <= 9, "D13 toggles about every 500 ms over 4 s: " + JSON.stringify(seq)); }

console.log(fail ? fail + " FAILED of " + checks : "avr emulator: " + checks + " checks ok");
process.exit(fail ? 1 : 0);
