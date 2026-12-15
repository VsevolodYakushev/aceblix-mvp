/* Writes docs/study-plan.md from topics.js and content.js: node tools/build-study-plan.js */
"use strict";
const fs = require("fs"), path = require("path"), K = require("../content.js"), U = require("../topics.js"), W = "https://vsevolodyakushev.github.io/aceblix-mvp";
const n = (c) => K.byId[c].name; let s = `# План обучения SAT Math: темы и навыки

5 разделов, ${U.units.length} блоков, ${K.concepts.length} тем, по 3 навыка в каждой. Файл собран из \`topics.js\`, правьте темы там.

- [Дашборд ученика](${W}/demo/dashboard), [дашборд родителя](${W}/demo/parent-dashboard)
- [Темы на сайте и куда копнуть дальше](${W}/topics)

Темы, навыки и связи составлены без преподавателя и требуют проверки.
`;
for (const d of Object.keys(K.domains)) { s += `\n## ${U.ru[d]} (${K.domains[d]})\n\n${U.share[d] ? `Около ${U.share[d]} % секции Math.` : "Основа для всех разделов."}\n`; for (const u of U.units.filter((x) => x.dom === d)) { s += `\n### ${u.ru}\n\n| Тема | Навыки | Нужно знать до неё |\n|---|---|---|\n`; for (const c of u.c) s += `| ${n(c)} | ${U.skills[c].join("; ")} | ${K.byId[c].pre.map(n).join(", ") || "ничего"} |\n`; } }
fs.writeFileSync(path.join(__dirname, "..", "docs", "study-plan.md"), s); console.log("docs/study-plan.md");
