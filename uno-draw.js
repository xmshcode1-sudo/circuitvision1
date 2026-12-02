/* CircuitVision — drawings for the Arduino workbench: breadboard, Arduino Uno R3, parts and jumper wires (SVG strings).
   Geometry comes from uno-sim.js (CV.uno). Static layers (board, Uno) are drawn once; parts and wires are redrawn on change. */
(function (root) {
  "use strict";
  var CV = root.CV = root.CV || {};
  var U = CV.uno, P = U.P;
  function f(n) { return Math.round(n * 10) / 10; }
  var BAND = ["#1b1b1b", "#7a4a21", "#d8262b", "#f07818", "#f2c80f", "#2a9a3a", "#2a5bd7", "#8a3ab9", "#8a8a8a", "#f4f4f4"];
  var WIRE = { red: "#e0312f", black: "#2a2a2a", blue: "#2f6fe0", yellow: "#f0c000", green: "#21a04a", orange: "#f07818", white: "#eeeeee", purple: "#8e4ad9", brown: "#7a4a21" };

  function defs() {
    return '<defs>' +
      '<linearGradient id="u-bb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbfaf6"/><stop offset="1" stop-color="#ebe7dc"/></linearGradient>' +
      '<linearGradient id="u-pcb" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1e6bc4"/><stop offset="1" stop-color="#13509a"/></linearGradient>' +
      '<linearGradient id="u-usb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e4e6ea"/><stop offset=".5" stop-color="#a9adb4"/><stop offset="1" stop-color="#d0d3d8"/></linearGradient>' +
      '<linearGradient id="u-chip" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b2b2e"/><stop offset="1" stop-color="#141416"/></linearGradient>' +
      '<linearGradient id="u-res" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ecd7a8"/><stop offset=".55" stop-color="#d3b57a"/><stop offset="1" stop-color="#b8975c"/></linearGradient>' +
      '<linearGradient id="u-metal" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f2f2f2"/><stop offset="1" stop-color="#9da1a8"/></linearGradient>' +
      '<linearGradient id="u-servo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a7fe0"/><stop offset="1" stop-color="#1f58b0"/></linearGradient>' +
      '<radialGradient id="u-dome" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".85"/><stop offset=".35" stop-color="#fff" stop-opacity=".15"/><stop offset="1" stop-color="#000" stop-opacity=".18"/></radialGradient>' +
      '<filter id="u-glow" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="7"/></filter>' +
      '<filter id="u-sh" x="-20%" y="-20%" width="140%" height="160%"><feDropShadow dx="1.5" dy="2.5" stdDeviation="1.6" flood-color="#000" flood-opacity=".35"/></filter>' +
      '<pattern id="u-mat" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0H0V40" fill="none" stroke="rgba(120,170,255,.07)" stroke-width="1"/></pattern>' +
      '</defs>';
  }

  /* ---------------- breadboard ---------------- */
  function breadboard() {
    var B = U.BB, s = '<g class="u-bb" filter="url(#u-sh)"><rect x="' + B.x + '" y="' + B.y + '" width="' + B.w + '" height="' + B.h + '" rx="7" fill="url(#u-bb)" stroke="#d6d0c2"/></g>';
    var y = function (k) { return B.y + k * P; };
    // centre channel and rail separators
    s += '<rect x="' + (B.x + 6) + '" y="' + f(y(9.1)) + '" width="' + (B.w - 12) + '" height="' + f(0.8 * P) + '" rx="3" fill="#e0dbcd"/>';
    s += '<line x1="' + (B.x + 6) + '" x2="' + (B.x + B.w - 6) + '" y1="' + f(y(9.5)) + '" y2="' + f(y(9.5)) + '" stroke="#d2ccbd" stroke-width="1"/>';
    [2.9, 16.1].forEach(function (k) { s += '<line x1="' + (B.x + 6) + '" x2="' + (B.x + B.w - 6) + '" y1="' + f(y(k)) + '" y2="' + f(y(k)) + '" stroke="#e1dccf" stroke-width="3"/>'; });
    // rail stripes: blue (−) and red (+)
    var stripe = function (k, col) { return '<line x1="' + (B.x + 2.2 * P) + '" x2="' + (B.x + B.w - 2.2 * P) + '" y1="' + f(y(k)) + '" y2="' + f(y(k)) + '" stroke="' + col + '" stroke-width="2" stroke-linecap="round"/>'; };
    s += stripe(0.45, "#3d6fd8") + stripe(2.55, "#d9342b") + stripe(16.45, "#d9342b") + stripe(18.55, "#3d6fd8");
    var sign = function (k, t, col) { return '<text x="' + f(B.x + 0.9 * P) + '" y="' + f(y(k) + 4) + '" class="u-bbt" fill="' + col + '">' + t + '</text><text x="' + f(B.x + B.w - 0.9 * P) + '" y="' + f(y(k) + 4) + '" class="u-bbt" fill="' + col + '">' + t + '</text>'; };
    s += sign(1, "−", "#3d6fd8") + sign(2, "+", "#d9342b") + sign(17, "+", "#d9342b") + sign(18, "−", "#3d6fd8");
    // row letters and column numbers
    U.ROWS.forEach(function (r) { var yy = f(y(U.ROWY[r]) + 3.5); s += '<text x="' + f(B.x + 0.9 * P) + '" y="' + yy + '" class="u-bbl">' + r + '</text><text x="' + f(B.x + B.w - 0.9 * P) + '" y="' + yy + '" class="u-bbl">' + r + '</text>'; });
    for (var c = 1; c <= B.cols; c++) if (c === 1 || c % 5 === 0) { s += '<text x="' + f(U.colX(c)) + '" y="' + f(y(3.25)) + '" class="u-bbl">' + c + '</text><text x="' + f(U.colX(c)) + '" y="' + f(y(15.95)) + '" class="u-bbl">' + c + '</text>'; }
    // holes
    var h = "";
    Object.keys(U.HOLES).forEach(function (id) { var o = U.HOLES[id]; h += '<rect x="' + f(o.x - 3.6) + '" y="' + f(o.y - 3.6) + '" width="7.2" height="7.2" rx="1.2"/>'; });
    s += '<g class="u-holes" fill="#3b3a37" stroke="#cfc9ba" stroke-width=".8">' + h + '</g>';
    return s;
  }

  /* ---------------- Arduino Uno R3 ---------------- */
  function uno() {
    var o = U.UNO, x = o.x, y = o.y, s = "";
    var X = function (k) { return f(x + k * P); }, Y = function (k) { return f(y + k * P); };
    s += '<g filter="url(#u-sh)"><path d="M' + X(0.4) + ' ' + Y(0) + 'H' + X(26.2) + 'L' + X(27) + ' ' + Y(0.8) + 'V' + Y(10.2) + 'L' + X(26.3) + ' ' + Y(10.9) + 'V' + Y(19.7) + 'L' + X(27) + ' ' + Y(20.4) + 'V' + Y(20.6) + 'Q' + X(27) + ' ' + Y(21) + ' ' + X(26.6) + ' ' + Y(21) + 'H' + X(0.4) + 'Q' + X(0) + ' ' + Y(21) + ' ' + X(0) + ' ' + Y(20.6) + 'V' + Y(0.4) + 'Q' + X(0) + ' ' + Y(0) + ' ' + X(0.4) + ' ' + Y(0) + 'Z" fill="url(#u-pcb)" stroke="#0e3f7c" stroke-width="1.2"/></g>';
    // faint copper traces
    s += '<g stroke="rgba(150,200,255,.18)" stroke-width="1.4" fill="none">' +
      '<path d="M' + X(4) + ' ' + Y(9) + 'H' + X(9) + 'L' + X(11) + ' ' + Y(11) + 'H' + X(13) + '"/><path d="M' + X(4.5) + ' ' + Y(10) + 'H' + X(8.5) + 'L' + X(10.5) + ' ' + Y(12) + '"/>' +
      '<path d="M' + X(14) + ' ' + Y(2.6) + 'V' + Y(5) + 'L' + X(16) + ' ' + Y(7) + 'H' + X(22) + '"/><path d="M' + X(20) + ' ' + Y(17) + 'V' + Y(18.6) + '"/><path d="M' + X(9) + ' ' + Y(16) + 'H' + X(11.5) + '"/></g>';
    // mounting holes
    [[5.4, 1.0], [6.0, 20.0], [26.0, 3.0], [26.0, 14.0]].forEach(function (m) { s += '<circle cx="' + X(m[0]) + '" cy="' + Y(m[1]) + '" r="' + f(0.62 * P) + '" fill="#0c1428" stroke="#c9cdd3" stroke-width="2.2"/>'; });
    // USB-B and DC jack
    s += '<rect x="' + X(-1.3) + '" y="' + Y(3.4) + '" width="' + f(4.9 * P) + '" height="' + f(4.7 * P) + '" rx="2" fill="url(#u-usb)" stroke="#7d8189"/><rect x="' + X(-1.3) + '" y="' + Y(4.5) + '" width="' + f(1.3 * P) + '" height="' + f(2.5 * P) + '" fill="#4b4f56"/>';
    s += '<rect x="' + X(-0.7) + '" y="' + Y(14.4) + '" width="' + f(4.5 * P) + '" height="' + f(3.8 * P) + '" rx="2" fill="#18181a" stroke="#000"/><circle cx="' + X(0.5) + '" cy="' + Y(16.3) + '" r="' + f(1 * P) + '" fill="#050505" stroke="#333"/><circle cx="' + X(0.5) + '" cy="' + Y(16.3) + '" r="3" fill="#b9bcc2"/>';
    // reset button
    s += '<rect x="' + X(1.6) + '" y="' + Y(0.6) + '" width="' + f(1.6 * P) + '" height="' + f(1.6 * P) + '" rx="2" fill="url(#u-metal)"/><circle cx="' + X(2.4) + '" cy="' + Y(1.4) + '" r="' + f(0.5 * P) + '" fill="#c3262c" stroke="#7b1014"/><text x="' + X(2.4) + '" y="' + Y(2.9) + '" class="u-silk" text-anchor="middle">RESET</text>';
    // electrolytic caps and regulator near the jack
    [[5.6, 15.2], [5.6, 17.6]].forEach(function (c) { s += '<circle cx="' + X(c[0]) + '" cy="' + Y(c[1]) + '" r="' + f(0.95 * P) + '" fill="#c9ccd2" stroke="#2a2a2a" stroke-width="2.5"/><path d="M' + X(c[0] - 0.5) + ' ' + Y(c[1]) + 'h' + f(P) + 'M' + X(c[0]) + ' ' + Y(c[1] - 0.5) + 'v' + f(P) + '" stroke="#8c9098" stroke-width="1.2"/>'; });
    s += '<rect x="' + X(4.4) + '" y="' + Y(11.2) + '" width="' + f(2.2 * P) + '" height="' + f(1.6 * P) + '" rx="1" fill="#1c1c1e"/>';
    // 16U2, crystal
    s += '<rect x="' + X(5.6) + '" y="' + Y(4.6) + '" width="' + f(2.6 * P) + '" height="' + f(2.6 * P) + '" rx="2" fill="url(#u-chip)" transform="rotate(45 ' + X(6.9) + ' ' + Y(5.9) + ')"/>';
    s += '<rect x="' + X(10.2) + '" y="' + Y(6.9) + '" width="' + f(2.8 * P) + '" height="' + f(1.1 * P) + '" rx="' + f(0.55 * P) + '" fill="url(#u-metal)" stroke="#80848c"/><text x="' + X(11.6) + '" y="' + Y(7.75) + '" class="u-silk" fill="#333" text-anchor="middle">16.000</text>';
    // ATmega328P DIP-28
    var cx0 = 11.6, cy0 = 12.4, cw = 14, ch = 3;
    var legs = "";
    for (var i = 0; i < 14; i++) { legs += '<rect x="' + X(cx0 + 0.5 + i) + '" y="' + Y(cy0 - 0.45) + '" width="7" height="9" fill="#c7cbd1"/><rect x="' + X(cx0 + 0.5 + i) + '" y="' + Y(cy0 + ch - 0.0) + '" width="7" height="9" fill="#c7cbd1"/>'; }
    s += legs + '<rect x="' + X(cx0) + '" y="' + Y(cy0) + '" width="' + f(cw * P) + '" height="' + f(ch * P) + '" rx="3" fill="url(#u-chip)"/><circle cx="' + X(cx0 + 0.9) + '" cy="' + Y(cy0 + 1.5) + '" r="5" fill="#101012"/><text x="' + X(cx0 + 7.5) + '" y="' + Y(cy0 + 1.75) + '" class="u-chipt" text-anchor="middle">ATMEGA328P</text>';
    // ICSP header
    var icsp = "";
    for (var a = 0; a < 3; a++) for (var b = 0; b < 2; b++) icsp += '<rect x="' + X(25.0 + b - 0.25) + '" y="' + Y(6.4 + a - 0.25) + '" width="10" height="10" fill="#d9b440"/>';
    s += '<rect x="' + X(24.4) + '" y="' + Y(5.8) + '" width="' + f(2.2 * P) + '" height="' + f(3.2 * P) + '" fill="#1a1a1a"/>' + icsp + '<text x="' + X(25.5) + '" y="' + Y(10.0) + '" class="u-silk" text-anchor="middle">ICSP</text>';
    // on-board LEDs
    var led = function (id, k, l, lab) { return '<rect id="uno-' + id + '" class="u-sled u-sled-' + id + '" x="' + X(k - 0.45) + '" y="' + Y(l - 0.28) + '" width="' + f(0.9 * P) + '" height="' + f(0.56 * P) + '" rx="1.5"/><text x="' + X(k - 0.8) + '" y="' + Y(l + 0.22) + '" class="u-silk" text-anchor="end">' + lab + '</text>'; };
    s += led("L", 13.4, 3.9, "L") + led("TX", 13.4, 5.0, "TX") + led("RX", 13.4, 6.0, "RX") + led("ON", 23.2, 10.6, "ON");
    // brand text
    s += '<text x="' + X(18.6) + '" y="' + Y(9.4) + '" class="u-logo" text-anchor="middle">UNO</text><text x="' + X(22.2) + '" y="' + Y(9.4) + '" class="u-silk u-r3">R3</text>';
    s += '<text x="' + X(17.3) + '" y="' + Y(4.6) + '" class="u-silk" text-anchor="middle">DIGITAL (PWM ~)</text>';
    s += '<text x="' + X(13.8) + '" y="' + Y(16.9) + '" class="u-silk" text-anchor="middle">POWER</text><text x="' + X(22.1) + '" y="' + Y(16.9) + '" class="u-silk" text-anchor="middle">ANALOG IN</text>';
    // headers
    var hdr = function (k0, k1, l) { return '<rect x="' + X(k0 - 0.5) + '" y="' + Y(l - 0.5) + '" width="' + f((k1 - k0 + 1) * P) + '" height="' + f(P) + '" rx="1.5" fill="#141414"/>'; };
    s += hdr(8.4, 17.4, 1.1) + hdr(19.0, 26.0, 1.1) + hdr(9.8, 16.8, 19.9) + hdr(19.6, 24.6, 19.9);
    s += '<rect x="' + X(9.8 - 0.25) + '" y="' + Y(19.9 - 0.25) + '" width="10" height="10" fill="#050505"/>';   // the unlabelled NC pin
    U.UNO_LIST.forEach(function (p) {
      s += '<rect x="' + f(p.x - 5) + '" y="' + f(p.y - 5) + '" width="10" height="10" rx="1" fill="#050505" stroke="#2c2c2c"/>';
      var lab = p.label.replace(" TX→", "").replace(" RX←", "");
      if (p.id === "1") lab = "TX→1"; if (p.id === "0") lab = "RX←0";
      var lx = f(p.x + 3), ly = f(p.side === "top" ? p.y + 12 : p.y - 12);
      s += '<text x="' + lx + '" y="' + ly + '" class="u-pinl" text-anchor="' + (p.side === "top" ? "end" : "start") + '" transform="rotate(-90 ' + lx + ' ' + ly + ')">' + lab + '</text>';
    });
    return '<g class="u-uno">' + s + '</g>';
  }

  /* ---------------- parts ---------------- */
  function resBands(ohm) {
    var e = Math.floor(Math.log10(ohm) + 1e-9) - 1, d = Math.round(ohm / Math.pow(10, e));
    if (d >= 100) { d = Math.round(d / 10); e++; }
    if (e < 0) return [BAND[Math.floor(d / 10)], BAND[d % 10], "#c9a227", "#c9a227"];
    return [BAND[Math.floor(d / 10)], BAND[d % 10], BAND[e], "#c9a227"];
  }
  function mix(c, k) { return "rgb(" + c.map(function (v) { return Math.round(v + (255 - v) * k); }).join(",") + ")"; }
  function dark(c, k) { return "rgb(" + c.map(function (v) { return Math.round(v * k); }).join(",") + ")"; }
  function leg(x1, y1, x2, y2) { return '<path class="u-leg" d="M' + f(x1) + ' ' + f(y1) + 'L' + f(x2) + ' ' + f(y2) + '"/>'; }

  var DRAW = {
    led: function (p, r) {
      var C = U.LEDC[p.props.color] || U.LEDC.red, I = r && r.I || 0, b = Math.min(1, Math.pow(I / 0.015, 0.6)), burnt = p.props.burnt;
      var body = burnt ? "#3a2f2a" : b > 0.02 ? mix(C.rgb, 0.25 + 0.5 * b) : "rgba(" + C.rgb.join(",") + ",.62)";
      var s = leg(0, 0, 0, -5) + leg(0, -5, 3, -11) + leg(P, 0, P, -5) + leg(P, -5, P - 3, -11);
      if (b > 0.02 && !burnt) s += '<circle cx="10" cy="-25" r="' + f(12 + 22 * b) + '" fill="rgb(' + C.rgb.join(",") + ')" opacity="' + f(0.25 + 0.6 * b) + '" filter="url(#u-glow)"/>';
      s += '<rect x="-2" y="-13" width="24" height="4.5" rx="1.2" fill="' + (burnt ? "#2a221e" : dark(C.rgb, 0.8)) + '" opacity=".95"/>';
      s += '<path d="M0 -9V-26A10 10 0 0 1 20 -26V-9Z" fill="' + body + '" stroke="' + (burnt ? "#1a1412" : dark(C.rgb, 0.6)) + '" stroke-width=".8"/><path d="M0 -9V-26A10 10 0 0 1 20 -26V-9Z" fill="url(#u-dome)"/>';
      if (b > 0.02 && !burnt) s += '<circle cx="10" cy="-24" r="5" fill="#fff" opacity="' + f(0.5 * b) + '"/>';
      if (burnt) s += '<g class="u-smoke"><circle cx="8" cy="-40" r="5"/><circle cx="15" cy="-50" r="7"/><circle cx="7" cy="-62" r="8"/></g>';
      return s;
    },
    res: function (p) {
      var b = resBands(p.props.ohm || 220);
      var s = leg(0, 0, 16, 0) + leg(64, 0, 80, 0);
      s += '<rect x="15" y="-7" width="50" height="14" rx="7" fill="url(#u-res)" stroke="#9b7d48" stroke-width=".7"/>';
      [23, 31, 39, 54].forEach(function (x, i) { s += '<rect x="' + x + '" y="-6.6" width="4.2" height="13.2" fill="' + b[i] + '"/>'; });
      s += '<rect x="18" y="-5" width="44" height="2.2" rx="1" fill="#fff" opacity=".28"/>';
      return s;
    },
    btn: function (p) {
      var pr = p.props.pressed;
      var s = leg(0, 0, 0, 8) + leg(2 * P, 0, 2 * P, 8) + leg(0, 3 * P, 0, 3 * P - 8) + leg(2 * P, 3 * P, 2 * P, 3 * P - 8);
      s += '<rect x="-5" y="7" width="50" height="46" rx="3" fill="#1d1d20" stroke="#000"/><rect x="-1" y="11" width="42" height="38" rx="2" fill="none" stroke="#9aa0a8" stroke-width="2"/>';
      [[2, 14], [38, 14], [2, 46], [38, 46]].forEach(function (c) { s += '<circle cx="' + c[0] + '" cy="' + c[1] + '" r="2" fill="#555"/>'; });
      s += '<circle cx="20" cy="30" r="' + (pr ? 11.5 : 13) + '" fill="' + (pr ? "#a88a10" : "#e9c41f") + '" stroke="#8c7208" stroke-width="1"/>';
      if (!pr) s += '<circle cx="16" cy="26" r="5" fill="#fff" opacity=".35"/>';
      return s;
    },
    pot: function (p) {
      var pos = p.props.pos == null ? 0.5 : p.props.pos, ang = -135 + 270 * pos;
      var s = leg(0, 0, 2, -8) + leg(P, 0, P, -8) + leg(2 * P, 0, 2 * P - 2, -8);
      s += '<rect x="-2" y="-46" width="44" height="40" rx="4" fill="#2a63c9" stroke="#163e86"/>';
      s += '<circle cx="20" cy="-26" r="15" fill="#f1f1f1" stroke="#b9bcc2" stroke-width="1.5"/><g transform="rotate(' + f(ang) + ' 20 -26)"><rect x="18" y="-39" width="4" height="15" rx="1.5" fill="#555"/></g><circle cx="20" cy="-26" r="3" fill="#888"/>';
      s += '<text x="20" y="-49" class="u-ptl" text-anchor="middle">10K</text>';
      return s;
    },
    ldr: function () {
      var s = leg(0, 0, 13, -13) + leg(2 * P, 0, 2 * P - 13, -13);
      s += '<circle cx="20" cy="-22" r="12.5" fill="#d9822b" stroke="#a65c14" stroke-width="1"/><path d="M12 -27h16M12 -22h16M12 -17h16M12 -27v0M28 -27q3 0 3 2.5t-3 2.5M12 -22q-3 0-3 2.5t3 2.5" fill="none" stroke="#7a1d12" stroke-width="1.6"/>';
      s += '<circle cx="20" cy="-22" r="12.5" fill="url(#u-dome)"/>';
      return s;
    },
    buzz: function (p, r) {
      var on = r && r.freq > 0;
      var s = leg(0, 0, 8, -10) + leg(3 * P, 0, 3 * P - 8, -10);
      if (on) s += '<g class="u-wave"><circle cx="30" cy="-30" r="30"/><circle cx="30" cy="-30" r="38"/></g>';
      s += '<circle cx="30" cy="-30" r="25" fill="#1b1b1d" stroke="#000"/><circle cx="30" cy="-30" r="22" fill="none" stroke="#2e2e31" stroke-width="2"/><circle cx="30" cy="-30" r="4" fill="#050505"/>';
      s += '<text x="11" y="-36" class="u-ptl" fill="#ddd">+</text>';
      return s;
    },
    rgb: function (p, r) {
      r = r || {}; var k = function (i) { return Math.min(1, Math.pow((i || 0) / 0.012, 0.6)); };
      var R = k(r.r), G = k(r.g), B = k(r.b), b = Math.max(R, G, B), burnt = p.props.burnt;
      var col = [Math.round(255 * R), Math.round(255 * G), Math.round(255 * B)];
      var mx = Math.max(col[0], col[1], col[2]) || 1; col = col.map(function (v) { return Math.round(v / mx * 255); });
      var s = "";
      [0, 1, 2, 3].forEach(function (i) { s += leg(i * P, 0, i * P, -4) + leg(i * P, -4, 22 + i * 5.3, -11); });
      if (b > 0.02 && !burnt) s += '<circle cx="30" cy="-28" r="' + f(14 + 22 * b) + '" fill="rgb(' + col.join(",") + ')" opacity="' + f(0.3 + 0.6 * b) + '" filter="url(#u-glow)"/>';
      s += '<rect x="17" y="-14" width="26" height="4.5" rx="1.2" fill="#d8dce4" opacity=".95"/>';
      s += '<path d="M19 -10V-28A11 11 0 0 1 41 -28V-10Z" fill="' + (burnt ? "#3a2f2a" : b > 0.02 ? mix(col, 0.35) : "rgba(235,240,250,.75)") + '" stroke="#aab2c0" stroke-width=".8"/><path d="M19 -10V-28A11 11 0 0 1 41 -28V-10Z" fill="url(#u-dome)"/>';
      return s;
    },
    servo: function (p, r) {
      r = r || {}; var ang = r.powered && r.angle != null ? r.angle : p.props.angle == null ? 90 : p.props.angle;
      var s = '<path d="M0 -6C0 -26 60 -26 92 -6" fill="none" stroke="#6b3e1f" stroke-width="3.2"/><path d="M' + P + ' -6C20 -22 64 -22 92 0" fill="none" stroke="#d63a2f" stroke-width="3.2"/><path d="M' + 2 * P + ' -6C40 -16 70 -16 92 6" fill="none" stroke="#f08a1c" stroke-width="3.2"/>';
      s += '<rect x="-9" y="-9" width="58" height="18" rx="2" fill="#151515" stroke="#000"/>';
      [0, 1, 2].forEach(function (i) { s += '<rect x="' + (i * P - 4) + '" y="-4" width="8" height="8" fill="#000" stroke="#444"/>'; });
      s += '<rect x="78" y="-14" width="132" height="28" rx="3" fill="url(#u-servo)" opacity=".9"/><rect x="92" y="-24" width="106" height="48" rx="4" fill="url(#u-servo)" stroke="#123e85"/>';
      s += '<circle cx="80" cy="0" r="3.2" fill="#0d2550"/><circle cx="208" cy="0" r="3.2" fill="#0d2550"/><text x="128" y="5" class="u-ptl" fill="#e6efff">SG90</text>';
      s += '<circle cx="176" cy="0" r="12" fill="#2c6fd2" stroke="#123e85"/>';
      s += '<g class="u-horn" transform="rotate(' + f(ang - 90) + ' 176 0)"><path d="M171 0L176 -40L181 0Z" fill="#f4f4f4" stroke="#c9c9c9"/><rect x="171" y="-41" width="10" height="44" rx="5" fill="#f7f7f7" stroke="#c6c6c6"/><circle cx="176" cy="-34" r="1.6" fill="#bbb"/><circle cx="176" cy="-26" r="1.6" fill="#bbb"/></g><circle cx="176" cy="0" r="6.5" fill="#fafafa" stroke="#bbb"/><circle cx="176" cy="0" r="2" fill="#999"/>';
      s += '<text x="134" y="34" class="u-ptl" text-anchor="middle">' + Math.round(ang) + '°</text>';
      return s;
    }
  };
  function part(p, r, sel) {
    var a = U.anchorXY(p); if (!a) return "";
    var body = DRAW[p.type](p, r);
    return '<g class="u-part' + (sel ? " sel" : "") + '" data-id="' + p.id + '" transform="translate(' + f(a[0]) + ' ' + f(a[1]) + ') rotate(' + (p.rot || 0) + ')" filter="url(#u-sh)">' + body + '</g>';
  }
  /* bounding boxes in the part's own (unrotated) coordinates, for hit tests and the selection frame */
  var BOX = { led: [-6, -40, 32, 42], res: [-4, -10, 88, 20], btn: [-8, -4, 56, 68], pot: [-6, -54, 52, 58], ldr: [-4, -38, 48, 40], buzz: [-2, -58, 64, 62], rgb: [-4, -42, 68, 46], servo: [-12, -30, 226, 62] };

  function wirePath(a, b) {
    var dx = b[0] - a[0], dy = b[1] - a[1], len = Math.sqrt(dx * dx + dy * dy);
    if (len < 1.6 * P) return "M" + f(a[0]) + " " + f(a[1]) + "L" + f(b[0]) + " " + f(b[1]);
    var nx = -dy / len, ny = dx / len; if (ny > 0 || (Math.abs(ny) < 0.2 && nx < 0)) { nx = -nx; ny = -ny; }
    var k = Math.min(70, len * 0.22), mx = (a[0] + b[0]) / 2 + nx * k, my = (a[1] + b[1]) / 2 + ny * k;
    return "M" + f(a[0]) + " " + f(a[1]) + "Q" + f(mx) + " " + f(my) + " " + f(b[0]) + " " + f(b[1]);
  }
  function wire(w, a, b, sel) {
    var col = WIRE[w.color] || w.color || WIRE.blue, d = wirePath(a, b);
    return '<g class="u-wire' + (sel ? " sel" : "") + '" data-id="' + w.id + '"><path d="' + d + '" class="u-w-hit"/><path d="' + d + '" class="u-w-out"/><path d="' + d + '" class="u-w" style="stroke:' + col + '"/><path d="' + d + '" class="u-w-hl"/>' +
      '<circle cx="' + f(a[0]) + '" cy="' + f(a[1]) + '" r="4" class="u-w-end" style="fill:' + col + '"/><circle cx="' + f(b[0]) + '" cy="' + f(b[1]) + '" r="4" class="u-w-end" style="fill:' + col + '"/></g>';
  }

  /* small thumbnails for the parts palette */
  function thumb(type, props) {
    var p = { id: "t", type: type, at: null, rot: 0, props: props || JSON.parse(JSON.stringify(U.TYPES[type].props)) };
    var b = BOX[type], pad = 6, body = DRAW[type](p, type === "led" ? { I: 0.012 } : type === "rgb" ? { r: 0.004, g: 0.01, b: 0.012 } : type === "servo" ? { powered: true, angle: 120 } : null);
    return '<svg viewBox="' + (b[0] - pad) + ' ' + (b[1] - pad) + ' ' + (b[2] + 2 * pad) + ' ' + (b[3] + 2 * pad) + '" aria-hidden="true">' + body + '</svg>';
  }

  CV.unoDraw = { defs: defs, breadboard: breadboard, uno: uno, part: part, wire: wire, wirePath: wirePath, thumb: thumb, BOX: BOX, WIRE: WIRE, resBands: resBands };
})(typeof window !== "undefined" ? window : globalThis);
