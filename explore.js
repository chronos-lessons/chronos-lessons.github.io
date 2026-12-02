// Раздел «Интерактив»: обзор, «Нити истории», «Хроносфера», «Династии» и «Музей артефактов».
// Маршруты: #explore, #explore/web[/id], #explore/parallel[/год], #explore/dynasty[/id], #explore/museum[/id].

const worldTabs = active => `<nav class="course-grades course-tabs" aria-label="Интерактивные разделы">
  ${[["people", "Великие люди", "#people"], ["discoveries", "Открытия", "#discoveries"], ["dynasty", "Династии", "#explore/dynasty"],
    ["web", "Нити истории", "#explore/web"], ["parallel", "Хроносфера", "#explore/parallel"], ["museum", "Музей", "#explore/museum"]]
    .map(([id, label, href]) => `<a href="${href}" ${id === active ? 'aria-current="page"' : ""}>${label}</a>`).join("")}
</nav>`;

function exploreShell(active, className, inner) {
  return `<section class="stage mist-home explore ${className}" aria-labelledby="x-title">
    <div class="mist-sky" aria-hidden="true"></div>
    <div class="mist-fog" aria-hidden="true"><i></i><i></i><i></i></div>
    <header class="course-top">
      <a class="course-brand" href="#explore" title="Все интерактивные разделы">CHRONOS</a>
      ${worldTabs(active)}
      <span class="course-links"><a class="course-journal" href="#lessons">Уроки</a><a class="course-journal" href="#journal">Журнал <span>${Object.keys(results).length}/${studyChapters.length}</span></a></span>
    </header>
    ${inner}
  </section>`;
}

const yearText = year => {
  const n = Math.round(year);
  return n < 0 ? `${-n} до н. э.` : `${n} г.`;
};

// Единый «узел»: человек или открытие.
const webNodes = new Map([
  ...people.map(item => [item.id, { id: item.id, kind: "people", name: item.name, sub: item.role, years: item.years, text: item.text,
    image: `assets/figures/${item.figure ?? item.id}.webp`, year: item.born + ((item.died ?? new Date().getFullYear()) - item.born) / 2 }]),
  ...discoveries.map(item => [item.id, { id: item.id, kind: "discoveries", name: item.name, sub: item.who, years: item.years, text: item.text,
    image: `assets/discoveries/${item.id}.webp`, year: item.year }])
]);

// Круглый портрет. Если картинки пока нет, кружок не показывается вовсе (без пустых букв).
const pic = (src, extra = "") => src ? `<span class="x-pic ${extra}"><img src="${src}" alt="" draggable="false" loading="lazy" onerror="this.parentNode.remove()"></span>` : "";

// ——— Обзор раздела ———

function renderHub() {
  const cards = [
    ["#people", "Великие люди", "Лента жизней: листайте годы и знакомьтесь с людьми, изменившими мир.", "assets/figures/leonardo-da-vinci.webp", "figure"],
    ["#discoveries", "Открытия", "От земледелия до снимка чёрной дыры — изобретения на ленте времени.", "assets/discoveries/compass.webp", "object"],
    ["#explore/dynasty", "Династии", `${dynasties.length} родословных: браки, наследники и борьба за власть.`, "assets/figures/babur.webp", "figure"],
    ["#explore/web", "Нити истории", "Кто на кого повлиял: учителя, соперники, наследники идей.", "assets/figures/aristotle.webp", "figure"],
    ["#explore/parallel", "Хроносфера", "Один год — пять частей света: что происходило в одно и то же время.", "assets/ach-persepolis.webp", "scene"],
    ["#explore/museum", "Музей артефактов", "Подлинные вещи древности: рассмотрите их вблизи и узнайте их историю.", "assets/artifacts/ishtar-gate.webp", "scene"]
  ];
  paint(exploreShell("", "hub", `
    <div class="x-head"><h1 id="x-title" tabindex="-1">Интерактив</h1><p>Выберите, с чего начать.</p></div>
    <ol class="hub-grid">${cards.map(([href, title, text, image, kind], i) => `<li style="--i:${i}"><a class="hub-card" href="${href}">
      <span class="hub-img ${kind}"><img src="${image}" alt="" loading="lazy" draggable="false" onerror="this.remove()"></span>
      <span class="hub-copy"><b>${title}</b><span>${text}</span></span></a></li>`).join("")}</ol>`));
}

// ——— Общие мелочи для новых страниц ———
// Картинка из уроков: сначала лёгкая миниатюра, при её отсутствии — полный фон, иначе картинка убирается.
const sceneImg = (key, cls = "") => key ? `<img class="${cls}" src="assets/thumbs/${key}.jpg" alt="" loading="lazy" draggable="false" onerror="if(!this.dataset.f){this.dataset.f=1;this.src='assets/${key}.webp'}else{this.remove()}">` : "";
const regionIcons = {
  eu: '<path d="M6 30V14l4 3V9l4 3V6l4 3 4-3v6l4-3v8l4-3v16Z"/><path d="M15 30v-7h6v7"/>',
  me: '<path d="M24 8a12 12 0 1 0 6 20 10 10 0 1 1-6-20Z"/>',
  ca: '<path d="M3 29 13 13l6 9 4-6 10 13Z"/><path d="m10 18 3 2 3-3"/>',
  as: '<path d="M6 30h24M9 30V20h18v10M7 20l11-7 11 7M12 13l6-6 6 6M14 30v-6h8v6"/>',
  af: '<circle cx="18" cy="18" r="12"/><path d="M6 18h24M18 6c-5 6-5 18 0 24M18 6c5 6 5 18 0 24"/>'
};
const regionIcon = code => `<svg class="ri" viewBox="0 0 36 36" aria-hidden="true">${regionIcons[code] ?? ""}</svg>`;

// Картинки событий Хроносферы (из фонов уроков). Ключ — год события.
const eventScenes = { "-776": "anc-greek-temple", "-753": "anc-rome-forum", "-612": "ne-nineveh", "-605": "ne-babylon-gate", "-586": "ne-babylon-gate", "-563": "ind-sanchi", "-551": "cn-confucius",
  "-550": "ach-persepolis", "-539": "ach-persepolis", "-522": "ach-satrapy", "-509": "anc-rome-forum", "-508": "anc-pnyx", "-490": "anc-persian-aegean", "-480": "anc-persian-aegean", "-431": "anc-sparta",
  "-399": "anc-greek-learning", "-334": "ach-audience", "-330": "ach-audience", "-329": "anc-alexander-sogd", "-321": "ind-ashoka", "-261": "ind-sanchi", "-250": "anc-ai-khanoum", "-221": "cn-qin-army",
  "-202": "cn-qin-court", "-138": "anc-silk-pass", "-130": "anc-kushan", "-49": "anc-rome-forum", "-44": "anc-rome-forum", "-27": "anc-rome-augustus", "-1046": "cn-zhou", "-1274": "anc-egypt-nile",
  "105": "w7-china-ink", "150": "anc-kushan", "330": "med-byzantium", "395": "med-rome", "410": "med-rome-city", "476": "med-rome", "527": "med-byzantium", "570": "isl-mecca", "618": "w7-china-changan",
  "622": "isl-medina", "636": "cal-conquest", "661": "cal-damascus", "710": "cal-bukhara-umayyad", "750": "cal-baghdad", "751": "khorasan-talas", "762": "cal-baghdad", "800": "med-charlemagne", "843": "med-empire",
  "820": "samanid-silver", "900": "samanid-bukhara", "907": "w7-china-kaifeng", "1040": "oghuz-syrdarya", "1055": "slj-isfahan", "1066": "med-england", "1071": "slj-manzikert", "1096": "w7-crusade-jerusalem",
  "1099": "w7-crusade-jerusalem", "1206": "mon-steppe", "1219": "mon-army", "1220": "mon-army", "1258": "mon-army", "1370": "temur-samarkand", "1402": "temur-steppe", "1405": "temur-courtyard", "1428": "chagatai-astronomy",
  "1501": "temur-kesh", "1526": "temur-urgench" };

// ——— Нити истории ———
// Короткая подпись на линии связи — по смыслу полной подписи.
const threadVerb = label => {
  const l = label.toLowerCase();
  if (/учител|ученик/.test(l)) return "учитель";
  if (/дед и внук|отец и сын|потомок|приёмный/.test(l)) return "родство";
  if (/сопернич|противник|война|воевал|«война|спор/.test(l)) return "соперничество";
  if (/^(создал|изобр|автор|открыл|сформулир|составил|написал|предсказал|ввела|совершил|улучшил)/.test(l)) return "создал";
  if (/вдохнов|пример|восхищ|почитал|ценил|видел себя|изучал|опирал/.test(l)) return "вдохновил";
  if (/служил|при дворе|при его дворе|двор/.test(l)) return "при дворе";
  return "повлиял";
};
const threadOpposed = label => /сопернич|противник|воевал|война|спор|опроверг/.test(label.toLowerCase());

