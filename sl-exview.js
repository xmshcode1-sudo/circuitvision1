/* CircuitVision — "the lesson in Simulink" under every Circuits 1 and Circuits 2 lesson (lesson.html): the lesson's own examples
   built in Simulink (sl-examples*.js through sl-grid.js), each run here: the model with its Displays filled in, the Scope for
   transients, and the lesson's answers next to what the simulation gives. "Open in the lab" loads the example into simulink.html#lab.
   CV.sl.exHTML(lessonId) → html (or "" if the lesson has no examples); CV.sl.exMount(el, lessonId) runs the models into it. */
(function () {
  "use strict";
  var CV = window.CV = window.CV || {}, SL = CV.sl = CV.sl || {};
  function esc(s) { return SL.esc(s); }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  SL.exModel = function (E) { return E.model ? clone(E.model) : SL.fromGrid(E.ex); };
  function cnum(v) { if (v && typeof v === "object") return v; return Array.isArray(v) && v.length === 2 && !arguments[1] ? { re: v[0], im: v[1] } : null; }
  function fmtC(z) { var m = Math.hypot(z.re, z.im), a = Math.atan2(z.im, z.re) * 180 / Math.PI; if (m < 1e-9) return "0"; return SL.fmt(z.re) + (z.im < 0 ? " − j" : " + j") + SL.fmt(Math.abs(z.im)) + " = " + SL.fmt(m) + "∠" + (+a.toFixed(2)) + "°"; }
  function fmtV(v, complex) {
    if (v === undefined || v === null) return "—";
    if (typeof v === "number") return SL.fmt(v);
    if (Array.isArray(v)) { if (v.length && typeof v[0] === "object") return v.map(fmtC).join("   "); if (complex) return fmtC({ re: v[0], im: v[1] }); return v.map(SL.fmt).join("   "); }
    if (typeof v === "object") return fmtC(v);
    return String(v);
  }
  function close(sim, th) {   // relative 1.5% (or an absolute floor when the answer is zero)
    var a = Array.isArray(th) ? th : [th], s = Array.isArray(sim) ? sim : [sim], n = Math.hypot.apply(null, a);
    return a.every(function (x, i) { var y = s[i] || 0; return Math.abs(y - x) <= 0.015 * Math.max(Math.abs(x), n) + (n === 0 ? 1e-3 : 0); });
  }
  SL.exHTML = function (id) {
    var X = SL.examples && SL.examples[id]; if (!X || !X.length) return "";
    var rel = SL.forLesson ? SL.forLesson(id) || [] : [];
    var sps = X.some(function (E) { return !E.model || (E.model.blocks || []).some(function (b) { return b.t === "powergui"; }); });
    var h = '<p class="muted">' + (sps ? "أمثلة هذا الدرس نفسها مبنية في Simulink بمكتبة Specialized Power Systems وبنفس القيم" : "أمثلة هذا الدرس نفسها مبنية في Simulink ببلوكات المكتبة الأساسية وبنفس القيم") + ': كل نموذج شُغّل هنا، والجدول يقارن جواب الدرس بنتيجة المحاكاة. افتح أي مثال في معمل Simulink وغيّر القيم بنفسك.</p>';
    var vid = "slx-" + id, vd = CV.videoDur && CV.videoDur[vid];
    if (vd && window.cvVideoUrl) h += '<div class="sl-vid"><video controls playsinline preload="none" poster="' + vid + '.jpg" src="' + cvVideoUrl(vid + ".mp4") + '"><track kind="subtitles" srclang="ar" label="العربية" src="' + vid + '.ar.vtt" default></video><span class="muted small">مقطع أمثلة الدرس في Simulink · المدة ' + vd + "</span></div>";
    X.forEach(function (E, k) {
      h += '<div class="sl-ex card" data-k="' + k + '"><div class="sl-ex-h"><span class="sl-ex-n">مثال ' + (k + 1) + "</span><b>" + esc(E.t[0]) + '</b></div>' + E.txt.map(function (p) { return "<p>" + esc(p[0]) + "</p>"; }).join("") +
        '<div class="sl-ex-v"><p class="sl-wait">جاري تشغيل النموذج…</p></div><div class="sl-act"><a class="btn btn-ghost btn-sm" href="simulink.html#lab=' + id + "." + k + '">افتح في معمل Simulink</a></div></div>';
    });
    if (rel.length) h += '<p class="muted small">وللتوسع: ' + rel.map(function (sid) { var S = SL.lessons.filter(function (x) { return x.id === sid; })[0]; return S ? '<a href="simulink.html#' + sid + '" style="color:var(--glow);text-decoration:underline">' + esc(S.ar) + "</a>" : ""; }).filter(Boolean).join(" · ") + "</p>";
    return h;
  };
  SL.exMount = function (el, id) {
    var X = SL.examples && SL.examples[id]; if (!X || !el) return;
    var k = 0;
    (function next() {
      if (k >= X.length) return;
      var E = X[k], box = el.querySelector('.sl-ex[data-k="' + k + '"] .sl-ex-v'); k++;
      if (!box) return next();
      var M = SL.exModel(E), r;
      try { r = SL.run(clone(M)); } catch (e) { r = { ok: false, err: e.message }; }
      var name = id.replace(/-/g, "_") + "_ex" + k + ".slx", h = '<div class="sl-win"><div class="wt"><span>' + esc(name) + '</span><span>' + (r.phasor ? "Phasor · " + SL.fmt(r.f) + " Hz" : "") + "</span></div>" + SL.drawModel(M, { fixed: true, live: r.ok ? r.displays : null }) + "</div>";
      if (!r.ok) h += '<p class="sl-wait">' + esc((SL.errMsg ? SL.errMsg(r.err) : [r.err])[0]) + "</p>";
      if (r.ok && E.scope && r.scopes[E.scope]) h += '<div class="sl-scw"><div class="sl-sct"><span>Scope</span><i>▶ ⏸ ⏹ 🔍 📏</i></div>' + SL.drawScope(r, E.scope, { w: 760, h: 250 + 80 * Math.max(0, r.scopes[E.scope].length - 1), labels: E.labels }) + "</div>";
      if (r.ok) {
        var rows = [], meas = M._meas || {}, sc = (E.ex && E.ex.el || []).filter(function (e) { return e[0] === "SC"; })[0];
        Object.keys(E.exp || {}).forEach(function (q) {
          var m = meas[q], v = m && m.disp ? r.displays[m.disp] : null, th = E.exp[q], cx = r.phasor && Array.isArray(th) && th.length === 2;
          if (v && typeof v[0] === "object") v = [v[0].re, v[0].im];
          rows.push([q, cx ? fmtC({ re: th[0], im: th[1] }) : fmtV(th), cx ? fmtC({ re: v[0], im: v[1] }) : fmtV(v), v && close(v, th)]);
        });
        (E.at || []).forEach(function (a) { var sid = a[3] || E.scope, port = a[3] ? a[4] || 0 : sc ? sc[4].in.indexOf(a[0]) : 0, ch = a[5] || 0, v = r.at(sid, port, ch, a[1]); rows.push([a[0] + (a[3] ? "" : " عند t = " + SL.fmt(a[1]) + " s"), SL.fmt(a[2]), SL.fmt(v), Math.abs(v - a[2]) <= 0.015 * Math.max(Math.abs(a[2]), 0.05) + 1e-6]); });
        Object.keys(E.disp || {}).forEach(function (q) { var d = E.disp[q], v = r.displays[d[0]] && r.displays[d[0]][d[2] || 0]; rows.push([q, SL.fmt(d[1]), SL.fmt(v), close(v, d[1])]); });
        if (rows.length) h += '<div style="overflow-x:auto"><table class="sl-tbl"><tr><th>القياس</th><th>جواب الدرس</th><th>Simulink</th><th></th></tr>' + rows.map(function (x) { return '<tr><td class="l" dir="ltr">' + esc(x[0]) + '</td><td class="v">' + esc(x[1]) + '</td><td class="v">' + esc(x[2]) + '</td><td class="' + (x[3] ? "ok" : "no") + '">' + (x[3] ? "✓" : "✗") + "</td></tr>"; }).join("") + "</table></div>";
      }
      box.innerHTML = h;
      setTimeout(next, 15);
    })();
  };
})();
