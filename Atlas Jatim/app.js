(() => {
  'use strict';
  const { ATLAS } = window;
  const local = { rows: ATLAS.rows, raw: ATLAS.raw, boundaries: ATLAS.boundaries };
  const rows = ATLAS.rows.map((r) => ({ ...r }));
  let gender = '',
    synced = '',
    view;
  const genders = { '': 'Semua gender', M: 'Laki-laki', F: 'Perempuan' };
  const $ = (id) => document.getElementById(id);
  const all = (s) => Array.from(document.querySelectorAll(s));
  const num = (n, dp = 0) =>
    n.toLocaleString('id-ID', { minimumFractionDigits: dp, maximumFractionDigits: dp });
  const sum = (key) => rows.reduce((t, r) => t + r[key], 0);
  const find = (id) => rows.find((r) => r.id === id);
  const rank = (r, k, dir = 1) => 1 + rows.filter((v) => dir * (v[k] - r[k]) > 0).length;
  const options = (id) =>
    [...rows]
      .sort((a, b) => a.name.localeCompare(b.name, 'id'))
      .map((r) => `<option value="${r.id}" ${r.id === id ? 'selected' : ''}>${r.name}</option>`)
      .join('');
  const title = {
    ratio: 'Lowongan per 100 pencari',
    jobs: 'Lowongan kerja',
    seekers: 'Pencari kerja',
    placed: 'Penempatan',
  };
  const unit = {
    ratio: 'lowongan per 100 pencari',
    jobs: 'lowongan',
    seekers: 'pencari kerja',
    placed: 'penempatan',
  };
  const provinceRatio = () => (sum('jobs') / sum('seekers')) * 100;
  let metric = 'ratio',
    order = 'top',
    method = 'manual',
    filter = -1,
    labels = true;
  const formatted = (n, k = metric) => num(n, k === 'ratio' ? 1 : 0);
  const dialog = $('dialog');
  const panel = $('mapPanel');
  all('[data-icon]').forEach((el) => (el.outerHTML = icon(el.dataset.icon, el.dataset.size || 20)));

  const codes = new URLSearchParams(location.search).getAll('wilayah');
  const initialId = codes.length === 1 && /^\d{4}$/.test(codes[0]) && find(codes[0]) ? codes[0] : null;
  const tools = $('atlasTools');
  dashboardNav.setRegion(initialId);

  function updateData() {
    ATLAS.rows.forEach((r, i) => {
      const seekers = r['seekers' + gender],
        jobs = r['jobs' + gender],
        placed = r['placed' + gender];
      Object.assign(rows[i], r, {
        seekers,
        jobs,
        placed,
        ratio: Math.round((1000 * jobs) / seekers) / 10,
        gap: jobs - seekers,
      });
    });
    $('metrics').innerHTML = [
      ['Pencari kerja', num(sum('seekers')), 'orang', 'user-round-search', '#157abe'],
      ['Lowongan kerja', num(sum('jobs')), 'posisi', 'briefcase-business', '#07835f'],
      ['Penempatan', num(sum('placed')), 'orang', 'badge-check', '#c35a20'],
      [
        'Rasio lowongan',
        num(provinceRatio(), 1),
        'per 100 pencari',
        'chart-no-axes-combined',
        '#7755bd',
      ],
    ]
      .map(
        ([label, value, u, pic, tone]) => `
    <article><div class="metricicon" style="--tint:${tone}">${icon(pic, 24)}</div>
      <div><div class="kpi-title">${label}${pic === 'chart-no-axes-combined' ? `<button data-guide="method" aria-label="Cara menghitung rasio">${icon('info', 14)}</button>` : ''}</div>
      <div class="kpi-value">${value}<small>${u}</small></div></div>
    </article>`,
      )
      .join('');

    filter = -1;
    paintMap();
    paintRanks();
  }
  $('gender').onchange = (e) => {
    gender = e.target.value;
    updateData();
  };
  function initMap() {
    if (view) view.destroy();
    view = createMap({
      rows,
      show: detail,
      format: (n) => formatted(n) + ' ' + unit[metric],
      tip: (r) => `<strong>${r.name}</strong><b>${formatted(r[metric])}</b> ${unit[metric]}`,
    });
  }
  const methods = { manual: 'Manual', equal: 'Interval sama', quantile: 'Kuantil' };
  function breaks() {
    const vals = rows.map((r) => r[metric]).sort((a, b) => a - b);
    const manual = {
      ratio: [25, 50, 75, 100],
      jobs: [2000, 5000, 10000, 20000],
      seekers: [5000, 10000, 20000, 50000],
      placed: [3000, 6000, 10000, 20000],
    };
    if (method === 'manual') return manual[metric];
    return [1, 2, 3, 4].map((k) => {
      const pos = ((vals.length + 1) * k) / 5 - 1;
      const i = Math.floor(pos);
      const n =
        method === 'equal'
          ? vals[0] + ((vals[vals.length - 1] - vals[0]) * k) / 5
          : vals[i] + (vals[i + 1] - vals[i]) * (pos - i);
      return metric === 'ratio' ? Number(n.toFixed(1)) : Math.round(n);
    });
  }
  function paintMap() {
    dashboardNav.setMap({ indikator: metric, gender });
    const cuts = breaks();
    const tick = (n) => (metric === 'ratio' ? num(n, method === 'manual' ? 0 : 1) : num(n));
    $('legend').innerHTML = view
      .palette(metric)
      .map((color, i) => {
        const count = rows.filter((r) => cuts.filter((t) => r[metric] >= t).length === i).length;
        const range =
          i === 0
            ? '&lt; ' + tick(cuts[0])
            : i === 4
              ? '≥ ' + tick(cuts[3])
              : tick(cuts[i - 1]) + '–' + tick(cuts[i]);
        const tip =
          (i === 0
            ? 'Kurang dari ' + formatted(cuts[0])
            : i === 4
              ? 'Mulai ' + formatted(cuts[3])
              : formatted(cuts[i - 1]) + ' sampai kurang dari ' + formatted(cuts[i])) +
          ' ' +
          unit[metric] +
          ' · ' +
          count +
          ' wilayah';
        return `<button class="swatch" data-class="${i}" title="${tip}" aria-label="${tip}" aria-pressed="${filter === i}"><span style="background:${color}"></span>${range}</button>`;
      })
      .join('');
    $('layers').querySelector('span').textContent = methods[method];
    $('layerMenu').innerHTML =
      '<p>Metode klasifikasi</p>' +
      Object.entries(methods)
        .map(
          ([key, name], i) => `
      <button data-method="${key}" aria-pressed="${method === key}"><span>${name}<small>${['Batas kelas yang ditetapkan', 'Rentang nilai dibagi lima', 'Jumlah wilayah hampir merata'][i]}</small></span>${method === key ? icon('check', 17) : ''}</button>`,
        )
        .join('') +
      `
      <label><input id="toggleNames" type="checkbox" ${labels ? 'checked' : ''}> Tampilkan label peta</label>`;
    $('toggleNames').onchange = (e) => {
      labels = e.target.checked;
      view.paint(metric, cuts, filter, labels, view.palette(metric));
    };
    view.paint(metric, cuts, filter, labels, view.palette(metric));
  }
  function paintRanks() {
    const dir = order === 'top' ? 1 : -1;
    const sorted = rows.slice().sort((a, b) => dir * (b[metric] - a[metric]));
    const top = sorted.slice(0, 5);
    const max = top[0][metric] > top[4][metric] ? top[0][metric] : top[4][metric];
    all('[data-rank]').forEach((el) => el.setAttribute('aria-pressed', el.dataset.rank === order));
    $('ranking').setAttribute('aria-label', title[metric]);
    $('ranking').innerHTML = top
      .map(
        (r) => `
      <li><button class="rank" data-region="${r.id}" title="${formatted(r[metric])} ${unit[metric]}">
        <span class="rank-num">${rank(r, metric, dir)}</span>
        <span class="rank-line">${r.name}<b>${formatted(r[metric])}</b>
          <span class="rank-bar"><span style="width:${(r[metric] / max) * 100}%"></span></span>
        </span></button></li>`,
      )
      .join('');
    all('.rank').forEach((el) => {
      el.onmouseenter = el.onfocus = () => view.focus(el.dataset.region);
      el.onmouseleave = el.onblur = () => view.focus(null);
    });
    const most = rows.reduce((a, b) => (a[metric] >= b[metric] ? a : b));
    const fewer = rows.filter((r) => r.jobs < r.seekers).length;
    const insights = {
      ratio: `Di <b>${fewer} dari 38 wilayah</b>, jumlah lowongan terdaftar lebih sedikit dari jumlah pencari kerja.`,
      jobs: `<b>${most.name}</b> mencatat lowongan terbanyak (${num(most.jobs)}), setara <b>${num(most.ratio, 1)} lowongan</b> per 100 pencari.`,
      seekers: `Dari ${num(sum('seekers'))} pencari kerja di Jatim, <b>${num((most.seekers / sum('seekers')) * 100, 1)}%</b> tercatat di <b>${most.name}</b>.`,
      placed: `Di <b>${rows.filter((r) => r.placed > r.jobs).length} wilayah</b>, penempatan melebihi lowongan. Periksa periode dan cakupan pencatatannya.`,
    };
    $('insight').innerHTML = '<h3>Sorotan Data</h3>' + insights[metric];
  }
  function closeLayers() {
    $('layerMenu').hidden = true;
    $('layers').setAttribute('aria-expanded', 'false');
  }
  $('layers').onclick = () => {
    $('layerMenu').hidden = !$('layerMenu').hidden;
    $('layers').setAttribute('aria-expanded', !$('layerMenu').hidden);
  };
  $('metric').onchange = (e) => {
    metric = e.target.value;
    filter = -1;
    paintMap();
    paintRanks();
  };
  function expand(force) {
    const large = panel.classList.toggle('expanded', force);
    $('expand').title = large ? 'Kembali ke dasbor' : 'Perbesar tampilan peta';
    $('expand').setAttribute('aria-label', $('expand').title);
    $('expand').innerHTML = icon(large ? 'minimize' : 'maximize', 18);
    all('.top, .hero, #atlasTools, .metrics, .ranks, .spotlight, footer').forEach(
      (el) => (el.inert = large),
    );
    view.resize();
  }
  $('expand').onclick = () => expand();
  initMap();
  updateData();

  // Pencarian nama, kode tabel maupun kode peta.
  function match(r, q) {
    const clean = (s) => s.toLowerCase().replaceAll('.', '').replaceAll('kabupaten', 'kab').trim();
    return clean(r.name + ' ' + r.id).includes(clean(q));
  }
  const search = $('search'),
    suggestions = $('suggestions');
  let cursor = -1;
  function closeSearch() {
    suggestions.hidden = true;
    search.setAttribute('aria-expanded', 'false');
    search.removeAttribute('aria-activedescendant');
    cursor = -1;
  }
  function highlight(i) {
    const results = all('#suggestions [role=option]');
    if (!results.length) return;
    cursor = (i + results.length) % results.length;
    results.forEach((button, j) => button.setAttribute('aria-selected', j === cursor));
    search.setAttribute('aria-activedescendant', results[cursor].id);
    results[cursor].scrollIntoView({ block: 'nearest' });
  }
  function suggest() {
    const results = rows
      .filter((r) => match(r, search.value))
      .sort((a, b) => a.name.localeCompare(b.name, 'id'));
    suggestions.hidden = false;
    search.setAttribute('aria-expanded', 'true');
    suggestions.innerHTML =
      results
        .map(
          (r) =>
            `<div role="option" id="opt${r.id}" data-region="${r.id}">${icon('map-pin', 16)}${r.name}<small>${r.code}</small></div>`,
        )
        .join('') || '<div class="empty-suggest">Wilayah tidak ditemukan.</div>';
    cursor = -1;
    search.removeAttribute('aria-activedescendant');
    if (search.value) highlight(0);
    suggestions.scrollTop = 0;
  }
  search.onfocus = search.oninput = search.onclick = suggest;
  suggestions.onpointermove = (e) => {
    const opt = e.target.closest('[role=option]');
    if (opt) highlight([...suggestions.children].indexOf(opt));
  };
  suggestions.onmousedown = (e) => e.preventDefault();
  search.onkeydown = (e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (suggestions.hidden) suggest();
      highlight(cursor < 0 ? 0 : cursor + (e.key === 'ArrowDown' ? 1 : -1));
    }
    if (e.key === 'Enter' && cursor >= 0) {
      e.preventDefault();
      detail(suggestions.children[cursor].dataset.region);
    }
    if (e.key === 'Tab') closeSearch();
  };
  document.addEventListener('keydown', (e) => {
    if (dialog.open) return;
    if (e.key === 'Escape') {
      if (!suggestions.hidden) {
        closeSearch();
        search.blur();
      } else if (!$('layerMenu').hidden) {
        closeLayers();
        $('layers').focus();
      } else if (panel.classList.contains('expanded')) expand(false);
      else if (filter > -1) {
        filter = -1;
        paintMap();
      }
    }
    if (
      e.key === '/' &&
      !e.altKey &&
      !e.metaKey &&
      !e.ctrlKey &&
      !['INPUT', 'SELECT', 'TEXTAREA'].includes(e.target.tagName)
    ) {
      const target = $('peta').hidden ? $('tableSearch') : search;
      if (target && !target.closest('[hidden], [inert]')) {
        e.preventDefault();
        target.focus();
      }
    }
  });

  const signed = (n) => (n > 0 ? '+' + num(n) : num(n));
  const sortState = { key: 'ratio', direction: -1, query: '', scope: '' };
  const columns = {
    name: 'Kabupaten/Kota',
    seekers: 'Pencari',
    jobs: 'Lowongan',
    placed: 'Penempatan',
    gap: 'Selisih',
    ratio: 'Rasio',
  };
  function showTable() {
    $('tabel').innerHTML = `
     <div class="hero"><div><h1>Tabel Data Pasar Kerja</h1>
      <p>Pilih nama wilayah untuk melihat rinciannya atau urutkan data tahun 2025 berdasarkan indikator.</p></div>
      <button class="btn compare" data-action="compare">${icon('columns-2', 17)}Bandingkan Wilayah</button></div>
     <section class="panel table-panel">
      <div class="table-tools">
        <label class="search">${icon('search', 18)}<input id="tableSearch" placeholder="Cari nama atau kode wilayah..." aria-label="Cari di tabel"><kbd>/</kbd></label>
        <label class="selector"><select aria-label="Jenis wilayah" id="scope"><option value="">Semua wilayah</option><option value="Kab.">Kabupaten</option><option value="Kota">Kota</option></select>${icon('chevron-down', 16)}</label>
        <label class="selector"><select aria-label="Jenis kelamin pada tabel" id="tableGender">${Object.entries(
          genders,
        )
          .map(([k, v]) => `<option value="${k}">${v}</option>`)
          .join('')}</select>${icon('chevron-down', 16)}</label>
        <button class="btn primary" id="exportFilter">${icon('download', 16)}Unduh CSV</button>
      </div>
      <div class="table-caption"><span id="shownCount" role="status"></span><button data-guide="method">${icon('info', 16)}Cara membaca angka</button></div>
      <div class="swipe-note">${icon('arrow-left-right', 15)}Geser tabel untuk melihat kolom lain</div><div class="table-clip"><table class="results"><thead id="cols"></thead><tbody id="tableRows"></tbody></table></div>
     </section>`;
    $('tableGender').value = gender;
    $('scope').value = sortState.scope;
    $('tableSearch').value = sortState.query;
    $('tableSearch').oninput = (e) => {
      sortState.query = e.target.value;
      refreshTable();
    };
    $('scope').onchange = (e) => {
      sortState.scope = e.target.value;
      refreshTable();
    };
    $('tableGender').onchange = (e) => {
      gender = $('gender').value = e.target.value;
      updateData();
      refreshTable();
    };
    refreshTable();
  }
  function refreshTable() {
    const { key, direction, query, scope } = sortState;
    const filtered = rows
      .filter((r) => match(r, query) && r.name.startsWith(scope))
      .sort(
        (a, b) => direction * (key === 'name' ? a.name.localeCompare(b.name, 'id') : a[key] - b[key]),
      );
    $('shownCount').textContent = filtered.length + ' dari 38 wilayah';
    $('cols').innerHTML =
      '<tr><th>No.</th>' +
      Object.entries(columns)
        .map(
          ([k, label]) => `
      <th aria-sort="${key === k ? (direction === 1 ? 'ascending' : 'descending') : 'none'}"><button data-sort="${k}">${label}${icon(key !== k ? 'arrow-up-down' : direction === 1 ? 'arrow-up' : 'arrow-down', 14)}</button></th>`,
        )
        .join('') +
      '</tr>';
    $('tableRows').innerHTML =
      filtered
        .map(
          (r, i) => `
     <tr><td>${i + 1}</td><td><button data-region="${r.id}">${r.name}<small>${r.code}</small></button></td>
      <td>${num(r.seekers)}</td><td>${num(r.jobs)}</td><td>${num(r.placed)}</td>
      <td class="${r.gap < 0 ? 'negative' : 'positive'}">${signed(r.gap)}</td>
      <td><b class="ratio-pill">${num(r.ratio, 1)}</b></td></tr>`,
        )
        .join('') ||
      '<tr><td colspan="7" class="empty">Tidak ada wilayah yang cocok. Coba ubah filter atau kata kunci.</td></tr>';
    $('exportFilter').disabled = !filtered.length;
    $('exportFilter').onclick = () =>
      saveCSV(
        'pasar-kerja-jatim-2025-filter.csv',
        filtered.map((r) => ({
          tahun: 2025,
          kode_peta: r.code,
          wilayah: r.fullName,
          kelompok: genders[gender],
          pencari: r.seekers,
          lowongan: r.jobs,
          penempatan: r.placed,
          selisih: r.gap,
          lowongan_per_100_pencari: r.ratio,
        })),
      );
  }

  function modal(name, ico, body, type = '') {
    dialog.className = type;
    dialog.innerHTML = `<div class="modal-head"><h2 id="modalTitle">${icon(ico, 23)}${name}</h2>
      <button class="square" aria-label="Tutup" data-action="close">${icon('x', 19)}</button></div>
      <div class="modal-body">${body}</div>`;
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
  }
  dialog.addEventListener('click', (e) => {
    if (e.target !== dialog) return;
    const b = dialog.getBoundingClientRect();
    if (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom)
      dialog.close();
  });
  dialog.addEventListener('close', () => {
    if (syncTask) syncTask.abort();
    view.focus(null);
  });
  const note = (txt) => `<div class="note">${icon('info', 18)}<span>${txt}</span></div>`;
  const compareBtn = (id) =>
    `<button class="btn primary" data-action="compare" data-left="${id}">${icon('columns-2', 17)}Bandingkan</button>`;
  function detail(id) {
    const r = find(id);
    if (!r) return;
    dashboardNav.setRegion(id);
    closeSearch();
    search.value = '';
    search.blur();
    view.focus(id);
    const base = provinceRatio();
    const ratioBars = [
      [r.name, r.ratio],
      ['Jawa Timur', base],
    ];
    modal(
      r.name,
      'map-pin',
      `
      <div class="detail-caption"><p class="subtle">Kode ${r.code} · ${genders[gender]} · 2025</p></div>
      <div class="detail-hero"><strong>${num(r.ratio, 1)}</strong><span>lowongan per 100 pencari</span>
        <b>Peringkat ${rank(r, 'ratio')} / 38</b></div>
      <div class="ratio-bars">${ratioBars
        .map(
          ([name, n]) => `
        <div><span>${name}</span><i><span style="width:${(100 * n) / Math.max(base, r.ratio)}%"></span></i><b>${num(n, 1)}</b></div>`,
        )
        .join('')}</div>
      <div class="detail-stats">${['seekers', 'jobs', 'placed'].map((k) => `<div><span>${title[k]}</span><strong>${num(r[k])}</strong></div>`).join('')}</div>
      <p class="detail-text">${r.gap === 0 ? 'Jumlah lowongan sama dengan jumlah pencari kerja.' : `Jumlah lowongan terdaftar <b>${num(Math.abs(r.gap))} lebih ${r.gap > 0 ? 'banyak' : 'sedikit'}</b> dari jumlah pencari kerja.`} Rasio dihitung dari ${num(r.jobs)} ÷ ${num(r.seekers)} × 100.</p>
      ${note(r.placed > r.jobs ? 'Penempatan melebihi lowongan. Ketiga angka dicatat terpisah dan belum tentu merujuk pada kelompok yang sama.' : 'Data ini mencakup catatan terdaftar. Rasio tidak mengukur peluang seseorang diterima bekerja.')}
      <div class="modal-foot"><button class="btn flat" data-locate="${id}">${icon('locate', 17)}Lihat di peta</button>${compareBtn(id)}</div>`,
      'detail',
    );
    if (!$('openMaps').closest('[hidden]')) {
      const mapLink = document.createElement('a');
      mapLink.href = $('openMaps').href;
      mapLink.className = 'maps-link';
      mapLink.target = '_blank';
      mapLink.rel = 'noopener noreferrer';
      mapLink.innerHTML = 'Google Maps' + icon('external-link', 15);
      dialog.querySelector('.detail-caption').append(mapLink);
    }
  }
  function compare(a = '3574', b = a === '3526' ? '3574' : '3526') {
    const select = (id, index) =>
      `<label class="selector"><select id="areaChoice${index}" aria-label="Wilayah ${index}">${options(id)}</select>${icon('chevron-down', 17)}</label>`;
    modal(
      'Bandingkan Wilayah',
      'columns-2',
      `
      <p class="subtle">${genders[gender]} · 2025 · Pilih dua wilayah</p>
      <div class="pair">${select(a, 1)}<button class="square" id="swap" aria-label="Tukar posisi">${icon('arrow-left-right', 17)}</button>${select(b, 2)}</div>
      <div id="comparison"></div>`,
      'comparison',
    );
    const left = $('areaChoice1'),
      right = $('areaChoice2');
    function update() {
      const l = find(left.value),
        r = find(right.value);
      if (l === r) {
        $('comparison').innerHTML = note('Pilih dua wilayah yang berbeda.');
        return;
      }
      const gap = Math.abs(l.ratio - r.ratio);
      const lead = l.ratio > r.ratio ? l : r;
      $('comparison').innerHTML =
        ['ratio', 'seekers', 'jobs', 'placed']
          .map((key) => {
            const max = Math.max(l[key], r[key], 1);
            return `<div class="duo">
          <div><b>${formatted(l[key], key)} <small>#${rank(l, key)}</small></b><span>${title[key]}</span><b><small>#${rank(r, key)}</small> ${formatted(r[key], key)}</b></div>
          <div>${[l, r].map((v) => `<i><span style="width:${(100 * v[key]) / max}%"></span></i>`).join('')}</div>
        </div>`;
          })
          .join('') +
        note(
          (gap
            ? `<b>${lead.name}</b> mencatat ${num(gap, 1)} lowongan lebih banyak per 100 pencari dibandingkan ${lead === l ? r.name : l.name}.`
            : 'Kedua wilayah memiliki rasio yang sama setelah pembulatan.') +
            ' Angka # menunjukkan peringkat dari 38 wilayah untuk tiap indikator.',
        ) +
        `<div class="modal-foot halves">${[l, r].map((v) => `<button class="btn compare" data-region="${v.id}">Detail ${v.name}${icon('chevron-right', 15)}</button>`).join('')}</div>`;
    }
    left.onchange = right.onchange = update;
    $('swap').onclick = () => {
      [left.value, right.value] = [right.value, left.value];
      update();
    };
    update();
  }

  const wfsUrl =
    'https://geoserver.jatimprov.go.id/geoserver/diskominfo/ows?service=WFS&version=2.0.0&request=GetCapabilities';
  function guide(tab) {
    const tabs = { usage: 'Cara pakai', method: 'Metode', sources: 'Sumber data' };
    const link = (url, txt) =>
      `<a class="source-link" target="_blank" rel="noopener noreferrer" href="${url}">${txt} ${icon('external-link', 14)}</a>`;
    const body = {
      usage: `<h3>Di mana lowongan lebih banyak dari pencari?</h3>
        <p>Ikuti alur ini untuk menjawabnya menggunakan data pasar kerja terdaftar di 38 kabupaten/kota Jawa Timur tahun 2025.</p>
        <ol class="steps">
          <li><b>Buka Lab Data.</b> Periksa sembilan baris per wilayah, uji pivot, hitung rasio, lalu cocokkan kode wilayah dengan peta.</li>
          <li><b>Jelajahi peta.</b> Klik warna legenda untuk menyorot satu kelas. Klik kembali untuk menampilkan semua. Geser peta atau gunakan + dan − untuk menjelajah pulau lain.</li>
          <li><b>Uji peringkat.</b> Ubah indikator dari rasio menjadi jumlah lowongan. Cari Surabaya dengan tombol /, lalu bandingkan dengan Kota Probolinggo.</li>
          <li><b>Coba Simulasi.</b> Bagikan 10.000 lowongan tambahan dan amati strategi mana yang paling menaikkan rasio terendah.</li>
        </ol>
        ${note('Filter gender berlaku di peta, peringkat, tabel, dan perbandingan. Lab Data dan Simulasi memakai data seluruh kelompok.')}
        <div class="modal-foot"><button class="btn flat" data-page="simulasi">Coba Simulasi</button><button class="btn primary" data-page="lab">Buka Lab Data ${icon('arrow-right', 17)}</button></div>`,
      method: `<h3>Lowongan per 100 pencari</h3>
        <div class="formula">${num(sum('jobs'))} ÷ ${num(sum('seekers'))} × 100 = <b>${num(provinceRatio(), 1)}</b></div>
        <p>Rasio provinsi memakai total lowongan dibagi total pencari untuk pilihan <b>${genders[gender]}</b>. Angka di atas 100 berarti lebih banyak lowongan tercatat daripada pencari. Selisih dihitung dari lowongan dikurangi pencari.</p>
        <h3>Bagaimana membaca warna?</h3>
        <p><b>Manual</b> memakai ambang tetap. Untuk rasio, batasnya 25, 50, 75, dan 100. <b>Interval sama</b> membagi rentang nilai menjadi lima bagian. <b>Kuantil</b> membagi wilayah ke dalam lima kelompok yang ukurannya kurang lebih sama.</p>
        <p>Batas bawah masuk ke kelasnya. Contohnya, 25–50 mencakup 25 hingga kurang dari 50. Pilih menu lapisan di sebelah legenda untuk mengganti metode.</p>
        <p>Rasio dibulatkan satu desimal. Nilai yang sama mendapat peringkat sama. Lima hasil teratas ditampilkan sesuai arah urutan, dilanjutkan dengan kode terkecil bila seri.</p>
        ${note('Data terdaftar tidak mewakili seluruh pasar kerja. Rasio tidak mengukur tingkat pengangguran atau peluang diterima. Penempatan dan lowongan belum tentu berasal dari kelompok yang sama.')}`,
      sources: `<h3>Open Data Jawa Timur</h3>
        <p>Dinas Tenaga Kerja dan Transmigrasi Provinsi Jawa Timur (2025). Pencari kerja terdaftar, lowongan kerja terdaftar, dan penempatan/pemenuhan tenaga kerja menurut kabupaten/kota dan jenis kelamin.</p>
        ${link(ATLAS.source, 'Buka dataset')} &nbsp; ${link(ATLAS.source.replace('/dataset/', '/api/datasets/'), 'Metadata API')}
        <h3>Satu Peta Jawa Timur</h3>
        <p>Biro Pemerintahan dan Otonomi Daerah (2023). Batas administrasi kabupaten/kota, skala 1:250.000, WGS 84. Layanan WFS 2.0.0 pada lapisan <code>diskominfo:view_administrasi_ar_kabkot_jatim</code>.</p>
        ${link('https://satupeta.jatimprov.go.id/', 'Buka Satu Peta')} &nbsp; ${link(wfsUrl, 'Katalog WFS')}
        <p>Batas pada layar disederhanakan untuk eksplorasi. Titik kota menandai wilayah. Pesisir di luar Jawa Timur memakai data ${link('https://www.naturalearthdata.com/about/terms-of-use/', 'Natural Earth')}.</p>
        ${note(synced ? 'Data diperbarui melalui API pada ' + synced + '.' : 'Data pasar kerja diambil 14 Desember 2026. Batas wilayah memakai salinan ringan dari materi workshop.')}
        <div class="modal-foot"><button class="btn compare" data-action="sources">Lihat sumber API</button><button class="btn primary" data-action="sync">${icon('refresh-cw', 17)}Sinkronkan API</button></div>`,
    };
    modal(
      'Panduan Atlas Jatim',
      'book-open',
      `<div class="segmented guide-tab">${Object.entries(tabs)
        .map(([key, t]) => `<button data-guide="${key}" aria-pressed="${key === tab}">${t}</button>`)
        .join('')}</div><div class="guide-body">${body[tab]}</div>`,
      'guide',
    );
  }

  function save(filename, content, mime) {
    const url = URL.createObjectURL(new Blob([content], { type: mime }));
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 3000);
  }
  window.saveCSV = function (filename, data) {
    if (!data.length) return;
    const fields = Object.keys(data[0]);
    const cell = (s) => (/[",\r\n]/.test(s) ? '"' + String(s).replaceAll('"', '""') + '"' : String(s));
    save(
      filename,
      '\ufeff' +
        [fields, ...data.map((r) => fields.map((k) => r[k]))]
          .map((row) => row.map(cell).join(','))
          .join('\r\n') +
        '\r\n',
      'text/csv;charset=utf-8',
    );
  };
  function dataRecord(r) {
    return {
      tahun: 2025,
      kode_kabupaten_kota: r.id,
      kode_peta: r.code,
      nama_kabupaten_kota: r.fullName,
      pencari: r.seekers,
      pencari_l: r.seekersM,
      pencari_p: r.seekersF,
      lowongan: r.jobs,
      lowongan_l: r.jobsM,
      lowongan_p: r.jobsF,
      penempatan: r.placed,
      penempatan_l: r.placedM,
      penempatan_p: r.placedF,
      selisih: r.gap,
      lowongan_per_100_pencari: r.ratio,
    };
  }
  function downloads() {
    const files = [
      ['clean', 'file-spreadsheet', 'Tabel siap analisis', 'CSV · 38 wilayah dengan rincian dan rasio'],
      ['joined', 'map', 'Peta dan data pasar kerja', 'GeoJSON · 38 wilayah hasil join'],
      ['raw', 'database', 'Data asli Disnakertrans', 'CSV · 342 baris dari API Open Data'],
      [
        'geo',
        'layers',
        'Batas wilayah',
        'GeoJSON · Satu Peta Jatim · ' + (synced ? 'detail penuh, 2D' : 'versi ringan'),
      ],
    ];
    modal(
      'Unduh Data',
      'download',
      `<p class="subtle">Seluruh wilayah dan kategori · Pasar kerja 2025</p>
      <div class="downloads">${files.map(([key, ico, name, desc]) => `<button data-download="${key}"><i>${icon(ico, 23)}</i><span><b>${name}</b><small>${desc}</small></span>${icon('download', 18)}</button>`).join('')}</div>
      ${note('Untuk mengunduh baris sesuai filter, buka Tabel Data dan pilih Unduh CSV. Cantumkan Open Data Jatim dan Satu Peta Jatim saat menggunakan hasilnya.')}
      <div class="modal-foot"><button class="btn flat" data-guide="sources">Sumber data</button><button class="btn compare" data-page="tabel">Buka Tabel Data ${icon('arrow-right', 16)}</button></div>`,
    );
  }
  function download(key) {
    if (key === 'raw') return saveCSV('disnakertrans-jatim-2025.csv', ATLAS.raw);
    if (key === 'clean') return saveCSV('pasar-kerja-jatim-2025.csv', ATLAS.rows.map(dataRecord));
    const joined = key === 'joined';
    const fc = joined
      ? {
          type: 'FeatureCollection',
          features: ATLAS.boundaries.features.map((f) => ({
            ...f,
            properties: {
              ...f.properties,
              ...dataRecord(ATLAS.rows.find((r) => r.code === f.properties['Kode Kabupaten'])),
            },
          })),
        }
      : ATLAS.boundaries;
    save(
      (joined ? 'pasar-kerja-jatim-2025' : 'batas-jatim-2023') + (synced ? '' : '-ringan') + '.geojson',
      JSON.stringify(fc),
      'application/geo+json',
    );
  }

  let syncTask = null;
  const syncSteps = {
    open: ['Open Data Jatim', 'Tabel pasar kerja 2025'],
    wfs: ['Satu Peta Jatim', 'Batas wilayah dari WFS'],
    join: ['Gabungkan data', 'Uji total dan kecocokan kode'],
  };
  function requestExamples() {
    const [metadata, table, ...maps] = atlasURLs();
    const pagePicker = `<label class="request-pages">Halaman WFS
      <select aria-label="Halaman WFS" data-map-page>
        ${maps
          .map((url, i) => {
            const start = Number(new URL(url).searchParams.get('startIndex'));
            return `<option value="${i}">${i + 1} · Wilayah ${start + 1}–${Math.min(start + 10, 38)}</option>`;
          })
          .join('')}
      </select></label>`;
    const request = (url, name, description, picker = '') => {
      const escaped = url.replaceAll('&', '&amp;');
      return `<section class="request"><div class="request-title"><h3>${name}</h3>
        <button data-copy-url type="button" aria-label="Salin URL ${name}">${icon('copy', 15)}Salin URL</button>
        </div><p>${description}</p>${picker}
        <a target="_blank" rel="noopener noreferrer" href="${escaped}">
          <b>GET</b> <code>${escaped}</code> ${icon('external-link', 13)}
        </a><span class="copy-result" role="status"></span></section>`;
    };
    return (
      request(
        table,
        'Open Data Jatim · Pasar kerja 2025',
        'Disnakertrans Jawa Timur · 342 baris pencari kerja, lowongan, dan penempatan dalam format JSON.',
      ) +
      request(
        metadata,
        'Open Data Jatim · Metadata',
        'Definisi indikator, satuan, produsen, serta nama skema dan tabel untuk permintaan data.',
      ) +
      request(
        maps[0],
        'Satu Peta Jatim · Batas wilayah',
        'Biro Pemerintahan dan Otonomi Daerah · 38 kabupaten/kota, versi 2023. WFS 2.0.0 mengirim GeoJSON dalam empat halaman.',
        pagePicker,
      )
    );
  }
  function sourceDialog() {
    modal(
      'Sumber Data API',
      'database',
      `
      <p class="subtle">${synced ? 'Terakhir disinkronkan pada ' + synced + '.' : 'Tampilan memakai salinan lokal.'} Klik URL untuk membuka data asli di tab baru.</p>
      ${requestExamples()}
      <div class="modal-foot"><button class="btn flat" data-guide="sources">Tentang data</button>
        <button class="btn primary" data-action="sync">${icon('refresh-cw', 16)}Sinkronkan API</button></div>`,
      'api-dialog',
    );
  }
  dialog.addEventListener('change', (event) => {
    if (!event.target.matches('[data-map-page]')) return;
    const url = atlasURLs()[2 + Number(event.target.value)];
    const section = event.target.closest('.request');
    section.querySelector('a').href = url;
    section.querySelector('code').textContent = url;
    section.querySelector('.copy-result').textContent = '';
  });
  async function copyURL(button) {
    const section = button.closest('.request');
    const code = section.querySelector('code');
    const status = section.querySelector('.copy-result');
    try {
      await navigator.clipboard.writeText(code.textContent);
      status.textContent = 'URL disalin.';
    } catch {
      const selection = window.getSelection();
      selection.selectAllChildren(code);
      status.textContent = 'URL dipilih. Gunakan perintah Salin pada perangkat Anda.';
    }
  }
  function syncDialog() {
    modal(
      'Sinkronkan API',
      'refresh-cw',
      `
      <p class="subtle">Ambil ulang data 2025 langsung dari kedua portal. Unduhan batas wilayah lengkap dan tabel membutuhkan internet (sekitar 15 MB).</p>
      <div class="sync-steps" aria-live="polite">${Object.entries(syncSteps)
        .map(
          ([k, [label, desc]], i) => `
        <div id="status-${k}"><i>${i + 1}</i><span><b>${label}</b><small>${desc}</small></span></div>`,
        )
        .join('')}</div>
      <details class="req-list"><summary>Lihat permintaan API</summary><div id="requests">${requestExamples()}</div></details>
      <div id="syncMessage" role="status">${note(synced ? 'Data aktif diperbarui pada ' + synced + '.' : 'Salinan lokal sedang digunakan. Pembaruan hanya berlaku selama halaman ini terbuka.')}</div>
      <div class="modal-foot" id="syncFoot">${synced ? '<button class="btn flat" data-action="local">Pakai data lokal</button>' : ''}
        <button class="btn primary" id="startSync">${icon('cloud-download', 18)}Ambil dari API</button></div>`,
      'sync',
    );
    $('startSync').onclick = sync;
  }
  function applySource(data, time) {
    synced = time;
    Object.assign(ATLAS, data);
    $('sourceState').textContent = time ? 'API · ' + time : 'Salinan lokal';
    const button = document.querySelector('.sync-btn');
    button.classList.toggle('live', !!time);
    button.innerHTML = icon(time ? 'cloud-check' : 'refresh-cw', 17) + 'Sinkronkan API';
    initMap();
    updateData();
    if (currentPage !== 'peta') renderPage(currentPage);
  }
  async function sync() {
    if (syncTask) return;
    const controller = new AbortController();
    syncTask = controller;
    $('syncFoot').innerHTML = '<button class="btn compare" data-action="close">Batalkan</button>';
    $('syncMessage').innerHTML = note(
      'Data aktif tetap tersedia sampai kedua sumber lolos pemeriksaan.',
    );
    const progress = (k, status, message) => {
      if (controller.signal.aborted || !dialog.open) return;
      const el = $('status-' + k);
      if (k === 'open' && status === 'ok') $('requests').innerHTML = requestExamples();
      el.className = status;
      el.querySelector('i').innerHTML = icon(
        { ok: 'check', loading: 'loader-circle', error: 'x' }[status],
        18,
      );
      el.querySelector('small').textContent = message;
    };
    try {
      const data = await fetchAtlas(progress, controller.signal);
      if (controller.signal.aborted || !dialog.open) return;
      progress('join', 'loading', 'Menyiapkan peta interaktif…');
      await new Promise((resolve) => setTimeout(resolve, 40));
      if (controller.signal.aborted || !dialog.open) return;
      if (data.rows.some((r) => !r.seekersM || !r.seekersF))
        throw new Error('Pembagi rasio tidak lengkap.');
      data.displayMap = window.reduceBorders(data.boundaries);
      const time =
        new Date().toLocaleString('id-ID', {
          timeZone: 'Asia/Jakarta',
          dateStyle: 'medium',
          timeStyle: 'short',
        }) + ' WIB';
      applySource(data, time);
      progress('join', 'ok', '38 dari 38 wilayah cocok');
      $('syncMessage').innerHTML = note(
        'Pembaruan berhasil. Peta, tabel, simulasi, dan lab sekarang menggunakan hasil API untuk sesi ini.',
      );
      $('syncFoot').innerHTML = '<button class="btn primary" data-action="close">Selesai</button>';
    } catch (error) {
      if (!controller.signal.aborted && dialog.open) {
        if (!dialog.querySelector('.error'))
          progress('join', 'error', 'Peta atau angka tidak dapat diproses.');
        $('syncMessage').innerHTML = note(
          'Pembaruan gagal. Data sebelumnya tetap digunakan. Periksa koneksi dan coba lagi.',
        );
        $('syncFoot').innerHTML =
          '<button class="btn flat" data-action="close">Tutup</button><button class="btn primary" id="retry">Coba lagi</button>';
        $('retry').onclick = () => {
          syncDialog();
          sync();
        };
      }
    } finally {
      syncTask = null;
    }
  }

  let currentPage;
  const pages = ['peta', 'tabel', 'simulasi', 'lab'];
  function renderPage(page) {
    currentPage = pages.includes(page) ? page : 'peta';
    all('nav [data-page]').forEach((el) => {
      if (el.dataset.page === currentPage) el.setAttribute('aria-current', 'page');
      else el.removeAttribute('aria-current');
    });
    for (const key of pages) $(key).hidden = key !== currentPage;
    if (currentPage === 'tabel') showTable();
    if (currentPage === 'lab') renderLab($('lab'));
    if (currentPage === 'simulasi') renderSimulation($('simulasi'));
    $(currentPage).querySelector('.hero').after(tools);
    if (currentPage === 'peta') view.resize();
    document.title = 'Atlas Jatim · ' + $(currentPage).querySelector('h1').textContent;
  }
  function navigate(page, add = true) {
    if (dialog.open) dialog.close();
    if (panel.classList.contains('expanded')) expand(false);
    closeSearch();
    closeLayers();
    if (add && location.hash !== '#' + page) {
      try {
        history.pushState(null, '', '#' + page);
      } catch {
        location.hash = page;
      }
    }
    renderPage(page);
    window.scrollTo(0, 0);
  }
  function locate(id) {
    navigate('peta');
    filter = -1;
    paintMap();
    view.locate(id);
    panel.scrollIntoView({ block: 'nearest' });
  }
  window.showRegion = (id) => {
    gender = $('gender').value = '';
    metric = $('metric').value = 'ratio';
    updateData();
    locate(id);
    detail(id);
  };
  window.addEventListener('hashchange', () => navigate(location.hash.slice(1), false));
  document.addEventListener('click', (e) => {
    if (!e.target.closest('.search')) closeSearch();
    if (!e.target.closest('.layers')) closeLayers();
    const el = e.target.closest('button,a,[role=option]');
    if (!el) return;
    const d = el.dataset;
    if (d.page || d.dashboard === 'atlas') {
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      navigate(d.page || 'peta');
      return;
    }
    if (d.action === 'sources') sourceDialog();
    if (d.copyUrl != null) copyURL(el);
    if (d.guide) guide(d.guide);
    if (d.download) download(d.download);
    if (d.region) detail(d.region);
    if (d.locate) locate(d.locate);
    if (d.rank) {
      order = d.rank;
      paintRanks();
    }
    if (d.method) {
      method = d.method;
      filter = -1;
      paintMap();
      closeLayers();
      $('layers').focus({ preventScroll: true });
    }
    if (d.class != null) {
      filter = filter === +d.class ? -1 : +d.class;
      paintMap();
      $('legend').children[+d.class].focus({ preventScroll: true });
    }
    if (d.sort) {
      sortState.direction = d.sort === sortState.key ? -sortState.direction : d.sort === 'name' ? 1 : -1;
      sortState.key = d.sort;
      refreshTable();
      $('cols')
        .querySelector('[data-sort="' + d.sort + '"]')
        .focus({ preventScroll: true });
    }
    switch (d.action) {
      case 'close':
        dialog.close();
        break;
      case 'sync':
        syncDialog();
        break;
      case 'local':
        applySource({ ...local, displayMap: null }, '');
        dialog.close();
        break;
      case 'download':
        downloads();
        break;
      case 'compare':
        compare(d.left);
        break;
      case 'all':
        Object.assign(sortState, {
          key: metric,
          direction: order === 'top' ? -1 : 1,
          query: '',
          scope: '',
        });
        navigate('tabel');
        break;
    }
  });
  renderPage(location.hash.slice(1));
  if (location.hash === '#sumber-api') sourceDialog();
  else if (initialId && (!location.hash || location.hash === '#peta')) detail(initialId);
})();
