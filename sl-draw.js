/* CircuitVision — drawing for the Simulink section: a model as Simulink draws it (white canvas, blocks with their icons and names,
   orthogonal lines, arrowheads on signal lines), the Scope window (black axes, yellow / blue / orange traces), and the Block
   Parameters dialog. Pure functions that return SVG / HTML strings, used by the lessons page, the editor and the video studio. */
(function () {
  "use strict";
  var CV = window.CV = window.CV || {}, SL = CV.sl = CV.sl || {};
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  SL.esc = esc;
  function def(B) { return SL.blocks[B.t]; }
  function pv(B) { var d = def(B), p = {}; (d.par || []).forEach(function (q) { var raw = B.p && B.p[q.k] !== undefined ? B.p[q.k] : q.d; if (q.t === "s" || q.t === "b" || q.t === "txt") p[q.k] = raw; else { try { p[q.k] = SL.evalExpr(raw); } catch (e) { p[q.k] = raw; } } }); return p; }
  SL.pv = pv;
  /* geometry: a block at (x, y) turned r degrees clockwise about its centre; its bounding box and its ports in canvas coordinates */
  function geo(B) {
    var d = def(B), r = ((B.r || 0) % 360 + 360) % 360, w = d.w, h = d.h, sw = r % 180 ? h : w, sh = r % 180 ? w : h, P = pv(B);
    var ports = (typeof d.ports === "function" ? d.ports(P) : d.ports).map(function (q) {
      var x = q.x - w / 2, y = q.y - h / 2, dir = q.d, k = r / 90, dirs = ["t", "r", "b", "l"];
      for (var i = 0; i < k; i++) { var nx = -y, ny = x; x = nx; y = ny; dir = dirs[(dirs.indexOf(dir) + 1) % 4]; }
      return { id: q.id, k: q.k, x: B.x + sw / 2 + x, y: B.y + sh / 2 + y, d: dir, lab: q.lab };
    });
    return { x: B.x, y: B.y, w: sw, h: sh, r: r, ow: w, oh: h, ports: ports, P: P };
  }
  SL.geo = geo;
  function step(p, d, n) { return { x: p.x + (d === "r" ? n : d === "l" ? -n : 0), y: p.y + (d === "b" ? n : d === "t" ? -n : 0) }; }
  function route(a, b, via) {
    var pts = [{ x: a.x, y: a.y }], a1 = step(a, a.d, 10), b1 = step(b, b.d, 10);
    if (via && via.length) {
      var cur = { x: a.x, y: a.y };
      via.forEach(function (v) { if (cur.x !== v[0] && cur.y !== v[1]) pts.push(/[lr]/.test(a.d) && pts.length === 1 ? { x: v[0], y: cur.y } : { x: cur.x, y: v[1] }); pts.push({ x: v[0], y: v[1] }); cur = { x: v[0], y: v[1] }; });
      if (cur.x !== b.x && cur.y !== b.y) pts.push(/[lr]/.test(b.d) ? { x: cur.x, y: b.y } : { x: b.x, y: cur.y });
      pts.push({ x: b.x, y: b.y });
      return pts;
    }
    var ha = /[lr]/.test(a.d), hb = /[lr]/.test(b.d);
    pts.push(a1);
    if (ha && hb) { var mx = (a1.x + b1.x) / 2; if (a.d === "r" && b.d === "l" && b1.x < a1.x) mx = a1.x; pts.push({ x: mx, y: a1.y }, { x: mx, y: b1.y }); }
    else if (!ha && !hb) { var my = (a1.y + b1.y) / 2; pts.push({ x: a1.x, y: my }, { x: b1.x, y: my }); }
    else if (ha) pts.push({ x: b1.x, y: a1.y });
    else pts.push({ x: a1.x, y: b1.y });
    pts.push(b1, { x: b.x, y: b.y });
    var out = [pts[0]];   // drop repeated and collinear points
    for (var i = 1; i < pts.length; i++) { var p = pts[i], q = out[out.length - 1]; if (Math.abs(p.x - q.x) < 0.01 && Math.abs(p.y - q.y) < 0.01) continue; if (out.length > 1) { var o = out[out.length - 2]; if ((Math.abs(o.x - q.x) < 0.01 && Math.abs(q.x - p.x) < 0.01) || (Math.abs(o.y - q.y) < 0.01 && Math.abs(q.y - p.y) < 0.01)) { out[out.length - 1] = p; continue; } } out.push(p); }
    return out;
  }
  SL.route = route;
  function ends(l) { return Array.isArray(l) ? [l[0], l[1]] : [l.a, l.b]; }
  function split(ref) { var i = ref.lastIndexOf(":"); return [ref.slice(0, i), ref.slice(i + 1)]; }
  SL.lineEnds = ends; SL.split = split;
  function portAt(G, ref) { var s = split(ref), g = G[s[0]]; if (!g) return null; return g.ports.filter(function (p) { return p.id === s[1]; })[0] || null; }
  SL.portAt = portAt;
  function len(pts) { var s = 0; for (var i = 1; i < pts.length; i++) s += Math.abs(pts[i].x - pts[i - 1].x) + Math.abs(pts[i].y - pts[i - 1].y); return s; }
  function partial(pts, f) { if (f >= 1) return pts; var L = len(pts) * f, out = [pts[0]]; for (var i = 1; i < pts.length; i++) { var d = Math.abs(pts[i].x - pts[i - 1].x) + Math.abs(pts[i].y - pts[i - 1].y); if (d >= L) { var u = d ? L / d : 0; out.push({ x: pts[i - 1].x + (pts[i].x - pts[i - 1].x) * u, y: pts[i - 1].y + (pts[i].y - pts[i - 1].y) * u }); return out; } L -= d; out.push(pts[i]); } return out; }
  /* the model. o: { show: {id:1} (blocks to draw; default all), lines: [indices] or fn(i) (lines to draw), lineF: {i: 0..1} (partly drawn),
     sel: block id, live: {blockId: [values]} for Displays, hi: {blockId: 1} (glow), pop: {blockId: 0..1} (appear), pad, interactive } */
  SL.drawModel = function (m, o) {
    o = o || {};
    var G = {}, vis = function (id) { return !o.show || o.show[id]; };
    m.blocks.forEach(function (B) { if (SL.blocks[B.t]) G[B.id] = geo(B); });
    var lines = (m.lines || []).map(function (l, i) {
      var e = ends(l), a = portAt(G, e[0]), b = portAt(G, e[1]);
      if (!a || !b || !vis(split(e[0])[0]) || !vis(split(e[1])[0])) return null;
      if (o.lines && !(typeof o.lines === "function" ? o.lines(i) : o.lines.indexOf(i) > -1)) return null;
      var sigl = a.k !== "e" || b.k !== "e", src = a, dst = b; if (sigl && a.k === "i") { src = b; dst = a; }
      return { i: i, sig: sigl, pts: route(src, dst, !Array.isArray(l) && l.via), a: e[0], b: e[1], dot: !Array.isArray(l) && l.dot };
    }).filter(Boolean);
    var deg = {}; lines.forEach(function (L) { deg[L.a] = (deg[L.a] || 0) + 1; deg[L.b] = (deg[L.b] || 0) + 1; });
    var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    m.blocks.forEach(function (B) { var g = G[B.id]; if (!g || !vis(B.id)) return; var nm = B.hideName || SL.blocks[B.t].hidden ? "" : (B.name || SL.blocks[B.t].n), nw = Math.max.apply(null, nm.split("\n").map(function (x) { return x.length * 5.2; })) / 2, cx = g.x + g.w / 2;
      x0 = Math.min(x0, g.x, cx - nw); y0 = Math.min(y0, g.y); x1 = Math.max(x1, g.x + g.w, cx + nw); y1 = Math.max(y1, g.y + g.h + (nm ? 4 + 11 * nm.split("\n").length : 0)); });
    lines.forEach(function (L) { L.pts.forEach(function (p) { x0 = Math.min(x0, p.x); y0 = Math.min(y0, p.y); x1 = Math.max(x1, p.x); y1 = Math.max(y1, p.y); }); });
    if (o.vb) { x0 = o.vb[0]; y0 = o.vb[1]; x1 = o.vb[0] + o.vb[2]; y1 = o.vb[1] + o.vb[3]; }
    else { if (x0 > x1) { x0 = 0; y0 = 0; x1 = 300; y1 = 200; } var pad = o.pad === undefined ? 24 : o.pad; x0 -= pad; y0 -= pad; x1 += pad; y1 += pad; }
    var s = '<svg class="sl-model" xmlns="http://www.w3.org/2000/svg" viewBox="' + [x0, y0, x1 - x0, y1 - y0].map(function (v) { return +v.toFixed(1); }).join(" ") + '"' + (o.fixed ? (o.vb ? "" : ' style="max-width:' + Math.round((x1 - x0) * 1.7) + 'px;margin:0 auto"') : ' width="' + Math.round(x1 - x0) + '"') + ' direction="ltr" font-family="Helvetica,Arial,sans-serif">';
    s += '<rect class="sl-bg" x="' + x0 + '" y="' + y0 + '" width="' + (x1 - x0) + '" height="' + (y1 - y0) + '" fill="#fff"/>';
    s += '<defs><marker id="sl-ar" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto" markerUnits="userSpaceOnUse"><path d="M0,0 L8,4 L0,8 z" fill="#000"/></marker><marker id="sl-arb" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto" markerUnits="userSpaceOnUse"><path d="M0,0 L8,4 L0,8 z" fill="#1d6cf5"/></marker></defs>';
    lines.forEach(function (L) {
      var f = o.lineF && o.lineF[L.i] !== undefined ? o.lineF[L.i] : 1; if (f <= 0) return;
      var pts = partial(L.pts, f), selL = o.selLine === L.i, col = selL ? "#1d6cf5" : "#000";
      s += '<polyline class="sl-ln" data-l="' + L.i + '" points="' + pts.map(function (p) { return +p.x.toFixed(1) + "," + +p.y.toFixed(1); }).join(" ") + '" fill="none" stroke="' + col + '" stroke-width="' + (selL ? 2 : 1) + '"' + (L.sig && f >= 1 ? ' marker-end="url(#' + (selL ? "sl-arb" : "sl-ar") + ')"' : "") + "/>";
      if (L.dot && f >= 1) s += '<circle cx="' + L.dot[0] + '" cy="' + L.dot[1] + '" r="2.6" fill="#000"/>';
      if (o.interactive) s += '<polyline class="sl-lnhit" data-l="' + L.i + '" points="' + L.pts.map(function (p) { return p.x + "," + p.y; }).join(" ") + '" fill="none" stroke="transparent" stroke-width="10"/>';
    });
    Object.keys(deg).forEach(function (ref) { var nb = m.blocks.filter(function (B) { return B.id === split(ref)[0]; })[0], hid = nb && SL.blocks[nb.t] && SL.blocks[nb.t].hidden; if (deg[ref] > (hid ? 2 : 1)) { var p = portAt(G, ref); if (p && p.k === "e") s += '<circle cx="' + p.x + '" cy="' + p.y + '" r="2.6" fill="#000"/>'; } });
    m.blocks.forEach(function (B) {
      var d = SL.blocks[B.t], g = G[B.id]; if (!d || !vis(B.id)) return;
      var pop = o.pop && o.pop[B.id] !== undefined ? o.pop[B.id] : 1; if (pop <= 0) return;
      var sel = o.sel === B.id || (o.selSet && o.selSet[B.id]), hi = o.hi && o.hi[B.id], cx = g.x + g.w / 2, cy = g.y + g.h / 2;
      var tr = "translate(" + g.x + "," + g.y + ")" + (pop < 1 ? " translate(" + g.w / 2 + "," + g.h / 2 + ") scale(" + (0.6 + 0.4 * pop).toFixed(3) + ") translate(" + -g.w / 2 + "," + -g.h / 2 + ")" : "");
      s += '<g class="sl-b" data-b="' + esc(B.id) + '" transform="' + tr + '"' + (pop < 1 ? ' opacity="' + pop.toFixed(3) + '"' : "") + ">";
      if (hi) s += '<rect x="-6" y="-6" width="' + (g.w + 12) + '" height="' + (g.h + 12) + '" rx="6" fill="rgba(255,181,71,.25)" stroke="#ffb547" stroke-width="2"/>';
      var bare = B.t === "Ground" || B.t === "Mux" || d.hidden;
      s += '<g transform="rotate(' + g.r + "," + g.w / 2 + "," + g.h / 2 + ") translate(" + (g.w - g.ow) / 2 + "," + (g.h - g.oh) / 2 + ')">';
      if (!bare) s += '<rect x="2" y="2" width="' + g.ow + '" height="' + g.oh + '" fill="#d9d9d9"/><rect width="' + g.ow + '" height="' + g.oh + '" fill="#fff" stroke="' + (sel ? "#1d6cf5" : "#000") + '" stroke-width="' + (sel ? 2 : 1) + '"/>';
      else if (sel) s += '<rect x="-3" y="-3" width="' + (g.ow + 6) + '" height="' + (g.oh + 6) + '" fill="none" stroke="#1d6cf5" stroke-width="1.5"/>';
      var ic = d.icon(g.P, B, o.live && o.live[B.id]), txts = "";
      if (g.r) ic = ic.replace(/<text x="([\d.\-]+)" y="([\d.\-]+)"([^>]*)>([\s\S]*?)<\/text>/g, function (m0, tx, ty, rest, body) {   // keep the labels of a turned block upright
        var x = +tx - g.ow / 2, y = +ty - 3 - g.oh / 2, k = g.r / 90; for (var i = 0; i < k; i++) { var nx = -y, ny = x; x = nx; y = ny; }
        txts += '<text x="' + (g.w / 2 + x).toFixed(1) + '" y="' + (g.h / 2 + y + 3).toFixed(1) + '"' + rest.replace(/text-anchor="\w+"/, 'text-anchor="middle"') + ">" + body + "</text>"; return "";
      });
      s += '<g fill="none" stroke="#000" stroke-width="1" font-family="Helvetica,Arial,sans-serif" style="font-family:Helvetica,Arial,sans-serif">' + ic.replace(/<text /g, '<text fill="#000" stroke="none" ') + "</g></g>";
      if (txts) s += '<g font-family="Helvetica,Arial,sans-serif">' + txts.replace(/<text /g, '<text fill="#000" stroke="none" ') + "</g>";
      g.ports.forEach(function (p) {
        var lx = p.x - g.x, ly = p.y - g.y, ref = B.id + ":" + p.id, con = deg[ref];
        if (p.k === "e") s += con || d.hidden ? "" : '<rect class="sl-p" data-p="' + esc(ref) + '" x="' + (lx - 3) + '" y="' + (ly - 3) + '" width="6" height="6" fill="#fff" stroke="#000" stroke-width="1"/>';
        else { var a = p.d === "l" ? 180 : p.d === "t" ? 270 : p.d === "b" ? 90 : 0; if (p.k === "i") a += 180; s += '<path class="sl-p" data-p="' + esc(ref) + '" transform="translate(' + lx + "," + ly + ") rotate(" + a + ')" d="' + (p.k === "o" ? "M0,-3.5 L5,0 L0,3.5" : "M-5,-3.5 L0,0 L-5,3.5") + '" fill="none" stroke="#000" stroke-width="1"/>'; }
        if (o.interactive) s += '<circle class="sl-phit" data-p="' + esc(ref) + '" data-k="' + p.k + '" cx="' + lx + '" cy="' + ly + '" r="9" fill="transparent"/>';
      });
      var nm = B.name || d.n;
      if (!B.hideName && !d.hidden) nm.split("\n").forEach(function (ln, k) { var tw = ln.length * 5.3 + 4; s += '<rect x="' + (g.w / 2 - tw / 2).toFixed(1) + '" y="' + (g.h + 3.5 + k * 11) + '" width="' + tw.toFixed(1) + '" height="11" fill="#fff"/><text x="' + g.w / 2 + '" y="' + (g.h + 12 + k * 11) + '" font-size="9.5" text-anchor="middle" stroke="#fff" stroke-width="3" paint-order="stroke" fill="' + (sel ? "#1d6cf5" : "#000") + '">' + esc(ln) + "</text>"; });
      s += "</g>";
    });
    return s + "</svg>";
  };
  /* nice axis ticks */
  function ticks(a, b, n) {
    if (!(b > a)) { b = a + 1; }
    var raw = (b - a) / (n || 5), mag = Math.pow(10, Math.floor(Math.log10(raw))), st = [1, 2, 2.5, 5, 10].map(function (k) { return k * mag; }).filter(function (k) { return k >= raw; })[0] || 10 * mag;
    var out = []; for (var v = Math.ceil(a / st - 1e-9) * st; v <= b + st * 1e-6; v += st) out.push(Math.abs(v) < st * 1e-9 ? 0 : v);
    return { v: out, st: st };
  }
  function tl(v, st) { var d = Math.max(0, -Math.floor(Math.log10(st) + 1e-9)); if (Math.abs(v) >= 1e4 || (Math.abs(v) < 1e-3 && v !== 0)) return v.toExponential(1).replace("e+", "e"); return v.toFixed(Math.min(d, 6)); }
  var COLS = ["#ffff00", "#0072bd", "#ff8800", "#77ac30", "#00ffff", "#ff00ff", "#ff3030"];
  SL.scopeColors = COLS;
  /* the Scope window for one Scope block. o: { prog: 0..1 (draw up to this fraction of the time), w, h, title, ylim: [[a,b]…], labels: [[…]] (legend per axes), xlim } */
  SL.drawScope = function (res, id, o) {
    o = o || {};
    var W = o.w || 640, H = o.h || 400, tr = res.scopes[id] || [], na = Math.max(1, tr.length), prog = o.prog === undefined ? 1 : o.prog;
    var top = 30, bot = 26, left = 56, right = 14, gap = 22, ah = (H - top - bot - gap * (na - 1)) / na, NB = res.tb.length;
    var x0 = o.xlim ? o.xlim[0] : 0, x1 = o.xlim ? o.xlim[1] : res.stop, ka = Math.max(0, Math.floor(x0 / res.stop * NB)), kz = Math.min(NB, Math.ceil(x1 / res.stop * NB)), kmax = Math.min(kz, Math.ceil(prog * NB));
    var s = '<svg class="sl-scope" xmlns="http://www.w3.org/2000/svg" direction="ltr" viewBox="0 0 ' + W + " " + H + '" font-family="Helvetica,Arial,sans-serif">';
    s += '<rect width="' + W + '" height="' + H + '" fill="#2b2b2b"/>';
    s += '<text x="' + W / 2 + '" y="19" font-size="12" text-anchor="middle" fill="#d0d0d0">' + esc(o.title || "") + "</text>";
    var X = function (t) { return left + (t - x0) / (x1 - x0) * (W - left - right); };
    var xt = ticks(x0, x1, W > 500 ? 8 : 5);
    for (var a = 0; a < na; a++) {
      var chs = tr[a] || [], ty = top + a * (ah + gap), lo = Infinity, hi = -Infinity;
      if (o.ylim && o.ylim[a]) { lo = o.ylim[a][0]; hi = o.ylim[a][1]; }
      else { chs.forEach(function (ch) { for (var k = ka; k < kz; k++) { if (ch.mn[k] < lo) lo = ch.mn[k]; if (ch.mx[k] > hi) hi = ch.mx[k]; } }); if (!isFinite(lo)) { lo = -1; hi = 1; } if (hi - lo < 1e-9 * Math.max(1, Math.abs(hi))) { var c = hi; lo = c - Math.max(1, Math.abs(c) * 0.1); hi = c + Math.max(1, Math.abs(c) * 0.1); } var pd = (hi - lo) * 0.08; lo -= pd; hi += pd; }
      var yt = ticks(lo, hi, Math.max(3, Math.round(ah / 45))), Y = function (v) { return ty + ah - (v - lo) / (hi - lo) * ah; };
      s += '<rect x="' + left + '" y="' + ty + '" width="' + (W - left - right) + '" height="' + ah + '" fill="#000" stroke="#686868"/>';
      xt.v.forEach(function (v) { var x = X(v); s += '<line x1="' + x + '" y1="' + ty + '" x2="' + x + '" y2="' + (ty + ah) + '" stroke="#3a3a3a" stroke-width="0.8"/>'; if (a === na - 1) s += '<text x="' + x + '" y="' + (ty + ah + 15) + '" font-size="10" text-anchor="middle" fill="#bdbdbd">' + tl(v, xt.st) + "</text>"; });
      yt.v.forEach(function (v) { var y = Y(v); if (y < ty - 0.5 || y > ty + ah + 0.5) return; s += '<line x1="' + left + '" y1="' + y + '" x2="' + (W - right) + '" y2="' + y + '" stroke="#3a3a3a" stroke-width="0.8"/><text x="' + (left - 5) + '" y="' + (y + 3.5) + '" font-size="10" text-anchor="end" fill="#bdbdbd">' + tl(v, yt.st) + "</text>"; });
      s += '<clipPath id="sc' + id.replace(/\W/g, "") + a + '"><rect x="' + left + '" y="' + ty + '" width="' + (W - left - right) + '" height="' + ah + '"/></clipPath><g clip-path="url(#sc' + id.replace(/\W/g, "") + a + ')">';
      chs.forEach(function (ch, c) {
        var p = [];
        for (var k = ka; k < kmax; k++) { if (isNaN(ch.mn[k])) continue; var t = res.tb[k] - res.stop / NB / 2, x = X(t).toFixed(1); if (ch.mx[k] - ch.mn[k] > (hi - lo) * 0.004) { p.push(x + "," + Y(ch.mn[k]).toFixed(1)); p.push(x + "," + Y(ch.mx[k]).toFixed(1)); } else p.push(x + "," + Y(ch.ls[k]).toFixed(1)); }
        if (p.length) s += '<polyline points="' + p.join(" ") + '" fill="none" stroke="' + COLS[c % COLS.length] + '" stroke-width="1.6" stroke-linejoin="round"/>';
      });
      s += "</g>";
      var lab = o.labels && o.labels[a];
      if (lab) lab.forEach(function (l, c) { s += '<rect x="' + (W - right - 118) + '" y="' + (ty + 6 + c * 15) + '" width="112" height="14" fill="rgba(0,0,0,.7)"/><line x1="' + (W - right - 112) + '" y1="' + (ty + 13 + c * 15) + '" x2="' + (W - right - 98) + '" y2="' + (ty + 13 + c * 15) + '" stroke="' + COLS[c % COLS.length] + '" stroke-width="2"/><text x="' + (W - right - 94) + '" y="' + (ty + 17 + c * 15) + '" font-size="10" fill="#e0e0e0">' + esc(l) + "</text>"; });
    }
    s += '<text x="' + (W - right) + '" y="' + (H - 4) + '" font-size="9.5" text-anchor="end" fill="#9a9a9a">Time (s)</text>';
    return s + "</svg>";
  };
  /* the Block Parameters dialog. o: { editable, hl: param key to light, typed: {key: partial string} } */
  SL.dialog = function (B, o) {
    o = o || {};
    var d = SL.blocks[B.t], nm = B.name || d.n, lines = d.desc.split("\n");
    var h = '<div class="sl-dlg" data-b="' + esc(B.id) + '"><div class="sl-dt"><span>Block Parameters: ' + esc(nm.replace(/\n/g, " ")) + '</span><i>×</i></div><div class="sl-dbody">' +
      '<fieldset class="sl-fs"><legend>' + esc(lines[0]) + "</legend><p>" + esc(lines.slice(1).join(" ")) + "</p></fieldset>" +
      (d.par.length ? '<fieldset class="sl-fs"><legend>Parameters</legend>' : "");
    d.par.forEach(function (q) {
      var v = B.p && B.p[q.k] !== undefined ? B.p[q.k] : q.d, hl = o.hl === q.k ? " hl" : "";
      if (o.typed && o.typed[q.k] !== undefined) v = o.typed[q.k];
      if (q.t === "b") { h += '<label class="sl-ck' + hl + '"><input type="checkbox" data-k="' + q.k + '"' + (v === true || v === "on" ? " checked" : "") + (o.editable ? "" : " disabled") + "> " + esc(q.l) + "</label>"; return; }
      h += '<label class="sl-f' + hl + '"><span>' + esc(q.l) + "</span>";
      if (q.t === "s") h += o.editable ? '<select data-k="' + q.k + '">' + q.o.map(function (x) { return "<option" + (x === v ? " selected" : "") + ">" + esc(x) + "</option>"; }).join("") + "</select>" : '<span class="sl-in sl-sel">' + esc(v) + "</span>";
      else h += o.editable ? '<input dir="ltr" spellcheck="false" data-k="' + q.k + '" value="' + esc(v) + '">' : '<span class="sl-in">' + esc(v) + (hl && o.caret ? '<b class="sl-caret"></b>' : "") + "</span>";
      h += "</label>";
    });
    if (!d.par.length) h += '<p class="sl-np">This block has no parameters to set.</p>';
    return h + (d.par.length ? "</fieldset>" : "") + '</div><div class="sl-db"><button type="button" data-act="ok">OK</button><button type="button" data-act="cancel">Cancel</button><button type="button" data-act="help">Help</button><button type="button" data-act="apply">Apply</button></div></div>';
  };
})();
