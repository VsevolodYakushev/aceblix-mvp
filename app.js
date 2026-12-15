"use strict";
/* AceBlix MVP client. Plain JS, no build step. Every string from the server goes through esc() or fmt(). */
const $app = document.getElementById("app");
const store = { get: (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) { /* private mode */ } } };
let token = store.get("mvp_token"), leave = null;
const BASE = window.BASE || "";   // folder of the GitHub Pages demo, empty on the local server
const here = (p = location.pathname) => (BASE && p.startsWith(BASE) ? p.slice(BASE.length) : p).replace(/(.)\/$/, "$1") || "/";
const esc = (s) => String(s === null || s === undefined ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const fmt = (s) => esc(s).replace(/\{([^{}/]+)\/([^{}/]+)\}/g, '<span class="fr"><span>$1</span><span>$2</span></span>').replace(/\^\(([^()]+)\)|\^(−?\w+)/g, (m, a, b) => "<sup>" + (a || b) + "</sup>");
const day = (d, o) => new Date(d + (String(d).length === 10 ? "T12:00:00" : "")).toLocaleDateString("en-US", o || { month: "long", day: "numeric", year: "numeric" });
const when = (t) => new Date(t).toLocaleDateString("en-US", { month: "short", day: "numeric" });
const plural = (n, w) => n + " " + w + (n === 1 ? "" : "s");
const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];

async function api(m, p, b) {
  let r, j;
  try { r = await fetch("/api" + p, { method: m, headers: { "content-type": "application/json", ...(token ? { authorization: "Bearer " + token } : {}) }, body: m === "POST" ? JSON.stringify(b || {}) : undefined }); j = await r.json(); } catch (e) { throw Object.assign(new Error("No connection to the server. Check that it is running and try again."), { code: 0 }); }
  if (!r.ok) throw Object.assign(new Error(j.error || "Something went wrong."), { code: r.status, data: j });
  return j;
}
const track = (e, p) => api("POST", "/track", { e, p }).catch(() => {});
const reset = () => { token = null; store.set("mvp_token", null); store.set("mvp_demo", null); };
async function session(want) {
  if (token) return;
  const u = new URLSearchParams(location.search), v = want || (u.get("v") || "").toUpperCase();
  const s = await api("POST", "/start", { v, utm: Object.fromEntries(["utm_source", "utm_medium", "utm_campaign"].map((k) => [k, u.get(k)]).filter((x) => x[1])) });
  token = s.token; store.set("mvp_token", token);
}

/* ---------- pieces ---------- */
const LOGO = '<svg viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" fill="#15121F"/><path d="M18.5 5 8 18h6.5L13 27l11-13.5h-6.8z" fill="#fff"/></svg>';
const logo = `<a class="logo" href="/">${LOGO}<span>Ace<b>Blix</b></span></a>`;
const NAV = [["/study", "Study"], ["/dashboard", "Dashboard"], ["/plan", "Plan"], ["/review", "Review"], ["/tests", "Tests"], ["/account", "Account"]];
const demoBar = () => (store.get("mvp_demo") ? '<div class="local"><div class="wrap">Sample student with made-up answers. <a href="/links">All links</a> or <a href="/fresh">start as a new visitor</a></div></div>' : BASE ? '<div class="local"><div class="wrap">Demo version. Your answers stay in this browser. No emails are sent and nothing is charged.</div></div>' : "");
const bar = (nav) => `${demoBar()}<header class="top"><div class="wrap">${logo}${nav ? `<nav aria-label="Main">${NAV.map(([h, t]) => `<a href="${h}"${here() === h ? ' aria-current="page"' : ""}>${t}</a>`).join("")}</nav>` : ""}</div></header>`;
const shell = (html, o = {}) => { $app.innerHTML = `${bar(o.nav !== false)}<main class="page"><div class="wrap ${o.w || ""}">${html}</div></main>`; focus(); };
const focus = () => { const h = $("h1"); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } };
const STATE = { known: "Confirmed", likely: "Probably known", gap: "Gap", risk: "At risk", open: "Not checked" };
const legend = (c) => `<div class="legend">${Object.keys(STATE).map((s) => `<span><i class="cell ${s}"></i>${STATE[s]} <b>${c[s]}</b></span>`).join("")}</div>`;
const doms = (m) => ["F", "A", "M", "P", "G"].map((d) => [m.domains[d], m.cells.filter((c) => c.dom === d)]);
const mini = (m) => `<div class="map mini" role="img" aria-label="Concept map: ${Object.keys(STATE).map((s) => m.count[s] + " " + STATE[s].toLowerCase()).join(", ")}">${doms(m).map(([n, cs]) => `<div><h4>${esc(n)}</h4><div class="cells">${cs.map((c) => `<i class="cell ${c.s}"></i>`).join("")}</div></div>`).join("")}</div>`;
const table = (t) => (t ? `<div class="tbl"><table>${t.map((r, i) => `<tr>${r.map((c, j) => (i === 0 || j === 0 ? `<th${j ? ' class="n"' : ""}>${esc(c)}</th>` : `<td class="n">${esc(c)}</td>`)).join("")}</tr>`).join("")}</table></div>` : "");
const optsHtml = (o, pick, rev) => `<div class="opts" role="radiogroup" aria-label="Answer choices">${o.map((x, i) => { const yes = rev && i === rev.answer, no = rev && i === pick && !yes; return `<button type="button" class="opt ${yes ? "yes" : no ? "no" : ""}" role="radio" aria-checked="${!rev && i === pick}" data-o="${i}" ${rev ? "disabled" : ""}><i>${"ABCD"[i]}</i><span>${fmt(x)}</span>${yes ? "<em>Correct answer</em>" : no ? "<em>Your answer</em>" : ""}</button>`; }).join("")}</div>`;

/* one question: pick, then submit. done(choice) returns a promise; choice -1 = don't know */
function ask(el, item, o) {
  let pick = null, busy = false;
  const draw = () => {
    el.innerHTML = `<div class="stack">${o.head || ""}<p class="q">${fmt(item.q)}</p>${table(item.table)}${optsHtml(item.o, pick)}<div class="row"><button class="btn" data-go ${pick === null ? "disabled" : ""}>${o.cta || "Check"}</button><button class="link" data-idk>I don't know</button></div><p class="err" role="alert"></p>${o.foot || ""}</div>`;
    $$("[data-o]", el).forEach((b) => { b.onclick = () => { if (busy) return; pick = +b.dataset.o; $$("[data-o]", el).forEach((x) => x.setAttribute("aria-checked", x === b)); $("[data-go]", el).disabled = false; }; });
    $("[data-go]", el).onclick = () => go(pick); $("[data-idk]", el).onclick = () => go(-1);
  };
  const go = async (c) => { if (busy || c === null) return; busy = true; $$("button", el).forEach((b) => { b.disabled = true; }); try { await o.done(c); } catch (e) { busy = false; draw(); $(".err", el).textContent = e.message; } };
  const key = (e) => { if (!el.isConnected) return document.removeEventListener("keydown", key); if (busy || e.ctrlKey || e.metaKey || e.altKey || /INPUT|SELECT/.test(e.target.tagName)) return; const i = "abcd".indexOf(e.key.toLowerCase()); const b = e.key.length === 1 && i >= 0 && $(`[data-o="${i}"]`, el); if (b) { b.click(); b.focus(); } };
  document.addEventListener("keydown", key); draw();
}
const solution = (r) => `<div class="note ${r.correct ? "good" : "bad"}" role="status"><b>${r.correct ? "Correct." : "Not this time."}</b> ${fmt(r.why)}${r.correct ? "" : `<br><span class="mute">Common mistake: ${fmt(r.trap)}</span>`}</div>`;
function form(sel, fn) { const f = $(sel); f.onsubmit = async (e) => { e.preventDefault(); const b = $("[type=submit]", f), er = $(".err", f); er.textContent = ""; b.disabled = true; try { await fn(f); } catch (x) { er.textContent = x.message; if (x.data && x.data.login) er.innerHTML = esc(x.message) + ' <a href="/login">Sign in</a>'; } if (b.isConnected) b.disabled = false; }; }
const stepUrl = (n) => ({ scan: "/scan", lesson: "/lesson/" + n.c, paywall: "/plans", test: "/tests" }[n.type]);

