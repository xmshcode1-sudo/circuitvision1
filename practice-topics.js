/* Topic problem generator UI: chapter / level / topic pickers + an exercise card
   that reuses CV.feedback.renderProblem (Smart Feedback, hints, tutor). ES5, no build. */
(function () {
  "use strict";
  var T = CV.topics, S = CV.store;
  var COURSES = [["all", "الكل"], ["c1", "الدوائر 1"], ["c2", "الدوائر 2"]];
  var LEVEL_ALL = [[0, "متنوع"], [1, "أساسي"], [2, "متوسط"], [3, "امتحان"]];

  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }

  function toProblem(p, id) {
    var a = p.ans, st = { id: "a", label: "أوجد المطلوب", symbol: p.sym ? '<span class="ltr">' + p.sym + '</span>' : "", hints: p.hints || [], solution: (p.steps || []).join("<br>"), diagnose: p.wrong || [], tol: 0.01 };
    if (a.kind === "choice") { st.kind = "choice"; st.options = a.options; }
    else {
      var units = T.UNITS[a.u] || T.UNITS.none, di = 0;
      units.forEach(function (u, i) { if (u.l === a.def) di = i; });
      st.units = units; st.unitDefault = di;
      if (a.kind === "ph") { st.kind = "phasor"; st.answer = a.z; st.form = "polar"; }
      else { st.kind = "number"; st.answer = a.v; }
    }
    return { prompt: p.html, figure: p.fig || "", steps: [st], id: id };
  }

  function mount(root, cfg) {
    cfg = cfg || {};
    var state = { course: "all", ch: null, lv: 0, gid: "", seed: 0, p: null, engine: false };
    var chapters = T.CHAPTERS;
    root.innerHTML = "";
    var bar = el("div", "tp-bar"), tabs = el("div", "tp-tabs"), chips = el("div", "tp-chips"), lvls = el("div", "tp-levels"), topics = el("div", "tp-topics"), card = el("div", "tp-card"), prog = el("div", "tp-prog");
    tabs.setAttribute("role", "tablist");
    bar.appendChild(tabs); bar.appendChild(chips);
    var row = el("div", "tp-row"); row.appendChild(lvls); row.appendChild(topics);
    root.appendChild(bar); root.appendChild(row); root.appendChild(card); root.appendChild(prog);

    function visible() { return chapters.filter(function (c) { return state.course === "all" || c.course === state.course; }); }
    function btn(cls, text, pressed, fn) { var b = el("button", cls, text); b.type = "button"; b.setAttribute("aria-pressed", pressed ? "true" : "false"); b.addEventListener("click", fn); return b; }

    function draw() {
      tabs.innerHTML = ""; COURSES.forEach(function (c) { tabs.appendChild(btn("tp-tab", c[1], state.course === c[0], function () { state.course = c[0]; if (state.ch && !visible().some(function (x) { return x.id === state.ch; })) { state.ch = null; state.gid = ""; } draw(); next(); })); });
      chips.innerHTML = "";
      chips.appendChild(btn("tp-chip", "كل الفصول", !state.ch, function () { state.ch = null; state.gid = ""; draw(); next(); }));
      visible().forEach(function (c) { chips.appendChild(btn("tp-chip", c.ar, state.ch === c.id, function () { state.ch = c.id; state.gid = ""; draw(); next(); })); });
      lvls.innerHTML = ""; LEVEL_ALL.forEach(function (l) { lvls.appendChild(btn("tp-lv", l[1], state.lv === l[0], function () { state.lv = l[0]; draw(); next(); })); });
      topics.innerHTML = "";
      if (state.ch) {
        topics.appendChild(btn("tp-topic", "كل المواضيع", !state.gid, function () { state.gid = ""; draw(); next(); }));
        T.list(state.ch).forEach(function (g) { topics.appendChild(btn("tp-topic", g.title, state.gid === g.id, function () { state.gid = g.id; draw(); next(); })); });
      }
      progress();
    }

    function next() {
      var seed = Math.floor(Math.random() * 1e9) + 1, req = { seed: seed };
      if (state.gid) req.id = state.gid; else if (state.ch) req.ch = state.ch; else if (state.course !== "all") { var vs = visible(); req.ch = vs[Math.floor(Math.random() * vs.length)].id; }
      if (state.lv) req.lv = state.lv;
      var p = T.generate(req);
      if (!p) { card.innerHTML = '<p class="muted">لا توجد مسائل بهذه الاختيارات. غيّر المستوى أو الموضوع.</p>'; return; }
      state.p = p; show();
    }

    function show() {
      var p = state.p, id = "tp-" + p.ch + "-" + p.gid + "-" + p.seed;
      card.innerHTML = "";
      var ch = chapters.filter(function (c) { return c.id === p.ch; })[0];
      var head = el("div", "tp-head", '<span class="tp-badge">' + (ch ? ch.ar : "") + '</span><span class="tp-badge tp-b2">' + p.title + '</span><span class="tp-badge tp-b3">' + (T.LEVELS[p.lv] || "") + '</span>');
      var body = el("div", "tp-body");
      card.appendChild(head); card.appendChild(body);
      var prob = toProblem(p, id);
      CV.feedback.renderProblem(body, prob, id, { title: p.title, onChange: function (s) { if (s.solved) { progress(); if (cfg.onSolved) cfg.onSolved(p); } } });
      var act = el("div", "tp-act");
      var nb = el("button", "btn btn-primary", "مسألة جديدة"); nb.type = "button"; nb.addEventListener("click", function () { next(); card.scrollIntoView({ behavior: "smooth", block: "nearest" }); });
      var sk = el("button", "btn btn-ghost", "اعرض الحل الكامل"); sk.type = "button";
      var full = el("div", "tp-full"); full.hidden = true; full.innerHTML = "<b>الحل:</b><div>" + (p.steps || []).map(function (s) { return "<p>" + s + "</p>"; }).join("") + "</div>";
      sk.addEventListener("click", function () { full.hidden = !full.hidden; });
      act.appendChild(nb); act.appendChild(sk); body.appendChild(act); body.appendChild(full);
    }

    function progress() {
      var pr = S.get().practice || {}, per = {}, tot = 0;
      Object.keys(pr).forEach(function (k) {
        if (k.indexOf("tp-") !== 0) return;
        var st = pr[k].steps || {}, ok = Object.keys(st).some(function (s) { return st[s].solved; });
        if (!ok) return;
        var cid = ""; chapters.forEach(function (c) { if (k.indexOf("tp-" + c.id + "-") === 0) cid = c.id; });
        if (cid) { per[cid] = (per[cid] || 0) + 1; tot++; }
      });
      prog.innerHTML = '<h3>تقدّمك في المسائل المولّدة <span class="ltr">(' + tot + ')</span></h3><div class="tp-pg">' + visible().map(function (c) {
        var n = per[c.id] || 0;
        return '<div class="tp-pi"><span>' + c.ar + '</span><b class="ltr">' + n + '</b><i style="--w:' + Math.min(100, n * 10) + '%"></i></div>';
      }).join("") + "</div>";
    }

    draw(); next();
    return { next: next, state: state };
  }

  window.CV = window.CV || {};
  window.CV.topicsUI = { mount: mount, toProblem: toProblem };
})();
