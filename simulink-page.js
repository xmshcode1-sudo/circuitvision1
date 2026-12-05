/* CircuitVision — the Simulink hub (simulink.html): "Simulink · Specialized Power Systems".
   #  → the lessons by chapter; #sl-N → one lesson (video, blocks used, the steps with the model, dialogs and Scopes as they build up,
   theory vs simulation, and the hands-on task in the editor with its automatic check); #lab → the free lab. */
(function () {
  "use strict";
  var CV = window.CV, SL = CV.sl, esc = SL.esc, root = document.getElementById("sl-root");
  var Ls = SL.lessons;
  function ar(x) { return x[0]; }
  function done() { try { return JSON.parse(localStorage.getItem("cv.sl.done") || "{}"); } catch (e) { return {}; } }
  function setDone(id) { var d = done(); d[id] = 1; try { localStorage.setItem("cv.sl.done", JSON.stringify(d)); } catch (e) {} }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  function exCount(c) { var n = 0; (c.chapters || []).forEach(function (ch) { ch.lessons.forEach(function (l) { if (SL.examples && SL.examples[l.id]) n++; }); }); return n; }
  function hub(tab) {
    tab = tab || "basics";
    document.title = "Simulink — CircuitVision";
    var D = done(), h = '<div class="sl-head"><span class="code">Simulink · Simscape Electrical › Specialized Power Systems</span><h1>Simulink للمهندس الكهربائي</h1>' +
      "<p>نبني الدوائر في Simulink بمكتبة Specialized Power Systems خطوة بخطوة، بنفس البلوكات ونوافذ الإعدادات والـ Scope. كل درس فيه شرح مفصّل ومقطع، وكل رقم فيه محسوب بالمحاكاة ومقارن بالحل النظري، وفي آخره عملي تبنيه بنفسك في معمل المنصة ويتحقق منه تلقائيًا.</p></div>" +
      '<div class="card sl-lab-card"><div><b>معمل Simulink الحر</b><p>صفحة نموذج فارغة ومكتبة كاملة: ابنِ أي دائرة وشغّلها وشوف الـ Scope، بدون تثبيت MATLAB.</p></div><a class="btn btn-primary" href="#lab">افتح المعمل</a></div>';
    var TABS = [["basics", "أساسيات Simulink", Ls.length]].concat((CV.courses || []).filter(function (c) { return exCount(c); }).map(function (c) { return [c.id, c.ar, exCount(c)]; }));
    if (!TABS.some(function (x) { return x[0] === tab; })) tab = "basics";
    h += '<div class="ml-tabs" role="tablist" style="margin-top:22px">' + TABS.map(function (x) { return '<button type="button" role="tab" data-t="' + x[0] + '" aria-selected="' + (x[0] === tab) + '">' + esc(x[1]) + " (" + x[2] + ")</button>"; }).join("") + "</div>";
    if (tab === "basics") h += '<p class="muted">دروس في الأداة نفسها لا في مادة معينة: ما هو كل بلوك ومعناه وأين تجده في المكتبة، وكيف تضعه وتضبطه وتوصله وتشغّل وتقرأ النتيجة. لكل درس مقطع وتدريب عملي يصحّحه الموقع تلقائيًا.</p>';
    else h += '<p class="muted">لكل درس في هذا المقرر صفحته هنا: البلوكات المستخدمة، ونماذج الدرس مشغّلة، ومقارنة جواب الدرس بنتيجة المحاكاة، ومقطع الشرح. وفي كل درس بالمقرر اختصار يرجعك لهنا.</p>';
    if (tab === "basics") SL.chapters.forEach(function (c, k) {
      h += '<h3 class="sl-chap">' + esc(ar(c)) + '</h3><div class="sl-list">';
      Ls.filter(function (l) { return l.ch === k; }).forEach(function (l) {
        var n = Ls.indexOf(l) + 1, vd = CV.videoDur && CV.videoDur[l.id];
        h += '<a class="card sl-item" href="#' + l.id + '"><span class="n">الدرس ' + n + "</span><b>" + esc(l.ar) + '</b><span class="m ltr">' + esc(l.en) + '</span><span class="m">' + l.steps.length + " خطوات · عملي" + (vd ? " · فيديو " + vd : "") + "</span>" + (D[l.id] ? '<span class="done">✓ أنجزت العملي</span>' : "") + "</a>";
      });
      h += "</div>";
    });
    (CV.courses || []).forEach(function (c) {
      var any = (c.chapters || []).some(function (ch) { return ch.lessons.some(function (l) { return SL.examples && SL.examples[l.id]; }); });
      if (!any || c.id !== tab) return;
      var cnt = 0, vcnt = 0; c.chapters.forEach(function (ch) { ch.lessons.forEach(function (l) { if (SL.examples[l.id]) { cnt++; if (CV.videoDur && CV.videoDur["slx-" + l.id]) vcnt++; } }); });
      h += '<details open class="sl-course card" style="padding:4px 14px;margin:10px 0"><summary style="cursor:pointer;font-weight:700;font-size:17px;padding:10px 0">' + esc(c.ar) + ' <span class="muted small" style="font-weight:400">· ' + cnt + " درسًا · " + vcnt + " مقطعًا</span></summary>";
      c.chapters.forEach(function (ch) {
        var ls = ch.lessons.filter(function (l) { return SL.examples && SL.examples[l.id]; });
        if (!ls.length) return;
        h += '<h4 class="sl-chap" style="font-size:15px;opacity:.85">' + esc(ch.ar) + '</h4><div class="sl-list">';
        ls.forEach(function (l, i) {
          var vd = CV.videoDur && CV.videoDur["slx-" + l.id];
          h += '<a class="card sl-item" href="#ex-' + l.id + '"><span class="n">الدرس ' + (ch.lessons.indexOf(l) + 1) + "</span><b class=\"ltr\">" + esc(l.en) + '</b><span class="m">' + SL.examples[l.id].length + " أمثلة · محاكاة" + (vd ? " · فيديو " + vd : "") + "</span></a>";
        });
        h += "</div>";
      });
      h += "</details>";
    });
    root.innerHTML = h;
    Array.prototype.forEach.call(root.querySelectorAll("[data-t]"), function (b) { b.onclick = function () { history.replaceState(null, "", "#t-" + b.dataset.t); hub(b.dataset.t); }; });
  }

  function findLesson(id) {
    var r = null;
    (CV.courses || []).forEach(function (c) { (c.chapters || []).forEach(function (ch) { ch.lessons.forEach(function (l, i) { if (l.id === id) r = { c: c, ch: ch, l: l, i: i }; }); }); });
    return r;
  }
  function exLesson(id) {
    var f = findLesson(id), X = SL.examples[id];
    document.title = f.l.en + " — Simulink — CircuitVision";
    var types = [];
    X.forEach(function (E) { SL.exModel(E).blocks.forEach(function (B) { if (types.indexOf(B.t) < 0 && SL.blocks[B.t]) types.push(B.t); }); });
    var flat = []; f.c.chapters.forEach(function (ch) { ch.lessons.forEach(function (l) { if (SL.examples[l.id]) flat.push(l); }); });
    var k = flat.indexOf(f.l);
    var h = '<nav class="crumbs"><a href="#">Simulink</a><span>›</span><span>' + esc(f.c.ar) + "</span><span>›</span><span>" + esc(f.ch.ar) + "</span></nav>";
    h += '<div class="sl-head"><span class="code">' + esc(f.c.ar) + " · الدرس " + (f.i + 1) + '</span><h1 class="ltr">' + esc(f.l.en) + '</h1><p><a class="btn btn-ghost btn-sm" href="lesson.html#' + id + '">← افتح الدرس نفسه</a></p></div>';
    h += '<section class="card sl-sec"><h2>البلوكات المستخدمة</h2><div class="sl-blocks">' + types.map(function (t) {
      var d = SL.blocks[t]; return '<div class="sl-bk"><div class="ic">' + SL.drawModel({ blocks: [{ id: "x", t: t, x: 0, y: 0, p: {}, hideName: true }], lines: [] }, { pad: 6, fixed: true }) + "</div><div><b>" + esc(d.n) + '</b><div class="path">' + esc(d.path) + "</div></div></div>";
    }).join("") + "</div></section>";
    h += '<section class="card sl-sec" id="sl-ex-slot" data-id="' + id + '"><h2>نماذج الدرس</h2>' + SL.exHTML(id) + "</section>";
    h += '<div class="sl-pn">' + (k > 0 ? '<a class="btn btn-ghost" href="#ex-' + flat[k - 1].id + '">→ الدرس السابق</a>' : "<span></span>") + (k < flat.length - 1 ? '<a class="btn btn-ghost" href="#ex-' + flat[k + 1].id + '">الدرس التالي ←</a>' : "<span></span>") + "</div>";
    root.innerHTML = h;
    SL.exMount(document.getElementById("sl-ex-slot"), id);
  }

  /* the visual of one step */
  function envStart() {
    return '<div class="sl-win"><div class="wt"><span>MATLAB — Command Window</span><span>— ▢ ×</span></div><div class="sl-envw"><div class="sl-cmd"><span class="pr">&gt;&gt;</span> simulink</div>' +
      '<div class="sl-start"><div class="on"><b></b>Blank Model</div><div><b></b>Blank Subsystem</div><div><b></b>Blank Library</div></div></div></div>';
  }
  function envLib(t) {
    var d = SL.blocks[t], parts = d.path.split(" › "), h = '<div class="sl-win"><div class="wt"><span>Simulink Library Browser</span><span>🔍 ' + esc(d.n) + '</span></div><div class="sl-envw sl-libm">';
    parts.forEach(function (p, k) { h += '<div class="r" style="padding-left:' + (6 + k * 14) + 'px">▾ ' + esc(p) + "</div>"; });
    h += '<div class="r on" style="padding-left:' + (6 + parts.length * 14) + 'px">' + esc(d.n) + '</div><div class="s" style="padding-left:' + (6 + parts.length * 14) + 'px">AC Voltage Source · Controlled Voltage Source · Three-Phase Source …</div></div></div>';
    return h;
  }
  function modelWin(L, M, show, live, title) {
    return '<div class="sl-win"><div class="wt"><span>' + esc(title || L.id.replace("-", "_") + ".slx") + "</span><span>— ▢ ×</span></div>" + SL.drawModel(M, { show: show, live: live, fixed: true }) + "</div>";
  }
  var cache = {};
  function runStep(L, k) {
    var key = L.id + ":" + k; if (cache[key]) return cache[key];
    var s = SL.stepModel(L, k); return (cache[key] = { s: s, res: SL.run(clone(s.M)) });
  }
  function lesson(id) {
    var L = Ls.filter(function (x) { return x.id === id; })[0], n = Ls.indexOf(L) + 1, vd = CV.videoDur && CV.videoDur[id];
    document.title = L.ar + " — Simulink — CircuitVision";
    var types = [];
    L.model.blocks.forEach(function (B) { if (types.indexOf(B.t) < 0) types.push(B.t); });
    var h = '<nav class="crumbs"><a href="#">Simulink</a><span>›</span><span>' + esc(ar(SL.chapters[L.ch])) + "</span></nav>";
    if (vd) h += '<div class="sl-vid"><video controls playsinline preload="none" poster="' + id + '.jpg" src="' + cvVideoUrl(id + ".mp4") + '"><track kind="subtitles" srclang="ar" label="العربية" src="' + id + '.ar.vtt" default></video></div>';
    h += '<div class="sl-head"><span class="code">الدرس ' + n + " · Simulink</span><h1>" + esc(L.ar) + '</h1><p class="ltr" style="color:var(--fg-3)">' + esc(L.en) + "</p><p>" + esc(ar(L.sum)) + "</p></div>";
    h += '<section class="card sl-sec"><h2>ماذا ستتعلم</h2><ul class="sl-goals">' + L.goals.map(function (g) { return "<li>" + esc(g[0]) + "</li>"; }).join("") + "</ul></section>";
    h += '<section class="card sl-sec"><h2>البلوكات المستخدمة</h2><div class="sl-blocks">' + types.map(function (t) {
      var d = SL.blocks[t]; return '<div class="sl-bk"><div class="ic">' + SL.drawModel({ blocks: [{ id: "x", t: t, x: 0, y: 0, p: {}, hideName: true }], lines: [] }, { pad: 6, fixed: true }) + "</div><div><b>" + esc(d.n) + '</b><div class="path">' + esc(d.path) + "</div><p>" + esc(d.brief[0]) + "</p></div></div>";
    }).join("") + "</div></section>";
    L.steps.forEach(function (s, k) {
      h += '<section class="card sl-sec" id="st' + k + '"><h2><span class="k">الخطوة ' + (k + 1) + "</span>" + esc(s.t[0]) + "</h2>" + s.txt.map(function (p) { return "<p>" + esc(p[0]) + "</p>"; }).join("") +
        (s.modNote ? '<div class="sl-mod">' + esc(s.modNote[1]) + "</div>" : "") + '<div class="sl-stepvis" data-k="' + k + '"><p class="sl-wait">جاري التحضير…</p></div></section>';
    });
    h += '<section class="card sl-sec"><h2>النظرية مقابل المحاكاة</h2><div id="sl-th"><p class="sl-wait">جاري تشغيل النموذج…</p></div>' + (L.theoryNote ? "<p>" + esc(L.theoryNote[0]) + "</p>" : "") + "</section>";
    var T = L.task;
    h += '<section class="card sl-sec sl-task" id="task"><h2><span class="k">عملي</span>دورك الآن</h2>' + T.txt.map(function (p) { return "<p>" + esc(p[0]) + "</p>"; }).join("") +
      (T.ask ? '<div class="sl-ask">' + T.ask.map(function (a, i) { return "<label>" + esc(a.l[0]) + ' <input class="input" data-i="' + i + '" inputmode="decimal"></label>'; }).join("") + "</div>" : "") +
      '<div class="sl-act"><button type="button" class="btn btn-ghost btn-sm" data-st="ref">نموذج الدرس</button><button type="button" class="btn btn-ghost btn-sm" data-st="parts">البلوكات فقط</button><button type="button" class="btn btn-ghost btn-sm" data-st="blank">صفحة فارغة</button><button type="button" class="btn btn-ghost btn-sm" data-st="sol">اعرض الحل</button></div>' +
      '<div id="sl-ed"></div><div class="sl-act"><button type="button" class="btn btn-primary" id="sl-check">تحقّق من عملي</button></div><div class="sl-res" id="sl-res"></div></section>';
    var i = Ls.indexOf(L);
    h += '<div class="sl-pn">' + (i > 0 ? '<a class="btn btn-ghost" href="#' + Ls[i - 1].id + '">→ ' + esc(Ls[i - 1].ar) + "</a>" : "<span></span>") + (i < Ls.length - 1 ? '<a class="btn btn-ghost" href="#' + Ls[i + 1].id + '">' + esc(Ls[i + 1].ar) + " ←</a>" : "") + "</div>";
    root.innerHTML = h;
    /* steps: drawn one by one so the page stays responsive */
    var k = 0;
    (function next() {
      if (k >= L.steps.length) { theory(L); return; }
      var s = L.steps[k], box = root.querySelector('.sl-stepvis[data-k="' + k + '"]'), v = "";
      if (!box) return;
      if (s.env === "start") v = '<div class="sl-vis one">' + envStart() + "</div>";
      else if (s.env === "lib") v = '<div class="sl-vis one">' + envLib(s.lib) + "</div>";
      else {
        var sm = SL.stepModel(L, k), r = s.run ? runStep(L, k).res : null, live = r && r.ok ? r.displays : null;
        var dlgB = s.dlg && sm.M.blocks.filter(function (B) { return B.id === s.dlg; })[0];
        v = '<div class="sl-vis' + (dlgB ? "" : " one") + '">' + modelWin(L, sm.M, sm.show, live) + (dlgB ? SL.dialog(dlgB) : "") + "</div>";
        if (r && !r.ok) v += '<p class="sl-wait">' + esc(SL.errMsg(r.err)[0]) + "</p>";
        if (r && r.ok && s.scope) v += '<div class="sl-scw"><div class="sl-sct"><span>' + esc(s.scope === "S" || s.scope === "Sc" ? "Scope" : s.scope) + '</span><i>▶ ⏸ ⏹ 🔍 📏</i></div>' + SL.drawScope(r, s.scope, { w: 760, h: 280 + 90 * Math.max(0, (r.scopes[s.scope] || []).length - 1), labels: s.labels, xlim: s.xlim }) + "</div>";
      }
      box.innerHTML = v; k++; setTimeout(next, 20);
    })();
    /* the task's editor */
    var key = "cv.sl.model." + L.id, saved = null; try { saved = JSON.parse(localStorage.getItem(key) || "null"); } catch (e) {}
    var ed = CV.slEditor.mount(document.getElementById("sl-ed"), { model: saved || startModel(L, T.start), storeKey: key });
    Array.prototype.forEach.call(root.querySelectorAll("[data-st]"), function (b) { b.onclick = function () { var m = startModel(L, b.dataset.st); ed.set(m); try { localStorage.setItem(key, JSON.stringify(m)); } catch (e) {} if (b.dataset.st === "sol") document.getElementById("sl-res").innerHTML = '<p>هذا هو الحل: شغّله واقرأ النتائج، ثم جرّب تبنيه بنفسك.</p>'; }; });
    document.getElementById("sl-check").onclick = function () {
      var M = ed.get(), out = document.getElementById("sl-res");
      out.className = "sl-res"; out.innerHTML = '<p class="sl-wait">جاري تشغيل نموذجك…</p>';
      setTimeout(function () {
        var res = SL.run(clone(M)), items = [];
        if (!res.ok) { out.innerHTML = '<ul><li class="no">✗ ' + esc(SL.errMsg(res.err)[0]) + "</li></ul>"; return; }
        (T.ask || []).forEach(function (a, i) {
          var inp = root.querySelector('.sl-ask [data-i="' + i + '"]'), v = parseFloat(String(inp.value).replace(",", ".").replace(/[^\d.eE+\-]/g, ""));
          var ok = isFinite(v) && Math.abs(v - a.ans) <= (a.tol || 0.01) * Math.max(1, Math.abs(a.ans)); inp.classList.toggle("good", ok); inp.classList.toggle("bad", !ok);
          items.push({ ok: ok, l: [a.l[0] + (ok ? "" : ": راجع الحساب"), a.l[1]] });
        });
        items = items.concat(T.check(res, M));
        var all = items.every(function (x) { return x.ok; });
        out.className = "sl-res" + (all ? " pass" : "");
        out.innerHTML = (all ? "<p><b>ممتاز! العملي صحيح ✓</b></p>" : "") + "<ul>" + items.map(function (x) { return '<li class="' + (x.ok ? "ok" : "no") + '">' + (x.ok ? "✓ " : "✗ ") + esc(x.l[0]) + "</li>"; }).join("") + "</ul>";
        if (all) setDone(L.id);
      }, 30);
    };
  }
  function startModel(L, mode) {
    var T = L.task;
    if (mode === "ref") return clone(L.model);
    if (mode === "sol") { var M = clone(L.model), r = T.sol(M); return r || M; }
    if (mode === "parts") {
      var parts = T.parts || L.model.blocks.map(function (B) { return B.t; }), x = 20, y = 20, out = [];
      parts.forEach(function (t, i) { var d = SL.blocks[t]; if (x + d.w > 640) { x = 20; y += 110; } out.push({ id: t + "_" + i, t: t, x: x, y: y, p: {}, r: 0, name: d.n + (parts.slice(0, i).filter(function (q) { return q === t; }).length || "") }); x += d.w + 50; });
      return { stop: L.model.stop, blocks: out, lines: [] };
    }
    return { stop: L.model.stop, blocks: [], lines: [] };
  }
  function theory(L) {
    var box = document.getElementById("sl-th"); if (!box) return;
    var r = SL.run(clone(L.model));
    if (!r.ok) { box.innerHTML = "<p>" + esc(SL.errMsg(r.err)[0]) + "</p>"; return; }
    box.innerHTML = '<div style="overflow-x:auto"><table class="sl-tbl"><tr><th>الكمية</th><th>الحل النظري</th><th>المحاكاة</th><th>الفرق</th></tr>' + L.theory.map(function (t) {
      var v = t.sim(r), d = t.abs ? Math.abs(v - t.th) : Math.abs(v - t.th) / Math.abs(t.th) * 100;
      return '<tr><td class="l">' + esc(t.l[0]) + '</td><td class="v">' + SL.fmt(t.th) + " " + t.u + '</td><td class="v">' + SL.fmt(v) + " " + t.u + '</td><td class="v ok">' + (t.abs ? SL.fmt(d) + " " + t.u : d.toFixed(2) + "%") + "</td></tr>";
    }).join("") + "</table></div>";
  }
  function lab() {
    document.title = "معمل Simulink — CircuitVision";
    root.innerHTML = '<nav class="crumbs"><a href="#">Simulink</a><span>›</span><span>المعمل الحر</span></nav><div class="sl-head"><h1>معمل Simulink الحر</h1><p>اسحب البلوكات من Library Browser (أو المسها لتنزل في وسط الصفحة)، وصّل من منفذ إلى منفذ، وانقر مرتين على أي بلوك لإعداداته، ثم Run. لا تنسَ powergui وGround. نموذجك يُحفظ في متصفحك.</p></div>' +
      '<div class="sl-act"><label class="small">افتح نموذج درس: <select class="select" id="sl-ex"><option value="">—</option>' + Ls.map(function (l, i) { return '<option value="' + l.id + '">' + (i + 1) + ". " + esc(l.ar) + "</option>"; }).join("") + '</select></label><button type="button" class="btn btn-ghost btn-sm" id="sl-new">نموذج جديد</button><button type="button" class="btn btn-ghost btn-sm" id="sl-exp">تصدير</button><label class="btn btn-ghost btn-sm">استيراد<input type="file" id="sl-imp" accept=".json,.cvsl" hidden></label></div><div id="sl-ed" class="sl-labwrap"></div>';
    var key = "cv.sl.model.lab", saved = null; try { saved = JSON.parse(localStorage.getItem(key) || "null"); } catch (e) {}
    var ed = CV.slEditor.mount(document.getElementById("sl-ed"), { model: saved || { stop: "0.1", blocks: [{ id: "pg", t: "powergui", x: 20, y: 20, p: { type: "Discrete", Ts: "1e-5" }, r: 0 }], lines: [] }, storeKey: key });
    var hx = /lab=([\w-]+)\.(\d+)/.exec(location.hash), EX = hx && SL.examples && SL.examples[hx[1]] && SL.examples[hx[1]][+hx[2]];
    if (EX) { var EM = SL.exModel(EX); delete EM._meas; ed.set(EM); var nt = document.createElement("p"); nt.className = "muted"; nt.innerHTML = "مثال من الدرس: <b>" + esc(EX.t[0]) + '</b> — <a href="lesson.html#' + hx[1] + '" style="color:var(--glow);text-decoration:underline">ارجع للدرس</a>'; root.querySelector(".sl-act").before(nt); }
    document.getElementById("sl-ex").onchange = function () { var L = Ls.filter(function (x) { return x.id === this.value; }, this)[0]; if (L) ed.set(L.model); };
    document.getElementById("sl-new").onclick = function () { ed.set({ stop: "0.1", blocks: [{ id: "pg", t: "powergui", x: 20, y: 20, p: { type: "Discrete", Ts: "1e-5" }, r: 0 }], lines: [] }); };
    document.getElementById("sl-exp").onclick = function () { var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([JSON.stringify(ed.get(), null, 1)], { type: "application/json" })); a.download = "model.cvsl"; a.click(); };
    document.getElementById("sl-imp").onchange = function () { var f = this.files[0]; if (!f) return; f.text().then(function (t) { try { var m = JSON.parse(t); if (m.blocks) ed.set(m); } catch (e) { alert("ملف غير صالح"); } }); };
  }
  function route() {
    var h = location.hash.slice(1);
    if (h === "lab" || /^lab=/.test(h)) lab(); else if (/^ex-/.test(h) && SL.examples[h.slice(3)] && findLesson(h.slice(3))) exLesson(h.slice(3)); else if (Ls.some(function (l) { return l.id === h; })) lesson(h); else hub(/^t-/.test(h) ? h.slice(2) : "basics");
    window.scrollTo(0, 0);
  }
  window.addEventListener("hashchange", route); route();
})();
