// Урок истории Узбекистана на доске. Построен как объяснение хорошего учителя:
// зацепка → где и когда → рассказ по шагам с короткими остановками → разбор источника → практика → итог.
// На экране только картина, текст и тонкая полоса прогресса. Всё остальное — в одном меню.

const boardKey = "chronos.board.v3";
const boardPrefs = { scale: 1, beats: true, quiz: true };
try {
  Object.assign(boardPrefs, JSON.parse(localStorage.getItem(boardKey)) || {});
} catch {
  // Настройки работают и без хранилища.
}

function saveBoardPrefs() {
  try {
    localStorage.setItem(boardKey, JSON.stringify(boardPrefs));
  } catch {
    // Настройка действует до перезагрузки.
  }
}

const frameworkLink = ["Рамка 21CC Министерства образования Сингапура", "https://www.moe.gov.sg/education-in-sg/21st-century-competencies"];
const letters = ["А", "Б", "В", "Г"];
const sections = [["hook", "Зацепка"], ["map", "Где и когда"], ["story", "Рассказ"], ["work", "Разбор"], ["practice", "Практика"], ["end", "Итог"]];
const clock = { total: 0, remaining: 0, deadline: 0, interval: undefined };
let story = null;

// Отметки учителя «урок пройден». «Проверь себя» открывается, когда пройдены все занятия курса,
// кроме, возможно, последней.
const doneKey = "chronos.done.v1";
const lessonsDone = (() => {
  try {
    return JSON.parse(localStorage.getItem(doneKey)) || {};
  } catch {
    return {};
  }
})();

function setLessonDone(id, value) {
  if (value) lessonsDone[id] = true;
  else delete lessonsDone[id];
  try {
    localStorage.setItem(doneKey, JSON.stringify(lessonsDone));
  } catch {
    // Отметка действует до перезагрузки.
  }
}

function finalUnlocked(grade) {
  return uzCourses[grade].slice(0, -1).every(lesson => lessonsDone[lesson.id]);
}

function doneButton(chapter) {
  const done = Boolean(lessonsDone[chapter.id]);
  return `<button type="button" class="done-button" data-b="done" aria-pressed="${done}">${done ? "✓ Урок пройден" : "Отметить урок пройденным"}</button>`;
}

function lessonNumber(chapter) {
  return uzCourses[chapter.key].indexOf(chapter) + 1;
}

// ——— План урока ———

function buildSlides(chapter) {
  if (chapter.review) return buildReviewSlides(chapter);
  const c = uzCourse[chapter.id];
  const list = uzCourses[chapter.key];
  const next = quarterReviewAfter(chapter) ?? list[list.indexOf(chapter) + 1];
  const slides = [];
  const add = (slide, section) => slides.push({ ...slide, section });

  add({ id: "hook", kind: "hook", img: c.hook.img, hook: c.hook, question: c.question,
    note: "Прочитайте загадку и дайте классу 20 секунд подумать. Ответ прозвучит по ходу урока. Задания построены на направлениях мышления, коммуникации и сотрудничества в сингапурской рамке 21CC.",
    noteLink: frameworkLink }, "hook");
  add({ id: "map", kind: "map", img: chapter.cover, map: c.map.world ? { ...c.map, notes: Object.fromEntries(Object.entries(c.map.world.places).map(([id, place]) => [id, place[3]])) } : c.map,
    note: "Покажите на карте, где происходят события. Нажмите на город, чтобы открыть подсказку." }, "map");
  c.story.forEach((part, index) => {
    add({ id: "story-" + index, kind: "story", index, total: c.story.length, img: part.img, figure: part.figure, part,
      note: "Рассказывайте своими словами. Каждый клик открывает следующую фразу, последним появляется «Запомни» — попросите записать его в тетрадь." }, "story");
    const check = c.checks[index + 1];
    if (check) {
      add({ id: "check-" + index, kind: "check", img: part.img.split("|").at(-1), check,
        note: "Остановитесь: пусть ученики ответят своими словами в парах. Ответ открывается следующим кликом." }, "story");
    }
  });
  add({ id: "myth", kind: "myth", img: chapter.cover, myths: c.myths,
    note: "Попросите обосновать выбор, прежде чем нажать «Факт» или «Миф»." }, "work");
  add({ id: "source", kind: "source", img: c.source.img ?? chapter.cover, source: c.source,
    note: "Работа с источником: кто автор, когда, зачем, чему можно доверять. Вопросы открываются по одному." }, "work");
  add({ id: "timeline", kind: "order", img: chapter.cover, sequence: c.timeline,
    note: "Пусть класс диктует порядок. При ошибке карточка вздрогнет." }, "work");
  add({ id: "activity", kind: "activity", img: chapter.cover, activity: c.activity,
    note: "Время задания — подсказка. Включите таймер в меню на столько минут, сколько считаете нужным." }, "practice");
  add({ id: "summary", kind: "summary", img: chapter.cover, summary: c.summary, words: c.words, refs: c.refs, question: c.question,
    note: "Вернитесь к вопросу урока: пусть 2–3 ученика ответят на него, опираясь на главное." }, "end");
  if (boardPrefs.quiz) {
    chapter.quiz.forEach((question, index) => add({ id: "quiz-" + index, kind: "quiz", index, question, img: chapter.cover,
      note: "Сначала обсуждение в парах, затем ответ." }, "end"));
    add({ id: "result", kind: "result", img: chapter.cover, note: "Результат сохраняется в журнале на этом устройстве." }, "end");
  }
  add({ id: "next", kind: "next", img: next ? next.cover : chapter.cover, next, text: c.next, note: "" }, "end");
  return slides;
}

// Итоговая работа: вход с выбором режима, 15 заданий, ключ ответов и разбор открытых вопросов.
function buildReviewSlides(chapter) {
  const course = uzCourses[chapter.key];
  const chapterIndex = course.indexOf(chapter);
  const firstExamLesson = chapter.examLessonCount ? chapterIndex - chapter.examLessonCount : 0;
  const lessons = chapter.lessons ?? course.slice(firstExamLesson, chapterIndex);
  const sequence = uzLessonSequence[chapter.key];
  const next = chapter.final && !chapter.quarter ? null : sequence[sequence.indexOf(chapter) + 1];
  const slides = [{ id: "final-intro", kind: "finalIntro", img: chapter.cover, section: "hook",
    note: "Режим «Контрольная»: ответы не показываются, ученики пишут на листке, ключ — в конце. Режим «Тренировка»: класс отвечает вместе, проверка сразу. Оценка: 18–20 баллов — «5», 14–17 — «4», 10–13 — «3»." }];
  chapter.tasks.forEach((task, index) => slides.push({ id: "task-" + index, kind: "exam", task, index, img: lessons[index % lessons.length].cover,
    section: task.type === "open" ? "practice" : "work", note: task.type === "open" ? `Критерии: ${task.criteria}` : "1 балл." }));
  slides.push({ id: "key", kind: "examKey", img: chapter.cover, section: "end", note: "Сверьте ответы. Попросите учеников обменяться листками и проверить друг друга." });
  chapter.tasks.forEach((task, index) => {
    if (task.type === "open") slides.push({ id: "open-" + index, kind: "examOpen", task, index, img: chapter.cover, section: "end", note: `Критерии: ${task.criteria}` });
  });
  slides.push({ id: "next", kind: "next", img: next?.cover ?? chapter.cover, next, text: chapter.next, section: "end", note: "" });
  return slides;
}

