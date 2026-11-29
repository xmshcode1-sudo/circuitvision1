/* CircuitVision — animated explainer engine for the MATLAB lesson videos (ml-*.mp4), in the design of the lab videos.
   A video is built from the lesson's script in matlab-data.js (code, what it printed, what it drew): an opening card, then one scene
   per section of the script: the section's code is typed into the editor, run, its real output appears in the Command Window and its
   figure pops up, while the explanation beats come in on the right. English on screen (the Arabic explanation goes to the .ar.vtt
   subtitle track, timed with the beats). Every frame is a pure function of time: EX.frame(id, t) draws the frame at t seconds and reports
   whether anything is still moving, so the renderer only screenshots frames that change. */
(function () {
  "use strict";
  var CV = window.CV, M = CV.matlab || {}, H = CV.mlView, EX = window.EX = { S: {}, missing: {} };
  var BUSY = false;
  function c01(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function seg(t, a, b) { var x = (t - a) / (b - a); if (x > 0 && x < 1) BUSY = true; return c01(x); }
  function eo(x) { return 1 - Math.pow(1 - x, 3); }
  function esc(s) { return String(s).replace(/[&<>]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]; }); }
  function words(s) { return String(s || "").split(/\s+/).filter(Boolean).length; }
  function bdur(en) { return Math.max(3.2, Math.min(11, 1.8 + words(en) * 0.3)); }
  var COURSE = { intro: "MATLAB from scratch", "circuits-1": "MATLAB · Circuits 1", "circuits-2": "MATLAB · Circuits 2", "signals-systems": "MATLAB · Signals and Systems" };
  var HDR = { intro: "MATLAB", "circuits-1": "EE 2010 · Circuits 1", "circuits-2": "EE 2020 · Circuits 2", "signals-systems": "EE 3010 · Signals and Systems" };
  var LOGO = '<svg viewBox="0 0 34 24"><defs><linearGradient id="lg" x1="0" x2="1"><stop offset="0" stop-color="#3fb6ff"/><stop offset="1" stop-color="#2f7bff"/></linearGradient></defs><path d="M14 4.5A8.5 8.5 0 1 0 14 19.5" fill="none" stroke="url(#lg)" stroke-width="3.2" stroke-linecap="round"/><path d="M16 4l7 16 7-16" fill="none" stroke="url(#lg)" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var INTRO_NOTE = [
    ["We type commands in the Command Window or in a script file. Each section starts with %% and runs on its own with Ctrl+Enter.", "نكتب الأوامر في نافذة الأوامر أو في ملف سكربت. كل قسم يبدأ بـ %% ونشغّله وحده بـ Ctrl+Enter."],
    ["Everything you see printed or drawn in this video is the real output of running the script.", "كل ما تراه من مخرجات ورسوم في هذا المقطع هو ناتج التشغيل الفعلي للسكربت."]];
  var INTRO_AR = {}; INTRO_NOTE.forEach(function (e) { INTRO_AR[e[1]] = e[0]; });
  function tr(ar, id) { if (!/[\u0600-\u06ff]/.test(ar)) return ar; var e = CV.bi.tr(ar); if (e === null || e === undefined) { (EX.missing[id] = EX.missing[id] || []).push(ar); return ar; } return String(e).replace(/<[^>]+>/g, ""); }

  /* ---------- the plan of one video ---------- */
  function plan(id) {
    var m = M[id]; if (m._plan) return m._plan;
    var scenes = [], subs = [], t = 0;
    var goals = m.sections.filter(function (s) { return !s.project; }).map(function (s) { return s.t; }).slice(0, 6);
    var extra = m.course === "intro" && m.level === "1" ? INTRO_NOTE : [];
    var cardDur = 6.5;
    scenes.push({ type: "title", t0: 0, dur: cardDur, goals: goals, extra: [] });
    subs.push([0, cardDur, m.ar]);
    t = cardDur;
    m.sections.forEach(function (s, k) {
      var beats = [], bt = 0.6;
      (k === 0 ? extra.map(function (e) { return e[1]; }) : []).concat(s.ar).forEach(function (a) { var en = k === 0 && INTRO_AR[a] ? INTRO_AR[a] : tr(a, id), d = bdur(en); beats.push({ t0: bt, t1: bt + d, en: en, ar: a }); subs.push([t + bt, t + bt + d, a]); bt += d; });
      var nl = s.code.split("\n").length, type = Math.min(4, 0.7 + nl * 0.14), outL = s.out ? Math.min(8, s.out.split("\n").length) : 0;
      var run = 0.6 + type, figAt = run + 0.5 + outL * 0.25;
      var dur = Math.max(bt + 1.0, figAt + (s.fig ? 2.2 : 1.2), 7);
      scenes.push({ type: "sec", k: k, t0: t, dur: dur, beats: beats, type_t: type, run: run, figAt: figAt, outL: outL, s: s });
      t += dur;
    });
    var endDur = 6, endSub = "حمّل السكربت " + id + ".m من صفحة MATLAB أو من الدرس، وشغّله بنفسك. " + (m.checks ? "فيه " + m.checks + " اختبارًا يتأكد من أرقام الدرس." : "شغّله وغيّر القيم.");
    scenes.push({ type: "end", t0: t, dur: endDur }); subs.push([t, t + endDur, endSub]); t += endDur;
    return (m._plan = { dur: t, scenes: scenes, subs: subs });
  }
  EX.list = function () { return Object.keys(M).filter(function (id) { return /^ml-/.test(id); }); };
  EX.info = function (id) { var p = plan(id); return { dur: p.dur, subs: p.subs, scenes: p.scenes.map(function (s) { return [s.t0, s.dur]; }) }; };
  EX.missingOf = function (id) { plan(id); return EX.missing[id] || []; };

  /* ---------- drawing ---------- */
  var built = "", E = {}, curScene = -1;
  function q(s) { return E.root.querySelector(s); }
  function build(id) {
    if (built === id) return; built = id; curScene = -1; var m = M[id];
    E.root = document.getElementById("frame");
    E.root.innerHTML = '<div class="bg"></div><div class="grid"></div><div class="hdr"><div class="brand">' + LOGO + 'CircuitVision</div><span>' + esc(HDR[m.course] || "MATLAB") + '</span><span class="ttl">' + esc(m.title) + '</span></div>' +
      '<div class="lab"><span class="dot"></span><span class="lk"></span></div><div id="dev"></div><div class="col"><div class="col-in"></div></div><div class="tcard"></div><div class="pbar"><i></i></div>';
    ["lk", "col", "col-in", "tcard"].forEach(function (k) { E[k] = q("." + k); }); E.dev = document.getElementById("dev"); E.bar = q(".pbar i");
  }
  /* the desktop: editor (current section highlighted), command window, figure */
  function desk(m, k) {
    var lines = [], start = [], cur = m.sections[k];
    m.sections.forEach(function (s, j) { start[j] = lines.length; lines.push("%% " + s.t); s.code.split("\n").forEach(function (l) { lines.push(l); }); lines.push(""); });
    var a = start[k], b = a + cur.code.split("\n").length, rows = 13;
    var from = Math.max(0, Math.min(a - 1, lines.length - rows)); if (b - from > rows) from = a;
    var view = lines.slice(from, from + rows);
    var code = H.hl(view.join("\n")).split("\n").map(function (l, i) { var n = from + i, on = n >= a && n <= b; return '<div class="ln' + (on ? " on" : "") + '" data-n="' + (n - a) + '"><span class="no">' + (n + 1) + "</span>" + (l || " ") + "</div>"; }).join("");
    return '<div class="mld"><div class="mle"><div class="mlt"><span class="dot r"></span><span class="dot y"></span><span class="dot g"></span>Editor — ' + esc(m.id) + '.m</div><div class="mlc">' + code + "</div></div>" +
      '<div class="mlw"><div class="mlt">Command Window</div><pre></pre></div>' +
      (cur.fig ? '<div class="mlf"><div class="mlt">Figure 1</div><img src="../../' + cur.fig + '"></div>' : "") + "</div>";
  }
  function setScene(id, i, sc) {
    var m = M[id]; curScene = i; E.dev.style.display = E.col.style.display = "none"; E.tcard.style.display = "none"; E.lk.textContent = "";
    if (sc.type === "title") {
      E.tcard.style.display = "flex";
      E.tcard.innerHTML = '<div class="tchip">' + esc(COURSE[m.course] || "MATLAB") + '</div><h1>' + esc(m.title) + '</h1><div class="trule"></div><div class="tgo">' + (sc.goals.length ? "In this script" : "") + "</div><ul>" +
        sc.goals.map(function (g) { return "<li>" + esc(g) + "</li>"; }).join("") + sc.extra.map(function (e) { return '<li class="pl">' + esc(e[0]) + "</li>"; }).join("") + "</ul>";
      E.tch = E.tcard.querySelector(".tchip"); E.th1 = E.tcard.querySelector("h1"); E.tr = E.tcard.querySelector(".trule"); E.tg = E.tcard.querySelector(".tgo"); E.tli = [].slice.call(E.tcard.querySelectorAll("li"));
    } else if (sc.type === "end") {
      E.tcard.style.display = "flex";
      E.tcard.innerHTML = '<div class="tchip">Your turn</div><h1>Run it yourself</h1><div class="trule"></div><div class="tgo"></div><ul><li class="pl">Download ' + esc(id) + '.m from the MATLAB page or from the lesson</li><li class="pl">' +
        (m.checks ? "It has " + m.checks + " checks that verify the lesson's numbers" : "Run it and change the values") + '</li><li class="pl">Change the values and run it again</li></ul>';
      E.tch = E.tcard.querySelector(".tchip"); E.th1 = E.tcard.querySelector("h1"); E.tr = E.tcard.querySelector(".trule"); E.tg = E.tcard.querySelector(".tgo"); E.tli = [].slice.call(E.tcard.querySelectorAll("li"));
    } else {
      var s = sc.s; E.dev.style.display = E.col.style.display = "block";
      E.dev.innerHTML = desk(m, sc.k);
      E.lk.textContent = (s.project ? "Project · " + s.t.replace(/^Project idea:\s*/i, "") : "Section " + (sc.k + 1) + " of " + m.sections.length + " · " + s.t);
      E["col-in"].innerHTML = sc.beats.map(function (b) { return '<div class="bt">' + esc(b.en) + "</div>"; }).join("");
      E.bts = [].slice.call(E["col-in"].children); E.off = sc.beats.map(function (b, k) { var el = E.bts[k]; return Math.max(0, el.offsetTop + el.offsetHeight - 690); }); E.lns = [].slice.call(E.dev.querySelectorAll(".mlc .ln.on")); E.pre = E.dev.querySelector(".mlw pre"); E.fig = E.dev.querySelector(".mlf");
      E.outL = sc.s.out ? sc.s.out.split("\n") : [];
    }
  }
  EX.frame = function (id, t) {
    BUSY = false; build(id); var P = plan(id), i = 0;
    for (var j = 0; j < P.scenes.length; j++) if (t >= P.scenes[j].t0) i = j;
    var sc = P.scenes[i], lt = t - sc.t0; if (curScene !== i) setScene(id, i, sc);
    E.bar.style.width = (100 * c01(t / P.dur)).toFixed(2) + "%";
    if (sc.type === "title" || sc.type === "end") {
      var a = eo(seg(lt, 0.1, 0.7)); E.tch.style.opacity = a;
      E.th1.style.opacity = eo(seg(lt, 0.3, 1.0)); E.th1.style.transform = "translateY(" + ((1 - eo(seg(lt, 0.3, 1.0))) * 24).toFixed(1) + "px)";
      E.tr.style.transform = "scaleX(" + eo(seg(lt, 0.8, 1.6)) + ")"; E.tg.style.opacity = eo(seg(lt, 1.4, 1.9));
      E.tli.forEach(function (li, k) { var x = eo(seg(lt, 1.8 + k * 0.45, 2.3 + k * 0.45)); li.style.opacity = x; li.style.transform = "translateX(" + ((1 - x) * -24).toFixed(1) + "px)"; });
      return { busy: BUSY, scene: i };
    }
    /* editor: the section's lines are typed in one by one */
    var n = E.lns.length; E.lns.forEach(function (ln, k) { var x = eo(seg(lt, 0.3 + sc.type_t * k / Math.max(n, 1), 0.3 + sc.type_t * (k + 1) / Math.max(n, 1) + 0.15)); ln.style.opacity = (0.08 + 0.92 * x).toFixed(3); });
    /* run: prompt, then the printed lines one by one */
    var ran = lt >= sc.run, out = [];
    if (ran) {
      out.push('<span class="pr">&gt;&gt;</span> ' + (sc.s.project ? "% project section" : "% Run Section (Ctrl+Enter)"));
      var shown = Math.min(sc.outL, Math.floor(Math.max(0, lt - sc.run - 0.3) / 0.25) + 1); if (lt - sc.run < 0.3) shown = 0;
      if (lt - sc.run < 0.3 + sc.outL * 0.25) BUSY = true;
      for (var k = 0; k < shown; k++) out.push(esc(E.outL[k]));
      if (shown >= sc.outL) { if (E.outL.length > 8) out.push("…"); else if (!sc.s.out) out.push("(no printed output)"); }
    } else out.push('<span class="pr">&gt;&gt;</span> ');
    var html = out.join("\n"); if (E.pre._h !== html) { E.pre.innerHTML = html; E.pre._h = html; }
    if (!ran && lt > 0.3) BUSY = true;
    if (E.fig) { var f = eo(seg(lt, sc.figAt, sc.figAt + 0.6)); E.fig.style.opacity = f; E.fig.style.transform = "scale(" + (0.9 + 0.1 * f).toFixed(3) + ")"; }
    /* the beats: each comes in at its time; the newest is lit, the earlier ones dim */
    var cur = -1; sc.beats.forEach(function (b, k) { if (lt >= b.t0) cur = k; });
    E["col-in"].style.transform = "translateY(" + (-(cur < 0 ? 0 : E.off[cur])) + "px)";
    E.bts.forEach(function (el, k) { var b = sc.beats[k], x = eo(seg(lt, b.t0, b.t0 + 0.5)); el.style.opacity = x; el.style.transform = "translateY(" + ((1 - x) * 16).toFixed(1) + "px)"; el.className = "bt" + (k === cur ? " now" : k < cur ? " old" : ""); });
    return { busy: BUSY, scene: i };
  };
})();
