const app = document.getElementById("app");
const siteTools = document.getElementById("site-tools");
const motionToggle = siteTools.querySelector('[data-action="motion"]');
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const motionKey = "history-chronicles.motion.v1";
const device = globalThis.navigator;
const lightByDefault = /Android/i.test(device?.userAgentData?.platform ?? "") ||
  /Android/i.test(device?.userAgent ?? "") ||
  (matchMedia("(pointer: coarse)").matches &&
    ((device?.hardwareConcurrency > 0 && device.hardwareConcurrency <= 4) ||
      (device?.deviceMemory > 0 && device.deviceMemory <= 4)));
let motionPreference;
try {
  motionPreference = localStorage.getItem(motionKey);
} catch {
  // The setting can still be changed for this tab.
}
if (/(?:^\?|&)light=1(?:&|$)/.test(globalThis.location?.search ?? "")) motionPreference = "off";

const liteMode = () => document.body.classList.contains("light-mode");
const motionText = enabled => enabled ? "Анимация вкл." : "Лёгкий режим";

function updateMotion() {
  const enabled = !reducedMotion.matches && (motionPreference === "on" ||
    (motionPreference !== "off" && !lightByDefault));
  const changed = liteMode() === enabled;
  document.body.classList.toggle("motion-on", enabled);
  document.body.classList.toggle("light-mode", !enabled);
  const controls = document.querySelectorAll('[data-action="motion"]');
  for (const control of controls) {
    control.setAttribute("aria-pressed", String(enabled));
    control.textContent = motionText(enabled);
    control.disabled = reducedMotion.matches;
    control.title = reducedMotion.matches ? "Движение ограничено настройками устройства"
      : enabled ? "Включить лёгкий режим" : "Включить полную анимацию";
  }
  if (changed) document.dispatchEvent?.(new Event("chronos-motion"));
}

function toggleMotion() {
  motionPreference = document.body.classList.contains("motion-on") ? "off" : "on";
  try {
    localStorage.setItem(motionKey, motionPreference);
  } catch {
    // The setting is still active in this tab.
  }
  updateMotion();
}

function motionControl() {
  const enabled = document.body.classList.contains("motion-on");
  return `<button class="motion-toggle" type="button" data-action="motion" aria-pressed="${enabled}" ${reducedMotion.matches ? "disabled" : ""}>${motionText(enabled)}</button>`;
}

reducedMotion.addEventListener("change", updateMotion);
updateMotion();
const storageKey = "history-chronicles.results.v1";
const studyChapters = uzChapters;
let timelineSession;
const results = {};

try {
  const stored = JSON.parse(localStorage.getItem(storageKey)) || {};
  for (const chapter of studyChapters) {
    const entry = stored[chapter.id];
    const { score, total } = Number.isInteger(entry) ? { score: entry, total: 3 } : entry ?? {};
    if (Number.isInteger(total) && total > 0 && total <= chapter.quiz.length &&
        Number.isInteger(score) && score >= 0 && score <= total) {
      results[chapter.id] = { score, total };
    }
  }
} catch {
  // The app also works with storage disabled.
}

// Маленькая панель «Анимация / Полный экран» видна везде, кроме урока: у урока свои настройки в меню.
function updateNavigation(section) {
  siteTools.hidden = section === "lesson";
  siteTools.dataset.section = section;
}

function paint(html, resetScroll = true) {
  timelineSession?.abort();
  timelineSession = new AbortController();
  app.innerHTML = html;
  if (resetScroll) {
    window.scrollTo(0, 0);
    app.querySelector("h1")?.focus({ preventScroll: true });
  }
}

function sourceLink([label, url]) {
  return `<a href="${url}" target="_blank" rel="noopener noreferrer">${label} ↗</a>`;
}

function renderHome() {
  paint(`<section class="stage mist-home" aria-labelledby="home-title">
    <div class="mist-sky" aria-hidden="true"></div>
    <div class="mist-walkers" aria-hidden="true"></div>
    ${liteMode() ? "" : '<div class="mist-light" aria-hidden="true"></div>'}
    <div class="mist-fog" aria-hidden="true"><i></i><i></i><i></i></div>
    ${liteMode() ? "" : '<canvas class="mist-dust" aria-hidden="true"></canvas>'}
    <div class="mist-center">
      <h1 id="home-title" tabindex="-1"><span class="mist-chronos" aria-label="Chronos">CHRONOS</span><span class="mist-small">история сквозь века</span></h1>
      <nav class="mist-choice" aria-label="Разделы истории">
        <a class="mist-button" href="#lessons">Уроки</a>
        <a class="mist-button" href="#explore">Интерактив</a>
      </nav>
    </div>
    <footer class="mist-bar">
      <a href="#journal">Журнал <span id="home-count"></span></a>
      <span class="mist-brand">Chronos</span>
      <span></span>
    </footer>
  </section>`);
  app.querySelector("#home-count").textContent = Object.keys(results).length + "/" + studyChapters.length;
  connectHome();
}

