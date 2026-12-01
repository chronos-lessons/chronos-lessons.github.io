// Схематическая карта Средней Азии для слайда «Где и когда».
// Координаты — широта и долгота, переводятся в точки равнопромежуточной проекции. Карта учебная и приблизительная.

const mapBounds = { west: 55, east: 78, north: 47.6, south: 34 };
const mapWidth = 1000;
const mapScaleX = mapWidth / (mapBounds.east - mapBounds.west);
const mapScaleY = mapScaleX / Math.cos(41 * Math.PI / 180);
const mapHeight = Math.round((mapBounds.north - mapBounds.south) * mapScaleY);

function mapPoint([lat, lon]) {
  return [((lon - mapBounds.west) * mapScaleX).toFixed(1), ((mapBounds.north - lat) * mapScaleY).toFixed(1)];
}

function mapPath(points, close = false) {
  const coords = points.map(mapPoint);
  let d = `M${coords[0].join(" ")}`;
  for (let i = 1; i < coords.length; i++) {
    const [x0, y0] = coords[i - 1].map(Number);
    const [x1, y1] = coords[i].map(Number);
    d += ` Q${x0} ${y0} ${((x0 + x1) / 2).toFixed(1)} ${((y0 + y1) / 2).toFixed(1)}`;
  }
  d += ` T${coords.at(-1).join(" ")}`;
  return close ? d + "Z" : d;
}

const mapCities = {
  samarkand: ["Самарканд", [39.65, 66.96]], bukhara: ["Бухара", [39.77, 64.42]], panjikent: ["Пенджикент", [39.49, 67.61], "below"],
  kesh: ["Кеш", [39.05, 66.83], "below"], nasaf: ["Насаф (Карши)", [38.86, 65.8], "below"], chach: ["Чач (Ташкент)", [41.3, 69.24]],
  khujand: ["Ходжент", [40.28, 69.62], "below"], merv: ["Мерв", [37.66, 62.19]], nishapur: ["Нишапур", [36.21, 58.8]],
  herat: ["Герат", [34.35, 62.2]], balkh: ["Балх", [36.76, 66.9]], termez: ["Термез", [37.22, 67.28], "below"],
  urgench: ["Ургенч", [42.33, 59.15]], otrar: ["Отрар", [42.85, 68.3]], talas: ["Талас", [42.9, 71.37]],
  suyab: ["Суяб", [42.8, 75.2]], yangikent: ["Янгикент", [45.6, 62.1]]
};

const mapRegions = {
  sogd: ["Согд", [40.15, 66.2]], maverannahr: ["Мавераннахр", [40.75, 65.4]], khorasan: ["Хорасан", [36.9, 60.4]],
  khorezm: ["Хорезм", [41.6, 60.6]], semirechye: ["Семиречье", [44.1, 75.6]], fergana: ["Фергана", [40.75, 71.9]],
  moghulistan: ["Моголистан", [44.6, 74.2]]
};

const mapArrows = {
  china: ["В Китай", [42.2, 75.6], [41.2, 77.8]], west: ["В Иран и Багдад", [36.6, 57.6], [35.6, 55.4]],
  volga: ["На Волгу и в Скандинавию", [45.8, 58.6], [47.3, 56.2]], maragha: ["В Марагу", [37.2, 57.8], [36.3, 55.3]],
  horde: ["В Золотую Орду", [45.4, 63.4], [47.3, 61.2]], east: ["В Моголистан", [42.4, 73.0], [43.6, 76.6]]
};