function renderWeb(id) {
  const linkedIds = [...new Set(webEdges.flat().filter(value => webNodes.has(value)))];
  const start = linkedIds.includes(id) ? id : "gutenberg";
  const chrono = linkedIds.slice().sort((a, b) => webNodes.get(a).year - webNodes.get(b).year);
  let kindFilter = "all";
  paint(exploreShell("web", "threads", `
    <div class="xp-hero">
      <div class="xp-hero-copy"><p class="xp-crumbs"><a href="#explore">Интерактив</a> / Нити истории</p>
        <h1 id="x-title" tabindex="-1">Нити истории</h1>
        <p class="xp-lead">Всё в истории связано. Посмотрите, кто и что повлияло на человека или открытие и на что повлияло оно само.</p></div>
      <div class="xp-hero-art threads-art" aria-hidden="true">${sceneImg("temur-samarkand")}</div>
    </div>
    <div class="xp-toolbar">
      <div class="xp-pills">${[["all", "Все связи"], ["people", "Люди"], ["discoveries", "Открытия"]].map(([k, l]) => `<button type="button" data-kind="${k}" class="${k === "all" ? "on" : ""}">${l}</button>`).join("")}</div>
      <label class="xp-search"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg>
        <input list="thread-names" placeholder="Найти человека или открытие…" aria-label="Поиск"><datalist id="thread-names">${chrono.map(v => `<option value="${webNodes.get(v).name}">`).join("")}</datalist></label>
    </div>
    <div class="th-layout">
      <section class="th-board"><svg class="th-lines" aria-hidden="true"></svg><div class="th-col th-in"></div><div class="th-center"></div><div class="th-col th-out"></div>
        <div class="th-legend"><span><i class="lg-direct"></i>Повлиял напрямую</span><span><i class="lg-opposed">✕</i>Соперничество, спор</span><span><i class="lg-arrow">→</i>Стрелка показывает, на кого направлено влияние</span></div>
      </section>
      <aside class="th-side" aria-live="polite"></aside>
    </div>
    <div class="th-time">
      <button type="button" class="xp-round" data-step="-1" aria-label="Раньше">‹</button>
      <div class="th-track"></div>
      <button type="button" class="xp-round" data-step="1" aria-label="Позже">›</button>
    </div>`));
  const board = app.querySelector(".th-board"), side = app.querySelector(".th-side"), track = app.querySelector(".th-track");
  const [minY, maxY] = [webNodes.get(chrono[0]).year, webNodes.get(chrono.at(-1)).year];
  // Шкала по порядку узлов: точки идут равномерно, а годы между ними вставляются по интерполяции.
  const years = chrono.map(v => webNodes.get(v).year);
  const pos = year => {
    if (year <= years[0]) return 0;
    if (year >= years.at(-1)) return 100;
    const i = years.findIndex(y => y >= year);
    const span = years[i] - years[i - 1] || 1;
    return (i - 1 + (year - years[i - 1]) / span) / (years.length - 1) * 100;
  };
  let current = start;
  const kindLabel = node => node.kind === "people" ? "Личность" : "Открытие";
  const card = (node, edge, side) => {
    const opposed = threadOpposed(edge[2]);
    return `<button type="button" class="th-card${opposed ? " opposed" : ""}" data-id="${node.id}" data-kind="${node.kind}">
      ${pic(node.image)}<span><small>${kindLabel(node)}</small><b>${node.name}</b><i>${node.years}</i></span>
      <em class="th-verb">${opposed ? "✕ " : ""}${threadVerb(edge[2])}</em></button>`;
  };
  const draw = nodeId => {
    current = nodeId;
    const node = webNodes.get(nodeId);
    history.replaceState(null, "", `#explore/web/${nodeId}`);
    const incoming = webEdges.filter(e => e[1] === nodeId), outgoing = webEdges.filter(e => e[0] === nodeId);
    board.querySelector(".th-in").innerHTML = incoming.length ? `<h2>Повлияли</h2>${incoming.map(e => card(webNodes.get(e[0]), e, "in")).join("")}` : "";
    board.querySelector(".th-out").innerHTML = outgoing.length ? `<h2>Повлиял(о) на</h2>${outgoing.map(e => card(webNodes.get(e[1]), e, "out")).join("")}` : "";
    board.querySelector(".th-center").innerHTML = `<div class="th-hub"><span class="th-hub-img">${node.kind === "people" ? `<img src="${node.image}" alt="" class="portrait" onerror="this.remove()">` : `<img src="${node.image}" alt="" onerror="this.remove()">`}</span>
      <small>${kindLabel(node)}</small><b>${node.name}</b><i>${node.years}</i></div>`;
    const list = [...incoming.map(e => ["in", e[0], e]), ...outgoing.map(e => ["out", e[1], e])];
    side.innerHTML = `<div class="th-side-img">${node.kind === "people" ? `<img src="${node.image}" alt="" class="portrait" onerror="this.remove()">` : `<img src="${node.image}" alt="" onerror="this.remove()">`}</div>
      <p class="xp-kicker">${kindLabel(node)}</p><h2>${node.name}</h2><p class="th-years">${node.years} · ${node.sub}</p><p>${node.text}</p>
      <h3>Ключевые связи</h3>
      <ul class="th-links">${list.map(([dir, other, e]) => `<li><button type="button" data-id="${other}"><span class="th-dir ${threadOpposed(e[2]) ? "opp" : ""}">${dir === "in" ? "←" : "→"}</span><b>${webNodes.get(other).name}</b><em>${e[2]}</em></button></li>`).join("")}</ul>
      <div class="th-actions"><a class="xp-btn" href="#explore/parallel/${Math.round(node.year)}">Хроносфера: что было тогда →</a><a class="xp-ghost" href="#${node.kind}">На ленте</a></div>`;
    track.innerHTML = `<i class="th-axis"></i>${[-3000, -500, 0, 500, 1000, 1500, 1800, 1900, 2000].filter(y => y > minY && y < maxY).map(y => `<span class="th-tick" style="left:${pos(y)}%">${y < 0 ? `${-y} до н. э.` : y === 0 ? "н. э." : y}</span>`).join("")}
      ${chrono.map(v => `<button type="button" class="th-dot${v === nodeId ? " on" : ""}" data-id="${v}" style="left:${pos(webNodes.get(v).year)}%" title="${webNodes.get(v).name}"></button>`).join("")}
      <span class="th-now" style="left:${pos(node.year)}%">${yearText(node.year)}</span>`;
    applyKind();
    board.classList.remove("swap"); void board.offsetWidth; board.classList.add("swap");
    requestAnimationFrame(() => requestAnimationFrame(lines));
  };
  const applyKind = () => board.querySelectorAll(".th-card").forEach(c => { c.hidden = kindFilter !== "all" && c.dataset.kind !== kindFilter; });
  const lines = () => {
    const svg = board.querySelector(".th-lines"), box = board.getBoundingClientRect(), hub = board.querySelector(".th-hub").getBoundingClientRect();
    svg.setAttribute("viewBox", `0 0 ${box.width} ${box.height}`);
    svg.innerHTML = `<defs><marker id="th-arrow" markerWidth="9" markerHeight="9" refX="6" refY="3.5" orient="auto"><path d="M0 0L7 3.5L0 7" fill="none" stroke="#9b7936" stroke-width="1.5"/></marker></defs>` +
      [...board.querySelectorAll(".th-card:not([hidden])")].map(node => {
        const r = node.getBoundingClientRect(), left = Boolean(node.closest(".th-in"));
        const x1 = (left ? r.right : r.left) - box.left, y1 = r.top + r.height / 2 - box.top;
        const x2 = (left ? hub.left : hub.right) - box.left, y2 = hub.top + hub.height / 2 - box.top;
        const mid = (x1 + x2) / 2, opposed = node.classList.contains("opposed");
        const d = left ? `M${x1} ${y1} C${mid} ${y1} ${mid} ${y2} ${x2 - 4} ${y2}` : `M${x2} ${y2} C${mid} ${y2} ${mid} ${y1} ${x1 - 4} ${y1}`;
        return `<path class="${opposed ? "opp" : ""}" d="${d}" marker-end="url(#th-arrow)"/>`;
      }).join("");
  };
  app.addEventListener("click", event => {
    const target = event.target.closest("[data-id]");
    if (target && webNodes.has(target.dataset.id)) { draw(target.dataset.id); return; }
    const kind = event.target.closest("[data-kind]:not(.th-card)");
    if (kind) { kindFilter = kind.dataset.kind; app.querySelectorAll(".xp-pills [data-kind]").forEach(b => b.classList.toggle("on", b === kind)); applyKind(); lines(); return; }
    const step = event.target.closest("[data-step]");
    if (step) { const i = chrono.indexOf(current) + Number(step.dataset.step); if (chrono[i]) draw(chrono[i]); }
  }, { signal: timelineSession.signal });
  app.querySelector(".xp-search input").addEventListener("change", event => {
    const query = event.target.value.trim().toLowerCase();
    const found = chrono.find(v => webNodes.get(v).name.toLowerCase() === query) ?? chrono.find(v => webNodes.get(v).name.toLowerCase().includes(query));
    if (found) { draw(found); event.target.value = ""; }
  }, { signal: timelineSession.signal });
  window.addEventListener("resize", lines, { signal: timelineSession.signal });
  draw(start);
}

// ——— Хроносфера ———

