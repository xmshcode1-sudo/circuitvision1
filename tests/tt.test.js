/* Truth-table maker (tt.js): every minimum SOP and POS it gives must have the same truth table as the function it came from
   (thousands of random functions with don't-cares, 1–6 variables), and known textbook answers must come out minimal. */
"use strict";
const fs = require("fs"), path = require("path");
const window = { CV: {} }; new Function("window", fs.readFileSync(path.join(__dirname, "..", "tt.js"), "utf8"))(window);
const E = window.CV.tt.engine;
let bad = 0, n = 0;
function fail(...a) { bad++; console.log("FAIL:", ...a); }
function colOf(expr, vars) { const p = E.parse(expr); return E.table(vars, (v) => E.ev(p.tree, v)).map((r) => r.y); }
let seed = 7; const rnd = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
for (let nv = 1; nv <= 6; nv++) for (let k = 0; k < (nv < 5 ? 400 : 120); k++) {
  const vars = "ABCDEF".slice(0, nv).split(""), col = [];
  for (let m = 0; m < 1 << nv; m++) { const r = rnd(); col.push(r < 0.12 ? "X" : r < 0.56 ? 1 : 0); }
  const a = E.analyse(vars, col);
  for (const [lbl, ex] of [["sop", a.sop], ["pos", a.pos], ["canSop", a.canSop], ["canPos", a.canPos]]) {
    const got = colOf(ex, vars); n++;
    if (col.some((y, m) => y !== "X" && y !== got[m])) fail(lbl, vars.join(""), JSON.stringify(col), ex);
  }
}
const known = [  // [function, vars, minimum SOP literals, minimum POS literals]
  ["a'b + ab'c + ab'c'", "ab", null, null],
  ["x'y'z + x'yz + xy'z + xyz", "xyz", 1, 1],
  ["A'B'C' + A'B'C + A'BC' + AB'C' + AB'C + ABC'", "ABC", 2, 2],      // = B' + C'
  ["AB + A'C + BC", "ABC", 4, 4],                                     // consensus term drops
  ["A ⊕ B ⊕ C", "ABC", 12, 12],
];
for (const [ex, vs, sl, pl] of known) {
  const vars = vs.split(""), a = E.analyse(vars, colOf(ex, vars)); n++;
  if (sl !== null && a.sopLits !== sl) fail("sop lits", ex, a.sop, a.sopLits);
  if (pl !== null && a.posLits !== pl) fail("pos lits", ex, a.pos, a.posLits);
}
// Mano's Σm(1,3,7,11,15) + d(0,2,5) → F = CD + A'B'  (Example 3.13 style)
{ const a = E.analyse(["w", "x", "y", "z"], E.parseMinterms("Σm(1,3,7,11,15) + d(0,2,5)", 4)); n++; if (a.sopLits !== 4) fail("dc example", a.sop); }
// several outputs, names, variables sorted, errors in Arabic
{ const P = E.parseMany("S = A ⊕ B ⊕ Cin\nCout = AB + Cin(A ⊕ B)"); n++; if (P.vars.join() !== "A,B,Cin") fail("vars", P.vars);
  const a = E.analyse(P.vars, E.table(P.vars, (v) => E.ev(P.outs[1].tree, v)).map((r) => r.y)); if (a.sop !== "AB + ACin + BCin") fail("carry", a.sop); }
{ const P = E.parseMany("ab'c"); n++; if (P.vars.join() !== "a,b,c") fail("lowercase adjacency", P.vars); }
for (const badx of ["a +", "(a + b", "a $ b", ""]) { n++; try { E.parseMany(badx); fail("no error for", badx); } catch (e) { if (!e.user) fail("not a user error", badx, e.message); } }
console.log("truth tables: " + (n - bad) + "/" + n + " checks pass");
if (bad) process.exit(1);
