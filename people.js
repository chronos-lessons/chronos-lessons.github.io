// «Лента жизней» и «Лента открытий»: листаем годы, а записи выплывают из глубины, как по дороге из прошлого.
// Позиция pos — дробный номер записи. Каждая карточка стоит на своей глубине d = i − pos (перспектива CSS 3D).
// Внизу — широкая линейка с делениями: шкала лет, точки записей, золотая полоса жизни и красная игла.
// Лента сама очень медленно плывёт вперёд; колесо, перетаскивание, стрелки и линейка берут управление на себя.

const rulerKinds = {
  people: {
    title: "Великие люди", stats: "Лента жизней", data: () => people, tags: () => peopleTags, eras: () => peopleEras,
    start: item => item.born, end: item => item.died ?? new Date().getFullYear(), span: true,
    sub: item => item.role, image: item => `assets/figures/${item.figure ?? item.id}.webp`, object: false,
    word: ["человек", "человека", "людей"]
  },
  discoveries: {
    title: "Величайшие открытия", stats: "Лента открытий", data: () => discoveries, tags: () => discoveryTags, eras: () => discoveryEras,
    start: item => item.year, end: () => null, span: false,
    sub: item => item.who, image: item => `assets/discoveries/${item.id}.webp`, object: true,
    word: ["открытие", "открытия", "открытий"]
  }
};

function renderRuler(kindId) {
  const kind = rulerKinds[kindId];
  paint(`<section class="stage mist-home people" aria-labelledby="people-title" data-kind="${kindId}">
    <div class="mist-sky" aria-hidden="true"></div>
    <header class="course-top">
      <a class="course-brand" href="#home">CHRONOS</a>
      <nav class="course-grades" aria-label="Раздел мировой истории">
        <a href="#world/6">Уроки</a><a href="#people" ${kindId === "people" ? 'aria-current="page"' : ""}>Великие люди</a><a href="#discoveries" ${kindId === "discoveries" ? 'aria-current="page"' : ""}>Открытия</a>
      </nav>
      <a class="course-journal" href="#journal">Журнал <span>${Object.keys(results).length}/${studyChapters.length}</span></a>
    </header>
    <h1 id="people-title" class="visually-hidden" tabindex="-1">${kind.title}</h1>
    <aside class="people-stats" aria-live="polite">
      <b>${kind.stats}</b>
      <dl><div><dt>Год</dt><dd class="stat-year">—</dd></div><div><dt>Встречено</dt><dd class="stat-met">0</dd></div><div><dt>На ленте</dt><dd class="stat-total">0</dd></div></dl>
    </aside>
    <div class="road">
      <svg class="road-lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <defs><linearGradient id="road-fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b2620" stop-opacity="0"/><stop offset="1" stop-color="#2b2620" stop-opacity=".06"/></linearGradient></defs>
        <polygon points="48.6,19 51.4,19 96,100 4,100" fill="url(#road-fill)"/>
        <line x1="48.6" y1="19" x2="4" y2="100" stroke="#2b2620" stroke-opacity=".28" stroke-width=".25" vector-effect="non-scaling-stroke"/>
        <line x1="51.4" y1="19" x2="96" y2="100" stroke="#2b2620" stroke-opacity=".28" stroke-width=".25" vector-effect="non-scaling-stroke"/>
        <line x1="50" y1="19" x2="50" y2="100" stroke="#2b2620" stroke-opacity=".22" stroke-width=".25" stroke-dasharray="2 3" vector-effect="non-scaling-stroke"/>
      </svg>
      <div class="road-stage"></div>
    </div>
    <div class="road-year" aria-hidden="true"></div>
    <button type="button" class="people-play" aria-pressed="true" aria-label="Остановить ленту" title="Остановить ленту (пробел)">❚❚</button>
    <div class="people-ruler" role="slider" aria-label="Шкала времени" aria-valuemin="0" tabindex="0"><canvas></canvas></div>
    <nav class="people-filters" aria-label="Фильтр">${kind.tags().map(([id, label]) => `<button type="button" data-tag="${id}" aria-pressed="${id === "all"}">${label}</button>`).join("")}</nav>
  </section>`);
  connectRuler(kind);
}

