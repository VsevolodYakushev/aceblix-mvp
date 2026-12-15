/* AceBlix MVP server: landing -> adaptive scan -> sign-up -> result -> lesson -> check -> paywall -> test checkout -> plan.
   Node only, no dependencies. Local build: no emails are sent, no money moves, no card fields exist.
   Start: node server.js   (PORT=5200, DATA_DIR=./data) */
"use strict";
const http = require("http"), fs = require("fs"), path = require("path"), crypto = require("crypto");
const K = require("./content.js"), E = require("./engine.js"), U = require("./topics.js");
const PORT = +process.env.PORT || 5200, HOST = "127.0.0.1", PUB = path.join(__dirname, "public");
const DATA = process.env.DATA_DIR || path.join(__dirname, "data"), DB = path.join(DATA, "db.json"), EV = path.join(DATA, "events.ndjson");
fs.mkdirSync(DATA, { recursive: true });

/* ---------- storage ---------- */
const db = fs.existsSync(DB) ? JSON.parse(fs.readFileSync(DB, "utf8")) : { salt: crypto.randomBytes(16).toString("hex"), n: 0, S: {}, links: {} };
let events = fs.existsSync(EV) ? fs.readFileSync(EV, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l)) : [];
let timer = null;
const flush = () => { timer = null; fs.writeFileSync(DB + ".tmp", JSON.stringify(db)); fs.renameSync(DB + ".tmp", DB); };
const save = () => { if (!timer) timer = setTimeout(flush, 100); };
["SIGINT", "SIGTERM"].forEach((s) => process.on(s, () => { if (timer) { clearTimeout(timer); flush(); } process.exit(0); }));
const ev = (S, e, p = {}) => { if (S.demo) return; const x = { t: Date.now(), s: S.id, v: S.v, e, p }; events.push(x); fs.appendFileSync(EV, JSON.stringify(x) + "\n"); };
const once = (S, e, p) => { if (!S.seen[e]) { S.seen[e] = Date.now(); ev(S, e, p); } };
const id = (n = 18) => crypto.randomBytes(n).toString("base64url");
const seed = () => crypto.randomBytes(4).readUInt32LE(0);
const hash = (e) => crypto.createHash("sha256").update(db.salt + e).digest("hex");

/* ---------- offer ---------- */
const PLANS = { pass: { id: "pass", name: "Test Date Pass", price: 100 }, month: { id: "month", name: "Monthly", price: 39 }, year: { id: "year", name: "12 months", price: 149 } };
const defaultPlan = (S) => { const d = E.daysTo(S.date); return d === null ? "pass" : d <= 28 ? "month" : d <= 125 ? "pass" : "year"; };
const until = (S, p) => { const now = Date.now(), d = E.daysTo(S.date); return p === "month" ? now + 30 * E.DAY : p === "year" ? now + 365 * E.DAY : d !== null && d > 0 ? Date.parse(S.date) + E.DAY - 1 : now + 125 * E.DAY; };
const paid = (S) => !!(S.access && S.access.until > Date.now());
function plansJson(S) {
  return { def: defaultPlan(S), days: E.daysTo(S.date), date: S.date, plans: ["pass", "month", "year"].map((k) => ({ ...PLANS[k], until: E.ymd(until(S, k)) })) };
}

/* ---------- helpers ---------- */
class Err extends Error { constructor(code, msg, extra) { super(msg); this.code = code; this.extra = extra; } }
const need = (c, code, msg, extra) => { if (!c) throw new Err(code, msg, extra); };
const pub = (it) => ({ c: it.c, concept: K.byId[it.c].name, q: it.q, table: it.table, o: it.o });   // never contains the key
const reveal = (it, choice) => ({ correct: choice === it.a, answer: it.a, why: it.why, trap: K.byId[it.c].trap });
const validChoice = (x) => Number.isInteger(x) && x >= -1 && x <= 3;                              // -1 = "I don't know"
const goodDate = (d) => /^\d{4}-\d{2}-\d{2}$/.test(d) && !Number.isNaN(Date.parse(d)) && E.daysTo(d) > 0 && E.daysTo(d) < 800;
const exams = () => ["2027-03-06", "2027-05-01", "2027-06-05", "2027-08-28", "2027-10-02"].filter((d) => E.daysTo(d) > 0);
function remember(S, c, sd) { if (!S.mist.some((m) => m.c === c && !m.done)) S.mist.push({ id: id(6), c, seed: sd, step: 0, due: Date.now() + E.DAY, done: false }); }
const due = (S) => S.mist.filter((m) => !m.done && m.due <= Date.now());

/* activity for the dashboards: what kind of question, on which concept, right or not */
const act = (S, k, c, ok, t = Date.now()) => { (S.log = S.log || []).push({ t, k, c, ok }); };