// ——— Слайды ———

function stateOf(slide) {
  return story.state[story.chapter.id + ":" + slide.id] ??= {};
}

const beat = (html, tag = "p", cls = "") => `<${tag} class="beat ${cls}">${html}</${tag}>`;

function hookHtml(slide) {
  const chapter = story.chapter;
  return `<div class="vn vn-hook">
    <p class="vn-kicker">${chapter.grade} класс · Урок ${lessonNumber(chapter)} · ${chapter.year}</p>
    <h1 tabindex="-1">${slide.hook.title}</h1>
    ${slide.hook.lines.map(line => beat(line, "p", "vn-line")).join("")}
    ${beat(`<span>Вопрос урока</span>${slide.question}`, "p", "vn-question")}
  </div>`;
}

const cityName = (slide, id) => slide.map.world ? slide.map.world.places[id][0] : mapCities[id][0];

function mapHtml(slide) {
  const chapter = story.chapter;
  const state = stateOf(slide);
  const note = state.city && slide.map.notes[state.city];
  return `<div class="map-layout">
    <div class="map-copy">
      <p class="vn-kicker">Где и когда · ${chapter.year}</p>
      <h1 tabindex="-1">${chapter.title}</h1>
      ${slide.map.lines.map(line => beat(line, "p", "map-line")).join("")}
      <p class="map-note${note ? " on" : ""}" aria-live="polite">${note ? `<b>${cityName(slide, state.city)}.</b> ${note}` : "Нажмите на город на карте, чтобы узнать, что там происходило."}</p>
    </div>
    <div class="map-frame-wrap">${slide.map.world ? worldMap(slide.map.world, state.city) : regionMap(slide.map, state.city)}</div>
  </div>`;
}

function storyHtml(slide) {
  const { part, index, total } = slide;
  return `<div class="vn${slide.figure ? " with-figure" : ""}">
    <p class="vn-kicker">${part.eyebrow}<span>${index + 1} / ${total}</span></p>
    <h1 tabindex="-1">${part.title}</h1>
    ${part.lines.map(line => beat(line, "p", "vn-line")).join("")}
    ${beat(`<span>Запомни</span>${part.key}`, "p", "vn-key")}
  </div>`;
}

function checkHtml(slide) {
  const [question, answer] = slide.check;
  return `<div class="stop">
    <p class="vn-kicker">Остановимся · подумайте в парах</p>
    <h1 tabindex="-1">${question}</h1>
    ${beat(`<span>Ответ</span>${answer}`, "p", "stop-answer")}
  </div>`;
}

function mythHtml(slide) {
  const state = stateOf(slide);
  state.picks ??= {};
  const guessed = Object.entries(state.picks).filter(([i, pick]) => pick === slide.myths[i][1]).length;
  const answered = Object.keys(state.picks).length;
  return `<div class="sheet-slide">
    <p class="vn-kicker">Миф или факт${answered ? ` · угадано ${guessed} из ${answered}` : ""}</p>
    <h1 tabindex="-1">Что из этого правда?</h1>
    <div class="myth-grid">${slide.myths.map(([statement, truth, why], i) => {
      const pick = state.picks[i];
      const done = pick !== undefined;
      return `<article class="myth-card${done ? " answered " + (truth ? "is-fact" : "is-myth") : ""}">
        <p class="myth-statement">${statement}</p>
        ${done ? `<div class="myth-stamp">${truth ? "Факт" : "Миф"}</div><p class="myth-why"><b>${pick === truth ? "Верно." : "Не совсем."}</b> ${why}</p>`
        : `<div class="myth-buttons"><button type="button" data-b="myth" data-i="${i}" data-pick="1">Факт</button><button type="button" data-b="myth" data-i="${i}" data-pick="0">Миф</button></div>`}
      </article>`;
    }).join("")}</div>
  </div>`;
}

function sourceHtml(slide) {
  const { source } = slide;
  const photo = source.photo && uzImages[source.photo];
  const chain = source.img ?? story.chapter.cover;
  const file = photo ? photo.file : `${chain.split("|")[0]}.webp`;
  const showFigure = photo || !source.textOnly;
  return `<div class="source-layout${showFigure ? "" : " source-text-only"}">
    ${showFigure ? `<figure class="source-figure${photo ? " lens-on" : ""}" ${photo ? `data-lens style="--src:url('assets/${file}')"` : ""}>
      <img src="assets/${file}" ${photo ? "" : `data-chain="${chain}"`} alt="${photo ? photo.label : ""}" decoding="async" draggable="false">
      ${photo ? '<span class="lens-glass" aria-hidden="true"></span>' : ""}
      <figcaption>${photo ? `${photo.label} ${sourceLink(photo.source)}` : "Художественная иллюстрация"}</figcaption>
    </figure>` : ""}
    <div class="source-copy">
      <p class="vn-kicker">${source.kind}</p>
      <h1 tabindex="-1">${source.title}</h1>
      <p class="source-meta">${source.meta}</p>
      ${source.description ? `<p class="source-description">${source.text}</p>` : `<blockquote>${source.text}</blockquote>`}
      <ol class="source-questions">${source.questions.map(question => beat(question, "li")).join("")}</ol>
      ${beat(`<span>${source.answerLabel ?? "Что думают историки"}</span>${source.answer}`, "p", "source-answer")}
      ${source.reference || source.link ? `<p class="source-link">${sourceLink(source.reference ?? uzSources[source.link])}</p>` : ""}
    </div>
  </div>`;
}

function shuffled(items) {
  return items.map((item, index) => [item, index]).sort((a, b) => ((a[1] * 5 + 2) % items.length) - ((b[1] * 5 + 2) % items.length) || b[1] - a[1]);
}

function orderHtml(slide) {
  const state = stateOf(slide);
  state.placed ??= [];
  const finished = state.placed.length === slide.sequence.length;
  return `<div class="sheet-slide">
    <p class="vn-kicker">Лента времени</p>
    <h1 tabindex="-1">${finished ? "Лента собрана" : "Расставьте события по порядку"}</h1>
    <div class="order-layout">
      <div class="order-pool">${shuffled(slide.sequence).map(([[when, event], index]) => {
        const used = state.placed.includes(index);
        return `<button type="button" class="order-card${used ? " used" : ""}" data-b="order" data-i="${index}" ${used ? "disabled" : ""}><b>${when}</b><span>${event}</span></button>`;
      }).join("")}</div>
      <ol class="order-line">${slide.sequence.map((_, slot) => {
        const index = state.placed[slot];
        return index === undefined ? `<li class="empty"><i>${slot + 1}</i></li>` : `<li><b>${slide.sequence[index][0]}</b><span>${slide.sequence[index][1]}</span></li>`;
      }).join("")}</ol>
    </div>
    ${state.placed.length ? '<button type="button" class="text-button" data-b="order-reset">Начать заново</button>' : ""}
  </div>`;
}

