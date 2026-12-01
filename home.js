// Главная: в тумане проходят фигуры-статуи исторических личностей, по центру — название и выбор раздела.
// Эффекты: «оживи личность» (наведи — фигура остановится, наполнится цветом и назовёт себя),
// свет курсора, рассеивающий туман, пыль времени и блик по названию.
const homeFigures = [
  ["temur", "Амир Темур", "1336–1405"], ["cleopatra-vii", "Клеопатра", "69–30 до н. э."], ["ibn-sina", "Ибн Сина", "980–1037"],
  ["leonardo-da-vinci", "Леонардо да Винчи", "1452–1519"], ["ulugh-beg", "Улугбек", "1394–1449"], ["joan-of-arc", "Жанна д’Арк", "1412–1431"],
  ["alexander-the-great", "Александр Македонский", "356–323 до н. э."], ["mansa-musa", "Манса Муса", "правитель Мали, XIV век"],
  ["abraham-lincoln", "Авраам Линкольн", "1809–1865"], ["hatshepsut", "Хатшепсут", "царица Египта, XV век до н. э."],
  ["julius-caesar", "Юлий Цезарь", "100–44 до н. э."], ["winston-churchill", "Уинстон Черчилль", "1874–1965"],
  ["eleanor-roosevelt", "Элеонора Рузвельт", "1884–1962"],
  ["nelson-mandela", "Нельсон Мандела", "1918–2013"], ["joseph-stalin", "Иосиф Сталин", "1878–1953"],
  ["albert-einstein", "Альберт Эйнштейн", "1879–1955"], ["marie-curie", "Мария Кюри", "1867–1934"], ["ada-lovelace", "Ада Лавлейс", "1815–1852"],
  ["frida-kahlo", "Фрида Кало", "1907–1954"], ["amelia-earhart", "Амелия Эрхарт", "1897–1937"],
  ["qutayba", "Кутейба ибн Муслим", "наместник Хорасана, VIII век"], ["abu-muslim", "Абу Муслим", "VIII век"],
  ["ismail-samani", "Исмаил Самани", "849–907"], ["rudaki", "Рудаки", "858–941"], ["tusi", "Насир ад-Дин Туси", "1201–1274"]
];