/* ---------- landings: A = questions first, B = test date first, C = example first ---------- */
const HERO = {
  A: ["Find the SAT Math concept that's costing you points.", "Answer 10 questions. See which earlier concept is behind your misses, then close that gap with one short lesson."],
  B: ["An SAT Math plan that ends on test day.", "Pick your date and see the days you have. Then answer 10 questions to find out what to study first."],
  C: ["You missed a quadratics question. Fix multiplying binomials first.", "That is one example of a miss that starts earlier. Answer 10 questions to see where yours start."],
};
const FREE = '<p class="mute">Free for the questions, your map and the first lesson. No card.</p>';
const STEPS = `<ol class="steps"><li><h3>Answer 10 questions</h3><p>Each question depends on your last answer.</p></li><li><h3>See your map</h3><p>Confirmed answers and estimates are marked separately, so you know what we checked.</p></li><li><h3>Close the first gap</h3><p>One lesson, then 3 questions. Get 2 right and the gap is closed.</p></li></ol>`;
const WHY = {
  A: `<section class="band" id="how"><div class="wrap two"><div class="stack"><h2>A missed question usually has an older cause</h2><p>You miss a question about quadratic equations. The real problem may be factoring, or the distributive property from years ago. Another practice test shows the same miss again.</p><p>AceBlix links 66 SAT Math concepts by what each one needs. When you miss a question, the next one goes a level down until the cause is clear.</p></div>${STEPS}</div></section>`,
  B: `<section class="band" id="how"><div class="wrap stack l"><h2>What a week looks like</h2><div class="tbl"><table><tr><th>Day</th><th>What you do</th></tr><tr><td><b>Days 1 to 6</b></td><td>One lesson and 3 questions. Your gaps come first, then what we haven't checked yet.</td></tr><tr><td><b>Day 7</b></td><td>A practice test with two modules, 32 minutes. Your map and your plan update after it.</td></tr><tr><td><b>Last 3 days</b></td><td>Review of the questions you missed. No new concepts.</td></tr></table></div><p>If everything doesn't fit before your date, the plan says so and keeps the concepts that the most others depend on.</p></div></section><section class="band"><div class="wrap two"><h2>Start with 10 questions, so the plan skips what you know</h2>${STEPS}</div></section>`,
  C: `<section class="band" id="how"><div class="wrap stack l"><h2>Another practice test, or the reason behind the miss</h2><div class="tbl"><table><tr><th></th><th>Another practice test</th><th>AceBlix</th></tr><tr><td><b>What you learn</b></td><td>Which questions you missed</td><td>Which earlier concept to fix first</td></tr><tr><td><b>Time to the first answer</b></td><td>70 minutes for a full Math section</td><td>10 questions</td></tr><tr><td><b>What to do next</b></td><td>You decide</td><td>One lesson on that concept, then 3 questions</td></tr><tr><td><b>Official score</b></td><td>Yes, in Bluebook</td><td>No</td></tr></table></div></div></section><section class="band"><div class="wrap two"><h2>How we find where your misses start</h2>${STEPS}</div></section>`,
};
const PRICE = `<section class="band" id="price"><div class="wrap stack l"><div class="stack s"><h2>Pay after your first gap is closed</h2><p class="mute">The 10 questions, your map and your first lesson stay free. Full access opens every lesson, your day-by-day plan and adaptive practice tests.</p></div><div class="tbl"><table><tr><th>Plan</th><th>Good for</th><th class="n">Price</th></tr><tr><td><b>Test Date Pass</b></td><td>One payment, access until your SAT date. No renewal.</td><td class="n">$100</td></tr><tr><td><b>Monthly</b></td><td>A test in the next four weeks. Cancel any time.</td><td class="n">$39 a month</td></tr><tr><td><b>12 months</b></td><td>A later date or a retake. One payment, no renewal.</td><td class="n">$149</td></tr></table></div><p class="small mute">Full refund within 7 days. A parent can pay from their own page.</p></div></section>`;
const faq = (q, a) => `<details><summary>${q}</summary><p>${a}</p></details>`;
const FAQ_V = { A: "", B: faq("What if I change my test date?", "Change it in your account. The plan is rebuilt for the new date, and your map stays as it is."), C: faq("Is the cause always an earlier concept?", "No. Sometimes the gap is the concept itself, or it was a slip. After a miss we may ask a second question on the same concept with new numbers before we call it a gap.") };
const FAQ = (v) => `<section class="band" id="faq"><div class="wrap narrow"><h2>Questions</h2>${FAQ_V[v]}${faq("Can 10 questions really check all of SAT Math?", "No. They find a good place to start. Concepts we tested are marked “Confirmed” or “Gap”. Concepts we estimated from the links are marked “Probably known” or “At risk”, and the map gets more exact as you practice.")}${faq("Will I get a predicted SAT score?", "Not yet. We don't have enough results to predict a score honestly. For an official score, take a full practice test in Bluebook, which is free.")}${faq("Why not just use Khan Academy or Bluebook?", "Use them. Bluebook gives you real tests, and Khan Academy gives you free lessons. AceBlix is for finding which earlier concept to fix first.")}${faq("Do you cover Reading and Writing?", "No, only Math.")}${faq("Can my parent see my progress?", "Only if you share your report link with them.")}</div></section>`;

/* same rule as the plan on the server: every 7th day is a test, the last days are review */
function dayTypes(n) { const rev = Math.min(3, Math.floor(n / 4)); return Array.from({ length: n }, (_, i) => (i >= n - rev ? "review" : (i + 1) % 7 === 0 ? "test" : "learn")); }
const daysLeft = (d) => Math.round((Date.parse(d) - Date.parse(new Date().toISOString().slice(0, 10))) / 86400000);
async function landing(letter) {
  const want = letter ? letter.toUpperCase() : null; if (!token) await session(want);
  let me; try { me = await api("GET", "/me"); } catch (e) { if (e.code !== 401) throw e; reset(); await session(want); me = await api("GET", "/me"); }
  /* a direct link shows its own page: start a new visitor unless this one already has answers to lose */
  if (me.demo || (want && want !== me.v && !me.scan.done && !me.email)) { reset(); await session(want); me = await api("GET", "/me"); }
  const v = want || me.v, [h, sub] = HERO[v], started = me.scan.done > 0 || me.email, next = me.onboarded && me.scan.done >= me.scan.of ? "/study" : "/scan";
  if (v === me.v) track("lp_view");
  const cta = (t) => `<a class="btn" data-cta href="${next}">${started ? "Continue" : t}</a>`;
  const end = v === "A" ? "" : `<section class="band"><div class="wrap narrow stack"><h2>${v === "B" ? "Find out what to study first" : "See where your misses start"}</h2><div class="row">${cta("Answer 10 questions")}</div>${FREE}</div></section>`;
  const hero = { A: `<section class="hero"><div class="wrap"><div class="stack"><h1>${h}</h1><p class="lead">${sub}</p>${FREE}<div id="lpmap"></div></div><div class="card" id="quiz"></div></div></section>`,
    B: `<section class="hero date"><div class="wrap"><div class="stack"><h1>${h}</h1><p class="lead">${sub}</p></div><div class="stack" id="goal"></div></div></section>`,
    C: `<section class="hero dark"><div class="wrap"><div class="stack"><h1>${h}</h1><p class="lead">${sub}</p><div class="row">${cta("Find where mine start")}</div>${FREE}</div><div id="ex"></div></div></section>` }[v];
  $app.innerHTML = `${demoBar()}<header class="top"><div class="wrap">${logo}<nav aria-label="Page"><a href="#how">How it works</a><a href="#price">Pricing</a><a href="#faq">Questions</a></nav><div class="end">${me.email ? '<a href="/study">Continue</a>' : '<a href="/login">Sign in</a>'}</div></div></header><main>${hero}${WHY[v]}${PRICE}${FAQ(v)}${end}</main><footer><div class="wrap">SAT is a trademark registered by the College Board, which is not affiliated with and does not endorse AceBlix. Questions are original and are not official SAT questions.</div></footer>`;
  $$("[data-cta]").forEach((a) => a.addEventListener("click", () => track("lp_cta", { place: v })));
  await { A: heroQuiz, B: heroDate, C: heroExample }[v](me, cta);
}
async function heroQuiz() {
  const box = $("#quiz"), side = $("#lpmap");
  const step = (s) => {
    if (s.map) side.innerHTML = s.map.count.open === 66 ? "" : `<div class="stack s"><h3>Your map so far</h3>${mini(s.map)}</div>`;
    if (s.done || s.gate || s.n > 3) {
      const url = s.done ? "/result" : s.gate === "signup" ? "/signup" : s.gate === "onboarding" ? "/onboarding" : "/scan";
      box.innerHTML = `<div class="stack win"><h2>${s.done ? "Your map is ready" : s.gate === "signup" ? "Your map has started" : "Your answers are saved"}</h2>${s.gate === "signup" ? `<p>7 questions left. Save your map and continue from question 4.</p>` : `<p>Pick up where you stopped.</p>`}${legend(s.map.count)}<a class="btn" href="${url}">${s.gate === "signup" ? "Save my map and continue" : "Continue"}</a></div>`; return;
    }
    ask(box, s.item, { head: `<div class="stack s"><div class="row between small"><b>Question ${s.n} of 10</b><span class="mute">${s.n === 1 ? "Start here" : ""}</span></div><div class="bar"><span style="width:${(s.n - 1) * 10}%"></span></div></div>`, cta: "Next", foot: '<p class="small mute">You will see your results after question 10.</p>', done: async (c) => step(await api("POST", "/scan", { choice: c, n: s.n })) });
  };
  step(await api("GET", "/scan"));
}
async function heroDate(me, cta) {
  const box = $("#goal"); let date = me.date || me.exams[0] || "";
  box.innerHTML = `<div class="stack s"><h2 id="dl">When is your SAT?</h2><div class="chips" role="group" aria-labelledby="dl">${me.exams.slice(0, 4).map((d) => `<button type="button" class="chip" data-d="${d}">${day(d)}</button>`).join("")}</div><label class="f other">Another date<input type="date" value="${esc(date)}"></label></div><p class="err" role="alert"></p><div class="row">${cta("Find what to study first")}</div>${FREE}<div id="cal" aria-live="polite"></div>`;
  const inp = $("input", box), upd = () => {
    const n = date ? daysLeft(date) : 0; $$("[data-d]", box).forEach((b) => b.setAttribute("aria-pressed", b.dataset.d === date)); $(".err", box).textContent = "";
    if (!(n > 0 && n < 800)) { $("#cal").innerHTML = '<p class="note">Choose a date in the future, or skip this and start with the questions.</p>'; return; }
    const t = dayTypes(n), c = (k) => t.filter((x) => x === k).length, L = c("learn"), show = t.slice(0, 140);
    $("#cal").innerHTML = `<div class="stack"><p class="days"><b>${n}</b> ${n === 1 ? "day" : "days"} to ${day(date)}</p><div class="cal" role="img" aria-label="${L} lesson days, ${c("test")} practice test days, ${c("review")} review days">${show.map((k) => `<i class="${k}"></i>`).join("")}</div>${n > 140 ? `<p class="small mute">Showing the first 140 of ${n} days.</p>` : ""}<div class="legend"><span><i class="k learn"></i>Lesson <b>${L}</b></span><span><i class="k test"></i>Practice test <b>${c("test")}</b></span><span><i class="k review"></i>Review <b>${c("review")}</b></span></div><p>${L >= 66 ? "At one lesson a day, there is room for all 66 concepts." : `At one lesson a day, there is room for ${L} of 66 concepts. That is why the order matters.`}</p></div>`;
  };
  $$("[data-d]", box).forEach((b) => { b.onclick = () => { date = b.dataset.d; inp.value = date; upd(); }; }); inp.oninput = () => { date = inp.value; upd(); }; upd();
  if (!me.onboarded) $$("[data-cta]").forEach((a) => { a.onclick = async (e) => { if (e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); e.stopPropagation(); try { if (date && daysLeft(date) > 0 && daysLeft(date) < 800) await api("POST", "/goal", { date }); go("/scan"); } catch (x) { $(".err", box).textContent = x.message; } }; });
}
async function heroExample() {
  const E = await api("GET", "/example"), box = $("#ex"); let k = 0;
  const draw = () => {
    const x = E[k], root = x.steps.filter((s) => !s.ok).slice(-1)[0];
    box.innerHTML = `<div class="stack s"><p class="small" id="exl">Example, not a real student. The missed question was about:</p><div class="chips" role="group" aria-labelledby="exl">${E.map((e, i) => `<button type="button" class="chip" data-e="${i}" aria-pressed="${i === k}">${esc(e.label)}</button>`).join("")}</div><ol class="chain">${x.steps.map((s, i) => `<li class="${s.ok ? "ok" : s === root ? "root" : "miss"}"><div><b>${esc(s.name)}</b><span>${s.ok ? "Right. The gap is not here." : s === root ? "Missed. Fix this first." : i === 0 ? "Missed. We check what it needs." : "Missed too. One level down."}</span>${i === 0 ? `<span class="q">${fmt(x.q)}</span>` : ""}</div></li>`).join("")}</ol></div>`;
    $$("[data-e]", box).forEach((b) => { b.onclick = () => { k = +b.dataset.e; draw(); $(`[data-e="${k}"]`, box).focus(); }; });
  }; draw();
}
/* direct links to every screen with a sample student (local build) */
async function demo(stage) { const r = await api("POST", "/demo", { stage }); token = r.token; store.set("mvp_token", token); store.set("mvp_demo", "1"); go(r.url, true); }