function activityHtml(slide) {
  const { activity } = slide;
  const state = stateOf(slide);
  return `<div class="sheet-slide activity">
    <p class="vn-kicker">Практика · ${activity.format} · ${activity.time}</p>
    <h1 tabindex="-1">${activity.title}</h1>
    <p class="activity-intro">${activity.intro}</p>
    <ol class="activity-steps">${activity.steps.map((step, i) => beat(`<i>${i + 1}</i><span>${step}</span>`, "li")).join("")}</ol>
    ${beat(`<span>Что получится</span>${activity.result}`, "p", "activity-result")}
    <button type="button" class="text-button" data-b="example" aria-expanded="${Boolean(state.example)}">${state.example ? "Скрыть образец" : "Показать образец"}</button>
    ${state.example ? `<p class="activity-example">${activity.example}</p>` : ""}
  </div>`;
}

function summaryHtml(slide) {
  return `<div class="sheet-slide summary">
    <p class="vn-kicker">Итог урока</p>
    <h1 tabindex="-1">Главное</h1>
    <ol class="summary-points">${slide.summary.map((point, i) => beat(`<i>${i + 1}</i><span>${point}</span>`, "li")).join("")}</ol>
    ${beat(`<span>Вернёмся к вопросу урока</span>${slide.question}`, "p", "summary-question")}
    <dl class="summary-words">${slide.words.map(([term, def]) => `<div><dt>${term}</dt><dd>${def}</dd></div>`).join("")}</dl>
    ${slide.refs?.length ? `<p class="summary-refs"><b>Источники урока:</b> ${slide.refs.map(sourceLink).join(" · ")}</p>` : ""}
  </div>`;
}

function quizHtml(slide) {
  const [prompt, options, correct, explanation] = slide.question;
  const state = stateOf(slide);
  const answered = state.answer !== undefined;
  const total = story.slides.filter(item => item.kind === "quiz").length;
  return `<div class="sheet-slide quiz">
    <p class="vn-kicker">Проверь себя · ${slide.index + 1} из ${total}</p>
    <h1 tabindex="-1">${prompt}</h1>
    <div class="answers">${options.map((option, i) => {
      const mark = answered && i === correct ? " correct" : answered && i === state.answer ? " incorrect" : "";
      return `<button type="button" class="answer${mark}" data-b="answer" data-i="${i}" ${answered ? "disabled" : ""}><i>${letters[i]}</i><span>${option}</span></button>`;
    }).join("")}</div>
    ${answered ? `<p class="feedback ${state.answer === correct ? "good" : "review"}"><b>${state.answer === correct ? "Верно." : "Не совсем."}</b> ${explanation}</p>` : ""}
  </div>`;
}

function quizScore() {
  const quizzes = story.slides.filter(slide => slide.kind === "quiz");
  const score = quizzes.filter(slide => stateOf(slide).answer === slide.question[2]).length;
  return { score, total: quizzes.length, answered: quizzes.filter(slide => stateOf(slide).answer !== undefined).length };
}

function resultHtml() {
  const { score, total } = quizScore();
  return `<div class="sheet-slide result">
    <p class="vn-kicker">${story.chapter.review ? "Повторение" : "Урок пройден"}</p>
    <h1 tabindex="-1"><span class="count" data-to="${score}">${score}</span> из ${total}</h1>
    <p class="activity-intro">верных ответов</p>
    <button type="button" class="text-button" data-b="retry">Пройти вопросы ещё раз</button>
  </div>`;
}

const examMode = () => story.state[story.chapter.id + ":mode"] ?? "test";
const examPoints = task => task.type === "open" ? 2 : 1;
const examNumber = index => `Задание ${index + 1} из ${story.chapter.tasks.length}`;
// Постоянная перестановка, чтобы буквы на доске совпадали с ключом ответов.
const examShuffle = (items, seed) => items.map((item, i) => [item, i]).sort((a, b) => ((seed + items.length - a[1]) % items.length) - ((seed + items.length - b[1]) % items.length));

function finalIntroHtml() {
  const chapter = story.chapter;
  const mode = examMode();
  const auto = chapter.tasks.filter(task => task.type !== "open").length;
  return `<div class="sheet-slide final-intro">
    <p class="vn-kicker">${chapter.grade} класс · ${chapter.final ? chapter.hours : `урок ${lessonNumber(chapter)}`}</p>
    <h1 tabindex="-1">${chapter.title}</h1>
    <p class="activity-intro">${chapter.tasks.length} заданий ${chapter.examScope ?? "по всем урокам четверти"}. ${auto} заданий по 1 баллу, ${chapter.tasks.length - auto} открытых заданий по 2 балла. Всего 20 баллов.</p>
    ${chapter.final && chapter.quarter ? '<p class="support exam-how">В заданиях на соответствие, порядок событий и «Верно или неверно» балл даётся за полностью верный ответ.</p>' : ""}
    <div class="mode-choice">
      <button type="button" data-b="mode" data-mode="test" aria-pressed="${mode === "test"}"><b>Контрольная</b><span>Ответы пишут на листке. Ключ — в конце.</span></button>
      <button type="button" data-b="mode" data-mode="practice" aria-pressed="${mode === "practice"}"><b>Тренировка</b><span>Класс отвечает вместе, проверка сразу.</span></button>
    </div>
    <p class="exam-scale">18–20 баллов — «5» · 14–17 — «4» · 10–13 — «3»</p>
  </div>`;
}

function examContextHtml(task) {
  if (!task.context) return "";
  return `<div class="exam-context">
    <b>${task.sourceTitle}</b>
    <div class="exam-context-meta">${task.sourceMeta}</div>
    <p>${task.context}</p>
  </div>`;
}

