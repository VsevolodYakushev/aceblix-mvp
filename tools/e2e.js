/* End-to-end test over HTTP: real server, temporary data folder, port 5299. Run: node tools/e2e.js */
"use strict";
const { spawn } = require("child_process"), fs = require("fs"), os = require("os"), path = require("path"), assert = require("assert");
const K = require("../content.js"), ROOT = path.join(__dirname, ".."), DIR = fs.mkdtempSync(path.join(os.tmpdir(), "mvp-e2e-")), PORT = 5299, U = `http://127.0.0.1:${PORT}`;
let proc, n = 0, stderr = "";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const ok = (c, m) => { assert(c, m); n++; };
async function up() { proc = spawn(process.execPath, ["server.js"], { cwd: ROOT, env: { ...process.env, PORT, DATA_DIR: DIR } }); proc.stderr.on("data", (d) => { stderr += d; }); for (let i = 0; i < 50; i++) { try { await fetch(U); return; } catch (e) { await sleep(100); } } throw new Error("server did not start: " + stderr); }
async function down() { await sleep(200); proc.kill(); await new Promise((r) => proc.once("exit", r)); }
const db = async () => { await sleep(180); return JSON.parse(fs.readFileSync(path.join(DIR, "db.json"), "utf8")); };
async function call(tok, m, p, b, want = 200, headers = {}) {
  const r = await fetch(U + "/api" + p, { method: m, headers: { "content-type": "application/json", ...(tok ? { authorization: "Bearer " + tok } : {}), ...headers }, body: m === "POST" ? JSON.stringify(b || {}) : undefined }), j = await r.json();
  assert.strictEqual(r.status, want, `${m} ${p}: got ${r.status} ${JSON.stringify(j).slice(0, 200)}`); n++; return j;
}
const noKey = (item, where) => { for (const k of ["a", "answer", "why", "trap", "seed", "v"]) ok(!(k in item), `${where}: answer key leaked (${k})`); };
const rightOf = async (t) => { const c = (await db()).S[t].scan.cur; return K.make(c.c, c.seed).a; };
/* answers the scan; good(concept, n) decides whether the student knows it */
async function scanTo(t, to, good) { let s = await call(t, "GET", "/scan"); while (!s.done && !s.gate && s.n <= to) { noKey(s.item, "scan"); const a = await rightOf(t), g = good(s.item.c, s.n); s = await call(t, "POST", "/scan", { n: s.n, choice: g === null ? -1 : g ? a : (a + 1) % 4 }); } return s; }
async function enroll(good, email, date, v = "A") {
  const { token: t } = await call(null, "POST", "/start", { v, utm: { utm_source: "e2e" } }); await call(t, "POST", "/track", { e: "lp_view" });
  let s = await scanTo(t, 10, good); ok(s.gate === "signup", "sign-up gate after 3 answers"); await call(t, "POST", "/scan", { n: 4, choice: 0 }, 409);
  const { link } = await call(t, "POST", "/signup", { email, age: true }); s = await call(t, "GET", "/scan"); ok(s.gate === "onboarding", "onboarding gate");
  const a = await call(null, "POST", "/auth", { k: link.split("/").pop() }); ok(a.token === t, "link opens the same map"); await call(null, "POST", "/auth", { k: link.split("/").pop() }, 410);
  await call(t, "POST", "/onboarding", { name: "Test <b>", date, target: 700, score: 580 }); s = await scanTo(t, 10, good); ok(s.done, "10 questions finish the scan"); return t;
}
async function check(t, c, rights) {
  let s = await call(t, "POST", `/check/${c}/start`), r; noKey(s.item, "check");
  for (let i = 0; i < 3; i++) { const k = (await db()).S[t].chk, a = K.make(c, k.seeds[i]).a; r = await call(t, "POST", `/check/${c}/answer`, { i, choice: rights[i] ? a : (a + 2) % 4 }); ok(r.correct === !!rights[i], "check grading"); ok(r.answer === a && r.why, "solution after the answer"); if (r.item) noKey(r.item, "check"); }
  return r;
}
const inDays = (d) => new Date(Date.now() + d * 86400000).toISOString().slice(0, 10);

