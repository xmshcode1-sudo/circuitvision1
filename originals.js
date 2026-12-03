/* CircuitVision — the original assignment / tutorial questions (originals.html).
   Every question is the page of the student's own file (orig-data.js: images cut from the course PDFs, with their drawings),
   a pen scratchpad to work on, and — when the file comes with one — the file's own solution, hidden until asked for.
   "Solved" ticks are kept in CV.store().origDone[id]. */
(function () {
  "use strict";
  var CV = window.CV, S = CV.store, root = document.getElementById("og-root"), DATA = CV.orig || [], BASE = "hwimg/";
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  var COURSES = (CV.courses || []).filter(function (c) { return DATA.some(function (q) { return q.course === c.id; }); });
  var lessonInfo = {};
  (CV.allCourses || []).forEach(function (c) { c.chapters.forEach(function (ch, ci) { ch.lessons.forEach(function (l, li) { lessonInfo[l.id] = { ch: ch, chIdx: ci, idx: li, l: l, course: c.id }; }); }); });
  var st = { course: COURSES[0] && COURSES[0].id, ch: "all", only: "all", open: {}, pads: {} };
  (function fromHash() { var m = /course=([\w-]+)/.exec(location.hash); if (m && COURSES.some(function (c) { return c.id === m[1]; })) st.course = m[1]; })();
  function done() { return S.get().origDone || {}; }
  function setDone(id, v) { S.patch(function (d) { d.origDone = d.origDone || {}; if (v) d.origDone[id] = 1; else delete d.origDone[id]; }); }
  function lessonTitle(id) { var li = lessonInfo[id]; if (!li) return ""; var L = CV.lessons && CV.lessons[id]; return (L && L.ar) || li.l.en || ""; }
  function chaptersOf(course) {
    var seen = {}, out = [];
    DATA.forEach(function (q) { if (q.course !== course) return; var li = lessonInfo[q.lesson]; if (li && !seen[li.ch.id]) { seen[li.ch.id] = 1; out.push({ id: li.ch.id, ar: li.ch.ar, i: li.chIdx }); } });
    return out.sort(function (a, b) { return a.i - b.i; });
  }
  function list() {
    var d = done();
    return DATA.filter(function (q) {
      if (q.course !== st.course) return false;
      var li = lessonInfo[q.lesson]; if (!li) return false;
      if (st.ch !== "all" && li.ch.id !== st.ch) return false;
      if (st.only === "todo" && d[q.id]) return false;
      if (st.only === "sol" && !q.s.length) return false;
      return true;
    }).sort(function (a, b) { var x = lessonInfo[a.lesson], y = lessonInfo[b.lesson]; return x.chIdx - y.chIdx || x.idx - y.idx || (a.id < b.id ? -1 : 1); });
  }
  function card(q) {
    var d = done(), open = st.open[q.id];
    var h = '<article class="card og-card' + (d[q.id] ? " done" : "") + '" data-id="' + q.id + '"><div class="og-top"><span class="og-src">' + esc(q.src) + '</span><label><input type="checkbox" data-done="' + q.id + '"' + (d[q.id] ? " checked" : "") + '> حليتها</label></div>';
    h += q.q.map(function (f) { return '<img class="og-img" loading="lazy" decoding="async" alt="نص السؤال" src="' + BASE + f + '">'; }).join("");
    h += '<details class="og-pad"><summary>✏️ مسودة للحل بالقلم</summary><div class="og-pad-bar"><button type="button" class="btn btn-ghost" data-pen="pen">قلم</button><button type="button" class="btn btn-ghost" data-pen="eraser">ممحاة</button><button type="button" class="btn btn-ghost" data-clear="' + q.id + '">مسح الكل</button></div><canvas width="900" height="420" data-pad="' + q.id + '" aria-label="مسودة"></canvas></details>';
    if (q.s.length) {
      h += '<div class="og-act"><button type="button" class="btn ' + (open ? "btn-ghost" : "btn-primary") + '" data-sol="' + q.id + '">' + (open ? "أخفِ الحل" : "اعرض الحل من الملف") + '</button></div>';
      if (open) h += '<div class="og-sol">' + q.s.map(function (f) { return '<img class="og-img" loading="lazy" decoding="async" alt="الحل" src="' + BASE + f + '">'; }).join("") + "</div>";
    } else h += '<p class="og-note">هذا السؤال في الملف بدون حل. حلّه على المسودة أو الورقة وتأكد منه مع دكتورك أو زملائك.</p>';
    h += '<a class="og-link" href="lesson.html#' + q.lesson + '">راجع الدرس: ' + esc(lessonTitle(q.lesson)) + "</a></article>";
    return h;
  }
  function wirePads() {
    root.querySelectorAll("canvas[data-pad]").forEach(function (cv) {
      var id = cv.dataset.pad, cx = cv.getContext("2d"), tool = "pen", down = false, lx = 0, ly = 0, box = cv.closest(".og-pad");
      cx.lineCap = cx.lineJoin = "round";
      if (st.pads[id]) { var im = new Image(); im.onload = function () { cx.drawImage(im, 0, 0); }; im.src = st.pads[id]; box.open = true; }
      function pos(e) { var b = cv.getBoundingClientRect(); return [(e.clientX - b.left) * cv.width / b.width, (e.clientY - b.top) * cv.height / b.height]; }
      cv.onpointerdown = function (e) { down = true; cv.setPointerCapture(e.pointerId); var q = pos(e); lx = q[0]; ly = q[1]; if (tool === "pen") { cx.globalCompositeOperation = "source-over"; cx.fillStyle = "#0f172a"; cx.beginPath(); cx.arc(lx, ly, 1.5, 0, 7); cx.fill(); } e.preventDefault(); };
      cv.onpointermove = function (e) { if (!down) return; var q = pos(e); cx.globalCompositeOperation = tool === "pen" ? "source-over" : "destination-out"; cx.strokeStyle = "#0f172a"; cx.lineWidth = tool === "pen" ? 3 : 26; cx.beginPath(); cx.moveTo(lx, ly); cx.lineTo(q[0], q[1]); cx.stroke(); lx = q[0]; ly = q[1]; e.preventDefault(); };
      cv.onpointerup = cv.onpointercancel = function () { if (down) { down = false; st.pads[id] = cv.toDataURL("image/png"); } };
      box.querySelectorAll("[data-pen]").forEach(function (b) { b.onclick = function () { tool = b.dataset.pen; box.querySelectorAll("[data-pen]").forEach(function (x) { x.classList.toggle("btn-primary", x === b); }); }; });
      box.querySelector("[data-clear]").onclick = function () { cx.clearRect(0, 0, cv.width, cv.height); delete st.pads[id]; };
    });
  }
  function draw() {
    var L = list(), d = done(), all = DATA.filter(function (q) { return q.course === st.course; }), nd = all.filter(function (q) { return d[q.id]; }).length;
    var chs = chaptersOf(st.course);
    var h = '<header class="og-head"><h1>أسئلة الملفات الأصلية</h1><p>هذي أسئلة التتوريال والواجبات نفسها من ملفاتك، بدوائرها ورسوماتها كما هي. حلّها على المسودة بالقلم، وإذا الملف فيه حل تقدر تعرضه بعد ما تحاول.</p></header>';
    h += '<div class="og-tabs" role="tablist">' + COURSES.map(function (c) { return '<button type="button" role="tab" data-c="' + c.id + '" aria-selected="' + (c.id === st.course) + '">' + esc(c.ar) + "</button>"; }).join("") + "</div>";
    h += '<div class="og-bar"><select id="og-ch" aria-label="الفصل"><option value="all">كل الفصول</option>' + chs.map(function (c) { return '<option value="' + c.id + '"' + (c.id === st.ch ? " selected" : "") + ">" + esc(c.ar) + "</option>"; }).join("") + '</select>' +
      '<select id="og-only" aria-label="التصفية"><option value="all">كل الأسئلة</option><option value="todo"' + (st.only === "todo" ? " selected" : "") + '>اللي ما حليتها</option><option value="sol"' + (st.only === "sol" ? " selected" : "") + '>اللي لها حل في الملف</option></select>' +
      '<span class="og-count">' + L.length + " سؤال · حليت " + nd + " من " + all.length + "</span></div>";
    var lastCh = null, lastL = null;
    L.forEach(function (q) {
      var li = lessonInfo[q.lesson];
      if (li.ch.id !== lastCh) { h += '<h2 class="og-ch">' + esc(li.ch.ar) + "</h2>"; lastCh = li.ch.id; lastL = null; }
      if (q.lesson !== lastL) { h += '<h3 class="og-ls">' + (li.idx + 1) + ". " + esc(lessonTitle(q.lesson)) + "</h3>"; lastL = q.lesson; }
      h += card(q);
    });
    if (!L.length) h += '<p class="og-note">ما فيه أسئلة بهذه التصفية.</p>';
    root.innerHTML = h;
    root.querySelectorAll("[data-c]").forEach(function (b) { b.onclick = function () { st.course = b.dataset.c; st.ch = "all"; draw(); }; });
    document.getElementById("og-ch").onchange = function () { st.ch = this.value; draw(); };
    document.getElementById("og-only").onchange = function () { st.only = this.value; draw(); };
    root.querySelectorAll("[data-done]").forEach(function (b) { b.onchange = function () { setDone(b.dataset.done, b.checked); var y = window.scrollY; draw(); window.scrollTo(0, y); }; });
    root.querySelectorAll("[data-sol]").forEach(function (b) { b.onclick = function () { var id = b.dataset.sol, y = window.scrollY; st.open[id] = !st.open[id]; draw(); window.scrollTo(0, y); }; });
    wirePads();
  }
  draw();
})();
