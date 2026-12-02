/* POST /compile  { code }  (Authorization: Bearer <Supabase access token>)  ->  { ok, hex, size, log }  or  { ok:false, errors }
   GET  /health */
const http = require("http"), fs = require("fs"), path = require("path"), os = require("os"), cp = require("child_process");
const SB_URL = process.env.SUPABASE_URL || "https://lftrvtaopymlqgdcsjdv.supabase.co";
const SB_ANON = process.env.SUPABASE_ANON_KEY || "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxmdHJ2dGFvcHltbHFnZGNzamR2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTQ0ODExOTIsImV4cCI6MjExMDA1NzE5Mn0.LCYboIYos-PD8hMEhQUnQ3lXTEE9sUw0pWnFpshePpQ";
const ORIGINS = (process.env.ALLOW_ORIGINS || "https://circuitvision1.vercel.app").split(",");
const ROOT = "/opt/arduino", CORE = ROOT + "/core/cores/arduino", VARIANT = ROOT + "/core/variants/standard";
const MAX_CODE = 60000;
const HEADERS = ["Arduino.h", "WString.h", "avr/pgmspace.h", "avr/io.h", "avr/interrupt.h", "avr/wdt.h", "avr/sleep.h", "avr/eeprom.h", "avr/power.h", "util/delay.h", "util/atomic.h", "math.h", "stdlib.h", "string.h", "stdio.h", "stdint.h", "stdbool.h", "ctype.h", "limits.h", "float.h"];

/* libraries: header name -> source dirs */
const LIBS = { "Servo.h": ["libs-Servo/src", "libs-Servo/src/avr"], "LiquidCrystal.h": ["libs-LiquidCrystal/src"], "Stepper.h": ["libs-Stepper/src"],
  "SPI.h": ["core/libraries/SPI/src"], "Wire.h": ["core/libraries/Wire/src", "core/libraries/Wire/src/utility"], "EEPROM.h": ["core/libraries/EEPROM/src"],
  "SoftwareSerial.h": ["core/libraries/SoftwareSerial/src"], "DHT.h": ["libs-DHT"], "Adafruit_Sensor.h": ["libs-Adafruit_Sensor"],
  "Adafruit_BusIO_Register.h": ["libs-Adafruit_BusIO"], "Adafruit_GFX.h": ["libs-Adafruit_GFX"], "Adafruit_SSD1306.h": ["libs-Adafruit_SSD1306"], "Keypad.h": ["libs-Keypad/src"] };
const DEPS = { "DHT.h": ["Adafruit_Sensor.h"], "Adafruit_GFX.h": ["Adafruit_BusIO_Register.h", "SPI.h", "Wire.h"], "Adafruit_SSD1306.h": ["Adafruit_GFX.h"], "Adafruit_BusIO_Register.h": ["SPI.h", "Wire.h"] };

const CFLAGS = ["-g", "-Os", "-w", "-ffunction-sections", "-fdata-sections", "-mmcu=atmega328p", "-DF_CPU=16000000L", "-DARDUINO=10819", "-DARDUINO_AVR_UNO", "-DARDUINO_ARCH_AVR", "-I" + CORE, "-I" + VARIANT];
const CXXFLAGS = CFLAGS.concat(["-std=gnu++11", "-fpermissive", "-fno-exceptions", "-fno-threadsafe-statics", "-Wno-error=narrowing"]);
function run(cmd, args, cwd, ms) { return new Promise((res) => { cp.execFile(cmd, args, { cwd, timeout: ms || 25000, maxBuffer: 4e6 }, (e, so, se) => res({ code: e ? (e.code || 1) : 0, out: String(so || ""), err: String(se || ""), killed: !!(e && e.killed) })); }); }