(async () => {
  await up();
  for (const p of ["/", "/lp/a", "/lp/b", "/lp/c", "/links", "/research", "/insights", "/topics", "/team.js", "/scan", "/admin", "/app.js", "/app.css", "/admin.js", "/favicon.svg", "/nope"]) { const r = await fetch(U + p); ok(r.status === 200 && r.headers.get("content-security-policy"), p); ok(/noindex/.test(r.headers.get("x-robots-tag") || ""), "noindex " + p); }
  ok(!(await (await fetch(U + "/..%2fserver.js")).text()).includes("createServer"), "no files outside public"); ok(!(await (await fetch(U + "/data/db.json")).text()).includes("salt"), "database is not served");

  /* validation */
  const { token: x } = await call(null, "POST", "/start", {}); await call(null, "GET", "/me", null, 401); await call("__proto__", "GET", "/me", null, 401);
  await call(x, "POST", "/signup", { email: "bad", age: true }, 422); await call(x, "POST", "/signup", { email: "a@example.com" }, 422); await call(x, "GET", "/result", null, 409); await call(x, "GET", "/lesson/a1", null, 409); await call(x, "POST", "/checkout", { plan: "pass" }, 403);
  await call(x, "POST", "/track", { e: "purchase" }, 422); await call(null, "POST", "/start", {}, 403, { origin: "http://evil.example" }); await call(null, "POST", "/login", { email: "nobody@example.com" }, 404);

  /* student with one weak spot: everything that needs m1 is wrong too */
  const weak = new Set(["a3", ...K.des.a3]), t = await enroll((c) => !weak.has(c), "one@example.com", inDays(80)); const r0 = await call(t, "GET", "/result");
  ok(r0.of === 10 && r0.log.length === 10, "ten answers in the result"); ok(r0.isGap && weak.has(r0.c), "the named gap is real: " + r0.name);
  await call(t, "POST", "/signup", { email: "two@example.com", age: true }, 409); await call(x, "POST", "/signup", { email: " ONE@example.com", age: true }, 409);

  /* lesson and check: fail twice, get more examples, then pass */
  const other = K.concepts.find((c) => c.id !== r0.c).id; await call(t, "GET", "/lesson/" + other, null, 402); await call(t, "POST", `/check/${r0.c}/start`, null, 409);
  let L = await call(t, "GET", "/lesson/" + r0.c); ok(L.examples.length === 1, "one example first"); let c = await check(t, r0.c, [0, 0, 1]); ok(!c.passed && c.next.c === r0.c, "one of three does not pass"); await check(t, r0.c, [0, 0, 0]);
  L = await call(t, "GET", "/lesson/" + r0.c); ok(L.examples.length === 3, "three examples after two misses"); c = await check(t, r0.c, [1, 0, 1]); ok(c.passed && c.next.type === "paywall", "two of three closes the gap, then the paywall");
  ok((await call(t, "GET", "/me")).closed.length === 1, "closed list"); await call(t, "POST", "/test/start", { len: 10 }, 402);

  /* plan, prices, payment, refund */
  const pl = await call(t, "GET", "/plan"); ok(pl.days.length === 21 && pl.days[0].locked, "plan is visible and locked"); const pr = await call(t, "GET", "/plans"); ok(pr.def === "pass" && pr.plans[0].until === inDays(80), "pass ends on the test date");
  await call(t, "POST", "/checkout", { plan: "free" }, 422); c = await call(t, "POST", "/checkout", { plan: "pass" }); ok(c.next.type === "lesson", "next lesson opens"); await call(t, "POST", "/checkout", { plan: "pass" }, 409); await call(t, "GET", "/lesson/" + c.next.c); await call(t, "GET", "/lesson/zzz", null, 404);

  /* practice test: strong and weak first module */
  for (const [strong, lvl] of [[true, "hard"], [false, "easy"]]) {
    let q = await call(t, "POST", "/test/start", { len: 10 }); q.items.forEach((i) => noKey(i, "test"));
    for (const mod of [1, 2]) { const M = (await db()).S[t].tests.slice(-1)[0].mods[mod - 1]; for (let i = 0; i < 9; i++) { const a = K.make(M.items[i].c, M.items[i].seed).a; await call(t, "POST", "/test/answer", { mod, i, choice: strong ? a : (a + 1) % 4 }); } q = await call(t, "POST", "/test/submit", { mod }); if (mod === 1) { await call(t, "POST", "/test/answer", { mod: 1, i: 0, choice: 0 }, 409); ok((await call(t, "POST", "/test/submit", { mod: 1 })).mod === 2, "double submit is harmless"); } }
    const R = await call(t, "GET", `/test/${q.id}/result`); ok(R.lvl === lvl && R.right === (strong ? 18 : 0) && R.of === 20, `${lvl} second module`);
  }
  await call(x, "GET", `/test/${(await db()).S[t].tests[0].id}/result`, null, 404);

  /* parent */
  const { link } = await call(t, "POST", "/parent"); let p = await call(null, "GET", "/p/" + link.split("/").pop()); ok(p.paid && !JSON.stringify(p).includes(t) && !/example\.com/.test(JSON.stringify(p)), "parent page has no token or email"); await call(null, "GET", "/p/wrong", null, 404);
  await call(t, "POST", "/refund"); await call(t, "POST", "/refund", null, 409); await call(t, "GET", "/lesson/" + c.next.c, null, 402); await call(t, "GET", "/lesson/" + r0.c);
  await call(null, "POST", link.replace("/p/", "/p/") + "/checkout", { plan: "month" }); p = await call(t, "GET", "/me"); ok(p.paid && p.access.payer === "parent", "parent payment opens access");

  /* all right, all wrong, all "don't know" */
  const good = await enroll(() => true, "good@example.com", inDays(20), "B"), g = await call(good, "GET", "/result"); ok(!g.isGap && g.right === 10 && (await call(good, "GET", "/plans")).def === "month", "no gap, month for a near date");
  const bad = await enroll(() => false, "bad@example.com", null, "B"), b = await call(bad, "GET", "/result"); ok(b.isGap && b.right === 0 && (await call(bad, "GET", "/plan")).days.length, "all wrong, no date");
  const idk = await enroll(() => null, "idk@example.com", inDays(200)); ok((await call(idk, "GET", "/result")).log.every((z) => z.idk) && (await call(idk, "GET", "/plans")).def === "year", "don't know, year for a far date");

  /* restart: data survives, mistakes come due, expired module closes by itself */
  await call(t, "POST", "/test/start", { len: 22 }); await down(); const f = path.join(DIR, "db.json"), D = JSON.parse(fs.readFileSync(f, "utf8")); D.S[t].mist.forEach((m) => { m.due = 1; }); D.S[t].tests.slice(-1)[0].mods[0].until = 1; fs.writeFileSync(f, JSON.stringify(D)); await up();
  const q = await call(t, "GET", "/test"); ok(q.mod === 2 && q.len === 22, "timed-out module moves on"); let ms = await call(t, "GET", "/mistakes"); ok(ms.due.length > 0, "mistakes are due"); const cnt = ms.due.length, one = ms.due[0], m0 = (await db()).S[t].mist.find((m) => m.id === one.id); noKey(one.item, "review");
  ok((await call(t, "POST", "/mistakes", { id: one.id, choice: K.make(m0.c, m0.seed).a })).correct, "review grading"); await call(t, "POST", "/mistakes", { id: one.id, choice: 0 }, 404); ms = await call(t, "GET", "/mistakes"); ok(ms.due.length === cnt - 1, "reviewed mistake leaves the list");

  /* sign in again, analytics, privacy */
  const { link: l2 } = await call(null, "POST", "/login", { email: "one@example.com" }); ok((await call(null, "POST", "/auth", { k: l2.split("/").pop() })).token === t, "sign in returns the same student");
  const a = await call(null, "GET", "/admin"); ok(a.buys === 2 && a.refunds === 1 && a.parent === 1 && a.net === 39, "revenue in analytics"); ok((await call(null, "GET", "/outbox")).length === 4, "email preview");
  /* three landings, date from landing B, example on landing C */
  const seen = new Set(); for (let i = 0; i < 60; i++) seen.add((await call(null, "POST", "/start", {})).v); ok(["A", "B", "C"].every((v) => seen.has(v)) && seen.size === 3, "random split over three landings");
  for (const v of ["A", "B", "C"]) ok((await call(null, "POST", "/start", { v })).v === v, "landing " + v);
  const { token: gb } = await call(null, "POST", "/start", { v: "B" }); await call(gb, "POST", "/goal", { date: "2020-01-01" }, 422); await call(gb, "POST", "/goal", { date: inDays(60) }); ok((await call(gb, "GET", "/me")).date === inDays(60), "date from the landing reaches onboarding"); await call(t, "POST", "/goal", { date: inDays(60) }, 409);
  for (const e of await call(null, "GET", "/example")) { ok(e.q && e.steps.length === 4 && e.steps.filter((s) => !s.ok).length === 3, "example " + e.label); e.steps.slice(1).forEach((s, i) => ok(K.byId[e.steps[i].c].pre.includes(s.c), "example follows the links: " + s.name)); }
  /* direct links */
  const before = JSON.stringify(await call(null, "GET", "/admin")); await call(null, "POST", "/demo", { stage: "nope" }, 404); await call(null, "POST", "/demo", { stage: "constructor" }, 404);
  for (const [stage, p] of Object.entries({ signup: "/scan", onboarding: "/scan", scan: "/scan", result: "/result", lesson: 1, check: 1, study: "/me", map: "/me", plan: "/plan", prices: "/plans", checkout: "/plans", share: "/me", parent: 1, review: "/mistakes", paid: "/me", tests: "/test", "test-result": 1, account: "/me", dashboard: "/dash", "parent-dashboard": 1 })) {
    const d = await call(null, "POST", "/demo", { stage }); if (p !== 1) await call(d.token, "GET", p); else if (stage === "check") await call(d.token, "POST", d.url + "/start"); else await call(d.token, "GET", stage === "test-result" ? d.url.replace("/tests/", "/test/") + "/result" : d.url);
    if (stage === "result") ok((await call(d.token, "GET", "/result")).isGap, "sample student has a gap"); if (stage === "review") ok((await call(d.token, "GET", "/mistakes")).due.length > 0, "sample review is not empty");
    if (stage === "dashboard") {
      const D = await call(d.token, "GET", "/dash"); ok(D.activity.length === 14 && D.active >= 8 && D.tests.length === 2 && D.closed.length >= 8 && D.domains.length === 5, "sample dashboard has history"); ok(D.domains.flatMap((x) => x.units.flatMap((u) => u.cells)).length === 66, "all topics are in units"); ok(D.plan.weeks.flat().length === D.days, "plan covers every day to the test");
      for (const c of D.domains.flatMap((x) => x.units.flatMap((u) => u.cells))) { const t = await call(d.token, "GET", "/topic/" + c.id); ok(t.skills.length === 3 && t.chain[0].id === c.id && t.right <= t.of, "topic " + c.id); } await call(d.token, "GET", "/topic/constructor", null, 404);
    }
    if (stage === "parent-dashboard") { const D = (await call(null, "GET", d.url)).dash; ok(D.studied >= 8 && D.tips.length > 0 && D.week.length === 7, "parent dashboard"); ok(!/"(chain|right_of|log|picked|ok)"/.test(JSON.stringify(D)), "parent does not see single answers"); }
    if (stage === "dashboard") { const g = await call(d.token, "GET", "/topic/g4"); ok(g.s === "gap" && g.chain.length > 1 && g.chain[1].id === "p1", "sample shows where the gap starts"); }
  }
  ok(JSON.stringify(await call(null, "GET", "/admin")) === before, "sample students are not in analytics"); ok((await fetch(U + "/links")).status === 200, "links page"); const TP = await call(null, "GET", "/topics"); ok(TP.flatMap((x) => x.units.flatMap((u) => u.topics)).length === 66, "topics page");
  for (const pg of ["links", "research", "insights", "topics"]) { const h = await (await fetch(U + "/" + pg)).text(); for (const m of h.matchAll(/href="(\/demo\/[a-z-]+)/g)) await call(null, "POST", "/demo", { stage: m[1].slice(6) }); }
  const raw = fs.readFileSync(f, "utf8") + fs.readFileSync(path.join(DIR, "events.ndjson"), "utf8"); ok(!/@example\.com/i.test(raw), "emails are not stored in plain text");
  await down(); ok(!stderr, "server errors: " + stderr); fs.rmSync(DIR, { recursive: true, force: true }); console.log(`ALL PASSED: ${n} checks`);
})().catch((e) => { console.error("FAILED after", n, "checks:", e.message, "\n", stderr); if (proc) proc.kill(); process.exit(1); });
