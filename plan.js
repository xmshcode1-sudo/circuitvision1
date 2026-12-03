/* CircuitVision — the study plan (plan.html).
   The student picks a course and the date of the exam; the plan spreads the lessons not finished yet over the days until then,
   puts each chapter's exam (exams.html) right after its lessons, and keeps the last days for the comprehensive exam and review.
   Saved per course in CV.store().plans[courseId] = { exam, start, days: [[item…]…], done: { key: true } }. */
(function () {
  "use strict";
  var CV = window.CV, S = CV.store, root = document.getElementById("pl-root");
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  var DAY = 86400000;
  function today() { var d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate()); }
  function iso(d) { return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
  function parse(s) { var p = String(s).split("-"); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function days(a, b) { return Math.round((b - a) / DAY); }
  function dname(d) { try { return d.toLocaleDateString("ar-SA-u-ca-gregory-nu-latn", { weekday: "long", day: "numeric", month: "long" }); } catch (e) { return iso(d); } }
  var COURSES = (CV.courses || []).filter(function (c) { return c.chapters.some(function (ch) { return ch.lessons.some(function (l) { return l.published && CV.lessons[l.id]; }); }); });
  function course(id) { return COURSES.filter(function (c) { return c.id === id; })[0]; }
  function lessonDone(id) { var d = S.get(); return !!(d.lessons && d.lessons[id]); }
  function examsOk() { return !!(CV.exams || window.CV_EXAMS_OK); }

  /* every item of a course in order: its lessons, then the chapter exam */
  function itemsOf(c, sel) {
    var out = [];
    c.chapters.forEach(function (ch) {
      var ls = ch.lessons.filter(function (l) { return l.published && CV.lessons[l.id]; });
      if (!ls.length) return;
      var all = ls; if (sel) ls = ls.filter(function (l) { return sel.indexOf(l.id) >= 0; });
      if (!ls.length) return;
      ls.forEach(function (l, i) { out.push({ k: "l:" + l.id, t: "lesson", id: l.id, title: ch.ar + " · الدرس " + (i + 1), sub: (CV.lessons[l.id].ar || l.en || "") }); });
      out.push({ k: "e:" + ch.id, t: "exam", id: "c:" + ch.id, title: "اختبار الفصل: " + ch.ar, sub: "اختبار قصير بوقت، من أسئلة دروس الفصل" });
    });
    return out;
  }
  function build(cid, examDate, from, sel) {
    var c = course(cid), start = from || today(), end = parse(examDate), n = days(start, end);
    if (n < 1) return null;
    var items = itemsOf(c, sel).filter(function (it) { return it.t !== "lesson" || !lessonDone(it.id); });
    var review = n >= 6 ? 2 : n >= 3 ? 1 : 0, study = Math.max(1, n - review), plan = [];
    for (var d = 0; d < study; d++) plan.push([]);
    var per = items.length / study;
    items.forEach(function (it, i) { plan[Math.min(study - 1, Math.floor(i / per))].push(it); });
    var fin = [{ k: "e:" + cid + ":all", t: "exam", id: "c:" + cid + ":all", title: "الاختبار الشامل: " + c.ar, sub: "25 سؤالًا من كل المادة، بوقت مثل الاختبار الحقيقي" },
      { k: "r:mistakes", t: "review", title: "راجع الدروس اللي أخطأت فيها", sub: "من صفحة نتيجة الاختبار الشامل" }];
    if (review === 2) { plan.push([fin[0]]); plan.push([fin[1], { k: "r:sl", t: "exam", id: "s:" + cid, title: "اختبار Simulink للمادة", sub: "قراءة نماذج أمثلة الدروس" }]); }
    else if (review === 1) plan.push(fin);
    else plan[plan.length - 1] = plan[plan.length - 1].concat(fin);
    return { exam: examDate, start: iso(start), days: plan, done: {}, sel: sel || null };
  }
  function itemDone(p, it) { return !!p.done[it.k] || (it.t === "lesson" && lessonDone(it.id)); }

  function selHtml(cid) {
    var c = course(cid); if (!c) return "";
    return '<details class="pl-sel"><summary>الدروس المطلوبة في الاختبار <span id="pl-selcnt"></span></summary><div class="pl-selbar"><button type="button" class="btn btn-ghost" id="pl-all">تحديد الكل</button><button type="button" class="btn btn-ghost" id="pl-none">إلغاء الكل</button></div><div class="pl-selbody">' +
      c.chapters.map(function (ch) {
        var ls = ch.lessons.filter(function (l) { return l.published && CV.lessons[l.id]; }); if (!ls.length) return "";
        return '<fieldset class="pl-ch"><legend><label><input type="checkbox" data-pch="' + ch.id + '" checked> ' + esc(ch.ar) + "</label></legend>" +
          ls.map(function (l, i) { return '<label class="pl-ls"><input type="checkbox" data-pl="' + l.id + '" data-in="' + ch.id + '" checked> <span>' + (i + 1) + ". " + esc(CV.lessons[l.id].ar || l.en || "") + "</span></label>"; }).join("") + "</fieldset>";
      }).join("") + "</div></details>";
  }
  function pickedSel() { var a = [], all = root.querySelectorAll("[data-pl]"); all.forEach(function (b) { if (b.checked) a.push(b.dataset.pl); }); return a.length === all.length ? null : a; }
  function wireSel() {
    var cnt = function () { var all = root.querySelectorAll("[data-pl]"), on = root.querySelectorAll("[data-pl]:checked"), e = document.getElementById("pl-selcnt"); if (e) e.textContent = "(" + on.length + " من " + all.length + ")"; };
    root.querySelectorAll("[data-pl]").forEach(function (b) { b.onchange = function () { var ch = root.querySelectorAll('[data-in="' + b.dataset.in + '"]'), on = root.querySelectorAll('[data-in="' + b.dataset.in + '"]:checked'), h = root.querySelector('[data-pch="' + b.dataset.in + '"]'); h.checked = on.length === ch.length; h.indeterminate = on.length > 0 && on.length < ch.length; cnt(); }; });
    root.querySelectorAll("[data-pch]").forEach(function (h) { h.onchange = function () { root.querySelectorAll('[data-in="' + h.dataset.pch + '"]').forEach(function (b) { b.checked = h.checked; }); cnt(); }; });
    var set = function (v) { return function () { root.querySelectorAll("[data-pl],[data-pch]").forEach(function (b) { b.checked = v; b.indeterminate = false; }); cnt(); }; };
    document.getElementById("pl-all").onclick = set(true); document.getElementById("pl-none").onclick = set(false); cnt();
  }
  var cur = null;
  function plans() { return S.get().plans || {}; }
  function save(cid, p) { S.patch(function (d) { d.plans = d.plans || {}; if (p) d.plans[cid] = p; else delete d.plans[cid]; }); }

  function draw() {
    var P = plans(), ids = Object.keys(P).filter(function (k) { return course(k); });
    if (!cur || !P[cur]) cur = ids[0] || null;
    var h = '<header class="pl-head"><h1>خطة المذاكرة</h1><p>اختر المادة وحدد موعد اختبارك، والمنصة توزّع عليك الدروس اللي ما خلصتها يومًا بيوم، وتحط اختبار كل فصل بعد دروسه، وتخلي آخر الأيام للاختبار الشامل والمراجعة.</p></header>';
    h += '<section class="card pl-new"><h2>' + (ids.length ? "خطة لمادة ثانية" : "سوّ خطتك") + '</h2><form id="pl-form"><label>المادة<select id="pl-c">' + COURSES.map(function (c) { return '<option value="' + c.id + '">' + esc(c.ar) + "</option>"; }).join("") + '</select></label>' +
      '<label>موعد الاختبار<input type="date" id="pl-d" required min="' + iso(new Date(today().getTime() + DAY)) + '"></label><button class="btn btn-primary" type="submit">أنشئ الخطة</button><div id="pl-selw" class="pl-selw">' + selHtml(COURSES[0] && COURSES[0].id) + '</div></form><p class="pl-msg" id="pl-msg" hidden></p></section>';
    if (ids.length) {
      h += '<div class="pl-tabs" role="tablist">' + ids.map(function (k) { var left = days(today(), parse(P[k].exam)); return '<button type="button" role="tab" data-c="' + k + '" aria-selected="' + (k === cur) + '">' + esc(course(k).ar) + ' <span>' + (left > 0 ? "باقي " + left + " يوم" : left === 0 ? "اليوم!" : "انتهى") + "</span></button>"; }).join("") + "</div>";
      h += planHTML(cur, P[cur]);
    }
    root.innerHTML = h;
    wireSel();
    document.getElementById("pl-c").onchange = function () { document.getElementById("pl-selw").innerHTML = selHtml(this.value); wireSel(); };
    document.getElementById("pl-form").onsubmit = function (e) {
      e.preventDefault(); var cid = document.getElementById("pl-c").value, d = document.getElementById("pl-d").value, m = document.getElementById("pl-msg"), sel = pickedSel();
      if (sel && !sel.length) { m.hidden = false; m.textContent = "اختر درسًا واحدًا على الأقل."; return; }
      var p = d && build(cid, d, null, sel); if (!p) { m.hidden = false; m.textContent = "اختر موعدًا بعد اليوم."; return; }
      save(cid, p); cur = cid; draw();
    };
    root.querySelectorAll("[data-c]").forEach(function (b) { b.onclick = function () { cur = b.dataset.c; draw(); }; });
    root.querySelectorAll("[data-chk]").forEach(function (b) { b.onchange = function () { var p = plans()[cur]; p.done[b.dataset.chk] = b.checked; save(cur, p); draw(); }; });
    var rp = document.getElementById("pl-re"); if (rp) rp.onclick = function () { var p = plans()[cur], np = build(cur, p.exam, null, p.sel); if (np) { np.done = p.done; save(cur, np); draw(); } };
    var dl = document.getElementById("pl-del"); if (dl) dl.onclick = function () { if (!dl.dataset.armed) { dl.dataset.armed = 1; dl.textContent = "تأكيد حذف الخطة"; return; } save(cur, null); cur = null; draw(); };
    var t = root.querySelector(".pl-day.today"); if (t && !draw.scrolled) { draw.scrolled = 1; t.scrollIntoView({ block: "center" }); }
  }
  function planHTML(cid, p) {
    var c = course(cid), st = parse(p.start), t0 = today(), all = 0, done = 0, late = 0;
    p.days.forEach(function (day, i) { day.forEach(function (it) { all++; if (itemDone(p, it)) done++; else if (days(st, t0) > i) late++; }); });
    var left = days(t0, parse(p.exam)), pct = all ? Math.round(100 * done / all) : 0;
    var h = '<section class="card pl-sum"><div><b>' + pct + '%</b><span>من الخطة</span></div><div><b>' + (left > 0 ? left : 0) + '</b><span>يوم على الاختبار</span></div><div><b class="' + (late ? "lo" : "") + '">' + late + '</b><span>متأخر عن الخطة</span></div>' +
      '<div class="pl-bar"><i style="width:' + pct + '%"></i></div><div class="pl-tools">' + (late ? '<button type="button" class="btn btn-primary btn-sm" id="pl-re">أعد توزيع الباقي من اليوم</button>' : '<button type="button" class="btn btn-ghost btn-sm" id="pl-re">أعد التوزيع</button>') + '<button type="button" class="btn btn-ghost btn-sm" id="pl-del">احذف الخطة</button></div></section>';
    h += '<div class="pl-days">' + p.days.map(function (day, i) {
      var d = new Date(st.getTime() + i * DAY), rel = days(t0, d), allD = day.every(function (it) { return itemDone(p, it); });
      var cls = rel === 0 ? " today" : rel < 0 ? " past" : "";
      return '<section class="card pl-day' + cls + (allD ? " done" : "") + '"><h3><span>' + (rel === 0 ? "اليوم · " : rel === 1 ? "بكرة · " : "") + esc(dname(d)) + '</span><i>اليوم ' + (i + 1) + "</i></h3>" + (day.length ? '<ul>' + day.map(function (it) {
        var href = it.t === "lesson" ? "lesson.html#" + it.id : it.t === "exam" ? "exams.html#run=" + encodeURIComponent(it.id) : "exams.html";
        var auto = it.t === "lesson" && lessonDone(it.id);
        return '<li class="' + (itemDone(p, it) ? "ok" : "") + '"><input type="checkbox" data-chk="' + esc(it.k) + '"' + (itemDone(p, it) ? " checked" : "") + (auto ? " disabled" : "") + ' aria-label="تم"><span class="pl-ic ' + it.t + '">' + (it.t === "lesson" ? "درس" : it.t === "exam" ? "اختبار" : "مراجعة") + '</span><a href="' + href + '"><b>' + esc(it.title) + "</b>" + (it.sub ? "<small>" + esc(it.sub) + "</small>" : "") + "</a></li>";
      }).join("") + "</ul>" : '<p class="muted">يوم راحة.</p>') + "</section>";
    }).join("") + '<section class="card pl-day pl-exam"><h3><span>' + esc(dname(parse(p.exam))) + '</span><i>يوم الاختبار</i></h3><p>اختبار ' + esc(c.ar) + '. بالتوفيق!</p></section></div>';
    return h;
  }
  draw();
})();