function connectHome() {
  const stage = app.querySelector(".mist-home");
  const lane = stage.querySelector(".mist-walkers");
  const signal = timelineSession.signal;
  const ready = [...homeFigures];
  let side = 0;
  const recent = [];
  const motion = () => document.body.classList.contains("motion-on");
  document.addEventListener("chronos-motion", renderHome, { signal });

  // Глубина: 0 — далеко в тумане, 1 — совсем близко.
  function spawn(depth = Math.random(), still = false) {
    if (!ready.length || !stage.isConnected) return;
    // Случайная личность, которой не было среди последних показанных.
    const fresh = ready.filter(figure => !recent.includes(figure));
    const pool = fresh.length ? fresh : ready;
    const figure = pool[Math.floor(Math.random() * pool.length)];
    recent.push(figure);
    if (recent.length > Math.min(8, ready.length - 1)) recent.shift();
    const [file, name, years] = figure;
    const fromLeft = side++ % 2 === 0;
    const walker = document.createElement("div");
    walker.className = "walker" + (still ? " still" : "");
    walker.style.cssText = `--h:${40 + depth * 52}vh;--blur:${((1 - depth) * 5).toFixed(1)}px;--o:${(.25 + depth * .75).toFixed(2)};--z:${Math.round(depth * 10)};--dur:${(34 - depth * 14).toFixed(1)}s;--bottom:${(-depth * 6).toFixed(1)}vh;--from:${fromLeft ? -30 : 100}vw;--to:${fromLeft ? 16 : 54}vw;--flip:${fromLeft ? 1 : -1}`;
    walker.innerHTML = `<img src="assets/figures/${file}.webp" alt="" draggable="false" decoding="async"><span class="walker-name"><b>${name}</b>${years}</span>`;
    // Картины загружаются по одной, когда фигура выходит на сцену. Если файла нет, фигура выбывает из списка.
    walker.querySelector("img").addEventListener("error", () => {
      ready.splice(ready.indexOf(figure), 1);
      walker.remove();
    }, { once: true });
    lane.append(walker);
    walker.addEventListener("animationend", event => { if (event.target === walker) walker.remove(); });
    const wake = () => walker.classList.add("awake");
    const sleep = () => walker.classList.remove("awake");
    walker.addEventListener("pointerenter", wake);
    walker.addEventListener("pointerleave", sleep);
    walker.addEventListener("pointerdown", event => {
      if (event.pointerType !== "touch") return;
      wake();
      setTimeout(sleep, 3200);
    });
  }

  if (reducedMotion.matches) {
    spawn(.82, true);
    return;
  }
  if (!motion()) {
    spawn(.72);
    // На слабой доске сцену движет CSS. Одновременно загружены не более двух фигур.
    const timer = setInterval(() => {
      if (!document.hidden && lane.children.length < 2) spawn(.45 + Math.random() * .35);
    }, 9500);
    signal.addEventListener("abort", () => clearInterval(timer), { once: true });
    return;
  }
  const start = () => {
    spawn(.9);
    setTimeout(() => spawn(.35), 1200);
    setTimeout(() => spawn(.65), 4200);
  };
  setTimeout(start, 500);
  const timer = setInterval(() => {
    if (!document.hidden && motion() && lane.querySelectorAll(".walker:not(.awake)").length < 5) spawn(.2 + Math.random() * .8);
  }, 4200);
  signal.addEventListener("abort", () => clearInterval(timer), { once: true });

  // Свет курсора: туман расступается вокруг указателя.
  const pointer = { x: innerWidth / 2, y: innerHeight * .45, active: false };
  stage.addEventListener("pointermove", event => {
    pointer.x = event.clientX;
    pointer.y = event.clientY;
    pointer.active = true;
    stage.style.setProperty("--mx", (event.clientX / innerWidth - .5).toFixed(3));
    stage.style.setProperty("--my", (event.clientY / innerHeight - .5).toFixed(3));
    stage.style.setProperty("--lx", `${event.clientX}px`);
    stage.style.setProperty("--ly", `${event.clientY}px`);
    stage.classList.add("lit");
  }, { signal });
  stage.addEventListener("pointerleave", () => {
    pointer.active = false;
    stage.classList.remove("lit");
  }, { signal });

  // Пыль времени: медленные золотистые частицы, которые расступаются перед курсором.
  const canvas = stage.querySelector(".mist-dust");
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  let width = 0;
  let height = 0;
  const resize = () => {
    const ratio = Math.min(devicePixelRatio || 1, 2);
    width = stage.clientWidth;
    height = stage.clientHeight;
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  };
  resize();
  addEventListener("resize", resize, { signal });
  const motes = Array.from({ length: 70 }, () => ({
    x: Math.random() * width, y: Math.random() * height, r: .6 + Math.random() * 2.2,
    vy: -(.08 + Math.random() * .32), phase: Math.random() * Math.PI * 2, a: .15 + Math.random() * .45, dx: 0, dy: 0
  }));
  let frame;
  const draw = time => {
    if (!stage.isConnected) return;
    if (document.hidden) { frame = requestAnimationFrame(draw); return; }
    ctx.clearRect(0, 0, width, height);
    if (motion()) {
      for (const m of motes) {
        m.y += m.vy;
        m.x += Math.sin(time / 2200 + m.phase) * .25;
        if (pointer.active) {
          const dx = m.x - pointer.x;
          const dy = m.y - pointer.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 140 && dist > 0) {
            m.dx += dx / dist * (140 - dist) * .012;
            m.dy += dy / dist * (140 - dist) * .012;
          }
        }
        m.x += m.dx;
        m.y += m.dy;
        m.dx *= .92;
        m.dy *= .92;
        if (m.y < -10) { m.y = height + 10; m.x = Math.random() * width; }
        if (m.x < -10) m.x = width + 10;
        if (m.x > width + 10) m.x = -10;
        const glow = pointer.active ? Math.max(0, 1 - Math.hypot(m.x - pointer.x, m.y - pointer.y) / 320) : 0;
        ctx.beginPath();
        ctx.fillStyle = `rgba(${170 + glow * 60}, ${140 + glow * 50}, ${90 + glow * 20}, ${Math.min(.9, m.a + glow * .5)})`;
        ctx.arc(m.x, m.y, m.r * (1 + glow * .6), 0, Math.PI * 2);
        ctx.fill();
      }
    }
    frame = requestAnimationFrame(draw);
  };
  frame = requestAnimationFrame(draw);
  signal.addEventListener("abort", () => cancelAnimationFrame(frame), { once: true });
}