/* ---------- account ---------- */
async function signup() {
  const me = await api("GET", "/me"); if (me.email) return go(me.onboarded ? stepUrl(me.next) : "/onboarding", true);
  track("signup_view");
  shell(`<div class="stack"><h1>Save your map</h1><p>${me.scan.done ? `Your ${plural(me.scan.done, "answer")} will be saved. You continue from question ${me.scan.done + 1}.` : "Create a free account to keep your results."}</p>
    <form class="stack" id="f" novalidate><label class="f">Email<input type="email" name="email" autocomplete="email" required></label><label class="tick"><input type="checkbox" name="age"><span>I'm 13 or older</span></label><button class="btn wide" type="submit">Save my map</button><p class="err" role="alert"></p></form><p class="small mute">No password and no card. Already have an account? <a href="/login">Sign in</a></p></div>`, { nav: false, w: "slim" });
  form("#f", async (f) => linkScreen((await api("POST", "/signup", { email: f.email.value, age: f.age.checked })).link));
}
const linkScreen = (link) => shell(`<div class="stack"><h1>Check your email</h1><p>The product will send a sign-in link here.</p><div class="note"><b>Test build:</b> no email is sent. Use this button instead.</div><a class="btn" href="${esc(link)}">Open the sign-in link</a></div>`, { nav: false, w: "slim" });
async function login() {
  shell(`<div class="stack"><h1>Sign in</h1><form class="stack" id="f" novalidate><label class="f">Email<input type="email" name="email" autocomplete="email" required></label><button class="btn wide" type="submit">Get a sign-in link</button><p class="err" role="alert"></p></form><p class="small mute">New here? <a href="/">Start with the free questions</a></p></div>`, { nav: false, w: "slim" });
  form("#f", async (f) => linkScreen((await api("POST", "/login", { email: f.email.value })).link));
}
async function auth(k) { const r = await api("POST", "/auth", { k }); token = r.token; store.set("mvp_demo", null); store.set("mvp_token", token); go(r.onboarded ? stepUrl(r.next) : "/onboarding", true); }
async function onboarding() {
  const me = await api("GET", "/me"); if (!me.email) return go("/signup", true); let date = me.date || null;
  shell(`<form class="stack l" id="f" novalidate><div class="stack s"><h1>When is your SAT?</h1><p class="mute">Your date sets how many lessons a day you need.</p></div>
    <div class="stack s"><div class="chips">${me.exams.slice(0, 4).map((d) => `<button type="button" class="chip" data-d="${d}" aria-pressed="${d === date}">${day(d)}</button>`).join("")}<button type="button" class="chip" data-d="" aria-pressed="false">Not decided yet</button></div><label class="f">Another date<input type="date" name="date" value="${esc(date || "")}"></label></div>
    <div class="two" style="gap:20px"><label class="f">Math score you want<input type="number" name="target" inputmode="numeric" placeholder="700" value="${esc(me.target)}"><small>200 to 800. Leave empty if unsure.</small></label><label class="f">Your last Math score<input type="number" name="score" inputmode="numeric" placeholder="580" value="${esc(me.score)}"><small>From an SAT or a practice test.</small></label></div>
    <label class="f">First name<input type="text" name="name" autocomplete="given-name" maxlength="40" value="${esc(me.name)}"></label><div class="stack s"><button class="btn wide" type="submit">${me.onboarded ? "Save" : `Continue to question ${me.scan.done + 1}`}</button><p class="err" role="alert"></p></div></form>`, { nav: me.onboarded, w: "narrow" });
  const inp = $("[name=date]"), chips = $$("[data-d]"), mark = () => chips.forEach((x) => x.setAttribute("aria-pressed", x.dataset.d === inp.value && (x.dataset.d !== "" || x.dataset.on === "1")));
  chips.forEach((c) => { c.onclick = () => { inp.value = c.dataset.d; chips.forEach((x) => { x.dataset.on = x === c ? "1" : ""; }); mark(); }; }); inp.oninput = () => { chips.forEach((x) => { x.dataset.on = ""; }); mark(); };
  form("#f", async (f) => { const r = await api("POST", "/onboarding", { name: f.name.value || $("[name=name]").value, date: inp.value, target: f.target.value || $("[name=target]").value, score: $("[name=score]").value }); go(me.onboarded ? "/study" : stepUrl(r.next)); });
}

