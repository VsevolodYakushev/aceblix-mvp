/* Adaptive logic: concept states, choice of the next question, root gap, study queue, plan, practice test.
   Pure functions over the student record, no I/O. */
"use strict";
const K = require("./content.js");
const { concepts, byId, anc, des, topo } = K;
const WEIGHT = { A: 1.3, M: 1.3, P: 0.8, G: 0.8, F: 1 };   // Digital SAT Math: Algebra ~35%, Advanced ~35%, PSDA ~15%, Geometry ~15%
const SCAN_LEN = 10;
const T = { min: 0, up: 1, down: 0, drill: 2, confirm: true };   // selection weights, tuned in tools/tune.js on simulated students

/* evidence per concept: +1 known, -1 gap, 0 mixed. Answers are {c, ok, src}. A passed check sets +1. */
function evidence(S) {
  const R = {};
  for (const a of S.answers) {
    if (a.src === "check") { R[a.c] = 1; continue; }        // only passed checks are stored here
    if (!(a.c in R)) R[a.c] = a.ok ? 1 : -1;
    else R[a.c] = a.ok ? Math.min(1, R[a.c] + 1) : Math.max(-1, R[a.c] - 1);
  }
  return R;
}
/* known / gap = answered directly. likely / risk = inferred through the links. open = not checked or mixed. */
function states(S) {
  const R = evidence(S), st = {};
  for (const c of concepts) {
    const r = R[c.id];
    if (r === 1) st[c.id] = "known";
    else if (r === -1) st[c.id] = "gap";
    else if (r === 0) st[c.id] = "open";
    else {
      const up = [...des[c.id]].some((x) => R[x] === 1), down = [...anc[c.id]].some((x) => R[x] === -1);
      st[c.id] = up && !down ? "likely" : down && !up ? "risk" : "open";
    }
  }
  return st;
}
const count = (st) => Object.values(st).reduce((m, s) => ((m[s] = (m[s] || 0) + 1), m), { known: 0, likely: 0, gap: 0, risk: 0, open: 0 });

/* Next question. 1) After a miss: go down to a prerequisite that is still unproven (at most 2 per gap).
   2) Otherwise: the unproven concept that settles the most others whichever way the answer goes. */
function nextConcept(S, n = SCAN_LEN) {
  const st = states(S), asked = {}, dom = {};
  S.answers.forEach((a) => { asked[a.c] = (asked[a.c] || 0) + 1; dom[byId[a.c].dom] = (dom[byId[a.c].dom] || 0) + 1; });
  const left = n - S.answers.length;
  const gaps = S.answers.filter((a) => st[a.c] === "gap").map((a) => a.c).reverse();
  for (const g of gaps) {
    const used = byId[g].pre.filter((p) => asked[p]).length;
    const cand = byId[g].pre.filter((p) => !asked[p] && st[p] !== "known" && st[p] !== "likely").sort((a, b) => des[b].size - des[a].size);
    if (cand.length && used < T.drill && left > 0) return { c: cand[0], why: "drill", from: g };
    /* nothing left to check below it: ask once more with new numbers, so one careless slip is not called a gap */
    if (T.confirm && asked[g] === 1 && ![...anc[g]].some((x) => st[x] === "gap")) return { c: g, why: "confirm", from: g };
  }
  const val = (id) => {
    const u = [...anc[id]].filter((x) => st[x] === "open" || st[x] === "risk").length, d = [...des[id]].filter((x) => st[x] === "open").length;
    return (Math.min(u, d) * T.min + u * T.up + d * T.down + 1) * WEIGHT[byId[id].dom] / (1 + (dom[byId[id].dom] || 0));
  };
  /* the first 3 questions are shown on the landing page: start with a familiar equation and keep the hardest concepts for later */
  if (!S.answers.length) return { c: "a2", why: "start" };
  let pool = concepts.filter((c) => !asked[c.id] && st[c.id] === "open" && (S.answers.length > 2 || c.d < 3));
  if (!pool.length) pool = concepts.filter((c) => !asked[c.id] && st[c.id] === "risk");
  if (!pool.length) pool = concepts.filter((c) => !asked[c.id]);
  if (!pool.length) pool = concepts.filter((c) => st[c.id] !== "known");
  if (!pool.length) return null;
  pool.sort((a, b) => val(b.id) - val(a.id));
  return { c: pool[0].id, why: "spread" };
}

