/* CircuitVision — the exams section (exams.html).
   Three kinds of exams, all built from content the platform already checks:
   · course exams: the lessons' own quiz questions (CV.lessons[id].quiz), one exam per chapter and one comprehensive exam per course;
   · Simulink exams: "read the model": a model from the lesson examples (sl-examples*.js) or the Simulink lessons, drawn without its
     readings, and the student picks what a Display or the Scope shows (the answer is the lesson's answer, which the simulation reproduces);
   · MATLAB exams: "what does this script print?" from the lessons' MATLAB scripts (matlab-data.js: code + what Octave printed).
   · homework-style exams: generators modelled on the course assignments and tutorials (hw-*.js): fresh numbers every time, numeric / text / multiple-choice answers,
     step-by-step solutions in the review; the chapter and comprehensive exams draw from them too (lessons with no assignment keep the slide questions).
   Timed, one question at a time, then the score, the review with explanations and the lessons to revisit.
   Results go to the student's history (CV.store) and to Supabase (exam_results) for the owner's panel. */
(function () {
  "use strict";
  var CV = window.CV, S = CV.store, SL = CV.sl, root = document.getElementById("ex-root");
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function shuffle(a, rnd) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function rng(seed) { var s = seed >>> 0 || 1; return function () { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
  function fmt(v) { return SL && SL.fmt ? SL.fmt(v) : String(+(+v).toPrecision(4)); }
  var COURSES = (CV.courses || []).filter(function (c) { return c.chapters && c.chapters.some(function (ch) { return ch.lessons.some(function (l) { return l.published && CV.lessons[l.id] && (CV.lessons[l.id].quiz || []).length; }); }); });
  var CNAME = { "circuits-1": "الدوائر الكهربائية 1", "circuits-2": "الدوائر الكهربائية 2", "logic-design": "التصميم المنطقي", "signals-systems": "تحليل الإشارات والنظم", sps: "دروس Simulink (Specialized Power Systems)", intro: "أساسيات MATLAB" };
  (CV.courses || []).forEach(function (c) { CNAME[c.id] = c.ar; });
  function lessonTitle(id) { var L = CV.lessons && CV.lessons[id]; if (L && L.ar) return L.ar; var t = ""; (CV.courses || []).forEach(function (c) { c.chapters.forEach(function (ch) { ch.lessons.forEach(function (l, i) { if (l.id === id) t = ch.ar + " · الدرس " + (i + 1); }); }); }); return t || id; }
  function courseOfLesson(id) { return /^c1-/.test(id) ? "circuits-1" : /^c2-/.test(id) ? "circuits-2" : /^ld-/.test(id) ? "logic-design" : /^ss-/.test(id) ? "signals-systems" : "sps"; }

  /* ---------------- question banks ---------------- */
  /* 1. course exams: the lesson quizzes */
  function quizQs(lessonIds) {
    var out = [];
    lessonIds.forEach(function (id) {
      var L = CV.lessons[id]; if (!L || !L.quiz) return;
      L.quiz.forEach(function (q, k) {
        if (!q.options || q.options.length < 2 || !q.options.some(function (o) { return o.correct; })) return;
        out.push({ key: id + "#" + k, lesson: id, html: q.q, opts: q.options.map(function (o) { return { html: o.t, ok: !!o.correct, why: o.why || "" }; }) });
      });
    });
    return out;
  }
  /* 1b. homework-style generators (CV.hw.gens): one generator = one problem type, a new variant on every call */
  var HWG = (CV.hw && CV.hw.gens) || [];
  function hwFor(lessonIds) { return HWG.filter(function (g) { return lessonIds.indexOf(g.lesson) >= 0; }); }
  function mkHw(g, rnd) {
    var q = null, t = 0; while (!q && t++ < 8) q = g.gen(rnd); if (!q) return null;
    var base = { key: "hw:" + g.id, gen: g.id, lesson: q.lesson || g.lesson, src: g.src, html: q.html, steps: q.steps, kind: q.type, hw: q };
    if (q.type === "mc") base.opts = q.opts.map(function (o) { return { html: o.html, ok: o.ok, why: "" }; });
    return base;
  }
  function hwPick(gens, count, rnd) {          // `count` questions from `gens`, no generator twice until every one was used once
    var out = [], seen = {}, order = shuffle(gens, rnd), i = 0, guard = 0;
    while (out.length < count && order.length && guard++ < count * 6) {
      var g = order[i % order.length]; i++;
      var q = mkHw(g, rnd); if (!q) continue;
      var sig = g.id + "|" + q.html; if (seen[sig]) continue; seen[sig] = 1; out.push(q);
    }
    return out;
  }
  function mixed(ids, total, rnd) {            // ~60 % homework-style where the lessons have them, the rest from the lesson (slide) quizzes
    var gens = hwFor(ids), quiz = shuffle(quizQs(ids), rnd), nh = Math.min(gens.length, Math.round(total * 0.6));
    var hw = hwPick(gens, nh, rnd);
    return shuffle(hw.concat(quiz.slice(0, total - hw.length)), rnd);
  }
  /* 2. Simulink: read the model */
  function numOpts(v, rnd) {   // the right value and three wrong ones that look like the usual slips (×2, ÷2, sign, ×√2…)
    if (v === 0 || v === 1) return [0, 1].map(function (x) { return { v: x, ok: x === v }; });
    var cands = [v * 2, v / 2, -v, v * Math.SQRT2, v / Math.SQRT2, v * 1.5, v * 10, v / 10, v + 1, v - 1].filter(function (x) { return isFinite(x); });
    var seen = [fmt(v)], out = [{ v: v, ok: true }];
    shuffle(cands, rnd).forEach(function (x) { var s = fmt(x); if (out.length < 4 && seen.indexOf(s) < 0) { seen.push(s); out.push({ v: x, ok: false }); } });
    return out;
  }
  function cplx(z) { var m = Math.hypot(z[0], z[1]), a = Math.atan2(z[1], z[0]) * 180 / Math.PI; return fmt(m) + "∠" + (+a.toFixed(1)) + "°"; }
  function cOpts(z, rnd) {
    var m = Math.hypot(z[0], z[1]), a = Math.atan2(z[1], z[0]);
    var cands = [[2 * m, a], [m / 2, a], [m, -a], [m, a + Math.PI / 2], [m * Math.SQRT2, a], [m, a - Math.PI / 2]].map(function (p) { return [p[0] * Math.cos(p[1]), p[0] * Math.sin(p[1])]; });
    var out = [{ s: cplx(z), ok: true }], seen = [out[0].s];
    shuffle(cands, rnd).forEach(function (c) { var s = cplx(c); if (out.length < 4 && seen.indexOf(s) < 0) { seen.push(s); out.push({ s: s, ok: false }); } });
    return out;
  }
  function bdi(x) { return '<bdi dir="ltr">' + esc(x) + "</bdi>"; }
  function slBank() {
    var bank = {}; if (!SL || !SL.examples) return bank;
    function add(group, q) { (bank[group] = bank[group] || []).push(q); }
    Object.keys(SL.examples).forEach(function (id) {
      SL.examples[id].forEach(function (E, k) {
        var checks = [];
        Object.keys(E.exp || {}).forEach(function (q) { checks.push({ label: "قراءة القياس " + bdi(q), v: E.exp[q], meas: q }); });
        (E.at || []).forEach(function (a) { checks.push({ label: a[3] ? "قيمة " + bdi(a[0]) + " على الـ Scope" : "قيمة " + bdi(a[0]) + " عند " + bdi("t = " + fmt(a[1]) + " s"), v: a[2] }); });
        Object.keys(E.disp || {}).forEach(function (q) { checks.push({ label: "قراءة الـ Display: " + bdi(q), v: E.disp[q][1], disp: E.disp[q][0] }); });
        checks = checks.filter(function (c) { return typeof c.v === "number" ? isFinite(c.v) : Array.isArray(c.v) && c.v.length === 2; });
        if (checks.length) add(courseOfLesson(id), { key: "sl:" + id + ":" + k, lesson: id, ex: E, checks: checks });
      });
    });
    (SL.lessons || []).forEach(function (L) {
      var checks = (L.theory || []).map(function (x) { return { label: esc(x.l[0]) + (x.u ? " (" + bdi(x.u) + ")" : ""), v: x.th }; }).filter(function (c) { return typeof c.v === "number" && isFinite(c.v); });
      if (checks.length) add("sps", { key: "sl:" + L.id, sl: L, checks: checks });
    });
    return bank;
  }
  function slQuestion(item, rnd) {
    var c = item.checks[Math.floor(rnd() * item.checks.length)], E = item.ex, M, title, opts, ph = false;
    if (E) { M = SL.exModel(E); title = E.t[0]; } else { M = JSON.parse(JSON.stringify(item.sl.model)); title = item.sl.ar; }
    var pg = M.blocks.filter(function (b) { return b.t === "powergui"; })[0]; ph = !!(pg && /phasor/i.test(JSON.stringify(pg.p)));
    if (Array.isArray(c.v)) opts = ph ? cOpts(c.v, rnd).map(function (o) { return { html: '<bdi dir="ltr">' + esc(o.s) + "</bdi>", ok: o.ok }; }) : [{ html: '<bdi dir="ltr">' + esc(c.v.map(fmt).join(" , ")) + "</bdi>", ok: true }].concat([[2, 2], [0.5, 0.5], [1, -1]].map(function (f) { return { html: '<bdi dir="ltr">' + esc(c.v.map(function (x, i) { return fmt(x * f[i]); }).join(" , ")) + "</bdi>", ok: false }; }));
    else opts = numOpts(c.v, rnd).map(function (o) { return { html: '<bdi dir="ltr">' + esc(fmt(o.v)) + "</bdi>", ok: o.ok }; });
    var seenO = {}; opts = opts.filter(function (o) { if (seenO[o.html]) return false; seenO[o.html] = 1; return true; });
    if (opts.length < 2 || opts.filter(function (o) { return o.ok; }).length !== 1) return null;
    var live = {}, hi = {}, target = c.disp || (c.meas && M._meas && M._meas[c.meas] && M._meas[c.meas].disp);
    M.blocks.forEach(function (B) { if (B.t === "Display") live[B.id] = [B.id === target ? "?" : "…"]; });
    if (target) hi[target] = 1;
    var svg = ""; try { svg = SL.drawModel(M, { fixed: true, live: live, hi: hi }); } catch (e) {}
    return { key: item.key, lesson: item.lesson || null, slLesson: item.sl ? item.sl.id : null,
      html: '<p>في هذا النموذج: <b>' + esc(title) + '</b>. شغّله في ذهنك: ما ' + c.label + '؟</p><div class="ex-model" dir="ltr">' + svg + "</div>",
      opts: opts, why: "جواب الدرس، والمحاكاة تعطي القيمة نفسها." + (item.lesson ? " افتح المثال في معمل Simulink وشغّله لترى القراءة." : "") };
  }
  /* 3. MATLAB: what does it print */
  function mlBank() {
    var bank = {}; if (!CV.matlab) return bank;
    Object.keys(CV.matlab).forEach(function (sid) {
      var S0 = CV.matlab[sid], course = S0.course || "intro";
      (S0.sections || []).forEach(function (s, k) {
        if (s.fig || !s.out || !/\d/.test(s.out) || s.out.length > 160 || s.out.split("\n").length > 3 || !s.code || s.code.length > 650 || !selfContained(s.code)) return;
        (bank[course] = bank[course] || []).push({ key: "ml:" + sid + ":" + k, lesson: S0.lesson || null, code: s.code, out: s.out, t: s.t });
      });
    });
    return bank;
  }
  var BUILTIN = ("fprintf disp sprintf num2str mat2str sqrt abs angle real imag conj exp log log10 log2 sin cos tan asin acos atan atan2 sinh cosh tanh pi i j deg2rad rad2deg sum prod cumsum max min mean round floor ceil fix mod rem sign length numel size zeros ones eye linspace inv det norm dot cross " +
    "polyval roots conv deconv poly integral trapz diff find any all isempty true false Inf inf NaN nan end for if else elseif while break continue function return rank transpose sort abs factorial nchoosek compan residue tf step lsim " +
    "bitand bitor bitxor dec2bin bin2dec dec2hex hex2dec fliplr flipud reshape repmat kron cat horzcat vertcat sqrtm expm isreal floor upper lower strcat numel cumprod gcd lcm hypot nthroot sum2 eps realmax intmax double int8 uint8 logical char string strjoin").split(" ");
  function selfContained(code) {
    var c = code.replace(/%[^\n]*/g, "").replace(/'[^'\n]*'/g, "''").replace(/"[^"\n]*"/g, "");
    var def = {}; (c.match(/(^|[\n;,\s\[])([A-Za-z_]\w*)\s*(\([^)]*\))?\s*=(?!=)/g) || []).forEach(function (m) { var n = /([A-Za-z_]\w*)\s*(\([^)]*\))?\s*=$/.exec(m.trim()); if (n) def[n[1]] = 1; });
    (c.match(/\[([A-Za-z_\w\s,]+)\]\s*=/g) || []).forEach(function (m) { m.replace(/[A-Za-z_]\w*/g, function (x) { def[x] = 1; }); });
    (c.match(/@\(([^)]*)\)/g) || []).forEach(function (m) { m.replace(/[A-Za-z_]\w*/g, function (x) { def[x] = 1; }); });
    (c.match(/for\s+([A-Za-z_]\w*)/g) || []).forEach(function (m) { def[m.split(/\s+/)[1]] = 1; });
    var ids = c.replace(/\d+\.?\d*e[-+]?\d+/gi, "").match(/[A-Za-z_]\w*/g) || [];
    return ids.every(function (x) { return def[x] || BUILTIN.indexOf(x) > -1; });
  }
  function mlQuestion(item, rnd) {
    var nums = [], re = /-?\d+(?:\.\d+)?(?:e[-+]?\d+)?/gi, m;
    while ((m = re.exec(item.out))) if (!new RegExp("(^|[^\\w.])" + m[0].replace(/[.+-]/g, "\\$&") + "(?![\\w.])").test(item.code)) nums.push({ i: m.index, s: m[0] });
    var outs = [item.out];
    function variant(f) { var n = nums[Math.floor(rnd() * nums.length)], x = +n.s, y = f(x); if (!isFinite(y)) return null; var ys = String(+(+y).toPrecision(5)); if (ys === n.s) return null; return item.out.slice(0, n.i) + ys + item.out.slice(n.i + n.s.length); }
    var fs = shuffle([function (x) { return x * 2; }, function (x) { return x / 2; }, function (x) { return -x; }, function (x) { return x + 1; }, function (x) { return x * 10; }, function (x) { return x - 1; }, function (x) { return x / 10; }], rnd);
    for (var t = 0; t < fs.length && outs.length < 4; t++) { var v = nums.length ? variant(fs[t]) : null; if (v && outs.indexOf(v) < 0) outs.push(v); }
    if (outs.length < 3) { nums = []; re.lastIndex = 0; while ((m = re.exec(item.out))) nums.push({ i: m.index, s: m[0] }); for (t = 0; t < fs.length && outs.length < 4; t++) { v = variant(fs[t]); if (v && outs.indexOf(v) < 0) outs.push(v); } }
    return { key: item.key, lesson: item.lesson, html: '<p>ماذا يطبع هذا الكود في نافذة الأوامر؟</p><pre class="ex-code" dir="ltr">' + esc(item.code) + "</pre>",
      opts: outs.map(function (o, i) { return { html: '<pre class="ex-out" dir="ltr">' + esc(o) + "</pre>", ok: i === 0 }; }), why: "هذا ما طبعه الكود فعلًا عند تشغيله." };
  }

  /* ---------------- the catalogue ---------------- */
  var SLB = slBank(), MLB = mlBank(), EXAMS = [];
  COURSES.forEach(function (c) {
    var all = [];
    c.chapters.forEach(function (ch) {
      var ids = ch.lessons.filter(function (l) { return l.published && CV.lessons[l.id]; }).map(function (l) { return l.id; }), nq = quizQs(ids).length, ng = hwFor(ids).length, n = nq + ng;
      all = all.concat(ids);
      if (n >= 3) EXAMS.push({ id: "c:" + ch.id, kind: "course", course: c.id, title: "اختبار الفصل: " + ch.ar, n: Math.min(n, 15), sec: ng ? 100 : 75, build: function (rnd) { return mixed(ids, Math.min(n, 15), rnd); } });
      if (ng >= 3) EXAMS.push({ id: "h:" + ch.id, kind: "hw", course: c.id, title: "بنمط الواجبات: " + ch.ar, n: Math.min(ng * 2, 10), sec: 150, build: function (rnd) { return hwPick(hwFor(ids), Math.min(ng * 2, 10), rnd); } });
    });
    var nAll = quizQs(all).length, gAll = hwFor(all).length;
    if (nAll + gAll >= 10) EXAMS.push({ id: "c:" + c.id + ":all", kind: "course", course: c.id, title: "الاختبار الشامل: " + c.ar, n: Math.min(nAll + gAll, 25), sec: gAll ? 100 : 75, big: true, build: function (rnd) { return mixed(all, Math.min(nAll + gAll, 25), rnd); } });
    if (gAll >= 6) EXAMS.push({ id: "h:" + c.id + ":all", kind: "hw", course: c.id, title: "أسئلة بنمط الواجبات والتتوريال: شامل", n: Math.min(gAll * 2, 20), sec: 150, big: true, build: function (rnd) { return hwPick(hwFor(all), Math.min(gAll * 2, 20), rnd); } });
  });
  /* the questions of the student's own files (orig-data.js): image questions, graded by the student against the file's solution */
  var ORIG = CV.orig || [];
  function oq(it) { return { key: it.id, lesson: it.lesson, kind: "img", html: "", imgs: it.q, sols: it.s, src: it.src, oid: it.id }; }
  function origPick(items, n, rnd) { return shuffle(items, rnd).slice(0, n).map(oq); }
  COURSES.forEach(function (c) {
    var all = [];
    c.chapters.forEach(function (ch) {
      var ids = ch.lessons.map(function (l) { return l.id; }), its = ORIG.filter(function (o) { return ids.indexOf(o.lesson) >= 0; }); all = all.concat(its);
      if (its.length >= 2) EXAMS.push({ id: "o:" + ch.id, kind: "orig", course: c.id, title: "من ملفاتك: " + ch.ar, n: Math.min(its.length, 8), sec: 300, build: function (rnd) { return origPick(its, Math.min(its.length, 8), rnd); } });
    });
    if (all.length >= 6) EXAMS.push({ id: "o:" + c.id + ":all", kind: "orig", course: c.id, title: "من ملفاتك: شامل", n: Math.min(all.length, 15), sec: 300, big: true, build: function (rnd) { return origPick(all, Math.min(all.length, 15), rnd); } });
  });
  ["circuits-1", "circuits-2", "signals-systems", "logic-design", "sps"].forEach(function (g) {
    var items = SLB[g] || []; if (items.length < 4) return;
    EXAMS.push({ id: "s:" + g, kind: "simulink", course: g, title: "Simulink: " + CNAME[g], n: Math.min(items.length, 10), sec: 120, build: function (rnd) { return shuffle(items, rnd).reduce(function (a, it) { if (a.length < 10) { var q = slQuestion(it, rnd); if (q) a.push(q); } return a; }, []); } });
  });
  var allSl = [].concat.apply([], Object.keys(SLB).map(function (k) { return SLB[k]; }));
  if (allSl.length > 20) EXAMS.push({ id: "s:all", kind: "simulink", course: "all", title: "Simulink: اختبار شامل لكل المواد", n: 20, sec: 120, big: true, build: function (rnd) { return shuffle(allSl, rnd).reduce(function (a, it) { if (a.length < 20) { var q = slQuestion(it, rnd); if (q) a.push(q); } return a; }, []); } });
  Object.keys(MLB).sort().forEach(function (g) {
    var items = MLB[g]; if (items.length < 4) return;
    EXAMS.push({ id: "m:" + g, kind: "matlab", course: g, title: "MATLAB: " + (CNAME[g] || g), n: Math.min(items.length, 10), sec: 120, build: function (rnd) { return shuffle(items, rnd).slice(0, 10).map(function (it) { return mlQuestion(it, rnd); }); } });
  });
  var allMl = [].concat.apply([], Object.keys(MLB).map(function (k) { return MLB[k]; }));
  if (allMl.length > 20) EXAMS.push({ id: "m:all", kind: "matlab", course: "all", title: "MATLAB: اختبار شامل لكل المواد", n: 20, sec: 120, big: true, build: function (rnd) { return shuffle(allMl, rnd).slice(0, 20).map(function (it) { return mlQuestion(it, rnd); }); } });
  CV.exams = { list: EXAMS, slBank: SLB, mlBank: MLB, hw: HWG };

  /* ---------------- history ---------------- */
  function hist() { var d = S.get(); return d.exams || []; }
  function best(id) { var b = null; hist().forEach(function (h) { if (h.id === id) { var p = Math.round(100 * h.score / h.total); if (b === null || p > b) b = p; } }); return b; }
  function addHist(r) { S.patch(function (d) { d.exams = [r].concat(d.exams || []).slice(0, 200); }); }

  /* ---------------- hub ---------------- */
  var TABS = [["course", "اختبارات المواد"], ["hw", "بنمط الواجبات"], ["orig", "من ملفاتك الأصلية"], ["simulink", "اختبارات Simulink"], ["matlab", "اختبارات MATLAB"], ["mine", "نتائجي"]], tab = "course";
  try { tab = sessionStorage.getItem("cv.exams.tab") || "course"; } catch (e) {}
  function pctCls(p) { return p >= 85 ? "hi" : p >= 60 ? "mid" : "lo"; }
  function hub() {
    var h = '<header class="ex-head"><h1>الاختبارات</h1><p>اختبارات بوقت محدد من أسئلة الدروس نفسها: اختبار لكل فصل، واختبار شامل لكل مادة، واختبارات Simulink وMATLAB منفصلة. بعد التسليم ترى درجتك، وشرح كل سؤال، والدروس اللي تحتاج ترجع لها.</p></header>' +
      '<div class="ex-tabs" role="tablist">' + TABS.map(function (t) { return '<button type="button" role="tab" data-tab="' + t[0] + '" aria-selected="' + (t[0] === tab) + '">' + t[1] + "</button>"; }).join("") + "</div>";
    if (tab === "mine") h += '<div id="ex-mine"><p class="muted">جارٍ التحميل…</p></div>';
    else {
      var groups = {}, order = [];
      EXAMS.filter(function (e) { return e.kind === tab; }).forEach(function (e) { if (!groups[e.course]) { groups[e.course] = []; order.push(e.course); } groups[e.course].push(e); });
      if (tab === "hw") h += '<p class="muted ex-note">أسئلة على نمط الواجبات والتتوريالات: أرقام جديدة في كل محاولة، وأغلبها تكتب جوابه (رقمًا أو شفرة) مثل الاختبار الحقيقي. بعد التسليم تظهر خطوات الحل.</p>';
      if (tab === "orig") h += '<p class="muted ex-note">أسئلة التتوريال والواجبات نفسها من ملفاتك بدوائرها، بوقت. تحلها على المسودة بالقلم، وبعد ما تنتهي تقارن بحل الملف (إن وُجد) وتقيّم نفسك. النتيجة من تقييمك أنت.</p>';
      if (tab === "simulink") h += '<p class="muted ex-note">كل سؤال نموذج Simulink من أمثلة الدروس بدون قراءاته: تقرأ الدائرة وتختار ما يظهر على الـ Display أو الـ Scope.</p>';
      if (tab === "matlab") h += '<p class="muted ex-note">كل سؤال كود MATLAB من سكربتات الدروس: تتبّع الكود واختر ما يطبعه بالضبط.</p>';
      h += order.map(function (g) {
        return '<section class="card ex-grp"><h2>' + esc(g === "all" ? "شامل" : CNAME[g] || g) + '</h2><div class="ex-list">' + groups[g].map(function (e) {
          var b = best(e.id);
          return '<a class="ex-item' + (e.big ? " big" : "") + '" href="#run=' + encodeURIComponent(e.id) + '"><b>' + esc(e.title) + '</b><span class="muted">' + e.n + " سؤال · " + Math.round(e.n * e.sec / 60) + " دقيقة</span>" + (b !== null ? '<span class="ex-best ' + pctCls(b) + '">أفضل نتيجة ' + b + "%</span>" : '<span class="ex-new">ابدأ</span>') + "</a>";
        }).join("") + "</div></section>";
      }).join("") || '<p class="muted">لا توجد اختبارات هنا بعد.</p>';
    }
    root.innerHTML = h;
    root.querySelectorAll("[data-tab]").forEach(function (b) { b.onclick = function () { tab = b.dataset.tab; try { sessionStorage.setItem("cv.exams.tab", tab); } catch (e) {} hub(); }; });
    if (tab === "mine") mine();
  }
  function mine() {
    var el = document.getElementById("ex-mine"), local = hist();
    function draw(rows) {
      if (!rows.length) { el.innerHTML = '<p class="muted">ما اختبرت بعد. اختر اختبارًا وابدأ.</p>'; return; }
      var avg = Math.round(rows.reduce(function (a, r) { return a + 100 * r.score / r.total; }, 0) / rows.length);
      el.innerHTML = '<div class="ex-sum"><div class="card"><b>' + rows.length + '</b><span>اختبار</span></div><div class="card"><b class="' + pctCls(avg) + '">' + avg + '%</b><span>متوسط درجاتك</span></div></div>' +
        '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>الاختبار</th><th>الدرجة</th><th>الوقت</th><th>التاريخ</th></tr></thead><tbody>' + rows.map(function (r) {
          var p = Math.round(100 * r.score / r.total);
          return "<tr><td>" + esc(r.title) + '</td><td><b class="' + pctCls(p) + '">' + r.score + " / " + r.total + " (" + p + "%)</b></td><td>" + Math.round((r.duration_s || 0) / 60) + " د</td><td>" + new Date(r.created_at || r.at).toLocaleDateString("ar-SA-u-ca-gregory-nu-latn") + "</td></tr>";
        }).join("") + "</tbody></table></div>";
    }
    draw(local.map(function (h) { return { title: h.title, score: h.score, total: h.total, duration_s: h.dur, at: h.at }; }));
    if (CV.cloud && CV.cloud.configured && CV.cloud.configured()) CV.cloud.myExams().then(function (rows) { if (rows.length >= local.length) draw(rows); }, function () {});
  }

  /* ---------------- the exam ---------------- */
  var run = null, tick = 0;
  function start(id) {
    var E = EXAMS.filter(function (e) { return e.id === id; })[0]; if (!E) { location.hash = ""; return; }
    var seed = (Date.now() ^ Math.floor(Math.random() * 1e9)) >>> 0, rnd = rng(seed), qs = E.build(rnd);
    qs = qs.map(function (q) { var o = q.opts ? shuffle(q.opts, rnd) : null; return { key: q.key, lesson: q.lesson, slLesson: q.slLesson, html: q.html, opts: o, why: q.why, kind: q.kind || "mc", hw: q.hw, steps: q.steps, src: q.src, imgs: q.imgs, sols: q.sols, oid: q.oid }; });
    run = { E: E, qs: qs, ans: qs.map(function (q) { return q.kind === "mc" ? -1 : ""; }), i: 0, t0: Date.now(), limit: qs.length * E.sec * 1000, done: false };
    clearInterval(tick); tick = setInterval(clock, 500); draw();
  }
  function left() { return Math.max(0, run.limit - (Date.now() - run.t0)); }
  function mmss(ms) { var s = Math.ceil(ms / 1000); return Math.floor(s / 60) + ":" + ("0" + (s % 60)).slice(-2); }
  function clock() { if (!run || run.done) return clearInterval(tick); var c = document.getElementById("ex-clock"); var l = left(); if (c) { c.textContent = mmss(l); c.classList.toggle("warn", l < 60000); } if (l <= 0) submit(true); }
  function isAns(q, a) { return q.kind === "img" ? (a === "done" || a === "ok") : q.kind === "mc" ? a >= 0 : String(a).trim() !== ""; }
  function isOk(q, a) { return q.kind === "img" ? a === "ok" : q.kind === "mc" ? a >= 0 && q.opts[a].ok : isAns(q, a) && CV.hw.check(q.hw, a); }
  function nAnswered() { return run.qs.filter(function (q, k) { return isAns(q, run.ans[k]); }).length; }
  function draw() {
    var q = run.qs[run.i], n = run.qs.length, typed = q.kind !== "mc";
    function navHtml() { return run.qs.map(function (qq, k) { return '<button type="button" data-go="' + k + '" class="' + (k === run.i ? "cur " : "") + (isAns(qq, run.ans[k]) ? "ans" : "") + '">' + (k + 1) + "</button>"; }).join(""); }
    var IM = "hwimg/", imgs = function (a) { return (a || []).map(function (f) { return '<img class="ex-oimg" alt="" src="' + IM + f + '">'; }).join(""); };
    var body = q.kind === "img"
      ? imgs(q.imgs) + '<div class="ex-act"><button type="button" class="btn ' + (run.ans[run.i] === "done" ? "btn-primary" : "btn-ghost") + '" id="ex-imgdone">' + (run.ans[run.i] === "done" ? "✓ انتهيت من هذا السؤال" : "انتهيت من هذا السؤال") + '</button></div>'
      : typed
      ? '<div class="ex-typed"><label class="muted" for="ex-in">' + (q.kind === "num" ? "اكتب الجواب رقمًا (يُقبل 1/3 و0.5 والتقريب لثلاث خانات عشرية)" : (q.hw.norm === "set" ? "اكتب الأرقام مفصولة بفواصل" : "اكتب الجواب" + (q.hw.hint ? " (" + esc(q.hw.hint) + ")" : ""))) + '</label><input id="ex-in" class="ex-num" type="text" dir="ltr" autocomplete="off" autocapitalize="off" spellcheck="false" inputmode="' + (q.kind === "num" ? "decimal" : "text") + '" value="' + esc(run.ans[run.i]) + '" placeholder="…">' + (q.hw.unit ? '<span class="muted">' + esc(q.hw.unit) + "</span>" : "") + "</div>"
      : '<div class="ex-opts" role="radiogroup">' + q.opts.map(function (o, k) { return '<button type="button" role="radio" aria-checked="' + (run.ans[run.i] === k) + '" class="ex-opt' + (run.ans[run.i] === k ? " sel" : "") + '" data-o="' + k + '"><span class="ex-l">' + "أبجد".charAt(k) + "</span><span>" + o.html + "</span></button>"; }).join("") + "</div>";
    root.innerHTML = '<div class="ex-bar card"><b>' + esc(run.E.title) + '</b><span class="ex-clock" id="ex-clock">' + mmss(left()) + '</span><span class="muted" id="ex-cnt">' + nAnswered() + " / " + n + ' مُجاب</span><button type="button" class="btn btn-ghost btn-sm" id="ex-quit">خروج</button></div>' +
      '<nav class="ex-nav" id="ex-navb" aria-label="الأسئلة">' + navHtml() + "</nav>" +
      '<section class="card ex-q"><div class="ex-qn">السؤال ' + (run.i + 1) + " من " + n + (q.src ? ' <span class="ex-src">على نمط: ' + esc(q.src) + "</span>" : "") + '</div><div class="ex-qh">' + q.html + "</div>" + body + padHtml() +
      '<div class="ex-act"><button type="button" class="btn btn-ghost" id="ex-prev"' + (run.i ? "" : " disabled") + '>السابق</button>' +
      (run.i < n - 1 ? '<button type="button" class="btn btn-primary" id="ex-next">التالي</button>' : "") + '<button type="button" class="btn ' + (run.i === n - 1 ? "btn-primary" : "btn-ghost") + '" id="ex-sub">سلّم الاختبار</button></div><p class="ex-msg" id="ex-msg" hidden></p></section>';
    function padHtml() { return '<details class="ex-pad"' + (run.pad && run.pad[run.i] ? " open" : "") + '><summary>✏️ مسودة للحل بالقلم (لا تُصحَّح)</summary><div class="ex-pad-bar"><button type="button" class="btn btn-ghost" data-pen="pen">قلم</button><button type="button" class="btn btn-ghost" data-pen="eraser">ممحاة</button><button type="button" class="btn btn-ghost" id="ex-pad-clear">مسح الكل</button></div><canvas id="ex-pad" width="900" height="420" aria-label="مسودة"></canvas></details>'; }
    function wirePad() {
      var cv = document.getElementById("ex-pad"); if (!cv) return; run.pad = run.pad || {};
      var cx = cv.getContext("2d"), tool = "pen", down = false, lx = 0, ly = 0, k = run.i, img = run.pad[k];
      cx.lineCap = cx.lineJoin = "round";
      function bg() { cx.save(); cx.globalCompositeOperation = "destination-over"; cx.fillStyle = "#fff"; cx.fillRect(0, 0, cv.width, cv.height); cx.restore(); }
      if (img) { var im = new Image(); im.onload = function () { cx.drawImage(im, 0, 0); }; im.src = img; }
      function pos(e) { var b = cv.getBoundingClientRect(); return [(e.clientX - b.left) * cv.width / b.width, (e.clientY - b.top) * cv.height / b.height]; }
      function save() { run.pad[k] = cv.toDataURL("image/png"); }
      cv.onpointerdown = function (e) { down = true; cv.setPointerCapture(e.pointerId); var q = pos(e); lx = q[0]; ly = q[1]; cx.beginPath(); cx.arc(lx, ly, 1, 0, 7); cx.fillStyle = "#0f172a"; if (tool === "pen") cx.fill(); e.preventDefault(); };
      cv.onpointermove = function (e) { if (!down) return; var q = pos(e); cx.globalCompositeOperation = tool === "pen" ? "source-over" : "destination-out"; cx.strokeStyle = "#0f172a"; cx.lineWidth = tool === "pen" ? 3 * (e.pressure && e.pressure !== 0.5 ? 0.6 + e.pressure : 1) : 26; cx.beginPath(); cx.moveTo(lx, ly); cx.lineTo(q[0], q[1]); cx.stroke(); lx = q[0]; ly = q[1]; e.preventDefault(); };
      cv.onpointerup = cv.onpointercancel = function () { if (down) { down = false; save(); } };
      root.querySelectorAll("[data-pen]").forEach(function (b) { b.onclick = function () { tool = b.dataset.pen; root.querySelectorAll("[data-pen]").forEach(function (x) { x.classList.toggle("btn-primary", x === b); }); }; });
      document.getElementById("ex-pad-clear").onclick = function () { cx.clearRect(0, 0, cv.width, cv.height); delete run.pad[k]; };
    }
    function wireNav() { root.querySelectorAll("[data-go]").forEach(function (b) { b.onclick = function () { run.i = +b.dataset.go; draw(); }; }); }
    root.querySelectorAll("[data-o]").forEach(function (b) { b.onclick = function () { run.ans[run.i] = +b.dataset.o; if (run.i < n - 1) { run.i++; } draw(); }; });
    wireNav(); wirePad();
    var idn = document.getElementById("ex-imgdone"); if (idn) idn.onclick = function () { run.ans[run.i] = run.ans[run.i] === "done" ? "" : "done"; draw(); };
    var inp = document.getElementById("ex-in");
    if (inp) {
      inp.oninput = function () { run.ans[run.i] = inp.value; document.getElementById("ex-navb").innerHTML = navHtml(); wireNav(); document.getElementById("ex-cnt").textContent = nAnswered() + " / " + n + " مُجاب"; };
      inp.onkeydown = function (e) { if (e.key === "Enter") { e.preventDefault(); if (run.i < n - 1) { run.i++; draw(); } } };
      if (!/Mobi|Android/i.test(navigator.userAgent)) inp.focus();
    }
    var p = document.getElementById("ex-prev"), nx = document.getElementById("ex-next");
    if (p) p.onclick = function () { run.i--; draw(); }; if (nx) nx.onclick = function () { run.i++; draw(); };
    document.getElementById("ex-sub").onclick = function () {
      var miss = n - nAnswered(), b = this;
      if (miss && !b.dataset.armed) { b.dataset.armed = 1; b.textContent = "باقي " + miss + " بدون إجابة · اضغط مرة ثانية للتسليم"; return; }
      submit(false);
    };
    document.getElementById("ex-quit").onclick = function () { if (!this.dataset.armed) { this.dataset.armed = 1; this.textContent = "تأكيد الخروج بدون حفظ"; return; } run.done = true; clearInterval(tick); location.hash = ""; };
    if (!inp) window.scrollTo(0, 0);
  }
  function gradeScreen(timeout) {
    var E = run.E; run.grade = run.grade || {}; clearInterval(tick);
    var IM = "hwimg/", imgs = function (a) { return (a || []).map(function (f) { return '<img class="ex-oimg" alt="" src="' + IM + f + '">'; }).join(""); };
    var h = '<section class="card"><h1>' + esc(E.title) + '</h1><p>' + (timeout ? "انتهى الوقت. " : "") + 'قارن حلّك بحل الملف وقيّم نفسك في كل سؤال. الأسئلة اللي ما في ملفها حل تقيّمها بنفسك أو مع دكتورك أو زملائك.</p><p class="muted" id="ex-gcount"></p></section>';
    h += run.qs.map(function (q, k) {
      return '<section class="card ex-grade" data-gk="' + k + '"><div class="ex-qn">السؤال ' + (k + 1) + ' <span class="ex-src">على نمط: ' + esc(q.src) + "</span></div>" + imgs(q.imgs) +
        (q.sols && q.sols.length ? '<details class="ex-gsol"><summary>حل الملف</summary>' + imgs(q.sols) + "</details>" : '<p class="muted">هذا السؤال في الملف بدون حل.</p>') +
        '<div class="ex-act"><button type="button" class="btn btn-ghost" data-g="' + k + ':1">✓ جوابي صح</button><button type="button" class="btn btn-ghost" data-g="' + k + ':0">✗ غلط أو ما حليته</button></div></section>';
    }).join("") + '<div class="ex-act"><button type="button" class="btn btn-primary" id="ex-gfin">احسب نتيجتي واحفظها</button></div>';
    root.innerHTML = h; window.scrollTo(0, 0);
    function refresh() {
      var ok = 0, set = 0; run.qs.forEach(function (q, k) { if (run.grade[k] === 1) ok++; if (run.grade[k] !== undefined) set++; });
      document.getElementById("ex-gcount").textContent = "قيّمت " + set + " من " + run.qs.length + " · صح " + ok;
      root.querySelectorAll("[data-g]").forEach(function (b) { var p = b.dataset.g.split(":"); var on = run.grade[+p[0]] === +p[1]; b.className = "btn " + (on ? "btn-primary" : "btn-ghost"); });
    }
    root.querySelectorAll("[data-g]").forEach(function (b) { b.onclick = function () { var p = b.dataset.g.split(":"); run.grade[+p[0]] = +p[1]; refresh(); }; });
    document.getElementById("ex-gfin").onclick = function () { run.grading = false; submit(false); };
    refresh();
  }
  function submit(timeout) {
    if (!run || run.done) return;
    if (run.E.kind === "orig" && run.grading !== false) { run.grading = true; gradeScreen(timeout); return; }
    if (run.E.kind === "orig") run.qs.forEach(function (q, k) { if (run.grade && run.grade[k] === 1) { run.ans[k] = "ok"; var d = {}; S.patch(function (x) { x.origDone = x.origDone || {}; x.origDone[q.oid] = 1; }); } });
    run.done = true; clearInterval(tick);
    var score = 0, wrong = {}, dur = Math.round((Date.now() - run.t0) / 1000);
    run.qs.forEach(function (q, k) { if (isOk(q, run.ans[k])) score++; else { var L = q.lesson || q.slLesson; if (L) wrong[L] = (wrong[L] || 0) + 1; } });
    var total = run.qs.length, pct = Math.round(100 * score / total), E = run.E;
    var rec = { id: E.id, title: E.title, kind: E.kind, course: E.course, score: score, total: total, dur: dur, at: new Date().toISOString() };
    addHist(rec);
    var saved = CV.cloud && CV.cloud.configured && CV.cloud.configured() ? CV.cloud.saveExam({ exam_id: E.id, title: E.title, kind: E.kind, course: E.course, score: score, total: total, duration_s: dur, detail: { wrong: Object.keys(wrong) } }) : Promise.resolve();
    var weak = Object.keys(wrong).sort(function (a, b) { return wrong[b] - wrong[a]; });
    var h = '<section class="card ex-res"><div class="ex-ring ' + pctCls(pct) + '"><b>' + pct + "%</b><span><bdi dir=\"ltr\">" + score + " / " + total + "</bdi></span></div><div><h1>" + esc(E.title) + "</h1><p>" + (timeout ? "انتهى الوقت وسُلّم الاختبار تلقائيًا. " : "") +
      (pct >= 85 ? "ممتاز! مستواك في هذا الجزء عالٍ." : pct >= 60 ? "جيد. راجع الأسئلة اللي أخطأت فيها تحت وترتفع درجتك." : "يحتاج مراجعة: ارجع للدروس المقترحة تحت ثم أعد الاختبار.") +
      '</p><p class="muted">الوقت: ' + mmss(dur * 1000) + ' · <span id="ex-saved">جارٍ الحفظ…</span></p><div class="ex-act"><a class="btn btn-primary" href="#run=' + encodeURIComponent(E.id) + '" id="ex-again">أعد الاختبار (أسئلة جديدة)</a><a class="btn btn-ghost" href="#">كل الاختبارات</a></div></div></section>';
    if (weak.length) h += '<section class="card ex-weak"><h2>ارجع لهذه الدروس</h2><ul>' + weak.slice(0, 8).map(function (id) {
      var href = /^sl-/.test(id) ? "simulink.html#" + id : "lesson.html#" + id;
      return '<li><a href="' + href + '">' + esc(/^sl-/.test(id) ? (SL.lessons.filter(function (x) { return x.id === id; })[0] || {}).ar || id : lessonTitle(id)) + "</a> <span class='muted'>(" + wrong[id] + " خطأ)</span></li>";
    }).join("") + "</ul></section>";
    h += '<section class="card ex-rev"><h2>مراجعة الإجابات</h2>' + run.qs.map(function (q, k) {
      var a = run.ans[k], ok = isOk(q, a), src = q.src ? ' <span class="ex-src">على نمط: ' + esc(q.src) + "</span>" : "", head = '<div class="ex-rq ' + (ok ? "ok" : "no") + '"><div class="ex-qn">' + (ok ? "✓" : "✗") + " السؤال " + (k + 1) + src + '</div><div class="ex-qh">' + q.html + "</div>";
      if (q.kind === "img") return head.replace('<div class="ex-qh"></div>', "") + (q.imgs || []).map(function (f) { return '<img class="ex-oimg" alt="" src="hwimg/' + f + '">'; }).join("") + (q.sols && q.sols.length ? '<details class="ex-gsol"><summary>حل الملف</summary>' + q.sols.map(function (f) { return '<img class="ex-oimg" alt="" src="hwimg/' + f + '">'; }).join("") + "</details>" : "") + "</div>";
      if (q.kind !== "mc") return head + (!isAns(q, a) ? '<p class="ex-yours">لم تُجب</p>' : !ok ? '<p class="ex-yours">إجابتك: <bdi dir="ltr">' + esc(a) + "</bdi></p>" : "") + '<p class="ex-right">الصحيح: <bdi dir="ltr">' + esc(CV.hw.showAns(q.hw)) + "</bdi></p>" + (q.steps ? '<div class="ex-sol"><b>الحل:</b>' + q.steps + "</div>" : "") + "</div>";
      var right = q.opts.filter(function (o) { return o.ok; })[0], why = (a >= 0 && q.opts[a].why) || right.why || q.why || "";
      return head + (a >= 0 && !ok ? '<p class="ex-yours">إجابتك: ' + q.opts[a].html + "</p>" : a < 0 ? '<p class="ex-yours">لم تُجب</p>' : "") + '<p class="ex-right">الصحيح: ' + right.html + "</p>" + (q.steps ? '<div class="ex-sol"><b>الحل:</b>' + q.steps + "</div>" : why ? '<p class="muted">' + why + "</p>" : "") + "</div>";
    }).join("") + "</section>";
    root.innerHTML = h; window.scrollTo(0, 0);
    document.getElementById("ex-again").onclick = function (e) { e.preventDefault(); start(E.id); };
    saved.then(function () { var s = document.getElementById("ex-saved"); if (s) s.textContent = "حُفظت النتيجة في حسابك."; }, function () { var s = document.getElementById("ex-saved"); if (s) s.textContent = "حُفظت النتيجة في هذا الجهاز (تعذّر الاتصال بالخادم)."; });
  }
  function route() {
    var h = decodeURIComponent(location.hash.slice(1));
    if (/^run=/.test(h)) { if (!run || run.done || run.E.id !== h.slice(4)) start(h.slice(4)); }
    else { if (run && !run.done) { run.done = true; clearInterval(tick); } run = null; hub(); }
  }
  window.addEventListener("hashchange", route);
  window.addEventListener("beforeunload", function (e) { if (run && !run.done) { e.preventDefault(); e.returnValue = ""; } });
  route();
})();