/* the concept of the free first lesson: the root gap, or the best next concept if the scan found no gap */
function firstConcept(S) {
  if (S.first) return S.first;
  const st = E.states(S), r = E.rootGap(st), q = E.queue(S);
  S.first = r || (q[0] ? q[0].id : "a1"); S.firstIsGap = !!r; return S.first;
}
const open = (S, c) => paid(S) || c === S.first;
function nextStep(S) {
  if (S.scan.done < E.SCAN_LEN) return { type: "scan", left: E.SCAN_LEN - S.scan.done };
  const f = firstConcept(S), L = S.les[f];
  if (!L || !L.passed) return { type: "lesson", c: f, name: K.byId[f].name };
  const q = E.queue(S);
  if (!q.length) return { type: "test" };
  if (!paid(S)) return { type: "paywall", c: q[0].id, name: q[0].name };
  return { type: "lesson", c: q[0].id, name: q[0].name, state: q[0].state };
}
const mapJson = (S) => { const st = E.states(S); return { count: E.count(st), cells: K.concepts.map((c) => ({ id: c.id, name: c.name, dom: c.dom, s: st[c.id] })), domains: K.domains }; };
function meJson(S) {
  return { email: !!S.email, name: S.name, date: S.date, days: E.daysTo(S.date), target: S.target, score: S.score, onboarded: S.ob, scan: { done: S.scan.done, of: E.SCAN_LEN }, next: nextStep(S), map: mapJson(S), paid: paid(S), access: S.access, closed: S.closed.map((x) => ({ c: x.c, name: K.byId[x.c].name, t: x.t })), due: due(S).length, tests: S.tests.filter((t) => t.end).map((t) => ({ id: t.id, t: t.end, right: t.right, of: t.of, lvl: t.lvl })), streak: streak(S), exams: exams(), v: S.v, demo: !!S.demo };
}
function streak(S) { let n = 0, d = Date.parse(E.ymd(Date.now())); const set = new Set(S.days); while (set.has(E.ymd(d))) { n++; d -= E.DAY; } return n; }
function touch(S) {
  const today = E.ymd(Date.now());
  if (!S.days.includes(today)) { S.days.push(today); if (S.email) ev(S, "session_start", { day_n: Math.round((Date.parse(today) - Date.parse(E.ymd(S.signed || S.t))) / E.DAY) }); save(); }
}
function newS(v, utm) {
  const S = { id: "u" + ++db.n, token: id(24), v, utm: utm || {}, t: Date.now(), seen: {}, email: null, signed: 0, name: "", date: null, target: null, score: null, ob: false, answers: [], scan: { done: 0, cur: null }, les: {}, chk: null, first: null, closed: [], mist: [], tests: [], access: null, buys: [], parent: null, days: [] };
  db.S[S.token] = S; save(); return S;
}

/* ---------- scan ---------- */
function scanItem(S) {
  if (!S.scan.cur) { const n = E.nextConcept(S); if (!n) return null; S.scan.cur = { c: n.c, seed: seed(), why: n.why }; save(); }
  return K.make(S.scan.cur.c, S.scan.cur.seed);
}
function scanJson(S, more) {
  if (!more && S.scan.done >= E.SCAN_LEN) return { done: true, map: mapJson(S) };
  if (S.scan.done >= 3 && !S.email) return { gate: "signup", n: S.scan.done, of: E.SCAN_LEN, map: mapJson(S) };
  if (S.scan.done >= 3 && !S.ob) return { gate: "onboarding", n: S.scan.done, of: E.SCAN_LEN, map: mapJson(S) };
  const it = scanItem(S); return { n: S.scan.done + 1, of: E.SCAN_LEN, why: S.scan.cur.why, item: pub(it), map: mapJson(S) };
}
function resultJson(S) {
  const st = E.states(S), f = firstConcept(S), c = K.byId[f], A = S.answers.filter((a) => a.src === "scan");
  return { right: A.filter((a) => a.ok).length, of: A.length, isGap: S.firstIsGap, c: f, name: c.name, dom: K.domains[c.dom], idea: c.idea, blocks: [...K.des[f]].map((d) => K.byId[d].name), gaps: K.concepts.filter((x) => st[x.id] === "gap").map((x) => x.name), map: mapJson(S), days: E.daysTo(S.date), log: A.map((a) => ({ name: K.byId[a.c].name, ok: a.ok, idk: a.idk })) };
}

/* ---------- practice test ---------- */
const curTest = (S) => S.tests.find((t) => !t.end);
function testJson(S, t) {
  const m = t.mod, M = t.mods[m];
  return { id: t.id, len: t.len, mod: m + 1, left: Math.max(0, Math.round((M.until - Date.now()) / 1000)), items: M.items.map((x) => pub(K.make(x.c, x.seed))).map(({ q, o, table }) => ({ q, o, table })), picked: M.items.map((x) => (x.pick === undefined ? null : x.pick)) };
}
function closeModule(S, t, now = Date.now()) {
  const M = t.mods[t.mod]; let right = 0;
  M.items.forEach((x) => { const it = K.make(x.c, x.seed); x.ok = x.pick === it.a; if (x.ok) right++; });
  M.right = right;
  if (t.mod === 0) {
    t.lvl = E.level2(right, t.len); t.mod = 1; const used = {}; M.items.forEach((x) => { used[x.c] = 1; });
    t.mods.push({ items: E.moduleItems(t.len, t.lvl, used, Math.random), until: now + t.sec * 1000 });
    ev(S, "test_module1", { right, of: t.len, next: t.lvl }); return;
  }
  t.end = now; t.right = t.mods[0].right + t.mods[1].right; t.of = 2 * t.len;
  /* skipped questions are not evidence of a gap: only answered ones update the map */
  for (const x of t.mods.flatMap((y) => y.items)) if (x.pick !== undefined) { S.answers.push({ c: x.c, ok: x.ok, src: "test", t: t.end }); act(S, "test", x.c, x.ok, t.end); if (!x.ok) remember(S, x.c, x.seed); }
  ev(S, "test_complete", { right: t.right, of: t.of, level: t.lvl });
}
function testResult(t) {
  const dom = {}, items = t.mods.flatMap((M, m) => M.items.map((x) => { const it = K.make(x.c, x.seed), c = K.byId[x.c], D = (dom[c.dom] = dom[c.dom] || { name: K.domains[c.dom], right: 0, of: 0 }); D.of++; if (x.ok) D.right++; return { mod: m + 1, ...pub(it), pick: x.pick === undefined ? null : x.pick, ...reveal(it, x.pick) }; }));
  return { id: t.id, right: t.right, of: t.of, lvl: t.lvl, m1: t.mods[0].right, m2: t.mods[1].right, len: t.len, dom: Object.values(dom), items };
}
const expire = (S) => { let t; while ((t = curTest(S)) && Date.now() > t.mods[t.mod].until + 15000) closeModule(S, t); };

