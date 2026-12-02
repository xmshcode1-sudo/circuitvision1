/* CircuitVision — Arduino Uno + breadboard workbench: geometry, netlist, DC solver and sketch runtime.
   Pure logic (no DOM), so it also runs in node for the tests.
   Coordinates are SVG units; one hole pitch (2.54 mm) = P = 20.
   Endpoint keys: "bb:a12" (breadboard hole), "bb:B-7" (rail hole), "uno:13" / "uno:A0" / "uno:5V" (Uno header), "pt:<partId>:<leg>" (free part terminal).
   The sketch is translated by CV.arduino.translate (arduino.js) and run here against the full Uno pin set (D0–D13, A0–A5). */
(function (root) {
  "use strict";
  var CV = root.CV = root.CV || {};
  var P = 20;

  /* ---------------- breadboard (half+, 30 columns, 400 tie points) ---------------- */
  var BB = { x: 20, y: 30, cols: 30, w: 32 * P, h: 19.5 * P };
  var ROWS = "abcdefghij".split("");
  var ROWY = { a: 4, b: 5, c: 6, d: 7, e: 8, f: 11, g: 12, h: 13, i: 14, j: 15 };
  var RAILS = ["T-", "T+", "B+", "B-"], RAILY = { "T-": 1, "T+": 2, "B+": 17, "B-": 18 };
  function colX(c) { return BB.x + (c + 0.5) * P; }
  function railHas(c) { return c % 6 !== 0; }
  var HOLES = {}, POS = {}, TERMS = [];
  function pk(x, y) { return Math.round(x) + "," + Math.round(y); }
  for (var c = 1; c <= BB.cols; c++) {
    ROWS.forEach(function (r) {
      var h = { key: "bb:" + r + c, id: r + c, x: colX(c), y: BB.y + ROWY[r] * P, net: "bb." + (ROWY[r] < 10 ? "U" : "L") + c, col: c, row: r };
      HOLES[h.id] = h; POS[pk(h.x, h.y)] = h; TERMS.push(h);
    });
    if (railHas(c)) RAILS.forEach(function (r) {
      var h = { key: "bb:" + r + c, id: r + c, x: colX(c), y: BB.y + RAILY[r] * P, net: "bb." + r, col: c, row: r, rail: true };
      HOLES[h.id] = h; POS[pk(h.x, h.y)] = h; TERMS.push(h);
    });
  }

  /* ---------------- Arduino Uno R3 (68.6 × 53.3 mm ≈ 27 × 21 pitches) ---------------- */
  var UNO = { x: 3.5 * P, y: BB.y + BB.h + 3 * P, w: 27 * P, h: 21 * P };
  var W = 34 * P, H = UNO.y + UNO.h + 6 * P;
  var PWM = { 3: 1, 5: 1, 6: 1, 9: 1, 10: 1, 11: 1 };
  var UNO_PINS = {}, UNO_LIST = [];
  function unoPin(id, label, x, y, net, side) {
    var p = { key: "uno:" + id, id: id, label: label, x: UNO.x + x * P, y: UNO.y + y * P, net: net, side: side };
    UNO_PINS[id] = p; UNO_LIST.push(p); TERMS.push(p);
  }
  ["SCL", "SDA", "AREF", "GNDt", "13", "12", "11", "10", "9", "8"].forEach(function (id, i) {
    var net = id === "SCL" ? "D19" : id === "SDA" ? "D18" : id === "AREF" ? "AREF" : id === "GNDt" ? "GND" : "D" + id;
    unoPin(id, id === "GNDt" ? "GND" : (PWM[id] ? "~" : "") + id, 8.4 + i, 1.1, net, "top");
  });
  ["7", "6", "5", "4", "3", "2", "1", "0"].forEach(function (id, i) {
    unoPin(id, (PWM[id] ? "~" : "") + id + (id === "1" ? " TX→" : id === "0" ? " RX←" : ""), 19.0 + i, 1.1, "D" + id, "top");
  });
  ["IOREF", "RESET", "3V3", "5V", "GND1", "GND2", "VIN"].forEach(function (id, i) {
    var net = id === "IOREF" ? "5V" : /^GND/.test(id) ? "GND" : id;
    unoPin(id, /^GND/.test(id) ? "GND" : id === "3V3" ? "3.3V" : id, 10.8 + i, 19.9, net, "bottom");
  });
  ["A0", "A1", "A2", "A3", "A4", "A5"].forEach(function (id, i) { unoPin(id, id, 19.6 + i, 19.9, "D" + (14 + i), "bottom"); });

  /* ---------------- parts ---------------- */
  var LEDC = { red: { vf: 1.9, rgb: [255, 50, 40], ar: "أحمر" }, yellow: { vf: 2.0, rgb: [255, 205, 40], ar: "أصفر" }, green: { vf: 2.1, rgb: [60, 230, 90], ar: "أخضر" }, blue: { vf: 2.9, rgb: [60, 130, 255], ar: "أزرق" }, white: { vf: 3.0, rgb: [240, 245, 255], ar: "أبيض" } };
  var TYPES = {
    led: { ar: "LED", legs: [[0, 0, "الأنود + (الرجل الطويلة)"], [1, 0, "الكاثود − (الرجل القصيرة)"]], props: { color: "red" } },
    res: { ar: "مقاومة", legs: [[0, 0, "طرف 1"], [4, 0, "طرف 2"]], props: { ohm: 220 } },
    btn: { ar: "زر ضغط", legs: [[0, 0, "1"], [2, 0, "2"], [0, 3, "1"], [2, 3, "2"]], props: {} },
    pot: { ar: "مقاومة متغيرة 10kΩ", legs: [[0, 0, "طرف 1"], [1, 0, "المنزلق (الأوسط)"], [2, 0, "طرف 3"]], props: { pos: 0.5 } },
    ldr: { ar: "حساس ضوء LDR", legs: [[0, 0, "طرف 1"], [2, 0, "طرف 2"]], props: {} },
    buzz: { ar: "صفارة Buzzer", legs: [[0, 0, "+"], [3, 0, "−"]], props: {} },
    rgb: { ar: "LED ثلاثي RGB", legs: [[0, 0, "R"], [1, 0, "− مشترك (الأطول)"], [2, 0, "G"], [3, 0, "B"]], props: {} },
    servo: { ar: "سيرفو SG90", free: true, legs: [[0, 0, "GND (بني)"], [1, 0, "5V (أحمر)"], [2, 0, "إشارة (برتقالي)"]], props: {} }
  };
  var RES_VALUES = [100, 220, 330, 470, 1000, 2200, 4700, 10000, 47000, 100000];

  function rot(dx, dy, r) {
    r = ((r || 0) % 360 + 360) % 360;
    if (r === 90) return [-dy, dx];
    if (r === 180) return [-dx, -dy];
    if (r === 270) return [dy, -dx];
    return [dx, dy];
  }
  /* leg positions of a part placed at anchor (x, y) */
  function legXY(type, ax, ay, r) {
    return TYPES[type].legs.map(function (l) { var d = rot(l[0], l[1], r); return [ax + d[0] * P, ay + d[1] * P]; });
  }
  function anchorXY(part) {
    if (TYPES[part.type].free) return [part.at.x, part.at.y];
    var h = HOLES[part.at]; return h ? [h.x, h.y] : null;
  }
  /* endpoint keys of a part's legs, or null if a leg is off the breadboard */
  function legKeys(part) {
    var a = anchorXY(part); if (!a) return null;
    if (TYPES[part.type].free) return TYPES[part.type].legs.map(function (l, i) { return "pt:" + part.id + ":" + i; });
    var out = [];
    var xy = legXY(part.type, a[0], a[1], part.rot);
    for (var i = 0; i < xy.length; i++) { var h = POS[pk(xy[i][0], xy[i][1])]; if (!h) return null; out.push(h.key); }
    return out;
  }
  function posOf(key, layout) {
    if (key.slice(0, 3) === "bb:") { var h = HOLES[key.slice(3)]; return h ? [h.x, h.y] : null; }
    if (key.slice(0, 4) === "uno:") { var u = UNO_PINS[key.slice(4)]; return u ? [u.x, u.y] : null; }
    var m = /^pt:([^:]+):(\d+)$/.exec(key); if (!m || !layout) return null;
    var part = layout.parts.filter(function (p) { return p.id === m[1]; })[0]; if (!part) return null;
    var a = anchorXY(part); return legXY(part.type, a[0], a[1], part.rot)[+m[2]];
  }
  function netOf(key) {
    if (key.slice(0, 3) === "bb:") { var h = HOLES[key.slice(3)]; return h ? h.net : null; }
    if (key.slice(0, 4) === "uno:") { var u = UNO_PINS[key.slice(4)]; return u ? u.net : null; }
    return key;
  }
  function describe(key) {
    if (key.slice(0, 3) === "bb:") {
      var h = HOLES[key.slice(3)]; if (!h) return "";
      if (h.rail) return "خط التغذية " + (h.row[1] === "+" ? "الموجب (+)" : "السالب (−)") + " " + (h.row[0] === "T" ? "العلوي" : "السفلي") + " — كل فتحات الخط متصلة";
      var half = ROWY[h.row] < 10 ? "a–e" : "f–j";
      return "الفتحة " + h.id + " — متصلة مع " + half.replace("–", h.col + "–") + h.col;
    }
    if (key.slice(0, 4) === "uno:") { var u = UNO_PINS[key.slice(4)]; return u ? "منفذ Arduino: " + u.label.replace(/ .*/, "") : ""; }
    return "";
  }

  /* ---------------- netlist ---------------- */
  function build(layout) {
    var par = {};
    function find(a) { if (par[a] === undefined) par[a] = a; while (par[a] !== a) { par[a] = par[par[a]]; a = par[a]; } return a; }
    function union(a, b) { if (!a || !b) return; a = find(a); b = find(b); if (a !== b) par[a] = b; }
    var legs = {}, used = {}, clash = [];
    function use(k, who) { if (used[k] && k.slice(0, 3) === "bb:") clash.push([k, used[k], who]); used[k] = used[k] || who; }
    layout.wires.forEach(function (w) { union(netOf(w.a), netOf(w.b)); use(w.a, w.id); use(w.b, w.id); });
    layout.parts.forEach(function (p) {
      var L = legKeys(p); legs[p.id] = L; if (!L) return;
      L.forEach(function (k) { use(k, p.id); });
      if (p.type === "btn") { union(netOf(L[0]), netOf(L[2])); union(netOf(L[1]), netOf(L[3])); }
    });
    return { find: function (k) { return find(netOf(k) || k); }, net: find, legs: legs, clash: clash, used: used };
  }

  /* ---------------- DC solver (nodal analysis, piecewise-linear diodes) ---------------- */
  function ldrOhm(light) { var l = Math.max(0, Math.min(100, light)) / 100; return Math.pow(10, 5.3 - l * 2.3); }
  function pinSource(s) {
    if (!s) return null;
    if (s.mode === "OUTPUT") {
      var v = s.tone ? 2.5 : s.servo != null ? 0.38 : s.pwm != null ? 5 * s.pwm / 255 : (s.out ? 5 : 0);
      return { v: v, r: 25 };
    }
    if (s.mode === "INPUT_PULLUP") return { v: 5, r: 35000 };
    return null;
  }
  function gauss(A, b) {
    var n = b.length;
    for (var i = 0; i < n; i++) {
      var mx = i; for (var r = i + 1; r < n; r++) if (Math.abs(A[r][i]) > Math.abs(A[mx][i])) mx = r;
      var t = A[i]; A[i] = A[mx]; A[mx] = t; t = b[i]; b[i] = b[mx]; b[mx] = t;
      var d = A[i][i]; if (Math.abs(d) < 1e-15) continue;
      for (r = i + 1; r < n; r++) { var f = A[r][i] / d; if (!f) continue; for (var k = i; k < n; k++) A[r][k] -= f * A[i][k]; b[r] -= f * b[i]; }
    }
    var x = new Array(n).fill(0);
    for (i = n - 1; i >= 0; i--) { var s = b[i]; for (k = i + 1; k < n; k++) s -= A[i][k] * x[k]; x[i] = Math.abs(A[i][i]) < 1e-15 ? 0 : s / A[i][i]; }
    return x;
  }

  function solve(model, layout, pins, env) {
    var f = model.find, gnd = f("GND"), els = [], out = { parts: {}, warn: [], pinI: {}, short: null };
    env = env || {}; pins = pins || {};
    if (f("5V") === gnd) { out.short = "5V"; return out; }
    if (f("3V3") === gnd) { out.short = "3V3"; return out; }
    if (f("VIN") === gnd) { out.short = "VIN"; return out; }
    if (f("5V") === f("3V3")) { out.short = "5V-3V3"; return out; }
    els.push({ t: "s", n: f("5V"), v: 5, r: 0.05, tag: "5V" });
    els.push({ t: "s", n: f("3V3"), v: 3.3, r: 0.5, tag: "3V3" });
    els.push({ t: "s", n: f("VIN"), v: 4.4, r: 0.5, tag: "VIN" });
    els.push({ t: "s", n: f("RESET"), v: 5, r: 10000, tag: "RESET" });
    for (var p = 0; p <= 19; p++) { var src = pinSource(pins[p]); if (src) els.push({ t: "s", n: f("D" + p), v: src.v, r: src.r, tag: "pin" + p, pin: p }); }
    layout.parts.forEach(function (pt) {
      var L = model.legs[pt.id]; if (!L) return;
      var n = L.map(function (k) { return f(k); }), pr = pt.props || {};
      if (pt.type === "res") els.push({ t: "g", a: n[0], b: n[1], g: 1 / Math.max(0.01, pr.ohm || 220) });
      else if (pt.type === "led") { if (!pr.burnt) els.push({ t: "d", a: n[0], k: n[1], vf: (LEDC[pr.color] || LEDC.red).vf, ron: 20, tag: pt.id }); }
      else if (pt.type === "rgb") { if (!pr.burnt) { els.push({ t: "d", a: n[0], k: n[1], vf: 1.9, ron: 20, tag: pt.id + ":r" }); els.push({ t: "d", a: n[2], k: n[1], vf: 2.8, ron: 20, tag: pt.id + ":g" }); els.push({ t: "d", a: n[3], k: n[1], vf: 2.9, ron: 20, tag: pt.id + ":b" }); } }
      else if (pt.type === "pot") { var ps = pr.pos == null ? 0.5 : pr.pos; els.push({ t: "g", a: n[0], b: n[1], g: 1 / (ps * 10000 + 0.5) }); els.push({ t: "g", a: n[1], b: n[2], g: 1 / ((1 - ps) * 10000 + 0.5) }); }
      else if (pt.type === "ldr") els.push({ t: "g", a: n[0], b: n[1], g: 1 / ldrOhm(env.light == null ? 60 : env.light) });
      else if (pt.type === "btn") els.push({ t: "g", a: n[0], b: n[1], g: pr.pressed ? 20 : 1e-10, sw: true });
      else if (pt.type === "buzz") els.push({ t: "g", a: n[0], b: n[1], g: 1 / 200, tag: pt.id });
      else if (pt.type === "servo") els.push({ t: "g", a: n[1], b: n[0], g: 1 / 1000 });
    });
    // node index
    var idx = {}, nodes = [];
    function add(nn) { if (nn !== gnd && idx[nn] === undefined) { idx[nn] = nodes.length; nodes.push(nn); } }
    els.forEach(function (e) { if (e.t === "s") add(e.n); else { add(e.a); add(e.b || e.k); } });
    var N = nodes.length, x = new Array(N).fill(0);
    var diodes = els.filter(function (e) { return e.t === "d"; });
    diodes.forEach(function (d) { d.on = false; });
    for (var it = 0; it < 60; it++) {
      var A = [], B = new Array(N).fill(0);
      for (var i = 0; i < N; i++) { A.push(new Array(N).fill(0)); A[i][i] = 1e-9; }
      var stamp = function (a, b, g, iab) {   // conductance g from a to b, plus a forced current iab flowing a→b
        var ia = idx[a], ib = idx[b];
        if (ia !== undefined) { A[ia][ia] += g; B[ia] -= iab; }
        if (ib !== undefined) { A[ib][ib] += g; B[ib] += iab; }
        if (ia !== undefined && ib !== undefined) { A[ia][ib] -= g; A[ib][ia] -= g; }
      };
      els.forEach(function (e) {
        if (e.t === "g") stamp(e.a, e.b, e.g, 0);
        else if (e.t === "s") { var ii = idx[e.n]; if (ii !== undefined) { A[ii][ii] += 1 / e.r; B[ii] += e.v / e.r; } }
        else if (e.t === "d") { if (e.on) stamp(e.a, e.k, 1 / e.ron, -e.vf / e.ron); else stamp(e.a, e.k, 1e-9, 0); }
      });
      x = gauss(A, B);
      var changed = false;
      diodes.forEach(function (d) {
        var va = d.a === gnd ? 0 : x[idx[d.a]], vk = d.k === gnd ? 0 : x[idx[d.k]];
        if (d.on && (va - vk - d.vf) / d.ron < 0) { d.on = false; changed = true; }
        else if (!d.on && va - vk > d.vf + 1e-6) { d.on = true; changed = true; }
      });
      if (!changed) break;
    }
    function V(nn) { return nn === gnd || idx[nn] === undefined ? 0 : x[idx[nn]]; }
    // what is connected to a known voltage (for floating inputs)
    var adj = {}, link = function (a, b) { (adj[a] = adj[a] || []).push(b); (adj[b] = adj[b] || []).push(a); };
    els.forEach(function (e) { if (e.t === "g" && e.g > 1e-8) link(e.a, e.b); else if (e.t === "d") link(e.a, e.k); });
    var seen = {}, stack = [gnd]; els.forEach(function (e) { if (e.t === "s") stack.push(e.n); });
    while (stack.length) { var q = stack.pop(); if (seen[q]) continue; seen[q] = 1; (adj[q] || []).forEach(function (z) { if (!seen[z]) stack.push(z); }); }
    out.V = function (key) { return V(f(key)); };
    out.node = function (key) { return f(key); };
    out.floating = function (key) { return !seen[f(key)]; };
    // results
    els.forEach(function (e) {
      if (e.t === "s" && e.pin != null) { var ip = (e.v - V(e.n)) / e.r; out.pinI[e.pin] = ip; if (Math.abs(ip) > 0.04) out.warn.push({ k: "pin" + e.pin, t: "⚠ المنفذ D" + e.pin + (e.pin >= 14 ? " (A" + (e.pin - 14) + ")" : "") + " يمر فيه " + Math.round(Math.abs(ip) * 1000) + " mA — الحد الأقصى للمنفذ 40 mA. غالبًا هناك قصر أو ليد بدون مقاومة." }); }
      if (e.t === "s" && e.tag === "5V") { var i5 = (e.v - V(e.n)) / e.r; if (i5 > 0.5) out.warn.push({ k: "5v", t: "⚠ خط 5V يسحب أكثر من 500 mA — هذا قصر تقريبًا، وفي الواقع يفصل الفيوز الكهربائي في اللوحة." }); }
    });
    diodes.forEach(function (d) { d.I = d.on ? Math.max(0, (V(d.a) - V(d.k) - d.vf) / d.ron) : 0; });
    var dI = {}; diodes.forEach(function (d) { dI[d.tag] = d.I; });
    layout.parts.forEach(function (pt) {
      var L = model.legs[pt.id]; if (!L) return;
      var r = {}, pr = pt.props || {};
      if (pt.type === "led") { r.I = dI[pt.id] || 0; if (r.I > 0.1) r.burn = true; else if (r.I > 0.03) out.warn.push({ k: pt.id, t: "⚠ الليد يمر فيه " + Math.round(r.I * 1000) + " mA (الآمن ≈ 20 mA). ضع مقاومة 220Ω على التوالي معه." }); }
      else if (pt.type === "rgb") { r.r = dI[pt.id + ":r"] || 0; r.g = dI[pt.id + ":g"] || 0; r.b = dI[pt.id + ":b"] || 0; if (Math.max(r.r, r.g, r.b) > 0.1) r.burn = true; }
      else if (pt.type === "buzz") {
        var vb = V(f(L[0])) - V(f(L[1])), fr = 0;
        for (var pp = 0; pp <= 19; pp++) { var s = pins[pp]; if (s && s.tone && (f("D" + pp) === f(L[0]) || f("D" + pp) === f(L[1]))) fr = s.tone; }
        r.freq = fr && Math.abs(vb) > 1 ? fr : vb > 3 ? 2300 : 0; r.v = vb;
      } else if (pt.type === "servo") {
        var sig = f(L[2]), ang = null;
        for (var sp = 0; sp <= 19; sp++) { var ss = pins[sp]; if (ss && ss.servo != null && f("D" + sp) === sig) ang = ss.servo; }
        r.powered = V(f(L[1])) - V(f(L[0])) > 4; r.angle = ang; r.signal = ang != null;
      } else if (pt.type === "pot" || pt.type === "ldr") { r.v = V(f(L[1])); }
      out.parts[pt.id] = r;
    });
    return out;
  }

  /* ---------------- sketch runtime ---------------- */
  function SketchError(msg, line) { this.message = msg; this.line = line; }
  var NAMES = ["pinMode", "digitalWrite", "digitalRead", "analogRead", "analogWrite", "millis", "micros", "map", "constrain", "abs", "min", "max", "pow", "sqrt", "sin", "cos", "tan", "random", "randomSeed", "__delay", "__delayUs", "__tick", "__int", "__idiv", "F", "Serial", "HIGH", "LOW", "INPUT", "OUTPUT", "INPUT_PULLUP", "LED_BUILTIN", "A0", "A1", "A2", "A3", "A4", "A5", "PI", "DEC", "HEX", "BIN", "round", "floor", "ceil", "sq", "isnan", "tone", "noTone", "__Servo", "bitRead", "bitWrite", "lowByte", "highByte", "true", "false"];
  NAMES = NAMES.filter(function (n) { return n !== "true" && n !== "false"; });

  /* light checks that a student would get from the real compiler, with the line number */
  function lint(src) {
    var lines = src.replace(/\r/g, "").split("\n"), depth = 0, paren = 0, inBlock = false, kinds = [];
    for (var i = 0; i < lines.length; i++) {
      var raw = lines[i], s = raw;
      if (inBlock) { var e = s.indexOf("*/"); if (e < 0) continue; s = s.slice(e + 2); inBlock = false; }
      s = s.replace(/"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])'/g, '""').replace(/\/\*.*?\*\//g, "");
      var bc = s.indexOf("/*"); if (bc >= 0) { s = s.slice(0, bc); inBlock = true; }
      s = s.replace(/\/\/.*$/, "").trim();
      if (!s || s[0] === "#") continue;
      var wasInit = kinds.indexOf("init") >= 0;
      for (var k = 0; k < s.length; k++) {
        var ch = s[k];
        if (ch === "{") { depth++; kinds.push(/=\s*$/.test(s.slice(0, k)) || kinds[kinds.length - 1] === "init" ? "init" : "block"); }
        else if (ch === "}") { depth--; kinds.pop(); if (depth < 0) throw new SketchError("قوس إغلاق } زائد.", i + 1); }
        else if (ch === "(") paren++; else if (ch === ")") paren--;
      }
      if (wasInit || kinds.indexOf("init") >= 0) continue;
      if (paren < 0) throw new SketchError("قوس إغلاق ) زائد.", i + 1);
      if (paren > 0) continue;
      var last = s[s.length - 1];
      if (/[;{}:,(\[&|+\-*/=<>!?]$/.test(s)) continue;
      if (/^(if|else|for|while|do|switch|case|default)\b/.test(s)) continue;
      if (/^(?:(?:unsigned|const|static|long|int|void|float|bool|boolean|byte|char|double|String)\s+)+\w+\s*\([^;]*\)$/.test(s)) continue;  // function header, brace on next line
      var next = ""; for (var j = i + 1; j < lines.length; j++) { next = lines[j].replace(/\/\/.*$/, "").trim(); if (next) break; }
      if (/^[{.?:+\-*/&|=<>]/.test(next) && next.slice(0, 2) !== "//") continue;
      if (/[\w)\]"'0-9]$/.test(last)) throw new SketchError("ينقص الفاصلة المنقوطة ; في آخر السطر " + (i + 1) + ":  " + raw.trim(), i + 1);
    }
    if (paren !== 0) throw new SketchError("الأقواس ( ) غير متوازنة.", null);
    if (depth > 0) throw new SketchError("ينقص قوس إغلاق } — كل { تحتاج } تقابلها.", lines.length);
  }

  function prepare(src) {
    var text = src.replace(/\r/g, "");
    text = text.replace(/^[ \t]*#include\s*[<"]([^>"]+)[>"].*$/gm, function (m, lib) {
      if (/^Servo\.h$/i.test(lib.trim())) return "";
      throw new SketchError("المكتبة " + lib + " غير مدعومة في المحاكي بعد. المدعوم: Servo.h");
    });
    // int a = 1, b = 2;  →  int a = 1; int b = 2;  (the translator declares one name per statement)
    text = text.replace(/(^|[;{}])([ \t]*)((?:const\s+|static\s+|unsigned\s+)*(?:int|long|float|double|bool|boolean|byte|char|word|short|String))\s+([A-Za-z_]\w*(?:\s*=\s*[^,;(){}]+)?(?:\s*,\s*[A-Za-z_]\w*(?:\s*=\s*[^,;(){}]+)?)+)\s*;/gm, function (m, pre, ind, ty, list) {
      return pre + ind + list.split(",").map(function (d) { return ty + " " + d.trim() + ";"; }).join(" ");
    });
    text = text.replace(/^[ \t]*Servo\s+([A-Za-z_]\w*(?:\s*,\s*[A-Za-z_]\w*)*)\s*;/gm, function (m, names) {
      return names.split(",").map(function (n) { return "let " + n.trim() + " = __Servo();"; }).join(" ");
    });
    return text;
  }
  function compile(src) {
    if (!CV.arduino || !CV.arduino.translate) throw new SketchError("مترجم الأكواد غير محمَّل.");
    lint(src);
    var tr;
    try { tr = CV.arduino.translate(prepare(src), { serialIn: true }); }
    catch (e) { if (e instanceof SketchError) throw e; throw new SketchError(e.message || String(e), e.line); }
    try { new Function(NAMES.join(","), '"use strict";\n' + tr.js); }
    catch (e) { throw new SketchError("خطأ في كتابة الكود: " + e.message); }
    return tr;
  }

  function Stop() {}
  /* hooks: onPins(pins), onSerial(text), read(pin) -> { v, floating }, onBegin(baud) */
  function run(src, hooks) {
    var inbuf = "", tr = compile(src), running = true, t0 = Date.now(), ticks = 0, timers = [], seed = 12345, serialOn = false;
    var pins = {};
    function pinNo(p) {
      var n = +p;
      if (!(n >= 0 && n <= 19) || n !== Math.floor(n)) throw new SketchError("المنفذ " + p + " غير موجود في Arduino Uno. المتاح: 0–13 و A0–A5.");
      return n;
    }
    function st(n) { return pins[n] || (pins[n] = { mode: "INPUT", out: 0, pwm: null, tone: null, servo: null }); }
    var pend = false;
    function changed() { if (pend) return; pend = true; Promise.resolve().then(function () { pend = false; hooks.onPins(JSON.parse(JSON.stringify(pins))); }); }
    function sleep(ms) { return new Promise(function (res, rej) { if (!running) return rej(new Stop()); var rec = { rej: rej }; rec.t = setTimeout(function () { var i = timers.indexOf(rec); if (i >= 0) timers.splice(i, 1); running ? res() : rej(new Stop()); }, ms); timers.push(rec); }); }
    function later(ms, fn) { var rec = { rej: function () {} }; rec.t = setTimeout(function () { var i = timers.indexOf(rec); if (i >= 0) timers.splice(i, 1); if (running) fn(); }, ms); timers.push(rec); }
    function fmt(v, fm) {
      if (typeof v === "boolean") return v ? "1" : "0";
      if (typeof v !== "number") return String(v);
      if (fm === "HEX") return Math.trunc(v).toString(16).toUpperCase();
      if (fm === "BIN") return Math.trunc(v).toString(2);
      if (typeof fm === "number") return Math.trunc(fm) === 0 && Number.isInteger(v) ? String(v) : v.toFixed(fm);
      return Number.isInteger(v) ? String(v) : v.toFixed(2);
    }
    function serialPin(n) { if (serialOn && (n === 0 || n === 1)) hooks.onSerial("", "⚠ المنفذان 0 و 1 يستخدمهما الاتصال التسلسلي (Serial)؛ استخدامهما مع Serial يسبب تعارضًا.\n"); }
    var api = {
      HIGH: 1, LOW: 0, INPUT: "INPUT", OUTPUT: "OUTPUT", INPUT_PULLUP: "INPUT_PULLUP", LED_BUILTIN: 13, A0: 14, A1: 15, A2: 16, A3: 17, A4: 18, A5: 19, PI: Math.PI, DEC: "DEC", HEX: "HEX", BIN: "BIN",
      pinMode: function (p, m) { var n = pinNo(p); if (["INPUT", "OUTPUT", "INPUT_PULLUP"].indexOf(m) < 0) throw new SketchError("pinMode يقبل INPUT أو OUTPUT أو INPUT_PULLUP."); serialPin(n); var s = st(n); s.mode = m; s.pwm = null; s.tone = null; changed(); },
      digitalWrite: function (p, v) {
        var n = pinNo(p), s = st(n); s.pwm = null; s.tone = null;
        if (s.mode === "INPUT" || s.mode === "INPUT_PULLUP") { s.mode = v ? "INPUT_PULLUP" : "INPUT"; s.out = v ? 1 : 0; }   // like the real chip: HIGH on an input turns the pull-up on
        else s.out = v ? 1 : 0;
        changed();
      },
      digitalRead: function (p) {
        var n = pinNo(p), s = st(n);
        if (s.mode === "OUTPUT") return s.out ? 1 : 0;
        var r = hooks.read(n); if (r.floating) return Math.random() < 0.5 ? 1 : 0;
        return r.v >= 2.5 ? 1 : 0;
      },
      analogRead: function (p) {
        var n = +p; if (n >= 0 && n <= 5) n += 14;
        if (n < 14 || n > 19) throw new SketchError("analogRead يعمل فقط على المنافذ التناظرية A0–A5.");
        var r = hooks.read(n); if (r.floating) return 280 + Math.floor(Math.random() * 120);
        return Math.max(0, Math.min(1023, Math.round(r.v / 5 * 1023)));
      },
      analogWrite: function (p, v) {
        var n = pinNo(p), s = st(n); s.mode = "OUTPUT"; s.tone = null; v = Math.max(0, Math.min(255, Math.round(+v || 0)));
        if (PWM[n]) { s.pwm = v === 0 || v === 255 ? null : v; s.out = v >= 128 ? 1 : 0; if (v === 0) s.out = 0; if (v === 255) s.out = 1; }
        else { s.pwm = null; s.out = v >= 128 ? 1 : 0; hooks.onSerial("", "ملاحظة: المنفذ " + n + " لا يدعم PWM في Uno (منافذ PWM عليها ~ : 3، 5، 6، 9، 10، 11)، فأصبح HIGH أو LOW فقط.\n"); }
        changed();
      },
      tone: function (p, fr, dur) {
        var n = pinNo(p), s = st(n); s.mode = "OUTPUT"; s.pwm = null; s.tone = Math.max(31, Math.round(+fr || 0)); changed();
        if (dur) later(+dur, function () { if (s.tone) { s.tone = null; s.out = 0; changed(); } });
      },
      noTone: function (p) { var n = pinNo(p), s = st(n); s.tone = null; s.out = 0; changed(); },
      __Servo: function () {
        var pin = null, ang = 90;
        return {
          attach: function (p) { pin = pinNo(p); var s = st(pin); s.mode = "OUTPUT"; s.servo = ang; changed(); return 1; },
          write: function (a) { a = Math.max(0, Math.min(180, Math.round(+a || 0))); if (a > 180) a = 180; ang = a; if (pin != null) { st(pin).servo = a; changed(); } },
          writeMicroseconds: function (us) { this.write((Math.max(544, Math.min(2400, us)) - 544) / (2400 - 544) * 180); },
          read: function () { return ang; }, attached: function () { return pin != null; },
          detach: function () { if (pin != null) { st(pin).servo = null; changed(); } pin = null; }
        };
      },
      millis: function () { return Date.now() - t0; }, micros: function () { return (Date.now() - t0) * 1000; },
      map: function (v, a, b, c, d) { return Math.trunc((v - a) * (d - c) / (b - a)) + c; },
      constrain: function (v, a, b) { return Math.max(a, Math.min(b, v)); },
      abs: Math.abs, min: Math.min, max: Math.max, pow: Math.pow, sqrt: Math.sqrt, sin: Math.sin, cos: Math.cos, tan: Math.tan, round: Math.round, floor: Math.floor, ceil: Math.ceil, sq: function (v) { return v * v; }, isnan: isNaN,
      bitRead: function (v, b) { return (v >> b) & 1; }, bitWrite: function (v, b, x) { return x ? v | (1 << b) : v & ~(1 << b); }, lowByte: function (v) { return v & 255; }, highByte: function (v) { return (v >> 8) & 255; },
      random: function (a, b) { if (b === undefined) { b = a; a = 0; } seed = (seed * 1103515245 + 12345) % 2147483648; return a + Math.floor(seed / 2147483648 * (b - a)); },
      randomSeed: function (s) { seed = Math.abs(Math.trunc(s)) || 1; },
      __int: function (v) { return Math.trunc(v); },
      __idiv: function (a, b) { return Math.trunc(a / b); },
      F: function (t) { return t; },
      __delay: function (ms) { return sleep(Math.max(0, +ms || 0)); },
      __delayUs: function (us) { return sleep(Math.max(0, us / 1000)); },
      __tick: function () { if (!running) return Promise.reject(new Stop()); if (++ticks % 4000 === 0) return sleep(0); return null; },
      Serial: {
        begin: function (b) { serialOn = true; if (hooks.onBegin) hooks.onBegin(+b || 9600); },
        print: function (v, fm) { if (!serialOn) return; hooks.onSerial(fmt(v, fm)); },
        println: function (v, fm) { if (!serialOn) return; hooks.onSerial((v === undefined ? "" : fmt(v, fm)) + "\n"); },
        write: function (v) { if (!serialOn) return; hooks.onSerial(typeof v === "number" ? String.fromCharCode(v) : String(v)); },
        available: function () { return inbuf.length; },
        read: function () { if (!inbuf.length) return -1; var c = inbuf.charCodeAt(0); inbuf = inbuf.slice(1); return c; },
        peek: function () { return inbuf.length ? inbuf.charCodeAt(0) : -1; },
        parseInt: function () { var m = /-?\d+/.exec(inbuf); if (!m) { inbuf = ""; return 0; } inbuf = inbuf.slice(m.index + m[0].length); return parseInt(m[0], 10); },
        parseFloat: function () { var m = /-?\d+(?:\.\d+)?/.exec(inbuf); if (!m) { inbuf = ""; return 0; } inbuf = inbuf.slice(m.index + m[0].length); return parseFloat(m[0]); },
        readString: function () { var t = inbuf; inbuf = ""; return t; },
        readStringUntil: function (c) { var i = inbuf.indexOf(String.fromCharCode(c)); if (i < 0) { var t = inbuf; inbuf = ""; return t; } var r = inbuf.slice(0, i); inbuf = inbuf.slice(i + 1); return r; },
        setTimeout: function () {}, flush: function () {}
      }
    };
    function why(e) {
      var m = e instanceof SketchError ? e.message : (e && e.message) || String(e);
      var nd = /^(\w+) is not defined/.exec(m);
      if (nd) return "الاسم " + nd[1] + " غير معرَّف — تأكد من كتابته (الحروف الكبيرة والصغيرة مختلفة) أو عرِّف المتغير قبل استخدامه. ملاحظة: عرّف كل متغير في سطر مستقل.";
      if (/is not a function/.test(m)) return "استدعاء غير صحيح: " + m.replace(/ is not a function.*/, "") + " ليست دالة معروفة في المحاكي.";
      return e instanceof SketchError ? m : "خطأ أثناء التشغيل: " + m;
    }
    var fn = new Function(NAMES.join(","), '"use strict";\n' + tr.js), prog;
    try { prog = fn.apply(null, NAMES.map(function (n) { return api[n]; })); }
    catch (e) { throw new SketchError(why(e)); }
    var done = (async function () {
      try {
        await prog.setup();
        while (running) { await prog.loop(); await sleep(0); }
      } catch (e) {
        if (e instanceof Stop) return { stopped: true };
        return { error: why(e) };
      }
      return { stopped: true };
    })();
    return { done: done, input: function (t) { inbuf += String(t); }, stop: function () { running = false; timers.forEach(function (r) { clearTimeout(r.t); r.rej(new Stop()); }); timers = []; }, pins: function () { return pins; } };
  }

  CV.uno = {
    P: P, BB: BB, UNO: UNO, W: W, H: H, ROWS: ROWS, ROWY: ROWY, RAILY: RAILY, RAILS: RAILS, colX: colX, railHas: railHas,
    HOLES: HOLES, UNO_PINS: UNO_PINS, UNO_LIST: UNO_LIST, TERMS: TERMS, PWM: PWM, TYPES: TYPES, LEDC: LEDC, RES_VALUES: RES_VALUES,
    rot: rot, legXY: legXY, anchorXY: anchorXY, legKeys: legKeys, posOf: posOf, netOf: netOf, describe: describe, holeAt: function (x, y) { return POS[pk(x, y)] || null; },
    build: build, solve: solve, ldrOhm: ldrOhm, compile: compile, run: run, lint: lint, SketchError: SketchError
  };
})(typeof window !== "undefined" ? window : globalThis);
