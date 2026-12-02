/* CircuitVision — runs a compiled Arduino Uno program (Intel HEX) on an emulated ATmega328P @ 16 MHz.
   The chip is avr8js; this file connects it to the workbench:
     pins   ← port registers and what the pin does over time (level, PWM duty, tone frequency, servo pulses)
     inputs → the circuit solver's voltages (digital pins, analog A0–A5 for the ADC)
     Serial ↔ USART0, I²C (Wire) and SPI are present for the part models.
   Pin numbers follow the Uno: 0–7 = PORTD, 8–13 = PORTB, 14–19 (A0–A5) = PORTC. */
import { CPU, AVRIOPort, AVRTimer, AVRUSART, AVRADC, AVRSPI, AVRTWI, AVREEPROM, EEPROMMemoryBackend, avrInstruction,
  portBConfig, portCConfig, portDConfig, timer0Config, timer1Config, timer2Config, usart0Config, adcConfig, spiConfig, twiConfig, PinState } from "avr8js";

var HZ = 16000000, FLASH = 0x8000;

/* Intel HEX → flash image */
function parseHex(text) {
  var bytes = new Uint8Array(FLASH).fill(0xFF), upper = 0, used = 0;
  String(text).split(/\r?\n/).forEach(function (line, n) {
    line = line.trim(); if (!line) return;
    if (line[0] !== ":") throw new Error("ملف hex غير صالح (السطر " + (n + 1) + ")");
    var len = parseInt(line.substr(1, 2), 16), addr = parseInt(line.substr(3, 4), 16), type = parseInt(line.substr(7, 2), 16), sum = 0;
    for (var i = 1; i < line.length - 1; i += 2) sum = (sum + parseInt(line.substr(i, 2), 16)) & 255;
    if (sum !== 0) throw new Error("ملف hex تالف: مجموع التحقق خاطئ في السطر " + (n + 1));
    if (type === 0) {
      for (var k = 0; k < len; k++) { var a = upper + addr + k; if (a >= FLASH) throw new Error("البرنامج أكبر من ذاكرة Uno (32 KB)."); bytes[a] = parseInt(line.substr(9 + k * 2, 2), 16); used = Math.max(used, a + 1); }
    } else if (type === 4) upper = parseInt(line.substr(9, 4), 16) << 16;
    else if (type === 2) upper = parseInt(line.substr(9, 4), 16) << 4;
  });
  return { bytes: bytes, size: used };
}

function pinPort(n) { return n <= 7 ? ["D", n] : n <= 13 ? ["B", n - 8] : ["C", n - 14]; }