/* ---------- purchase (test mode) ---------- */
function buy(S, plan, payer) {
  need(PLANS[plan], 422, "Choose a plan."); need(!paid(S), 409, "This student already has full access.");
  const p = PLANS[plan]; S.access = { plan, name: p.name, price: p.price, payer, t: Date.now(), until: until(S, plan) };
  S.buys.push({ plan, price: p.price, payer, t: Date.now(), refunded: false });
  ev(S, "purchase", { plan, value: p.price, payer, test_mode: true }); save(); return S.access;
}
function parentJson(S) {
  const D = dashJson(S), m = mapJson(S), n = nextStep(S), last = S.tests.filter((t) => t.end).slice(-1)[0];
  return { name: S.name || "Your student", date: S.date, days: E.daysTo(S.date), map: m, scan: S.scan.done, closed: S.closed.map((x) => ({ name: K.byId[x.c].name, t: x.t })), next: n.name || null, answered: S.answers.filter((a) => a.src !== "check").length, active: S.days.length, test: last ? { right: last.right, of: last.of, t: last.end } : null, paid: paid(S), access: S.access, ...plansJson(S),
    dash: { activity: D.activity, studied: D.active, closed14: D.closed14, total: D.total, count: D.count, domains: D.domains.map(({ name, share, count }) => ({ name, share, count })), tests: D.tests.map(({ t, right, of }) => ({ t, right, of })), week: (D.plan.weeks[0] || []).map((x) => ({ date: x.date, type: x.type, items: x.items.map((i) => i.name) })), focus: E.queue(S).filter((x) => x.state === "gap").slice(0, 3).map((x) => ({ name: x.name, unit: U.unitOf[x.id].name, skill: U.skills[x.id][0], opens: K.des[x.id].size })), tips: parentTips(S, D) } };
}

/* ---------- dashboards: the student sees everything, the parent sees progress without single answers ---------- */
function dashJson(S) {
  const st = E.states(S), now = Date.now(), log = S.log || S.answers.map((a) => ({ t: a.t, k: a.src, c: a.c, ok: a.ok })), p = E.plan(S), from = E.ymd(now - 13 * E.DAY);
  const days = Array.from({ length: 14 }, (x, i) => { const d = E.ymd(now - (13 - i) * E.DAY); return { date: d, n: log.filter((a) => E.ymd(a.t) === d).length }; });
  const weeks = []; for (let i = 0; i < p.days.length; i += 7) weeks.push(p.days.slice(i, i + 7).map((d) => ({ date: d.date, type: d.type, items: (d.items || []).map((x) => ({ id: x.id, name: x.name, state: x.state, unit: U.unitOf[x.id].name })) })));
  return {
    name: S.name, date: S.date, days: E.daysTo(S.date), streak: streak(S), paid: paid(S), next: nextStep(S), due: due(S).length, count: E.count(st), total: K.concepts.length,
    activity: days, active: days.filter((d) => d.n).length, asked: days.reduce((n, d) => n + d.n, 0),
    closed: S.closed.map((x) => ({ c: x.c, name: K.byId[x.c].name, t: x.t })).reverse(), closed14: S.closed.filter((x) => E.ymd(x.t) >= from).length,
    domains: Object.keys(K.domains).map((d) => ({ id: d, name: K.domains[d], share: U.share[d], count: E.count(Object.fromEntries(K.concepts.filter((c) => c.dom === d).map((c) => [c.id, st[c.id]]))), units: U.units.filter((u) => u.dom === d).map((u) => ({ id: u.id, name: u.name, cells: u.c.map((c) => ({ id: c, name: K.byId[c].name, s: st[c] })) })) })),
    plan: { weeks, fits: p.fits, total: p.total, left: p.left, horizon: p.horizon }, tests: S.tests.filter((t) => t.end).map((t) => ({ id: t.id, t: t.end, right: t.right, of: t.of, lvl: t.lvl })),
  };
}
/* one concept in depth: skills, results, the weak chain below it and what it opens */
function topicJson(S, c) {
  const st = E.states(S), k = K.byId[c], log = (S.log || []).filter((a) => a.c === c), chain = [], weak = (x) => st[x] === "gap" || st[x] === "risk"; let at = c;
  while (at) { chain.push({ id: at, name: K.byId[at].name, s: st[at] }); const pre = K.byId[at].pre; at = pre.find((x) => st[x] === "gap") || pre.find(weak); }
  const win = S.closed.find((x) => x.c === c);
  return { id: c, name: k.name, dom: K.domains[k.dom], unit: U.unitOf[c].name, s: st[c], skills: U.skills[c], chain, pre: k.pre.map((x) => ({ id: x, name: K.byId[x].name, s: st[x] })), opens: K.concepts.filter((x) => x.pre.includes(c)).map((x) => ({ id: x.id, name: x.name, s: st[x.id] })), right: log.filter((a) => a.ok).length, of: log.length, last: log.length ? Math.max(...log.map((a) => a.t)) : null, closed: win ? win.t : null, open: open(S, c) };
}
/* suggestions for a parent: about time and talk, never about talent or a score */
function parentTips(S, d) {
  const out = [], n = d.closed[0] && d.closed[0].name, test = (d.plan.weeks[0] || []).find((x) => x.type === "test");
  if (!S.date) out.push({ k: "date" }); else if (d.days > 21) out.push({ k: "register", date: S.date });
  if (n) out.push({ k: "explain", name: n });
  if (test && paid(S)) out.push({ k: "test", date: test.date });
  if (d.activity.slice(-3).every((x) => !x.n)) out.push({ k: "pause" });
  return out;
}

