/* Compares selection weights on simulated students (2 random weak spots, 8% slips, 20% lucky guesses).
   Usage: node tools/tune.js . Simulated data only: re-tune on real answers when there are enough of them. */
"use strict";
const K = require("../content.js"), E = require("../engine.js");
function score(T, n, N = 500, seed = 7) {
  Object.assign(E.T, T); const r = K.rng(seed); let rep = 0, real = 0, right = 0, judged = 0;
  for (let t = 0; t < N; t++) {
    const roots = [r.p(K.concepts).id, r.p(K.concepts).id], miss = new Set(roots.flatMap((x) => [x, ...K.des[x]])), S = { answers: [] };
    for (let i = 0; i < n; i++) { const q = E.nextConcept(S, n); S.answers.push({ c: q.c, ok: miss.has(q.c) ? r.f() < 0.2 : r.f() >= 0.08, src: "scan" }); }
    const st = E.states(S), g = E.rootGap(st); if (g) { rep++; if (miss.has(g)) real++; }
    for (const c of K.concepts) if (st[c.id] !== "open") { judged++; if (/known|likely/.test(st[c.id]) !== miss.has(c.id)) right++; }
  }
  return { named: Math.round(rep / N * 100), correct: Math.round(real / Math.max(1, rep) * 100), found: Math.round(real / N * 100), map: Math.round(right / judged * 100), judged: Math.round(judged / N / K.concepts.length * 100) };
}
module.exports = score;
if (require.main === module) {
  const rows = [];
  for (const [min, up, down] of [[2, 0.5, 0.5], [0, 1, 0], [0, 1, 0.5], [0, 1, 1], [1, 1, 0], [0, 0.3, 1], [2, 1, 0]]) for (const drill of [1, 2, 3]) for (const confirm of [false, true]) { const T = { min, up, down, drill, confirm }; rows.push({ ...T, ...score(T, 10) }); }
  rows.sort((a, b) => b.found + b.correct - a.found - a.correct); console.table(rows.slice(0, 14)); console.table(rows.slice(-3));
}
