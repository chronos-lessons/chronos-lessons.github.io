// Карта для уроков всемирной истории. Суша и реки — Natural Earth (общественное достояние), см. world-land.js.
// Описание карты в уроке: { box: [запад, юг, восток, север], places: { id: [название, широта, долгота, подсказка, "below"] },
//   focus: [id…], routes: [[id…]], regions: [[название, широта, долгота]], seas: [[название, широта, долгота]], rivers: { ключ: [название, широта, долгота] } }

function worldMap(map, selectedCity) {
  const [west, south, east, north] = map.box;
  const width = 1000;
  const kx = width / (east - west);
  const mid = (south + north) / 2;
  const ky = kx / Math.cos(mid * Math.PI / 180);
  const height = Math.round((north - south) * ky);
  const pt = (lon, lat) => [((lon - west) * kx).toFixed(1), ((north - lat) * ky).toFixed(1)];
  const focused = new Set(map.focus ?? []);

  // Кольца суши: показываем только те, что попадают в рамку карты (с запасом).
  const margin = 4;
  const visible = rings => rings.some(([lon, lat]) => lon > west - margin && lon < east + margin && lat > south - margin && lat < north + margin);
  const ringPath = ring => `M${ring.map(([lon, lat]) => pt(lon, lat).join(" ")).join("L")}Z`;
  const shapes = list => list.filter(poly => visible(poly[0])).map(poly => poly.map(ringPath).join("")).join("");
  const land = shapes(worldLand.land);
  const lakes = shapes(worldLand.lakes);
  const rivers = worldLand.rivers.filter(([, line]) => line.some(([lon, lat]) => lon > west - 1 && lon < east + 1 && lat > south - 1 && lat < north + 1))
    .map(([, line]) => `<path class="map-river" d="M${line.map(([lon, lat]) => pt(lon, lat).join(" ")).join("L")}"/>`).join("");
  const route = ids => `<path class="map-route" marker-end="url(#wmap-head)" d="${ids.map((id, i) => {
    const [, lat, lon] = map.places[id];
    return `${i ? "L" : "M"}${pt(lon, lat).join(" ")}`;
  }).join(" ")}"/>`;
  const font = Math.max(15, Math.min(24, width / (east - west) * 1.1 + 9));

  return `<svg class="region-map world-map" viewBox="0 0 ${width} ${height}" style="--k:1" role="group" aria-label="Карта">
    <defs><marker id="wmap-head" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="#8a2f1c"/></marker><clipPath id="wmap-frame"><rect width="${width}" height="${height}"/></clipPath></defs>
    <rect width="${width}" height="${height}" fill="#c9d2cc"/>
    <g clip-path="url(#wmap-frame)">
      <path d="${land}" fill="#efe3c6" fill-rule="evenodd" stroke="#8a7650" stroke-width="1.2" stroke-linejoin="round"/>
      <path d="${lakes}" fill="#c9d2cc" fill-rule="evenodd" stroke="#6f8791" stroke-width="1"/>
      ${rivers}
    </g>
    ${(map.seas ?? []).map(([name, lat, lon]) => `<text class="map-water" x="${pt(lon, lat)[0]}" y="${pt(lon, lat)[1]}" style="font-size:${font}px">${name}</text>`).join("")}
    ${Object.values(map.rivers ?? {}).map(([name, lat, lon, angle = 0]) => `<text class="map-water" x="${pt(lon, lat)[0]}" y="${pt(lon, lat)[1]}" style="font-size:${font * .85}px" transform="rotate(${angle} ${pt(lon, lat).join(" ")})">${name}</text>`).join("")}
    ${(map.regions ?? []).map(([name, lat, lon]) => `<text class="map-region on" x="${pt(lon, lat)[0]}" y="${pt(lon, lat)[1]}" style="font-size:${font * .95}px">${name}</text>`).join("")}
    ${(map.routes ?? []).map(route).join("")}
    ${Object.entries(map.places ?? {}).map(([id, [name, lat, lon, , side]]) => {
      const [x, y] = pt(lon, lat);
      const on = focused.size === 0 || focused.has(id);
      const picked = id === selectedCity;
      return `<g class="map-city${on ? " on" : ""}${picked ? " picked" : ""}" data-city="${id}" tabindex="0" role="button" aria-label="${name}" aria-pressed="${picked}">
        ${on ? `<circle class="map-pulse" cx="${x}" cy="${y}" r="9"/>` : ""}<circle class="map-dot" cx="${x}" cy="${y}" r="${on ? 7 : 4}"/>
        <text x="${x}" y="${side === "below" ? Number(y) + font * 1.5 : Number(y) - 13}" style="font-size:${font}px">${name}</text></g>`;
    }).join("")}
  </svg>`;
}