/* ---------- emails the product would send (preview only) ---------- */
function outbox(S) {
  if (!S.email) return [];
  const q = E.queue(S), f = S.first && K.byId[S.first].name, nx = q[0] && q[0].name, d = E.daysTo(S.date), won = S.closed[0], base = won ? won.t : S.signed, out = [];
  const add = (n, to, subj, body) => out.push({ day: "D" + n, when: base + n * E.DAY, to, subj, body });
  if (S.scan.done < E.SCAN_LEN) { add(1, "student", `${E.SCAN_LEN - S.scan.done} questions left on your map`, "Your answers are saved. Pick up where you stopped."); return out; }
  if (!won) { add(0, "student", `Your map is ready. Start with ${f}`, "One short lesson, then three questions."); add(2, "student", `${f}: 3 questions to close it`, "Your first lesson is free and still open."); return out; }
  add(0, "student", `You closed ${K.byId[won.c].name}`, `Next on your list: ${nx || "a practice test"}. You can share your report with a parent from your account.`);
  if (paid(S)) { add(1, "student", `Today: ${nx || "practice test"}`, "One lesson and a three-question check."); add(14, "parent, if they agreed", "Two-week progress report", "Gaps closed, practice test result, next step."); }
  else { add(1, "student", `Next gap: ${nx}`, "Your map stays free. Full access opens the next lesson."); add(3, "student", "Your map after three days", `${E.count(E.states(S)).known} concepts confirmed so far.`); add(7, "student", d ? `${Math.max(0, d - 7)} days to your SAT` : "Pick a test date", "Here is what is left on your plan."); }
  return out;
}

/* ---------- example on landing C: each step is a direct prerequisite of the one before it ---------- */
const EXAMPLES = [{ label: "Quadratics", seed: 11, steps: ["m6", "m4", "m3", "f6"] }, { label: "Systems of equations", seed: 12, steps: ["a13", "a2", "f6", "f1"] }, { label: "Exponential growth", seed: 13, steps: ["m13", "p3", "p2", "f5"] }];

/* ---------- sample students for direct links (local build): never counted in analytics ---------- */
const DEMO = { dashboard: [6, "/dashboard"], "parent-dashboard": [6, "/p/"], signup: [0, "/signup"], onboarding: [1, "/onboarding"], scan: [2, "/scan"], result: [3, "/result"], lesson: [3, "/lesson/"], check: [3, "/check/"], study: [4, "/study"], map: [4, "/map"], plan: [4, "/plan"], prices: [4, "/plans"], checkout: [4, "/checkout/pass"], share: [4, "/share"], parent: [4, "/p/"], review: [5, "/review"], paid: [5, "/study"], tests: [5, "/tests"], "test-result": [5, "/tests/"], account: [5, "/account"] };
function demoHistory(S, weak, now) {
  const START = 17, at = (d, min = 0) => now - d * E.DAY + min * 60000 - 3600000, first = S.first;
  S.t = S.signed = at(START); S.days = []; S.log = []; S.answers.forEach((a) => { a.t = at(START); act(S, a.src === "check" ? "check" : "scan", a.c, a.ok, a.t); });
  S.closed.forEach((x) => { x.t = at(START); }); Object.assign(S.les[first], { t: at(START), opened: at(START), passed: at(START) }); S.access.t = S.buys[0].t = at(START); weak.delete(first);
  for (let d = START; d >= 0; d--) {
    if ([14, 9, 8, 3].includes(d)) continue; S.days.push(E.ymd(now - d * E.DAY)); if (d === START || d === 0) continue;
    if (d === 11 || d === 1) {
      const t = { id: id(6), t: at(d), len: 10, sec: 960, mod: 0, lvl: null, mods: [{ items: E.moduleItems(10, "mid", {}, Math.random), until: at(d) + 960000 }] }; S.tests.push(t); const found = new Set(d === 1 ? ["p1", "g4"] : []);
      if (d === 1) [...found].forEach((c, i) => { t.mods[0].items[i] = { c, seed: seed() }; });
      for (let m = 0; m < 2; m++) { t.mods[m].items.forEach((x, i) => { const a = K.make(x.c, x.seed).a; x.pick = weak.has(x.c) || found.has(x.c) || (d === 11 && i % 4 === 3) ? (a + 1) % 4 : a; }); closeModule(S, t, at(d, 32)); } found.forEach((c) => { for (let i = 0; i < 2 && E.states(S)[c] !== "gap"; i++) { S.answers.push({ c, ok: false, src: "review", t: at(d, 40) }); act(S, "review", c, false, at(d, 40)); } }); continue;
    }
    const q = E.queue(S)[0]; if (!q) continue; const c = q.id, was = E.states(S)[c], miss = d % 5 === 0, tries = miss ? 2 : 1;
    for (let i = 0; i < 3 * tries; i++) act(S, "check", c, miss && i < 2 ? false : i % 3 !== 1 || d % 2 === 0, at(d, i));
    if (d % 3 === 1) S.mist.slice(0, 2).forEach((m, i) => act(S, "review", m.c, i === 0, at(d, 20 + i)));
    S.les[c] = { t: at(d), opened: at(d), tries, passed: at(d, 9), ex: [seed(), seed(), seed()] }; S.answers.push({ c, ok: true, src: "check", t: at(d, 9) }); S.closed.push({ c, t: at(d, 9), was }); weak.delete(c);
  }
  S.mist.forEach((m, i) => { m.due = i < 3 ? now - 1 : now + (i % 5 + 1) * E.DAY; });
}
function demo(stage) {
  need(Object.prototype.hasOwnProperty.call(DEMO, stage), 404, "No such demo page."); const [lv, url] = DEMO[stage], old = Object.values(db.S).filter((x) => x.demo); old.slice(0, Math.max(0, old.length - 30)).forEach((x) => { delete db.S[x.token]; });
  const S = newS("A", {}), weak = new Set(["m3", ...K.des.m3]), now = Date.now(); S.demo = true;
  const answer = (n) => { while (S.scan.done < n) { const it = scanItem(S), ok = !weak.has(it.c); S.answers.push({ c: it.c, ok, idk: false, src: "scan", t: now }); if (!ok) remember(S, it.c, it.seed); S.scan.cur = null; S.scan.done++; } };
  answer(3); if (lv >= 1) { S.email = "demo-" + S.id; S.signed = now; } if (lv >= 2) { S.ob = true; S.name = "Sam"; S.date = exams()[0] || null; S.target = 700; S.score = 580; answer(5); }
  if (lv >= 3) { answer(E.SCAN_LEN); firstConcept(S); } const f = S.first; if (stage === "check") S.les[f] = { t: now, opened: now, tries: 0, passed: false, ex: [seed(), seed(), seed()] };
  if (lv >= 4) { S.les[f] = { t: now, opened: now, tries: 1, passed: now, ex: [seed(), seed(), seed()] }; const was = E.states(S)[f]; S.answers.push({ c: f, ok: true, src: "check", t: now }); S.closed.push({ c: f, t: now, was }); }
  if (lv >= 5) { buy(S, "pass", "student"); S.mist.forEach((m) => { m.due = now - 1; }); }
  if (stage === "test-result") { const t = { id: id(6), t: now, len: 10, sec: 960, mod: 0, lvl: null, mods: [{ items: E.moduleItems(10, "mid", {}, Math.random), until: now + 960000 }] }; S.tests.push(t); for (let m = 0; m < 2; m++) { t.mods[m].items.forEach((x) => { const a = K.make(x.c, x.seed).a; x.pick = weak.has(x.c) ? (a + 1) % 4 : a; }); closeModule(S, t); } }
  if (lv >= 6) demoHistory(S, weak, now);
  if (stage === "parent" || stage === "parent-dashboard") S.parent = id(); save();
  return { token: S.token, url: url + ({ lesson: f, check: f, parent: S.parent, "parent-dashboard": S.parent, "test-result": (S.tests[0] || {}).id }[stage] || "") };
}

