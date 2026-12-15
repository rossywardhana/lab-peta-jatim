'use strict';
// Kelompokkan berdasarkan jarak layar agar titik bertumpuk tetap bisa dipilih.
// Proyeksi berasal dari peta induk, baik SVG lokal maupun overlay Google.
window.createSchoolLayer = function ({ svg, onPick, label }) {
  function element(tag, attrs) {
    const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
    return node;
  }
  const layer = element('g', { class: 'school-markers' });
  let points = [],
    camera,
    active;
  function draw(view) {
    camera = view;
    if (!points.length) {
      layer.remove();
      return;
    }
    const target = svg || document.getElementById('map');
    if (layer.parentNode !== target) target.append(layer);
    const { width, height, project } = view;
    const radius = width < 500 ? 34 : 42;
    const cells = new Map();
    const groups = [];
    // Jaga posisi acuan selama pengelompokan agar pencarian sel tetap akurat.
    for (const item of points) {
      const point = project(item.lon, item.lat);
      if (!point) continue;
      const [x, y] = point;
      if (!(x >= 0 && y >= 0 && x <= width && y <= height)) continue;
      const a = Math.floor(x / radius),
        b = Math.floor(y / radius);
      let next,
        distance = radius ** 2;
      for (let i = a - 1; i <= a + 1; i++)
        for (let j = b - 1; j <= b + 1; j++) {
          for (const other of cells.get(i + ',' + j) || []) {
            const d = (x - other.x) ** 2 + (y - other.y) ** 2;
            if (d < distance) {
              distance = d;
              next = other;
            }
          }
        }
      if (!next) {
        next = { x, y, items: [], sx: 0, sy: 0 };
        const key = a + ',' + b;
        if (!cells.has(key)) cells.set(key, []);
        cells.get(key).push(next);
        groups.push(next);
      }
      next.sx += x;
      next.sy += y;
      next.items.push(item);
      if (active === item.npsn) next.active = item;
    }
    const nodes = groups
      .sort((a, b) => Number(Boolean(a.active)) - Number(Boolean(b.active)))
      .map((group) => {
        const { items, active: chosen } = group;
        const n = items.length;
        const center = (anchor, sum) => anchor + Math.min(6, Math.max(-6, sum / n - anchor));
        const x = chosen ? project(chosen.lon, chosen.lat)[0] : center(group.x, group.sx);
        const y = chosen ? project(chosen.lon, chosen.lat)[1] : center(group.y, group.sy);
        const r = n === 1 ? 7 : n > 99 ? 17 : n > 9 ? 15 : 13;
        const text =
          n === 1
            ? items[0].name + ' · ' + (label?.(items[0].id) || items[0].district)
            : n + ' lokasi sekolah';
        const g = element('g', {
          transform: 'translate(' + x + ' ' + y + ')',
          class: 'school-marker',
          role: 'button',
          'aria-label': text,
          tabindex: '0',
          'data-count': n,
        });
        const desc = element('title', {});
        desc.textContent = text;
        g.append(desc);
        if (chosen)
          g.append(
            element('circle', { r: r + 5, fill: '#fff5ca', stroke: '#784700', 'stroke-width': 2 }),
          );
        g.append(
          element('circle', {
            r,
            stroke: '#fff',
            'stroke-width': 2,
            fill: n > 1 ? '#174958' : items[0].status === 'Negeri' ? '#087c62' : '#a4570e',
          }),
        );
        if (n > 1) {
          const txt = element('text', {
            y: 4,
            'font-size': 11,
            'font-weight': 760,
            fill: '#fff',
            'text-anchor': 'middle',
            'pointer-events': 'none',
          });
          txt.textContent = n;
          g.append(txt);
        }
        g.addEventListener('pointerdown', (event) => event.stopPropagation());
        g.addEventListener('click', (event) => {
          event.stopPropagation();
          onPick(items);
        });
        g.addEventListener('keydown', (event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            event.stopPropagation();
            onPick(items);
          }
        });
        return g;
      });
    layer.replaceChildren(...nodes);
  }
  return {
    draw,
    set(data, selected) {
      points = data;
      active = selected;
      if (camera) draw(camera);
    },
    destroy() {
      points = [];
      camera = null;
      layer.remove();
      layer.replaceChildren();
    },
  };
};