function renderParallel(arg) {
  let year = arg !== undefined && arg !== "" && Number.isFinite(Number(arg)) ? Math.round(Number(arg)) : -330;
  year = Math.max(-1300, Math.min(1550, year));
  let win = 50, timer = 0, peopleIndex = 0;
  paint(exploreShell("parallel", "chrono", `
    <div class="xp-hero">
      <div class="xp-hero-copy"><p class="xp-crumbs"><a href="#explore">Интерактив</a> / Хроносфера</p>
        <h1 id="x-title" tabindex="-1">Хроносфера</h1><p class="xp-lead">Что происходило в мире в одно и то же время?</p></div>
      <div class="cs-yearbox">
        <button type="button" class="xp-round" data-step="-10" aria-label="На 10 лет назад">‹</button>
        <output class="cs-year" aria-live="polite"></output>
        <button type="button" class="xp-round" data-step="10" aria-label="На 10 лет вперёд">›</button>
        <button type="button" class="cs-play" aria-label="Листать годы автоматически" aria-pressed="false"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg></button>
      </div>
      <div class="xp-hero-art chrono-art" aria-hidden="true"></div>
    </div>
    <div class="cs-scale">
      <div class="cs-win" role="group" aria-label="Окно">${[25, 50, 100].map(v => `<button type="button" data-win="${v}" class="${v === win ? "on" : ""}">± ${v}</button>`).join("")}</div>
      <div class="cs-axis" title="Нажмите или проведите, чтобы выбрать год"></div>
    </div>
    <div class="cs-presets">${parallelPresets.map(([label, value]) => `<button type="button" data-year="${value}">${label}</button>`).join("")}</div>
    <div class="cs-lanes"></div>
    <div class="cs-bottom">
      <section class="cs-people"><header><h2>Жили в это время</h2><span><button type="button" class="xp-round sm" data-people="-1" aria-label="Назад">‹</button><button type="button" class="xp-round sm" data-people="1" aria-label="Вперёд">›</button></span></header><div class="cs-people-list"></div></section>
      <section class="cs-disc"><header><h2>Открытия рядом</h2><a href="#discoveries">Смотреть все →</a></header><div class="cs-disc-list"></div></section>
    </div>`));
  // Карта мира бледным фоном справа в шапке.
  try { app.querySelector(".chrono-art").innerHTML = worldMap({ box: [-20, 5, 150, 62], places: {} }); } catch { /* карта необязательна */ }
  const axis = app.querySelector(".cs-axis"), lanesEl = app.querySelector(".cs-lanes");
  const draw = () => {
    const min = year - win, max = year + win, x = y => (y - min) / (max - min) * 100;
    app.querySelector(".cs-year").textContent = yearText(year);
    app.querySelectorAll("[data-win]").forEach(b => b.classList.toggle("on", Number(b.dataset.win) === win));
    app.querySelectorAll("[data-year]").forEach(b => b.classList.toggle("on", Number(b.dataset.year) === year));
    history.replaceState(null, "", `#explore/parallel/${year}`);
    const step = win <= 25 ? 5 : win <= 50 ? 10 : 25;
    const ticks = [];
    for (let t = Math.ceil(min / step) * step; t <= max; t += step) ticks.push(t);
    axis.innerHTML = `<i class="cs-line"></i>${ticks.map(t => `<span class="cs-tick${t % (step * 2) === 0 ? " big" : ""}" style="left:${x(t)}%">${t % (step * 2) === 0 ? `<b>${t < 0 ? -t : t}</b>` : ""}</span>`).join("")}
      <span class="cs-edge l">${yearText(min)}</span><span class="cs-edge r">${yearText(max)}</span><span class="cs-mark" style="left:50%"><b>${yearText(year)}</b></span>`;
    // Дорожки регионов: карточки событий стоят на своём месте на оси, наложения уходят во второй ряд.
    const width = axis.clientWidth, cardW = Math.min(270, Math.max(210, width / 4.2));
    lanesEl.innerHTML = parallelRegions.map(([code, label]) => {
      const events = parallelEvents.filter(e => e[1] === code && e[0] >= min && e[0] <= max).sort((a, b) => a[0] - b[0]);
      const rows = [];
      const placed = events.map(e => {
        const px = Math.max(0, Math.min(width - cardW, x(e[0]) / 100 * width - 24));
        let row = rows.findIndex(end => end + 10 < px);
        if (row < 0) { row = rows.length; rows.push(0); }
        rows[row] = px + cardW;
        return { e, px, row, pin: x(e[0]) / 100 * width };
      });
      return `<section class="cs-lane${events.length ? "" : " empty"}"><div class="cs-lane-name">${regionIcon(code)}<b>${label}</b></div>
        <div class="cs-lane-track" style="height:${rows.length ? rows.length * 104 + 16 : 44}px">${events.length ? placed.map(({ e, px, row, pin }) => `
          <i class="cs-pin" style="left:${pin}px;top:${row * 104}px"></i>
          <article class="cs-ev${Math.abs(e[0] - year) <= 5 ? " now" : ""}" style="left:${px}px;top:${row * 104 + 12}px;width:${cardW}px">${sceneImg(eventScenes[e[0]])}<div><b>${yearText(e[0])}</b><p>${e[2]}</p></div></article>`).join("")
          : `<p class="cs-none">В эти годы — без записей в нашей хронике</p>`}</div></section>`;
    }).join("");
    const alive = people.filter(p => p.born <= year && year <= (p.died ?? 3000));
    peopleIndex = Math.min(peopleIndex, Math.max(0, alive.length - 1));
    app.querySelector(".cs-people-list").innerHTML = alive.length ? alive.map((p, i) => `<article class="cs-person${i === peopleIndex ? " on" : ""}">
        <span class="cs-person-img"><img src="assets/figures/${p.figure ?? p.id}.webp" alt="" onerror="this.remove()"></span>
        <div><h3>${p.name} <small>${year - p.born} лет</small></h3><p>${p.text}</p><a href="#explore/web/${p.id}">Нити истории →</a></div></article>`).join("")
      : `<p class="cs-none">Из героев нашей ленты в этот год никто не жил.</p>`;
    app.querySelector(".cs-people-list").dataset.count = alive.length;
    const near = discoveries.filter(d => Math.abs(d.year - year) <= Math.max(win, 100)).sort((a, b) => Math.abs(a.year - year) - Math.abs(b.year - year)).slice(0, 2);
    app.querySelector(".cs-disc-list").innerHTML = near.length ? near.map(d => `<a class="cs-dcard" href="#explore/web/${d.id}"><span><img src="assets/discoveries/${d.id}.webp" alt="" onerror="this.remove()"></span>
        <div><h3>${d.name}</h3><b>${yearText(d.year)}</b><p>${d.text}</p></div></a>`).join("")
      : `<p class="cs-none">Рядом с этим годом открытий в ленте нет.</p>`;
  };
  const setYear = value => { year = Math.max(-1300, Math.min(1550, Math.round(value))); draw(); };
  const playIcon = '<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>', pauseIcon = '<svg viewBox="0 0 24 24"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
  const stop = () => { clearInterval(timer); timer = 0; const p = app.querySelector(".cs-play"); if (p) { p.setAttribute("aria-pressed", "false"); p.innerHTML = playIcon; } };
  let dragging = false;
  const fromPointer = event => { const r = axis.getBoundingClientRect(); setYear(year - win + (event.clientX - r.left) / r.width * win * 2); };
  axis.addEventListener("pointerdown", event => { dragging = true; axis.setPointerCapture(event.pointerId); stop(); fromPointer(event); }, { signal: timelineSession.signal });
  axis.addEventListener("pointermove", event => { if (dragging) { const r = axis.getBoundingClientRect(); const target = year - win + (event.clientX - r.left) / r.width * win * 2; if (Math.abs(target - year) >= 1) setYear(year + (target - year) * .15); } }, { signal: timelineSession.signal });
  axis.addEventListener("pointerup", () => { dragging = false; }, { signal: timelineSession.signal });
  app.addEventListener("click", event => {
    const b = event.target.closest("button");
    if (!b) return;
    if (b.dataset.win) { win = Number(b.dataset.win); draw(); }
    if (b.dataset.year) { stop(); setYear(Number(b.dataset.year)); }
    if (b.dataset.step) { stop(); setYear(year + Number(b.dataset.step)); }
    if (b.dataset.people) {
      const list = app.querySelector(".cs-people-list"), n = Number(list.dataset.count);
      if (n) { peopleIndex = (peopleIndex + Number(b.dataset.people) + n) % n; list.querySelectorAll(".cs-person").forEach((c, i) => c.classList.toggle("on", i === peopleIndex)); }
    }
    if (b.classList.contains("cs-play")) {
      if (timer) stop();
      else { b.setAttribute("aria-pressed", "true"); b.innerHTML = pauseIcon; timer = setInterval(() => { if (year >= 1550) stop(); else setYear(year + 5); }, 900); }
    }
  }, { signal: timelineSession.signal });
  timelineSession.signal.addEventListener("abort", stop);
  window.addEventListener("resize", draw, { signal: timelineSession.signal });
  draw();
}

// ——— Династии ———
// Сверху — лента: каждая династия полосой на шкале времени, по регионам. Ниже — шапка выбранной династии и родословное дерево.
// Нажмите на человека — откроется карточка; затем на другого — карточка скажет, кем они друг другу приходятся.

const dynRegions = [["eu", "Европа"], ["me", "Ближний Восток и Египет"], ["ca", "Центральная Азия"], ["as", "Индия и Китай"]];
const dynScale = [-1600, 1950];

// Компактная лента: одна шкала времени, династии — полосы в минимальном числе дорожек. Фильтр по региону.
let dynRegion = "all", dynRegionTouched = false;
function dynastyRibbon(current, region = dynRegion) {
  const [min, max] = dynScale;
  const x = year => (year - min) / (max - min) * 100;
  const ticks = [-1500, -1000, -500, 0, 500, 1000, 1500];
  const regionOf = d => dynastySpans[d.id]?.[2];
  const list = dynasties.filter(d => region === "all" || regionOf(d) === region).sort((a, b) => dynastySpans[a.id][0] - dynastySpans[b.id][0]);
  const assumed = 1000, yearsPerPx = (max - min) / assumed;
  const ends = [];
  const placed = list.map(d => {
    const [from, to] = dynastySpans[d.id];
    const labelPx = d.name.length * 7 + 18;
    const fits = (to - from) / yearsPerPx >= labelPx;
    // В режиме «Все» подписи не резервируют место: у узких полос название видно при наведении, у выбранной — всегда.
    const reach = fits || region === "all" ? to : Math.max(to, from) + (labelPx + 6) * yearsPerPx;
    let track = ends.findIndex(end => end + 6 * yearsPerPx < from);
    if (track < 0) { track = ends.length; ends.push(reach); } else ends[track] = reach;
    return { d, from, to, track, fits };
  });
  return `<div class="dyn-ribbon" role="navigation" aria-label="Лента династий"><div class="dyn-ribbon-in">
    <div class="dyn-axis">${ticks.map(year => `<span style="left:${x(year)}%">${year < 0 ? `${-year} до н. э.` : year === 0 ? "н. э." : year}</span>`).join("")}</div>
    <div class="dyn-track" style="height:${ends.length * 28 + 6}px">
      ${ticks.map(year => `<i class="dyn-grid" style="left:${x(year)}%"></i>`).join("")}
      ${placed.map(({ d, from, to, track, fits }) => `<a class="dyn-bar r-${regionOf(d)}${fits ? " in" : ""}${!fits && region === "all" && d.id !== current ? " nolabel" : ""}" href="#explore/dynasty/${d.id}" style="left:${x(from)}%;width:${Math.max(x(to) - x(from), .8)}%;top:${track * 28 + 3}px" ${d.id === current ? 'aria-current="page"' : ""} title="${d.name}: ${yearText(from)} – ${yearText(to)}"><span>${d.name}</span></a>`).join("")}
    </div></div></div>`;
}