const mapRivers = [
  ["Амударья", [[37.5, 70.4], [37.2, 68.9], [37.2, 67.3], [37.6, 66.0], [37.9, 65.2], [38.6, 64.3], [39.1, 63.6], [40.0, 62.4], [41.0, 61.4], [41.6, 60.6], [42.4, 59.9], [43.3, 59.3], [43.9, 59.0]]],
  ["Сырдарья", [[40.9, 72.6], [40.9, 71.6], [40.5, 70.6], [40.28, 69.62], [40.85, 68.75], [41.6, 68.4], [42.4, 68.4], [42.85, 68.3], [43.3, 68.0], [44.2, 66.9], [44.85, 65.5], [45.5, 63.8], [45.7, 62.4], [46.0, 61.6]]],
  ["Зеравшан", [[39.45, 68.3], [39.5, 67.6], [39.65, 66.96], [39.85, 66.0], [39.8, 65.2], [39.6, 64.3]]],
  ["Кашкадарья", [[39.1, 67.3], [39.05, 66.83], [38.86, 65.8], [38.95, 65.0]]],
  ["Талас", [[42.4, 72.7], [42.9, 71.37], [43.7, 70.4]]],
  ["Чу", [[42.6, 76.4], [42.8, 75.2], [43.2, 74.2], [44.0, 72.8]]],
  ["Мургаб", [[35.6, 63.5], [36.6, 62.6], [37.66, 62.19], [38.2, 61.9]]]
];

const mapLakes = [
  ["Аральское море", [[46.7, 59.6], [46.5, 61.2], [45.8, 61.8], [44.9, 61.7], [44.0, 61.0], [43.5, 59.9], [43.9, 58.7], [44.7, 58.3], [45.6, 58.6], [46.3, 58.9]], [45.1, 60.1]],
  ["Иссык-Куль", [[42.62, 76.2], [42.78, 77.3], [42.62, 78.3], [42.22, 78.1], [42.18, 76.9]], [42.45, 77.3]]
];

const mapMountains = [
  [[41.5, 70.0], [42.2, 71.5], [42.5, 73.5], [42.2, 75.5], [41.9, 77.5]],
  [[39.6, 69.0], [39.5, 71.0], [39.6, 73.0], [38.8, 74.8]],
  [[39.25, 67.4], [39.15, 68.8], [39.05, 70.3]],
  [[35.4, 67.6], [35.8, 69.6], [36.4, 71.4]],
  [[38.3, 56.0], [37.6, 58.0], [36.8, 60.0]],
  [[40.6, 72.4], [41.4, 73.2], [42.0, 74.2]]
];

const mapDeserts = [["Кызылкум", [42.1, 64.0]], ["Каракум", [39.3, 60.0]], ["Степи Дешт-и-Кипчак", [46.8, 67.0]]];