function examHtml(slide) {
  const { task, index } = slide;
  const practice = examMode() === "practice";
  const state = stateOf(slide);
  const head = `<p class="vn-kicker">${examNumber(index)}<span>${examPoints(task)} ${examPoints(task) === 1 ? "балл" : "балла"}</span></p><h1 tabindex="-1">${task.q}</h1>`;
  let body = "";
  if (task.type === "choice") {
    const answered = practice && state.answer !== undefined;
    body = `<div class="answers">${task.options.map((option, i) => {
      const mark = answered && i === task.answer ? " correct" : answered && i === state.answer ? " incorrect" : "";
      return practice ? `<button type="button" class="answer${mark}" data-b="exam-choice" data-i="${i}" ${answered ? "disabled" : ""}><i>${letters[i]}</i><span>${option}</span></button>`
        : `<div class="answer static"><i>${letters[i]}</i><span>${option}</span></div>`;
    }).join("")}</div>`;
  } else if (task.type === "truefalse") {
    state.picks ??= {};
    body = `<ol class="tf-list">${task.statements.map(([text, truth], i) => {
      const pick = state.picks[i];
      const done = practice && pick !== undefined;
      return `<li class="${done ? (pick === truth ? "good" : "bad") : ""}"><span>${text}</span>${practice ? (done ? `<b>${truth ? "Верно" : "Неверно"}</b>`
        : `<div class="tf-buttons"><button type="button" data-b="exam-tf" data-i="${i}" data-pick="1">Верно</button><button type="button" data-b="exam-tf" data-i="${i}" data-pick="0">Неверно</button></div>`)
        : '<em>верно / неверно</em>'}</li>`;
    }).join("")}</ol>`;
  } else if (task.type === "order") {
    state.placed ??= [];
    const cards = examShuffle(task.items, index);
    if (practice) {
      body = `<div class="order-layout"><div class="order-pool">${cards.map(([[when, event], i], slot) => {
        const used = state.placed.includes(i);
        return `<button type="button" class="order-card${used ? " used" : ""}" data-b="exam-order" data-i="${i}" ${used ? "disabled" : ""}><b>${letters[slot]}</b><span>${event}</span></button>`;
      }).join("")}</div><ol class="order-line">${task.items.map((_, slot) => {
        const i = state.placed[slot];
        return i === undefined ? `<li class="empty"><i>${slot + 1}</i></li>` : `<li><b>${task.items[i][0]}</b><span>${task.items[i][1]}</span></li>`;
      }).join("")}</ol></div>`;
    } else {
      body = `<div class="exam-cards">${cards.map(([[, event]], slot) => `<div class="exam-card"><i>${letters[slot]}</i><span>${event}</span></div>`).join("")}</div>
        <p class="support exam-how">Запишите буквы карточек от самого раннего события к самому позднему.</p>`;
    }
  } else if (task.type === "match") {
    state.matched ??= {};
    const right = examShuffle(task.pairs.map(([, meaning]) => meaning), index + 1);
    body = `<div class="match-grid">
      <ol class="match-left">${task.pairs.map(([name], i) => `<li>${practice ? `<button type="button" data-b="exam-left" data-i="${i}" aria-pressed="${state.left === i}" class="${state.matched[i] !== undefined ? "done" : ""}" ${state.matched[i] !== undefined ? "disabled" : ""}>` : "<div>"}<i>${i + 1}</i><span>${name}</span>${practice ? "</button>" : "</div>"}</li>`).join("")}</ol>
      <ol class="match-right">${right.map(([meaning, original], slot) => {
        const done = Object.values(state.matched).includes(original);
        return `<li>${practice ? `<button type="button" data-b="exam-right" data-i="${original}" class="${done ? "done" : ""}" ${done ? "disabled" : ""}>` : "<div>"}<i>${letters[slot]}</i><span>${meaning}</span>${practice ? "</button>" : "</div>"}</li>`;
      }).join("")}</ol>
    </div>
    ${practice ? '<p class="support exam-how">Выберите пункт слева, затем подходящее описание справа.</p>' : '<p class="support exam-how">Запишите пары, например: 1 — В.</p>'}`;
  } else {
    body = `${examContextHtml(task)}
      <p class="support exam-how">${practice ? "Обсудите ответ в парах, затем откройте образец." : story.chapter.final && story.chapter.quarter
        ? "Запишите краткий ответ, учитывая все части задания." : "Ответьте письменно: 2–4 предложения с примерами."}</p>
      ${practice ? `<button type="button" class="text-button" data-b="example">${state.example ? "Скрыть образец" : "Показать образец"}</button>
        ${state.example ? `<p class="activity-example">${slide.task.model}<br><b>Критерии:</b> ${slide.task.criteria}</p>` : ""}` : ""}`;
  }
  return `<div class="sheet-slide exam exam-${task.type}">${head}${body}</div>`;
}

function examKeyLine(task, index) {
  if (task.type === "choice") return `${letters[task.answer]} — ${task.options[task.answer]}`;
  if (task.type === "truefalse") return task.statements.map(([, truth], i) => `${i + 1} — ${truth ? "верно" : "неверно"}`).join(", ");
  if (task.type === "order") {
    const cards = examShuffle(task.items, index);
    return task.items.map((_, i) => letters[cards.findIndex(([, original]) => original === i)]).join(", ");
  }
  if (task.type === "match") {
    const right = examShuffle(task.pairs.map(([, meaning]) => meaning), index + 1);
    return task.pairs.map((_, i) => `${i + 1} — ${letters[right.findIndex(([, original]) => original === i)]}`).join(", ");
  }
  return "открытый ответ — разбор далее";
}

function examCorrect(slide) {
  const { task } = slide;
  const state = stateOf(slide);
  if (task.type === "choice") return state.answer === task.answer;
  if (task.type === "truefalse") return task.statements.every(([, truth], i) => state.picks?.[i] === truth);
  if (task.type === "order") return state.placed?.length === task.items.length && !state.mistakes;
  if (task.type === "match") return Object.keys(state.matched ?? {}).length === task.pairs.length && !state.mistakes;
  return false;
}

function examKeyHtml() {
  const practice = examMode() === "practice";
  const autoSlides = story.slides.filter(slide => slide.kind === "exam" && slide.task.type !== "open");
  const score = autoSlides.filter(examCorrect).length;
  const attempted = practice && autoSlides.some(slide => {
    const { answer, picks, placed, matched, mistakes } = stateOf(slide);
    return answer !== undefined || Object.keys(picks ?? {}).length || placed?.length || Object.keys(matched ?? {}).length || mistakes;
  });
  if (attempted) saveExamScore(score, autoSlides.length);
  return `<div class="sheet-slide exam-key">
    <p class="vn-kicker">${attempted ? `Тренировка · верно ${score} из ${autoSlides.length}` : "Ключ ответов"}</p>
    <h1 tabindex="-1">Сверим ответы</h1>
    <ol class="key-list">${story.chapter.tasks.map((task, index) => `<li class="${task.type === "open" ? "open" : ""}"><b>${index + 1}</b><span>${examKeyLine(task, index)}</span></li>`).join("")}</ol>
  </div>`;
}

function examOpenHtml(slide) {
  return `<div class="sheet-slide">
    <p class="vn-kicker">Разбор · задание ${slide.index + 1}<span>2 балла</span></p>
    <h1 tabindex="-1">${slide.task.q}</h1>
    ${examContextHtml(slide.task)}
    ${beat(`<span>Образец ответа</span>${slide.task.model}`, "p", "source-answer")}
    ${beat(`<span>Как оценивать</span>${slide.task.criteria}`, "p", "activity-result")}
  </div>`;
}

function saveExamScore(score, total) {
  const previous = results[story.chapter.id];
  if (previous?.total !== total || score > previous.score) results[story.chapter.id] = { score, total };
  try {
    localStorage.setItem(storageKey, JSON.stringify(results));
  } catch {
    // Результат остаётся в этой вкладке.
  }
}