// Родство двух людей на дереве: ищем общего предка и называем пару («дед и внук», «дядя и племянник»…).
function dynastyKin(dynasty, aId, bId) {
  const female = id => dynastyWomen.has(`${dynasty.id}:${id}`);
  const name = id => dynasty.nodes.find(n => n[0] === id)[1];
  const parents = new Map();
  const addParent = (child, parent, kind) => { if (!parents.has(child)) parents.set(child, []); parents.get(child).push([parent, kind]); };
  dynasty.edges.forEach(([type, from, to]) => {
    if (type === "child") addParent(to, from, "blood");
    if (type === "adopt") addParent(to, from, "adopt");
    if (type === "line") addParent(to, from, "far");
    if (type === "sibling" && !(parents.get(from) ?? []).some(([p]) => (parents.get(to) ?? []).some(([q]) => q === p))) {
      addParent(from, `~${from}${to}`, "blood"); addParent(to, `~${from}${to}`, "blood");
    }
  });
  const climb = start => {
    const seen = new Map([[start, { d: 0, kinds: [], from: null }]]);
    const queue = [start];
    while (queue.length) {
      const id = queue.shift();
      for (const [p, kind] of parents.get(id) ?? []) {
        if (seen.has(p)) continue;
        seen.set(p, { d: seen.get(id).d + 1, kinds: [...seen.get(id).kinds, kind], from: id });
        queue.push(p);
      }
    }
    return seen;
  };
  const up = (n, f) => [, f ? "мать" : "отец", f ? "бабушка" : "дед", f ? "прабабушка" : "прадед"][n] ?? "предок";
  const down = (n, f) => [, f ? "дочь" : "сын", f ? "внучка" : "внук", f ? "правнучка" : "правнук"][n] ?? "потомок";
  const gens = n => n >= 4 ? ` (${n} ${n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? "поколения" : "поколений"})` : "";
  const pair = (a, b, n = 0) => `${name(aId)} и ${name(bId)} — ${a} и ${b}${gens(n)}`;
  const facts = [];
  const married = dynasty.edges.some(([type, x, y]) => type === "marriage" && ((x === aId && y === bId) || (x === bId && y === aId)));
  if (married) facts.push(pair(female(aId) ? "жена" : "муж", female(bId) ? "жена" : "муж"));
  const A = climb(aId), B = climb(bId);
  let best = null;
  for (const [id, a] of A) if (B.has(id) && (!best || a.d + B.get(id).d < best.a.d + best.b.d)) best = { id, a, b: B.get(id) };
  if (best) {
    const a = best.a.d, b = best.b.d, kinds = [...best.a.kinds, ...best.b.kinds];
    const far = kinds.includes("far"), adopt = kinds.includes("adopt");
    const fa = female(aId), fb = female(bId);
    let text;
    if (far && a === 0) text = pair("предок", "потомок");
    else if (far && b === 0) text = pair("потомок", "предок");
    else if (far) text = `${name(aId)} и ${name(bId)} — родственники через несколько поколений`;
    else if (a === 0) text = pair(up(b, fa), down(b, fb), b);
    else if (b === 0) text = pair(down(a, fa), up(a, fb), a);
    else if (a === 1 && b === 1) text = `${name(aId)} и ${name(bId)} — ${fa && fb ? "сёстры" : !fa && !fb ? "братья" : "брат и сестра"}`;
    else if (a === 1 && b === 2) text = pair(fa ? "тётя" : "дядя", fb ? "племянница" : "племянник");
    else if (a === 2 && b === 1) text = pair(fa ? "племянница" : "племянник", fb ? "тётя" : "дядя");
    else if (a === 2 && b === 2) text = `${name(aId)} и ${name(bId)} — ${fa && fb ? "двоюродные сёстры" : !fa && !fb ? "двоюродные братья" : "двоюродные брат и сестра"}`;
    else if (a === 1 && b === 3) text = pair(fa ? "двоюродная бабушка" : "двоюродный дед", fb ? "внучатая племянница" : "внучатый племянник");
    else if (a === 3 && b === 1) text = pair(fa ? "внучатая племянница" : "внучатый племянник", fb ? "двоюродная бабушка" : "двоюродный дед");
    else text = `${name(aId)} и ${name(bId)} — дальние родственники${best.id.startsWith("~") ? "" : `, общий предок — ${name(best.id)}`}`;
    if (adopt && !far) text += " (по усыновлению)";
    facts.push(married ? `Кроме того, по родству они — ${text.split(" — ")[1]}` : text);
  }
  if (!facts.length) facts.push(`${name(aId)} и ${name(bId)} не связаны родством на этом дереве`);
  const conflict = dynasty.edges.find(([type, x, y]) => type === "conflict" && ((x === aId && y === bId) || (x === bId && y === aId)));
  if (conflict) facts.push(`Конфликт: ${conflict[3]}`);
  const path = new Set([aId, bId]);
  if (best) for (const side of [A, B]) for (let id = best.id; id; id = side.get(id).from) if (!id.startsWith("~")) path.add(id);
  return { facts, path, related: Boolean(best) || married };
}

// Кем человек B приходится человеку A — одно короткое слово для бейджа над карточкой («отец», «внук», «дядя»…).
function dynastyRole(dynasty, aId, bId) {
  const female = dynastyWomen.has(`${dynasty.id}:${bId}`);
  if (dynasty.edges.some(([type, x, y]) => type === "marriage" && ((x === aId && y === bId) || (x === bId && y === aId)))) return female ? "жена" : "муж";
  const parents = new Map();
  const add = (child, parent, kind) => { if (!parents.has(child)) parents.set(child, []); parents.get(child).push([parent, kind]); };
  dynasty.edges.forEach(([type, from, to]) => {
    if (type === "child") add(to, from, "blood");
    if (type === "adopt") add(to, from, "adopt");
    if (type === "line") add(to, from, "far");
    if (type === "sibling") { add(from, `~${from}${to}`, "blood"); add(to, `~${from}${to}`, "blood"); }
  });
  const climb = start => {
    const seen = new Map([[start, { d: 0, kinds: [] }]]);
    const queue = [start];
    while (queue.length) {
      const id = queue.shift();
      for (const [p, kind] of parents.get(id) ?? []) if (!seen.has(p)) { seen.set(p, { d: seen.get(id).d + 1, kinds: [...seen.get(id).kinds, kind] }); queue.push(p); }
    }
    return seen;
  };
  const A = climb(aId), B = climb(bId);
  let best = null;
  for (const [id, a] of A) if (B.has(id) && (!best || a.d + B.get(id).d < best.a.d + best.b.d)) best = { a, b: B.get(id) };
  if (!best) return "";
  const a = best.a.d, b = best.b.d, kinds = [...best.a.kinds, ...best.b.kinds];
  const adopt = kinds.includes("adopt");
  const adopted = adopt ? (female ? "приёмная " : "приёмный ") : "";
  if (kinds.includes("far")) return a === 0 ? "потомок" : b === 0 ? "предок" : "родственник";
  const f = female;
  if (a === 0) return [, f ? "дочь" : "сын", f ? "внучка" : "внук", f ? "правнучка" : "правнук"][b] ? adopted + [, f ? "дочь" : "сын", f ? "внучка" : "внук", f ? "правнучка" : "правнук"][b] : `потомок${adopt ? " (усыновл.)" : ""}`;
  if (b === 0) return [, f ? "мать" : "отец", f ? "бабушка" : "дед", f ? "прабабушка" : "прадед"][a] ? adopted + [, f ? "мать" : "отец", f ? "бабушка" : "дед", f ? "прабабушка" : "прадед"][a] : `предок${adopt ? " (усыновл.)" : ""}`;
  if (a === 1 && b === 1) return adopted + (f ? "сестра" : "брат");
  if (a === 1 && b === 2) return f ? "племянница" : "племянник";
  if (a === 2 && b === 1) return f ? "тётя" : "дядя";
  if (a === 2 && b === 2) return f ? "двоюродная сестра" : "двоюродный брат";
  if (a === 1 && b === 3) return f ? "внучатая племянница" : "внучатый племянник";
  if (a === 3 && b === 1) return f ? "двоюродная бабушка" : "двоюродный дед";
  return "родственник";
}