/* ---------- analytics ---------- */
const FUNNEL = [["lp_view", "Landing view"], ["scan_start", "First answer"], ["signup_view", "Sign-up screen"], ["sign_up", "Signed up"], ["onboarding_complete", "Onboarding done"], ["scan_complete", "10 questions done"], ["lesson_open", "Lesson opened"], ["gap_closed", "First gap closed"], ["paywall_view", "Saw prices"], ["checkout_start", "Opened checkout"], ["purchase", "Paid (test)"]];
function pql(S) {
  const d = E.daysTo(S.date), dn = S.days.map((x) => Math.round((Date.parse(x) - Date.parse(E.ymd(S.signed || S.t))) / E.DAY));
  const sig = [["10 questions done", 25, S.scan.done >= E.SCAN_LEN], ["First gap closed", 25, S.closed.length > 0], ["Came back on day 1-3", 15, dn.some((x) => x >= 1 && x <= 3)], ["SAT within 90 days", 15, d !== null && d > 0 && d <= 90], ["Target 50+ above last score", 10, !!(S.target && S.score && S.target - S.score >= 50)], ["Shared with a parent", 10, !!S.seen.parent_invite]];
  return { score: sig.reduce((n, s) => n + (s[2] ? s[1] : 0), 0), sig };
}
function admin() {
  const L = Object.values(db.S).filter((S) => S.seen.lp_view && !S.demo), by = {};
  for (const e of events) (by[e.e] = by[e.e] || new Set()).add(e.s);
  const buys = L.flatMap((S) => S.buys), net = buys.filter((b) => !b.refunded).reduce((n, b) => n + b.price, 0);
  return { funnel: FUNNEL.map(([e, name]) => ({ e, name, ...Object.fromEntries(VARS.map((v) => [v, L.filter((S) => S.v === v && by[e] && by[e].has(S.id)).length])) })), visits: L.length, buys: buys.length, refunds: buys.filter((b) => b.refunded).length, parent: buys.filter((b) => b.payer === "parent").length, net,
    users: L.slice(-200).reverse().map((S) => ({ id: S.id, v: S.v, t: S.t, src: S.utm.utm_source || "direct", step: [...FUNNEL].reverse().find(([e]) => by[e] && by[e].has(S.id))[1], days: E.daysTo(S.date), closed: S.closed.length, first: S.first ? K.byId[S.first].name : null, paid: paid(S), ...pql(S) })) };
}