/* hooks: onPins(pins), onSerial(text), onBegin(baud), read(pin) → { v, floating }, onTx(), onRx(), onError(msg) */
function create(hex, hooks) {
  var img = parseHex(hex), cpu = new CPU(new Uint16Array(img.bytes.buffer));
  var ports = { B: new AVRIOPort(cpu, portBConfig), C: new AVRIOPort(cpu, portCConfig), D: new AVRIOPort(cpu, portDConfig) };
  new AVRTimer(cpu, timer0Config); new AVRTimer(cpu, timer1Config); new AVRTimer(cpu, timer2Config);
  var usart = new AVRUSART(cpu, usart0Config, HZ), adc = new AVRADC(cpu, adcConfig), spi = new AVRSPI(cpu, spiConfig, HZ), twi = new AVRTWI(cpu, twiConfig, HZ);
  new AVREEPROM(cpu, new EEPROMMemoryBackend(1024));

  /* per-pin history: levels, edges and pulse widths in CPU cycles */
  var pin = [], i;
  for (i = 0; i < 20; i++) pin.push({ st: PinState.Input, level: false, edge: 0, high: 0, toggles: 0, rise: -1, period: 0, width: 0, servoAt: -1e12, servoW: 0, ext: false });
  function seen(n, st) {
    var p = pin[n], now = cpu.cycles, lv = st === PinState.High;
    if (p.level) p.high += now - p.edge;
    p.edge = now;
    if (lv !== p.level) {
      p.toggles++;
      if (lv) { p.period = p.rise >= 0 ? now - p.rise : 0; p.rise = now; }
      else if (p.rise >= 0) {
        p.width = now - p.rise;
        if (p.period > 0.012 * HZ && p.period < 0.03 * HZ && p.width > 0.0004 * HZ && p.width < 0.0026 * HZ) { p.servoAt = now; p.servoW = p.width; }
      }
    }
    p.level = lv; p.st = st;
  }
  Object.keys(ports).forEach(function (k) {
    var base = k === "D" ? 0 : k === "B" ? 8 : 14, count = k === "D" ? 8 : k === "B" ? 6 : 6;
    ports[k].addListener(function () { for (var b = 0; b < count; b++) { var st = ports[k].pinState(b); if (st !== pin[base + b].st) seen(base + b, st); } });
  });

  var sendBuf = "", rxq = [], lastBaud = 0, lastJson = "", frameStart = 0;
  usart.onByteTransmit = function (b) { sendBuf += String.fromCharCode(b); if (hooks.onTx) hooks.onTx(); };
  usart.onConfigurationChange = function () { var b = usart.baudRate; if (b && b !== lastBaud) { lastBaud = b; if (hooks.onBegin) hooks.onBegin(b); } };

  function applyInputs() {
    for (var n = 0; n < 20; n++) {
      var p = pin[n]; if (p.st !== PinState.Input && p.st !== PinState.InputPullUp) continue;
      var r = hooks.read(n), lv;
      if (!r || r.floating) { if (Math.random() < 0.04) p.ext = !p.ext; lv = p.ext; }
      else lv = r.v >= 3 ? true : r.v <= 1.5 ? false : p.ext;
      p.ext = lv; var pr = pinPort(n); ports[pr[0]].setPin(pr[1], lv);
    }
    for (var c = 0; c < 6; c++) { var a = hooks.read(14 + c); adc.channelValues[c] = !a || a.floating ? 1.4 + Math.random() * 0.5 : a.v; }
    while (rxq.length && usart.writeByte(rxq[0])) { rxq.shift(); if (hooks.onRx) hooks.onRx(); }
  }
  function flush() {
    var now = cpu.cycles, total = Math.max(1, now - frameStart), out = {};
    for (var n = 0; n < 20; n++) {
      var p = pin[n]; if (p.level) p.high += now - p.edge; p.edge = now;
      var duty = p.high / total, o;
      if (p.st === PinState.InputPullUp) o = { mode: "INPUT_PULLUP", out: 1 };
      else if (p.st === PinState.Input) o = { mode: "INPUT", out: 0 };
      else {
        o = { mode: "OUTPUT", out: p.level ? 1 : 0, pwm: null, tone: null, servo: null };
        if (now - p.servoAt < 0.06 * HZ) o.servo = Math.max(0, Math.min(180, Math.round(((p.servoW / HZ * 1000) - 0.544) / (2.4 - 0.544) * 180)));
        else if (p.toggles >= 2) {
          var freq = p.toggles / 2 / (total / HZ);
          o.pwm = Math.round(duty * 255); o.out = duty > 0.5 ? 1 : 0;
          if (freq > 30 && freq < 20000) o.tone = Math.round(freq);
        }
      }
      out[n] = o; p.high = 0; p.toggles = 0;
    }
    frameStart = now;
    var j = JSON.stringify(out); if (j !== lastJson) { lastJson = j; hooks.onPins(out); }
    if (sendBuf) { var s = sendBuf; sendBuf = ""; hooks.onSerial(s); }
  }

  var timer = null, last = 0, simCycles = 0, wall = 0;
  function step() {
    var now = performance.now(), dt = Math.min(now - last, 50); last = now;
    applyInputs();
    var target = cpu.cycles + dt * HZ / 1000;
    try { while (cpu.cycles < target) { avrInstruction(cpu); cpu.tick(); } }
    catch (e) { stop(); hooks.onError("توقف المعالج: " + (e && e.message || e)); return; }
    simCycles += dt * HZ / 1000; wall += now - (now - dt);
    flush();
  }
  function start() { if (timer) return; last = performance.now(); frameStart = cpu.cycles; timer = setInterval(step, 16); }
  function stop() { if (timer) { clearInterval(timer); timer = null; } }
  return {
    start: start, stop: stop, step: step, cpu: cpu, ports: ports, usart: usart, adc: adc, spi: spi, twi: twi, flashBytes: img.size,
    serialIn: function (text) { for (var k = 0; k < text.length; k++) rxq.push(text.charCodeAt(k) & 255); },
    running: function () { return !!timer; },
    /* run a fixed number of CPU cycles synchronously (tests) */
    runCycles: function (n) { applyInputs(); var t = cpu.cycles + n; while (cpu.cycles < t) { avrInstruction(cpu); cpu.tick(); } flush(); }
  };
}

globalThis.CV = globalThis.CV || {};
globalThis.CV.avr = { create: create, parseHex: parseHex, HZ: HZ };
