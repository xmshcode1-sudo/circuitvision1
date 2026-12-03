/* CircuitVision — suggestions (suggest.html). The student writes an idea, a problem or a content request, with an optional overall
   rating of the platform. It goes to Supabase (suggestions); only the platform owner reads it (admin.html › الاقتراحات), not the assistants.
   The student keeps a copy of what they sent on this device. */
(function () {
  "use strict";
  var CV = window.CV, root = document.getElementById("sg-root"), KEY = "cv.suggestions.sent";
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function sent() { try { return JSON.parse(localStorage.getItem(KEY) || "[]"); } catch (e) { return []; } }
  var KINDS = [["idea", "فكرة أو ميزة جديدة"], ["problem", "مشكلة أو خطأ"], ["content", "طلب درس أو محتوى"], ["other", "رأي عام"]];
  var rating = 0;
  function draw() {
    var mine = sent();
    root.innerHTML = '<header class="sg-head"><h1>الاقتراحات</h1><p>رأيك يطوّر المنصة. اكتب فكرتك، أو مشكلة واجهتك، أو درسًا تتمنى نضيفه. يوصل اقتراحك لمالك المنصة مباشرة، ولا يطّلع عليه أحد غيره.</p></header>' +
      '<section class="card sg-form"><form id="sg-f"><fieldset class="sg-kinds"><legend>نوع الاقتراح</legend>' + KINDS.map(function (k, i) { return '<label><input type="radio" name="kind" value="' + k[0] + '"' + (i ? "" : " checked") + "><span>" + k[1] + "</span></label>"; }).join("") + "</fieldset>" +
      '<div class="sg-rate"><span>تقييمك العام للمنصة (اختياري)</span><div role="radiogroup" aria-label="التقييم">' + [1, 2, 3, 4, 5].map(function (n) { return '<button type="button" data-r="' + n + '" aria-pressed="' + (n <= rating) + '" aria-label="' + n + ' من 5">★</button>'; }).join("") + "</div></div>" +
      '<label class="sg-body"><span>اقتراحك</span><textarea id="sg-t" rows="6" maxlength="2000" required placeholder="مثلًا: أتمنى تضيفون اختبارات على شكل فاينل السنوات السابقة…"></textarea><small id="sg-n">0 / 2000</small></label>' +
      '<div class="sg-act"><button class="btn btn-primary" type="submit" id="sg-go">أرسل الاقتراح</button><span class="sg-msg" id="sg-m" role="status"></span></div></form></section>' +
      (mine.length ? '<section class="card sg-mine"><h2>اقتراحاتك المرسلة</h2>' + mine.map(function (m) { return '<div class="sg-it"><span class="sg-k">' + esc((KINDS.filter(function (k) { return k[0] === m.kind; })[0] || KINDS[3])[1]) + "</span>" + (m.rating ? '<span class="sg-st">' + "★★★★★".slice(0, m.rating) + "</span>" : "") + "<p>" + esc(m.body) + '</p><small class="muted">' + new Date(m.at).toLocaleString("ar-SA-u-ca-gregory-nu-latn", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) + "</small></div>"; }).join("") + "</section>" : "");
    var t = document.getElementById("sg-t"), n = document.getElementById("sg-n");
    t.oninput = function () { n.textContent = t.value.length + " / 2000"; };
    root.querySelectorAll("[data-r]").forEach(function (b) { b.onclick = function () { rating = rating === +b.dataset.r ? 0 : +b.dataset.r; root.querySelectorAll("[data-r]").forEach(function (x) { x.setAttribute("aria-pressed", +x.dataset.r <= rating); }); }; });
    document.getElementById("sg-f").onsubmit = function (e) {
      e.preventDefault();
      var body = t.value.trim(), kind = (root.querySelector("input[name=kind]:checked") || {}).value || "idea", m = document.getElementById("sg-m"), go = document.getElementById("sg-go");
      if (body.length < 3) { m.className = "sg-msg bad"; m.textContent = "اكتب اقتراحك أولًا."; return; }
      go.disabled = true; m.className = "sg-msg"; m.textContent = "جارٍ الإرسال…";
      var page = document.referrer ? document.referrer.split("/").pop().slice(0, 120) : null;
      (CV.cloud && CV.cloud.configured() ? CV.cloud.suggest({ kind: kind, body: body, rating: rating || null, page: page }) : Promise.reject(new Error("off"))).then(function () {
        var list = sent(); list.unshift({ kind: kind, body: body, rating: rating, at: new Date().toISOString() });
        try { localStorage.setItem(KEY, JSON.stringify(list.slice(0, 30))); } catch (er) {}
        rating = 0; draw(); var m2 = document.getElementById("sg-m"); m2.className = "sg-msg ok"; m2.textContent = "وصل اقتراحك. شكرًا لك!";
      }, function () { go.disabled = false; m.className = "sg-msg bad"; m.textContent = "تعذّر الإرسال. تأكد من الإنترنت وأنك مسجّل دخولك، ثم حاول مرة أخرى."; });
    };
  }
  draw();
})();