function renderDynasty(arg) {
  const [id, startNode] = (arg ?? "").split("/");
  const dynasty = dynasties.find(item => item.id === id) ?? dynasties.find(item => item.id === "timurids") ?? dynasties[0];
  // Пока человек сам не выбирал регион, показываем лишь регион текущего рода: лента компактнее.
  if (!dynRegionTouched) dynRegion = dynastySpans[dynasty.id]?.[2] ?? "all";
  const W = 214, H = 84, GX = 262, GY = 168, PADX = 118, PADY = 56;
  const nodes = new Map(dynasty.nodes.map(([nid, name, years, role, gen, x, person]) => [nid, { nid, name, years, role, gen, x, person }]));
  const portrait = node => node.person && webNodes.get(node.person) ? webNodes.get(node.person).image : `assets/dynasty/${dynasty.id}-${node.nid}.webp`;
  // Запасная картинка: портрет из Wikimedia Commons, пока нет нарисованного. Нарисованный всегда главнее.
  const fallback = node => node.person ? "" : `assets/dynasty/web/${dynasty.id}-${node.nid}.webp`;
  const swap = "if(this.dataset.fb&&!this.dataset.t){this.dataset.t=1;this.src=this.dataset.fb}else{this.remove()}";
  const isFemale = nid => dynastyWomen.has(`${dynasty.id}:${nid}`);
  const kinTypes = new Set(["child", "adopt", "line", "sibling"]);
  const houses = dynastyHouses[dynasty.id] ?? [[dynasty.nodes[0][0], dynasty.name]];
  const founder = nodes.get(houses[0][0]);
  const sentence = text => text ? `${text[0].toUpperCase()}${text.slice(1).replace(/\.$/, "")}.` : "";
  const tagOf = nid => dynastyLinkTags[`${dynasty.id}:${nid}`];

  // Кто не из рода по рождению: только брак, служба (link) или вражда.
  const outsider = nid => {
    const es = dynasty.edges.filter(e => e[1] === nid || e[2] === nid);
    const forced = dynastyNodeTags[`${dynasty.id}:${nid}`];
    if (forced && es.some(e => kinTypes.has(e[0]))) return { tag: forced, text: "", member: true };
    if (es.some(e => kinTypes.has(e[0]))) return null;
    const other = e => nodes.get(e[1] === nid ? e[2] : e[1]).name;
    const wed = es.find(e => e[0] === "marriage"), link = es.find(e => e[0] === "link"), war = es.find(e => e[0] === "conflict");
    if (wed) return { tag: war ? "враг, затем родня по браку" : "в роду по браку", text: `Не по рождению из этого рода: ${isFemale(nid) ? "жена" : "муж"} — ${other(wed)}. ${sentence(wed[3])}${war ? ` До этого — противник: ${war[3].replace(/\.$/, "")}.` : ""}` };
    if (link) return { tag: tagOf(nid) ?? "связан с родом", text: `${dynastyKinLinks.has(`${dynasty.id}:${nid}`) ? "Родство не прямое." : "Не из этого рода."} ${sentence(link[3])}` };
    if (war) return { tag: "противник", text: `Не из этого рода — противник. ${sentence(war[3])}` };
    return { tag: "", text: "" };
  };

  // Цепочка связей по любым линиям — чтобы объяснить, как связаны не-родственники.
  const chain = (from, to) => {
    const adj = new Map();
    dynasty.edges.forEach(e => { [[e[1], e[2]], [e[2], e[1]]].forEach(([x, y]) => { if (!adj.has(x)) adj.set(x, []); adj.get(x).push([y, e]); }); });
    const prev = new Map([[from, null]]);
    const queue = [from];
    while (queue.length && !prev.has(to)) {
      const x = queue.shift();
      for (const [y, e] of adj.get(x) ?? []) if (!prev.has(y)) { prev.set(y, [x, e]); queue.push(y); }
    }
    if (!prev.has(to)) return null;
    const steps = [];
    for (let y = to; prev.get(y); y = prev.get(y)[0]) steps.unshift([prev.get(y)[0], y, prev.get(y)[1]]);
    return steps;
  };
  const stepText = ([x, y, e]) => {
    if (e[0] === "link" || e[0] === "conflict") return e[3];
    const role = dynastyRole(dynasty, x, y);
    return role ? `${isFemale(x) ? "её" : "его"} ${role}` : (e[3] ?? "");
  };
  const chainHtml = steps => `<ol class="dyn-chain"><li><b>${nodes.get(steps[0][0]).name}</b></li>${steps.map(step => `<li class="step">${stepText(step)}</li><li><b>${nodes.get(step[1]).name}</b></li>`).join("")}</ol>`;

  // Как человек связан с родом — короткий ответ для панели.
  const belonging = node => {
    const out = outsider(node.nid);
    if (out && !out.member) return `<p>${out.text}</p>`;
    const kinLink = ([, , e]) => kinTypes.has(e[0]) || e[0] === "marriage" || (e[0] === "link" && dynastyKinLinks.has(`${dynasty.id}:${e[2]}`));
    for (const [hid, house] of houses) {
      const prefix = houses.length > 1 ? `Дом ${house}. ` : "";
      if (hid === node.nid) return `<p>${houses.length > 1 ? `Основатель дома ${house}.` : "Основатель рода."}</p>`;
      const kin = dynastyKin(dynasty, hid, node.nid);
      if (kin.related && !kin.facts[0].includes("через несколько поколений")) return `<p>${prefix}${kin.facts[0]}.</p>`;
      const steps = chain(hid, node.nid);
      if (steps && steps.every(kinLink)) {
        const how = out?.member ? "Не из этого рода. Связь с основателем" : steps.some(([, , e]) => e[0] === "link") ? `${isFemale(node.nid) ? "Дальняя родственница" : "Дальний родственник"} основателя`
          : steps.some(([, , e]) => e[0] === "marriage") ? `С основателем ${isFemale(node.nid) ? "связана" : "связан"} через брак` : "Связь с основателем";
        return `<p>${prefix}${how}:</p>${chainHtml(steps)}`;
      }
    }
    const steps = chain(founder.nid, node.nid);
    return steps ? `<p>Не из этого рода. Связь с ним:</p>${chainHtml(steps)}` : "";
  };

  // Прямые отношения человека — список в панели.
  const relations = nid => dynasty.edges.filter(e => e[1] === nid || e[2] === nid).map(([type, a, b, label]) => {
    const other = a === nid ? b : a, f = isFemale(other);
    let kind = "kin", text;
    if (type === "child" || type === "adopt") text = a === nid ? `↓ ${type === "adopt" ? (f ? "Приёмная дочь" : "Приёмный сын") : f ? "Дочь" : "Сын"}` : `↑ ${type === "adopt" ? (f ? "Приёмная мать" : "Приёмный отец") : f ? "Мать" : "Отец"}`;
    else if (type === "line") text = a === nid ? "↓ Потомок через поколения" : "↑ Предок через поколения";
    else if (type === "sibling") text = `◇ ${f ? "Сестра" : "Брат"}`;
    else if (type === "marriage") { kind = "wed"; text = `⚭ ${f ? "Жена" : "Муж"}`; }
    else if (type === "conflict") { kind = "war"; text = "⚔ Противник"; }
    else { kind = "link"; text = `· ${tagOf(other) ?? tagOf(nid) ?? "Связь"}`; }
    return { other, kind, text, label };
  });

  const at = node => ({ x: PADX + node.x * GX, y: PADY + node.gen * GY });
  const box = node => { const p = at(node); return { x: p.x + W / 2, y: p.y + H / 2, top: p.y, bottom: p.y + H, left: p.x, right: p.x + W }; };
  const width = PADX + Math.max(...dynasty.nodes.map(n => n[5])) * GX + W + 40;
  const maxGen = Math.max(...dynasty.nodes.map(n => n[4]));
  const height = PADY + maxGen * GY + H + 40;
  const pill = (x, y, text, cls) => { const w = text.length * 6.4 + 18; return `<rect class="pill ${cls}" x="${x - w / 2}" y="${y - 10}" width="${w}" height="20" rx="10"/><text class="pill-t ${cls}" x="${x}" y="${y + 4}">${text}</text>`; };

  // Дети на общей линии от пары родителей (или от одного родителя).
  const parentsOf = new Map();
  dynasty.edges.forEach(([type, from, to]) => { if (type === "child" || type === "adopt") { if (!parentsOf.has(to)) parentsOf.set(to, []); parentsOf.get(to).push([from, type]); } });
  const groups = new Map();
  for (const [child, list] of parentsOf) {
    const ids = list.map(([p]) => p);
    const keys = ids.length === 2 && nodes.get(ids[0]).gen === nodes.get(ids[1]).gen ? [ids.slice().sort().join("|")] : ids;
    keys.forEach(key => {
      if (!groups.has(key)) groups.set(key, []);
      const adopted = keys.length > 1 ? list.find(([p]) => p === key)?.[1] === "adopt" : list.every(([, t]) => t === "adopt");
      groups.get(key).push([child, adopted]);
    });
  }
  const married = (a, b) => dynasty.edges.some(([t, x, y]) => t === "marriage" && ((x === a && y === b) || (x === b && y === a)));
  const familyLines = [...groups].map(([key, kids]) => {
    const parents = key.split("|");
    const [pa, pb] = parents.map(p => box(nodes.get(p)));
    const src = parents.length === 2 ? { x: (Math.min(pa.right, pb.right) + Math.max(pa.left, pb.left)) / 2, y: pa.y } : { x: pa.x, y: pa.bottom };
    const busY = Math.min(...kids.map(([c]) => box(nodes.get(c)).top)) - 34;
    const xs = [src.x, ...kids.map(([c]) => box(nodes.get(c)).x)];
    const union = parents.length === 2 && !married(...parents) ? `<path class="e-union" d="M${Math.min(pa.right, pb.right)} ${pa.y} H${Math.max(pa.left, pb.left)}"/>` : "";
    return `<g class="fam f-kin" data-parents="${parents.join(" ")}">${union}
      <path class="e-trunk" d="M${src.x} ${src.y} V${busY} M${Math.min(...xs)} ${busY} H${Math.max(...xs)}"/>
      ${kids.map(([c, adopted]) => { const b = box(nodes.get(c)); const f = isFemale(c);
        return `<g data-child="${c}"><path class="e-drop${adopted ? " e-adopt" : ""}" d="M${b.x} ${busY} V${b.top - 2}" marker-end="url(#dyn-arrow)"/>${pill(b.x, b.top - 16, adopted ? (f ? "приёмная дочь" : "приёмный сын") : f ? "дочь" : "сын", "kin")}</g>`; }).join("")}
    </g>`;
  }).join("");
  const warRows = {};
  const extra = dynasty.edges.map(([type, from, to]) => {
    const a = box(nodes.get(from)), b = box(nodes.get(to));
    if (type === "marriage") {
      const [l, r] = a.x < b.x ? [a, b] : [b, a];
      const mx = (l.right + r.left) / 2;
      return `<g class="f-wed" data-a="${from}" data-b="${to}"><path class="e-wed" d="M${l.right} ${l.y} H${r.left}"/><circle class="ring-bg" cx="${mx}" cy="${l.y}" r="12"/><circle class="ring" cx="${mx - 3}" cy="${l.y}" r="5"/><circle class="ring" cx="${mx + 3}" cy="${l.y}" r="5"/></g>`;
    }
    if (type === "line") {
      const midY = (a.bottom + b.top) / 2;
      return `<g class="f-kin" data-a="${from}" data-b="${to}"><path class="e-far" d="M${a.x} ${a.bottom} V${midY} H${b.x} V${b.top - 2}" marker-end="url(#dyn-arrow)"/>${pill(b.x, midY, "через поколения", "kin")}</g>`;
    }
    if (type === "sibling") {
      const y = Math.min(a.top, b.top) - 18;
      return `<g class="f-kin" data-a="${from}" data-b="${to}"><path class="e-sib" d="M${a.x} ${a.top} V${y} H${b.x} V${b.top}"/>${pill((a.x + b.x) / 2, y, isFemale(from) && isFemale(to) ? "◇ сёстры" : "◇ братья", "sib")}</g>`;
    }
    if (type === "link") {
      const same = a.top === b.top;
      const d = same ? `M${Math.min(a.right, b.right)} ${a.y} H${Math.max(a.left, b.left)}` : `M${a.x} ${a.bottom} V${(a.bottom + b.top) / 2} H${b.x} V${b.top}`;
      const px = same ? (Math.min(a.right, b.right) + Math.max(a.left, b.left)) / 2 : b.x, py = same ? a.y : (a.bottom + b.top) / 2;
      return `<g class="f-link" data-a="${from}" data-b="${to}"><path class="e-link" d="${d}"/>${pill(px, py, tagOf(to) ?? tagOf(from) ?? "связь", "link")}</g>`;
    }
    if (type === "conflict" && Math.abs(a.y - b.y) < 2) {
      // Вражда внутри одного ряда: дуга над карточками, чтобы не пересекать людей между ними.
      const key = Math.round(a.top);
      warRows[key] = (warRows[key] ?? 0) + 1;
      const lift = 40 + warRows[key] * 13;
      const y = a.top - lift;
      return `<g class="f-war" data-a="${from}" data-b="${to}"><path class="e-war" d="M${a.x} ${a.top - 2} C${a.x} ${y} ${b.x} ${y} ${b.x} ${b.top - 2}"/>${pill((a.x + b.x) / 2, y * .75 + a.top * .25, "⚔ вражда", "war")}</g>`;
    }
    if (type === "conflict") {
      const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1;
      const flat = Math.abs(dx) > Math.abs(dy);
      const sx = flat ? (dx > 0 ? a.right : a.left) : a.x, sy = flat ? a.y : (dy > 0 ? a.bottom : a.top);
      const ex = flat ? (dx > 0 ? b.left : b.right) : b.x, ey = flat ? b.y : (dy > 0 ? b.top : b.bottom);
      const bend = Math.min(70, len / 3);
      const qx = (sx + ex) / 2 - dy / len * bend, qy = (sy + ey) / 2 + dx / len * bend;
      return `<g class="f-war" data-a="${from}" data-b="${to}"><path class="e-war" d="M${sx} ${sy} Q${qx} ${qy} ${ex} ${ey}"/>${pill((sx + 2 * qx + ex) / 4, (sy + 2 * qy + ey) / 4, "⚔ вражда", "war")}</g>`;
    }
    return "";
  }).join("");
  const genLabels = Array.from({ length: maxGen + 1 }, (_, g) => `<text class="gen-label" x="22" y="${PADY + g * GY + H / 2 - 2}">${String(g + 1).padStart(2, "0")}</text><text class="gen-label small" x="22" y="${PADY + g * GY + H / 2 + 12}">ПОКОЛЕНИЕ</text>`).join("");

  const [from, to] = dynastySpans[dynasty.id] ?? [];
  const region = dynRegions.find(([code]) => code === dynastySpans[dynasty.id]?.[2])?.[1] ?? "";
  const rulers = dynasty.nodes.filter(n => !outsider(n[0])).length;
  const filters = [["all", "Все связи"], ["kin", "Родители и дети"], ["wed", "Браки"], ["war", "Вражда"], ["link", "Служба и союзы"]]
    .filter(([f]) => f === "all" || dynasty.edges.some(e => ({ kin: ["child", "adopt", "line", "sibling"], wed: ["marriage"], war: ["conflict"], link: ["link"] })[f].includes(e[0])));

  paint(exploreShell("dynasty", "dynasty v2", `
    <div class="xp-hero compact-hero">
      <div class="xp-hero-copy"><p class="xp-crumbs"><a href="#explore">Интерактив</a> / Династии</p>
        <h1 tabindex="-1">Династии</h1><p class="xp-lead">Кто чей сын, кто с кем породнился и с кем воевал. Выберите род на ленте времени.</p></div>
      <div class="xp-hero-art dyn-art" aria-hidden="true">${sceneImg("temur-samarkand")}</div>
    </div>
    <div class="xp-toolbar dyn-toolbar">
      <div class="xp-pills" role="group" aria-label="Регион">${[["all", "Все"], ...dynRegions].map(([c, l]) => `<button type="button" data-region="${c}" class="${c === dynRegion ? "on" : ""}">${c !== "all" ? `<i class="rdot r-${c}"></i>` : ""}${l}</button>`).join("")}</div>
      <label class="xp-search"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg>
        <input list="dyn-names" placeholder="Династия или человек…" aria-label="Поиск по династиям и людям"><datalist id="dyn-names">${dynasties.map(d => `<option value="${d.name}">`).join("")}${dynasties.flatMap(d => d.nodes.map(n => `<option value="${n[1]}">`)).join("")}</datalist></label>
    </div>
    <div class="dyn-ribbon-wrap">${dynastyRibbon(dynasty.id)}</div>
    <div class="dv-heading">
      <div><p class="dv-eyebrow">${region}${from !== undefined ? ` · ${yearText(from)} – ${yearText(to)}` : ""}</p>
        <div class="dv-titlerow"><button type="button" class="xp-round sm" data-dyn="-1" aria-label="Предыдущая династия">‹</button><h2 id="x-title" tabindex="-1">${dynasty.name}</h2><button type="button" class="xp-round sm" data-dyn="1" aria-label="Следующая династия">›</button></div>
        <p class="dv-sub">${dynasty.text}${dynasty.lesson ? ` <a href="#story/${dynasty.lesson}/1">Открыть урок →</a>` : ""}</p></div>
      <p class="dv-eyebrow dv-stats">${String(maxGen + 1).padStart(2, "0")} поколений &nbsp;/&nbsp; ${String(dynasty.nodes.length).padStart(2, "0")} человек &nbsp;/&nbsp; ${String(dynasty.edges.filter(e => e[0] === "conflict").length).padStart(2, "0")} конфликтов</p>
    </div>
    <div class="dv-layout">
      <section class="dv-board">
        <div class="dv-bar">
          <div class="dv-filters">${filters.map(([f, label]) => `<button type="button" data-filter="${f}" class="${f === "all" ? "active" : ""}">${label}</button>`).join("")}</div>
          <div class="dv-zoom"><button type="button" data-zoom="-1" aria-label="Уменьшить">−</button><button type="button" data-zoom="0" class="dv-pct">100%</button><button type="button" data-zoom="1" aria-label="Увеличить">+</button></div>
        </div>
        <div class="dv-viewport"><div class="dv-size"><div class="dyn-tree" style="width:${width}px;height:${height}px">
          <svg width="${width}" height="${height}" aria-hidden="true"><defs><marker id="dyn-arrow" markerWidth="8" markerHeight="8" refX="5" refY="3" orient="auto"><path d="M0 0 L6 3 L0 6" fill="none" stroke="#ae8d45" stroke-width="1.4"/></marker></defs>${genLabels}${familyLines}${extra}</svg>
          ${[...nodes.values()].map(node => { const p = at(node); const out = outsider(node.nid);
            return `<button type="button" class="dv-person${out ? " outsider" : ""}" data-id="${node.nid}" style="left:${p.x}px;top:${p.y}px;width:${W}px;height:${H}px">
              <span class="dv-face"><svg class="dyn-sil" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="15" r="7"/><path d="M6 38c1-9 7-14 14-14s13 5 14 14z"/></svg><img src="${portrait(node)}" data-fb="${fallback(node)}" alt="" draggable="false" loading="lazy" onerror="${swap}"></span>
              <span class="dv-text"><small class="dv-eyebrow">${out?.tag || (node.nid === founder.nid ? "Основатель" : node.role.split(",")[0])}</small><strong>${node.name}</strong><i>${node.years}</i></span></button>`; }).join("")}
        </div></div></div>
        <div class="dv-legend"><span><i class="l-kin"></i>↓ родители и дети</span><span><i class="l-wed"></i>⚭ брак</span><span><i class="l-sib"></i>◇ братья и сёстры</span><span><i class="l-war"></i>⚔ вражда</span><span><i class="l-link"></i>служба, союз</span></div>
      </section>
      <aside class="dv-side" aria-live="polite"></aside>
    </div>
    <p class="dv-foot">Нажмите на карточку, чтобы увидеть отношения человека. Пустые силуэты — портреты ещё рисуются.</p>`));

  const viewport = app.querySelector(".dv-viewport"), size = app.querySelector(".dv-size"), tree = app.querySelector(".dyn-tree"), side = app.querySelector(".dv-side");
  // На узком экране лента прокручивается: показываем текущую династию по центру.
  const centerBar = () => {
    const box = app.querySelector(".dyn-ribbon"), bar = box?.querySelector("[aria-current]");
    if (box && bar && box.scrollWidth > box.clientWidth) box.scrollLeft = bar.offsetLeft + bar.offsetWidth / 2 - box.clientWidth / 2;
  };
  centerBar();
  let scale = 1, selected = nodes.has(startNode) ? startNode : founder.nid, filter = "all", focus = false, compareWith = "";
  const zoom = k => {
    scale = Math.min(1.4, Math.max(.4, k));
    tree.style.transform = `scale(${scale})`;
    size.style.width = `${width * scale}px`;
    size.style.height = `${height * scale}px`;
    app.querySelector(".dv-pct").textContent = `${Math.round(scale * 100)}%`;
  };
  // По умолчанию не мельчим: не меньше 75 %, остальное — прокруткой. Кнопка «%» вписывает всё древо целиком.
  const fit = (whole = false) => zoom(Math.min(1, Math.max(whole ? .4 : (innerWidth < 760 ? .72 : .78), (viewport.clientWidth - 8) / width)));
  const related = nid => new Set([nid, ...relations(nid).map(r => r.other)]);
  const paintTree = () => {
    const near = related(selected);
    const pathNodes = compareWith ? (() => { const r = dynastyKin(dynasty, selected, compareWith); if (r.related) return r.path; const s = chain(selected, compareWith); return s ? new Set(s.flatMap(([x, y]) => [x, y])) : new Set([selected, compareWith]); })() : null;
    tree.querySelectorAll(".dv-person").forEach(card => {
      const nid = card.dataset.id;
      card.classList.toggle("selected", nid === selected);
      card.classList.toggle("compare", nid === compareWith);
      const typeOk = filter === "all" || relations(nid).some(r => r.kind === filter || (filter === "kin" && r.kind === "kin"));
      const focusOk = pathNodes ? pathNodes.has(nid) : !focus || near.has(nid);
      card.classList.toggle("dim", !(typeOk && focusOk));
      card.querySelector(".dv-role")?.remove();
      if (!pathNodes && nid !== selected && near.has(nid)) {
        const role = dynastyRole(dynasty, selected, nid) || relations(selected).find(r => r.other === nid)?.text.replace(/^\S+\s/, "").toLowerCase();
        if (role) card.insertAdjacentHTML("beforeend", `<em class="dv-role">${role}</em>`);
      }
    });
    tree.querySelectorAll("svg > g").forEach(g => {
      const cls = g.classList.contains("f-wed") ? "wed" : g.classList.contains("f-war") ? "war" : g.classList.contains("f-link") ? "link" : "kin";
      let ends;
      if (g.classList.contains("fam")) ends = [...g.dataset.parents.split(" "), ...[...g.querySelectorAll("[data-child]")].map(c => c.dataset.child)];
      else ends = [g.dataset.a, g.dataset.b];
      const typeOk = filter === "all" || filter === cls;
      const focusOk = pathNodes ? ends.filter(e => pathNodes.has(e)).length >= 2 : !focus || ends.includes(selected);
      g.style.opacity = typeOk ? (focusOk ? 1 : .15) : .05;
    });
  };
  const paintSide = () => {
    const node = nodes.get(selected);
    const info = node.person && webNodes.get(node.person);
    const out = outsider(node.nid);
    const rels = relations(node.nid);
    const others = dynasty.nodes.filter(n => n[0] !== node.nid);
    let compareHtml = "";
    if (compareWith) {
      const kin = dynastyKin(dynasty, node.nid, compareWith);
      const steps = !kin.related && chain(node.nid, compareWith);
      compareHtml = `<div class="dv-compare-result">${kin.related ? kin.facts.map((f, i) => `<p class="${i ? "dyn-card-note" : "dyn-kin-main"}">${f}${i ? "" : "."}</p>`).join("")
        : steps ? `<p class="dyn-kin-main">Не родственники, но связаны так:</p>${chainHtml(steps)}${kin.facts.slice(1).map(f => `<p class="dyn-card-note">${f}</p>`).join("")}` : `<p class="dyn-kin-main">${kin.facts[0]}.</p>`}</div>`;
    }
    side.innerHTML = `<p class="dv-eyebrow">${out?.tag ? out.tag : node.nid === founder.nid ? "Основатель рода" : "Член рода"}</p>
      <div class="dv-big"><svg class="dyn-sil" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="15" r="7"/><path d="M6 38c1-9 7-14 14-14s13 5 14 14z"/></svg><img src="${portrait(node)}" data-fb="${fallback(node)}" alt="" draggable="false" onerror="${swap}"></div>
      <h3>${node.name}</h3><p class="dv-muted">${node.role}</p>
      ${info ? `<p>${info.text}</p>` : ""}
      <div class="dv-facts"><div><span>Годы жизни</span><b>${node.years}</b></div><div><span>Род</span><b>${houses.length > 1 ? (houses.find(([h]) => h === node.nid || dynastyKin(dynasty, h, node.nid).related)?.[1] ?? "—") : dynasty.name}</b></div></div>
      <div class="dv-belong">${belonging(node)}</div>
      <p class="dv-eyebrow">Отношения</p>
      <div class="dv-rels">${rels.map(r => `<button type="button" class="dv-rel r-${r.kind}" data-go="${r.other}"><small>${r.text}</small>${nodes.get(r.other).name}${r.label && r.kind !== "kin" && r.kind !== "wed" ? `<em>${r.label}</em>` : r.label && r.kind === "wed" ? `<em>${r.label}</em>` : ""}</button>`).join("")}</div>
      <button type="button" class="dv-focus" data-focus>${focus ? "Показать всё древо" : "Выделить связи на древе"}</button>
      <label class="dv-compare"><span class="dv-eyebrow">Кем приходится другому?</span>
        <select data-compare><option value="">Выберите человека…</option>${others.map(n => `<option value="${n[0]}" ${n[0] === compareWith ? "selected" : ""}>${n[1]}</option>`).join("")}</select></label>
      ${compareHtml}
      ${(() => { const c = typeof dynastyPhotoCredits !== "undefined" && dynastyPhotoCredits[`${dynasty.id}-${node.nid}`]; return c ? `<p class="dv-credit" hidden>Изображение: ${c[0]}, ${c[1]}. <a href="https://commons.wikimedia.org/wiki/File:${encodeURIComponent(c[2])}" target="_blank" rel="noopener noreferrer">Wikimedia Commons ↗</a></p>` : ""; })()}
      ${info ? `<p class="web-actions dv-links"><a href="#explore/web/${info.id}">Нити истории →</a><a href="#explore/parallel/${Math.round(info.year)}">Хроносфера →</a></p>` : ""}`;
  };
  // Прокрутить доску так, чтобы человек оказался в центре (особенно важно на телефоне).
  const reveal = (nid, smooth = true) => {
    const p = at(nodes.get(nid));
    const left = (p.x + W / 2) * scale - viewport.clientWidth / 2, top = (p.y + H / 2) * scale - viewport.clientHeight / 3;
    viewport.scrollTo({ left: Math.max(0, left), top: Math.max(0, top), behavior: smooth ? "smooth" : "auto" });
    showCredit();
  };
  // Подпись автора показываем, только когда на экране портрет из Commons, а не нарисованный.
  const showCredit = () => {
    const credit = side.querySelector(".dv-credit"), img = side.querySelector(".dv-big img");
    if (!credit || !img) return;
    const update = () => { credit.hidden = !img.currentSrc.includes("/web/"); };
    img.addEventListener("load", update); img.addEventListener("error", () => setTimeout(update, 0)); update();
  };
  const choose = (nid, scroll = false) => { selected = nid; compareWith = ""; paintSide(); paintTree(); if (scroll) reveal(nid); };
  app.addEventListener("click", event => {
    const card = event.target.closest(".dv-person");
    if (card) { if (card.dataset.id === selected) return; choose(card.dataset.id); return; }
    const go = event.target.closest("[data-go]");
    if (go) { choose(go.dataset.go, true); if (innerWidth < 1100) viewport.scrollIntoView({ behavior: "smooth", block: "center" }); return; }
    if (event.target.closest("[data-focus]")) { focus = !focus; compareWith = ""; paintSide(); paintTree(); return; }
    const f = event.target.closest("[data-filter]");
    if (f) { filter = f.dataset.filter; app.querySelectorAll("[data-filter]").forEach(b => b.classList.toggle("active", b === f)); paintTree(); return; }
    const reg = event.target.closest("[data-region]");
    if (reg) {
      dynRegion = reg.dataset.region;
      dynRegionTouched = true;
      app.querySelectorAll("[data-region]").forEach(b => b.classList.toggle("on", b === reg));
      app.querySelector(".dyn-ribbon-wrap").innerHTML = dynastyRibbon(dynasty.id, dynRegion);
      centerBar();
      return;
    }
    const sw = event.target.closest("[data-dyn]");
    if (sw) {
      const list = dynasties.filter(d => dynRegion === "all" || dynastySpans[d.id]?.[2] === dynRegion);
      const base = list.some(d => d.id === dynasty.id) ? list : dynasties;
      const next = base[(base.findIndex(d => d.id === dynasty.id) + Number(sw.dataset.dyn) + base.length) % base.length];
      location.hash = `#explore/dynasty/${next.id}`;
      return;
    }
    const z = event.target.closest("[data-zoom]");
    if (z) { const step = Number(z.dataset.zoom); if (step) zoom(scale + step * .1); else fit(true); }
  }, { signal: timelineSession.signal });
  app.addEventListener("change", event => {
    if (event.target.matches(".dyn-toolbar input")) {
      const q = event.target.value.trim().toLowerCase();
      const byName = dynasties.find(d => d.name.toLowerCase() === q);
      if (byName) { location.hash = `#explore/dynasty/${byName.id}`; return; }
      const hit = dynasties.flatMap(d => d.nodes.map(n => [d, n])).find(([, n]) => n[1].toLowerCase() === q) ?? dynasties.flatMap(d => d.nodes.map(n => [d, n])).find(([, n]) => n[1].toLowerCase().includes(q));
      if (hit) { location.hash = `#explore/dynasty/${hit[0].id}/${hit[1][0]}`; }
      return;
    }
    if (event.target.matches("[data-compare]")) { compareWith = event.target.value; paintSide(); paintTree(); }
  }, { signal: timelineSession.signal });
  window.addEventListener("resize", () => fit(), { signal: timelineSession.signal });
  fit();
  paintSide();
  paintTree();
  reveal(selected, false);
}