/* ---------- routes ---------- */
const VARS = ["A", "B", "C"];   // landings: questions first, test date first, example first
const CLIENT = new Set(["lp_view", "lp_cta", "signup_view", "result_view", "paywall_view", "plan_select", "checkout_start"]);
const R = {
  "POST /api/start": (b) => { const u = {}; for (const k of ["utm_source", "utm_medium", "utm_campaign"]) if (b.utm && typeof b.utm[k] === "string") u[k] = b.utm[k].slice(0, 60); const v = VARS.includes(b.v) ? b.v : VARS[crypto.randomInt(VARS.length)]; const S = newS(v, u); return { token: S.token, v }; },
  "POST /api/login": (b) => { const S = Object.values(db.S).find((x) => x.email && x.email === hash(String(b.email || "").trim().toLowerCase())); need(S, 404, "We can't find an account with this email. Start with the free questions."); const k = id(); db.links[k] = { token: S.token, t: Date.now() }; save(); return { link: "/auth/" + k }; },
  "POST /api/auth": (b) => { const l = db.links[b.k]; need(l && Date.now() - l.t < 30 * 60000, 410, "This link has expired. Ask for a new one."); delete db.links[b.k]; const S = db.S[l.token]; once(S, "link_open"); save(); return { token: S.token, next: nextStep(S), onboarded: S.ob }; },
  "GET /api/admin": () => admin(),
  "GET /api/topics": () => Object.keys(K.domains).map((d) => ({ id: d, name: K.domains[d], ru: U.ru[d], share: U.share[d], units: U.units.filter((u) => u.dom === d).map((u) => ({ name: u.name, ru: u.ru, topics: u.c.map((c) => ({ name: K.byId[c].name, skills: U.skills[c], pre: K.byId[c].pre.map((x) => K.byId[x].name) })) })) })),
  "GET /api/example": () => EXAMPLES.map((x) => ({ label: x.label, q: K.make(x.steps[0], x.seed).q, steps: x.steps.map((c, i) => ({ c, name: K.byId[c].name, ok: i === x.steps.length - 1 })) })),
  "POST /api/demo": (b) => demo(b.stage),
  "GET /api/outbox": () => Object.values(db.S).filter((S) => S.email).slice(-20).reverse().map((S) => ({ id: S.id, name: S.name, mail: outbox(S) })),
};
const A = {   // need a session
  "POST /api/track": (S, b) => { need(CLIENT.has(b.e), 422, "Unknown event."); const p = {}; if (b.p && typeof b.p === "object") for (const k of ["plan", "from", "place"]) if (typeof b.p[k] === "string") p[k] = b.p[k].slice(0, 40); if (["lp_view", "signup_view", "result_view"].includes(b.e)) once(S, b.e, p); else { S.seen[b.e] = S.seen[b.e] || Date.now(); ev(S, b.e, p); } save(); return {}; },
  "GET /api/me": (S) => { touch(S); const r = meJson(S); save(); return r; },
  "GET /api/dash": (S) => { need(S.scan.done >= E.SCAN_LEN, 409, "Finish the 10 questions first."); return dashJson(S); },
  "GET /api/scan": (S) => scanJson(S),
  "POST /api/scan": (S, b) => {
    need(S.scan.cur && S.scan.done < E.SCAN_LEN, 409, "No open question."); need(S.scan.done < 3 || (S.email && S.ob), 403, "Save your map first."); need(validChoice(b.choice) && b.n === S.scan.done + 1, 422, "Choose an answer.");
    const it = scanItem(S), ok = b.choice === it.a; once(S, "scan_start");
    S.answers.push({ c: it.c, ok, idk: b.choice === -1, src: "scan", t: Date.now() }); if (!ok) remember(S, it.c, it.seed);
    act(S, "scan", it.c, ok); S.scan.cur = null; S.scan.done++; ev(S, "scan_answer", { n: S.scan.done, concept: it.c, ok, idk: b.choice === -1 });
    if (S.scan.done === E.SCAN_LEN) { const f = firstConcept(S); ev(S, "scan_complete", { right: S.answers.filter((a) => a.ok).length, root: S.firstIsGap ? f : null }); }
    save(); return scanJson(S);
  },
  "POST /api/signup": (S, b) => {
    const e = String(b.email || "").trim().toLowerCase(); need(/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e) && e.length < 120, 422, "Enter a valid email address."); need(b.age === true, 422, "You need to be 13 or older to create an account.");
    need(!S.email, 409, "This map is already saved."); const h = hash(e); need(!Object.values(db.S).some((x) => x.email === h), 409, "This email already has an account. Sign in instead.", { login: true });
    S.email = h; S.signed = Date.now(); ev(S, "sign_up"); const k = id(); db.links[k] = { token: S.token, t: Date.now() }; save(); return { link: "/auth/" + k };
  },
  "POST /api/onboarding": (S, b) => {
    need(S.email, 403, "Create an account first."); const n = String(b.name || "").trim(); need(n.length >= 1 && n.length <= 40, 422, "Enter your first name.");
    const sc = (x, m) => { if (x === null || x === "" || x === undefined) return null; x = +x; need(Number.isInteger(x) && x >= 200 && x <= 800 && x % 10 === 0, 422, m); return x; };
    if (b.date) need(goodDate(b.date), 422, "Choose a date in the future.");
    const t = sc(b.target, "Enter a Math score from 200 to 800, in steps of 10."), s = sc(b.score, "Enter a Math score from 200 to 800, in steps of 10.");
    S.name = n; S.date = b.date || null; S.target = t; S.score = s; if (!S.ob) ev(S, "onboarding_complete", { days: E.daysTo(S.date), target: t, score: s }); S.ob = true; save(); return { next: nextStep(S) };
  },
  "POST /api/goal": (S, b) => { need(!S.ob, 409, "Change the date in your account."); need(goodDate(b.date), 422, "Choose a date in the future."); S.date = b.date; save(); return {}; },
  "GET /api/result": (S) => { need(S.scan.done >= E.SCAN_LEN, 409, "Finish the 10 questions first."); return resultJson(S); },
  "GET /api/plan": (S) => { need(S.scan.done >= E.SCAN_LEN, 409, "Finish the 10 questions first."); const p = E.plan(S), full = paid(S); return { ...p, days: p.days.slice(0, 21).map((d, i) => ({ ...d, items: d.items && d.items.map((x) => ({ id: x.id, name: x.name, state: x.state })), locked: !full })), paid: full, date: S.date }; },
  "GET /api/plans": (S) => ({ ...plansJson(S), paid: paid(S), closed: S.closed.length, left: E.queue(S).length, next: (E.queue(S)[0] || {}).name, count: E.count(E.states(S)) }),
  "POST /api/checkout": (S, b) => { need(S.email, 403, "Create an account first."); const a = buy(S, b.plan, "student"); return { access: a, next: nextStep(S) }; },
  "POST /api/refund": (S) => { const x = S.buys[S.buys.length - 1]; need(paid(S) && x && !x.refunded, 409, "There is no payment to refund."); need(Date.now() - x.t <= 7 * E.DAY, 409, "The 7-day refund period is over."); x.refunded = true; S.access = null; ev(S, "refund", { plan: x.plan, value: x.price }); save(); return {}; },
  "POST /api/parent": (S) => { need(S.email && S.scan.done >= E.SCAN_LEN, 409, "Finish the 10 questions first."); if (!S.parent) S.parent = id(); once(S, "parent_invite"); save(); return { link: "/p/" + S.parent }; },
  "GET /api/mistakes": (S) => ({ due: due(S).map((m) => ({ id: m.id, item: pub(K.make(m.c, m.seed)), step: m.step })), later: S.mist.filter((m) => !m.done && m.due > Date.now()).map((m) => ({ name: K.byId[m.c].name, due: m.due })), done: S.mist.filter((m) => m.done).length }),
  "POST /api/mistakes": (S, b) => {   // repeats after 1, 3 and 7 days with new numbers; a miss starts over
    const m = S.mist.find((x) => x.id === b.id && !x.done); need(m && m.due <= Date.now(), 404, "This question is not due."); need(validChoice(b.choice), 422, "Choose an answer.");
    const it = K.make(m.c, m.seed), ok = b.choice === it.a; m.step = ok ? m.step + 1 : 0; m.done = m.step >= 3; m.due = Date.now() + [1, 3, 7][Math.min(m.step, 2)] * E.DAY; m.seed = seed(); act(S, "review", m.c, ok); ev(S, "mistake_review", { concept: m.c, ok, step: m.step }); save(); return reveal(it, b.choice);
  },
  "POST /api/test/start": (S, b) => {
    need(paid(S), 402, "Practice tests are part of full access."); expire(S); let t = curTest(S);
    if (!t) { const len = b.len === 22 ? 22 : 10, sec = len === 22 ? 35 * 60 : 16 * 60; t = { id: id(6), t: Date.now(), len, sec, mod: 0, lvl: null, mods: [{ items: E.moduleItems(len, "mid", {}, Math.random), until: Date.now() + sec * 1000 }] }; S.tests.push(t); ev(S, "test_start", { len }); save(); }
    return testJson(S, t);
  },
  "GET /api/test": (S) => { expire(S); const t = curTest(S); return t ? testJson(S, t) : { none: true, last: (S.tests[S.tests.length - 1] || {}).id || null }; },
  "POST /api/test/answer": (S, b) => { expire(S); const t = curTest(S); need(t && b.mod === t.mod + 1, 409, "This module has ended."); const x = t.mods[t.mod].items[b.i]; need(x && Number.isInteger(b.choice) && b.choice >= 0 && b.choice <= 3, 422, "Choose an answer."); x.pick = b.choice; save(); return {}; },
  "POST /api/test/submit": (S, b) => { expire(S); const t = curTest(S) || S.tests[S.tests.length - 1]; need(t, 404, "No test."); if (!t.end && b.mod === t.mod + 1) closeModule(S, t); save(); return t.end ? { end: true, id: t.id } : testJson(S, t); },
};
const X = [   // routes with a parameter
  ["GET", /^\/api\/topic\/(\w+)$/, (S, b, c) => { need(Object.prototype.hasOwnProperty.call(K.byId, c), 404, "No such topic."); need(S.scan.done >= E.SCAN_LEN, 409, "Finish the 10 questions first."); return topicJson(S, c); }],
  ["GET", /^\/api\/lesson\/(\w+)$/, (S, b, c) => {
    need(K.byId[c], 404, "No such lesson."); need(S.scan.done >= E.SCAN_LEN, 409, "Finish the 10 questions first."); firstConcept(S); need(open(S, c), 402, "This lesson is part of full access.");
    const L = (S.les[c] = S.les[c] || { t: Date.now(), tries: 0, passed: false, ex: [seed(), seed(), seed()] }); if (!L.opened) { L.opened = Date.now(); ev(S, "lesson_open", { concept: c }); } save();
    const k = K.byId[c], n = L.tries >= 2 ? 3 : L.tries + 1, st = E.states(S);
    return { c, name: k.name, dom: K.domains[k.dom], idea: k.idea, trap: k.trap, state: st[c], tries: L.tries, passed: L.passed, examples: L.ex.slice(0, n).map((s) => { const it = K.make(c, s); return { q: it.q, table: it.table, a: it.o[it.a], why: it.why }; }), pre: k.pre.map((p) => ({ id: p, name: K.byId[p].name, s: st[p], open: open(S, p) })), unlocks: K.concepts.filter((x) => x.pre.includes(c)).map((x) => x.name) };
  }],
  ["POST", /^\/api\/check\/(\w+)\/start$/, (S, b, c) => {
    need(K.byId[c] && S.les[c], 409, "Open the lesson first."); need(open(S, c), 402, "This lesson is part of full access.");
    if (!S.chk || S.chk.c !== c || S.chk.i >= 3) { S.chk = { c, seeds: [seed(), seed(), seed()], i: 0, ok: [] }; S.les[c].tries++; ev(S, "check_start", { concept: c, attempt: S.les[c].tries }); save(); }
    return { c, name: K.byId[c].name, i: S.chk.i, ok: S.chk.ok, item: pub(K.make(c, S.chk.seeds[S.chk.i])) };
  }],
  ["POST", /^\/api\/check\/(\w+)\/answer$/, (S, b, c) => {
    const k = S.chk; need(k && k.c === c && k.i < 3 && b.i === k.i, 409, "Start the check first."); need(validChoice(b.choice), 422, "Choose an answer.");
    const it = K.make(c, k.seeds[k.i]), ok = b.choice === it.a, before = E.states(S)[c]; act(S, "check", c, ok); k.ok.push(ok); k.i++; const r = { ...reveal(it, b.choice), i: k.i };
    if (k.i < 3) r.item = pub(K.make(c, k.seeds[k.i]));
    else {
      r.done = true; r.right = k.ok.filter(Boolean).length; r.passed = r.right >= 2; const L = S.les[c];
      if (r.passed) { const st0 = E.count(E.states(S)); S.answers.push({ c, ok: true, src: "check", t: Date.now() }); if (!L.passed) { L.passed = Date.now(); S.closed.push({ c, t: Date.now(), was: before }); ev(S, "gap_closed", { concept: c, was: before, attempts: L.tries, right: r.right }); } S.mist.forEach((m) => { if (m.c === c && m.step === 0 && !m.done) m.due = Math.max(m.due, Date.now() + E.DAY); }); r.was = before; r.freed = st0.risk - E.count(E.states(S)).risk; }
      else ev(S, "check_failed", { concept: c, attempt: L.tries, right: r.right });
      r.next = nextStep(S); r.count = E.count(E.states(S));
    }
    save(); return r;
  }],
  ["GET", /^\/api\/test\/([\w-]+)\/result$/, (S, b, t) => { const x = S.tests.find((y) => y.id === t && y.end); need(x, 404, "No result."); return testResult(x); }],
];
const P = [   // parent pages: the link itself is the key
  ["GET", /^\/api\/p\/([\w-]+)$/, (S) => { once(S, "parent_view"); save(); return parentJson(S); }],
  ["POST", /^\/api\/p\/([\w-]+)\/checkout$/, (S, b) => { ev(S, "checkout_start", { plan: String(b.plan).slice(0, 10), from: "parent" }); return { access: buy(S, b.plan, "parent") }; }],
];