function regionMap({ focus = [], route = [], regions = [], arrows = [] } = {}, selectedCity) {
  const focused = new Set(focus);
  const ridge = points => {
    const path = mapPath(points);
    return `<path class="map-ridge" d="${path}"/><path class="map-ridge-hatch" d="${path}"/>`;
  };
  const routeLine = route.length > 1 ? `<path class="map-route" d="${route.map((id, i) => `${i ? "L" : "M"}${mapPoint(mapCities[id][1]).join(" ")}`).join(" ")}" pathLength="1"/>` : "";
  // Приближение к городам урока: рамка вокруг выделенных точек с запасом, пропорции 4:3.
  const pts = [...focus, ...route].map(id => mapPoint(mapCities[id][1]).map(Number));
  let view = [0, 0, mapWidth, mapHeight];
  if (pts.length) {
    const xs = pts.map(p => p[0]);
    const ys = pts.map(p => p[1]);
    const cx = (Math.min(...xs) + Math.max(...xs)) / 2;
    const cy = (Math.min(...ys) + Math.max(...ys)) / 2;
    let w = Math.max(470, (Math.max(...xs) - Math.min(...xs)) * 1.7, (Math.max(...ys) - Math.min(...ys)) * 1.7 * 4 / 3);
    w = Math.min(w, mapWidth);
    const h = Math.min(w * 3 / 4, mapHeight);
    const x = Math.max(0, Math.min(mapWidth - w, cx - w / 2));
    const y = Math.max(0, Math.min(mapHeight - h, cy - h / 2));
    view = [x, y, w, h].map(v => Math.round(v));
  }
  const k = (view[2] / mapWidth).toFixed(3);
  return `<svg class="region-map" viewBox="${view.join(" ")}" style="--k:${k}" role="group" aria-label="Схематическая карта Средней Азии">
    <defs>
      <radialGradient id="map-paper" cx="50%" cy="45%" r="75%"><stop offset="0" stop-color="#f1e5c8"/><stop offset=".7" stop-color="#ddc99f"/><stop offset="1" stop-color="#b99f70"/></radialGradient>
      <marker id="map-head" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="#8a2f1c"/></marker>
      <marker id="map-head-soft" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="#5a4a33"/></marker>
    </defs>
    <rect width="${mapWidth}" height="${mapHeight}" fill="url(#map-paper)"/><rect x="${view[0]}" y="${view[1]}" width="${view[2]}" height="${view[3]}" fill="url(#map-paper)"/>
    ${mapDeserts.map(([name, at]) => `<text class="map-desert" x="${mapPoint(at)[0]}" y="${mapPoint(at)[1]}">${name}</text>`).join("")}
    ${mapMountains.map(ridge).join("")}
    ${mapLakes.map(([name, points, at]) => `<path class="map-lake" d="${mapPath(points, true)}"/><text class="map-water" x="${mapPoint(at)[0]}" y="${mapPoint(at)[1]}">${name}</text>`).join("")}
    ${mapRivers.map(([name, points]) => `<path class="map-river" d="${mapPath(points)}"><title>${name}</title></path>`).join("")}
    <text class="map-water" x="${mapPoint([38.2, 64.0])[0]}" y="${mapPoint([38.2, 64.0])[1]}" transform="rotate(-38 ${mapPoint([38.2, 64.0]).join(" ")})">Амударья</text>
    <text class="map-water" x="${mapPoint([44.0, 66.4])[0]}" y="${mapPoint([44.0, 66.4])[1]}" transform="rotate(-32 ${mapPoint([44.0, 66.4]).join(" ")})">Сырдарья</text>
    ${Object.entries(mapRegions).map(([id, [name, at]]) => `<text class="map-region${regions.includes(id) ? " on" : ""}" x="${mapPoint(at)[0]}" y="${mapPoint(at)[1]}">${name}</text>`).join("")}
    ${arrows.map(id => {
      const [name, from, to] = mapArrows[id];
      const [x0, y0] = mapPoint(from);
      const [x1, y1] = mapPoint(to);
      return `<path class="map-arrow" d="M${x0} ${y0} L${x1} ${y1}" marker-end="url(#map-head-soft)"/><text class="map-arrow-label" x="${x0}" y="${Number(y0) - 10 * k}">${name}</text>`;
    }).join("")}
    ${routeLine.replace('class="map-route"', 'class="map-route" marker-end="url(#map-head)"')}
    ${Object.entries(mapCities).map(([id, [name, at, place]]) => {
      const [x, y] = mapPoint(at);
      const on = focused.has(id);
      if (!on && focus.length && !["samarkand", "bukhara"].includes(id)) return "";
      const picked = id === selectedCity;
      return `<g class="map-city${on ? " on" : ""}${picked ? " picked" : ""}" data-city="${id}" tabindex="0" role="button" aria-label="${name}" aria-pressed="${picked}">
        ${on ? `<circle class="map-pulse" cx="${x}" cy="${y}" r="${(9 * k).toFixed(1)}"/>` : ""}<circle class="map-dot" cx="${x}" cy="${y}" r="${((on ? 7 : 4) * k).toFixed(1)}"/>
        <text x="${x}" y="${place === "below" ? Number(y) + 30 * k : Number(y) - 15 * k}">${name}</text></g>`;
    }).join("")}
    
  </svg>`;
}