// ——— Музей артефактов ———

function renderMuseum(id) {
  const item = artifacts.find(entry => entry.id === id);
  if (!item) {
    const cats = [["all", "Все экспонаты"], ["east", "Древний Восток"], ["antique", "Античность"], ["asia", "Индия и Китай"], ["islam", "Исламский мир"], ["ca", "Центральная Азия"], ["middle", "Средние века"], ["modern", "Новое время"]];
    const catOf = a => artifactCategory[a.id] ?? "east";
    const catName = a => cats.find(([c]) => c === catOf(a))[1];
    paint(exploreShell("museum", "museum2", `
      <div class="xp-hero">
        <div class="xp-hero-copy"><p class="xp-crumbs"><a href="#explore">Интерактив</a> / Музей</p>
          <h1 id="x-title" tabindex="-1">Музей артефактов</h1><p class="xp-lead">Рассмотрите подлинные вещи прошлого, прочитайте их историю и узнайте, где они хранятся сегодня.</p></div>
        <div class="mu-count"><i></i><b>${artifacts.length}</b><span>экспонатов<br>в коллекции</span></div>
        <div class="xp-hero-art museum-art" aria-hidden="true"><img src="assets/artifacts/ashoka-lion.webp" alt=""></div>
      </div>
      <div class="xp-toolbar">
        <div class="xp-pills">${cats.map(([c, l]) => `<button type="button" data-cat="${c}" class="${c === "all" ? "on" : ""}">${l}</button>`).join("")}</div>
        <label class="xp-search"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg><input type="search" placeholder="Поиск по коллекции…" aria-label="Поиск по коллекции"></label>
      </div>
      <div class="mu-feature"></div>
      <ol class="mu-grid"></ol>
      <p class="mu-empty" hidden>Ничего не нашлось. Попробуйте другое слово.</p>`));
    let cat = "all", query = "";
    const featured = ["rosetta-stone", "agamemnon-mask", "ishtar-gate"];
    const draw = () => {
      const list = artifacts.filter(a => (cat === "all" || catOf(a) === cat) && (!query || `${a.name} ${a.place} ${a.where} ${a.kind}`.toLowerCase().includes(query)));
      const top = cat === "all" && !query ? featured.map(id => artifacts.find(a => a.id === id)) : list.slice(0, Math.min(3, list.length));
      const [hero, ...sides] = top;
      app.querySelector(".mu-feature").innerHTML = hero ? `
        <a class="mu-hero" href="#explore/museum/${hero.id}"><img src="assets/artifacts/${hero.id}.webp" alt="">
          <div><p class="xp-kicker">${catName(hero)}</p><h2>${hero.name}</h2><span class="mu-year">${hero.years}</span><p>${hero.purpose}</p><span class="xp-btn">Подробнее →</span></div></a>
        <div class="mu-sides">${sides.map(a => `<a class="mu-side" href="#explore/museum/${a.id}"><img src="assets/artifacts/thumbs/${a.id}.webp" alt=""><div><p class="xp-kicker">${catName(a)}</p><h3>${a.name}</h3><span class="mu-year">${a.years}</span></div><i class="mu-go">→</i></a>`).join("")}</div>` : "";
      const rest = list.filter(a => !top.includes(a));
      app.querySelector(".mu-grid").innerHTML = rest.map((a, i) => `<li style="--i:${i}"><a class="mu-card" href="#explore/museum/${a.id}"><span class="mu-pic"><img src="assets/artifacts/thumbs/${a.id}.webp" alt="" loading="lazy" decoding="async" draggable="false"></span>
        <span class="mu-meta"><small>/ ${catName(a)}</small><b>${a.name}</b><i>${a.years}</i></span><span class="mu-go">→</span></a></li>`).join("");
      app.querySelector(".mu-empty").hidden = list.length > 0;
    };
    app.addEventListener("click", event => {
      const b = event.target.closest("[data-cat]");
      if (!b) return;
      cat = b.dataset.cat;
      app.querySelectorAll("[data-cat]").forEach(x => x.classList.toggle("on", x === b));
      draw();
    }, { signal: timelineSession.signal });
    app.querySelector(".xp-search input").addEventListener("input", event => { query = event.target.value.trim().toLowerCase(); draw(); }, { signal: timelineSession.signal });
    draw();
    return;
  }
  const index = artifacts.indexOf(item);
  const prev = artifacts[(index + artifacts.length - 1) % artifacts.length], next = artifacts[(index + 1) % artifacts.length];
  paint(exploreShell("museum", "museum detail", `
    <div class="mus-open">
      <div class="mus-stage">
        <div class="mus-view" tabindex="0" aria-label="Фотография: колесо мыши — приближение, перетаскивание — сдвиг, двойной щелчок — увеличить"><img src="assets/artifacts/${item.id}.webp" alt="${item.name}" draggable="false"></div>
        ${item.model ? '<div class="mus-3d" hidden></div>' : ""}
        <div class="mus-tools">${item.model ? '<button type="button" data-mode="photo" aria-pressed="true">Фото</button><button type="button" data-mode="3d" aria-pressed="false">3D-модель</button><span class="mus-sep"></span>' : ""}<button type="button" data-z="out" aria-label="Отдалить">−</button><button type="button" data-z="reset">Целиком</button><button type="button" data-z="in" aria-label="Приблизить">+</button></div>
        <p class="mus-credit">Фото: ${item.credit[0]} · <a href="https://commons.wikimedia.org/wiki/File:${encodeURIComponent(item.credit[1])}" target="_blank" rel="noopener noreferrer">Wikimedia Commons ↗</a></p>
      </div>
      <div class="mus-info">
        <p class="mus-kicker">${item.kind} · ${item.years}</p>
        <h1 id="x-title" tabindex="-1">${item.name}</h1>
        <dl>
          <div><dt>Происхождение</dt><dd>${item.origin}</dd></div>
          <div><dt>Для чего служил</dt><dd>${item.purpose}</dd></div>
          <div><dt>Интересно</dt><dd><ul>${item.facts.map(fact => `<li>${fact}</li>`).join("")}</ul></dd></div>
          <div><dt>Где оригинал</dt><dd>${item.where}</dd></div>
        </dl>
        <div class="web-actions"><a href="#explore/parallel/${item.year}">Хроносфера →</a>${item.lesson ? `<a href="#story/${item.lesson}/1">К уроку</a>` : ""}</div>
        <nav class="mus-nav"><a href="#explore/museum/${prev.id}">← ${prev.name}</a><a href="#explore/museum">Все экспонаты</a><a href="#explore/museum/${next.id}">${next.name} →</a></nav>
      </div>
    </div>`));
  const view = app.querySelector(".mus-view");
  const img = view.querySelector("img");
  let scale = 1, tx = 0, ty = 0, drag = null;
  const apply = () => {
    const box = view.getBoundingClientRect();
    const maxX = Math.max(0, (box.width * scale - box.width) / 2), maxY = Math.max(0, (box.height * scale - box.height) / 2);
    tx = Math.max(-maxX, Math.min(maxX, tx));
    ty = Math.max(-maxY, Math.min(maxY, ty));
    img.style.transform = `translate(${tx}px, ${ty}px) scale(${scale})`;
    view.classList.toggle("zoomed", scale > 1);
  };
  const zoom = factor => { scale = Math.max(1, Math.min(5, scale * factor)); if (scale === 1) { tx = 0; ty = 0; } apply(); };
  const signal = timelineSession.signal;
  view.addEventListener("wheel", event => { event.preventDefault(); zoom(event.deltaY < 0 ? 1.18 : 1 / 1.18); }, { passive: false, signal });
  view.addEventListener("pointerdown", event => { if (scale > 1) { drag = [event.clientX - tx, event.clientY - ty]; view.setPointerCapture(event.pointerId); } }, { signal });
  view.addEventListener("pointermove", event => { if (drag) { tx = event.clientX - drag[0]; ty = event.clientY - drag[1]; apply(); } }, { signal });
  view.addEventListener("pointerup", () => { drag = null; }, { signal });
  view.addEventListener("dblclick", () => { if (scale > 1) { scale = 1; tx = 0; ty = 0; } else scale = 2.4; apply(); }, { signal });
  app.querySelector(".mus-tools").addEventListener("click", event => {
    const button = event.target.closest("button");
    if (!button) return;
    if (button.dataset.mode) {
      const holder = app.querySelector(".mus-3d");
      const mode = button.dataset.mode;
      if (mode === "3d" && !holder.firstElementChild) {
        loadModelViewer();
        holder.innerHTML = `<model-viewer src="${item.model}" alt="${item.name}: 3D-модель" camera-controls auto-rotate auto-rotate-delay="800" interaction-prompt="none" shadow-intensity="1" exposure="1.05"></model-viewer>
          <p class="mus-hint">Вращайте модель мышью или пальцем, колесо — приближение.</p>`;
      }
      holder.hidden = mode !== "3d";
      view.hidden = mode === "3d";
      app.querySelectorAll("[data-mode]").forEach(other => other.setAttribute("aria-pressed", String(other.dataset.mode === mode)));
      app.querySelectorAll("[data-z]").forEach(other => { other.hidden = mode === "3d"; });
      return;
    }
    if (button.dataset.z === "in") zoom(1.4);
    if (button.dataset.z === "out") zoom(1 / 1.4);
    if (button.dataset.z === "reset") { scale = 1; tx = 0; ty = 0; apply(); }
  }, { signal });
}

// Библиотека показа 3D-моделей грузится только при первом открытии модели (у экспоната есть поле model).
function loadModelViewer() {
  if (customElements.get("model-viewer") || document.querySelector("script[data-model-viewer]")) return;
  const script = document.createElement("script");
  script.type = "module";
  script.src = "vendor/model-viewer.min.js";
  script.dataset.modelViewer = "";
  document.head.append(script);
}

function renderExplore(kind, arg) {
  if (!kind) renderHub();
  else if (kind === "web") renderWeb(arg);
  else if (kind === "parallel") renderParallel(arg);
  else if (kind === "museum") renderMuseum(arg);
  else renderDynasty(arg);
  revealTab();
}

// На узком экране вкладки прокручиваются: показываем активную.
function revealTab() {
  const tab = app.querySelector(".course-tabs [aria-current]");
  const strip = tab?.parentElement;
  if (strip && strip.scrollWidth > strip.clientWidth) strip.scrollLeft = tab.offsetLeft - (strip.clientWidth - tab.offsetWidth) / 2;
}
