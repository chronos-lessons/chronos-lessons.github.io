// Раздел «Интерактив»: обзор, «Паутина истории», «Одновременно», «Династии» и «Музей артефактов».
// Маршруты: #explore, #explore/web[/id], #explore/parallel[/год], #explore/dynasty[/id], #explore/museum[/id].

const worldTabs = active => `<nav class="course-grades course-tabs" aria-label="Интерактивные разделы">
  ${[["people", "Великие люди", "#people"], ["discoveries", "Открытия", "#discoveries"], ["dynasty", "Династии", "#explore/dynasty"],
    ["web", "Паутина", "#explore/web"], ["parallel", "Одновременно", "#explore/parallel"], ["museum", "Музей", "#explore/museum"]]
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
    ["#explore/web", "Паутина истории", "Кто на кого повлиял: учителя, соперники, наследники идей.", "assets/figures/aristotle.webp", "figure"],
    ["#explore/parallel", "Одновременно", "Один год — пять частей света: что происходило в одно и то же время.", "assets/ach-persepolis.webp", "scene"],
    ["#explore/museum", "Музей артефактов", "Подлинные вещи древности: рассмотрите их вблизи и узнайте их историю.", "assets/artifacts/ishtar-gate.webp", "scene"]
  ];
  paint(exploreShell("", "hub", `
    <div class="x-head"><h1 id="x-title" tabindex="-1">Интерактив</h1><p>Выберите, с чего начать.</p></div>
    <ol class="hub-grid">${cards.map(([href, title, text, image, kind], i) => `<li style="--i:${i}"><a class="hub-card" href="${href}">
      <span class="hub-img ${kind}"><img src="${image}" alt="" loading="lazy" draggable="false" onerror="this.remove()"></span>
      <span class="hub-copy"><b>${title}</b><span>${text}</span></span></a></li>`).join("")}</ol>`));
}

// ——— Паутина истории ———

function renderWeb(id) {
  const start = webNodes.has(id) && webEdges.some(e => e[0] === id || e[1] === id) ? id : "genghis-khan";
  const linked = [...new Set(webEdges.flat().filter(value => webNodes.has(value)))].sort((a, b) => webNodes.get(a).name.localeCompare(webNodes.get(b).name, "ru"));
  paint(exploreShell("web", "web", `
    <div class="x-head compact">
      <h1 id="x-title" tabindex="-1">Паутина истории</h1>
      <p>Слева — кто повлиял, справа — на кого повлиял. Нажмите на любую карточку, чтобы перейти к ней.</p>
      <select class="x-pick" aria-label="Выбрать личность или открытие">${linked.map(value => `<option value="${value}">${webNodes.get(value).name}</option>`).join("")}</select>
    </div>
    <div class="web-board"><svg class="web-lines" aria-hidden="true"></svg><div class="web-col web-in"></div><article class="web-center"></article><div class="web-col web-out"></div></div>`));
  const select = app.querySelector("select");
  const board = app.querySelector(".web-board");
  const draw = centerId => {
    const node = webNodes.get(centerId);
    select.value = centerId;
    history.replaceState(null, "", `#explore/web/${centerId}`);
    const incoming = webEdges.filter(e => e[1] === centerId);
    const outgoing = webEdges.filter(e => e[0] === centerId);
    const card = ([from, to, label], side) => {
      const other = webNodes.get(side === "in" ? from : to);
      return `<button type="button" class="web-node" data-id="${other.id}">${pic(other.image)}<span><b>${other.name}</b><i>${other.years}</i><em>${label}</em></span></button>`;
    };
    board.querySelector(".web-in").innerHTML = incoming.length ? `<h2>Повлияли</h2>${incoming.map(e => card(e, "in")).join("")}` : "";
    board.querySelector(".web-out").innerHTML = outgoing.length ? `<h2>Повлиял(а) на</h2>${outgoing.map(e => card(e, "out")).join("")}` : "";
    board.querySelector(".web-center").innerHTML = `${pic(node.image, "big")}<h2>${node.name}</h2><p class="web-years">${node.years} · ${node.sub}</p><p>${node.text}</p>
      <div class="web-actions"><a href="#explore/parallel/${Math.round(node.year)}">Что было в это время →</a><a href="#${node.kind}">На ленте</a></div>`;
    board.classList.remove("swap");
    void board.offsetWidth;
    board.classList.add("swap");
    requestAnimationFrame(() => requestAnimationFrame(links));
  };
  const links = () => {
    const svg = board.querySelector(".web-lines");
    const box = board.getBoundingClientRect();
    const center = board.querySelector(".web-center").getBoundingClientRect();
    svg.setAttribute("viewBox", `0 0 ${box.width} ${box.height}`);
    svg.innerHTML = [...board.querySelectorAll(".web-node")].map(node => {
      const r = node.getBoundingClientRect();
      const left = Boolean(node.closest(".web-in"));
      const x1 = (left ? r.right : r.left) - box.left;
      const x2 = (left ? center.left : center.right) - box.left;
      const y1 = r.top + r.height / 2 - box.top;
      const y2 = center.top + Math.min(center.height / 2, 120) - box.top;
      const mid = (x1 + x2) / 2;
      return `<path d="M${x1} ${y1} C${mid} ${y1} ${mid} ${y2} ${x2} ${y2}"/>`;
    }).join("");
  };
  board.addEventListener("click", event => {
    const node = event.target.closest(".web-node");
    if (node) draw(node.dataset.id);
  }, { signal: timelineSession.signal });
  select.addEventListener("change", () => draw(select.value), { signal: timelineSession.signal });
  window.addEventListener("resize", links, { signal: timelineSession.signal });
  draw(start);
}

