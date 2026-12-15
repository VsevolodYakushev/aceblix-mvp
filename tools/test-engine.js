/* Simulated students check the adaptive scan. Usage: node tools/test-engine.js
   Simulated data: it shows how the algorithm behaves, not how real students score. */
"use strict";
const K = require("../content.js"), E = require("../engine.js");
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log("FAIL", m); } };
const r = K.rng(42);

/* A student misses a set of root concepts and everything that depends on them. slip = wrong by accident, guess = right by luck. */
function run(roots, slip, guess, n = 10) {
  const miss = new Set(roots.flatMap((x) => [x, ...K.des[x]])), S = { answers: [] };
  for (let i = 0; i < n; i++) {
    const q = E.nextConcept(S, n); ok(q && K.byId[q.c], "no next question at " + i);
    ok(q.why === "confirm" ? S.answers.filter((a) => a.c === q.c).length === 1 : !S.answers.some((a) => a.c === q.c), "concept repeated without a reason: " + q.c);
    const right = miss.has(q.c) ? r.f() < guess : r.f() >= slip;
    S.answers.push({ c: q.c, ok: right, src: "scan" });
  }
  return { S, miss };
}
/* extremes */
let all = run([], 0, 0); ok(E.rootGap(E.states(all.S)) === null, "perfect student must have no gap");
let none = { answers: [] }; for (let i = 0; i < 10; i++) none.answers.push({ c: E.nextConcept(none).c, ok: false, src: "scan" });
const rg = E.rootGap(E.states(none)); ok(rg && ![...K.anc[rg]].some((a) => E.states(none)[a] === "gap"), "root gap must have no gap below it");
ok(all.S.answers.map((a) => a.c).join() !== none.answers.map((a) => a.c).join(), "the path must depend on answers");
console.log("all correct:", all.S.answers.map((a) => a.c).join(" "), "|", JSON.stringify(E.count(E.states(all.S))));
console.log("all wrong:  ", none.answers.map((a) => a.c).join(" "), "| root:", K.byId[rg].name);

/* accuracy of the map after 10 and 20 questions */
for (const [label, slip, guess] of [["no noise", 0, 0], ["10% slips, 20% lucky guesses", 0.1, 0.2]]) for (const n of [10, 20]) {
  let right = 0, judged = 0, open = 0, found = 0, exact = 0; const N = 600;
  for (let t = 0; t < N; t++) {
    const roots = [r.p(K.concepts).id]; if (r.f() < 0.5) roots.push(r.p(K.concepts).id);
    const { S, miss } = run(roots, slip, guess, n), st = E.states(S);
    for (const c of K.concepts) { const s = st[c.id]; if (s === "open") open++; else { judged++; if ((s === "known" || s === "likely") !== miss.has(c.id)) right++; } }
    const g = E.rootGap(st); if (g) { if (miss.has(g)) found++; if (roots.includes(g)) exact++; }
  }
  console.log(`${label}, ${n} questions: map correct ${Math.round(right / judged * 100)}% of judged cells, not checked ${Math.round(open / N / K.concepts.length * 100)}%, real gap found ${Math.round(found / N * 100)}%, exact root ${Math.round(exact / N * 100)}%`);
}

/* queue and plan */
const { S } = run(["f7", "p2"], 0, 0); S.date = E.ymd(Date.now() + 80 * E.DAY);
const st = E.states(S), q = E.queue(S), idx = Object.fromEntries(q.map((x, i) => [x.id, i]));
for (const x of q) for (const p of K.byId[x.id].pre) if (st[p] === "gap" && st[x.id] === "gap") ok(idx[p] < idx[x.id], `queue order: ${p} must precede ${x.id}`);
ok(q.length === new Set(q.map((x) => x.id)).size, "queue repeats a concept");
const P = E.plan(S); ok(P.days.length === 80 && P.days[0].type === "learn", "plan has wrong length");
for (const d of [0, 1, 2, 7, 14, 400]) { S.date = E.ymd(Date.now() + d * E.DAY); const p = E.plan(S); ok(p.days.length === d, "plan for " + d + " days"); }
S.date = null; ok(E.plan(S).days.length === 84, "plan without a date");

/* closing a gap must not declare dependants known */
const root = E.rootGap(st); S.answers.push({ c: root, ok: true, src: "check" });
const s2 = E.states(S); ok(s2[root] === "known", "closed gap must be known");
ok([...K.des[root]].every((d) => s2[d] !== "likely" || st[d] === "likely" || [...K.des[d]].some((z) => s2[z] === "known")), "dependants marked known without evidence");

/* practice test */
for (const len of [10, 22]) { const used = {}, m1 = E.moduleItems(len, "mid", used, r.f), hard = E.moduleItems(len, "hard", { ...used }, r.f), easy = E.moduleItems(len, "easy", { ...used }, r.f);
  ok(m1.length === len && hard.length === len, "module length " + len); const avg = (m) => m.reduce((n, x) => n + K.byId[x.c].d, 0) / m.length;
  ok(avg(hard) > avg(easy), "hard module must be harder"); console.log(`test ${len}+${len}: difficulty module 1 ${avg(m1).toFixed(2)}, hard ${avg(hard).toFixed(2)}, easy ${avg(easy).toFixed(2)}`); }
console.log(bad ? bad + " PROBLEMS" : "ALL PASSED"); process.exit(bad ? 1 : 0);
