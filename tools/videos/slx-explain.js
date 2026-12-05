/* CircuitVision — animated explainer for "the lesson in Simulink" videos of the Logic and Signals & Systems lessons (slx-<lesson>.mp4),
   in the design of the Simulink lesson videos (sl-explain.js). One video per lesson, built from its examples in sl-examples-ss.js /
   sl-examples-ld.js: an opening card with the examples, then for each example the model builds itself in the Simulink window (blocks
   pop in, lines draw), the explanation comes in on the right, the model runs (the real simulation, sl-engine.js): the Displays fill in
   and the Scope draws its traces; then the table "lesson vs Simulink"; a closing card. English on screen, Arabic in the .ar.vtt track.
   EX.frame(id, t) draws the frame at t and reports whether anything is still moving. */
(function () {
  "use strict";
  var CV = window.CV, SL = CV.sl, EX = window.EX = {}, TT = window.SLX_T || {};
  var BUSY = false;
  function c01(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function seg(t, a, b) { var x = (t - a) / (b - a); if (x > 0 && x < 1) BUSY = true; return c01(x); }
  function eo(x) { return 1 - Math.pow(1 - x, 3); }
  function esc(s) { return String(s).replace(/[&<>]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]; }); }
  function words(s) { return String(s || "").split(/\s+/).filter(Boolean).length; }
  function bdur(en) { return Math.max(3.2, Math.min(11, 1.8 + words(en) * 0.3)); }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function sentences(s) { var p = String(s).split(/(?<=\.)\s+/), out = [], cur = ""; p.forEach(function (x) { x = x.trim(); if (!x) return; if (cur && words(cur) + words(x) > 26) { out.push(cur); cur = x; } else cur = cur ? cur + " " + x : x; }); if (cur) out.push(cur); return out; }
  var LOGO = '<svg viewBox="0 0 34 24"><defs><linearGradient id="lg" x1="0" x2="1"><stop offset="0" stop-color="#3fb6ff"/><stop offset="1" stop-color="#2f7bff"/></linearGradient></defs><path d="M14 4.5A8.5 8.5 0 1 0 14 19.5" fill="none" stroke="url(#lg)" stroke-width="3.2" stroke-linecap="round"/><path d="M16 4l7 16 7-16" fill="none" stroke="url(#lg)" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  function course(id) { return /^ld-/.test(id) ? "Logic Design" : /^c1-/.test(id) ? "Circuits 1" : /^c2-/.test(id) ? "Circuits 2" : "Signals & Systems"; }
  function num(id) { var m = /ch(\d+)-(\d+)/.exec(id); if (m) return m[1] + "." + m[2]; m = /-(\d+)$/.exec(id); return m ? m[1] : id; }

  /* the rows "lesson vs Simulink" of one example (as in sl-exview.js) */
  function rowsOf(E, r) {
    var rows = [];
    (E.at || []).forEach(function (a) { var v = r.at(a[3] || E.scope, a[4] || 0, a[5] || 0, a[1]); rows.push([a[0], a[2], v]); });
    Object.keys(E.disp || {}).forEach(function (q) { var d = E.disp[q]; rows.push([q, d[1], r.displays[d[0]] && r.displays[d[0]][d[2] || 0]]); });
    return rows;
  }

  var PL = {};
  function plan(id) {
    if (PL[id]) return PL[id];
    var X = SL.examples[id], T = TT[id] || [id, id], scenes = [], subs = [], t = 0;
    var cd = 6.5; scenes.push({ type: "title", t0: 0, dur: cd }); subs.push([0, cd, "الدرس " + num(id) + ": " + T[0] + ". أمثلة الدرس نفسها في Simulink."]); t = cd;
    X.forEach(function (E, k) {
      var M = SL.exModel(E), res = SL.run(clone(M)), beats = [], bt = 0.6;
      var adds = M.blocks.slice().sort(function (a, b) { return a.x - b.x || a.y - b.y; }).map(function (B) { return B.id; });
      var st = Math.min(0.12, 2.2 / adds.length), popEnd = 0.4 + adds.length * st + 0.5, lineAt = Math.max(0.6, popEnd - 0.3), lineEnd = lineAt + 1.4;
      var runAt = lineEnd + 0.6;
      sentences(E.txt[0][1]).forEach(function (p) { beats.push({ t0: bt, en: p }); bt += bdur(p); });
      var dur = Math.max(bt + 1.0, runAt + (E.scope ? 4.6 : 3.2), 8);
      scenes.push({ type: "ex", k: k, t0: t, dur: dur, E: E, M: M, res: res, beats: beats, adds: adds, st: st, lineAt: lineAt, runAt: runAt });
      subs.push([t, t + dur, "مثال " + (k + 1) + ": " + E.t[0] + ". " + E.txt[0][0]]); t += dur;
      var rows = res.ok ? rowsOf(E, res) : [];
      if (rows.length) { var td = Math.max(6, 2.6 + Math.min(rows.length, 8) * 0.8); scenes.push({ type: "chk", t0: t, dur: td, rows: rows, k: k }); subs.push([t, t + td, "جواب الدرس مقابل Simulink: كل قيمة حسبناها في الدرس طلعت نفسها في المحاكاة."]); t += td; }
    });
    var ed = 7.5; scenes.push({ type: "end", t0: t, dur: ed }); subs.push([t, t + ed, "دورك الآن: افتح أي مثال في معمل Simulink على المنصة، غيّر قيمة أو مدخلًا وشغّله من جديد."]); t += ed;
    return (PL[id] = { dur: t, scenes: scenes, subs: subs, T: T, X: X });
  }
  EX.list = function () { return Object.keys(SL.examples).filter(function (k) { return /^(ld|ss|c1|c2)-/.test(k); }).map(function (k) { return "slx-" + k; }); };
  function lid(v) { return v.replace(/^slx-/, ""); }
  EX.info = function (v) { var p = plan(lid(v)); return { dur: p.dur, subs: p.subs, scenes: p.scenes.map(function (s) { return [s.t0, s.dur]; }) }; };
  EX.missingOf = function () { return []; };

  /* ---------- drawing ---------- */
  var built = "", E = {}, curScene = -1;
  function q(s) { return E.root.querySelector(s); }
  function build(id) {
    if (built === id) return; built = id; curScene = -1; var P = plan(id);
    E.root = document.getElementById("frame");
    E.root.innerHTML = '<div class="bg"></div><div class="grid"></div><div class="hdr"><div class="brand">' + LOGO + 'CircuitVision</div><span>Simulink · ' + course(id) + '</span><span class="ttl">Lesson ' + num(id) + " · " + esc(P.T[1]) + '</span></div>' +
      '<div class="lab"><span class="dot"></span><span class="lk"></span></div><div id="dev"><div class="win"><div class="wt"><span class="wn"></span><span class="tb">▶ Run&nbsp;&nbsp;&nbsp;Stop Time <b class="stp"></b></span></div><div class="cvs"></div></div><div class="scw"></div></div>' +
      '<div class="col"><div class="col-in"></div></div><div class="tcard"></div><div class="pbar"><i></i></div>';
    ["lk", "col", "col-in", "tcard", "cvs", "scw", "wn", "stp", "win"].forEach(function (k) { E[k] = q("." + k); }); E.dev = document.getElementById("dev"); E.bar = q(".pbar i"); E.tb = q(".tb");
  }
  function card(chip, h1, sub, items, cls) {
    E.tcard.style.display = "flex"; E.tcard.className = "tcard" + (cls ? " " + cls : "");
    E.tcard.innerHTML = '<div class="tchip">' + esc(chip) + "</div><h1>" + esc(h1) + '</h1><div class="trule"></div><div class="tgo">' + esc(sub) + "</div><ul>" + items.map(function (g) { return '<li class="pl">' + g + "</li>"; }).join("") + "</ul>";
    E.tch = q(".tchip"); E.th1 = q(".tcard h1"); E.tr = q(".trule"); E.tg = q(".tgo"); E.tli = [].slice.call(E.tcard.querySelectorAll("li"));
  }
  function setScene(id, i, sc) {
    var P = plan(id); curScene = i; E.dev.style.display = E.col.style.display = "none"; E.tcard.style.display = "none"; E.lk.textContent = ""; E._h = null; E._s = null;
    if (sc.type === "title") card("Simulink · " + course(id) + " · Lesson " + num(id), P.T[1], "The examples of this lesson, built and run in Simulink", P.X.map(function (x, k) { return "Example " + (k + 1) + ": " + esc(x.t[1]); }));
    else if (sc.type === "end") card("Your turn", "Try it yourself", "", ["Open any example of this lesson in the Simulink lab on CircuitVision", "Change a value or an input, run it again and compare with the lesson"]);
    else if (sc.type === "chk") {
      var rows = sc.rows.slice(0, 8).map(function (r) { return '<span class="tq">' + esc(r[0]) + '</span><span class="tv">' + SL.fmt(r[1]) + '</span><span class="tv sim">' + SL.fmt(r[2]) + '</span><span class="tok">✓</span>'; });
      if (sc.rows.length > 8) rows.push('<span class="tq">+ ' + (sc.rows.length - 8) + ' more rows</span><span class="tv"></span><span class="tv sim">all match</span><span class="tok">✓</span>');
      card("Example " + (sc.k + 1) + " · check", "Lesson vs Simulink", "", rows, "thy" + (rows.length > 6 ? " dense" : ""));
    } else {
      E.dev.style.display = E.col.style.display = "block";
      E.lk.textContent = "Example " + (sc.k + 1) + " of " + P.X.length + " · " + sc.E.t[1];
      E["col-in"].innerHTML = sc.beats.map(function (b) { return '<div class="bt">' + esc(b.en) + "</div>"; }).join("");
      E.bts = [].slice.call(E["col-in"].querySelectorAll(".bt"));
      E.off = sc.beats.map(function (b, k) { var el = E.bts[k]; return Math.max(0, el.offsetTop + el.offsetHeight - 690); });
      E.wn.textContent = id.replace(/-/g, "_") + "_ex" + (sc.k + 1) + ".slx"; E.stp.textContent = sc.M.stop;
      E.scw.innerHTML = sc.res.ok && sc.E.scope ? '<div class="sct">Scope</div><div class="scg"></div>' : "";
      sc.vb = SL.drawModel(sc.M, { pad: 30 }).match(/viewBox="([^"]+)"/)[1].split(" ").map(Number);
    }
  }
  function modelSVG(sc, lt) {
    var show = {}, pop = {}, lineF = {}, M = sc.M;
    M.blocks.forEach(function (B) { show[B.id] = 1; });
    sc.adds.forEach(function (id, k) { pop[id] = eo(seg(lt, 0.4 + k * sc.st, 0.9 + k * sc.st)); });
    var lf = eo(seg(lt, sc.lineAt, sc.lineAt + 1.4)); M.lines.forEach(function (l, i) { lineF[i] = lf; });
    var ran = sc.res.ok && lt >= sc.runAt + 0.6;
    return SL.drawModel(M, { show: show, pop: pop, lineF: lineF, live: ran ? sc.res.displays : null, vb: sc.vb, fixed: true });
  }
  EX.frame = function (v, t) {
    var id = lid(v); BUSY = false; build(id); var P = plan(id), i = 0;
    for (var j = 0; j < P.scenes.length; j++) if (t >= P.scenes[j].t0) i = j;
    var sc = P.scenes[i], lt = t - sc.t0; if (curScene !== i) setScene(id, i, sc);
    E.bar.style.width = (100 * c01(t / P.dur)).toFixed(2) + "%";
    if (sc.type !== "ex") {
      E.tch.style.opacity = eo(seg(lt, 0.1, 0.7));
      var h = eo(seg(lt, 0.3, 1.0)); E.th1.style.opacity = h; E.th1.style.transform = "translateY(" + ((1 - h) * 24).toFixed(1) + "px)";
      E.tr.style.transform = "scaleX(" + eo(seg(lt, 0.8, 1.6)) + ")"; E.tg.style.opacity = eo(seg(lt, 1.4, 1.9));
      var gap = sc.type === "chk" ? 0.3 : 0.5;
      E.tli.forEach(function (li, k) { var x = eo(seg(lt, 1.6 + k * gap, 2.1 + k * gap)); li.style.opacity = x; li.style.transform = "translateX(" + ((1 - x) * -24).toFixed(1) + "px)"; });
      return { busy: BUSY, scene: i };
    }
    E.win.style.opacity = eo(seg(lt, 0, 0.5));
    var svg = modelSVG(sc, lt); if (svg !== E._h) { E.cvs.innerHTML = svg; E._h = svg; }
    var go = sc.res.ok && lt >= sc.runAt && lt < sc.runAt + 0.8; E.tb.classList.toggle("go", go); if (go) BUSY = true;
    if (sc.res.ok && sc.E.scope) {
      var sa = eo(seg(lt, sc.runAt + 0.5, sc.runAt + 1.0)), pr = c01((lt - sc.runAt - 0.9) / 2.4); if (pr > 0 && pr < 1) BUSY = true;
      E.scw.style.opacity = sa; E.scw.style.transform = "translateY(" + ((1 - sa) * 30).toFixed(1) + "px)";
      var nTr = Math.max(1, (sc.res.scopes[sc.E.scope] || []).length), sh = (210 + 55 * (nTr - 1)) * 780 / 700 + 40 - 30; E.cvs.style.paddingBottom = (14 + sa * sh).toFixed(1) + "px";
      var key = Math.round(pr * 120);
      if (key !== E._s) { E._s = key; E.scw.querySelector(".scg").innerHTML = SL.drawScope(sc.res, sc.E.scope, { w: 700, h: 210 + 55 * Math.max(0, (sc.res.scopes[sc.E.scope] || []).length - 1), prog: key / 120, labels: sc.E.labels }); }
    } else { E.scw.style.opacity = 0; E.cvs.style.paddingBottom = "14px"; }
    var cur = -1; sc.beats.forEach(function (b, k) { if (lt >= b.t0) cur = k; });
    E["col-in"].style.transform = "translateY(" + (-(cur < 0 ? 0 : E.off[cur])) + "px)";
    E.bts.forEach(function (el, k) { var b = sc.beats[k], x = eo(seg(lt, b.t0, b.t0 + 0.5)); el.style.opacity = x; el.style.transform = "translateY(" + ((1 - x) * 16).toFixed(1) + "px)"; el.className = "bt" + (k === cur ? " now" : k < cur ? " old" : ""); });
    return { busy: BUSY, scene: i };
  };
})();