// ——— Одновременно ———

function renderParallel(arg) {
  let year = arg !== undefined && arg !== "" && Number.isFinite(Number(arg)) ? Math.round(Number(arg)) : -330;
  year = Math.max(-1300, Math.min(1550, year));
  let win = 50;
  paint(exploreShell("parallel", "parallel", `
    <div class="x-head compact">
      <h1 id="x-title" tabindex="-1">Одновременно</h1>
      <p>Двигайте год — и смотрите, что в это же время происходило в разных частях света.</p>
    </div>
    <div class="par-control">
      <div class="par-top">
        <button type="button" class="par-step" data-step="-10" aria-label="На 10 лет назад">‹</button>
        <output class="par-year" aria-live="polite"></output>
        <button type="button" class="par-step" data-step="10" aria-label="На 10 лет вперёд">›</button>
      </div>
      <input class="par-range" type="range" min="-1300" max="1550" step="1" value="${year}" aria-label="Год">
      <div class="par-row">
        <span class="par-win" role="group" aria-label="Окно поиска">${[25, 50, 100].map(value => `<button type="button" data-win="${value}" aria-pressed="${value === win}">± ${value}</button>`).join("")}</span>
        <span class="par-presets">${parallelPresets.map(([label, value]) => `<button type="button" data-year="${value}">${label}</button>`).join("")}</span>
      </div>
    </div>
    <div class="par-lives"></div>
    <div class="par-lanes"></div>`));
  const range = app.querySelector(".par-range");
  const draw = () => {
    range.value = year;
    app.querySelector(".par-year").textContent = yearText(year);
    app.querySelectorAll("[data-win]").forEach(button => button.setAttribute("aria-pressed", String(Number(button.dataset.win) === win)));
    app.querySelectorAll("[data-year]").forEach(button => button.classList.toggle("on", Number(button.dataset.year) === year));
    history.replaceState(null, "", `#explore/parallel/${year}`);
    const alive = people.filter(item => item.born <= year && year <= (item.died ?? 3000));
    const near = discoveries.filter(item => Math.abs(item.year - year) <= win);
    app.querySelector(".par-lives").innerHTML = alive.length || near.length ? `
      ${alive.length ? `<div class="par-people"><span class="par-label">Жили в это время</span>${alive.map(item => `<a class="par-person" href="#explore/web/${item.id}">${pic(`assets/figures/${item.figure ?? item.id}.webp`)}<b>${item.name}</b><i>${year - item.born} лет</i></a>`).join("")}</div>` : ""}
      ${near.length ? `<p class="par-disc"><span class="par-label">Открытия рядом</span>${near.map(item => `<a href="#explore/web/${item.id}">${item.name} · ${yearText(item.year)}</a>`).join("")}</p>` : ""}` : "";
    const lanes = parallelRegions.map(([code, label]) => [label, parallelEvents.filter(e => e[1] === code && Math.abs(e[0] - year) <= win).sort((a, b) => a[0] - b[0])]).filter(([, events]) => events.length);
    app.querySelector(".par-lanes").innerHTML = lanes.length
      ? lanes.map(([label, events]) => `<section class="par-lane"><h3>${label}</h3>${events.map(([y, , text]) => `<p class="${Math.abs(y - year) <= 5 ? "now" : ""}"><b>${yearText(y)}</b>${text}</p>`).join("")}</section>`).join("")
      : `<p class="par-empty">Рядом с этим годом в хронике пока нет событий. Расширьте окно или сдвиньте год.</p>`;
  };
  range.addEventListener("input", () => { year = Number(range.value); draw(); }, { signal: timelineSession.signal });
  app.addEventListener("click", event => {
    const button = event.target.closest("button");
    if (!button) return;
    if (button.dataset.win) win = Number(button.dataset.win);
    if (button.dataset.year) year = Number(button.dataset.year);
    if (button.dataset.step) year = Math.max(-1300, Math.min(1550, year + Number(button.dataset.step)));
    if (button.dataset.win || button.dataset.year || button.dataset.step) draw();
  }, { signal: timelineSession.signal });
  draw();
}

