/* CircuitVision — turn a lesson's circuit, written on a grid like the lesson figures (points [row, col], one element per edge between
   neighbouring points), into a Simulink model with Specialized Power Systems blocks: every element becomes its block turned along its
   edge, every point a junction, every ammeter a Current Measurement and every voltmeter a Voltage Measurement with a Display, the
   dependent sources become Controlled Sources fed by their measurement through a Gain, and powergui is set for DC (Discrete),
   Phasor (AC steady state at one frequency) or a transient run.
   SL.fromGrid(ex) → model. An example ex = { mode: "dc" | "phasor" | "time", f, stop, Ts, gnd: [r, c], el: [ [type, p, q, value, name, opt] … ] }
     V  p(+) q   value        (phasor: peak value, opt.ph degrees)     I  p q  value: current from p to q (arrow at q)
     R L C  p q value         Z  p q [R, X] (phasor: X > 0 → L, X < 0 → C)       W  p q   wire
     A  p q name opt: ammeter, current p → q              VM p q name: voltmeter + at p (opt.at = [r, c] where the block sits)
     CCCS / CCVS  p q gain name {c: ammeter}          VCCS / VCVS  p q gain name {c: voltmeter}
     BRK p q name {times, init}: Breaker              MI  [p1, q1, p2, q2] [L1, L2, M] name: Mutual Inductance (dots at p1, p2)
     SC p q name {in: [meas…], at}: a Scope (p, q unused) (time mode) */