// Страница раздела в стиле главной: туман, крупный заголовок и ряд уроков-карточек.
// kind: "uz" — история Узбекистана (7, 8 классы), "world" — всемирная история (6, 7 классы).
function renderCourse(kind, grade) {
  try { localStorage.setItem(kind === "uz" ? "chronos.lastUz" : "chronos.lastWorld", grade); } catch {}
  const uz = kind === "uz";
  const key = uz ? grade : "w" + grade;
  const entries = uzCourses[key];
  const renderList = (chapters, first = 0) => `<ol class="course-list" start="${first + 1}">${chapters.map((chapter, index) => `<li style="--i:${Math.min(index, 14)}"><a class="course-card" href="#story/${chapter.id}/1">
    <span class="course-img"><img src="assets/thumbs/${chapter.cover.split("|")[0]}.jpg" data-thumbnail data-chain="${chapter.cover}" alt="" loading="lazy" decoding="async" draggable="false"></span>
    <span class="course-num">${String(first + index + 1).padStart(2, "0")}${lessonsDone[chapter.id] ? "<em>✓ пройдено</em>" : ""}</span>
    <span class="course-year">${chapter.year}${chapter.part ? ` · Часть ${chapter.part}` : ""}</span>
    <span class="course-name">${chapter.title}</span>
  </a></li>`).join("")}</ol>`;
  const catalog = uz
    ? [2, 3, 4].map(quarter => {
      const chapters = entries.filter(chapter => chapter.quarter === quarter);
      if (!chapters.length) return "";
      const review = quarterReviewAfter(chapters.at(-1));
      return `<section class="course-period" aria-labelledby="period-${quarter}">
        <h2 id="period-${quarter}">${quarter} четверть</h2>${renderList(chapters, entries.indexOf(chapters[0]))}
        ${review ? `<footer class="course-foot"><a class="course-check" href="#review/${review.id}">Проверь себя · ${quarter} четверть</a></footer>` : ""}
      </section>`;
    }).join("")
    : renderList(entries);
  paint(`<section class="stage mist-home course" aria-labelledby="course-title">
    <div class="mist-sky" aria-hidden="true"></div>
    <div class="mist-fog" aria-hidden="true"><i></i><i></i><i></i></div>
    <header class="course-top">
      <a class="course-brand" href="#home">CHRONOS</a>
      <span class="course-links"><a class="course-journal" href="#explore">Интерактив</a><a class="course-journal" href="#journal">Журнал <span>${Object.keys(results).length}/${studyChapters.length}</span></a></span>
    </header>
    <div class="course-head">
      <h1 id="course-title" tabindex="-1">Уроки</h1>
      <nav class="course-grades course-subject" aria-label="Предмет"><a href="#uzbekistan/${localStorage.getItem("chronos.lastUz") ?? "7"}" ${uz ? 'aria-current="page"' : ""}>История Узбекистана</a><a href="#world/${localStorage.getItem("chronos.lastWorld") ?? "6"}" ${uz ? "" : 'aria-current="page"'}>Всемирная история</a></nav>
      <nav class="course-grades" aria-label="Класс">${(uz ? ["7", "8"] : ["6", "7"]).map(value => `<a href="#${uz ? "uzbekistan" : "world"}/${value}" ${value === grade ? 'aria-current="page"' : ""}>${value} класс</a>`).join("")}</nav>
    </div>
    ${catalog}
    ${uzReviews[key].some(review => !review.quarter) ? `<footer class="course-foot">${finalUnlocked(key) ? `<a class="course-check" href="#review/uz-final-${key}">Проверь себя</a>`
      : `<span class="course-check locked" title="Откроется, когда будут отмечены все занятия ${uz ? "2–4 четвертей" : "курса"}, кроме последнего">🔒 Проверь себя</span>`}</footer>` : ""}
  </section>`);
}

