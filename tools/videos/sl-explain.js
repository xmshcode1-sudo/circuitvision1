/* CircuitVision — animated explainer engine for the Simulink lesson videos (sl-*.mp4), in the design of the lab and MATLAB videos.
   A video is built from the lesson in sl-lessons.js: an opening card with the goals, then one scene per step of the lesson: the blocks of
   the step pop into the Simulink window and their lines draw themselves, the Block Parameters dialog of the step opens, and when the
   step runs, the Displays fill in and the Scope opens and draws its traces (the real simulation, sl-engine.js), while the explanation beats
   come in on the right. Then the table "theory vs simulation" and the hands-on task. English on screen, Arabic in the .ar.vtt subtitle track.
   Every frame is a pure function of time: EX.frame(id, t) draws the frame at t and reports whether anything is still moving. */
(function () {
  "use strict";
  var CV = window.CV, SL = CV.sl, EX = window.EX = {};
  var BUSY = false;
  function c01(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function seg(t, a, b) { var x = (t - a) / (b - a); if (x > 0 && x < 1) BUSY = true; return c01(x); }
  function eo(x) { return 1 - Math.pow(1 - x, 3); }
  function esc(s) { return String(s).replace(/[&<>]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]; }); }
  function words(s) { return String(s || "").split(/\s+/).filter(Boolean).length; }
  function bdur(en) { return Math.max(3.4, Math.min(12, 2 + words(en) * 0.31)); }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  var LOGO = '<svg viewBox="0 0 34 24"><defs><linearGradient id="lg" x1="0" x2="1"><stop offset="0" stop-color="#3fb6ff"/><stop offset="1" stop-color="#2f7bff"/></linearGradient></defs><path d="M14 4.5A8.5 8.5 0 1 0 14 19.5" fill="none" stroke="url(#lg)" stroke-width="3.2" stroke-linecap="round"/><path d="M16 4l7 16 7-16" fill="none" stroke="url(#lg)" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  function byId(id) { return SL.lessons.filter(function (l) { return l.id === id; })[0]; }

  /* ---------- the plan of one video ---------- */
  var PL = {};
  function plan(id) {
    if (PL[id]) return PL[id];
    var L = byId(id), scenes = [], subs = [], t = 0, n = SL.lessons.indexOf(L) + 1;
    var cd = 7;
    scenes.push({ type: "title", t0: 0, dur: cd }); subs.push([0, cd, "الدرس " + n + ": " + L.ar + ". " + L.sum[0]]); t = cd;
    var prevShow = {};
    L.steps.forEach(function (s, k) {
      var beats = [], bt = 0.6;
      s.txt.forEach(function (p) { var d = bdur(p[1]); beats.push({ t0: bt, en: p[1] }); subs.push([t + bt, t + bt + d, p[0]]); bt += d; });
      var sm = s.env ? null : SL.stepModel(L, k), adds = [], newLines = [];
      if (sm) {
        Object.keys(sm.show || {}).forEach(function (b) { if (!prevShow[b]) adds.push(b); });
        if (!sm.show) sm.M.blocks.forEach(function (B) { if (!prevShow[B.id]) adds.push(B.id); });
      }
      var popEnd = 0.4 + adds.length * 0.12 + 0.5, lineAt = Math.max(0.6, popEnd - 0.3), lineEnd = lineAt + 1.2;
      var dlgAt = s.dlg ? lineEnd + 0.2 : 0, runAt = s.run ? (s.dlg ? dlgAt + 3.6 : lineEnd + 0.4) : 0;
      var res = s.run ? SL.run(clone(sm.M)) : null;
      var minDur = s.run ? runAt + (s.scope ? 4.2 : 2.6) : s.dlg ? dlgAt + 4.2 : lineEnd + 1.5;
      var dur = Math.max(bt + 1.0, minDur, 7);
      scenes.push({ type: "step", k: k, t0: t, dur: dur, beats: beats, sm: sm, adds: adds, prev: clone(prevShow), lineAt: lineAt, dlgAt: dlgAt, runAt: runAt, res: res, s: s });
      if (sm) { if (sm.show) Object.keys(sm.show).forEach(function (b) { prevShow[b] = 1; }); else sm.M.blocks.forEach(function (B) { prevShow[B.id] = 1; }); }
      t += dur;
    });
    var r = SL.run(clone(L.model)), rows = L.theory.map(function (x) { return [x.l[1], x.th, x.sim(r), x.u, x.abs]; }), td = Math.max(7, 2.5 + rows.length * 1.4);
    scenes.push({ type: "theory", t0: t, dur: td, rows: rows }); subs.push([t, t + td, "النظرية مقابل المحاكاة: كل رقم حسبناه على الورق طلع نفسه في المحاكاة."]); t += td;
    var ed = 9; scenes.push({ type: "end", t0: t, dur: ed, L: L }); subs.push([t, t + ed, "دورك الآن: " + L.task.txt[0][0] + " ابنه في معمل المنصة واضغط تحقّق."]); t += ed;
    return (PL[id] = { dur: t, scenes: scenes, subs: subs, L: L, n: n });
  }
  EX.list = function () { return SL.lessons.map(function (l) { return l.id; }); };
  EX.info = function (id) { var p = plan(id); return { dur: p.dur, subs: p.subs, scenes: p.scenes.map(function (s) { return [s.t0, s.dur]; }) }; };
  EX.missingOf = function () { return []; };

  /* ---------- drawing ---------- */
  var built = "", E = {}, curScene = -1;
  function q(s) { return E.root.querySelector(s); }
  function build(id) {
    if (built === id) return; built = id; curScene = -1; var P = plan(id);
    E.root = document.getElementById("frame");
    E.root.innerHTML = '<div class="bg"></div><div class="grid"></div><div class="hdr"><div class="brand">' + LOGO + 'CircuitVision</div><span>Simulink · Specialized Power Systems</span><span class="ttl">Lesson ' + P.n + " · " + esc(P.L.en) + '</span></div>' +
      '<div class="lab"><span class="dot"></span><span class="lk"></span></div><div id="dev"><div class="win"><div class="wt"><span class="wn"></span><span class="tb">▶ Run&nbsp;&nbsp;&nbsp;Stop Time <b class="stp"></b></span></div><div class="cvs"></div></div><div class="dlgw"></div><div class="scw"></div></div>' +
      '<div class="col"><div class="col-in"></div></div><div class="tcard"></div><div class="pbar"><i></i></div>';
    ["lk", "col", "col-in", "tcard", "cvs", "dlgw", "scw", "wn", "stp", "win"].forEach(function (k) { E[k] = q("." + k); }); E.dev = document.getElementById("dev"); E.bar = q(".pbar i"); E.tb = q(".tb");
  }
  function card(chip, h1, sub, items, cls) {
    E.tcard.style.display = "flex";
    E.tcard.className = "tcard" + (cls ? " " + cls : "");
    E.tcard.innerHTML = '<div class="tchip">' + esc(chip) + "</div><h1>" + esc(h1) + '</h1><div class="trule"></div><div class="tgo">' + esc(sub) + "</div><ul>" + items.map(function (g) { return '<li class="pl">' + g + "</li>"; }).join("") + "</ul>";
    E.tch = q(".tchip"); E.th1 = q(".tcard h1"); E.tr = q(".trule"); E.tg = q(".tgo"); E.tli = [].slice.call(E.tcard.querySelectorAll("li"));
  }
  function setScene(id, i, sc) {
    var P = plan(id); curScene = i; E.dev.style.display = E.col.style.display = "none"; E.tcard.style.display = "none"; E.lk.textContent = ""; E._h = null; E._d = null; E._s = null;
    if (sc.type === "title") card("Simulink · Lesson " + P.n, P.L.en, "In this lesson", P.L.goals.map(function (g) { return esc(g[1]); }));
    else if (sc.type === "end") card("Your turn", "Build it yourself", "", P.L.task.txt.map(function (x) { return esc(x[1]); }).concat(["Open the lesson on CircuitVision, build it in the Simulink lab and press Check"]));
    else if (sc.type === "theory") card("Check", "Theory vs simulation", "", sc.rows.map(function (r) { return '<span class="tq">' + esc(r[0]) + '</span><span class="tv">' + SL.fmt(r[1]) + " " + esc(r[3]) + '</span><span class="tv sim">' + SL.fmt(r[2]) + " " + esc(r[3]) + '</span><span class="tok">✓</span>'; }), "thy");
    else {
      E.dev.style.display = E.col.style.display = "block";
      E.lk.textContent = "Step " + (sc.k + 1) + " of " + P.L.steps.length + " · " + sc.s.t[1];
      E["col-in"].innerHTML = sc.beats.map(function (b) { return '<div class="bt">' + esc(b.en) + "</div>"; }).join("") + (sc.s.modNote ? '<div class="bt mod">' + esc(sc.s.modNote[1]) + "</div>" : "");
      E.bts = [].slice.call(E["col-in"].querySelectorAll(".bt:not(.mod)")); E.mod = E["col-in"].querySelector(".mod");
      E.off = sc.beats.map(function (b, k) { var el = E.bts[k]; return Math.max(0, el.offsetTop + el.offsetHeight - 690); });
      E.wn.textContent = sc.s.env === "start" ? "MATLAB" : sc.s.env === "lib" ? "Simulink Library Browser" : P.L.id.replace("-", "_") + ".slx";
      E.stp.textContent = P.L.model.stop; E.tb.style.visibility = sc.s.env ? "hidden" : "visible";
      if (sc.s.env === "start") E.cvs.innerHTML = '<div class="env"><div class="cmd"><span>&gt;&gt;</span> simulink</div><div class="stt"><div class="on"><b></b>Blank Model</div><div><b></b>Blank Subsystem</div><div><b></b>Blank Library</div></div></div>';
      else if (sc.s.env === "lib") { var d = SL.blocks[sc.s.lib], parts = d.path.split(" › "), h = '<div class="env libb"><div class="srch">🔍 ' + esc(d.n) + "</div>"; parts.forEach(function (p, k) { h += '<div class="r" style="padding-left:' + (20 + k * 34) + 'px">▾ ' + esc(p) + "</div>"; }); E.cvs.innerHTML = h + '<div class="r on" style="padding-left:' + (20 + parts.length * 34) + 'px">' + esc(d.n) + "</div></div>"; }
      E.dlgw.innerHTML = ""; E.scw.innerHTML = "";
      if (sc.s.dlg) { var B = sc.sm.M.blocks.filter(function (x) { return x.id === sc.s.dlg; })[0]; E.dlgw.innerHTML = SL.dialog(B); }
      if (sc.res && sc.res.ok && sc.s.scope) E.scw.innerHTML = '<div class="sct">Scope</div><div class="scg"></div>';
    }
  }
  function modelSVG(sc, lt) {
    var show = {}, pop = {}, lineF = {}, M = sc.sm.M, vis = sc.sm.show;
    M.blocks.forEach(function (B) { if (!vis || vis[B.id]) show[B.id] = 1; });
    sc.adds.forEach(function (id, k) { pop[id] = eo(seg(lt, 0.4 + k * 0.12, 0.9 + k * 0.12)); });
    var lf = eo(seg(lt, sc.lineAt, sc.lineAt + 1.2));
    M.lines.forEach(function (l, i) { var e = SL.lineEnds(l), a = SL.split(e[0])[0], b = SL.split(e[1])[0]; if (sc.prev[a] && sc.prev[b]) return; lineF[i] = lf; });
    var ran = sc.res && sc.res.ok && lt >= sc.runAt + 0.6;
    var hi = {}; if (sc.s.dlg && lt >= sc.dlgAt - 0.3 && lt < (sc.runAt ? sc.runAt - 0.4 : sc.dur - 1)) hi[sc.s.dlg] = 1;
    /* the view: every block of the final model, so the drawing does not jump between steps */
    var P0 = plan(built); if (!P0.vb) { var all = clone(P0.L.model); P0.L.steps.forEach(function (st, k) { if (st.env) return; SL.stepModel(P0.L, k).M.blocks.forEach(function (B) { if (!all.blocks.some(function (x) { return x.id === B.id; })) all.blocks.push(B); }); }); P0.vb = SL.drawModel(all, { pad: 30 }).match(/viewBox="([^"]+)"/)[1].split(" ").map(Number); }
    var full = P0.vb;
    return SL.drawModel(M, { show: show, pop: pop, lineF: lineF, live: ran ? sc.res.displays : null, hi: hi, vb: full, fixed: true });
  }
  EX.frame = function (id, t) {
    BUSY = false; build(id); var P = plan(id), i = 0;
    for (var j = 0; j < P.scenes.length; j++) if (t >= P.scenes[j].t0) i = j;
    var sc = P.scenes[i], lt = t - sc.t0; if (curScene !== i) setScene(id, i, sc);
    E.bar.style.width = (100 * c01(t / P.dur)).toFixed(2) + "%";
    if (sc.type !== "step") {
      E.tch.style.opacity = eo(seg(lt, 0.1, 0.7));
      var h = eo(seg(lt, 0.3, 1.0)); E.th1.style.opacity = h; E.th1.style.transform = "translateY(" + ((1 - h) * 24).toFixed(1) + "px)";
      E.tr.style.transform = "scaleX(" + eo(seg(lt, 0.8, 1.6)) + ")"; E.tg.style.opacity = eo(seg(lt, 1.4, 1.9));
      E.tli.forEach(function (li, k) { var x = eo(seg(lt, 1.8 + k * 0.5, 2.3 + k * 0.5)); li.style.opacity = x; li.style.transform = "translateX(" + ((1 - x) * -24).toFixed(1) + "px)"; });
      return { busy: BUSY, scene: i };
    }
    var w = eo(seg(lt, 0, 0.5)); E.win.style.opacity = w;
    if (sc.sm) { var svg = modelSVG(sc, lt); if (svg !== E._h) { E.cvs.innerHTML = svg; E._h = svg; } }
    else { [].slice.call(E.cvs.querySelectorAll(".r, .stt div, .cmd")).forEach(function (el, k) { var x = eo(seg(lt, 0.3 + k * 0.25, 0.8 + k * 0.25)); el.style.opacity = x; }); }
    /* Run button flash */
    E.tb.classList.toggle("go", !!(sc.res && lt >= sc.runAt && lt < sc.runAt + 0.8)); if (sc.res && lt >= sc.runAt && lt < sc.runAt + 0.8) BUSY = true;
    /* dialog */
    var dl = E.dlgw.firstChild;
    if (dl) { var dEnd = sc.runAt ? sc.runAt - 0.4 : sc.dur - 1.0, a = eo(seg(lt, sc.dlgAt, sc.dlgAt + 0.45)) * (1 - eo(seg(lt, dEnd - 0.4, dEnd))); E.dlgw.style.opacity = a; E.dlgw.style.transform = "scale(" + (0.92 + 0.08 * a).toFixed(3) + ")"; }
    /* scope */
    if (sc.res && sc.res.ok && sc.s.scope) {
      var sa = eo(seg(lt, sc.runAt + 0.5, sc.runAt + 1.0)), pr = c01((lt - sc.runAt - 0.9) / 2.4); if (pr > 0 && pr < 1) BUSY = true;
      E.scw.style.opacity = sa; E.scw.style.transform = "translateY(" + ((1 - sa) * 30).toFixed(1) + "px)";
      var key = Math.round(pr * 120);
      if (key !== E._s) { E._s = key; E.scw.querySelector(".scg").innerHTML = SL.drawScope(sc.res, sc.s.scope, { w: 700, h: 360 + 60 * Math.max(0, (sc.res.scopes[sc.s.scope] || []).length - 1), prog: key / 120, labels: sc.s.labels, xlim: sc.s.xlim }); }
    }
    var cur = -1; sc.beats.forEach(function (b, k) { if (lt >= b.t0) cur = k; });
    E["col-in"].style.transform = "translateY(" + (-(cur < 0 ? 0 : E.off[cur])) + "px)";
    E.bts.forEach(function (el, k) { var b = sc.beats[k], x = eo(seg(lt, b.t0, b.t0 + 0.5)); el.style.opacity = x; el.style.transform = "translateY(" + ((1 - x) * 16).toFixed(1) + "px)"; el.className = "bt" + (k === cur ? " now" : k < cur ? " old" : ""); });
    if (E.mod) E.mod.style.opacity = eo(seg(lt, 0.3, 0.8));
    return { busy: BUSY, scene: i };
  };
})();