/* ---------- http ---------- */
const MIME = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".svg": "image/svg+xml" };
const send = (res, code, body, type = "application/json; charset=utf-8") => { res.writeHead(code, { "content-type": type, "cache-control": "no-store", "x-robots-tag": "noindex, nofollow, noarchive", "x-content-type-options": "nosniff", "referrer-policy": "no-referrer", "content-security-policy": "default-src 'self'; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'" }); res.end(typeof body === "string" || Buffer.isBuffer(body) ? body : JSON.stringify(body)); };
const body = (req) => new Promise((ok, no) => { let s = ""; req.on("data", (c) => { s += c; if (s.length > 20000) { no(new Err(413, "Too large.")); req.destroy(); } }); req.on("end", () => { try { const j = s ? JSON.parse(s) : {}; ok(j && typeof j === "object" ? j : {}); } catch (e) { no(new Err(400, "Bad JSON.")); } }); });
const server = http.createServer(async (req, res) => {
  try {
    const p = new URL(req.url, "http://x").pathname, key = req.method + " " + p;
    if (p.startsWith("/api/")) {
      /* the MVP is local: refuse other hosts and cross-site writes */
      need(/^(127\.0\.0\.1|localhost)(:\d+)?$/.test(req.headers.host || ""), 403, "Local only."); const o = req.headers.origin; need(!o || o === "http://" + req.headers.host, 403, "Cross-site request refused.");
      const b = req.method === "POST" ? await body(req) : {}, own = (T) => Object.prototype.hasOwnProperty.call(T, key);
      if (own(R)) return send(res, 200, R[key](b));
      for (const [m, re, fn] of P) { const x = req.method === m && re.exec(p); if (x) { const S = Object.values(db.S).find((y) => y.parent === x[1]); need(S, 404, "This link does not work."); return send(res, 200, fn(S, b)); } }
      const tok = (req.headers.authorization || "").replace(/^Bearer /, ""), S = Object.prototype.hasOwnProperty.call(db.S, tok) ? db.S[tok] : null; need(S, 401, "Start again from the home page.");
      if (own(A)) return send(res, 200, A[key](S, b));
      for (const [m, re, fn] of X) { const x = req.method === m && re.exec(p); if (x) return send(res, 200, fn(S, b, x[1])); }
      throw new Err(404, "Not found.");
    }
    if (req.method !== "GET") throw new Err(405, "Method not allowed.");
    const f = ["/app.js", "/app.css", "/admin.js", "/team.js", "/favicon.svg"].includes(p) ? p.slice(1) : ["/admin", "/links", "/research", "/insights", "/topics"].includes(p) ? p.slice(1) + ".html" : "index.html";
    return send(res, 200, fs.readFileSync(path.join(PUB, f)), MIME[path.extname(f)]);
  } catch (e) { if (!(e instanceof Err)) console.error(e); if (!res.headersSent) send(res, e.code > 399 && e.code < 600 ? e.code : 500, { error: e instanceof Err ? e.message : "Something went wrong. Try again.", ...(e.extra || {}) }); }
});
process.on("uncaughtException", (e) => console.error("uncaught", e));
server.listen(PORT, HOST, () => console.log(`AceBlix MVP: http://${HOST}:${PORT}  (admin: /admin)`));