function renderJournal() {
  const groups = [
    ...["w6", "w7"].map(key => [`Всемирная история · ${key.slice(1)} класс`, [...uzCourses[key], ...uzReviews[key]]]),
    ...["7", "8"].map(grade => [`История Узбекистана · ${grade} класс`, [...uzLessonSequence[grade], ...uzReviews[grade].filter(review => !review.quarter)]])
  ];
  paint(`<section class="journal shell">
    <a class="quiet journal-back" href="#home">← На главную</a>
    <h1 tabindex="-1">Мой <em>журнал</em></h1>
    <p>Пройдено: ${Object.keys(results).length} из ${studyChapters.length}. Здесь хранится лучший результат каждой викторины на этом устройстве.</p>
    ${groups.map(([title, entries]) => `<section class="journal-group">
      <h2>${title}</h2>
      <ul class="journal-list">${entries.map(chapter => `<li>
        <span class="journal-year">${chapter.hours ?? chapter.year}</span>
        <div><h3>${chapter.title}</h3><span class="journal-status">${chapter.id in results ? "Верных ответов: " + results[chapter.id].score + " из " + results[chapter.id].total : "Викторина впереди"}</span></div>
        <a class="button outline" href="#${chapter.review ? "review" : "chapter"}/${chapter.id}">${chapter.id in results ? "Повторить" : "Открыть"} <span aria-hidden="true">→</span></a>
      </li>`).join("")}</ul>
    </section>`).join("")}
  </section>`);
}

function route() {
  const hash = location.hash.slice(1);
  const uzGrade = /^uzbekistan\/([78])$/.exec(hash)?.[1];
  const worldGrade = /^world\/([67])$/.exec(hash)?.[1];
  if (hash === "journal") {
    updateNavigation("journal");
    renderJournal();
    return;
  }
  if (hash === "people" || hash === "discoveries") {
    updateNavigation(hash);
    renderRuler(hash);
    return;
  }
  const exploreMatch = /^explore(?:\/(web|parallel|dynasty|museum)(?:\/(.*))?)?$/.exec(hash);
  if (exploreMatch) {
    updateNavigation("explore");
    renderExplore(exploreMatch[1], exploreMatch[2]);
    return;
  }
  if (hash === "lessons") {
    updateNavigation("uzbekistan");
    renderCourse("uz", localStorage.getItem("chronos.lastUz") ?? "7");
    return;
  }
  if (hash === "world" || hash === "timeline" || worldGrade) {
    updateNavigation("world");
    renderCourse("world", worldGrade ?? "6");
    return;
  }
  if (hash === "uzbekistan" || uzGrade) {
    updateNavigation("uzbekistan");
    renderCourse("uz", uzGrade ?? "7");
    return;
  }
  const storyMatch = /^(?:story|lesson|chapter|quiz|review)\/((?:uz|wh)[a-z0-9-]+)(?:\/(\d+))?$/.exec(hash);
  if (storyMatch?.[1] === "uz-final-8") {
    location.replace("#uzbekistan/8");
    return;
  }
  const chapter = storyMatch && uzChapters.find(item => item.id === storyMatch[1]);
  if (chapter) {
    if (chapter.final && !chapter.quarter && !finalUnlocked(chapter.key)) {
      location.replace(`#${chapter.subject === "world" ? "world" : "uzbekistan"}/${chapter.grade}`);
      return;
    }
    updateNavigation("lesson");
    startStory(chapter, hash.startsWith("story/") ? Number(storyMatch[2] ?? 1) - 1 : 0);
    return;
  }
  updateNavigation("home");
  renderHome();
}

app.addEventListener("click", event => {
  const action = event.target.closest("button")?.dataset.action;
  if (action === "motion") toggleMotion();
  if (action === "fullscreen") toggleFullscreen();
  if (action === "music") music.toggle();
});

// Если новой картины ещё нет, подставляется запасная из цепочки «новая|запасная».
document.addEventListener("error", event => {
  const img = event.target;
  if (!(img instanceof HTMLImageElement) || !img.dataset.chain) return;
  const names = img.dataset.chain.split("|");
  if (img.hasAttribute("data-thumbnail")) {
    img.removeAttribute("data-thumbnail");
    img.src = `assets/${names[0]}.webp`;
    return;
  }
  const step = Number(img.dataset.step ?? 0) + 1;
  if (step >= names.length) return;
  img.dataset.step = step;
  img.src = `assets/${names[step]}.webp`;
}, true);

async function toggleFullscreen() {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch {
    // The scene already fills the browser window.
  }
}

const fullscreenToggle = siteTools.querySelector('[data-action="fullscreen"]');
fullscreenToggle.hidden = !document.fullscreenEnabled;
document.addEventListener("fullscreenchange", () => {
  const label = document.fullscreenElement ? "Выйти из полноэкранного режима" : "На весь экран";
  fullscreenToggle.setAttribute("aria-label", label);
  fullscreenToggle.title = label;
});
siteTools.addEventListener("click", event => {
  const action = event.target.closest("[data-action]")?.dataset.action;
  if (action === "motion") toggleMotion();
  if (action === "fullscreen") toggleFullscreen();
  if (action === "music") music.toggle();
});

window.addEventListener("hashchange", route);
route();
