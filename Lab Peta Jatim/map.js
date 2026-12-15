// Peta SVG lokal. Proyeksi silinder sederhana dengan lintang acuan 7,5° LS.
function createMap({ show, tip, boundaries, roads, highlight, onView, maxZoom = 9 }) {
  const $ = (id) => document.getElementById(id);
  const map = $('map'),
    box = $('canvas'),
    popup = $('mapTip');
  const rad = Math.cos((7.5 * Math.PI) / 180);
  const x = (lon) => (lon - 112.75) * rad * 200;
  const y = (lat) => (-lat - 7.74) * 200;
  const path = (points) =>
    'M' + points.map(([a, b]) => x(a).toFixed(2) + ',' + y(b).toFixed(2)).join('L') + 'Z';
  const areas = boundaries.features
    .map(({ geometry, properties }) => {
      const id = properties['Kode Kabupaten'].replace('.', '');
      const polygons = geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates;
      return { id, d: polygons.flat().map(path).join('') };
    })
    .sort((a, b) => a.id.localeCompare(b.id));
  let byId = {},
    split = false,
    percent = Number($('split')?.value ?? 50);
  const roadPath = roads.features
    .flatMap((f) => f.geometry.coordinates)
    .map((points) => path(points).slice(0, -1))
    .join('');

  let width = 0,
    height = 0,
    base = 1,
    zoom = 1,
    dx = 0,
    dy = 0;
  let focused = null,
    dragging = false;

  const land = window.coast.map(path).join('');
  const lines = Array.from(
    { length: 19 },
    (_, i) => 'M' + x(104 + i) + ' -1000v2000M-2000 ' + y(-i) + 'h4000'
  ).join('');
  map.innerHTML = `
    <defs>
      <pattern id="unknown" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(40)">
        <rect width="7" height="7" fill="#e0e5e5"/><rect width="2" height="7" fill="#becbce"/>
      </pattern>
      <clipPath id="rightClip"><rect id="cut" x="0" width="0" height="100%"/></clipPath>
    </defs>
    <g id="world">
      <g class="geography">
        <path d="${lines}" stroke="#9dbfcf" stroke-width="0.8" vector-effect="non-scaling-stroke" opacity=".24" fill="none" stroke-dasharray="3 5"/>
        <path d="${land}" stroke="#c7d6d9" stroke-width="1" fill="#eef1ee" vector-effect="non-scaling-stroke"/>
      </g>
      <g id="regions" fill-rule="evenodd">${areas.map(({ id, d }) => `<path class="region" id="area${id}" d="${d}" data-id="${id}" role="button" tabindex="0"/>`).join('')}</g>
    </g>
    <g id="overlay" clip-path="url(#rightClip)" pointer-events="none">
      <g id="second" fill-rule="evenodd">${areas.map(({ id, d }) => `<path class="region" id="compare${id}" d="${d}"/>`).join('')}</g>
    </g>
    <g id="outlines" pointer-events="none">
      <g id="roads" stroke-linecap="round" stroke-linejoin="round" fill="none">
        <path stroke="#fffefa" stroke-width="3.1" vector-effect="non-scaling-stroke" d="${roadPath}"/>
        <path stroke="#413848" stroke-width="1.35" vector-effect="non-scaling-stroke" d="${roadPath}"/>
      </g>
      <path id="trace" />
    </g>
    <g id="labels" aria-hidden="true"></g>`;
  const world = $('world');
  // Label yang berdekatan muncul bertahap saat skala bertambah.
  // Titik kota menandai wilayah administrasi.
  const anchors = [
    [78, 112.747, 7.268, 0, 'Surabaya', 1],
    [73, 112.63, 7.985, 0, 'Malang', 1],
    [77, 111.527, 7.63, 0, 'Madiun', 1],
    [9, 113.68, 8.23, 0],
    [29, 113.895, 7.0, 0],
    [23, 111.91, 6.931, 0],
    [10, 114.244, 8.29, 0],
    [71, 112.02, 7.818, 113, 'Kediri', 1],
    [1, 111.15, 8.109, 117],
    [26, 112.925, 7.045, 116],
    [22, 111.773, 7.22, 120],
    [13, 113.28, 7.897, 139],
    [12, 114.15, 7.79, 135],
    [15, 112.671, 7.48, 141],
    [2, 111.52, 7.96, 150],
    [5, 112.205, 8.242, 157],
    [21, 111.375, 7.402, 165],
    [8, 113.129, 8.183, 175],
    [24, 112.289, 7.126, 198],
    [17, 112.259, 7.557, 198],
    [11, 113.89, 7.983, 205],
    [14, 112.839, 7.806, 211],
    [27, 113.237, 7.054, 209],
    [7, 112.657, 8.24, 218, 'Kab. Malang'],
    [18, 111.936, 7.586, 214],
    [28, 113.5, 7.065, 235],
    [3, 111.627, 8.227, 244],
    [4, 111.899, 8.137, 245],
    [25, 112.506, 7.089, 261],
    [79, 112.53, 7.849, 265, 'Batu', 1],
    [75, 112.909, 7.654, 245, 'Kota Pasuruan', 1],
    [76, 112.439, 7.47, 289, 'Kota Mojokerto', 1],
    [74, 113.209, 7.776, 301, 'Kota Probolinggo', 1],
    [20, 111.323, 7.67, 259],
    [72, 112.167, 8.109, 305, 'Kota Blitar', 1],
    [16, 112.515, 7.662, 339],
    [6, 112.177, 7.83, 347],
    [19, 111.73, 7.598, 360],
    [29, 115.355, 6.92, 115, 'Kangean'],
    [25, 112.659, 5.79, 110, 'Bawean'],
  ];
  const captions = [
    [112.64, 6.724, 'LAUT JAWA', 'sea'],
    [112.15, 8.671, 'SAMUDRA HINDIA', 'sea'],
    [113.685, 7.453, 'SELAT MADURA', 'sea'],
    [110.76, 7.535, 'JAWA TENGAH', 'other'],
    [115.11, 8.41, 'BALI', 'other'],
  ];
  function drawLabels(s, cx, cy) {
    const small = s < 136,
      occupied = [];
    function label(lon, lat, txt, cls, dot = false, dark = false, size = 11) {
      const xx = (x(lon) * s) / 200 + cx,
        yy = (y(-lat) * s) / 200 + cy;
      if (xx < -55 || xx > width + 55 || yy < -20 || yy > height + 20) return '';
      const tw = txt.length * (cls === 'map-label' ? size * 0.56 : size * 0.83);
      const ty = yy - (dot ? 13 : 0);
      if (
        xx - tw / 2 < 4 ||
        xx + tw / 2 > width - 4 ||
        ty < 6 ||
        ty > height - 6 ||
        (xx + tw / 2 > width - 55 && ty > height - 129) ||
        (ty < 49 && (xx - tw / 2 < 155 || (split && xx + tw / 2 > width - 155)))
      )
        return '';
      if (occupied.some(([a, b, w]) => Math.abs(xx - a) < (tw + w) / 2 + 6 && Math.abs(ty - b) < size + 6))
        return '';
      occupied.push([xx, ty, tw]);
      const color = dark ? '#ffffff' : '#153e41';
      const edge = dark ? '#145c59ad' : '#ffffffc4';
      return (
        (dot
          ? `<circle cx="${xx}" cy="${yy}" r="${small ? 2.6 : 3.3}" fill="#183949" stroke="#fff" stroke-width="1.7"/>`
          : '') +
        `<text class="${cls}" x="${xx}" y="${ty + size * 0.34}" text-anchor="middle" font-size="${size}" fill="${color}" stroke="${cls === 'map-label' ? edge : 'none'}" stroke-width="2.5">${txt}</text>`
      );
    }
    let out = '';
    {
      for (const [num, lon, lat, min, custom, dot] of anchors) {
        const row = byId[String(3500 + num)];
        if (s < min) continue;
        if (!row) continue;

        const name =
          s > 365 && !dot && [5, 6, 13, 14, 16, 19].includes(num) ? row.name : custom || row.mapName;
        out += label(lon, lat, name, 'map-label', dot, false, small ? 9.6 : s < 184 ? 10.8 : 11.8);
      }
      for (const [lon, lat, txt, cls] of captions) {
        if (s < 130 && (txt === 'SELAT MADURA' || cls === 'other')) continue;
        out += label(lon, lat, txt, cls, false, false, small ? 8 : Math.min(11.5, s * 0.058));
      }
    }
    $('labels').innerHTML = out;
  }
  const limit = (v, low, high) => Math.max(low, Math.min(v, high));
  function draw() {
    const s = base * zoom;
    dx = limit(dx, -3.52 * s, 2.05 * s);
    dy = limit(dy, -1.28 * s, 2.82 * s);
    const cx = width / 2 + dx,
      cy = height / 2 + dy;
    const transform = `translate(${cx} ${cy}) scale(${s / 200})`;
    for (const g of [world, $('second'), $('outlines')]) g.setAttribute('transform', transform);
    divide(percent);
    drawLabels(s, cx, cy);
    const km = [100, 50, 25, 10, 5, 2, 1].find((k) => (k * s) / 111.2 <= 90) || 1;
    $('scale').style.width = (km * s) / 111.2 + 'px';
    $('scale').innerHTML = '<span>' + km + ' km</span>';
    $('zoomIn').disabled = zoom >= maxZoom;
    $('zoomOut').disabled = zoom <= 0.5;
    onView?.({
      width, height, zoom,
      project: (lon, lat) => [cx + x(lon) * s / 200, cy + y(lat) * s / 200],
    });
  }
  function resize() {
    width = box.clientWidth;
    height = box.clientHeight;
    if (!width || !height) return;
    const next = Math.min(width / 4.12, height / 2.296);
    dx *= next / base;
    dy *= next / base;
    base = next;
    draw();
  }
  function focus(id) {
    if (!id) {
      $('trace').removeAttribute('d');
      popup.hidden = true;
    }
    if (focused === id) return;
    if (focused) $('area' + focused).classList.remove('hot');
    focused = id;
    highlight(id);
    if (!id) return;
    const node = $('area' + id);
    node.classList.add('hot');
    $('trace').setAttribute('d', node.getAttribute('d'));
  }
  function tooltip(id, xx, yy) {
    if (!id) {
      focus(null);
      return;
    }
    if (focused !== id || popup.hidden) popup.innerHTML = tip(byId[id]);
    focus(id);
    popup.hidden = false;
    popup.style.left = limit(xx - popup.offsetWidth / 2, 5, width - popup.offsetWidth - 5) + 'px';
    popup.style.top = (yy > popup.offsetHeight + 20 ? yy - popup.offsetHeight - 14 : yy + 17) + 'px';
  }
  function divide(value) {
    if (!$('split')) return;
    percent = Number(value);
    $('cut').setAttribute('x', (width * percent) / 100);
    $('cut').setAttribute('width', (width * (100 - percent)) / 100);
    $('division').style.left = percent + '%';
    $('split').value = percent;
    $('split').setAttribute('aria-valuetext', percent + '% sampah, ' + (100 - percent) + '% kualitas air');
  }
  if ($('split')) {
    $('split').oninput = (e) => divide(e.target.value);
    // Satu pegangan menerima sentuhan dan penunjuk. Input native menangani papan ketik.
    const grip = $('division');
    grip.onpointerdown = (e) => {
      if (e.button !== 0) return;
      e.preventDefault();
      focus(null);
      grip.setPointerCapture(e.pointerId);
    };
    grip.onpointermove = (e) => {
      if (!grip.hasPointerCapture(e.pointerId)) return;
      divide(limit(Math.round((point(e)[0] * 100) / width), 0, 100));
    };
  }
  function paint(rows, left, right, showRoads) {
    byId = Object.fromEntries(rows.map((r) => [r.id, r]));

    split = Boolean(right);
    $('roads').style.display = showRoads ? '' : 'none';
    $('overlay').style.display = split ? '' : 'none';
    if ($('split')) $('division').hidden = $('split').hidden = !split;
    focus(null);
    for (const r of rows) {
      for (const [prefix, m] of [
        ['area', left],
        ['compare', right],
      ]) {
        if (!m) continue;
        const el = $(prefix + r.id);
        const n = r[m.key];
        el.setAttribute(
          'fill',
          n == null ? 'url(#unknown)' : m.colors[m.cuts.filter((t) => n >= t).length]
        );
        if (prefix === 'area')
          el.setAttribute(
            'aria-label',
            r.name +
              ', ' +
              [left, right]
                .filter(Boolean)
                .map((col) => col.label + ' ' + col.format(r[col.key]))
                .join(', ')
          );
      }
    }
    draw();
  }
  function home() {
    zoom = 1;
    dx = dy = 0;
    focus(null);
    resize();
  }
  function scale(factor, px = 0, py = 0) {
    focus(null);
    const old = zoom;
    zoom = limit(zoom * factor, 0.5, maxZoom);
    dx = px + ((dx - px) * zoom) / old;
    dy = py + ((dy - py) * zoom) / old;
    draw();
  }
  $('homeMap').onclick = home;
  $('zoomIn').onclick = () => scale(1.42);
  $('zoomOut').onclick = () => scale(1 / 1.42);
  function point(e) {
    const rect = box.getBoundingClientRect();
    return [e.clientX - rect.left, e.clientY - rect.top];
  }
  map.addEventListener(
    'wheel',
    (e) => {
      if (!e.ctrlKey && !e.metaKey && !$('mapPanel').classList.contains('expanded')) return;
      e.preventDefault();
      const [a, b] = point(e);
      scale(Math.exp(-e.deltaY * 0.005), a - width / 2, b - height / 2);
    },
    { passive: false }
  );
  const touches = new Map();
  let start;
  const distance = () => {
    const [p, q] = touches.values();
    return Math.hypot(p[0] - q[0], p[1] - q[1]);
  };
  map.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    focus(null);
    touches.set(e.pointerId, point(e));
    start = { id: e.target.dataset.id, pos: point(e) };
    dragging = touches.size > 1;
    map.setPointerCapture(e.pointerId);
  });
  map.addEventListener('pointermove', (e) => {
    const [a, b] = point(e),
      prev = touches.get(e.pointerId);
    if (!prev) {
      if (e.pointerType === 'mouse') tooltip(e.target.dataset.id, a, b);
      return;
    }
    const dist = touches.size === 2 ? distance() : 0;
    if (dist > 0) {
      touches.set(e.pointerId, [a, b]);
      const [p, q] = touches.values();
      scale(distance() / dist, (p[0] + q[0] - width) / 2, (p[1] + q[1] - height) / 2);
      return;
    }
    if (!dragging && Math.hypot(a - start.pos[0], b - start.pos[1]) < 5) return;
    dragging = true;
    map.classList.add('dragging');
    dx += a - prev[0];
    dy += b - prev[1];
    touches.set(e.pointerId, [a, b]);
    draw();
  });
  function release(e) {
    if (!touches.delete(e.pointerId)) return;
    if (!dragging && e.type === 'pointerup' && start.id) show(start.id);
    if (!touches.size) {
      dragging = false;
      map.classList.remove('dragging');
    }
  }
  map.addEventListener('pointerup', release);
  map.addEventListener('pointercancel', release);
  map.addEventListener('pointerleave', () => focus(null));
  map.addEventListener('focusin', (e) => {
    const id = e.target.dataset.id;
    if (!id || touches.size || !e.target.matches(':focus-visible')) return;
    const [, a, b] = anchors.find(([n]) => 3500 + n == id);
    let xx = (x(a) * base * zoom) / 200 + width / 2 + dx,
      yy = (y(-b) * base * zoom) / 200 + height / 2 + dy;
    if (xx < 0 || xx > width || yy < 0 || yy > height) {
      dx += width / 2 - xx;
      dy += height / 2 - yy;
      draw();
      xx = width / 2;
      yy = height / 2;
    }
    tooltip(id, xx, yy);
  });
  map.addEventListener('focusout', () => focus(null));
  map.addEventListener('keydown', (e) => {
    if ([' ', 'Enter'].includes(e.key) && e.target.dataset.id) {
      e.preventDefault();
      show(e.target.dataset.id);
    }
    if (e.key === 'Escape') focus(null);
  });
  const observer = new ResizeObserver(resize);
  observer.observe(box);
  function destroy() {
    observer.disconnect();
    map.replaceWith(map.cloneNode(false));
  }
  function locate(id) {
    const [, lon, lat] = anchors.find(([n]) => String(3500 + n) === id);
    centerOn(lon, -lat, limit((id.startsWith('357') ? 750 : 420) / base, 1.6, 8));
    focus(id);
  }
  function centerOn(lon, lat, level) {
    focus(null);
    zoom = limit(level, 0.5, maxZoom);
    dx = (-x(lon) * base * zoom) / 200;
    dy = (-y(lat) * base * zoom) / 200;
    draw();
  }
  return {
    paint,
    centerOn,
    locate,
    divide,
    focus,
    home,
    resize,
    destroy,
  };
}