// ——— Династии ———
// Сверху — лента: каждая династия полосой на шкале времени, по регионам. Ниже — шапка выбранной династии и родословное дерево.
// Нажмите на человека — откроется карточка; затем на другого — карточка скажет, кем они друг другу приходятся.

const dynRegions = [["eu", "Европа"], ["me", "Ближний Восток и Египет"], ["ca", "Центральная Азия"], ["as", "Индия и Китай"]];
const dynScale = [-600, 1950];

function dynastyRibbon(current) {
  const [min, max] = dynScale;
  const x = year => (year - min) / (max - min) * 100;
  const ticks = [-500, 0, 500, 1000, 1500];
  return `<div class="dyn-ribbon" role="navigation" aria-label="Лента династий">
    <div class="dyn-axis">${ticks.map(year => `<span style="left:${x(year)}%">${year < 0 ? `${-year} до н. э.` : year === 0 ? "н. э." : year}</span>`).join("")}</div>
    ${dynRegions.map(([code, label]) => {
      const list = dynasties.filter(d => dynastySpans[d.id]?.[2] === code).sort((a, b) => dynastySpans[a.id][0] - dynastySpans[b.id][0]);
      // Раскладываем полосы по дорожкам, чтобы ни полосы, ни подписи не наезжали друг на друга.
      const yearsPerPx = (max - min) / 980;
      const ends = [];
      const placed = list.map(d => {
        const [from, to] = dynastySpans[d.id];
        const reach = Math.max(to, from + (d.name.length * 7.4 + 14) * yearsPerPx);
        let track = ends.findIndex(end => end < from);
        if (track < 0) { track = ends.length; ends.push(reach); } else ends[track] = reach;
        return { d, from, to, track };
      });
      return `<div class="dyn-lane"><span class="dyn-lane-name">${label}</span><div class="dyn-track" style="height:${ends.length * 30 + 6}px">
        ${ticks.map(year => `<i class="dyn-grid" style="left:${x(year)}%"></i>`).join("")}
        ${placed.map(({ d, from, to, track }) => `<a class="dyn-bar r-${code}" href="#explore/dynasty/${d.id}" style="left:${x(from)}%;width:${Math.max(x(to) - x(from), .9)}%;top:${track * 30 + 19}px" ${d.id === current ? 'aria-current="page"' : ""} title="${d.name}: ${yearText(from)} – ${yearText(to)}"><span>${d.name}</span></a>`).join("")}
      </div></div>`;
    }).join("")}
  </div>`;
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

function renderDynasty(id) {
  const dynasty = dynasties.find(item => item.id === id) ?? dynasties.find(item => item.id === "timurids") ?? dynasties[0];
  const W = 214, H = 84, GX = 262, GY = 168, PADX = 118, PADY = 56;
  const nodes = new Map(dynasty.nodes.map(([nid, name, years, role, gen, x, person]) => [nid, { nid, name, years, role, gen, x, person }]));
  const portrait = node => node.person && webNodes.get(node.person) ? webNodes.get(node.person).image : `assets/dynasty/${dynasty.id}-${node.nid}.webp`;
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
    <div class="x-head compact"><h1 tabindex="-1">Династии</h1><p>Выберите род на ленте времени: видно, кто правил одновременно в разных частях света.</p></div>
    ${dynastyRibbon(dynasty.id)}
    <div class="dv-heading">
      <div><p class="dv-eyebrow">${region}${from !== undefined ? ` · ${yearText(from)} – ${yearText(to)}` : ""}</p>
        <h2 id="x-title" tabindex="-1">${dynasty.name}</h2><p class="dv-sub">${dynasty.text}${dynasty.lesson ? ` <a href="#story/${dynasty.lesson}/1">Открыть урок →</a>` : ""}</p></div>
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
              <span class="dv-face"><svg class="dyn-sil" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="15" r="7"/><path d="M6 38c1-9 7-14 14-14s13 5 14 14z"/></svg><img src="${portrait(node)}" alt="" draggable="false" onerror="this.remove()"></span>
              <span class="dv-text"><small class="dv-eyebrow">${out?.tag || (node.nid === founder.nid ? "Основатель" : node.role.split(",")[0])}</small><strong>${node.name}</strong><i>${node.years}</i></span></button>`; }).join("")}
        </div></div></div>
        <div class="dv-legend"><span><i class="l-kin"></i>↓ родители и дети</span><span><i class="l-wed"></i>⚭ брак</span><span><i class="l-sib"></i>◇ братья и сёстры</span><span><i class="l-war"></i>⚔ вражда</span><span><i class="l-link"></i>служба, союз</span></div>
      </section>
      <aside class="dv-side" aria-live="polite"></aside>
    </div>
    <p class="dv-foot">Нажмите на карточку, чтобы увидеть отношения человека. Пустые силуэты — портреты ещё рисуются.</p>`));

  const viewport = app.querySelector(".dv-viewport"), size = app.querySelector(".dv-size"), tree = app.querySelector(".dyn-tree"), side = app.querySelector(".dv-side");
  let scale = 1, selected = founder.nid, filter = "all", focus = false, compareWith = "";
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
      <div class="dv-big"><svg class="dyn-sil" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="15" r="7"/><path d="M6 38c1-9 7-14 14-14s13 5 14 14z"/></svg><img src="${portrait(node)}" alt="" draggable="false" onerror="this.remove()"></div>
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
      ${info ? `<p class="web-actions dv-links"><a href="#explore/web/${info.id}">Паутина влияний →</a><a href="#explore/parallel/${Math.round(info.year)}">Что было в это время →</a></p>` : ""}`;
  };
  // Прокрутить доску так, чтобы человек оказался в центре (особенно важно на телефоне).
  const reveal = (nid, smooth = true) => {
    const p = at(nodes.get(nid));
    const left = (p.x + W / 2) * scale - viewport.clientWidth / 2, top = (p.y + H / 2) * scale - viewport.clientHeight / 3;
    viewport.scrollTo({ left: Math.max(0, left), top: Math.max(0, top), behavior: smooth ? "smooth" : "auto" });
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
    const z = event.target.closest("[data-zoom]");
    if (z) { const step = Number(z.dataset.zoom); if (step) zoom(scale + step * .1); else fit(true); }
  }, { signal: timelineSession.signal });
  app.addEventListener("change", event => {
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
    paint(exploreShell("museum", "museum", `
      <div class="x-head compact"><h1 id="x-title" tabindex="-1">Музей артефактов</h1><p>Рассмотрите вещь, прочитайте её историю и узнайте, где хранится оригинал.</p></div>
      <ol class="mus-grid">${artifacts.map((a, i) => `<li style="--i:${i}"><a class="mus-card" href="#explore/museum/${a.id}"><span class="mus-pic"><img src="assets/artifacts/${a.id}.webp" alt="" loading="lazy" draggable="false"></span><b>${a.name}</b><i>${a.years}</i></a></li>`).join("")}</ol>`));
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
        <div class="web-actions"><a href="#explore/parallel/${item.year}">Что было в это время →</a>${item.lesson ? `<a href="#story/${item.lesson}/1">К уроку</a>` : ""}</div>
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