(function () {
  "use strict";
  var root = typeof window !== "undefined" ? window : global;
  var CV = root.CV = root.CV || {}, SL = CV.sl = CV.sl || {};
  var GX = 150, GY = 130, OX = 80, OY = 90;
  function xy(p) { return [OX + p[1] * GX, OY + p[0] * GY]; }
  function key(p) { return "N" + p[0] + "_" + p[1]; }
  SL.fromGrid = function (ex) {
    var gx = ex.gx || GX, gy = ex.gy || GY;
    function P(p) { return [OX + p[1] * gx, OY + p[0] * gy]; }
    var blocks = [], lines = [], used = {}, f = ex.f || 60, ph = ex.mode === "phasor";
    var pgP = ph ? { type: "Phasor", f: String(+f.toPrecision(10)) } : { type: "Discrete", Ts: ex.Ts || "1e-5" };
    blocks.push({ id: "pg", t: "powergui", x: OX - 60, y: OY - 115, p: pgP, r: 0 });
    function node(p) { var k = key(p); if (!used[k]) { used[k] = 1; var c = P(p); blocks.push({ id: k, t: "Node", x: c[0], y: c[1], p: {}, r: 0 }); } return k + ":n"; }
    function place(id, t, p, q, params, rot, name) {   // a two-terminal block centred on the edge p–q
      var d = SL.blocks[t], a = P(p), c = P(q), cx = (a[0] + c[0]) / 2, cy = (a[1] + c[1]) / 2, sw = rot % 180 ? d.h : d.w, sh = rot % 180 ? d.w : d.h;
      var B = { id: id, t: t, x: Math.round(cx - sw / 2), y: Math.round(cy - sh / 2), p: params, r: rot, name: name };
      blocks.push(B); return B;
    }
    function horiz(p, q) { return p[0] === q[0]; }
    function first(p, q) { return horiz(p, q) ? p[1] < q[1] : p[0] < q[0]; }   // is p the top/left end
    var meas = {}, dispN = 0, wires = [];
    function display(src, at, name, rms) {
      var id = "D" + (++dispN);
      if (rms) { var rid = "RMS" + dispN; blocks.push({ id: rid, t: "RMS", x: Math.round(at[0]), y: Math.round(at[1] - 2), p: { F: String(+f.toPrecision(10)) }, r: 0, name: "RMS" }); lines.push([src, rid + ":i1"]); src = rid + ":o1"; at = [at[0] + 62, at[1]]; }
      blocks.push({ id: id, t: "Display", x: Math.round(at[0]), y: Math.round(at[1]), p: {}, r: 0, name: name }); lines.push([src, id + ":i1"]); return id; }
    (ex.el || []).forEach(function (e) {
      var t = e[0], p = e[1], q = e[2], v = e[3], nm = e[4], o = e[5] || {};
      if (t === "A" || t === "VM" || t === "BRK" || t === "SC" || t === "PW" || t === "PQ") { nm = e[3]; o = e[4] || {}; }
      if (t === "XF" || t === "MI") { nm = e[3]; o = e[4] || {}; }
      if (t === "W") { wires.push([p, q]); return; }
      if (t === "MI") {
        var pts = p, L = q, c1 = P(pts[0]), id0 = nm || "MI";
        var B0 = { id: id0, t: "MutualInd", x: Math.round(c1[0] + (o.dx || 30)), y: Math.round(c1[1] - 12 + (o.dy || 0)), p: { w1: "[0 " + L[0] + "]", w2: "[0 " + L[1] + "]", m: "[0 " + L[2] + "]" }, r: 0, name: o.name || "Mutual Inductance" };
        blocks.push(B0); lines.push([id0 + ":1+", node(pts[0])], [id0 + ":1-", node(pts[1])], [id0 + ":2+", node(pts[2])], [id0 + ":2-", node(pts[3])]);
        return;
      }
      if (t === "XF") {   // Linear Transformer on four points (1+, 1−, 2+, 2−)
        var pt = p, c2 = P(pt[0]), idx = nm || "XF";
        blocks.push({ id: idx, t: "Xfmr", x: Math.round(c2[0] + (o.dx || 30)), y: Math.round(c2[1] - 12 + (o.dy || 0)), p: q, r: 0, name: o.name || "Linear Transformer" });
        lines.push([idx + ":1+", node(pt[0])], [idx + ":1-", node(pt[1])], [idx + ":2+", node(pt[2])], [idx + ":2-", node(pt[3])]);
        return;
      }
      if (t === "SC") { return; }
      var pq = t === "PW" || t === "PQ" || t === "SC";
      var hz = pq || q === "g" ? true : horiz(p, q), pf = pq || q === "g" ? true : first(p, q), id = nm || (t + blocks.length), lab = o.name || nm;
      if (t === "R" || t === "L" || t === "C" || t === "Z") {
        var par = { type: t, R: "0", L: "0", C: "0" };
        if (t === "R") par.R = String(v); else if (t === "L") par.L = String(v); else if (t === "C") par.C = String(v);
        else { var w = 2 * Math.PI * f, Rz = v[0], X = v[1]; par.type = (Rz ? "R" : "") + (X > 0 ? "L" : X < 0 ? "C" : ""); if (!par.type) par.type = "R"; par.R = String(Rz); if (X > 0) par.L = String(+(X / w).toPrecision(8)); if (X < 0) par.C = String(+(-1 / (w * X)).toPrecision(8)); }
        if (o.lv) par[o.lv[0]] = o.lv[1];
        if (o.ic !== undefined) { var sg = pf ? 1 : -1; if (t === "L") { par.setI = true; par.IL0 = String(sg * o.ic); } else { par.setV = true; par.VC0 = String(sg * o.ic); } }   // ic: current p → q, or v(p) − v(q)
        place(id, "SeriesRLC", p, q, par, hz ? 0 : 90, lab);
        lines.push([id + ":1", node(pf ? p : q)], [id + ":2", node(pf ? q : p)]);
        return;
      }
      if ((t === "V" || t === "I") && o.sig) {   // a source driven by a Simulink signal: Clock → Fcn, or a Step
        var cv = t === "V", rotS = cv ? (hz ? (pf ? 270 : 90) : (pf ? 0 : 180)) : (hz ? (pf ? 90 : 270) : (pf ? 180 : 0)), BS = place(id, cv ? "CVS" : "CCS", p, q, {}, rotS, lab);
        lines.push(cv ? [id + ":+", node(p)] : [id + ":a", node(p)], cv ? [id + ":-", node(q)] : [id + ":b", node(q)]);
        var gS = SL.geo(BS), sp0 = gS.ports.filter(function (x) { return x.id === "s"; })[0], bx = sp0.x - (o.sig.fcn ? 100 : 50), by = sp0.y - 14;
        if (o.sig.fcn) { blocks.push({ id: "Clk_" + id, t: "Clock", x: Math.round(bx - 52), y: Math.round(by - 2), p: {}, r: 0 }, { id: "F_" + id, t: "Fcn", x: Math.round(bx), y: Math.round(by), p: { e: o.sig.fcn }, r: 0, name: o.sig.name || "Fcn" }); lines.push(["Clk_" + id + ":o1", "F_" + id + ":i1"], ["F_" + id + ":o1", id + ":s"]); }
        else { var st0 = o.sig.step; blocks.push({ id: "St_" + id, t: "Step", x: Math.round(bx), y: Math.round(by - 2), p: { time: String(st0[0]), a: String(st0[1]), b: String(st0[2]) }, r: 0, name: o.sig.name || "Step" }); lines.push(["St_" + id + ":o1", id + ":s"]); }
        return;
      }
      if (t === "V" || t === "CCVS" || t === "VCVS") {
        var rot = hz ? (pf ? 270 : 90) : (pf ? 0 : 180), tt = t === "V" ? (ph || o.ac || ex.ac ? "ACV" : "DCV") : "CVS";
        var pr = t === "V" ? (tt === "ACV" ? { A: String(v), ph: String(o.ph || 0), f: String(+f.toPrecision(10)) } : { A: String(v) }) : {};
        place(id, tt, p, q, pr, rot, lab); lines.push([id + ":+", node(p)], [id + ":-", node(q)]);
        if (t !== "V") meas["dep:" + id] = { t: t, gain: v, c: o.c, id: id, rot: rot };
        return;
      }
      if (t === "I" || t === "CCCS" || t === "VCCS") {
        var rot2 = hz ? (pf ? 90 : 270) : (pf ? 180 : 0), tt2 = t === "I" ? "ACI" : "CCS";
        var pr2 = t === "I" ? (ph || o.ac || ex.ac ? { A: String(v), ph: String(o.ph || 0), f: String(+f.toPrecision(10)) } : { A: String(v), ph: "90", f: "0" }) : {};
        place(id, tt2, p, q, pr2, rot2, lab); lines.push([id + ":a", node(p)], [id + ":b", node(q)]);
        if (t !== "I") meas["dep:" + id] = { t: t, gain: v, c: o.c, id: id, rot: rot2 };
        return;
      }
      if (t === "A") {
        var rot3 = hz ? (pf ? 0 : 180) : (pf ? 90 : 270), B = place(id, "CMeas", p, q, {}, rot3, lab);
        lines.push([id + ":+", node(p)], [id + ":-", node(q)]);
        meas[id] = { out: id + ":i" };
        if (!o.nodisp) { var g = SL.geo(B), op = g.ports.filter(function (x) { return x.id === "i"; })[0], at = op.d === "t" ? [op.x + 14, op.y - 40] : op.d === "b" ? [op.x + 14, op.y + 22] : op.d === "r" ? [op.x + 18, op.y - 13] : [op.x - 92, op.y - 13];
          if (o.d) { at[0] += o.d[0]; at[1] += o.d[1]; } meas[id].disp = display(id + ":i", at, o.dn || (lab + (ph ? " (A, phasor)" : o.rms ? " (A rms)" : " (A)")), o.rms); }
        return;
      }
      if (t === "VM") {
        var toG = q === "g", c0 = P(o.at || (toG ? [p[0] - 0.62, p[1] + 0.2] : [(p[0] + q[0]) / 2, Math.max(p[1], q[1]) + 0.45])), fl = !!o.flip;
        var B2 = { id: id, t: "VMeas", x: Math.round(c0[0] - 16), y: Math.round(c0[1] - 20), p: {}, r: fl ? 180 : 0, name: lab };
        blocks.push(B2);
        function gv(v2) { return v2 && v2.map(function (z) { var c3 = P(z); return [c3[0], c3[1]]; }); }
        lines.push({ a: id + ":+", b: node(p), via: o.via1 || gv(o.v1) });
        if (toG) { var gid0 = "G_" + id; blocks.push({ id: gid0, t: "Ground", x: B2.x + (fl ? 38 : -26), y: B2.y + 46, p: {}, r: 0 }); lines.push([id + ":-", gid0 + ":g"]); }
        else lines.push({ a: id + ":-", b: node(q), via: o.via2 || gv(o.v2) });
        meas[id] = { out: id + ":v" };
        if (!o.nodisp) { var at2 = fl ? [B2.x - 92, B2.y + 7] : [B2.x + 50, B2.y + 7]; if (o.d) { at2[0] += o.d[0]; at2[1] += o.d[1]; } meas[id].disp = display(id + ":v", at2, o.dn || (lab + (ph ? " (V, phasor)" : o.rms ? " (V rms)" : " (V)")), o.rms); }
        return;
      }
      if (t === "PQ") {
        var cq = P(o.at || [-1, 1]);
        blocks.push({ id: id, t: "Power", x: cq[0], y: cq[1], p: { F: String(+f.toPrecision(10)) }, r: 0, name: "Power" });
        lines.push({ a: meas[p].out, b: id + ":V", via: o.via1 }, { a: meas[q].out, b: id + ":I", via: o.via2 });
        meas[id] = { out: id + ":PQ", disp: display(id + ":PQ", [cq[0] + 62, cq[1] + 7], o.dn || "P (W)   Q (var)") };
        return;
      }
      if (t === "PW") {
        var cp = P(o.at || [-1, 1]), pid = id;
        blocks.push({ id: pid, t: "Product", x: cp[0], y: cp[1], p: {}, r: 0, name: "Product" });
        lines.push({ a: meas[p].out, b: pid + ":i1", via: o.via1 }, { a: meas[q].out, b: pid + ":i2", via: o.via2 });
        meas[pid] = { out: pid + ":o1", disp: display(pid + ":o1", [cp[0] + 50, cp[1] + 2], o.dn || (lab + " (W)")) };
        return;
      }
      if (t === "BRK") {
        place(id, "Breaker", p, q, { times: o.times || "[0]", init: String(o.init || 0), Rs: "inf" }, hz ? 0 : 90, lab || "Breaker");
        lines.push([id + ":1", node(pf ? p : q)], [id + ":2", node(pf ? q : p)]);
        return;
      }
    });
    /* wires: a long wire joins every point it passes over (in order along it) */
    wires.forEach(function (w) {
      var p = w[0], q = w[1], pts = [p];
      if (p[0] === q[0] || p[1] === q[1]) Object.keys(used).forEach(function (k) { var m = /N(-?[\d.]+)_(-?[\d.]+)/.exec(k), r = +m[1], c = +m[2];
        if ((r === p[0] && r === q[0] && c > Math.min(p[1], q[1]) && c < Math.max(p[1], q[1])) || (c === p[1] && c === q[1] && r > Math.min(p[0], q[0]) && r < Math.max(p[0], q[0]))) pts.push([r, c]); });
      pts.push(q); pts.sort(function (a, b2) { return p[0] === q[0] ? (a[1] - b2[1]) * (q[1] - p[1]) : (a[0] - b2[0]) * (q[0] - p[0]); });
      for (var i = 1; i < pts.length; i++) lines.push([node(pts[i - 1]), node(pts[i])]);
    });
    /* dependent sources: measurement → Gain → s */
    Object.keys(meas).filter(function (k) { return k.indexOf("dep:") === 0; }).forEach(function (k) {
      var m = meas[k], src = blocks.filter(function (B) { return B.id === m.id; })[0], g = SL.geo(src), sp = g.ports.filter(function (x) { return x.id === "s"; })[0];
      var gid = "K_" + m.id, gx2 = sp.d === "l" ? sp.x - 60 : sp.d === "r" ? sp.x + 28 : sp.x - 16, gy2 = sp.d === "t" ? sp.y - 50 : sp.d === "b" ? sp.y + 20 : sp.y - 15;
      blocks.push({ id: gid, t: "Gain", x: Math.round(gx2), y: Math.round(gy2), p: { K: String(m.gain) }, r: sp.d === "r" ? 180 : sp.d === "t" ? 90 : sp.d === "b" ? 270 : 0, name: "Gain " + m.gain });
      lines.push([meas[m.c].out, gid + ":i1"], [gid + ":o1", m.id + ":s"]);
    });
    /* ground */
    var gp = P(ex.gnd || [0, 0]);
    blocks.push({ id: "GND", t: "Ground", x: gp[0] - 10, y: gp[1] + 22, p: {}, r: 0 }); lines.push([node(ex.gnd || [0, 0]), "GND:g"]);
    /* scopes for time runs */
    (ex.el || []).filter(function (e) { return e[0] === "SC"; }).forEach(function (e) {
      var o = e[4] || {}, at = P(o.at || [0, 3]), sid = e[3] || "Scope";
      blocks.push({ id: sid, t: "Scope", x: at[0], y: at[1], p: { n: String(o.in.length) }, r: 0, name: o.name || "Scope" });
      o.in.forEach(function (m, k) { lines.push({ a: meas[m].out, b: sid + ":i" + (k + 1), via: o.via && o.via[k] }); });
    });
    return { stop: String(ex.stop || (ph ? "0.1" : "0.01")), blocks: blocks, lines: lines, _meas: meas };
  };
})();