const listHref = chapter => `#${chapter.subject === "world" ? "world" : "uzbekistan"}/${chapter.grade}`;

function nextHtml(slide) {
  const chapter = story.chapter;
  const key = chapter.key;
  if (slide.next) {
    return `<div class="vn vn-hook vn-next">
      <p class="vn-kicker">${slide.next.final ? `${slide.next.quarter} четверть · самопроверка`
        : chapter.final ? `Самопроверка за ${chapter.quarter}-ю четверть завершена` : "Следующий урок"}</p>
      ${slide.text ? beat(slide.text, "p", "vn-line") : ""}
      <h1 class="beat" tabindex="-1">${slide.next.title}</h1>
      ${slide.next.final ? `<div class="finale-links"><a href="#review/${slide.next.id}">Начать самопроверку</a></div>`
        : `<p class="vn-next-year beat">${slide.next.year} · ${slide.next.place}</p>`}
      ${chapter.final ? `<div class="finale-links"><a href="#story/${slide.next.id}/1">Начать ${slide.next.quarter}-ю четверть</a><a href="${listHref(chapter)}">К списку уроков</a></div>`
        : doneButton(chapter)}
    </div>`;
  }
  const reviews = uzReviews[key].filter(review => !review.quarter);
  const [finaleTitle, finaleNext] = courseFinale[key];
  return `<div class="sheet-slide finale">
    <p class="vn-kicker">${chapter.review ? "Итоговая работа завершена" : `${chapter.grade} класс · все уроки`}</p>
    <h1 tabindex="-1">${chapter.review ? "Хорошая работа" : finaleTitle}</h1>
    ${slide.text ? `<p class="activity-intro">${slide.text}</p>` : ""}
    ${chapter.review ? "" : doneButton(chapter)}
    <div class="finale-links">
      <a href="${listHref(chapter)}">К списку уроков</a>
      ${reviews.map(item => finalUnlocked(key) ? `<a href="#review/${item.id}">${item.title}</a>` : `<span class="locked">🔒 ${item.title}</span>`).join("")}
      ${finaleNext ? `<a class="primary" href="${finaleNext[1]}">${finaleNext[0]}</a>` : '<a class="primary" href="#journal">Журнал →</a>'}
    </div>
  </div>`;
}

const slideBuilders = {
  hook: hookHtml, map: mapHtml, story: storyHtml, check: checkHtml, myth: mythHtml, source: sourceHtml, order: orderHtml,
  activity: activityHtml, summary: summaryHtml, quiz: quizHtml, result: resultHtml, next: nextHtml,
  finalIntro: finalIntroHtml, exam: examHtml, examKey: examKeyHtml, examOpen: examOpenHtml
};
const cinematic = ["hook", "story", "check", "next"];

// ——— Каркас ———

function boardShell() {
  const chapter = story.chapter;
  return `<section class="stage lesson" data-era="uzbekistan" style="--bs:${boardPrefs.scale}">
    <div class="l-art" aria-hidden="true"></div>
    <div class="l-dust" aria-hidden="true">${Array.from({ length: 22 }, (_, i) => `<i style="--x:${(i * 37 + 11) % 100}%;--y:${(i * 53 + 7) % 100}%;--d:${12 + (i * 7) % 11}s;--p:-${(i * 1.7) % 12}s"></i>`).join("")}</div>
    <div class="l-figure" aria-hidden="true"></div>
    <header class="l-top">
      <a class="l-home" href="${listHref(chapter)}" aria-label="К списку уроков"><span aria-hidden="true">←</span> CHRONOS</a>
      <span class="l-title"></span>
      <button type="button" class="l-clock" data-b="menu" data-open="timer" hidden></button>
      <button type="button" class="l-menu-btn" data-b="menu" aria-label="Меню урока" title="Меню (M)"><i></i><i></i><i></i></button>
    </header>
    <main class="l-slide" aria-live="polite"></main>
    <footer class="l-bottom">
      <div class="l-progress" aria-hidden="true"></div>
      <div class="l-nav">
        <button type="button" data-b="prev" aria-label="Назад">‹</button>
        <button type="button" data-b="next" aria-label="Дальше">›</button>
      </div>
    </footer>
    <p class="l-hint" aria-hidden="true">Нажмите на экран или → чтобы продолжить</p>
    <aside class="l-sheet" hidden></aside>
    <canvas class="l-ink" hidden></canvas>
    <div class="l-laser" hidden></div>
  </section>`;
}

function startStory(chapter, slideIndex = 0) {
  const list = chapter.final && !chapter.quarter ? [chapter] : uzLessonSequence[chapter.key];
  story = { grade: chapter.key, list, ci: list.indexOf(chapter), chapter, state: story?.grade === chapter.key ? story.state : {},
    slides: [], si: 0, beats: [], shown: 0, artKey: null, figure: null, ink: null, tool: null };
  paint(boardShell());
  story.el = app.querySelector(".lesson");
  if (document.body.classList.contains("motion-on")) {
    const mist = document.createElement("div");
    mist.className = "l-mist";
    story.el.append(mist);
    setTimeout(() => mist.remove(), 1800);
  }
  story.slides = buildSlides(chapter);
  updateNavigation("lesson");
  connectBoard();
  renderClock();
  showSlide(Math.max(0, Math.min(story.slides.length - 1, slideIndex)));
}

// Картина: первый существующий файл из списка «a|b».
function setArt(spec) {
  if (story.artKey === spec) return;
  const session = story;
  session.artKey = spec;
  const candidates = spec.split("|");
  const host = story.el.querySelector(".l-art");
  const tryLoad = index => {
    const image = new Image();
    image.onload = () => {
      if (story !== session || session.artKey !== spec) return;
      const layer = document.createElement("div");
      const light = liteMode();
      layer.className = light ? "l-layer in" : "l-layer";
      layer.append(image);
      image.className = "l-img";
      image.alt = "";
      image.draggable = false;
      const old = [...host.children].filter(node => node !== layer);
      host.append(layer);
      if (light) old.forEach(node => node.remove());
      else {
        setTimeout(() => layer.classList.add("in"), 20);
        setTimeout(() => old.forEach(node => node.remove()), 1300);
      }
    };
    image.onerror = () => {
      if (story === session && session.artKey === spec && index + 1 < candidates.length) tryLoad(index + 1);
    };
    image.decoding = "async";
    image.src = `assets/${candidates[index]}.webp`;
  };
  tryLoad(0);
}

function setFigure(name) {
  const session = story;
  const host = story.el.querySelector(".l-figure");
  if (story.figure === name) return;
  story.figure = name;
  host.classList.remove("on");
  if (liteMode() || name) host.innerHTML = "";
  else setTimeout(() => { if (story === session && session.figure === name) host.innerHTML = ""; }, 600);
  if (!name) return;
  const image = new Image();
  image.alt = "";
  image.draggable = false;
  image.decoding = "async";
  image.onload = () => {
    if (story !== session || session.figure !== name) return;
    host.innerHTML = "";
    host.append(image);
    if (liteMode()) host.classList.add("on");
    else requestAnimationFrame(() => host.classList.add("on"));
  };
  image.src = `assets/figures/${name}.webp`;
}