/* only whitelisted <...> includes; "..." includes, absolute paths and asm tricks are refused */
function check(code) {
  const bad = [];
  code.split("\n").forEach((l, i) => {
    const m = /^\s*#\s*include\s*([<"])\s*([^>"]+)[>"]/.exec(l);
    if (/^\s*#\s*(include|include_next|import)\b/.test(l)) {
      if (!m || m[1] === '"' && !/^[\w.\/-]+$/.test(m[2])) bad.push("سطر " + (i + 1) + ": include غير مسموح");
      else if (!HEADERS.includes(m[2]) && !LIBS[m[2]]) bad.push("سطر " + (i + 1) + ": المكتبة <" + m[2] + "> غير متوفرة في المحاكي");
    }
    if (/__has_include|\.incbin|\.include|#\s*pragma\s+GCC\s+(plugin|system)/.test(l)) bad.push("سطر " + (i + 1) + ": تعليمة غير مسموحة");
  });
  return bad;
}
/* Arduino-style preprocessing: header + auto prototypes for top-level functions */
function toCpp(code) {
  const protos = [], re = /^(?:[A-Za-z_][\w:<>\s\*&]*?\s+[\*&]?)([A-Za-z_]\w*)\s*\(([^;{)]*)\)\s*\{/gm; let m;
  const stripped = code.replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, (s) => s.replace(/[^\n]/g, " "));
  while ((m = re.exec(stripped))) {
    const head = m[0].replace(/\{$/, "").trim();
    if (/^(if|for|while|switch|else|return|do|struct|class|enum|typedef|namespace)\b/.test(head)) continue;
    if (m.index > 0 && /[^\n]/.test(stripped.slice(stripped.lastIndexOf("\n", m.index - 1) + 1, m.index))) continue;
    // only brace depth 0
    const before = stripped.slice(0, m.index); if ((before.match(/\{/g) || []).length !== (before.match(/\}/g) || []).length) continue;
    protos.push(head + ";");
  }
  const firstCode = (() => { const mm = /^(?!\s*(#|\/\/|$))/m.exec(stripped); return 0; })();
  const incs = code.split("\n").filter((l) => /^\s*#/.test(l) && !/^\s*#\s*define/.test(l)).length; // keep order simple: prototypes after all #include lines
  const lines = code.split("\n"); let last = -1; lines.forEach((l, i) => { if (/^\s*#\s*include/.test(l)) last = i; });
  lines.splice(last + 1, 0, protos.join("\n"));
  return "#include <Arduino.h>\n#line 1 \"sketch.ino\"\n" + lines.join("\n") + "\n";
}
function neededLibs(code) {
  const set = new Set(); (function add(h) { if (set.has(h) || !LIBS[h]) return; set.add(h); (DEPS[h] || []).forEach(add); })("__");
  const re = /^\s*#\s*include\s*[<"]([^>"]+)[>"]/gm; let m; (function walk(h) { if (!LIBS[h] || set.has(h)) return; set.add(h); (DEPS[h] || []).forEach(walk); })("");
  while ((m = re.exec(code))) (function walk(h) { if (!LIBS[h] || set.has(h)) return; set.add(h); (DEPS[h] || []).forEach(walk); })(m[1]);
  return [...set];
}
const srcs = (dir) => (fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => /\.(c|cpp|S)$/.test(f)).map((f) => path.join(dir, f)) : []);
/* core + library objects are built once and cached (the first request after a cold start is slower) */
const CACHE = path.join(os.tmpdir(), "cv-cache"); fs.mkdirSync(CACHE, { recursive: true });
async function obj(src, flags, extraInc) {
  const out = path.join(CACHE, src.replace(/[\/.]/g, "_") + ".o"); if (fs.existsSync(out)) return out;
  const cc = /\.c$/.test(src) ? "avr-gcc" : /\.S$/.test(src) ? "avr-gcc" : "avr-g++";
  const r = await run(cc, ["-c"].concat(/\.S$/.test(src) ? ["-x", "assembler-with-cpp"] : [], flags, extraInc, [src, "-o", out + ".tmp"]), CACHE, 60000);
  if (r.code) throw new Error(r.err || r.out); fs.renameSync(out + ".tmp", out); return out;
}
async function compile(code) {
  const libs = neededLibs(code), dir = fs.mkdtempSync(path.join(os.tmpdir(), "sk-"));
  try {
    const inc = []; libs.forEach((h) => LIBS[h].forEach((d) => inc.push("-I" + path.join(ROOT, d))));
    fs.writeFileSync(path.join(dir, "sketch.cpp"), toCpp(code));
    const objs = [];
    const so = await run("avr-g++", ["-c"].concat(CXXFLAGS, inc, ["sketch.cpp", "-o", "sketch.o"]), dir);
    if (so.code) return { ok: false, errors: so.err.replace(new RegExp(dir.replace(/[\/]/g, "\\/"), "g"), "").slice(0, 6000) || "فشل الترجمة" };
    objs.push(path.join(dir, "sketch.o"));
    const core = srcs(CORE); for (const f of core) objs.push(await obj(f, /\.c$|\.S$/.test(f) ? CFLAGS : CXXFLAGS, []));
    for (const h of libs) for (const d of LIBS[h]) for (const f of srcs(path.join(ROOT, d))) if (!/examples/.test(f)) objs.push(await obj(f, CXXFLAGS, inc));
    const lk = await run("avr-gcc", ["-Os", "-mmcu=atmega328p", "-Wl,--gc-sections", "-o", "sketch.elf"].concat(objs, ["-lm"]), dir);
    if (lk.code) return { ok: false, errors: lk.err.replace(new RegExp(dir.replace(/[\/]/g, "\\/"), "g"), "").slice(0, 6000) };
    const oc = await run("avr-objcopy", ["-O", "ihex", "-R", ".eeprom", "sketch.elf", "sketch.hex"], dir);
    if (oc.code) return { ok: false, errors: oc.err };
    const sz = await run("avr-size", ["-A", "sketch.elf"], dir), nums = (n) => { const m = new RegExp("^\\." + n + "\\s+(\\d+)", "m").exec(sz.out); return m ? +m[1] : 0; };
    return { ok: true, hex: fs.readFileSync(path.join(dir, "sketch.hex"), "utf8"), flash: nums("text") + nums("data"), ram: nums("data") + nums("bss"), libs };
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
}
async function authed(req) {
  const m = /^Bearer\s+(.+)$/i.exec(req.headers.authorization || ""); if (!m) return false;
  try { const r = await fetch(SB_URL + "/auth/v1/user", { headers: { apikey: SB_ANON, Authorization: "Bearer " + m[1] }, signal: AbortSignal.timeout(6000) }); return r.ok; } catch (e) { return false; }
}
let busy = 0;
http.createServer(async (req, res) => {
  const o = req.headers.origin, cors = { "Access-Control-Allow-Origin": ORIGINS.includes(o) ? o : ORIGINS[0], "Access-Control-Allow-Headers": "authorization,content-type", "Access-Control-Allow-Methods": "POST,GET,OPTIONS", Vary: "Origin" };
  const send = (c, b) => { res.writeHead(c, Object.assign({ "Content-Type": "application/json" }, cors)); res.end(JSON.stringify(b)); };
  if (req.method === "OPTIONS") return send(204, {});
  const url = (req.url || "").split("?")[0];
  if (url === "/health" || url === "/api/health") {
    const v = await run("avr-gcc", ["--version"], "/"); return send(200, { ok: !v.code, gcc: v.out.split("\n")[0], core: fs.existsSync(CORE) });
  }
  if (url === "/selftest") {   // fixed sketches only: proves the toolchain end to end without a login
    const t0 = Date.now(), out = {};
    const T = { blink: "void setup(){ pinMode(13, OUTPUT); }\nvoid loop(){ digitalWrite(13, HIGH); delay(500); digitalWrite(13, LOW); delay(500); }",
      serial: "void setup(){ Serial.begin(9600); Serial.println(\"Hello\"); }\nvoid loop(){ int v = analogRead(A0); Serial.println(v); delay(100); }",
      servo: "#include <Servo.h>\nServo s;\nvoid setup(){ s.attach(9); s.write(90); }\nvoid loop(){}" };
    for (const k of Object.keys(T)) { try { const r = await compile(T[k]); out[k] = r.ok ? { ok: true, flash: r.flash, ram: r.ram, hex: r.hex } : r; } catch (e) { out[k] = { ok: false, errors: String(e.message || e).slice(0, 1500) }; } }
    return send(200, { ms: Date.now() - t0, out });
  }
  if (req.method !== "POST" || !/\/compile$/.test(url)) return send(404, { ok: false, errors: "not found" });
  if (!(await authed(req))) return send(401, { ok: false, errors: "سجّل الدخول أولاً." });
  let body = ""; req.on("data", (c) => { body += c; if (body.length > MAX_CODE * 2) req.destroy(); });
  req.on("end", async () => {
    let code; try { code = String(JSON.parse(body).code || ""); } catch (e) { return send(400, { ok: false, errors: "طلب غير صالح" }); }
    if (!code.trim()) return send(400, { ok: false, errors: "الكود فارغ" });
    if (code.length > MAX_CODE) return send(413, { ok: false, errors: "الكود طويل جداً" });
    const bad = check(code); if (bad.length) return send(200, { ok: false, errors: bad.join("\n") });
    if (busy >= 3) return send(429, { ok: false, errors: "الخادم مشغول، أعد المحاولة." });
    busy++; try { send(200, await compile(code)); } catch (e) { send(200, { ok: false, errors: String(e.message || e).slice(0, 4000) }); } finally { busy--; }
  });
}).listen(+process.env.PORT || 80);
