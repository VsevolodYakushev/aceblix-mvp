/* Builds the static demo and runs its in-browser server: node tools/test-pages.js */
"use strict";
const fs = require("fs"), os = require("os"), path = require("path"), vm = require("vm"), { execFileSync } = require("child_process"), nodeCrypto = require("crypto");
const K = require("../content.js"), OUT = fs.mkdtempSync(path.join(os.tmpdir(), "mvp-pages-"));
execFileSync(process.execPath, [path.join(__dirname, "build-pages.js"), OUT]);
let n = 0; const ok = (c, m) => { n++; if (!c) { console.error("FAILED: " + m); process.exit(1); } };
const data = {}, localStorage = { getItem: (k) => (k in data ? data[k] : null), setItem: (k, v) => { data[k] = String(v); }, removeItem: (k) => { delete data[k]; } };
const code = fs.readFileSync(path.join(OUT, "pages.js"), "utf8");
ok(!/\bFunction\(|\beval\(/.test(code), "no code from strings: the page CSP blocks it");
const tab = () => { const window = {}; vm.runInNewContext(code, { window, localStorage, crypto: nodeCrypto.webcrypto, TextEncoder, URL, btoa, console, document: {} }, { contextCodeGeneration: { strings: false, wasm: false } }); return async (t, m, p, b) => { const r = await window.fetch("/api" + p, { method: m, headers: t ? { authorization: "Bearer " + t } : {}, body: b && JSON.stringify(b) }), j = await r.json(); return r.ok ? j : { status: r.status, ...j }; }; };
(async () => {
  const one = tab(), two = tab(), s = await one(null, "POST", "/start", { v: "B" }); ok(s.token && s.v === "B", "start"); await one(s.token, "POST", "/track", { e: "lp_view" });
  const z = (await one(null, "POST", "/start", { v: "A" })).token, [, zq] = await Promise.all([one(z, "POST", "/track", { e: "lp_view" }), one(z, "GET", "/scan")]);
  ok((await one(z, "POST", "/scan", { n: zq.n, choice: 0 })).n === 2, "landing A: the question survives a parallel request");
  ok(!(await one(s.token, "POST", "/goal", { date: (await one(s.token, "GET", "/me")).exams[0] })).error, "date from landing B");
  const answer = async (call) => { const q = await call(s.token, "GET", "/scan"), cur = Object.values(JSON.parse(data["aceblix_mvp:data/db.json"]).S).find((x) => x.token === s.token).scan.cur; const it = K.make(cur.c, cur.seed); return call(s.token, "POST", "/scan", { n: q.n, choice: q.n % 3 ? it.a : (it.a + 1) % 4 }); };
  for (let i = 0; i < 3; i++) await answer(one);
  const up = await one(s.token, "POST", "/signup", { email: "pages@example.com", age: true }); ok(up.link, "sign-up");
  ok((await two(null, "POST", "/auth", { k: up.link.split("/").pop() })).token === s.token, "a second tab sees the same data");
  ok(!JSON.stringify(data).includes("pages@example.com"), "email is not stored");
  const salt = JSON.parse(data["aceblix_mvp:data/db.json"]).salt; ok(JSON.stringify(data).includes(nodeCrypto.createHash("sha256").update(salt + "pages@example.com").digest("hex")), "sha256 matches Node");
  ok((await two(s.token, "POST", "/onboarding", { name: "Test", date: (await one(s.token, "GET", "/me")).exams[0], target: 700, score: 600 })).next, "onboarding");
  for (let i = 0; i < 7; i++) await answer(i % 2 ? one : two);
  const r = await one(s.token, "GET", "/result"); ok(r.of === 10 && r.name, "result"); ok((await one(s.token, "GET", "/lesson/" + r.c)).idea, "lesson");
  ok((await two(s.token, "POST", "/checkout", { plan: "pass" })).access, "test checkout"); ok((await one(null, "GET", "/admin")).buys === 1, "analytics");
  const demos = fs.readdirSync(path.join(OUT, "demo")).map((f) => f.replace(".html", "")); ok(demos.length === 20, "20 sample pages");
  for (const d of demos) { const x = await one(null, "POST", "/demo", { stage: d }); ok(x.token && x.url && (await two(x.token, "GET", "/me")).demo, "demo " + d); }
  ok((await one("nope", "GET", "/me")).status === 401, "unknown token");
  const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
  for (const f of walk(OUT).filter((x) => x.endsWith(".html"))) { const t = fs.readFileSync(f, "utf8"); ok(/name="robots" content="noindex"/.test(t) && !/(href|src)="\/(?!aceblix-mvp\/)/.test(t), path.relative(OUT, f)); }
  fs.rmSync(OUT, { recursive: true, force: true }); console.log(`ALL PASSED: ${n} checks`);
})().catch((e) => { console.error(e); process.exit(1); });
