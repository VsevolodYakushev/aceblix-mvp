/* Static demo for GitHub Pages. Usage: node tools/build-pages.js <empty output folder> [/base-path]
   Then publish the folder to the gh-pages branch. */
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, ".."), OUT = path.resolve(process.argv[2] || "dist"), BASE = process.argv[3] || "/aceblix-mvp";
const read = (f) => fs.readFileSync(path.join(ROOT, f), "utf8").replace(/\r\n/g, "\n");
const write = (f, s) => { const p = path.join(OUT, f); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, s); };
const swap = (s, a, b) => { if (!s.includes(a)) throw new Error("Text not found: " + a); return s.replace(a, () => b); };
if (fs.existsSync(OUT) && fs.readdirSync(OUT).length) throw new Error("Output folder is not empty: " + OUT);

const mod = (f) => `function (module, exports, require) {\n${read(f)}\n}`;
write("pages.js", `(() => {\n"use strict";\nconst BASE = ${JSON.stringify(BASE)};\nconst MODULES = { "./content.js": ${mod("content.js")}, "./engine.js": ${mod("engine.js")}, "./topics.js": ${mod("topics.js")} };\nconst SERVER = function (require, process, __dirname, Buffer, setTimeout, clearTimeout) {\n${read("server.js")}\n};\n${read("tools/pages-shim.js")}})();\n`);

const CSP = `<meta http-equiv="Content-Security-Policy" content="default-src 'self'; style-src 'self' 'unsafe-inline'">`;
const html = (f) => { const s = read("public/" + f); if (!/name="robots" content="noindex"/.test(s)) throw new Error("No noindex in " + f); return s.replace(/(href|src)="\//g, `$1="${BASE}/`).replace('<meta name="viewport"', () => CSP + '\n<meta name="viewport"').replace(/<script src="/, () => `<script src="${BASE}/pages.js"></script>\n<script src="`); };
const app = html("index.html");
/* real files give a 200 answer; every other app address falls back to 404.html, which is the same app */
const demos = Object.keys(eval("(" + /const DEMO = (\{.*?\});/.exec(read("server.js"))[1] + ")"));
for (const p of ["index", "404", "lp/a", "lp/b", "lp/c", "fresh", "login", "outbox", "signup", "onboarding", "scan", "result", "study", "dashboard", "map", "plan", "review", "tests", "plans", "share", "account", ...demos.map((d) => "demo/" + d)]) write(p + ".html", app);
write("links.html", swap(html("links.html"), "Локальная сборка. Ссылки открываются только на этом компьютере, пока работает сервер.", "Демо для команды. Письма не отправляются, деньги не списываются, ответы остаются в вашем браузере."));
for (const f of ["research", "insights", "topics"]) write(f + ".html", html(f + ".html"));
write("admin.html", swap(html("admin.html"), "Локальная сборка. Оплаты тестовые, деньги не списываются.", "Демо: здесь только визиты из этого браузера, не всех посетителей. Оплаты тестовые, деньги не списываются."));
for (const f of ["app.js", "admin.js", "team.js", "app.css", "favicon.svg"]) write(f, read("public/" + f));
if (/url\(["']?\//.test(read("public/app.css"))) throw new Error("app.css has an absolute url()");
write(".nojekyll", "");
console.log(`Built ${OUT} for ${BASE}, ${demos.length} sample pages`);