function setSlideArt(slide) {
  setArt(liteMode() && !cinematic.includes(slide.kind) ? story.chapter.cover : slide.img);
}

function showSlide(index, { showAll = false } = {}) {
  clearInk();
  story.si = index;
  const slide = story.slides[index];
  const panel = story.el.querySelector(".l-slide");
  story.el.dataset.kind = slide.kind;
  story.el.classList.toggle("is-cinematic", cinematic.includes(slide.kind));
  panel.innerHTML = slideBuilders[slide.kind](slide);
  panel.scrollTop = 0;
  panel.classList.remove("enter");
  // New slide children start their own entrance animation.
  panel.classList.add("enter");
  setSlideArt(slide);
  setFigure(slide.kind === "story" ? slide.figure : null);
  story.beats = [...panel.querySelectorAll(".beat")];
  story.shown = 0;
  if (showAll || !boardPrefs.beats) story.shown = story.beats.length;
  else if (story.beats.length && slide.kind !== "check") story.shown = 1;
  story.beats.forEach((node, i) => node.classList.toggle("on", i < story.shown));
  syncChrome();
  if (slide.kind === "result") saveResult();
  history.replaceState(null, "", `#story/${story.chapter.id}/${index + 1}`);
  const count = panel.querySelector(".count");
  if (count && document.body.classList.contains("motion-on")) animateCount(count);
  const next = story.slides[index + 1];
  if (next && !liteMode()) new Image().src = `assets/${next.img.split("|")[0]}.webp`;
}

