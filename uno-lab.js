/* CircuitVision — Arduino workbench page: parts on a breadboard, jumper wires by drag, code editor, upload/run and Serial Monitor.
   Uses CV.uno (uno-sim.js) for geometry, netlist, solver and runtime, CV.unoDraw (uno-draw.js) for drawings, CV.unoExamples for examples. */
(function () {
  "use strict";
  var U = CV.uno, D = CV.unoDraw, P = U.P;
  var $ = function (id) { return document.getElementById(id); };
  var KEY = "cv.uno.v1";
  var COLORS = ["red", "black", "blue", "yellow", "green", "orange", "white", "purple"];
  var PALETTE = [
    ["led", "LED أحمر", { color: "red" }], ["led", "LED أخضر", { color: "green" }], ["led", "LED أصفر", { color: "yellow" }], ["led", "LED أزرق", { color: "blue" }],
    ["res", "مقاومة 220Ω", { ohm: 220 }], ["res", "مقاومة 10kΩ", { ohm: 10000 }], ["btn", "زر ضغط", {}], ["pot", "مقاومة متغيرة", { pos: 0.5 }],
    ["ldr", "حساس ضوء", {}], ["buzz", "صفارة", {}], ["rgb", "LED RGB", {}], ["servo", "سيرفو", {}]
  ];

  /* ---------------- state ---------------- */
  var S = { parts: [], wires: [], code: "", nid: 1, ex: null };
  var ui = { tool: "select", color: "blue", sel: null, zoom: 1, sound: true, running: false, runner: null, pins: {}, env: { light: 60 }, pending: null, drag: null, hover: null, res: null, dirty: true, model: null, baud: 9600, sbaud: 9600 };
  var hist = [];
  function snap() { return JSON.stringify({ parts: S.parts, wires: S.wires }); }
  function push() { hist.push(snap()); if (hist.length > 80) hist.shift(); }
  function undo() { var h = hist.pop(); if (!h) { toast("لا يوجد ما يُتراجع عنه."); return; } var o = JSON.parse(h); S.parts = o.parts; S.wires = o.wires; ui.sel = null; layoutChanged(); }
  var saveT;
  function save() { clearTimeout(saveT); saveT = setTimeout(function () { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }, 300); }
  function load() { try { var o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o && o.parts && o.wires && typeof o.code === "string") { S = o; return true; } } catch (e) {} return false; }
  function newId(pref) { var id; do { id = pref + (S.nid++); } while (S.parts.some(function (p) { return p.id === id; }) || S.wires.some(function (w) { return w.id === id; })); return id; }
  function partById(id) { return S.parts.filter(function (p) { return p.id === id; })[0]; }
  function wireById(id) { return S.wires.filter(function (w) { return w.id === id; })[0]; }

  /* ---------------- toast & log ---------------- */
  var toastT;
  function toast(msg) {
    var t = document.querySelector(".ua-toast"); if (!t) { t = document.createElement("div"); t.className = "ua-toast"; t.setAttribute("role", "status"); document.body.appendChild(t); }
    t.textContent = msg; t.classList.add("show"); clearTimeout(toastT); toastT = setTimeout(function () { t.classList.remove("show"); }, 2600);
  }
  function log(msg, cls, clear) {
    var box = $("ua-log"); if (clear) box.innerHTML = "";
    var d = document.createElement("div"); d.className = "ua-l" + (cls ? " " + cls : ""); d.textContent = msg; box.appendChild(d);
    var o = $("ua-out"); o.scrollTop = o.scrollHeight;
  }

  /* ---------------- SVG setup ---------------- */
  var svg = $("ua-svg");
  svg.setAttribute("viewBox", "0 0 " + U.W + " " + U.H);
  svg.innerHTML = D.defs() + '<rect width="' + U.W + '" height="' + U.H + '" fill="url(#u-mat)"/>' + D.breadboard() + D.uno() +
    '<g id="ua-lp"></g><g id="ua-hlg"></g><g id="ua-lw"></g><g id="ua-sel"></g><g id="ua-gh"></g>';
  $("uno-ON").classList.add("on");
  function pt(e) { var m = svg.getScreenCTM(); if (!m) return [0, 0]; var p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; p = p.matrixTransform(m.inverse()); return [p.x, p.y]; }

  /* all connection points: breadboard holes, Uno pins and free-part terminals */
  function terms() {
    var out = U.TERMS.slice();
    S.parts.forEach(function (p) {
      if (!U.TYPES[p.type].free) return;
      var a = U.anchorXY(p); U.legXY(p.type, a[0], a[1], p.rot).forEach(function (xy, i) { out.push({ key: "pt:" + p.id + ":" + i, x: xy[0], y: xy[1], part: p, leg: i }); });
    });
    return out;
  }
  function nearest(x, y, r) {
    var best = null, bd = (r || 0.6 * P); bd *= bd;
    terms().forEach(function (t) { var d = (t.x - x) * (t.x - x) + (t.y - y) * (t.y - y); if (d < bd) { bd = d; best = t; } });
    return best;
  }
  function occupied(exceptPart, exceptWire) {
    var o = {};
    S.wires.forEach(function (w) { if (w.id !== exceptWire) { o[w.a] = w.id; o[w.b] = w.id; } });
    S.parts.forEach(function (p) { if (p.id === exceptPart) return; var L = U.legKeys(p); if (L) L.forEach(function (k) { o[k] = p.id; }); });
    return o;
  }
  function freeKey(key, exceptWire) {
    if (key.slice(0, 3) !== "bb:") return true;   // an Uno header or a servo plug takes one jumper; we allow stacking there
    return !occupied(null, exceptWire)[key];
  }

  /* ---------------- simulation ---------------- */
  function layoutChanged() { ui.model = U.build(S); ui.dirty = true; save(); renderAll(); }
  function solveNow() {
    if (!ui.model) ui.model = U.build(S);
    ui.res = U.solve(ui.model, S, ui.running ? ui.pins : {}, ui.env); ui.dirty = false;
    // burnt LEDs stay burnt until replaced
    var burn = false;
    S.parts.forEach(function (p) { var r = ui.res.parts[p.id]; if (r && r.burn && !p.props.burnt) { p.props.burnt = true; burn = true; toast("💥 احترق " + (p.type === "rgb" ? "ليد RGB" : "الليد") + "! مرّ فيه تيار كبير جدًا. ضع مقاومة معه ثم استبدله."); } });
    if (burn) { save(); ui.res = U.solve(ui.model, S, ui.running ? ui.pins : {}, ui.env); }
    if (ui.res.short && ui.running) { stopRun("⚡ قصر بين " + (ui.res.short === "5V-3V3" ? "5V و 3.3V" : ui.res.short + " و GND") + "! في الواقع يفصل الفيوز الكهربائي في اللوحة. أزل السلك المسبب ثم أعد التشغيل.", true); }
  }
  var raf = 0;
  function request() { if (raf) return; raf = requestAnimationFrame(function () { raf = 0; if (ui.dirty) solveNow(); renderParts(); renderWires(); renderBoard(); renderCtrl(); renderWarn(); sound(); }); }
  function renderAll() { if (ui.dirty) solveNow(); renderParts(); renderWires(); renderSel(); renderBoard(); renderInsp(); renderCtrl(); renderWarn(); sound(); }

  /* ---------------- rendering ---------------- */
  function renderParts() {
    var res = ui.res || { parts: {} }, h = "";
    S.parts.forEach(function (p) { h += D.part(p, res.parts[p.id], ui.sel === p.id); });
    $("ua-lp").innerHTML = h;
  }
  function renderWires() {
    var h = "";
    S.wires.forEach(function (w) { var a = U.posOf(w.a, S), b = U.posOf(w.b, S); if (a && b) h += D.wire(w, a, b, ui.sel === w.id); });
    $("ua-lw").innerHTML = h;
  }
  function renderSel() {
    var w = wireById(ui.sel), h = "";
    if (w) ["a", "b"].forEach(function (end) { var q = U.posOf(w[end], S); if (q) h += '<circle class="u-w-handle" data-end="' + end + '" cx="' + q[0] + '" cy="' + q[1] + '" r="7"/>'; });
    if (ui.pending) { var q = U.posOf(ui.pending, S); if (q) h += '<circle class="u-pend" cx="' + q[0] + '" cy="' + q[1] + '" r="9"/>'; }
    $("ua-sel").innerHTML = h;
  }
  function highlight(t) {
    var h = "";
    if (t) {
      if (t.key.slice(0, 3) === "bb:") {
        var net = U.HOLES[t.key.slice(3)].net;
        Object.keys(U.HOLES).forEach(function (id) { var o = U.HOLES[id]; if (o.net === net) h += '<rect class="u-hl" x="' + (o.x - 6) + '" y="' + (o.y - 6) + '" width="12" height="12" rx="2.5"/>'; });
      } else h += '<circle class="u-hl-pin" cx="' + t.x + '" cy="' + t.y + '" r="9"/>';
    }
    $("ua-hlg").innerHTML = h;
  }
  function renderBoard() {
    var s13 = ui.running && ui.pins[13], on = s13 && s13.mode === "OUTPUT" && (s13.pwm != null ? s13.pwm > 0 : s13.out);
    var L = $("uno-L"); L.classList.toggle("on", !!on); L.style.opacity = s13 && s13.pwm != null ? String(0.4 + 0.6 * s13.pwm / 255) : "";
    var dot = $("ua-dot"), st = $("ua-state");
    if (!ui.busy) { dot.className = "ua-dot" + (ui.running ? " run" : ui.err ? " err" : ""); st.textContent = ui.running ? "Arduino Uno · يعمل" : ui.err ? "Arduino Uno · توقف بخطأ" : "Arduino Uno · متصل"; }
  }
  function status(html) { $("ua-status").innerHTML = html || '<span class="ua-hint">مرّر أو المس فتحة لترى الفتحات المتصلة بها. اسحب من فتحة إلى أخرى لتوصيل سلك.</span>'; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function fmtV(v) { return (Math.round(v * 100) / 100).toFixed(2) + " V"; }
  function termInfo(t) {
    if (!t) return "";
    var s = esc(t.key.slice(0, 3) === "pt:" ? U.TYPES.servo.legs[t.leg][2] + " — " + U.TYPES[t.part.type].ar : U.describe(t.key));
    if (ui.res && ui.res.V && (ui.running || ui.model)) { var fl = ui.res.floating(t.key); s += ' · <span class="k">' + (fl ? "غير موصول" : fmtV(ui.res.V(t.key))) + "</span>"; }
    return s;
  }

  /* parts palette */
  $("ua-parts").innerHTML = PALETTE.map(function (it, i) { return '<button type="button" class="ua-pt" data-i="' + i + '" title="أضف ' + esc(it[1]) + '">' + D.thumb(it[0], it[2]) + '<span>' + esc(it[1]) + '</span></button>'; }).join("");
  $("ua-parts").addEventListener("click", function (e) {
    var b = e.target.closest(".ua-pt"); if (!b) return;
    var it = PALETTE[+b.dataset.i]; addPart(it[0], JSON.parse(JSON.stringify(it[2])));
  });
  function addPart(type, props) {
    var p = { type: type, id: newId(type === "led" ? "L" : type === "res" ? "R" : type.toUpperCase().slice(0, 3)), rot: 0, props: props };
    if (U.TYPES[type].free) p.at = { x: U.UNO.x + 6 * P + (S.parts.filter(function (q) { return q.type === "servo"; }).length % 3) * 40, y: U.UNO.y + U.UNO.h + 3 * P };
    else {
      // first free spot, scanning the lower half then the upper half
      var occ = occupied(), found = null, rows = ["f", "g", "a", "b"];
      if (type === "btn") rows = ["e"];
      for (var ri = 0; ri < rows.length && !found; ri++) for (var c = 4; c <= 28 && !found; c++) {
        p.at = rows[ri] + c; var L = U.legKeys(p);
        if (L && L.every(function (k) { return !occ[k]; }) && !nearOthers(p)) found = p.at;
      }
      if (!found) { toast("لا يوجد مكان فارغ على اللوحة لهذه القطعة."); return; }
      p.at = found;
    }
    push(); S.parts.push(p); ui.sel = p.id; layoutChanged();
    toast("أُضيفت " + U.TYPES[type].ar + " — اسحبها إلى المكان الذي تريده.");
    var el = svg.querySelector('.u-part[data-id="' + p.id + '"]'); if (el && el.scrollIntoView) el.scrollIntoView({ block: "nearest", inline: "nearest" });
  }
  function nearOthers(p) {  // keep new parts from being drawn on top of each other (columns next to used ones)
    var L = U.legKeys(p); if (!L) return true;
    var cols = L.map(function (k) { var h = U.HOLES[k.slice(3)]; return h.col; });
    var mn = Math.min.apply(null, cols) - 1, mx = Math.max.apply(null, cols) + 1;
    return S.parts.some(function (q) { var M = U.legKeys(q); return M && M.some(function (k) { var h = U.HOLES[k.slice(3)]; return h && !h.rail && h.col >= mn && h.col <= mx; }); }) ||
      S.wires.some(function (w) { return [w.a, w.b].some(function (k) { var h = k.slice(0, 3) === "bb:" && U.HOLES[k.slice(3)]; return h && !h.rail && h.col >= mn && h.col <= mx && cols.indexOf(h.col) >= 0; }); });
  }

  /* wire colours and tools */
  $("ua-colors").innerHTML = COLORS.map(function (c) { return '<button type="button" class="ua-sw" data-c="' + c + '" style="background:' + D.WIRE[c] + '" aria-pressed="' + (c === ui.color) + '" aria-label="لون ' + c + '"></button>'; }).join("");
  $("ua-colors").addEventListener("click", function (e) {
    var b = e.target.closest(".ua-sw"); if (!b) return; ui.color = b.dataset.c;
    document.querySelectorAll("#ua-colors .ua-sw").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
    var w = wireById(ui.sel); if (w) { push(); w.color = ui.color; save(); renderWires(); }
    if (ui.tool !== "wire" && !w) setTool("wire");
  });
  function setTool(t) {
    ui.tool = t; ui.pending = null;
    document.querySelectorAll(".ua-tool").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.tool === t)); });
    svg.classList.toggle("wiring", t === "wire"); renderSel();
    if (t === "wire") status('<span class="ua-hint">وضع السلك: اسحب من فتحة أو منفذ إلى آخر، أو المس البداية ثم النهاية.</span>');
  }
  document.querySelectorAll(".ua-tool").forEach(function (b) { b.addEventListener("click", function () { setTool(b.dataset.tool); }); });
  function autoColor(a, b) {
    var k = [a, b].join(" ");
    if (/uno:GND|B-|T-/.test(k)) return "black";
    if (/uno:5V|uno:3V3|uno:VIN|B\+|T\+/.test(k)) return "red";
    return ui.color;
  }

  /* ---------------- pointer interaction ---------------- */
  function select(id) { ui.sel = id; ui.pending = null; renderParts(); renderWires(); renderSel(); renderInsp(); }
  svg.addEventListener("pointerdown", function (e) {
    if (e.button && e.button !== 0) return;
    var q = pt(e), tgt = e.target;
    var handle = tgt.closest && tgt.closest(".u-w-handle");
    if (handle) { var w = wireById(ui.sel); push(); ui.drag = { kind: "end", id: w.id, end: handle.dataset.end, moved: false }; svg.setPointerCapture(e.pointerId); e.preventDefault(); return; }
    var partEl = tgt.closest && tgt.closest(".u-part"), wireEl = tgt.closest && tgt.closest(".u-wire");
    var t = nearest(q[0], q[1]);
    if (ui.tool === "wire" || (!partEl && !wireEl && t && e.pointerType !== "touch")) {
      if (!t) return;
      if (t.key.slice(0, 3) === "bb:" && !freeKey(t.key)) { toast("هذه الفتحة مشغولة — كل فتحة تأخذ رجلًا أو سلكًا واحدًا."); return; }
      ui.drag = { kind: "wire", a: t.key, start: q, moved: false }; svg.setPointerCapture(e.pointerId); e.preventDefault(); return;
    }
    if (partEl) {
      var p = partById(partEl.dataset.id); if (!p) return;
      if (p.type === "btn" && ui.running) { p.props.pressed = true; ui.dirty = true; request(); ui.drag = { kind: "press", id: p.id }; svg.setPointerCapture(e.pointerId); e.preventDefault(); return; }
      if (ui.sel !== p.id) select(p.id);
      var a = U.anchorXY(p);
      ui.drag = { kind: "part", id: p.id, off: [q[0] - a[0], q[1] - a[1]], orig: JSON.stringify(p.at), moved: false, start: q };
      svg.setPointerCapture(e.pointerId); e.preventDefault(); return;
    }
    if (wireEl) { select(wireEl.dataset.id); return; }
    if (ui.sel) select(null);
  });
  svg.addEventListener("pointermove", function (e) {
    var q = pt(e), d = ui.drag;
    if (!d) {
      if (e.pointerType === "touch") return;
      var t = nearest(q[0], q[1]);
      if ((t && t.key) !== (ui.hover && ui.hover.key)) { ui.hover = t; highlight(t); status(t ? termInfo(t) : ""); }
      return;
    }
    if (d.kind === "wire" || d.kind === "end") {
      if (d.start && Math.hypot(q[0] - d.start[0], q[1] - d.start[1]) > 6) d.moved = true;
      if (d.kind === "end") d.moved = true;
      var t2 = nearest(q[0], q[1]); highlight(t2); status(t2 ? termInfo(t2) : "");
      var end = t2 ? [t2.x, t2.y] : q;
      if (d.kind === "wire") {
        if (!d.moved) return;
        var a0 = U.posOf(d.a, S), col = D.WIRE[autoColor(d.a, t2 ? t2.key : "")];
        $("ua-gh").innerHTML = '<path class="u-ghost" d="' + D.wirePath(a0, end) + '" style="stroke:' + col + '"/>';
      } else {
        var w = wireById(d.id), other = U.posOf(w[d.end === "a" ? "b" : "a"], S);
        $("ua-gh").innerHTML = '<path class="u-ghost" d="' + D.wirePath(other, end) + '" style="stroke:' + (D.WIRE[w.color] || w.color) + '"/>';
      }
      return;
    }
    if (d.kind === "part") {
      var p = partById(d.id); if (!p) return;
      if (!d.moved && Math.hypot(q[0] - d.start[0], q[1] - d.start[1]) < 5) return;
      if (!d.moved) { d.moved = true; push(); }
      var ax = q[0] - d.off[0], ay = q[1] - d.off[1];
      if (U.TYPES[p.type].free) { p.at = { x: Math.round(Math.max(20, Math.min(U.W - 220, ax))), y: Math.round(Math.max(40, Math.min(U.H - 30, ay))) }; ui.dirty = true; request(); renderSel(); return; }
      // snap: nearest hole for the anchor where every leg lands on a free hole
      var best = null, bd = 1e9, occ = occupied(p.id);
      Object.keys(U.HOLES).forEach(function (id) {
        var h = U.HOLES[id], dd = (h.x - ax) * (h.x - ax) + (h.y - ay) * (h.y - ay); if (dd >= bd || dd > 4 * P * P) return;
        var L = U.legKeys({ type: p.type, at: id, rot: p.rot }); if (!L || L.some(function (k) { return occ[k]; })) return;
        bd = dd; best = id;
      });
      if (best && best !== p.at) { p.at = best; ui.model = U.build(S); ui.dirty = true; request(); var L2 = U.legKeys(p); status(esc(U.TYPES[p.type].ar) + ' · <span class="k">' + L2.map(function (k) { return k.slice(3); }).join(" · ") + "</span>"); }
    }
  });
  function endDrag(e) {
    var d = ui.drag; ui.drag = null; $("ua-gh").innerHTML = "";
    if (!d) return;
    var q = pt(e);
    if (d.kind === "press") { var b = partById(d.id); if (b) { b.props.pressed = false; ui.dirty = true; request(); } return; }
    if (d.kind === "wire") {
      var t = nearest(q[0], q[1]);
      if (!d.moved) {   // a tap: first tap marks the start, second tap finishes
        if (ui.pending && ui.pending !== d.a) { finishWire(ui.pending, d.a); ui.pending = null; renderSel(); return; }
        ui.pending = ui.pending === d.a ? null : d.a; renderSel(); highlight(t); status(t ? termInfo(t) + (ui.pending ? " · المس النهاية" : "") : ""); return;
      }
      if (t && t.key !== d.a) finishWire(d.a, t.key);
      highlight(null); return;
    }
    if (d.kind === "end") {
      var w = wireById(d.id), t3 = nearest(q[0], q[1]);
      if (w && t3) {
        var other = w[d.end === "a" ? "b" : "a"];
        if (t3.key === other) toast("طرفا السلك في المكان نفسه.");
        else if (!freeKey(t3.key, w.id)) toast("هذه الفتحة مشغولة.");
        else { w[d.end] = t3.key; layoutChanged(); return; }
      }
      hist.pop(); renderSel(); return;
    }
    if (d.kind === "part") { if (d.moved) { layoutChanged(); } else renderInsp(); }
  }
  svg.addEventListener("pointerup", endDrag);
  svg.addEventListener("pointercancel", function (e) { var d = ui.drag; if (d && d.kind === "part" && d.moved) { var p = partById(d.id); if (p) p.at = JSON.parse(d.orig); hist.pop(); layoutChanged(); } else endDrag(e); });
  svg.addEventListener("pointerleave", function () { if (!ui.drag) { ui.hover = null; highlight(null); } });
  function finishWire(a, b) {
    if (a === b) return;
    if (!freeKey(b)) { toast("هذه الفتحة مشغولة — كل فتحة تأخذ رجلًا أو سلكًا واحدًا."); return; }
    if (!freeKey(a)) { toast("فتحة البداية مشغولة."); return; }
    var na = U.netOf(a), nb = U.netOf(b);
    if (na === nb && a.slice(0, 3) === "bb:") toast("ملاحظة: الفتحتان في العمود نفسه، متصلتان أصلًا من داخل اللوحة.");
    push(); var w = { id: newId("w"), a: a, b: b, color: autoColor(a, b) }; S.wires.push(w); ui.sel = w.id; layoutChanged();
  }

  /* ---------------- inspector & controls ---------------- */
  function bandsName(ohm) { var n = ["أسود", "بني", "أحمر", "برتقالي", "أصفر", "أخضر", "أزرق", "بنفسجي", "رمادي", "أبيض"], bb = D.resBands(ohm), cols = ["#1b1b1b", "#7a4a21", "#d8262b", "#f07818", "#f2c80f", "#2a9a3a", "#2a5bd7", "#8a3ab9", "#8a8a8a", "#f4f4f4"]; return bb.slice(0, 3).map(function (c) { var i = cols.indexOf(c); return i < 0 ? "ذهبي" : n[i]; }).join(" · ") + " · ذهبي"; }
  function ohmTxt(o) { return o >= 1000 ? (o / 1000) + "kΩ" : o + "Ω"; }
  function renderInsp() {
    var box = $("ua-insp"), p = partById(ui.sel), w = wireById(ui.sel), h = "";
    if (p) {
      var T = U.TYPES[p.type], pr = p.props;
      h += '<h3>' + esc(T.ar) + '</h3>';
      if (p.type === "led") h += '<span>اللون</span><span class="ua-sws">' + Object.keys(U.LEDC).map(function (c) { return '<button type="button" class="ua-sw" data-led="' + c + '" style="background:rgb(' + U.LEDC[c].rgb.join(",") + ')" aria-pressed="' + (pr.color === c) + '" aria-label="' + U.LEDC[c].ar + '"></button>'; }).join("") + '</span>';
      if (p.type === "res") h += '<select data-ohm aria-label="قيمة المقاومة">' + U.RES_VALUES.map(function (v) { return '<option value="' + v + '"' + (v === pr.ohm ? " selected" : "") + '>' + ohmTxt(v) + '</option>'; }).join("") + '</select><span class="muted" style="font-size:12.5px">' + bandsName(pr.ohm) + '</span>';
      if (p.type === "pot") h += '<span>الموضع</span><input type="range" min="0" max="100" value="' + Math.round(pr.pos * 100) + '" data-pos aria-label="موضع المؤشر">';
      if ((p.type === "led" || p.type === "rgb") && pr.burnt) h += '<button type="button" class="ua-cbtn" data-fix>🔁 استبدل بقطعة جديدة</button>';
      var L = U.legKeys(p); if (L) h += '<span class="muted" dir="ltr" style="font:12px var(--font-mono)">' + L.map(function (k, i) { return (T.legs[i][2] ? T.legs[i][2].replace(/ \(.*/, "") + ": " : "") + k.replace(/^bb:|^uno:/, "").replace(/^pt:[^:]+:/, "#"); }).join("  ·  ") + '</span>';
      h += '<span class="ua-spacer"></span>';
      if (p.type !== "servo") h += '<button type="button" class="ua-cbtn" data-rot title="تدوير (R)">⟳ تدوير</button>';
      h += '<button type="button" class="ua-cbtn danger" data-del title="حذف (Delete)">حذف</button>';
    } else if (w) {
      h += '<h3>سلك توصيل</h3><span class="muted" dir="ltr" style="font:12px var(--font-mono)">' + esc(w.a.replace(/^bb:|^uno:/, "")) + " → " + esc(w.b.replace(/^bb:|^uno:/, "")) + '</span><span class="ua-sws">' + COLORS.map(function (c) { return '<button type="button" class="ua-sw" data-wc="' + c + '" style="background:' + D.WIRE[c] + '" aria-pressed="' + (w.color === c) + '" aria-label="' + c + '"></button>'; }).join("") + '</span><span class="ua-spacer"></span><span class="muted" style="font-size:12.5px">اسحب الدائرتين البيضاوين لتغيير الطرفين</span><button type="button" class="ua-cbtn danger" data-del>حذف</button>';
    }
    box.innerHTML = h; box.hidden = !h;
  }
  $("ua-insp").addEventListener("click", function (e) {
    var p = partById(ui.sel), w = wireById(ui.sel), b;
    if ((b = e.target.closest("[data-del]"))) { delSel(); return; }
    if ((b = e.target.closest("[data-rot]"))) { rotateSel(); return; }
    if ((b = e.target.closest("[data-fix]")) && p) { push(); p.props.burnt = false; layoutChanged(); toast("ركّبت قطعة جديدة. تأكد من وجود مقاومة هذه المرة."); return; }
    if ((b = e.target.closest("[data-led]")) && p) { push(); p.props.color = b.dataset.led; ui.dirty = true; save(); renderAll(); return; }
    if ((b = e.target.closest("[data-wc]")) && w) { push(); w.color = b.dataset.wc; save(); renderWires(); renderInsp(); }
  });
  $("ua-insp").addEventListener("input", function (e) {
    var p = partById(ui.sel); if (!p) return;
    if (e.target.matches("[data-pos]")) { p.props.pos = +e.target.value / 100; ui.dirty = true; save(); request(); }
    if (e.target.matches("[data-ohm]")) { push(); p.props.ohm = +e.target.value; ui.dirty = true; save(); renderAll(); }
  });
  function delSel() {
    if (!ui.sel) return; push();
    S.wires = S.wires.filter(function (w) { return w.id !== ui.sel && !(w.a.indexOf("pt:" + ui.sel + ":") === 0 || w.b.indexOf("pt:" + ui.sel + ":") === 0); });
    S.parts = S.parts.filter(function (p) { return p.id !== ui.sel; });
    ui.sel = null; layoutChanged();
  }
  function rotateSel() {
    var p = partById(ui.sel); if (!p || p.type === "servo") return;
    var occ = occupied(p.id);
    for (var k = 1; k <= 3; k++) {
      var r = ((p.rot || 0) + 90 * k) % 360, L = U.legKeys({ type: p.type, at: p.at, rot: r });
      if (L && !L.some(function (x) { return occ[x]; })) { push(); p.rot = r; layoutChanged(); return; }
    }
    toast("لا يمكن تدوير القطعة هنا — حرّكها إلى مكان أوسع أولًا.");
  }
  var ctrlSig = "";
  function renderCtrl() {
    var pots = S.parts.filter(function (p) { return p.type === "pot"; }), ldr = S.parts.some(function (p) { return p.type === "ldr"; }), btns = S.parts.filter(function (p) { return p.type === "btn"; });
    var sig = pots.map(function (p) { return p.id; }).join() + "|" + ldr + "|" + btns.map(function (p) { return p.id; }).join() + "|" + ui.running;
    var box = $("ua-ctrl");
    if (sig !== ctrlSig) {
      ctrlSig = sig; var h = "";
      if (pots.length || ldr || btns.length) h += '<h3>لوحة التحكم</h3>';
      if (ldr) h += '<span class="it">☀️ ضوء الغرفة <input type="range" min="0" max="100" value="' + ui.env.light + '" data-light aria-label="ضوء الغرفة"><span class="mono" data-lv></span></span>';
      pots.forEach(function (p) { h += '<span class="it">🎛 ' + esc(p.id) + ' <input type="range" min="0" max="100" value="' + Math.round(p.props.pos * 100) + '" data-pot="' + p.id + '" aria-label="المقاومة المتغيرة ' + esc(p.id) + '"><span class="mono" data-pv="' + p.id + '"></span></span>'; });
      btns.forEach(function (p) { h += '<button type="button" class="ua-press" data-press="' + p.id + '">اضغط ' + esc(p.id) + '</button>'; });
      if (h && !ui.running) h += '<span class="muted" style="font-size:12.5px">شغّل الكود لترى أثرها</span>';
      box.innerHTML = h; box.hidden = !h;
    }
    var lv = box.querySelector("[data-lv]"); if (lv) lv.textContent = Math.round(U.ldrOhm(ui.env.light) / 100) / 10 + "kΩ";
    pots.forEach(function (p) {
      var o = box.querySelector('[data-pv="' + p.id + '"]'), r = ui.res && ui.res.parts[p.id]; if (o) o.textContent = r && r.v != null ? fmtV(r.v) : "";
      var sl = box.querySelector('[data-pot="' + p.id + '"]'); if (sl && document.activeElement !== sl) sl.value = Math.round(p.props.pos * 100);
    });
  }
  $("ua-ctrl").addEventListener("input", function (e) {
    if (e.target.matches("[data-light]")) { ui.env.light = +e.target.value; ui.dirty = true; request(); }
    if (e.target.matches("[data-pot]")) { var p = partById(e.target.dataset.pot); if (p) { p.props.pos = +e.target.value / 100; ui.dirty = true; save(); request(); if (ui.sel === p.id) { var s = $("ua-insp").querySelector("[data-pos]"); if (s) s.value = e.target.value; } } }
  });
  function pressBtn(e, down) { var b = e.target.closest("[data-press]"); if (!b) return; var p = partById(b.dataset.press); if (!p) return; p.props.pressed = down; b.classList.toggle("on", down); ui.dirty = true; request(); if (down) { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch (x) {} } }
  $("ua-ctrl").addEventListener("pointerdown", function (e) { pressBtn(e, true); });
  $("ua-ctrl").addEventListener("pointerup", function (e) { pressBtn(e, false); });
  $("ua-ctrl").addEventListener("pointercancel", function (e) { pressBtn(e, false); });

  function renderWarn() {
    var box = $("ua-warn"), items = [];
    if (ui.res) {
      if (ui.res.short) items.push('<li class="bad">⚡ قصر: ' + (ui.res.short === "5V-3V3" ? "5V موصول بـ 3.3V" : ui.res.short + " موصول مباشرة بـ GND") + ' — أزل السلك.</li>');
      var seen = {}; (ui.res.warn || []).forEach(function (w) { if (!seen[w.k]) { seen[w.k] = 1; items.push("<li>" + esc(w.t) + "</li>"); } });
    }
    S.parts.forEach(function (p) {
      var r = ui.res && ui.res.parts[p.id];
      if (p.type === "servo" && r && ui.running && r.signal && !r.powered) items.push("<li>⚠ السيرفو " + esc(p.id) + " لا يصله 5V و GND، لذلك لا يتحرك.</li>");
    });
    var h = items.join(""); if (box.innerHTML !== h) box.innerHTML = h; box.hidden = !h;
  }

  /* ---------------- sound (buzzer) ---------------- */
  var actx = null, oscs = {};
  function audio() { if (!actx) { try { actx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { actx = null; } } if (actx && actx.state === "suspended") actx.resume(); return actx; }
  function sound() {
    var want = {};
    if (ui.sound && ui.running && ui.res) S.parts.forEach(function (p) { var r = ui.res.parts[p.id]; if (p.type === "buzz" && r && r.freq > 0) want[p.id] = r.freq; });
    Object.keys(oscs).forEach(function (id) { if (!want[id]) { try { oscs[id].g.gain.setTargetAtTime(0, actx.currentTime, 0.01); oscs[id].o.stop(actx.currentTime + 0.05); } catch (e) {} delete oscs[id]; } });
    Object.keys(want).forEach(function (id) {
      var ctx = audio(); if (!ctx) return;
      if (!oscs[id]) { var o = ctx.createOscillator(), g = ctx.createGain(); o.type = "square"; g.gain.value = 0; o.connect(g).connect(ctx.destination); o.start(); g.gain.setTargetAtTime(0.045, ctx.currentTime, 0.01); oscs[id] = { o: o, g: g }; }
      oscs[id].o.frequency.setValueAtTime(want[id], ctx.currentTime);
    });
  }
  $("ua-sound").addEventListener("click", function () { ui.sound = !ui.sound; this.setAttribute("aria-pressed", String(ui.sound)); if (ui.sound) audio(); sound(); toast(ui.sound ? "🔊 الصوت يعمل" : "🔇 الصوت مكتوم"); });

  /* ---------------- zoom ---------------- */
  function applyZoom() { svg.style.width = (100 * ui.zoom) + "%"; }
  $("ua-zin").addEventListener("click", function () { ui.zoom = Math.min(3, ui.zoom * 1.25); applyZoom(); });
  $("ua-zout").addEventListener("click", function () { ui.zoom = Math.max(1, ui.zoom / 1.25); applyZoom(); });
  $("ua-zfit").addEventListener("click", function () { ui.zoom = 1; applyZoom(); });
  $("ua-undo").addEventListener("click", undo);
  $("ua-clear").addEventListener("click", function () { if (!S.parts.length && !S.wires.length) return; if (!confirm("مسح كل القطع والأسلاك من اللوحة؟ (يبقى الكود كما هو)")) return; push(); S.parts = []; S.wires = []; ui.sel = null; layoutChanged(); toast("مُسحت اللوحة. يمكنك التراجع."); });

  /* ---------------- code editor ---------------- */
  var ta = $("ua-ta"), hl = $("ua-hl"), gut = $("ua-gut"), ed = $("ua-ed");
  var TYPES_RE = /^(void|int|long|float|double|bool|boolean|byte|char|unsigned|const|static|String|word|short|uint8_t|uint16_t|uint32_t|int8_t|int16_t|int32_t|size_t|Servo)$/;
  var CTL_RE = /^(if|else|for|while|do|switch|case|default|break|continue|return)$/;
  var CONST_RE = /^(HIGH|LOW|INPUT|OUTPUT|INPUT_PULLUP|LED_BUILTIN|A[0-5]|true|false|PI|DEC|HEX|BIN)$/;
  var FN_RE = /^(setup|loop|pinMode|digitalWrite|digitalRead|analogRead|analogWrite|delay|delayMicroseconds|millis|micros|map|constrain|abs|min|max|pow|sqrt|sin|cos|tan|random|randomSeed|tone|noTone|Serial|begin|print|println|write|attach|detach|read|round|floor|ceil|sq|bitRead|bitWrite)$/;
  function hlCode(src) {
    var out = "", i = 0, re = /(\/\/[^\n]*|\/\*[\s\S]*?(?:\*\/|$))|("(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?)|(^[ \t]*#\s*\w+)|\b(\d+(?:\.\d+)?)\b|\b([A-Za-z_]\w*)\b/gm, m;
    while ((m = re.exec(src))) {
      out += esc(src.slice(i, m.index)); i = re.lastIndex;
      var t = esc(m[0]), cls = m[1] ? "k-com" : m[2] ? "k-str" : m[3] ? "k-pre" : m[4] ? "k-num" : TYPES_RE.test(m[5]) ? "k-type" : CTL_RE.test(m[5]) ? "k-ctl" : CONST_RE.test(m[5]) ? "k-const" : FN_RE.test(m[5]) ? "k-fn" : "";
      out += cls ? '<span class="' + cls + '">' + t + "</span>" : t;
      if (m[0] === "") re.lastIndex++;
    }
    return out + esc(src.slice(i)) + "\n";
  }
  var charW = 0;
  function measure() { var c = document.createElement("canvas").getContext("2d"); var cs = getComputedStyle(ta); c.font = cs.fontSize + " " + cs.fontFamily; charW = c.measureText("0000000000").width / 10 || 8.4; }
  var errLine = null;
  function refreshEditor() {
    var v = ta.value; hl.innerHTML = hlCode(v);
    var lines = v.split("\n"), n = lines.length, g = "";
    for (var i = 1; i <= n; i++) g += (i === errLine ? '<span class="err">' + i + "</span>" : i) + "\n";
    gut.innerHTML = g;
    if (!charW) measure();
    var longest = 0; lines.forEach(function (l) { var w = l.replace(/\t/g, "  ").length; if (w > longest) longest = w; });
    var lh = parseFloat(getComputedStyle(ta).lineHeight) || 22;
    ta.style.width = Math.max(ed.clientWidth - gut.offsetWidth, longest * charW + 40) + "px";
    ta.style.height = Math.max(ed.clientHeight, n * lh + 24) + "px";
    hl.style.width = ta.style.width;
    var eb = $("ua-errbar"); if (errLine) { eb.hidden = false; eb.style.top = (10 + (errLine - 1) * lh) + "px"; } else eb.hidden = true;
  }
  function setErr(line) { errLine = line || null; refreshEditor(); if (line) { var lh = parseFloat(getComputedStyle(ta).lineHeight) || 22; ed.scrollTop = Math.max(0, (line - 4) * lh); } }
  var modT;
  ta.addEventListener("input", function () { S.code = ta.value; errLine = null; refreshEditor(); save(); $("ua-mod").hidden = false; clearTimeout(modT); });
  ta.addEventListener("keydown", function (e) {
    if (e.key === "Tab" && !e.shiftKey) { e.preventDefault(); insert("  "); return; }
    if (e.key === "Enter" && !e.isComposing) {
      var s = ta.selectionStart, before = ta.value.slice(0, s), line = before.slice(before.lastIndexOf("\n") + 1), ind = /^[ \t]*/.exec(line)[0];
      if (/\{\s*$/.test(line)) ind += "  ";
      e.preventDefault(); insert("\n" + ind); return;
    }
    if (e.key === "}") { var s2 = ta.selectionStart, b2 = ta.value.slice(0, s2), ln = b2.slice(b2.lastIndexOf("\n") + 1); if (/^ {2,}$/.test(ln)) { ta.setSelectionRange(s2 - 2, s2); } }
  });
  function insert(t) {
    var s = ta.selectionStart, e = ta.selectionEnd;
    if (document.execCommand && document.execCommand("insertText", false, t)) return;
    ta.value = ta.value.slice(0, s) + t + ta.value.slice(e); ta.selectionStart = ta.selectionEnd = s + t.length; ta.dispatchEvent(new Event("input"));
  }
  window.addEventListener("resize", function () { charW = 0; refreshEditor(); });
  $("ua-copy").addEventListener("click", function () { try { navigator.clipboard.writeText(ta.value).then(function () { toast("نُسخ الكود."); }); } catch (e) { ta.select(); document.execCommand("copy"); toast("نُسخ الكود."); } });
  $("ua-dl").addEventListener("click", function () { var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([ta.value], { type: "text/plain" })); a.download = "sketch.ino"; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500); });

  /* ---------------- verify / upload / run ---------------- */
  function verify(quiet) {
    try { U.compile(ta.value); setErr(null); if (!quiet) log("✓ تم التحقق: الكود سليم وجاهز للرفع.", "ok", true); return true; }
    catch (e) { setErr(e.line); log("✗ خطأ في الكود" + (e.line ? " (السطر " + e.line + ")" : "") + ":\n" + e.message, "err", true); ui.err = true; renderBoard(); ui.err = false; return false; }
  }
  /* ---- real mode: avr-gcc on the compile service + ATmega328P emulator ---- */
  var REAL = (function () { try { return localStorage.getItem("cv.uno.mode") === "real"; } catch (e) { return false; } })();
  function setMode(real) {
    REAL = real; try { localStorage.setItem("cv.uno.mode", real ? "real" : "quick"); } catch (e) {}
    document.querySelectorAll("#ua-mode button").forEach(function (b) { b.setAttribute("aria-pressed", String((b.dataset.m === "real") === real)); });
  }
  document.querySelectorAll("#ua-mode button").forEach(function (b) { b.addEventListener("click", function () {
    var real = b.dataset.m === "real"; if (real === REAL) return; if (ui.runner) stopRun(); setMode(real);
    log(real ? "الوضع الحقيقي: يُترجَم الكود بمترجم avr-gcc الحقيقي ويعمل على معالج ATmega328P مُحاكى، فيقبل أي كود Arduino صحيح (المكتبات: Servo, LiquidCrystal, Wire, SPI, EEPROM, Stepper, DHT, SoftwareSerial…)." : "الوضع السريع: ترجمة مبسّطة داخل المتصفح بدون خادم، مناسبة للأكواد البسيطة.", "note", true);
  }); });
  setMode(REAL);
  function realCompile() {
    var url = ((window.CV_CONFIG && CV_CONFIG.COMPILER_URL) || "").replace(/\/$/, "");
    if (!url) return Promise.reject(new Error("خادم الترجمة غير مُعدّ."));
    return CV.cloud.authFetch(url + "/compile", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ code: ta.value }) })
      .then(function (r) { if (r.status === 401) throw new Error("سجّل الدخول لاستخدام الوضع الحقيقي."); if (r.status === 429) throw new Error("خادم الترجمة مشغول، حاول بعد لحظات."); return r.json(); },
        function () { throw new Error("تعذّر الوصول إلى خادم الترجمة. تحقق من الاتصال أو استخدم الوضع السريع."); });
  }
  function showRealErrors(txt) {
    var m = /sketch\.ino:(\d+)/.exec(txt || ""), line = m ? +m[1] - 0 : null;
    // the service prepends "#include <Arduino.h>" on a #line-reset header, so reported numbers already match the editor
    setErr(line); log("✗ فشلت الترجمة:\n" + String(txt || "").replace(/\/?sketch\.ino:/g, "السطر ").trim(), "err", true); ui.err = true; renderBoard(); ui.err = false;
  }
  function sizeNote(r) { return "حجم البرنامج: " + r.flash + " بايت من 32256 (" + Math.round(r.flash / 322.56) + "%) · المتغيرات: " + r.ram + " بايت من 2048 (" + Math.round(r.ram / 20.48) + "%)"; }
  $("ua-verify").addEventListener("click", function () {
    if (!REAL) return void verify(false);
    log("جارٍ الترجمة بمترجم avr-gcc…", "", true);
    realCompile().then(function (r) { if (r.ok) { setErr(null); log("✓ ترجمة ناجحة.\n" + sizeNote(r), "ok"); } else showRealErrors(r.errors); }, function (e) { log("✗ " + e.message, "err"); });
  });
  var serBuf = "";
  function serialOut(text) {
    var o = $("ua-ser");
    if (ui.baud !== ui.sbaud) text = text.replace(/[^\n]/g, function () { return "⸮�ÿ¿"[Math.floor(Math.random() * 4)]; });
    serBuf += text; if (serBuf.length > 40000) serBuf = serBuf.slice(-30000);
    o.textContent = serBuf; if ($("ua-auto").checked) o.scrollTop = o.scrollHeight;
    flash("TX");
  }
  var flT = {};
  function flash(id) { var el = $("uno-" + id); el.classList.add("on"); clearTimeout(flT[id]); flT[id] = setTimeout(function () { el.classList.remove("on"); }, 60); }
  $("ua-baud").addEventListener("change", function () { ui.sbaud = +this.value; if (ui.running && ui.baud !== ui.sbaud) log("سرعة الشاشة (" + ui.sbaud + ") لا تطابق Serial.begin(" + ui.baud + ")، لذلك تظهر رموز غريبة.", "note"); });
  $("ua-sin").addEventListener("submit", function (e) {
    e.preventDefault(); var t = $("ua-sin-t");
    if (!ui.runner) { toast("شغّل الكود أولًا (رفع وتشغيل) ثم أرسل الرسالة."); return; }
    ui.runner.input(t.value + $("ua-nl").value); t.value = ""; flash("RX");
  });
  $("ua-sclear").addEventListener("click", function () { serBuf = ""; $("ua-ser").textContent = ""; });

  function stopRun(msg, isErr) {
    if (ui.runner) { ui.runner.stop(); ui.runner = null; }
    ui.running = false; ui.pins = {}; ui.dirty = true;
    S.parts.forEach(function (p) { if (p.type === "btn") p.props.pressed = false; });
    $("ua-stop").disabled = true;
    if (msg) { log(msg, isErr ? "err" : "", false); ui.err = !!isErr; }
    renderAll(); ui.err = false;
  }
  function uploadReal() {
    var prog = $("ua-prog"), bar = prog.firstChild; prog.hidden = false; bar.style.width = "30%";
    ui.busy = true; $("ua-dot").className = "ua-dot busy"; $("ua-state").textContent = "Arduino Uno · جارٍ الترجمة…";
    log("جارٍ الترجمة بمترجم avr-gcc… (أول مرة قد تستغرق بضع ثوانٍ)", "", true);
    var done = function () { prog.hidden = true; ui.busy = false; $("ua-dot").className = "ua-dot"; $("ua-state").textContent = "Arduino Uno · متصل"; };
    realCompile().then(function (r) {
      done();
      if (!r.ok) return showRealErrors(r.errors);
      setErr(null); log("✓ تمت الترجمة والرفع.\n" + sizeNote(r), "ok"); startReal(r.hex);
    }, function (e) { done(); log("✗ " + e.message, "err"); });
  }
  function startReal(hex) {
    ui.err = false; ui.baud = 9600; var fail = null, fin;
    var doneP = new Promise(function (res) { fin = res; });
    try {
      var r = CV.avr.create(hex, {
        onPins: function (pins) { ui.pins = pins; ui.dirty = true; request(); },
        onSerial: function (text) { serialOut(text); },
        onBegin: function (b) { ui.baud = b; if (b !== ui.sbaud) log("Serial.begin(" + b + ") بينما الشاشة على " + ui.sbaud + " — غيّر السرعة في الشاشة التسلسلية لتقرأ الرسائل.", "note"); },
        onRx: function () { flash("RX"); },
        onError: function (m) { fin({ error: m }); },
        read: function (pin) { if (ui.dirty) solveNow(); var k = "D" + pin; return { v: ui.res.V(k), floating: ui.res.floating(k) }; }
      });
      ui.runner = { done: doneP, input: function (t) { r.serialIn(t); }, stop: function () { r.stop(); }, pins: function () { return ui.pins; } };
      r.start();
    } catch (e) { log("✗ " + e.message, "err"); return; }
    ui.running = true; ui.pins = {}; ui.dirty = true; $("ua-stop").disabled = false; renderAll(); ctrlSig = ""; renderCtrl();
    var me = ui.runner;
    me.done.then(function (x) { if (ui.runner !== me) return; if (x && x.error) { stopRun("✗ " + x.error, true); ui.err = true; renderBoard(); } });
  }
  function upload() {
    audio();
    if (ui.runner) stopRun();
    if (REAL) return uploadReal();
    if (!verify(true)) return;
    var prog = $("ua-prog"), bar = prog.firstChild; prog.hidden = false; bar.style.width = "0";
    ui.busy = true; $("ua-dot").className = "ua-dot busy"; $("ua-state").textContent = "Arduino Uno · جارٍ الرفع…";
    log("جارٍ الترجمة…", "", true);
    var steps = 0, timer = setInterval(function () {
      steps++; bar.style.width = Math.min(100, steps * 14) + "%"; flash(steps % 2 ? "RX" : "TX");
      if (steps === 3) log("جارٍ الرفع إلى Arduino Uno…");
      if (steps >= 8) {
        clearInterval(timer); prog.hidden = true; ui.busy = false;
        log("✓ تم الرفع. البرنامج يعمل الآن.", "ok");
        start();
      }
    }, 110);
  }
  function start() {
    ui.err = false; ui.baud = 9600;
    try {
      ui.runner = U.run(ta.value, {
        onPins: function (pins) { ui.pins = pins; ui.dirty = true; request(); },
        onSerial: function (text, note) { if (note) log(note.trim(), "note"); else serialOut(text); },
        onBegin: function (b) { ui.baud = b; if (b !== ui.sbaud) log("Serial.begin(" + b + ") بينما الشاشة على " + ui.sbaud + " — غيّر السرعة في الشاشة التسلسلية لتقرأ الرسائل.", "note"); },
        read: function (pin) { if (ui.dirty) solveNow(); return { v: ui.res.V("D" + pin), floating: ui.res.floating("D" + pin) }; }
      });
    } catch (e) { log("✗ " + e.message, "err"); setErr(e.line); return; }
    ui.running = true; ui.pins = {}; ui.dirty = true; $("ua-stop").disabled = false; renderAll(); ctrlSig = ""; renderCtrl();
    var me = ui.runner;
    me.done.then(function (r) {
      if (ui.runner !== me) return;
      if (r && r.error) { stopRun("✗ توقف البرنامج: " + r.error, true); ui.err = true; renderBoard(); }
    });
  }
  $("ua-upload").addEventListener("click", upload);
  $("ua-stop").addEventListener("click", function () { stopRun("■ أُوقف البرنامج."); ctrlSig = ""; renderCtrl(); });

  /* ---------------- examples ---------------- */
  var EX = CV.unoExamples;
  $("ua-exs").innerHTML = EX.map(function (x) { return '<button type="button" class="ua-ex" data-ex="' + x.id + '" aria-pressed="false"><b>' + esc(x.title) + '</b><span class="en">' + esc(x.en) + '</span><span class="lv" aria-label="المستوى ' + x.level + '">' + [1, 2, 3].map(function (k) { return '<i class="' + (k <= x.level ? "on" : "") + '"></i>'; }).join("") + "</span></button>"; }).join("");
  $("ua-exs").addEventListener("click", function (e) { var b = e.target.closest(".ua-ex"); if (b) loadExample(b.dataset.ex, true); });
  function loadExample(id, ask) {
    var x = EX.filter(function (q) { return q.id === id; })[0]; if (!x) return;
    if (ask && (S.parts.length || S.wires.length || (S.code && S.code.trim() && S.code !== (EX.filter(function (q) { return q.id === S.ex; })[0] || {}).code)) && !confirm("تحميل المثال «" + x.title + "» يستبدل الدائرة والكود الحاليين. متابعة؟")) return;
    if (ui.runner) stopRun();
    push();
    S.parts = JSON.parse(JSON.stringify(x.parts)); S.wires = JSON.parse(JSON.stringify(x.wires)); S.code = x.code; S.ex = x.id;
    ta.value = x.code; errLine = null; refreshEditor(); $("ua-mod").hidden = true;
    ui.sel = null; layoutChanged(); showIdea();
    log("حُمِّل المثال «" + x.title + "». اضغط «رفع وتشغيل».", "", true);
  }
  function showIdea() {
    var x = EX.filter(function (q) { return q.id === S.ex; })[0], box = $("ua-idea");
    document.querySelectorAll(".ua-ex").forEach(function (b) { b.setAttribute("aria-pressed", String(!!x && b.dataset.ex === x.id)); });
    if (!x) { box.hidden = true; return; }
    box.innerHTML = "<b>" + esc(x.title) + ":</b> " + esc(x.idea); box.hidden = false;
  }

  /* ---------------- keyboard ---------------- */
  document.addEventListener("keydown", function (e) {
    var typing = /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName);
    if ((e.ctrlKey || e.metaKey) && (e.key === "u" || e.key === "U")) { e.preventDefault(); upload(); return; }
    if ((e.ctrlKey || e.metaKey) && (e.key === "r" || e.key === "R") && typing) { e.preventDefault(); verify(false); return; }
    if (typing) return;
    if ((e.ctrlKey || e.metaKey) && (e.key === "z" || e.key === "Z")) { e.preventDefault(); undo(); return; }
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === "Delete" || e.key === "Backspace") { if (ui.sel) { e.preventDefault(); delSel(); } return; }
    var k = e.key.toLowerCase();
    if (k === "w") setTool("wire"); else if (k === "v") setTool("select"); else if (k === "r") rotateSel();
    else if (e.key === "Escape") { ui.pending = null; if (ui.tool === "wire") setTool("select"); else select(null); }
  });

  /* ---------------- start ---------------- */
  // part frames for selection: drawn from the bounding boxes
  var origPart = D.part;
  D.part = function (p, r, sel) {
    var s = origPart(p, r, sel); if (!sel) return s;
    var b = D.BOX[p.type]; return s.replace(/<\/g>$/, '<rect class="u-frame" x="' + (b[0] - 3) + '" y="' + (b[1] - 3) + '" width="' + (b[2] + 6) + '" height="' + (b[3] + 6) + '" rx="5"/></g>');
  };
  var params = new URLSearchParams(location.search);
  if (params.get("ex")) { load(); loadExample(params.get("ex"), false); }
  else if (!load()) loadExample("led", false);
  else { ta.value = S.code; refreshEditor(); layoutChanged(); showIdea(); }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { charW = 0; refreshEditor(); });
  refreshEditor();
})();
