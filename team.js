"use strict";
/* Team pages in Russian: competitor table (research.html) and detailed topics (topics.html). */
(() => {
  const esc = (s) => String(s === null || s === undefined ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const SEG = { A: "Бесплатные и официальные", B: "AI-платформы", C: "Курсы и банки вопросов", D: "Мобильные приложения", E: "Только Math", F: "Репетиторы и классы", G: "Сети центров", H: "Маркетплейс", I: "Для школ и репетиторов" };
  /* name, segment, price, free entry, score guarantee, parent, site. "?" = not seen on the pages we read */
  const ROWS = [
    ["Khan Academy", "A", "$0", "аккаунт", "нет", "нет", "khanacademy.org"],
    ["Bluebook (College Board)", "A", "$0", "полный официальный тест", "нет", "?", "bluebook.collegeboard.org"],
    ["Schoolhouse.world", "A", "$0", "живые занятия в группе", "нет", "?", "schoolhouse.world"],
    ["Acely", "B", "$149 в месяц, $588 за год", "аккаунт без карты", "+200, с условиями", "кабинет родителя", "acely.com"],
    ["LearnQ", "B", "$50 в месяц, $200 за год", "бесплатный тариф", "возврат, если балл ниже прогноза", "нет", "learnq.ai"],
    ["PrepScholar", "B", "$397 или $495 за курс", "пробный период с картой", "+160, с условиями", "письма по понедельникам", "prepscholar.com"],
    ["OnePrep", "B", "$420–468 за год, пасс до экзамена $119–139", "бесплатный тариф без карты", "+100, с условиями", "оплата родителем", "oneprep.com"],
    ["Crackd", "B", "$29, $49 или $99 в месяц", "один пробный тест", "нет", "нет", "crackd.it"],
    ["AlphaTest", "B", "$29.99 в месяц, $249.99 за год", "бесплатная диагностика", "+150 на годовом плане", "нет", "alphatestai.com"],
    ["PrepGraph", "B", "$19.99 или $49.99 в месяц, пасс $149 на 3 месяца", "бесплатный тариф", "?", "отчёт по понедельникам", ""],
    ["NomoExam", "B", "$4.99 в месяц", "?", "?", "?", ""],
    ["STURIO", "B", "$0, по данным сайта", "вопросы из своего PDF", "?", "?", ""],
    ["DoublePrep", "B", "?", "?", "?", "?", ""],
    ["PrepDrills", "B", "цены объявят в январе 2027", "?", "?", "?", ""],
    ["R.test", "B", "закрыт для новых аккаунтов", "нет", "?", "?", ""],
    ["Magoosh", "C", "$49 в месяц, $129 за год", "7 дней", "+100, с условиями", "нет", "magoosh.com"],
    ["UWorld", "C", "курс $299–449, вопросы $99–249", "7 дней без карты", "нет", "гайд для родителей", "collegeprep.uworld.com"],
    ["Princeton Review", "C", "$299 за самостоятельный курс", "14 дней", "частичный возврат по таблице", "отчёты", "princetonreview.com"],
    ["Kaplan", "C", "живой курс от $799", "пробный урок", "есть, условия на сайте не нашли", "?", "kaptest.com"],
    ["1600.io", "C", "$99.99 за год", "неделя", "нет", "нет", "1600.io"],
    ["Achievable", "C", "$99 за 12 месяцев", "тест из 49 вопросов", "от +60 до +120, без нормы часов", "нет", "achievable.me"],
    ["SupertutorTV", "C", "$149 за 6 месяцев, $199 за 12", "5 дней", "балл выше или возврат", "?", "supertutortv.com"],
    ["Albert", "C", "$98 за 6–12 месяцев", "бесплатно для школ", "нет", "нет", "albert.io"],
    ["Ivy Global", "C", "книги от $17, курс $1 150–1 900", "консультация", "нет", "нет", "ivyglobal.com"],
    ["Dolphin", "D", "веб $100 в месяц, $300 за год", "приложение бесплатно", "возврат 100 %, с условиями", "семейный доступ", "dolphin.study"],
    ["Brainblast", "D", "от €8.69 в месяц", "3 дня", "+100, с условиями", "отчёт родителю", "brainblast.com"],
    ["Smartschool", "D", "$49.99–99 в месяц, $299 за год", "7 дней, по обзорам", "+200 или 1400+", "нет", "joinsmartschool.com"],
    ["Sharp", "D", "$18 в месяц", "бесплатный тариф и полный тест", "нет", "еженедельное письмо", "getsharp.app"],
    ["Linus", "D", "$9.99 в месяц, $49.99 за год", "3 дня", "есть, условия не нашли", "нет", "linusprep.com"],
    ["NextGen AI SAT", "D", "$12.99 в месяц, $79.99 за год", "5 вопросов без аккаунта", "нет", "страница для родителей", "nextgensatprep.com"],
    ["Math Academy", "E", "?", "адаптивная диагностика", "?", "?", "mathacademy.com"],
    ["Mathchops", "E", "$20 в месяц, $60 за 4 месяца, $150 за год", "до 50 вопросов без карты", "нет", "кабинет репетитора", "mathchops.com"],
    ["Scalar Learning", "E", "не опубликована", "видео на YouTube", "нет", "нет", "scalarlearning.com"],
    ["Revolution Prep", "F", "группы от $499, 1:1 от $1 990", "консультация и тест", "+150 или 1500, с условиями", "видео от репетитора раз в неделю", "revolutionprep.com"],
    ["Prep Expert", "F", "курс от $999, 1:1 $79–99 в час", "вебинар", "+200, с условиями", "нет", "prepexpert.com"],
    ["Testive", "F", "$399 сам, классы $550–950", "живой пробный тест", "повторное обучение", "отчёты", "testive.com"],
    ["Applerouth", "F", "1:1 $175 в час, группа $899", "пробные тесты", "нет", "аккаунт и письма", "applerouth.com"],
    ["Varsity Tutors", "F", "$70–150 в час, по отзывам", "диагностика 15 минут", "нет", "?", "varsitytutors.com"],
    ["C2 Education", "G", "$2 000–6 000 и выше за программу", "консультация", "нет", "отчёты и встречи", "c2educate.com"],
    ["Huntington", "G", "$4 500–6 000, по отзывам", "консультация", "нет", "?", "huntingtonhelps.com"],
    ["Sylvan", "G", "около $999 за курс", "оценка с педагогом", "не на SAT", "нет", "sylvanlearning.com"],
    ["Elite Prep", "G", "не опубликована", "диагностика", "нет", "приложение с динамикой", "eliteprep.com"],
    ["Wyzant", "H", "$30–50 в час в примерах", "нет", "возврат за первый час", "нет", "wyzant.com"],
    ["EdisonOS", "I", "$39–119 за ученика", "пробный период", "нет", "вход и PDF для родителя", "edisonos.com"],
    ["Test Innovators", "I", "семьям не публикуется", "полный тест", "нет", "через репетитора", "testinnovators.com"],
  ];
  const box = document.getElementById("rivals");
  if (box) {
    let seg = "", q = "";
    box.innerHTML = `<div class="row"><label class="f" style="flex:1 1 260px">Найти<input type="text" id="rq" placeholder="Название, цена, условие"></label></div><div class="chips" role="group" aria-label="Тип продукта"><button type="button" class="chip" data-s="" aria-pressed="true">Все</button>${Object.entries(SEG).map(([k, v]) => `<button type="button" class="chip" data-s="${k}" aria-pressed="false">${v}</button>`).join("")}</div><p class="small mute" id="rn" role="status"></p><div class="tbl"><table class="wide"><thead><tr><th>Продукт</th><th>Цена</th><th>Бесплатный вход</th><th>Гарантия балла</th><th>Для родителя</th></tr></thead><tbody></tbody></table></div>`;
    const cell = (x) => (x === "?" ? '<span class="mute">не нашли</span>' : esc(x));
    const draw = () => {
      const L = ROWS.filter((r) => (!seg || r[1] === seg) && (!q || r.join(" ").toLowerCase().includes(q)));
      box.querySelector("#rn").textContent = `Показано: ${L.length} из ${ROWS.length}`;
      box.querySelector("tbody").innerHTML = L.map((r) => `<tr><td><b>${r[6] ? `<a href="https://${esc(r[6])}" rel="noopener noreferrer nofollow" target="_blank">${esc(r[0])}</a>` : esc(r[0])}</b><br><span class="small mute">${SEG[r[1]]}</span></td>${[2, 3, 4, 5].map((i) => `<td>${cell(r[i])}</td>`).join("")}</tr>`).join("") || '<tr><td colspan="5">Ничего не найдено. Измените запрос или выберите «Все».</td></tr>';
    };
    box.querySelector("#rq").oninput = (e) => { q = e.target.value.trim().toLowerCase(); draw(); };
    box.querySelectorAll("[data-s]").forEach((b) => { b.onclick = () => { seg = b.dataset.s; box.querySelectorAll("[data-s]").forEach((x) => x.setAttribute("aria-pressed", x === b)); draw(); }; }); draw();
  }
  const tp = document.getElementById("topics");
  if (tp) fetch("/api/topics").then((r) => r.json()).then((D) => {
    const n = D.flatMap((d) => d.units.flatMap((u) => u.topics)).length;
    tp.innerHTML = `<p class="small mute">${D.length} разделов, ${D.flatMap((d) => d.units).length} блоков, ${n} тем, ${n * 3} навыков.</p>` + D.map((d) => `<section class="stack s"><div class="dh"><h2>${esc(d.ru)}</h2><span class="mute">${d.share ? `около ${d.share} % секции Math` : "основа для всех разделов"}</span></div>${d.units.map((u) => `<details><summary>${esc(u.ru)} <span class="mute">${esc(u.name)}, тем: ${u.topics.length}</span></summary><div class="tbl"><table class="wide"><tr><th>Тема</th><th>Навыки</th><th>Нужно знать до неё</th></tr>${u.topics.map((t) => `<tr><td><b>${esc(t.name)}</b></td><td>${t.skills.map(esc).join("<br>")}</td><td>${t.pre.map(esc).join("<br>") || '<span class="mute">ничего</span>'}</td></tr>`).join("")}</table></div></details>`).join("")}</section>`).join("");
  }).catch(() => { tp.textContent = "Темы не загрузились. Обновите страницу."; });
})();