/* ---------- scan and result ---------- */
async function scan() {
  const step = (s) => {
    if (s.done) return go("/result", true); if (s.gate) return go("/" + s.gate, true);
    if (!$("#sq")) shell(`<h1 class="small mute" style="letter-spacing:0">Free diagnostic</h1><div class="side" style="margin-top:14px"><div id="sq"></div><aside class="stack" id="sm"></aside></div>`, { nav: false });
    $("#sm").innerHTML = `<h3>Your map</h3>${mini(s.map)}${legend(s.map.count)}`;
    const hint = { drill: "Checking what comes before it.", confirm: "Same idea, new numbers, to rule out a slip.", spread: "Checking a new area.", start: "" }[s.why];
    ask($("#sq"), s.item, { head: `<div class="stack s"><div class="row between small"><b>Question ${s.n} of ${s.of}</b><span class="mute">${hint}</span></div><div class="bar"><span style="width:${(s.n - 1) * 10}%"></span></div></div>`, cta: s.n === s.of ? "Finish" : "Next", done: async (c) => { step(await api("POST", "/scan", { choice: c, n: s.n })); window.scrollTo(0, 0); } });
  };
  step(await api("GET", "/scan"));
}
async function result() {
  const r = await api("GET", "/result"); track("result_view");
  shell(`<div class="stack l"><div class="stack"><p class="mute">You got ${r.right} of ${r.of} right.</p><h1>${r.isGap ? `Fix this first: ${esc(r.name)}` : "No gap found in 10 questions"}</h1>
    <p class="lead">${r.isGap ? (r.blocks.length ? `${plural(r.blocks.length, "other concept")} on your map need${r.blocks.length === 1 ? "s" : ""} it${r.blocks.length > 2 ? `, including ${r.blocks.slice(0, 3).map(esc).join(", ")}` : `: ${r.blocks.map(esc).join(", ")}`}.` : "Nothing else on your map depends on it, so it is a quick win.") : `That is a good sign. The next useful step is ${esc(r.name)}, which we haven't confirmed yet.`}</p>
    <div class="row"><a class="btn" href="/lesson/${r.c}">Start the free lesson</a></div></div>
    <div class="stack"><h2>Your map</h2>${mini(r.map)}${legend(r.map.count)}<p class="small mute">“Confirmed” and “Gap” come from your answers. “Probably known” and “At risk” are estimates from how the concepts connect.</p></div>
    <div class="stack s"><h2>Your 10 answers</h2><ul class="list">${r.log.map((a) => `<li><span>${esc(a.name)}</span><span class="st ${a.ok ? "known" : "gap"}">${a.ok ? "Right" : a.idk ? "Didn't know" : "Missed"}</span></li>`).join("")}</ul></div></div>`, { w: "narrow" });
}

/* ---------- lesson and check ---------- */
async function lesson(c) {
  let L; try { L = await api("GET", "/lesson/" + c); } catch (e) { if (e.code === 402) return go("/plans", true); throw e; }
  const weak = L.pre.filter((p) => p.s === "gap");
  shell(`<div class="stack l"><div class="stack s"><p class="mute">${esc(L.dom)}</p><h1>${esc(L.name)}</h1></div>
    ${L.tries >= 2 && !L.passed ? `<div class="note"><b>Let's try it another way.</b> ${weak.length ? `This concept builds on ${weak.map((p) => esc(p.name)).join(" and ")}, which is also a gap.` : "Here are more worked examples. Cover the answer and solve each one first."}</div>` : ""}
    <p class="lead">${fmt(L.idea)}</p>
    ${L.examples.map((x, i) => `<div class="card stack s"><h3>${L.examples.length > 1 ? "Example " + (i + 1) : "Worked example"}</h3><p class="q">${fmt(x.q)}</p>${table(x.table)}<p>${fmt(x.why)}</p><p><b>Answer: ${fmt(x.a)}</b></p></div>`).join("")}
    <div class="note bad"><b>Common mistake:</b> ${fmt(L.trap)}</div>
    <div class="stack s"><h2>${L.passed ? "Practice again" : "Check yourself"}</h2><p>3 new questions. ${L.passed ? "This gap is already closed." : "Get 2 right to close it on your map."}</p><div class="row"><a class="btn" href="/check/${c}">Start 3 questions</a><a class="btn sec" href="/study">Later</a></div></div>
    ${L.unlocks.length ? `<p class="small mute">Needed for: ${L.unlocks.map(esc).join(", ")}.</p>` : ""}</div>`, { w: "narrow" });
}
async function check(c) {
  let s; try { s = await api("POST", `/check/${c}/start`); } catch (e) { if (e.code === 409) return go("/lesson/" + c, true); if (e.code === 402) return go("/plans", true); throw e; }
  shell(`<h1 class="small mute" style="letter-spacing:0">${esc(s.name)}: 3 questions</h1><div id="cq" style="margin-top:14px"></div>`, { w: "narrow" }); const el = $("#cq");
  const step = (item, i) => ask(el, item, { head: `<div class="stack s"><b class="small">Question ${i + 1} of 3</b><div class="bar"><span style="width:${i / 3 * 100}%"></span></div></div>`, done: async (pick) => {
    const r = await api("POST", `/check/${c}/answer`, { choice: pick, i });
    el.innerHTML = `<div class="stack"><div class="stack s"><b class="small">Question ${i + 1} of 3</b><div class="bar"><span style="width:${(i + 1) / 3 * 100}%"></span></div></div><p class="q">${fmt(item.q)}</p>${table(item.table)}${optsHtml(item.o, pick, r)}${solution(r)}<div class="row"><button class="btn" id="nx">${r.done ? "See the result" : "Next question"}</button></div></div>`;
    $("#nx").focus(); $("#nx").onclick = () => (r.done ? end(r) : step(r.item, i + 1));
  } });
  const end = (r) => {
    const paywall = r.next.type === "paywall", nm = esc(r.next.name || "");
    shell(r.passed ? `<div class="stack l win"><div class="stack"><h1>${r.was === "gap" ? "Gap closed" : "Confirmed"}: ${esc(s.name)}</h1><p class="lead">You got ${r.right} of 3 right.${r.freed > 0 ? ` ${plural(r.freed, "concept")} that depended on it ${r.freed === 1 ? "is" : "are"} no longer at risk and can be checked next.` : ""}</p></div>${legend(r.count)}${r.next.name ? `<p>Next on your list: <b>${nm}</b>.</p>` : ""}<div class="row"><a class="btn" href="${stepUrl(r.next)}">${paywall ? "See my plan and prices" : r.next.type === "lesson" ? "Start the next lesson" : "Continue"}</a><a class="btn sec" href="/study">Back to Study</a></div></div>`
      : `<div class="stack"><h1>Not closed yet</h1><p class="lead">You got ${r.right} of 3 right and need 2. The lesson now shows ${r.next.c === c ? "another worked example" : "more examples"}, and the next 3 questions will have new numbers.</p><div class="row"><a class="btn" href="/lesson/${c}">Back to the lesson</a><a class="btn sec" href="/study">Later</a></div></div>`, { w: "narrow" });
  };
  step(s.item, s.i);
}

/* ---------- study ---------- */
const guard = async () => { const me = await api("GET", "/me"); if (!me.email) { go(me.scan.done >= 3 ? "/signup" : "/", true); return null; } if (!me.onboarded) { go("/onboarding", true); return null; } if (me.scan.done < me.scan.of) { go("/scan", true); return null; } return me; };
async function study() {
  const me = await guard(); if (!me) return; const n = me.next;
  const now = { lesson: [`${n.state && n.state !== "gap" ? "Check next" : "Learn next"}: ${esc(n.name)}`, "One short lesson, then 3 questions.", "Open the lesson"], paywall: [`Next: ${esc(n.name)}`, "Your first gap is closed. Full access opens the rest of your plan.", "See my plan and prices"], test: ["Every concept is confirmed", "Keep it fresh with a practice test.", "Open tests"] }[n.type];
  shell(`<div class="stack l"><div class="side"><div class="stack"><p class="mute">Hi, ${esc(me.name)}</p><h1>${now[0]}</h1><p class="lead">${now[1]}</p><div class="row"><a class="btn" href="${stepUrl(n)}">${now[2]}</a>${me.due ? `<a class="btn sec" href="/review">Review ${plural(me.due, "mistake")}</a>` : ""}</div></div>
    <div class="stats"><div><span class="big">${me.days === null ? "Not set" : me.days}</span><span class="small mute">${me.days === null ? '<a href="/onboarding">Add your SAT date</a>' : "days to your SAT"}</span></div><div><span class="big">${me.closed.length}</span><span class="small mute">${me.closed.length === 1 ? "concept" : "concepts"} closed</span></div><div><span class="big">${me.streak}</span><span class="small mute">${me.streak === 1 ? "day" : "days"} in a row</span></div></div></div>
    <div class="stack"><div class="row between"><h2>Your map</h2><a href="/map">Open the full map</a></div>${mini(me.map)}${legend(me.map.count)}</div>
    ${me.closed.length ? `<div class="stack s"><h2>Closed</h2><ul class="list">${me.closed.slice(-5).reverse().map((c) => `<li><span>${esc(c.name)}</span><span class="st">${when(c.t)}</span></li>`).join("")}</ul></div>` : ""}</div>`);
}
/* ---------- dashboards ---------- */
const DAYTYPE = { test: "Practice test", review: "Review your mistakes", practice: "Open practice", learn: "" };
const wd = (d, o) => day(d, o || { weekday: "short" }), shortDay = (d) => day(d, { month: "short", day: "numeric" });
function activityChart(a, who) {
  const max = Math.max(1, ...a.map((d) => d.n)), peak = a.findIndex((d) => d.n === max);
  return `<div class="act" role="group" aria-label="Questions answered per day, last 14 days">${a.map((d, i) => `<div class="col" tabindex="0" aria-label="${shortDay(d.date)}: ${plural(d.n, "question")}"><span class="tip" aria-hidden="true">${shortDay(d.date)}: ${plural(d.n, "question")}</span><span class="v">${i === peak && d.n ? d.n : ""}</span><i style="height:${d.n ? Math.max(5, Math.round(d.n / max * 112)) : 0}px"></i><span class="x">${i === 13 ? "Today" : i % 2 ? day(d.date, { day: "numeric" }) : ""}</span></div>`).join("")}</div><p class="small mute">Questions ${who} answered each day. An empty column is a day off.</p>`;
}
const testRows = (T) => `<ul class="tests">${T.slice(-5).map((t) => `<li><span>${t.id ? `<a href="/tests/${esc(t.id)}">${when(t.t)}</a>` : when(t.t)}</span><span class="bar"><span style="width:${Math.round(t.right / t.of * 100)}%"></span></span><b>${t.right} of ${t.of}</b></li>`).join("")}</ul>`;
const stackBar = (c) => { const n = Object.values(c).reduce((a, b) => a + b, 0); return `<div class="sb" role="img" aria-label="${Object.keys(STATE).map((s) => c[s] + " " + STATE[s].toLowerCase()).join(", ")}">${Object.keys(STATE).filter((s) => c[s]).map((s) => `<i class="cell ${s}" style="flex:${c[s] / n}" title="${STATE[s]}: ${c[s]}"></i>`).join("")}</div>`; };
async function dashboard() {
  const me = await guard(); if (!me) return; const d = await api("GET", "/dash"), n = d.next, week = d.plan.weeks[0] || [], rest = d.plan.weeks.slice(1);
  const head = { lesson: [esc(n.name), "One lesson, then 3 questions.", "Start the lesson"], paywall: [esc(n.name), "Your first gap is closed. Full access opens the next lesson.", "See my plan and prices"], test: ["Practice test", "Every topic is confirmed. Keep it fresh.", "Open tests"] }[n.type];
  const units = (w) => { const m = {}; w.forEach((x) => x.items.forEach((i) => { m[i.unit] = (m[i.unit] || 0) + 1; })); return Object.entries(m); };
  const weekRow = (w, i) => `<li><span class="wk"><b>Week ${i + 2}</b><span class="small mute">${shortDay(w[0].date)} to ${shortDay(w[w.length - 1].date)}</span></span><span class="wu">${units(w).map(([u, k]) => `<span>${esc(u)} <b>${k}</b></span>`).join("") || "<span>Open practice</span>"}</span><span class="small mute">${[w.some((x) => x.type === "test") ? "Practice test" : "", w.some((x) => x.type === "review") ? "Review" : ""].filter(Boolean).join(", ")}</span></li>`;
  shell(`<div class="dash">
    <section class="today"><div class="stack s"><p>Today${d.name ? ", " + esc(d.name) : ""}</p><h1>${head[0]}</h1><p class="lead">${head[1]}</p><div class="row"><a class="btn" href="${stepUrl(n)}">${head[2]}</a>${d.due ? `<a class="btn ghost" href="/review">Review ${plural(d.due, "mistake")}</a>` : ""}</div></div>
      <div class="count"><span class="hugen">${d.days === null ? "–" : Math.max(0, d.days)}</span><span>${d.days === null ? '<a href="/onboarding">Add your SAT date</a>' : `days to ${day(d.date)}`}</span><div class="bar" role="img" aria-label="${d.count.known} of ${d.total} topics confirmed"><span style="width:${d.count.known / d.total * 100}%"></span></div><span class="small">${d.count.known} of ${d.total} topics confirmed</span></div></section>
    <section class="stack"><div class="row between"><h2>This week</h2><a href="/plan">Open the day-by-day plan</a></div>${week.length ? `<ol class="week">${week.map((x, i) => `<li class="${x.type}${i ? "" : " now"}"><span class="dn"><b>${i ? wd(x.date) : "Today"}</b> ${day(x.date, { day: "numeric" })}</span>${x.items.length ? x.items.map((c) => `<button class="link" data-t="${c.id}">${esc(c.name)}</button>`).join("") : `<span>${DAYTYPE[x.type]}</span>`}</li>`).join("")}</ol>` : "<p>Your test date is today or has passed. <a href=\"/onboarding\">Change it</a> to build a new plan.</p>"}</section>
    <section class="stack"><div class="stack s"><h2>Topics</h2><p>Select a topic to see its skills, where the gap starts and what it opens next.</p>${legend(d.count)}</div>
      <div class="dig"><div class="domains">${d.domains.map((D) => `<div class="dom"><div class="dh"><h3>${esc(D.name)}</h3><span class="small mute">${D.share ? `about ${D.share}% of the Math section` : "needed everywhere"}</span></div>${D.units.map((u) => `<div class="unit"><span>${esc(u.name)}</span><div class="cells">${u.cells.map((c) => `<button class="cell ${c.s}" data-t="${c.id}" aria-pressed="false" aria-label="${esc(c.name)}: ${STATE[c.s]}" title="${esc(c.name)}"></button>`).join("")}</div></div>`).join("")}</div>`).join("")}</div><aside class="card" id="topic" aria-live="polite"></aside></div></section>
    <div class="pair"><section class="stack s"><h2>Last 14 days</h2><p>You studied on <b>${plural(d.active, "day")}</b>, answered <b>${plural(d.asked, "question")}</b> and closed <b>${plural(d.closed14, "topic")}</b>.</p>${activityChart(d.activity, "you")}</section>
    <section class="stack s"><h2>Practice tests</h2>${d.tests.length ? testRows(d.tests) + '<p class="small mute">Questions right in each test. This is not an SAT score.</p>' : '<p>No tests yet. Your first one shows which topics hold up under time.</p><p><a href="/tests">Open tests</a></p>'}</section></div>
    ${rest.length ? `<section class="stack s"><h2>Plan to ${d.date ? shortDay(d.date) : "week 12"}</h2><p>${d.plan.fits ? `${plural(d.plan.total, "topic")} left to learn or check. Everything fits.` : `${d.plan.left} of ${plural(d.plan.total, "topic")} do not fit before your test. The most useful ones come first.`} The plan changes after every answer.</p><ul class="weeks">${rest.slice(0, 5).map(weekRow).join("")}</ul>${rest.length > 5 ? `<details><summary>Show ${plural(rest.length - 5, "more week")}</summary><ul class="weeks">${rest.slice(5).map((w, i) => weekRow(w, i + 5)).join("")}</ul></details>` : ""}</section>` : ""}</div>`);
  let turn = 0;
  const pick = async (c, move) => {
    const my = ++turn, t = await api("GET", "/topic/" + c), box = $("#topic"); if (!box || my !== turn) return; $$(".domains [data-t]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.t === c));
    const start = t.chain[t.chain.length - 1];
    box.innerHTML = `<div class="stack"><div><p class="small mute">${esc(t.unit)}</p><h3>${esc(t.name)}</h3><p class="st ${t.s}">${STATE[t.s]}${t.of ? `, ${t.right} of ${t.of} right` : ""}${t.last ? `, last on ${when(t.last)}` : ""}</p></div>
      <div><h4>What it covers</h4><ul>${t.skills.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div>
      ${t.chain.length > 1 ? `<div><h4>Where to dig</h4><ol class="path">${t.chain.map((x) => `<li class="${x.s}"><button class="link" data-g="${x.id}">${esc(x.name)}</button></li>`).join("")}</ol><p class="small">Start with ${esc(start.name)}: the topics above need it.</p></div>` : t.pre.length ? `<div><h4>Builds on</h4><p>${t.pre.map((x) => `<button class="link" data-g="${x.id}">${esc(x.name)}</button>`).join(", ")}</p></div>` : ""}
      ${t.opens.length ? `<div><h4>Opens next</h4><p>${t.opens.map((x) => `<button class="link" data-g="${x.id}">${esc(x.name)}</button>`).join(", ")}</p></div>` : ""}
      <a class="btn" href="${t.open ? "/lesson/" + t.id : "/plans"}">${t.open ? (t.closed || t.s === "known" ? "Practice again" : "Open the lesson") : "See prices"}</a></div>`;
    $$("[data-g]", box).forEach((b) => { b.onclick = () => pick(b.dataset.g); }); if (move) box.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "nearest" });
  };
  $$(".dash [data-t]").forEach((b) => { b.onclick = () => pick(b.dataset.t, true).catch((e) => { $("#topic").textContent = e.message; }); });
  await pick(n.c || "a1");
}
const TIP = {
  date: () => "Agree on a test date together. The plan is built back from it.",
  register: (t) => `Check that SAT registration for ${day(t.date)} is done.`,
  explain: (t, nm) => `Ask ${nm} to explain “${esc(t.name)}” to you in two minutes. You don't need to know the math.`,
  test: (t) => `Keep 35 quiet minutes free on ${day(t.date, { weekday: "long", month: "long", day: "numeric" })} for a practice test.`,
  pause: () => "There was no practice in the last three days. Ask what would make one short lesson easier to start.",
};
function parentDash(r, nm) {
  const d = r.dash;
  return `<div class="pair"><section class="stack s"><h2>Study days</h2>${activityChart(d.activity, nm)}</section><section class="stack s"><h2>How you can help this week</h2><ul class="help">${d.tips.map((t) => `<li>${TIP[t.k](t, nm)}</li>`).join("") || "<li>Nothing is needed right now.</li>"}</ul></section></div>
    <section class="stack"><div class="stack s"><h2>Progress by subject</h2>${legend(d.count)}</div><div class="subj">${d.domains.map((x) => `<div><span><b>${esc(x.name)}</b><span class="small mute">${x.share ? `about ${x.share}% of the Math section` : "needed everywhere"}</span></span>${stackBar(x.count)}<span class="small">${x.count.known} of ${Object.values(x.count).reduce((a, b) => a + b, 0)} confirmed</span></div>`).join("")}</div></section>
    <div class="pair"><section class="stack s"><h2>Needs time now</h2>${d.focus.length ? `<ul class="focus">${d.focus.map((x) => `<li><b>${esc(x.name)}</b><span class="small mute">${esc(x.unit)}. Starts with: ${esc(x.skill.charAt(0).toLowerCase() + x.skill.slice(1))}.${x.opens ? ` ${plural(x.opens, "later topic")} ${x.opens === 1 ? "needs" : "need"} it.` : ""}</span></li>`).join("")}</ul>` : "<p>No confirmed gaps at the moment.</p>"}</section>
    <section class="stack s"><h2>This week's plan</h2>${d.week.length ? `<ul class="list">${d.week.map((x, i) => `<li><span><b>${i ? day(x.date, { weekday: "long" }) : "Today"}</b></span><span class="ta">${x.items.length ? x.items.map(esc).join(", ") : DAYTYPE[x.type]}</span></li>`).join("")}</ul>` : "<p>No plan: the test date has passed.</p>"}</section></div>
    ${d.tests.length ? `<section class="stack s"><h2>Practice tests</h2>${testRows(d.tests)}<p class="small mute">Questions right in each test. This is not an SAT score.</p></section>` : ""}`;
}
async function map() {
  const me = await guard(); if (!me) return; const m = me.map;
  shell(`<div class="stack l"><div class="stack s"><h1>Your map</h1><p class="mute">66 SAT Math concepts. Select one to see where you stand.</p></div>${legend(m.count)}<div class="map">${doms(m).map(([n, cs]) => `<div><h4>${esc(n)}</h4><div class="cells">${cs.map((c) => `<button class="cell ${c.s}" data-c="${c.id}" aria-pressed="false" aria-label="${esc(c.name)}: ${STATE[c.s]}" title="${esc(c.name)}"></button>`).join("")}</div></div>`).join("")}</div><div id="d" class="card" aria-live="polite"><p class="mute">No concept selected.</p></div></div>`);
  $$("[data-c]").forEach((b) => { b.onclick = () => { $$("[data-c]").forEach((x) => x.setAttribute("aria-pressed", x === b)); const c = m.cells.find((x) => x.id === b.dataset.c); $("#d").innerHTML = `<div class="row between"><div><h3>${esc(c.name)}</h3><p class="st ${c.s}">${STATE[c.s]}</p></div><a class="btn sec" href="/lesson/${c.id}">Open the lesson</a></div>`; }; });
}
async function plan() {
  const me = await guard(); if (!me) return; const p = await api("GET", "/plan");
  const T = { test: ["Practice test", "Two modules, about 32 minutes"], review: ["Review", "Go over your mistakes"], practice: ["Open practice", "Repeat any concept"] };
  shell(`<div class="stack l"><div class="stack"><h1>${me.days === null ? "Your plan" : `${plural(me.days, "day")} to your SAT`}</h1><p class="lead">${p.horizon === 0 ? "Your test date is today or has passed. Change it to build a new plan." : p.fits ? `${plural(p.total, "concept")} to learn or check, ${p.perDay === 1 ? "one" : "up to " + p.perDay} a day. Everything fits before ${me.date ? day(me.date) : "the end of 12 weeks"}.` : `Not everything fits before your test. These are the ${p.total - p.left} most useful concepts of ${p.total}, ${p.perDay} a day.`}</p><p class="small"><a href="/onboarding">Change my date or target</a></p>${p.paid ? "" : `<div class="note row between"><span><b>This is your plan.</b> Full access opens the lessons in it.</span><a class="btn" href="/plans">See prices</a></div>`}</div>
    <ul class="list">${p.days.map((d, i) => `<li><span><b>${i === 0 ? "Today" : day(d.date, { weekday: "short", month: "short", day: "numeric" })}</b><br>${d.type === "learn" ? d.items.map((x) => (d.locked ? esc(x.name) : `<a href="/lesson/${x.id}">${esc(x.name)}</a>`)).join("<br>") : T[d.type][0]}</span><span class="st ${d.type === "learn" ? d.items[0].state : ""}">${d.type === "learn" ? STATE[d.items[0].state] : T[d.type][1]}</span></li>`).join("")}</ul>${p.horizon > 21 ? `<p class="small mute">Showing the first 21 of ${p.horizon} days. The plan updates after every answer.</p>` : ""}</div>`, { w: "narrow" });
}
async function review() {
  const me = await guard(); if (!me) return; const r = await api("GET", "/mistakes"), q = r.due.slice(); let n = 0; const total = q.length;
  const later = `${r.later.length ? `<div class="stack s"><h2>Coming up</h2><ul class="list">${r.later.map((x) => `<li><span>${esc(x.name)}</span><span class="st">${when(x.due)}</span></li>`).join("")}</ul></div>` : ""}`;
  const step = () => {
    if (!q.length) return shell(`<div class="stack l"><div class="stack"><h1>${n ? "Review done" : "Nothing to review today"}</h1><p class="lead">Questions you miss come back after 1, 3 and 7 days with new numbers.</p><div class="row"><a class="btn" href="/study">Back to Study</a></div></div>${n ? "" : later}</div>`, { w: "narrow" });
    const m = q[0]; if (!$("#rq")) shell('<h1 class="small mute" style="letter-spacing:0">Review your mistakes</h1><div id="rq" style="margin-top:14px"></div>', { w: "narrow" }); const el = $("#rq");
    ask(el, m.item, { head: `<div class="row between small"><b>${esc(m.item.concept)}</b><span class="mute">${n + 1} of ${total}</span></div>`, done: async (c) => { const a = await api("POST", "/mistakes", { id: m.id, choice: c }); n++; q.shift(); el.innerHTML = `<div class="stack"><p class="q">${fmt(m.item.q)}</p>${table(m.item.table)}${optsHtml(m.item.o, c, a)}${solution(a)}<div class="row"><button class="btn" id="nx">${q.length ? "Next question" : "Finish"}</button></div></div>`; $("#nx").focus(); $("#nx").onclick = step; } });
  };
  step();
}

/* ---------- practice tests ---------- */
async function tests() {
  const me = await guard(); if (!me) return; const t = await api("GET", "/test");
  shell(`<div class="stack l"><div class="stack"><h1>Adaptive practice tests</h1><p class="lead">Two Math modules, like the digital SAT. How you do in the first decides whether the second is harder or easier.</p>${!me.paid ? `<div class="note row between"><span>Practice tests are part of full access.</span><a class="btn" href="/plans">See prices</a></div>` : !t.none ? `<div class="row"><a class="btn" href="/tests/run">Continue module ${t.mod}</a></div>` : `<div class="row"><button class="btn" data-len="10">Short test: 20 questions, 32 min</button><button class="btn sec" data-len="22">Full length: 44 questions, 70 min</button></div>`}<p class="err" role="alert"></p><p class="small mute">These are original questions, not official ones. We show what you got right, not an SAT score.</p></div>
    ${me.tests.length ? `<div class="stack s"><h2>Your results</h2><ul class="list">${me.tests.slice().reverse().map((x) => `<li><a href="/tests/${esc(x.id)}">${when(x.t)}: ${x.right} of ${x.of}</a><span class="st">${x.lvl === "hard" ? "Harder" : "Easier"} second module</span></li>`).join("")}</ul></div>` : ""}</div>`, { w: "narrow" });
  $$("[data-len]").forEach((b) => { b.onclick = async () => { b.disabled = true; try { await api("POST", "/test/start", { len: +b.dataset.len }); go("/tests/run"); } catch (e) { b.disabled = false; $(".err").textContent = e.message; } }; });
}
async function testRun() {
  let t = await api("GET", "/test"); if (t.none) return go(t.last ? "/tests/" + t.last : "/tests", true);
  let i = 0, end = Date.now() + t.left * 1000, confirm = false, sending = false;
  const left = () => Math.max(0, Math.round((end - Date.now()) / 1000)), mmss = (s) => Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
  const submit = async () => { if (sending) return; sending = true; try { const r = await api("POST", "/test/submit", { mod: t.mod }); if (r.end) return go("/tests/" + r.id, true); t = r; i = 0; end = Date.now() + t.left * 1000; confirm = false; sending = false; draw(); window.scrollTo(0, 0); } catch (e) { sending = false; if (e.code === 404) return go("/tests", true); const x = $(".err"); if (x) x.textContent = e.message; } };
  const draw = () => {
    const q = t.items[i], blank = t.picked.filter((x) => x === null).length;
    shell(`<div class="stack"><div class="row between"><h1 style="font-size:20px">Module ${t.mod} of 2</h1><b id="clock" role="timer">${mmss(left())}</b></div><div class="nums">${t.items.map((_, k) => `<button data-n="${k}" class="${t.picked[k] !== null ? "on" : ""}" ${k === i ? 'aria-current="true"' : ""} aria-label="Question ${k + 1}${t.picked[k] !== null ? ", answered" : ""}">${k + 1}</button>`).join("")}</div>
      <p class="q">${fmt(q.q)}</p>${table(q.table)}${optsHtml(q.o, t.picked[i])}<p class="err" role="alert"></p>
      ${confirm ? `<div class="note stack s"><b>Finish module ${t.mod}?</b><span>${blank ? `${plural(blank, "question")} without an answer. ` : ""}You can't come back to this module.</span><div class="row"><button class="btn" id="yes">Finish module</button><button class="btn sec" id="noo">Keep working</button></div></div>` : `<div class="row between"><button class="btn sec" id="pv" ${i === 0 ? "disabled" : ""}>Back</button><div class="row"><button class="link" id="fin">Finish module</button>${i < t.len - 1 ? '<button class="btn" id="nx">Next</button>' : ""}</div></div>`}</div>`, { nav: false, w: "narrow" });
    $$("[data-n]").forEach((b) => { b.onclick = () => { i = +b.dataset.n; confirm = false; draw(); }; });
    $$("[data-o]").forEach((b) => { b.onclick = async () => { const at = i, was = t.picked[at], c = +b.dataset.o; t.picked[at] = c; $$("[data-o]").forEach((x) => x.setAttribute("aria-checked", x === b)); $(`[data-n="${at}"]`).classList.add("on"); try { await api("POST", "/test/answer", { mod: t.mod, i: at, choice: c }); } catch (e) { if (e.code === 409) return testRun(); t.picked[at] = was; draw(); $(".err").textContent = e.message; } }; });
    const on = (s, f) => { const x = $(s); if (x) x.onclick = f; }; on("#pv", () => { i--; draw(); }); on("#nx", () => { i++; draw(); }); on("#fin", () => { confirm = true; draw(); }); on("#noo", () => { confirm = false; draw(); }); on("#yes", submit);
  };
  const tick = setInterval(() => { const c = $("#clock"); if (c) c.textContent = mmss(left()); if (left() === 0) submit(); }, 1000); leave = () => clearInterval(tick); draw();
}
async function testResult(id) {
  const r = await api("GET", `/test/${id}/result`), miss = r.items.filter((x) => !x.correct);
  shell(`<div class="stack l"><div class="stack"><h1>${r.right} of ${r.of} right</h1><p class="lead">Module 1: ${r.m1} of ${r.len}. Module 2 was the ${r.lvl === "hard" ? "harder" : "easier"} one: ${r.m2} of ${r.len}.</p><p class="small mute">This is not an SAT score. The official scale also depends on question difficulty.</p></div>
    <div class="tbl"><table><tr><th>Area</th><th class="n">Right</th></tr>${r.dom.map((d) => `<tr><td>${esc(d.name)}</td><td class="n">${d.right} of ${d.of}</td></tr>`).join("")}</table></div>
    <div class="stack s"><h2>${miss.length ? "What to look at" : "No misses"}</h2>${miss.map((x) => `<details><summary>${esc(x.concept)}${x.pick === null ? " (no answer)" : ""}</summary><div class="stack" style="margin-top:12px"><p class="q">${fmt(x.q)}</p>${table(x.table)}${optsHtml(x.o, x.pick, x)}<p>${fmt(x.why)}</p><a href="/lesson/${x.c}">Open the lesson</a></div></details>`).join("")}</div><div class="row"><a class="btn" href="/study">Back to Study</a></div></div>`, { w: "narrow" });
}

/* ---------- money ---------- */
const PITCH = { pass: (p, o) => [o.date ? `Until ${day(p.until)}` : `About 4 months, until ${day(p.until)}`, "One payment, no renewal"], month: () => ["30 days of access", "Cancel any time"], year: (p) => [`Until ${day(p.until)}`, "One payment, no renewal"] };
const planCards = (o, sel) => `<div class="plans" role="radiogroup" aria-label="Plans">${o.plans.map((p) => { const t = PITCH[p.id](p, o); return `<button type="button" class="plan" role="radio" data-p="${p.id}" aria-checked="${p.id === sel}"><span class="row between"><h3>${esc(p.name)}</h3></span><span class="price">$${p.price}${p.id === "month" ? '<span class="small mute" style="letter-spacing:0"> a month</span>' : ""}</span><span>${t[0]}</span><span class="small mute">${t[1]}</span>${p.id === o.def ? `<span class="tag">${o.days === null ? "Suggested" : "Fits your test date"}</span>` : ""}</button>`; }).join("")}</div>`;
const GET = `<ul><li>Every lesson and check on your map</li><li>A day-by-day plan to your test date</li><li>Adaptive practice tests with full solutions</li></ul><p class="small mute">Your map and the review of missed questions stay free.</p>`;
async function plans() {
  const me = await guard(); if (!me) return; if (me.paid) return go("/account", true); const o = await api("GET", "/plans"); track("paywall_view"); let sel = o.def;
  shell(`<div class="stack l"><div class="stack"><h1>${o.closed ? "Your first gap is closed. Here is the rest." : "Full access"}</h1><p class="lead">${o.count.gap ? `${plural(o.count.gap, "confirmed gap")} and ${o.count.risk + o.count.open} concepts to check` : `${o.count.risk + o.count.open} concepts still to check`}${o.days ? `, with ${plural(o.days, "day")} to your SAT` : ""}.${o.next ? ` Next: ${esc(o.next)}.` : ""}</p></div><div id="pc">${planCards(o, sel)}</div><div class="two"><div class="stack s"><h3>What opens</h3>${GET}</div><div class="stack s"><a class="btn wide" id="buy" href="/checkout/${sel}"></a><a class="btn sec wide" href="/share">Ask a parent to pay</a><p class="small mute">Full refund within 7 days. <a href="/study">Keep my free map</a></p></div></div></div>`);
  const upd = () => { const p = o.plans.find((x) => x.id === sel), b = $("#buy"); b.textContent = `Continue with ${p.name}, $${p.price}`; b.href = "/checkout/" + sel; $$("[data-p]").forEach((x) => x.setAttribute("aria-checked", x.dataset.p === sel)); };
  $$("[data-p]").forEach((b) => { b.onclick = () => { sel = b.dataset.p; track("plan_select", { plan: sel }); upd(); }; }); upd();
}
async function checkout(k) {
  const me = await guard(); if (!me) return; if (me.paid) return go("/account", true); const o = await api("GET", "/plans"), p = o.plans.find((x) => x.id === k); if (!p) return go("/plans", true); track("checkout_start", { plan: k }); const t = PITCH[k](p, o);
  shell(`<div class="stack"><h1>Confirm your plan</h1><ul class="list"><li><span><b>${esc(p.name)}</b><br>${t[0]}</span><b>$${p.price}</b></li><li><span>Renewal</span><span>${k === "month" ? "Monthly, cancel any time" : "None"}</span></li><li><span>Refund</span><span>Within 7 days</span></li></ul><div class="note"><b>Test mode.</b> No card is asked for and nothing is charged.</div><button class="btn wide" id="pay">Pay $${p.price} (test)</button><p class="err" role="alert"></p><a href="/plans">Choose another plan</a></div>`, { w: "slim" });
  $("#pay").onclick = async () => { $("#pay").disabled = true; try { const r = await api("POST", "/checkout", { plan: k }); thanks(r.access, r.next); } catch (e) { $("#pay").disabled = false; $(".err").textContent = e.message; } };
}
const thanks = (a, n) => shell(`<div class="stack win"><h1>Full access is open</h1><p class="lead">${esc(a.name)}, until ${day(new Date(a.until).toISOString().slice(0, 10))}.</p><div class="row"><a class="btn" href="${stepUrl(n)}">${n.type === "lesson" ? "Start: " + esc(n.name) : "Continue"}</a><a class="btn sec" href="/plan">See my plan</a></div></div>`, { w: "narrow" });
async function share() {
  const me = await guard(); if (!me) return; const url = location.origin + BASE + (await api("POST", "/parent")).link;
  shell(`<div class="stack"><h1>Share with a parent</h1><p class="lead">They will see your map, the days you studied, practice test totals, the gaps you closed and this week's plan.${me.paid ? "" : " They can also pay from that page."} They won't see single questions or answers.</p><label class="f">Link<input type="text" id="u" readonly value="${esc(url)}"></label><div class="row"><button class="btn" id="cp">Copy link</button><a class="btn sec" href="${esc(url)}">See what they see</a></div>${BASE ? '<p class="small mute">In this demo the link opens only in this browser.</p>' : ""}<p role="status" id="ok" class="small"></p></div>`, { w: "narrow" });
  $("#cp").onclick = async () => { try { await navigator.clipboard.writeText(url); $("#ok").textContent = "Link copied."; } catch (e) { $("#u").select(); $("#ok").textContent = "Press Ctrl+C to copy."; } };
}
async function account() {
  const me = await guard(); if (!me) return; const a = me.access;
  shell(`<div class="stack l"><h1>Account</h1><div class="stack s"><h2>Plan</h2><p>${me.paid ? `${esc(a.name)}, $${a.price}, paid by ${a.payer === "parent" ? "a parent" : "you"} (test). Access until ${day(new Date(a.until).toISOString().slice(0, 10))}.` : "Free: your map and your first lesson."}</p><div class="row">${me.paid ? '<button class="btn sec" id="rf">Refund this test payment</button>' : '<a class="btn" href="/plans">See prices</a>'}</div><p class="err" role="alert"></p></div>
    <div class="stack s"><h2>Goal</h2><p>${me.date ? "SAT on " + day(me.date) : "No test date"}${me.target ? `, target Math score ${me.target}` : ""}.</p><p><a href="/onboarding">Change</a></p></div><div class="stack s"><h2>Parent report</h2><p><a href="/share">Get the link</a></p></div><div><button class="btn sec" id="out">Sign out</button></div></div>`, { w: "narrow" });
  $("#out").onclick = () => { reset(); go("/"); }; const rf = $("#rf"); if (rf) rf.onclick = async () => { rf.disabled = true; try { await api("POST", "/refund"); account(); } catch (e) { rf.disabled = false; $(".err").textContent = e.message; } };
}
async function parent(k) {
  const r = await api("GET", "/p/" + k), nm = esc(r.name); let sel = r.def;
  $app.innerHTML = `${demoBar()}<header class="top"><div class="wrap">${logo}</div></header><main class="page"><div class="wrap dash pdash"><div class="stack"><p class="mute">Progress report</p><h1>${nm}: SAT Math</h1><p class="lead">${r.days ? `${plural(r.days, "day")} to the SAT on ${day(r.date)}.` : "No test date set yet."} ${r.closed.length ? `${plural(r.closed.length, "topic")} closed so far.` : "No gaps closed yet."}</p></div>
    <div class="stats"><div><span class="big">${r.dash.studied}</span><span class="small mute">study days out of the last 14</span></div><div><span class="big">${r.dash.closed14}</span><span class="small mute">${r.dash.closed14 === 1 ? "topic" : "topics"} closed in 14 days</span></div><div><span class="big">${r.dash.count.known}</span><span class="small mute">of ${r.dash.total} topics confirmed</span></div></div>
    ${parentDash(r, nm)}
    ${r.closed.length ? `<section class="stack s"><h2>Closed</h2><ul class="list">${r.closed.slice(-5).reverse().map((c) => `<li><span>${esc(c.name)}</span><span class="st">${when(c.t)}</span></li>`).join("")}</ul></section>` : ""}
    <div class="stack" id="pay">${r.paid ? `<div class="note good"><b>Full access is open</b> until ${day(new Date(r.access.until).toISOString().slice(0, 10))}.</div>` : `<h2>Open the rest of the plan</h2><p>The map and the first lesson are free. Full access adds every lesson, a day-by-day plan and practice tests. Full refund within 7 days.</p><div id="pc">${planCards(r, sel)}</div><div class="note"><b>Test mode.</b> No card is asked for and nothing is charged.</div><button class="btn" id="pb"></button><p class="err" role="alert"></p>`}</div><p class="small mute">We can't promise a score increase. This report shows what was checked and what changed.</p></div></main>`; focus();
  if (r.paid) return; const upd = () => { $("#pb").textContent = `Pay $${r.plans.find((x) => x.id === sel).price} for ${r.name} (test)`; $$("[data-p]").forEach((x) => x.setAttribute("aria-checked", x.dataset.p === sel)); };
  $$("[data-p]").forEach((b) => { b.onclick = () => { sel = b.dataset.p; upd(); }; }); upd();
  $("#pb").onclick = async () => { $("#pb").disabled = true; try { await api("POST", `/p/${k}/checkout`, { plan: sel }); parent(k); } catch (e) { $("#pb").disabled = false; $(".err").textContent = e.message; } };
}
async function outbox() {
  const L = await api("GET", "/outbox");
  shell(`<div class="stack l"><div class="stack s"><h1>Email preview</h1><p class="mute">What the product would send, by day. Nothing is sent from this build.</p></div>${L.length ? L.map((u) => `<div class="stack s"><h2>${esc(u.name || u.id)}</h2><ul class="list">${u.mail.map((m) => `<li><span><b>${esc(m.subj)}</b><br>${esc(m.body)}</span><span class="st">${esc(m.day)}, to ${esc(m.to)}</span></li>`).join("")}</ul></div>`).join("") : "<p>No accounts yet.</p>"}</div>`, { nav: false, w: "narrow" });
}
async function fresh() { reset(); go("/", true); }

/* ---------- router ---------- */
const ROUTES = [[/^\/$/, landing, 1], [/^\/lp\/([abc])$/, landing, 1], [/^\/demo\/([a-z-]+)$/, demo, 1], [/^\/signup$/, signup], [/^\/login$/, login, 1], [/^\/auth\/([\w-]+)$/, auth, 1], [/^\/onboarding$/, onboarding], [/^\/scan$/, scan], [/^\/result$/, result], [/^\/lesson\/(\w+)$/, lesson], [/^\/check\/(\w+)$/, check], [/^\/study$/, study], [/^\/dashboard$/, dashboard], [/^\/map$/, map], [/^\/plan$/, plan], [/^\/review$/, review], [/^\/tests$/, tests], [/^\/tests\/run$/, testRun], [/^\/tests\/([\w-]+)$/, testResult], [/^\/plans$/, plans], [/^\/checkout\/(\w+)$/, checkout], [/^\/share$/, share], [/^\/account$/, account], [/^\/p\/([\w-]+)$/, parent, 1], [/^\/outbox$/, outbox, 1], [/^\/fresh$/, fresh, 1]];
async function route() {
  if (leave) { leave(); leave = null; }
  const p = here(); document.title = "AceBlix: SAT Math";
  for (const [re, fn, free] of ROUTES) {
    const m = re.exec(p); if (!m) continue; if (!free && !token) return go("/", true);
    try { await fn(...m.slice(1)); if (!location.hash) window.scrollTo(0, 0); } catch (e) {
      if (e.code === 401) { reset(); return go("/", true); }
      if (e.code === 409 && /10 questions/.test(e.message)) return go("/scan", true);
      shell(`<div class="stack"><h1>This page didn't load</h1><p>${esc(e.message)}</p><div class="row"><a class="btn" href="${token ? "/study" : "/"}">Go back</a></div></div>`, { nav: false, w: "slim" });
    } return;
  }
  shell('<div class="stack"><h1>Page not found</h1><p>The link may be old or mistyped.</p><div class="row"><a class="btn" href="/">Go to the home page</a></div></div>', { nav: false, w: "slim" });
}
function go(u, replace) { history[replace ? "replaceState" : "pushState"](null, "", BASE + u); return route(); }
document.addEventListener("click", (e) => { const a = e.target.closest("a[href]"); if (!a || e.ctrlKey || e.metaKey || e.shiftKey || e.button) return; const u = new URL(a.href, location.href), p = here(u.pathname); if (u.origin !== location.origin || a.getAttribute("href").startsWith("#") || ["/admin", "/links", "/research", "/insights", "/topics"].includes(p)) return; e.preventDefault(); if (p === "/" && p === here()) return window.scrollTo(0, 0); go(p + u.search); });
window.addEventListener("popstate", () => { if (!location.hash) route(); });
route();
