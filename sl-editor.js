/* CircuitVision — the Simulink editor of the Simulink section: a model canvas like Simulink's. Library Browser (search, tap or drag
   a block in), move blocks, wire port to port (electrical lines without arrows, signal lines with arrows), double-click (or the
   Parameters button) for the Block Parameters dialog, Ctrl+R to rotate, Delete, undo, then Run: the model is simulated by
   sl-engine.js, every Display shows its value on the canvas and every Scope opens below. Works with mouse and touch.
   CV.slEditor.mount(el, { model, onRun(res, model), onChange(model), storeKey }) → { get, set, run } */
(function () {
  "use strict";
  var CV = window.CV, SL = CV.sl, esc = SL.esc;
  var ERR = {
    NO_POWERGUI: ["النموذج يحتاج بلوك powergui: أضفه من Specialized Power Systems › Fundamental Blocks.", "The model needs a powergui block: add it from Specialized Power Systems › Fundamental Blocks."],
    TWO_POWERGUI: ["في النموذج أكثر من powergui: اترك واحدًا فقط.", "The model has more than one powergui: keep only one."],
    PHASOR: ["وضع Phasor غير مدعوم في معمل المنصة: اختر Discrete أو Continuous في powergui.", "Phasor mode is not supported in the platform's lab: choose Discrete or Continuous in powergui."],
    BAD_TIME: ["Stop time أو Sample time غير صحيح.", "Stop time or Sample time is not valid."],
    TOO_MANY_STEPS: ["عدد الخطوات كبير جدًا (Stop time ÷ Ts). كبّر Ts أو صغّر Stop time.", "Too many steps (Stop time ÷ Ts). Use a larger Ts or a shorter Stop time."],
    NO_CIRCUIT: ["لا توجد دائرة كهربائية في النموذج.", "There is no electrical circuit in the model."],
    NUMERIC: ["المحاكاة انفجرت عدديًا: تأكد من القيم ومن أن كل الدوائر موصّلة.", "The simulation blew up numerically: check the values and that every circuit is closed."],
    singular: ["الدائرة لا تُحل: غالبًا مصدر جهد مقصور أو مصدران على التوازي.", "The circuit cannot be solved: probably a shorted voltage source or two sources in parallel."]
  };
  function msg(e) { var k = Object.keys(ERR).filter(function (x) { return e && e.indexOf(x) === 0; })[0]; return k ? ERR[k] : [String(e), String(e)]; }
  SL.errMsg = msg;
  function T(x) { return CV.bi && CV.bi.mode && CV.bi.mode() === "en" ? x[1] : x[0]; }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  function mount(el, opt) {
    opt = opt || {};
    var M = clone(opt.model || { stop: "0.1", blocks: [], lines: [] }), undo = [], sel = null, selLine = null, view = null, live = {}, lastRes = null, busy = false;
    el.classList.add("sle");
    el.innerHTML =
      '<div class="sle-bar" dir="ltr">' +
        '<button type="button" class="sle-b" data-a="lib" title="Library Browser">☰ <span>Library</span></button>' +
        '<button type="button" class="sle-b sle-run" data-a="run" title="Run">▶ <span>Run</span></button>' +
        '<label class="sle-stop">Stop Time <input data-a="stop" spellcheck="false"></label>' +
        '<button type="button" class="sle-b" data-a="par" title="Block Parameters">⚙</button>' +
        '<button type="button" class="sle-b" data-a="rot" title="Rotate (Ctrl+R)">⟳</button>' +
        '<button type="button" class="sle-b" data-a="del" title="Delete">🗑</button>' +
        '<button type="button" class="sle-b" data-a="undo" title="Undo (Ctrl+Z)">↶</button>' +
        '<button type="button" class="sle-b" data-a="fit" title="Fit">⤢</button>' +
        '<button type="button" class="sle-b" data-a="zin">＋</button><button type="button" class="sle-b" data-a="zout">－</button>' +
      "</div>" +
      '<div class="sle-main"><aside class="sle-lib" dir="ltr"><div class="sle-lh"><b>Library Browser</b><button type="button" data-a="libx">×</button></div><input class="sle-q" placeholder="Search…" spellcheck="false"><div class="sle-tree"></div></aside>' +
      '<div class="sle-cv" tabindex="0"></div></div>' +
      '<div class="sle-st" aria-live="polite"></div><div class="sle-out"></div><div class="sle-dlgw" hidden></div>';
    var cv = el.querySelector(".sle-cv"), lib = el.querySelector(".sle-lib"), st = el.querySelector(".sle-st"), out = el.querySelector(".sle-out"), dw = el.querySelector(".sle-dlgw"), stopIn = el.querySelector("[data-a=stop]");
    stopIn.value = M.stop || "0.1";
    stopIn.addEventListener("change", function () { push(); M.stop = stopIn.value.trim() || "0.1"; changed(); });

    /* ---------- library ---------- */
    function libHTML(q) {
      q = (q || "").toLowerCase(); var h = "";
      SL.lib.forEach(function (g) {
        var inner = "";
        g[1].forEach(function (sub) {
          var items = sub[1].filter(function (t) { return !q || SL.blocks[t].n.toLowerCase().indexOf(q) > -1; });
          if (!items.length) return;
          inner += '<details' + (q ? " open" : "") + '><summary>' + esc(sub[0]) + "</summary>" + items.map(function (t) {
            var d = SL.blocks[t], mini = SL.drawModel({ blocks: [{ id: "x", t: t, x: 0, y: 0, p: {}, hideName: true }], lines: [] }, { pad: 4, fixed: true });
            return '<button type="button" class="sle-it" data-t="' + t + '"><span class="sle-ic">' + mini + "</span>" + esc(d.n) + "</button>";
          }).join("") + "</details>";
        });
        if (inner) h += '<details open class="sle-g"><summary>' + esc(g[0]) + "</summary>" + inner + "</details>";
      });
      return h || '<p class="sle-none">No blocks</p>';
    }
    var tree = el.querySelector(".sle-tree"), qIn = el.querySelector(".sle-q");
    tree.innerHTML = libHTML("");
    qIn.addEventListener("input", function () { tree.innerHTML = libHTML(qIn.value); });
    /* drag from the library (or tap: the block lands in the middle of the view) */
    tree.addEventListener("pointerdown", function (e) {
      var it = e.target.closest(".sle-it"); if (!it) return;
      e.preventDefault();
      var t = it.dataset.t, ghost = null, moved = false, x0 = e.clientX, y0 = e.clientY;
      function mv(ev) {
        if (!moved && Math.hypot(ev.clientX - x0, ev.clientY - y0) < 6) return;
        moved = true;
        if (!ghost) { ghost = document.createElement("div"); ghost.className = "sle-ghost"; ghost.textContent = SL.blocks[t].n; document.body.appendChild(ghost); }
        ghost.style.left = ev.clientX + 8 + "px"; ghost.style.top = ev.clientY + 8 + "px";
      }
      function upf(ev) {
        document.removeEventListener("pointermove", mv); document.removeEventListener("pointerup", upf);
        if (ghost) ghost.remove();
        var r = cv.getBoundingClientRect();
        if (moved) { if (ev.clientX >= r.left && ev.clientX <= r.right && ev.clientY >= r.top && ev.clientY <= r.bottom) { var p = toModel(ev.clientX, ev.clientY); add(t, p.x, p.y); } }
        else { var c = toModel(r.left + r.width / 2, r.top + r.height / 2); add(t, c.x + (Math.random() * 40 - 20), c.y + (Math.random() * 40 - 20)); if (window.innerWidth < 860) lib.classList.remove("open"); }
      }
      document.addEventListener("pointermove", mv); document.addEventListener("pointerup", upf);
    });
    function uniqName(base) { var names = {}; M.blocks.forEach(function (B) { names[B.name || SL.blocks[B.t].n] = 1; }); if (!names[base]) return base; for (var i = 1; ; i++) if (!names[base + i]) return base + i; }
    function add(t, x, y) {
      push();
      var d = SL.blocks[t], id = t + "_" + Math.random().toString(36).slice(2, 7);
      if (t === "powergui" && M.blocks.some(function (B) { return B.t === "powergui"; })) { status(["في النموذج powergui بالفعل.", "The model already has a powergui."], "bad"); undo.pop(); return; }
      M.blocks.push({ id: id, t: t, x: Math.round((x - d.w / 2) / 5) * 5, y: Math.round((y - d.h / 2) / 5) * 5, p: {}, r: 0, name: uniqName(d.n) });
      sel = id; selLine = null; changed();
    }

    /* ---------- view ---------- */
    function bounds() {
      var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      M.blocks.forEach(function (B) { var g = SL.geo(B); x0 = Math.min(x0, g.x); y0 = Math.min(y0, g.y); x1 = Math.max(x1, g.x + g.w); y1 = Math.max(y1, g.y + g.h + 20); });
      if (x0 > x1) return [0, 0, 400, 260];
      return [x0 - 30, y0 - 30, x1 - x0 + 60, y1 - y0 + 60];
    }
    function fit() {
      var b = bounds(), r = cv.getBoundingClientRect(), W = r.width || 600, H = r.height || 400, s = Math.min(W / b[2], H / b[3], 2.2);
      view = { s: s, x: b[0] + b[2] / 2 - W / s / 2, y: b[1] + b[3] / 2 - H / s / 2 };
    }
    function vb() { var r = cv.getBoundingClientRect(); return [view.x, view.y, (r.width || 600) / view.s, (r.height || 400) / view.s]; }
    function toModel(cx, cy) { var r = cv.getBoundingClientRect(); return { x: view.x + (cx - r.left) / view.s, y: view.y + (cy - r.top) / view.s }; }
    var extra = "", raf = 0;
    function draw() {
      if (!view) fit();
      var h = SL.drawModel(M, { vb: vb(), fixed: true, interactive: true, sel: sel, selLine: selLine, live: live });
      cv.innerHTML = h.replace("</svg>", extra + "</svg>");
    }
    function redraw() { if (raf) return; raf = requestAnimationFrame(function () { raf = 0; draw(); }); }
    function push() { undo.push(JSON.stringify(M)); if (undo.length > 60) undo.shift(); }
    function changed() { live = {}; draw(); if (opt.onChange) opt.onChange(M); if (opt.storeKey) try { localStorage.setItem(opt.storeKey, JSON.stringify(M)); } catch (e) {} }

    /* ---------- pointer on the canvas ---------- */
    var drag = null, lastTap = { id: null, t: 0 };
    function allPorts() { var a = []; M.blocks.forEach(function (B) { SL.geo(B).ports.forEach(function (p) { a.push({ ref: B.id + ":" + p.id, p: p }); }); }); return a; }
    function nearPort(x, y, except) { var best = null, bd = 16 / view.s + 4; allPorts().forEach(function (q) { if (q.ref === except) return; var d = Math.hypot(q.p.x - x, q.p.y - y); if (d < bd) { bd = d; best = q; } }); return best; }
    cv.addEventListener("pointerdown", function (e) {
      if (e.button > 0) return;
      cv.focus({ preventScroll: true });
      var m = toModel(e.clientX, e.clientY), ph = e.target.closest("[data-p]"), bl = e.target.closest(".sl-b"), lh = e.target.closest(".sl-lnhit");
      var pq = ph ? { ref: ph.getAttribute("data-p") } : nearPort(m.x, m.y);
      if (pq) {
        var pp = allPorts().filter(function (q) { return q.ref === pq.ref; })[0];
        drag = { kind: "wire", from: pq.ref, fp: pp.p, x: m.x, y: m.y };
      } else if (bl) {
        var id = bl.getAttribute("data-b"), B = M.blocks.filter(function (x) { return x.id === id; })[0], now = Date.now();
        if (lastTap.id === id && now - lastTap.t < 380) { lastTap = { id: null, t: 0 }; openDlg(id); return; }
        lastTap = { id: id, t: now };
        sel = id; selLine = null; drag = { kind: "move", B: B, dx: m.x - B.x, dy: m.y - B.y, snap: JSON.stringify(M), moved: false };
      } else if (lh) { selLine = +lh.getAttribute("data-l"); sel = null; drag = null; }
      else { sel = null; selLine = null; drag = { kind: "pan", x: e.clientX, y: e.clientY, vx: view.x, vy: view.y }; }
      cv.setPointerCapture(e.pointerId);
      draw(); e.preventDefault();
    });
    cv.addEventListener("pointermove", function (e) {
      if (!drag) return;
      var m = toModel(e.clientX, e.clientY);
      if (drag.kind === "move") { var nx = Math.round((m.x - drag.dx) / 5) * 5, ny = Math.round((m.y - drag.dy) / 5) * 5; if (nx !== drag.B.x || ny !== drag.B.y) { drag.B.x = nx; drag.B.y = ny; drag.moved = true; live = {}; redraw(); } }
      else if (drag.kind === "pan") { view.x = drag.vx - (e.clientX - drag.x) / view.s; view.y = drag.vy - (e.clientY - drag.y) / view.s; redraw(); }
      else if (drag.kind === "wire") {
        var tp = nearPort(m.x, m.y, drag.from), ex = tp ? tp.p.x : m.x, ey = tp ? tp.p.y : m.y;
        extra = '<polyline points="' + drag.fp.x + "," + drag.fp.y + " " + (/[lr]/.test(drag.fp.d) ? ex + "," + drag.fp.y : drag.fp.x + "," + ey) + " " + ex + "," + ey + '" fill="none" stroke="#1d6cf5" stroke-width="1.5" stroke-dasharray="4 3"/>' + (tp ? '<circle cx="' + ex + '" cy="' + ey + '" r="6" fill="none" stroke="#1d6cf5" stroke-width="1.5"/>' : "");
        redraw();
      }
    });
    function endDrag(e) {
      if (!drag) return;
      var d = drag; drag = null; extra = "";
      if (d.kind === "move" && d.moved) { undo.push(d.snap); changed(); return; }
      if (d.kind === "wire") {
        var m = toModel(e.clientX, e.clientY), tp = nearPort(m.x, m.y, d.from);
        if (tp) connect(d.from, tp.ref);
      }
      draw();
    }
    cv.addEventListener("pointerup", endDrag); cv.addEventListener("pointercancel", function () { drag = null; extra = ""; draw(); });
    cv.addEventListener("dblclick", function (e) { var bl = e.target.closest(".sl-b"); if (bl) openDlg(bl.getAttribute("data-b")); });
    cv.addEventListener("wheel", function (e) { e.preventDefault(); zoom(e.deltaY < 0 ? 1.15 : 1 / 1.15, e.clientX, e.clientY); }, { passive: false });
    function zoom(f, cx, cy) { var r = cv.getBoundingClientRect(); if (cx === undefined) { cx = r.left + r.width / 2; cy = r.top + r.height / 2; } var m = toModel(cx, cy); view.s = Math.max(0.3, Math.min(4, view.s * f)); view.x = m.x - (cx - r.left) / view.s; view.y = m.y - (cy - r.top) / view.s; draw(); }
    function kindOf(ref) { var s = SL.split(ref), B = M.blocks.filter(function (x) { return x.id === s[0]; })[0]; if (!B) return null; var p = SL.geo(B).ports.filter(function (q) { return q.id === s[1]; })[0]; return p ? p.k : null; }
    function connect(a, b) {
      if (SL.split(a)[0] === SL.split(b)[0]) return;
      var ka = kindOf(a), kb = kindOf(b);
      if ((ka === "e") !== (kb === "e")) { status(["لا يمكن توصيل منفذ كهربائي بمنفذ إشارة: مخرجات القياس إشارات Simulink.", "An electrical port cannot connect to a signal port: measurement outputs are Simulink signals."], "bad"); return; }
      if (ka !== "e") {
        if (ka === kb) { status(["خط الإشارة يصل مخرجًا (>) بمدخل (>).", "A signal line joins an output (>) to an input (>)."], "bad"); return; }
        if (ka === "i") { var t = a; a = b; b = t; }
        if (M.lines.some(function (l) { var e2 = SL.lineEnds(l); return e2[0] === b || e2[1] === b; })) { status(["هذا المدخل موصول بالفعل: احذف الخط القديم أولًا.", "That input is already connected: delete the old line first."], "bad"); return; }
      }
      if (M.lines.some(function (l) { var e2 = SL.lineEnds(l); return (e2[0] === a && e2[1] === b) || (e2[0] === b && e2[1] === a); })) return;
      push(); M.lines.push([a, b]); status(null); changed();
    }

    /* ---------- toolbar and keys ---------- */
    el.querySelector(".sle-bar").addEventListener("click", function (e) {
      var a = e.target.closest("[data-a]"); if (!a) return; a = a.dataset.a;
      if (a === "lib") lib.classList.toggle("open");
      else if (a === "run") run();
      else if (a === "par") { if (sel) openDlg(sel); else status(["حدّد بلوكًا أولًا.", "Select a block first."], "bad"); }
      else if (a === "rot") rotate();
      else if (a === "del") del();
      else if (a === "undo") doUndo();
      else if (a === "fit") { fit(); draw(); }
      else if (a === "zin") zoom(1.25); else if (a === "zout") zoom(0.8);
    });
    el.querySelector("[data-a=libx]").addEventListener("click", function () { lib.classList.remove("open"); });
    cv.addEventListener("keydown", function (e) {
      if (e.key === "Delete" || e.key === "Backspace") { del(); e.preventDefault(); }
      else if ((e.ctrlKey || e.metaKey) && (e.key === "r" || e.key === "R")) { rotate(); e.preventDefault(); }
      else if ((e.ctrlKey || e.metaKey) && (e.key === "z" || e.key === "Z")) { doUndo(); e.preventDefault(); }
      else if ((e.ctrlKey || e.metaKey) && (e.key === "t" || e.key === "T" || e.key === "Enter")) { run(); e.preventDefault(); }
    });
    function rotate() { if (!sel) return; push(); M.blocks.forEach(function (B) { if (B.id === sel) B.r = ((B.r || 0) + 90) % 360; }); changed(); }
    function del() {
      if (sel) { push(); M.blocks = M.blocks.filter(function (B) { return B.id !== sel; }); M.lines = M.lines.filter(function (l) { var e2 = SL.lineEnds(l); return SL.split(e2[0])[0] !== sel && SL.split(e2[1])[0] !== sel; }); sel = null; changed(); }
      else if (selLine !== null) { push(); M.lines.splice(selLine, 1); selLine = null; changed(); }
    }
    function doUndo() { if (!undo.length) return; M = JSON.parse(undo.pop()); stopIn.value = M.stop || "0.1"; sel = null; selLine = null; changed(); }

    /* ---------- Block Parameters dialog ---------- */
    function openDlg(id) {
      var B = M.blocks.filter(function (x) { return x.id === id; })[0]; if (!B) return;
      dw.hidden = false; dw.innerHTML = SL.dialog(B, { editable: true }) + '<p class="sle-derr" hidden></p>';
      dw.querySelector(".sl-dt i").onclick = close;
      function close() { dw.hidden = true; dw.innerHTML = ""; cv.focus({ preventScroll: true }); }
      function apply() {
        var d = SL.blocks[B.t], np = clone(B.p || {}), bad = null;
        d.par.forEach(function (q) {
          var f = dw.querySelector('[data-k="' + q.k + '"]'); if (!f) return;
          var v = q.t === "b" ? f.checked : f.value.trim();
          if (q.t === "n" || q.t === "v") { try { var x = SL.evalExpr(v); if (q.t === "n" && Array.isArray(x)) throw 0; } catch (e) { bad = bad || q.l; } }
          np[q.k] = v;
        });
        var er = dw.querySelector(".sle-derr");
        if (bad) { er.hidden = false; er.textContent = "Error evaluating parameter '" + bad.replace(/:$/, "") + "'"; return false; }
        push(); B.p = np;
        if (B.t === "powergui" || true) {}
        changed(); return true;
      }
      dw.querySelector(".sl-db").addEventListener("click", function (e) {
        var b = e.target.closest("[data-act]"); if (!b) return;
        var a = b.dataset.act;
        if (a === "ok") { if (apply()) close(); } else if (a === "apply") apply(); else if (a === "cancel") close();
        else if (a === "help") { var er = dw.querySelector(".sle-derr"); er.hidden = false; er.textContent = SL.blocks[B.t].path || ""; }
      });
      var f0 = dw.querySelector("input,select"); if (f0 && window.innerWidth > 860) f0.focus();
    }

    /* ---------- run ---------- */
    function status(x, cls) { st.className = "sle-st" + (cls ? " " + cls : ""); st.textContent = x ? T(x) : ""; }
    function run() {
      if (busy) return; busy = true; status(["جاري المحاكاة…", "Simulating…"], "run");
      el.classList.add("busy");
      setTimeout(function () {
        var res; try { res = SL.run(clone(M)); } catch (e) { res = { ok: false, err: e.message, warn: [] }; }
        busy = false; el.classList.remove("busy"); lastRes = res;
        if (!res.ok) { live = {}; draw(); out.innerHTML = ""; status(msg(res.err), "bad"); if (opt.onRun) opt.onRun(res, M); return; }
        live = res.displays; draw();
        var w = (res.warn || []).filter(function (x) { return /^OPEN/.test(x) && !/:(o1|v|i|mag|phase|PQ|Vabc|Iabc|P)$/.test(x) || /NO_GROUND|MIX|TWO_SRC/.test(x); });
        status(w.length ? ["انتهت المحاكاة مع تنبيه: " + warnTxt(w[0])[0], "Finished with a warning: " + warnTxt(w[0])[1]] : ["انتهت المحاكاة (" + res.steps + " خطوة، Ts = " + SL.fmt(res.dt) + " s).", "Simulation finished (" + res.steps + " steps, Ts = " + SL.fmt(res.dt) + " s)."], w.length ? "warn" : "ok");
        scopes(res);
        if (opt.onRun) opt.onRun(res, M);
      }, 30);
    }
    function warnTxt(w) {
      var s = w.split(" "), r = (s[1] || "").split(":"), B = M.blocks.filter(function (x) { return x.id === r[0]; })[0], nm = B ? (B.name || SL.blocks[B.t].n).replace(/\n/g, " ") : r[0];
      if (s[0] === "OPEN") return ["المنفذ " + r[1] + " في «" + nm + "» غير موصول", "port " + r[1] + " of '" + nm + "' is unconnected"];
      if (s[0] === "NO_GROUND") return ["لا يوجد Ground في الدائرة", "there is no Ground in the circuit"];
      return [w, w];
    }
    function scopes(res) {
      var h = "";
      M.blocks.forEach(function (B) {
        if (B.t !== "Scope" || !res.scopes[B.id]) return;
        h += '<div class="sl-scw" dir="ltr"><div class="sl-sct"><span>' + esc((B.name || "Scope").replace(/\n/g, " ")) + '</span><i>▶ ⏸ ⏹ 🔍 📏</i></div>' + SL.drawScope(res, B.id, { w: 760, h: 300 + 90 * Math.max(0, res.scopes[B.id].length - 1) }) + "</div>";
      });
      out.innerHTML = h;
    }
    function set(m) { M = clone(m); stopIn.value = M.stop || "0.1"; sel = null; selLine = null; undo = []; live = {}; out.innerHTML = ""; status(null); view = null; draw(); }
    if (window.ResizeObserver) new ResizeObserver(function () { if (view) draw(); }).observe(cv);
    requestAnimationFrame(function () { fit(); draw(); });
    return { get: function () { return clone(M); }, set: set, run: run, last: function () { return lastRes; }, status: status, fit: function () { fit(); draw(); } };
  }
  CV.slEditor = { mount: mount };
})();