function rulerYear(year) {
  const n = Math.round(year);
  return n < 0 ? `${-n} до н. э.` : String(n);
}

function connectRuler(kind) {
  const stage = app.querySelector(".people");
  const road = stage.querySelector(".road-stage");
  const signal = timelineSession.signal;
  const statYear = stage.querySelector(".stat-year");
  const statMet = stage.querySelector(".stat-met");
  const statTotal = stage.querySelector(".stat-total");
  const yearBig = stage.querySelector(".road-year");
  const ruler = stage.querySelector(".people-ruler");
  const canvas = ruler.querySelector("canvas");
  const ctx = canvas.getContext("2d");
  const playButton = stage.querySelector(".people-play");
  const motion = () => document.body.classList.contains("motion-on");
  const clamp = (value, low, high) => Math.min(high, Math.max(low, value));

  let list = [];
  let cards = [];
  let marks = [];
  let spots = [];         // позиции записей на оси в «шагах»; длинные паузы сжаты
  let pos = 0;
  let target = 0;
  let tag = "all";
  let playing = true;
  let lastTouch = -Infinity;
  let frame;
  let last = performance.now();
  let wrap = null;
  let activeIndex = 0;
  let barW = 0;
  let barH = 0;
  let layer = null;       // заранее нарисованная шкала
  const padX = 26;

  function layout() {
    spots = [];
    let at = 0;
    list.forEach((item, i) => {
      if (i) at += 1 + clamp(Math.sqrt(Math.max(0, kind.start(item) - kind.start(list[i - 1]))) / 28, 0, 1.4);
      spots.push(at);
    });
  }

  // Год по позиции на оси: линейная интерполяция между соседними записями.
  function yearAt(p) {
    if (!list.length) return 0;
    if (p <= spots[0]) return kind.start(list[0]);
    for (let i = 1; i < spots.length; i++) {
      if (p <= spots[i]) {
        const t = (p - spots[i - 1]) / (spots[i] - spots[i - 1]);
        return kind.start(list[i - 1]) + (kind.start(list[i]) - kind.start(list[i - 1])) * t;
      }
    }
    return kind.start(list.at(-1));
  }

  function posOfYear(year) {
    if (!list.length) return 0;
    if (year <= kind.start(list[0])) return spots[0];
    for (let i = 1; i < list.length; i++) {
      const b = kind.start(list[i]);
      if (year <= b) {
        const a = kind.start(list[i - 1]);
        return spots[i - 1] + (spots[i] - spots[i - 1]) * (b === a ? 1 : (year - a) / (b - a));
      }
    }
    return spots.at(-1);
  }

  const lastSpot = () => Math.max(1, spots.at(-1) || 1);
  const xOfP = p => padX + (p / lastSpot()) * (barW - padX * 2);
  const pOfX = x => clamp((x - padX) / (barW - padX * 2), 0, 1) * lastSpot();
  const initial = item => (item.name ?? "?").replace(/[^A-Za-zА-Яа-яЁё]/g, "")[0] ?? "?";
  const plural = (n, [one, few, many]) => {
    const m = n % 100;
    if (m > 10 && m < 20) return many;
    const d = n % 10;
    return d === 1 ? one : d >= 2 && d <= 4 ? few : many;
  };

  function build() {
    list = kind.data().filter(item => tag === "all" || item.tags.includes(tag)).sort((a, b) => kind.start(a) - kind.start(b));
    layout();
    road.innerHTML = list.map((item, i) => `<div class="p-mark" data-i="${i}"><span>${rulerYear(kind.start(item))}</span></div>
      <article class="p-card${kind.object ? " is-object" : ""}" data-i="${i}" tabindex="-1" aria-label="${item.name}, ${item.years}">
        <div class="p-photo"><b>${initial(item)}</b><img src="${kind.image(item)}" alt="" draggable="false" decoding="async" loading="lazy" onload="this.parentNode.classList.add('has-img')" onerror="this.remove()"></div>
        <div class="p-body">
          <span class="p-role">${kind.sub(item)}</span>
          <h3>${item.name}</h3>
          <p class="p-years">${item.years}</p>
          <p class="p-text">${item.text}</p>
          ${item.link ? `<a class="p-link" href="${item.link[1]}">${item.link[0]} →</a>` : ""}
        </div>
      </article>`).join("");
    road.querySelectorAll(".p-photo img").forEach(img => { if (img.complete && img.naturalWidth) img.parentNode.classList.add("has-img"); });
    cards = [...road.querySelectorAll(".p-card")];
    marks = [...road.querySelectorAll(".p-mark")];
    statTotal.textContent = `${list.length} ${plural(list.length, kind.word)}`;
    ruler.setAttribute("aria-valuemax", String(Math.max(0, list.length - 1)));
    pos = clamp(pos, 0, lastSpot());
    target = pos;
    buildRuler();
    paintRoad(true);
  }

  // ——— линейка со шкалой ———
  function buildRuler() {
    const ratio = motion() ? Math.min(devicePixelRatio || 1, 2) : 1;
    barW = ruler.clientWidth;
    barH = ruler.clientHeight;
    canvas.width = Math.round(barW * ratio);
    canvas.height = Math.round(barH * ratio);
    canvas.style.width = `${barW}px`;
    canvas.style.height = `${barH}px`;
    layer = document.createElement("canvas");
    layer.width = canvas.width;
    layer.height = canvas.height;
    const c = layer.getContext("2d");
    c.setTransform(ratio, 0, 0, ratio, 0, 0);
    if (!list.length) return;

    const grad = c.createLinearGradient(0, 0, 0, barH);
    grad.addColorStop(0, "#f8f3e6");
    grad.addColorStop(1, "#e6dcc2");
    c.fillStyle = grad;
    c.fillRect(0, 0, barW, barH);
    c.strokeStyle = "#2b262044";
    c.beginPath();
    c.moveTo(0, .5);
    c.lineTo(barW, .5);
    c.moveTo(0, barH - .5);
    c.lineTo(barW, barH - .5);
    c.stroke();

    // деления: чем крупнее шаг, тем длиннее штрих; показываем те уровни, на которых хватает места
    const yearMin = Math.floor(kind.start(list[0]));
    const yearMax = Math.ceil(kind.start(list.at(-1)));
    const xOfYear = year => xOfP(posOfYear(year));
    const levels = [[1000, 30, 1.8, 14], [500, 27, 1.6, 12], [100, 24, 1.5, 9], [50, 19, 1.2, 8], [10, 14, 1, 6], [5, 10, .8, 6], [1, 7, .7, 5]];
    c.textBaseline = "top";
    c.textAlign = "center";
    let lastLabel = -Infinity;
    for (let year = yearMin; year <= yearMax; year++) {
      let pick = null;
      for (const [step, length, width, minGap] of levels) {
        if (year % step !== 0) continue;
        const gap = xOfYear(year + step) - xOfYear(year);
        if (gap >= minGap) { pick = { step, length, width, gap }; break; }
      }
      if (!pick) continue;
      const x = xOfYear(year);
      c.strokeStyle = "#2b2620";
      c.globalAlpha = pick.step >= 50 ? .85 : .5;
      c.lineWidth = pick.width;
      c.beginPath();
      c.moveTo(x, 1);
      c.lineTo(x, 1 + pick.length);
      c.stroke();
      c.globalAlpha = 1;
      const wide = pick.step >= 100 ? pick.gap >= 20 : pick.gap >= 38;
      const text = year < 0 && pick.step >= 100 ? `${-year} до н. э.` : String(Math.abs(year));
      if (wide && x - lastLabel > (year < 0 ? 104 : 46)) {
        c.fillStyle = "#4d473f";
        c.font = `${pick.step >= 100 ? 600 : 500} ${pick.step >= 100 ? 12 : 11}px Georgia, serif`;
        c.fillText(text, x, 1 + pick.length + 3);
        lastLabel = x;
      }
    }

    // эпохи
    c.font = "700 10px system-ui, sans-serif";
    c.textAlign = "left";
    const first = kind.start(list[0]);
    const lastYear = kind.start(list.at(-1));
    kind.eras().forEach(([name, from, to]) => {
      if (first >= from && first < to) {
        c.fillStyle = "#7c7468";
        c.fillText(name.toUpperCase(), padX - 14, barH - 34);
        return;
      }
      if (from <= first || from > lastYear) return;
      const x = xOfYear(from);
      c.strokeStyle = "#2b2620";
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(x, 0);
      c.lineTo(x, barH);
      c.stroke();
      c.fillStyle = "#7c7468";
      c.fillText(name.toUpperCase(), x + 7, barH - 34);
    });
    layer.xOfYear = xOfYear;
  }

  function drawRuler() {
    if (!layer || !list.length) return;
    const ratio = canvas.width / barW;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(layer, 0, 0);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

    // золотая полоса жизни активного человека
    const item = list[activeIndex];
    if (item && kind.span) {
      const a = layer.xOfYear(kind.start(item));
      const b = layer.xOfYear(Math.min(kind.end(item), kind.start(list.at(-1))));
      ctx.fillStyle = "#d4aa5a50";
      ctx.fillRect(a, 1, Math.max(3, b - a), barH - 2);
      ctx.fillStyle = "#b98a2e";
      ctx.fillRect(a, 1, Math.max(3, b - a), 3);
    }

    // точки записей
    list.forEach((entry, i) => {
      const x = xOfP(spots[i]);
      const met = spots[i] <= pos + .5;
      ctx.beginPath();
      ctx.fillStyle = i === activeIndex ? "#b3402a" : met ? "#2b2620" : "#f8f3e6";
      ctx.strokeStyle = i === activeIndex ? "#b3402a" : "#2b2620";
      ctx.lineWidth = 1.4;
      ctx.arc(x, barH - 12, i === activeIndex ? 5.5 : 2.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });

    // игла
    const x = xOfP(pos);
    ctx.strokeStyle = "#b3402a";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, barH);
    ctx.stroke();
    ctx.fillStyle = "#b3402a";
    ctx.beginPath();
    ctx.moveTo(x - 7, -1);
    ctx.lineTo(x + 7, -1);
    ctx.lineTo(x, 9);
    ctx.closePath();
    ctx.fill();
  }

  // ——— дорога ———
  function paintRoad(force) {
    let nearest = 0;
    let best = Infinity;
    list.forEach((_, i) => {
      const d = spots[i] - pos;
      if (Math.abs(d) < best) { best = Math.abs(d); nearest = i; }
      const card = cards[i];
      const mark = marks[i];
      const visible = d > -1.5 && d < 7.5;
      if (!visible) {
        if (card.dataset.shown !== "0" || force) { card.style.display = mark.style.display = "none"; card.dataset.shown = "0"; }
        return;
      }
      card.style.display = mark.style.display = "";
      card.dataset.shown = "1";
      const side = i % 2 ? 1 : -1;
      const near = Math.min(1.7, Math.abs(d));
      const x = side * (11 + 19 * near);
      const z = d >= 0 ? -d * 430 : -d * 760;
      const lift = d >= 0 ? -d * 1.5 : 0;
      const opacity = d < 0 ? clamp(1 + d * .95, 0, 1) : clamp(1 - Math.max(0, d - 2.2) * .2, .12, 1);
      const blur = motion() && d > 2.4 ? Math.min(3.5, (d - 2.4) * 1.1) : 0;
      card.style.transform = `translate3d(calc(-50% + ${x}vw), calc(-50% + ${lift}vh), ${z}px)`;
      card.style.opacity = opacity.toFixed(3);
      card.style.filter = blur ? `blur(${blur.toFixed(2)}px)` : "";
      card.style.zIndex = String(1000 - Math.round(d * 20));
      card.style.pointerEvents = d > -.5 && d < 6 ? "auto" : "none";
      mark.style.transform = `translate3d(-50%, -50%, ${z}px) translateY(${lift}vh)`;
      mark.style.opacity = opacity.toFixed(3);
      mark.style.zIndex = String(900 - Math.round(d * 20));
    });
    activeIndex = nearest;
    cards.forEach((card, i) => card.classList.toggle("is-active", i === nearest && best < .5));
    const year = yearAt(pos);
    statYear.textContent = rulerYear(year);
    yearBig.textContent = rulerYear(year);
    statMet.textContent = String(list.filter((_, i) => spots[i] <= pos + .5).length);
    ruler.setAttribute("aria-valuenow", String(nearest));
    ruler.setAttribute("aria-valuetext", list[nearest] ? `${list[nearest].name}, ${list[nearest].years}` : "");
    drawRuler();
  }

  // ——— движение ———
  const schedule = () => {
    if (frame === undefined) frame = requestAnimationFrame(tick);
  };
  const touch = () => { lastTouch = performance.now(); schedule(); };
  const goTo = index => {
    wrap = null;
    target = spots[clamp(index, 0, list.length - 1)] ?? 0;
    touch();
  };
  const current = () => {
    let best = 0;
    spots.forEach((spot, i) => { if (Math.abs(spot - target) < Math.abs(spots[best] - target)) best = i; });
    return best;
  };

  function tick(now) {
    frame = undefined;
    const dt = Math.min(.1, (now - last) / 1000);
    last = now;
    if (!stage.isConnected) return;
    if (list.length && !document.hidden) {
      const idle = now - lastTouch > 5000;
      if (wrap) {
        wrap.t = Math.min(1, wrap.t + dt / 5);
        const e = wrap.t < .5 ? 2 * wrap.t ** 2 : 1 - ((-2 * wrap.t + 2) ** 2) / 2;
        pos = wrap.from + (wrap.to - wrap.from) * e;
        target = pos;
        if (wrap.t >= 1) { wrap = null; lastTouch = now - 3000; }
        paintRoad();
      } else if (playing && idle && motion() && Math.abs(target - pos) < .02) {
        // очень медленный дрейф вперёд: примерно 15 секунд на одного человека
        pos += .065 * dt;
        target = pos;
        if (pos >= lastSpot() + 1) wrap = { t: 0, from: pos, to: 0 };
        paintRoad();
      } else if (Math.abs(target - pos) > .0008) {
        const delta = target - pos;
        pos += motion() ? delta * .11 : Math.abs(delta) < .035 ? delta : delta * .5;
        paintRoad();
      }
    }
    if (motion() || (!document.hidden && Math.abs(target - pos) > .0008)) schedule();
  }

  stage.addEventListener("wheel", event => {
    if (event.ctrlKey) return;
    event.preventDefault();
    touch();
    wrap = null;
    const amount = (Math.abs(event.deltaY) > Math.abs(event.deltaX) ? event.deltaY : event.deltaX) * (event.deltaMode === 1 ? 24 : 1);
    target = clamp(target + amount / 520, 0, lastSpot());
  }, { passive: false, signal });

  document.addEventListener("keydown", event => {
    if (!stage.isConnected || event.altKey || event.ctrlKey || event.metaKey) return;
    const key = event.key;
    if (["ArrowRight", "ArrowDown", "PageDown"].includes(key)) { event.preventDefault(); goTo(current() + 1); }
    else if (["ArrowLeft", "ArrowUp", "PageUp"].includes(key)) { event.preventDefault(); goTo(current() - 1); }
    else if (key === "Home") { event.preventDefault(); goTo(0); }
    else if (key === "End") { event.preventDefault(); goTo(list.length - 1); }
    else if (key === " " && !event.target.closest?.("button, a")) { event.preventDefault(); playButton.click(); }
  }, { signal });

  let drag = null;
  stage.addEventListener("pointerdown", event => {
    if (event.target.closest("a, button, .people-ruler, .people-stats, header") || (event.pointerType === "mouse" && event.button !== 0)) return;
    drag = { x: event.clientX, y: event.clientY, start: target, moved: false };
    touch();
  }, { signal });
  stage.addEventListener("pointermove", event => {
    if (!drag) return;
    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;
    if (!drag.moved && Math.hypot(dx, dy) < 8) return;
    drag.moved = true;
    stage.classList.add("dragging");
    touch();
    wrap = null;
    target = clamp(drag.start - (Math.abs(dy) > Math.abs(dx) ? dy : -dx) / 240, 0, lastSpot());
  }, { signal });
  const endDrag = () => { drag = null; stage.classList.remove("dragging"); touch(); };
  stage.addEventListener("pointerup", endDrag, { signal });
  stage.addEventListener("pointercancel", endDrag, { signal });

  road.addEventListener("click", event => {
    const card = event.target.closest(".p-card");
    if (!card || event.target.closest("a") || stage.classList.contains("dragging")) return;
    goTo(Number(card.dataset.i));
  }, { signal });

  // Линейка: тянем иглу или нажимаем на нужное место.
  let scrubbing = false;
  const scrub = event => {
    const bounds = ruler.getBoundingClientRect();
    wrap = null;
    target = pos = pOfX(event.clientX - bounds.left);
    touch();
    paintRoad();
  };
  ruler.addEventListener("pointerdown", event => {
    scrubbing = true;
    ruler.setPointerCapture(event.pointerId);
    scrub(event);
  }, { signal });
  ruler.addEventListener("pointermove", event => { if (scrubbing) scrub(event); }, { signal });
  const endScrub = () => { scrubbing = false; touch(); };
  ruler.addEventListener("pointerup", endScrub, { signal });
  ruler.addEventListener("pointercancel", endScrub, { signal });
  ruler.addEventListener("keydown", event => {
    if (event.key === "ArrowRight") { event.preventDefault(); goTo(current() + 1); }
    if (event.key === "ArrowLeft") { event.preventDefault(); goTo(current() - 1); }
  }, { signal });

  playButton.addEventListener("click", () => {
    playing = !playing;
    playButton.setAttribute("aria-pressed", String(playing));
    playButton.textContent = playing ? "❚❚" : "▶";
    playButton.setAttribute("aria-label", playing ? "Остановить ленту" : "Пустить ленту");
    playButton.title = playing ? "Остановить ленту (пробел)" : "Пустить ленту (пробел)";
    if (playing) lastTouch = -Infinity;
  }, { signal });

  stage.querySelector(".people-filters").addEventListener("click", event => {
    const button = event.target.closest("[data-tag]");
    if (!button) return;
    tag = button.dataset.tag;
    stage.querySelectorAll(".people-filters button").forEach(item => item.setAttribute("aria-pressed", String(item === button)));
    const keep = list[activeIndex];
    build();
    const index = Math.max(0, list.indexOf(keep));
    pos = target = spots[index] ?? 0;
    paintRoad(true);
    touch();
  }, { signal });

  addEventListener("resize", () => { buildRuler(); paintRoad(true); }, { signal });
  const updateRoadMotion = () => {
    const enabled = motion();
    playButton.hidden = !enabled;
    if (!enabled) wrap = null;
    buildRuler();
    paintRoad(true);
    if (enabled) schedule();
  };
  document.addEventListener("chronos-motion", updateRoadMotion, { signal });

  build();
  playButton.hidden = !motion();
  lastTouch = performance.now() - 2000;
  if (motion()) {
    schedule();
    setTimeout(() => { if (stage.isConnected && motion() && performance.now() - lastTouch < 6000) goTo(1); }, 900);
  }
  signal.addEventListener("abort", () => cancelAnimationFrame(frame), { once: true });
}