/* Root gap: a confirmed gap with no confirmed gap below it; the one that the most concepts depend on comes first. */
function rootGap(st) {
  const g = concepts.filter((c) => st[c.id] === "gap" && ![...anc[c.id]].some((a) => st[a] === "gap"));
  g.sort((a, b) => (des[b.id].size + 1) * WEIGHT[b.dom] - (des[a.id].size + 1) * WEIGHT[a.dom]);
  return g.length ? g[0].id : null;
}
/* Study order: confirmed gaps first, then concepts at risk and not checked. A prerequisite always precedes what needs it. */
function queue(S) {
  const st = states(S), out = [], seen = new Set();
  const root = rootGap(st);
  const add = (id) => { if (seen.has(id) || st[id] === "known" || st[id] === "likely") return; byId[id].pre.forEach((p) => { if (st[p] === "gap") add(p); }); if (!seen.has(id)) { seen.add(id); out.push(id); } };
  if (root) add(root);
  const lev = (id) => (des[id].size + 1) * WEIGHT[byId[id].dom];
  topo.filter((id) => st[id] === "gap").sort((a, b) => lev(b) - lev(a)).forEach(add);
  topo.filter((id) => st[id] === "risk").forEach(add);
  topo.filter((id) => st[id] === "open").sort((a, b) => lev(b) - lev(a)).forEach(add);
  return out.map((id) => ({ id, name: byId[id].name, dom: byId[id].dom, state: st[id] }));
}

/* ---------- calendar ---------- */
const DAY = 86400000;
const ymd = (d) => new Date(d).toISOString().slice(0, 10);
const daysTo = (date, now = Date.now()) => (date ? Math.round((Date.parse(date) - Date.parse(ymd(now))) / DAY) : null);
/* Days with 1-3 concepts, a short practice test every 7th day and review on the last 3 days. */
function plan(S, now = Date.now()) {
  const q = queue(S), d = daysTo(S.date, now), horizon = d === null ? 84 : Math.max(0, d);
  if (horizon === 0) return { days: [], perDay: 0, fits: false, total: q.length, left: q.length, horizon };
  const review = Math.min(3, Math.floor(horizon / 4)), study = [];
  for (let i = 0; i < horizon - review; i++) if ((i + 1) % 7 !== 0) study.push(i);
  const need = Math.ceil(q.length / Math.max(1, study.length)), perDay = Math.min(3, Math.max(1, need));
  const days = []; let k = 0;
  for (let i = 0; i < horizon; i++) {
    const date = ymd(now + i * DAY);
    if (i >= horizon - review) days.push({ date, type: "review" });
    else if ((i + 1) % 7 === 0) days.push({ date, type: "test" });
    else if (k < q.length) { days.push({ date, type: "learn", items: q.slice(k, k + perDay) }); k += perDay; }
    else days.push({ date, type: "practice" });
  }
  return { days, perDay, fits: k >= q.length, total: q.length, left: Math.max(0, q.length - k), horizon };
}

/* ---------- adaptive practice test: two modules, the second depends on the first ---------- */
const MIX = { A: 0.35, M: 0.35, P: 0.15, G: 0.15 };
function moduleItems(len, level, used, rand) {
  const items = [], want = {}; let sum = 0;
  for (const d of Object.keys(MIX)) { want[d] = Math.floor(len * MIX[d]); sum += want[d]; }
  for (const d of ["A", "M", "P", "G"]) if (sum < len) { want[d]++; sum++; }
  for (const d of Object.keys(want)) {
    const fit = (c) => (level === "hard" ? c.d * 1.2 : level === "easy" ? (4 - c.d) * 1.2 : 1.5) + rand() * 2 - (used[c.id] || 0) * 10;
    const pool = concepts.filter((c) => c.dom === d).map((c) => [fit(c), c]).sort((a, b) => b[0] - a[0]).map((x) => x[1]);
    for (let i = 0; i < want[d]; i++) { const c = pool[i % pool.length]; used[c.id] = (used[c.id] || 0) + 1; items.push({ c: c.id, seed: Math.floor(rand() * 4294967295) }); }
  }
  return items.sort((a, b) => byId[a.c].d - byId[b.c].d);
}
const level2 = (right, len) => (right / len >= 0.6 ? "hard" : "easy");

module.exports = { T, SCAN_LEN, evidence, states, count, nextConcept, rootGap, queue, plan, daysTo, ymd, DAY, moduleItems, level2, WEIGHT };