function animateCount(node) {
  const target = Number(node.dataset.to);
  const start = performance.now();
  const tick = now => {
    const progress = Math.min(1, (now - start) / 900);
    node.textContent = String(Math.round(target * progress));
    if (progress < 1 && node.isConnected) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

function syncChrome() {
  const slide = story.slides[story.si];
  const chapter = story.chapter;
  story.el.classList.toggle("beats-left", story.shown < story.beats.length);
  story.el.querySelector(".l-title").textContent = chapter.review ? `${chapter.grade} класс · ${chapter.title}` : `Урок ${lessonNumber(chapter)} · ${chapter.title}`;
  story.el.querySelector('[data-b="prev"]').disabled = story.si === 0 && story.ci === 0;
  const current = sections.findIndex(([id]) => id === slide.section);
  story.el.querySelector(".l-progress").innerHTML = sections.map(([id, name], i) => {
    const inSection = story.slides.filter(item => item.section === id);
    if (!inSection.length) return "";
    const done = i < current ? 1 : i > current ? 0 : (inSection.indexOf(slide) + 1) / inSection.length;
    const label = chapter.review ? { hook: "Начало", work: "Задания", practice: "Открытые вопросы", end: "Ответы" }[id] ?? name : name;
    return `<span class="${i === current ? "cur" : ""}" style="flex:${Math.max(1, inSection.length)}"><b style="transform:scaleX(${done})"></b><em>${label}</em></span>`;
  }).join("");
}

function revealBeat() {
  const node = story.beats[story.shown];
  if (!node) return false;
  node.classList.add("on");
  story.shown += 1;
  syncChrome();
  return true;
}

function saveResult() {
  const { score, total, answered } = quizScore();
  if (!answered) return;
  const previous = results[story.chapter.id];
  if (previous?.total !== total || score > previous.score) results[story.chapter.id] = { score, total };
  try {
    localStorage.setItem(storageKey, JSON.stringify(results));
  } catch {
    // Результат остаётся в этой вкладке.
  }
}

// ——— Листание ———

function flipTo(action) {
  if (!document.body.classList.contains("motion-on")) return action();
  const veil = document.createElement("div");
  veil.className = "l-veil";
  story.el.append(veil);
  setTimeout(action, 650);
  setTimeout(() => veil.remove(), 1500);
}

function goChapter(ci, si, options = {}) {
  story.ci = ci;
  story.chapter = story.list[ci];
  flipTo(() => {
    story.slides = buildSlides(story.chapter);
    story.el.querySelector(".l-home").href = listHref(story.chapter);
    showSlide(si < 0 ? story.slides.length - 1 : si, options);
  });
}

function advance() {
  story.el.classList.add("used");
  if (revealBeat()) return;
  if (story.si < story.slides.length - 1) showSlide(story.si + 1);
  else if (story.ci < story.list.length - 1) goChapter(story.ci + 1, 0);
}

function retreat() {
  if (story.si > 0) showSlide(story.si - 1, { showAll: true });
  else if (story.ci > 0) goChapter(story.ci - 1, -1, { showAll: true });
}

// ——— Таймер ———

function beep() {
  try {
    const context = new AudioContext();
    [0, .3, .6].forEach(offset => {
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.frequency.value = 784;
      gain.gain.setValueAtTime(.0001, context.currentTime + offset);
      gain.gain.exponentialRampToValueAtTime(.2, context.currentTime + offset + .03);
      gain.gain.exponentialRampToValueAtTime(.0001, context.currentTime + offset + .25);
      oscillator.connect(gain).connect(context.destination);
      oscillator.start(context.currentTime + offset);
      oscillator.stop(context.currentTime + offset + .3);
    });
  } catch {
    // Таймер всё равно показывает конец.
  }
}

const formatClock = ms => {
  const seconds = Math.ceil(ms / 1000);
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
};

function renderClock() {
  if (!story?.el?.isConnected) return;
  const chip = story.el.querySelector(".l-clock");
  chip.hidden = !clock.total;
  chip.textContent = formatClock(clock.remaining);
  chip.classList.toggle("low", clock.remaining > 0 && clock.remaining < 30000);
  chip.classList.toggle("done", clock.total > 0 && clock.remaining === 0);
  const big = story.el.querySelector(".clock-big");
  if (big) big.textContent = formatClock(clock.remaining);
  const go = story.el.querySelector('[data-b="clock-go"]');
  if (go) go.textContent = clock.interval !== undefined ? "Пауза" : "Старт";
}

function clockSet(minutes) {
  clearInterval(clock.interval);
  clock.interval = undefined;
  clock.total = clock.remaining = Math.max(0, Math.min(90, minutes)) * 60000;
  renderClock();
}

function clockToggle() {
  if (!clock.total) return;
  if (clock.interval !== undefined) {
    clock.remaining = Math.max(0, clock.deadline - performance.now());
    clearInterval(clock.interval);
    clock.interval = undefined;
  } else {
    if (clock.remaining === 0) clock.remaining = clock.total;
    clock.deadline = performance.now() + clock.remaining;
    clock.interval = setInterval(() => {
      clock.remaining = Math.max(0, clock.deadline - performance.now());
      if (!clock.remaining) {
        clearInterval(clock.interval);
        clock.interval = undefined;
        beep();
      }
      renderClock();
    }, 250);
  }
  renderClock();
}

// ——— Перо и указка ———

function clearInk() {
  if (story?.ink) story.ink.ctx.clearRect(0, 0, story.ink.canvas.width, story.ink.canvas.height);
}

function inkSetup() {
  const canvas = story.el.querySelector(".l-ink");
  const ratio = liteMode() ? 1 : Math.min(devicePixelRatio || 1, 2);
  const bounds = story.el.getBoundingClientRect();
  canvas.width = Math.round(bounds.width * ratio);
  canvas.height = Math.round(bounds.height * ratio);
  const ctx = canvas.getContext("2d");
  ctx.scale(ratio, ratio);
  Object.assign(ctx, { lineCap: "round", lineJoin: "round", lineWidth: 5, strokeStyle: "#ffd36b", shadowColor: "#0009", shadowBlur: liteMode() ? 0 : 3 });
  story.ink = { canvas, ctx };
  let last = null;
  canvas.addEventListener("pointerdown", event => { last = [event.offsetX, event.offsetY]; canvas.setPointerCapture(event.pointerId); });
  canvas.addEventListener("pointermove", event => {
    if (!last) return;
    ctx.beginPath();
    ctx.moveTo(...last);
    last = [event.offsetX, event.offsetY];
    ctx.lineTo(...last);
    ctx.stroke();
  });
  const end = () => { last = null; };
  canvas.addEventListener("pointerup", end);
  canvas.addEventListener("pointercancel", end);
}

function setTool(tool) {
  story.tool = story.tool === tool ? null : tool;
  const canvas = story.el.querySelector(".l-ink");
  if (story.tool === "pen" && !story.ink) inkSetup();
  canvas.hidden = story.tool !== "pen";
  if (story.tool !== "pen") clearInk();
  story.el.querySelector(".l-laser").hidden = story.tool !== "laser";
  story.el.classList.toggle("tool-on", Boolean(story.tool));
  story.el.classList.toggle("laser-on", story.tool === "laser");
}

// ——— Меню ———

function openSheet(focus) {
  const sheet = story.el.querySelector(".l-sheet");
  const slide = story.slides[story.si];
  sheet.hidden = false;
  sheet.innerHTML = `<div class="sheet-head"><b>Меню урока</b><button type="button" data-b="close" aria-label="Закрыть">×</button></div>
    <section><h2>Таймер</h2>
      <div class="clock-row"><output class="clock-big">${formatClock(clock.remaining)}</output>
        <button type="button" data-b="clock-go" ${clock.total ? "" : "disabled"}>${clock.interval !== undefined ? "Пауза" : "Старт"}</button>
        <button type="button" data-b="clock-set" data-min="0">Сброс</button></div>
      <div class="chips">${[1, 2, 3, 5, 7, 10, 15].map(minutes => `<button type="button" data-b="clock-set" data-min="${minutes}" aria-pressed="${clock.total === minutes * 60000}">${minutes} мин</button>`).join("")}</div>
    </section>
    <section><h2>Инструменты</h2><div class="chips">
      <button type="button" data-b="tool" data-tool="pen" aria-pressed="${story.tool === "pen"}">Перо (P)</button>
      <button type="button" data-b="tool" data-tool="laser" aria-pressed="${story.tool === "laser"}">Указка (L)</button>
      ${document.fullscreenEnabled ? '<button type="button" data-action="fullscreen">Полный экран (F)</button>' : ""}
    </div></section>
    ${slide.note ? `<section><h2>Подсказка учителю</h2><p>${slide.note}</p>${slide.noteLink ? `<p>${sourceLink(slide.noteLink)}</p>` : ""}</section>` : ""}
    <section><h2>Части урока</h2><ol class="sheet-list">${story.slides.map((item, i) => `<li><button type="button" data-b="slide" data-i="${i}" ${i === story.si ? 'aria-current="step"' : ""}>${slideName(item)}</button></li>`).join("")}</ol></section>
    <section><h2>Все уроки</h2><ol class="sheet-list">${story.list.map((item, i) => `<li><button type="button" data-b="chapter" data-i="${i}" ${i === story.ci ? 'aria-current="step"' : ""}>${item.review ? "" : `${lessonNumber(item)}. `}${item.title}${item.final && item.quarter ? ` · ${item.quarter} четверть` : ""}</button></li>`).join("")}</ol></section>
    <section><h2>Показ</h2>
      <label class="toggle"><input type="checkbox" data-pref="beats" ${boardPrefs.beats ? "checked" : ""}> Текст по фразам</label>
      <label class="toggle"><input type="checkbox" data-pref="quiz" ${boardPrefs.quiz ? "checked" : ""}> Вопросы в конце урока</label>
      <div class="chips">${[[.9, "Текст меньше"], [1, "Обычный"], [1.15, "Крупнее"], [1.3, "Очень крупно"]].map(([value, label]) => `<button type="button" data-b="scale" data-scale="${value}" aria-pressed="${boardPrefs.scale === value}">${label}</button>`).join("")}</div>
      <div class="chips">${motionControl()}<button type="button" data-action="music" data-label aria-pressed="false">Музыка выключена</button></div>
      <p class="keys" data-music-credit></p>
      <p class="keys">Клик или → — дальше, ← — назад, M — меню, P — перо, L — указка, F — полный экран.</p>
    </section>`;
  updateMotion();
  if (focus === "timer") sheet.querySelector(".clock-row button")?.focus();
}

function closeSheet() {
  story.el.querySelector(".l-sheet").hidden = true;
}

function slideName(slide) {
  return {
    hook: "Зацепка", map: "Где и когда", story: slide.part?.title, check: "Остановимся", myth: "Миф или факт", source: "Источник",
    order: "Лента времени", activity: "Практика", summary: "Главное", quiz: `Вопрос ${(slide.index ?? 0) + 1}`, result: "Результат",
    finalIntro: "Начало", exam: `Задание ${(slide.index ?? 0) + 1}`, examKey: "Ключ ответов", examOpen: `Разбор задания ${(slide.index ?? 0) + 1}`, next: "Дальше"
  }[slide.kind];
}

// ——— События ———

function connectBoard() {
  const board = story.el;
  const signal = timelineSession.signal;
  let idle;
  const wake = () => {
    clearTimeout(idle);
    board.classList.remove("idle");
    if (!liteMode()) idle = setTimeout(() => board.classList.add("idle"), 3500);
  };
  wake();
  signal.addEventListener("abort", () => clearTimeout(idle), { once: true });
  document.addEventListener("chronos-motion", () => {
    wake();
    setSlideArt(story.slides[story.si]);
  }, { signal });

  board.addEventListener("pointermove", event => {
    const animate = !liteMode() && event.pointerType !== "touch";
    const laser = story.tool === "laser";
    if (animate || laser) {
      const bounds = board.getBoundingClientRect();
      if (animate) {
        wake();
        board.style.setProperty("--px", (((event.clientX - bounds.left) / bounds.width - .5) * 2).toFixed(3));
        board.style.setProperty("--py", (((event.clientY - bounds.top) / bounds.height - .5) * 2).toFixed(3));
      }
      if (laser) board.querySelector(".l-laser").style.transform = `translate(${event.clientX - bounds.left}px, ${event.clientY - bounds.top}px)`;
    }
    const lens = event.target.closest?.("[data-lens]");
    if (lens) moveLens(lens, event);
  });
  board.addEventListener("click", onBoardClick);
  board.addEventListener("change", event => {
    const input = event.target.closest("[data-pref]");
    if (!input) return;
    boardPrefs[input.dataset.pref] = input.checked;
    saveBoardPrefs();
    const id = story.slides[story.si].id;
    story.slides = buildSlides(story.chapter);
    const index = story.slides.findIndex(slide => slide.id === id);
    showSlide(index < 0 ? story.slides.length - 1 : index, { showAll: true });
    openSheet();
  });
  document.addEventListener("keydown", event => {
    if (!story?.el?.isConnected || event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.target.closest?.("input")) return;
    const onControl = event.target.closest?.("button, a, summary");
    const key = event.key;
    const city = event.target.closest?.(".map-city");
    if (city && (key === " " || key === "Enter")) {
      event.preventDefault();
      selectMapCity(story.slides[story.si], city);
      return;
    }
    if (key === "ArrowRight" || key === "PageDown" || ((key === " " || key === "Enter") && !onControl)) {
      event.preventDefault();
      advance();
    } else if (key === "ArrowLeft" || key === "PageUp") {
      event.preventDefault();
      retreat();
    } else if (key === "Escape") {
      closeSheet();
      if (story.tool) setTool(story.tool);
    } else if (key.length === 1) {
      const lower = key.toLowerCase();
      if (lower === "m" || lower === "ь") story.el.querySelector(".l-sheet").hidden ? openSheet() : closeSheet();
      else if (lower === "p" || lower === "з") setTool("pen");
      else if (lower === "l" || lower === "д") setTool("laser");
      else if (lower === "f" || lower === "а") toggleFullscreen();
    }
  }, { signal });
}

function moveLens(figure, event) {
  const image = figure.querySelector("img");
  const bounds = image.getBoundingClientRect();
  const x = event.clientX - bounds.left;
  const y = event.clientY - bounds.top;
  const glass = figure.querySelector(".lens-glass");
  const inside = x >= 0 && y >= 0 && x <= bounds.width && y <= bounds.height;
  glass.style.opacity = inside ? "1" : "0";
  if (!inside) return;
  const zoom = 2.6;
  const size = glass.offsetWidth;
  const origin = figure.getBoundingClientRect();
  glass.style.left = `${event.clientX - origin.left - size / 2}px`;
  glass.style.top = `${event.clientY - origin.top - size / 2}px`;
  glass.style.backgroundImage = figure.style.getPropertyValue("--src");
  glass.style.backgroundSize = `${bounds.width * zoom}px ${bounds.height * zoom}px`;
  glass.style.backgroundPosition = `${-(x * zoom - size / 2)}px ${-(y * zoom - size / 2)}px`;
}

function selectMapCity(slide, city) {
  const id = city.dataset.city;
  stateOf(slide).city = id;
  story.el.querySelectorAll(".map-city").forEach(node => {
    node.classList.toggle("picked", node === city);
    node.setAttribute("aria-pressed", String(node === city));
  });
  const note = story.el.querySelector(".map-note");
  note.classList.add("on");
  note.innerHTML = `<b>${cityName(slide, id)}.</b> ${slide.map.notes[id] ?? ""}`;
}

function onBoardClick(event) {
  const control = event.target.closest("[data-b]");
  const slide = story.slides[story.si];
  if (!control) {
    const city = event.target.closest?.(".map-city");
    if (city) {
      selectMapCity(slide, city);
      return;
    }
    if (story.tool || !story.el.querySelector(".l-sheet").hidden) {
      if (!event.target.closest(".l-sheet")) closeSheet();
      return;
    }
    if (event.target.closest("a, button, summary, details, figure, .l-top, .l-bottom, input, label, svg")) return;
    advance();
    return;
  }
  if (control.disabled) return;
  const state = stateOf(slide);
  const index = Number(control.dataset.i);
  const rerender = () => {
    const panel = story.el.querySelector(".l-slide");
    const shown = story.shown;
    panel.innerHTML = slideBuilders[slide.kind](slide);
    story.beats = [...panel.querySelectorAll(".beat")];
    story.beats.forEach((node, i) => node.classList.toggle("on", i < shown));
  };
  switch (control.dataset.b) {
    case "next": advance(); break;
    case "prev": retreat(); break;
    case "menu": openSheet(control.dataset.open); break;
    case "close": closeSheet(); break;
    case "tool": setTool(control.dataset.tool); closeSheet(); break;
    case "slide": closeSheet(); showSlide(index, { showAll: true }); break;
    case "chapter": closeSheet(); goChapter(index, 0); break;
    case "clock-set": clockSet(Number(control.dataset.min)); openSheet(); break;
    case "clock-go": clockToggle(); break;
    case "scale":
      boardPrefs.scale = Number(control.dataset.scale);
      saveBoardPrefs();
      story.el.style.setProperty("--bs", boardPrefs.scale);
      openSheet();
      break;
    case "myth": state.picks[index] = control.dataset.pick === "1"; rerender(); break;
    case "order":
      if (index === state.placed.length) {
        state.placed.push(index);
        rerender();
      } else {
        control.classList.remove("shake");
        void control.offsetWidth;
        control.classList.add("shake");
      }
      break;
    case "order-reset": state.placed = []; rerender(); break;
    case "example": state.example = !state.example; rerender(); break;
    case "answer": state.answer = index; rerender(); break;
    case "done": setLessonDone(story.chapter.id, !lessonsDone[story.chapter.id]); rerender(); story.beats.forEach(node => node.classList.add("on")); break;
    case "mode": story.state[story.chapter.id + ":mode"] = control.dataset.mode; rerender(); break;
    case "exam-choice": state.answer = index; rerender(); break;
    case "exam-tf": state.picks[index] = control.dataset.pick === "1"; rerender(); break;
    case "exam-order":
      if (index === state.placed.length) {
        state.placed.push(index);
        rerender();
      } else {
        state.mistakes = (state.mistakes ?? 0) + 1;
        control.classList.remove("shake");
        void control.offsetWidth;
        control.classList.add("shake");
      }
      break;
    case "exam-left": state.left = index; rerender(); break;
    case "exam-right":
      if (state.left === undefined) break;
      if (index === state.left) {
        state.matched[state.left] = index;
        delete state.left;
        rerender();
      } else {
        state.mistakes = (state.mistakes ?? 0) + 1;
        control.classList.remove("shake");
        void control.offsetWidth;
        control.classList.add("shake");
      }
      break;
    case "retry":
      story.slides.filter(item => item.kind === "quiz").forEach(item => delete story.state[story.chapter.id + ":" + item.id]);
      showSlide(story.slides.findIndex(item => item.kind === "quiz"));
      break;
  }
}
