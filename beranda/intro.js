(() => {
  'use strict';
  const $ = (selector) => document.querySelector(selector);
  const all = (selector) => Array.from(document.querySelectorAll(selector));
  for (const node of all('[data-icon]')) node.outerHTML = icon(node.dataset.icon, node.dataset.size);
  const counts = renderSourceCatalog($('#sources .src-list'));
  $('#totalThemes').textContent = all('.cards .card').length;
  $('#totalTables').textContent = counts.tables;
  $('#totalLayers').textContent = counts.layers;

  document.addEventListener('click', (event) => {
    const link = event.target.closest('[data-open]');
    if (!link) return;
    $('dialog[open]')?.close();
    document.getElementById(link.dataset.open).showModal();
  });
  for (const dialog of all('dialog')) {
    dialog.querySelector('.src-close').onclick = () => dialog.close();
    dialog.onclick = (event) => {
      if (event.target !== dialog) return;
      const box = dialog.getBoundingClientRect();
      if (
        event.clientX < box.left ||
        event.clientX > box.right ||
        event.clientY < box.top ||
        event.clientY > box.bottom
      )
        dialog.close();
    };
  }

  const { attachNames, fmt, attributes } = petaUI;
  const work = attachNames(kerja.build(kerja.raw), batas.local);
  const index = (rows, value) => new Map(rows.map((r) => [r.id, value(r)]));
  const metrics = {
    ratio: {
      label: 'Lowongan per 100 pencari',
      values: index(work, (r) => (r.seekers ? Math.round((1000 * r.jobs) / r.seekers) / 10 : null)),
      format: (v) => fmt(v, 1),
      cuts: [25, 50, 75, 100],
      colors: ['#96cff9', '#60adeb', '#348bd6', '#1663b6', '#103d88'],
      land: '#d0e2f4',
      grid: '#4485aa23',
    },
    waste: {
      label: 'Sampah terkelola · 2024',
      values: index(
        hijau.build(hijau.raw).filter((r) => r.year === 2024),
        (r) => r.waste,
      ),
      format: attributes.shown.format,
      cuts: attributes.shown.cuts,
      colors: ['#a5de94', '#64c47d', '#2ca56a', '#0b835b', '#05543e'],
      land: '#c8e5cf',
      grid: '#4b957328',
    },
    damaged: {
      label: 'Jalan rusak · Sem. II 2025',
      values: index(siaga.build(siaga.raw), (r) => r.damaged),
      format: attributes.damaged.format,
      cuts: attributes.damaged.cuts,
      colors: ['#ffca80', '#ffae55', '#fb8c39', '#e85d28', '#b73b1b'],
      land: '#f6debf',
      grid: '#b9834d27',
    },
    per100k: {
      label: 'Puskesmas per 100.000 jiwa',
      values: index(window.sehat.build(window.sehat.raw), (r) => r.per100k),
      format: (v) => fmt(v, 2),
      cuts: petaUI.health.per100k.cuts,
      colors: ['#d6c1f4', '#bf97e5', '#996cd3', '#7349b3', '#4e2889'],
      land: '#dfd4ef',
      grid: '#7f5caa24',
    },
    perTeacher: {
      ...window.cerdas.metrics('SMK').perTeacher,
      label: 'Siswa SMK per guru',
      values: index(window.cerdas.build(window.cerdas.raw, 'SMK', 'Semua'), (r) => r.perTeacher),
      land: '#f5e7be',
      grid: '#ac863b24',
    },
  };

  // Peta kecil memakai proyeksi yang sama dengan dashboard. Geometri dibuat sekali,
  // lalu dipakai bersama untuk semua tema dan saat ukuran kartu berubah.
  const rad = Math.cos((7.5 * Math.PI) / 180);
  const point = ([lon, lat]) => [(lon - 112.85) * rad, -lat - 7.72];
  function line(path, ring, close = true) {
    path.moveTo(...point(ring[0]));
    for (let i = 1; i < ring.length; i++) path.lineTo(...point(ring[i]));
    if (close) path.closePath();
  }
  const land = new Path2D(),
    network = new Path2D();
  for (const ring of coast) line(land, ring);
  for (const f of roads.features) for (const ring of f.geometry.coordinates) line(network, ring, false);
  const areas = batas.local.features
    .map(({ geometry, properties }) => {
      const id = properties['Kode Kabupaten'].replace('.', '');
      const polygons = geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates;
      const path = new Path2D();
      for (const rings of polygons) for (const ring of rings) line(path, ring);
      return { id, path };
    })
    .sort((a, b) => a.id.localeCompare(b.id));

  // Arsiran membedakan data kosong dari nilai nol.
  const tile = document.createElement('canvas');
  tile.width = tile.height = 9;
  const hatch = tile.getContext('2d');
  hatch.fillStyle = '#f2f2eb';
  hatch.fillRect(0, 0, 9, 9);
  hatch.strokeStyle = '#aab4b5';
  hatch.lineWidth = 3;
  hatch.moveTo(-1, 1);
  hatch.lineTo(1, -1);
  hatch.moveTo(-1, 10);
  hatch.lineTo(10, -1);
  hatch.stroke();

  const region = $('#region');
  for (const { name, id } of work.sort((a, b) => a.name.localeCompare(b.name, 'id'))) {
    region.add(new Option(name, id));
  }
  $('#totalRegions').textContent = work.length;
  const codes = new URLSearchParams(location.search).getAll('wilayah');
  const selected = codes.length === 1 ? codes[0] : null;
  region.value = metrics.ratio.values.has(selected) ? selected : '';

  function draw(canvas) {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    const key = canvas.closest('.card').dataset.key,
      metric = metrics[key];
    const dpr = Math.max(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    const ctx = canvas.getContext('2d');
    const stripe = ctx.createPattern(tile, 'repeat');
    ctx.scale(dpr, dpr);
    // Sisakan ruang terpisah untuk label agar tidak menutupi pesisir selatan.
    const usable = canvas.nextElementSibling.offsetTop - 12;
    const scale = Math.min(w / 4.28, usable / 2.05);
    ctx.translate(w * 0.52, 14 + usable * 0.475);
    ctx.scale(scale, scale);
    ctx.lineJoin = 'round';
    ctx.fillStyle = metric.land;
    ctx.fill(land);
    ctx.lineWidth = 0.65 / scale;
    ctx.strokeStyle = metric.grid;
    ctx.beginPath();
    for (let i = -5; i <= 5; i++) {
      ctx.moveTo(i * 0.75, -3);
      ctx.lineTo(i * 0.75, 3);
      ctx.moveTo(-5, i * 0.75);
      ctx.lineTo(5, i * 0.75);
    }
    ctx.stroke();
    stripe.setTransform(new DOMMatrix().scale(0.5 / scale));
    function fill(id) {
      const value = metric.values.get(id);
      return value == null ? stripe : metric.colors[metric.cuts.filter((n) => value >= n).length];
    }
    for (const { id, path } of areas) {
      ctx.fillStyle = fill(id);
      ctx.fill(path, 'evenodd');
      ctx.strokeStyle = '#ffffffea';
      ctx.lineWidth = 0.8 / scale;
      ctx.stroke(path);
    }
    if (key === 'damaged') {
      ctx.strokeStyle = '#7d3516a1';
      ctx.lineWidth = 0.63 / scale;
      ctx.stroke(network);
    }
    const chosen = areas.find((a) => a.id === region.value);
    if (chosen) {
      ctx.fillStyle = 'rgba(255,255,255,.56)';
      ctx.fillRect(-5, -5, 10, 10);
      ctx.fillStyle = fill(chosen.id);
      ctx.fill(chosen.path, 'evenodd');
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 4 / scale;
      ctx.stroke(chosen.path);
      ctx.strokeStyle = '#102e38';
      ctx.lineWidth = 1.7 / scale;
      ctx.stroke(chosen.path);
    }
  }

  function refresh() {
    const id = region.value;
    region.closest('label').classList.toggle('active', Boolean(id));
    dashboardNav.setRegion(id);
    for (const card of all('.card')) {
      const data = metrics[card.dataset.key],
        value = data.values.get(id);
      const reading = card.querySelector('.reading');
      reading.hidden = !id;
      reading.replaceChildren();
      if (id) {
        const strong = document.createElement('strong');
        strong.textContent = value == null ? 'Data tidak tersedia' : data.format(value);
        reading.append(data.label, strong);
      }
      draw(card.querySelector('canvas'));
    }
    $('#message').textContent = id
      ? region.selectedOptions[0].text +
        '. ' +
        all('.reading')
          .map((n) => n.innerText)
          .join('. ')
      : 'Lima dashboard untuk seluruh Jawa Timur.';
  }
  region.onchange = () => {
    refresh();
    const url = new URL(location.href);
    if (region.value) url.searchParams.set('wilayah', region.value);
    else url.searchParams.delete('wilayah');
    // Browser tertentu menolak replaceState dengan perubahan query pada file lokal.
    if (location.protocol !== 'file:') history.replaceState(null, '', url);
  };
  $('.explore').addEventListener('click', () => {
    requestAnimationFrame(() => region.focus({ preventScroll: true }));
  });
  refresh();
  const observer = new ResizeObserver((entries) => entries.forEach(({ target }) => draw(target)));
  for (const canvas of all('canvas')) observer.observe(canvas);
  window.addEventListener('pageshow', (event) => {
    if (event.persisted) refresh();
  });
})();
