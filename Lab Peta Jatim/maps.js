(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const $$ = (s) => Array.from(document.querySelectorAll(s));
  const { attributes, health, fmt, attachNames, browsePoints } = petaUI;
  const { sum, mean } = petaModel;
  const params = new URLSearchParams(location.search);
  const names = {
    hijau: 'DLH',
    siaga: 'Bina Marga, BPBD & Kependudukan',
    sehat: 'Dinkes & Kependudukan',
    cerdas: 'Dinas Pendidikan',
    kerja: 'Disnakertrans',
  };
  const topicMap = {
    ...Object.fromEntries(Object.keys(health).map((key) => [key, 'sehat'])),
    ...Object.fromEntries(Object.keys(cerdas.metrics()).map((key) => [key, 'cerdas'])),
    shown: 'hijau',
    water: 'hijau',
    damaged: 'siaga',
    risk: 'siaga',
    population: 'siaga',
    ratio: 'kerja',
    jobs: 'kerja',
    seekers: 'kerja',
    placed: 'kerja',
  };
  const series = {};
  for (const topic of Object.keys(names)) {
    const api = window[topic];
    series[topic] =
      topic === 'cerdas'
        ? { raw: api.raw, points: sekolah.local }
        : { rows: attachNames(api.build(api.raw), batas.local) };
  }
  let borders = batas.local,
    routes = window.roads;
  const regions = series.siaga.rows
    .map(({ id, name, code }) => ({ id, name, code }))
    .sort((a, b) => a.name.localeCompare(b.name, 'id'));
  const byID = new Map(regions.map((r) => [r.id, r]));
  const workColors = ['#96cff9', '#60adeb', '#348bd6', '#1663b6', '#103d88'];
  function work(key, label, icon, cuts, suffix = '') {
    return {
      key,
      label,
      icon,
      cuts,
      suffix,
      tone: '#1462b5',
      colors: workColors,
      format: (v) => (v == null ? '—' : fmt(v, key === 'ratio' ? 1 : 0) + suffix),
    };
  }
  const indicators = {
    ...attributes,
    ...health,
    jobs: work('jobs', 'Lowongan kerja', 'briefcase-business', [2000, 5000, 10000, 20000], ' posisi'),
    seekers: work(
      'seekers',
      'Pencari kerja',
      'user-round-search',
      [5000, 10000, 20000, 50000],
      ' orang',
    ),
    placed: work('placed', 'Penempatan', 'badge-check', [3000, 6000, 10000, 20000], ' orang'),
    ratio: work('ratio', 'Lowongan per 100 pencari', 'briefcase-business', [25, 50, 75, 100]),
  };
  // Rasio provinsi memakai jumlah pembilang dan penyebut seluruh wilayah.
  const ratios = {
    ratio: ['jobs', 'seekers', 100],
    per100k: ['clinics', 'population', 100000],
    perArea: ['clinics', 'area', 1000],
    perClinic: ['population', 'clinics', 1],
    perTeacher: ['students', 'teachers', 1],
    perSchool: ['students', 'schools', 1],
  };
  $$('[data-icon]').forEach((n) => (n.outerHTML = icon(n.dataset.icon, n.closest('h2') ? 21 : 18)));
  const initial = params.get('indikator');
  $('indicator').value = Object.hasOwn(topicMap, initial) ? initial : 'shown';
  if (['2023', '2024', '2025'].includes(params.get('tahun'))) $('year').value = params.get('tahun');
  if (['M', 'F'].includes(params.get('gender'))) $('gender').value = params.get('gender');
  if (['SMK', 'SMA', 'PK-PLK'].includes(params.get('jenjang'))) $('grade').value = params.get('jenjang');
  if (['Negeri', 'Swasta'].includes(params.get('status'))) $('status').value = params.get('status');
  $('points').checked = params.get('titik') === '1';
  const codes = params.getAll('wilayah');
  const code = codes.length === 1 ? codes[0].replace('.', '') : null;
  let selected = byID.has(code) ? code : null;
  let localMap,
    localSchools,
    localPoints,
    schoolPoints = [],
    topic = params.get('tema'),
    metric,
    rows,
    ranking,
    palette,
    mode = 'local',
    expanded = false,
    descending = true,
    all = false;
  // Google Maps menggambar peta dasar dan kedua lapisan dalam proyeksi yang sama.
  let overlay = null,
    pendingType = 'roadmap',
    connecting = false,
    roadChoice = null,
    hovered = null;
  const types = { roadmap: 'Jalan', hybrid: 'Satelit', terrain: 'Medan', local: 'Lokal' };
  dashboardNav.setRegion(selected);
  const search = $('lookup'),
    choices = $('choices'),
    pop = $('pop');
  const showRoads = () => $('lines').checked;
  const showAreas = () => $('areas').checked;
  const showPoints = () => topic === 'cerdas' && $('points').checked;
  const schoolOptions = { onPick: showSchools, label: (id) => byID.get(id)?.name || '' };
  const opacity = () => Number($('opacity').value) / 100;
  const province = () => (selected ? byID.get(selected).name : 'Jawa Timur');
  const nameSearch = () =>
    selected
      ? province().replace(/^Kab\. /, 'Kabupaten ') + ', Jawa Timur, Indonesia'
      : 'Jawa Timur, Indonesia';
  const entry = () => rows.find((r) => r.id === selected);
  const val = (r) => r[metric.key];
  const rank = (v) => 1 + rows.filter((r) => val(r) != null && val(r) > v).length;
  function period() {
    if (topic === 'hijau') return $('year').value;
    if (topic === 'cerdas') return 'Sem. I 2026';
    if (topic === 'sehat') return metric.key === 'population' ? 'Sem. II 2025' : '2025';
    if (topic === 'siaga') return metric.key === 'risk' ? '2024' : 'Sem. II 2025';
    return '2025 · ' + $('gender').selectedOptions[0].textContent;
  }
  function loadRows() {
    if (topic === 'cerdas') {
      const { raw, points } = series.cerdas;
      const status = $('status').value;
      schoolPoints = status === 'Semua' ? points : points.filter((s) => s.status === status);
      return attachNames(cerdas.build(raw, $('grade').value, status), borders);
    }
    const data = series[topic].rows;
    if (topic === 'hijau')
      return data.filter((r) => r.year === +$('year').value).map((r) => ({ ...r, shown: r.waste }));
    if (topic !== 'kerja') return data;
    const suffix = $('gender').value;
    return data.map((r) => {
      const jobs = r['jobs' + suffix],
        seekers = r['seekers' + suffix],
        placed = r['placed' + suffix];
      return {
        ...r,
        jobs,
        seekers,
        placed,
        ratio: seekers ? Math.round((1000 * jobs) / seekers) / 10 : null,
      };
    });
  }
  function syncSchoolLink() {
    $('pointKey').hidden = !showPoints();
    $('pointKey').firstElementChild.hidden = $('status').value === 'Swasta';
    $('pointKey').children[1].hidden = $('status').value === 'Negeri';
    dashboardNav.setMap({
      tema: 'cerdas',
      indikator: metric.key,
      jenjang: $('grade').value,
      status: $('status').value,
      titik: showPoints() ? '1' : '0',
    });
  }
  function showSchools(items) {
    if (!showPoints() || !items.length) return;
    $('how').hidden = true;
    $('schoolDetails').hidden = false;
    $('popTitle').textContent =
      items.length === 1 ? 'Lokasi sekolah' : fmt(items.length, 0) + ' lokasi sekolah';
    const list = $('schoolList');
    const search = $('schoolFind');
    search.hidden = items.length < 6;
    search.value = '';
    $('schoolEmpty').hidden = true;
    const cards = [...items]
      .sort((a, b) => a.name.localeCompare(b.name, 'id'))
      .map((item) => {
        const li = document.createElement('li');
        const name = document.createElement('b');
        name.textContent = item.name;
        const info = document.createElement('small');
        info.textContent = 'NPSN ' + item.npsn + ' · ' + item.status;
        const location = document.createElement('span');
        location.textContent = 'Kec. ' + item.district + ' · ' + schoolOptions.label(item.id);
        const link = document.createElement('a');
        link.href =
          'https://www.google.com/maps/search/?' +
          new URLSearchParams({ api: '1', query: item.lat + ',' + item.lon });
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.textContent = 'Buka lokasi';
        link.setAttribute('aria-label', 'Buka lokasi ' + item.name + ' di Google Maps');
        link.insertAdjacentHTML('beforeend', icon('external-link', 14));
        li.append(name, info, location, link);
        return li;
      });
    list.replaceChildren(...cards);
    search.oninput = () => {
      const term = search.value.trim().toLowerCase();
      for (const card of cards) card.hidden = !card.textContent.toLowerCase().includes(term);
      $('schoolEmpty').hidden = cards.some((card) => !card.hidden);
    };
    pop.showModal();
    pop.scrollTop = 0;
  }
  function rebuild() {
    localSchools?.destroy();
    localMap?.destroy();
    localSchools = createSchoolLayer(schoolOptions);
    localPoints = null;
    localMap = createMap({
      boundaries: borders,
      roads: routes,
      show: choose,
      onView: localSchools.draw,
      maxZoom: 64,
      tip: (r) => '<strong>' + r.name + '</strong>' + metric.label + ' · ' + metric.format(val(r)),
      highlight: (id) => {
        $$('.tile.linked').forEach((t) => t.classList.remove('linked'));
        if (id) $('tile' + id)?.classList.add('linked');
      },
    });
    browsePoints('#regions path');
  }
  function paint() {
    localMap.paint(rows, metric, null, showRoads());
    mark();
    updateLayers();
  }
  function mark() {
    $$('#regions path').forEach((p) => {
      const active = p.dataset.id === selected;
      p.classList.toggle('selected', active);
      p.setAttribute('aria-pressed', String(active));
    });
    $('selection')?.remove();
    if (selected) {
      const ring = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      ring.id = 'selection';
      ring.setAttribute('d', $('area' + selected).getAttribute('d'));
      $('outlines').insertBefore(ring, $('trace'));
    }
    $$('.tile').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.id === selected)));
  }
  function hover(id) {
    hovered = id;
    const r = rows.find((row) => row.id === id);
    $('hoverRead').hidden = !r;
    $('focusDetails').hidden = !!r;
    if (r)
      $('hoverRead').innerHTML =
        '<strong>' +
        r.name +
        '</strong><small>' +
        metric.label +
        ' · ' +
        metric.format(val(r)) +
        '</small>';
    $$('.tile.linked').forEach((t) => t.classList.remove('linked'));
    if (id) $('tile' + id)?.classList.add('linked');
  }
  function updateLayers() {
    const visible = showAreas();
    const points = showPoints() ? schoolPoints : null;
    const preview = mode === 'local' ? points : null;
    if (localPoints !== preview) {
      localSchools.set(preview || []);
      localPoints = preview;
    }
    $('opacity').disabled = !visible;
    $('percent').textContent = $('opacity').value + '%';
    $('kml').disabled = !visible && !showRoads();
    $('regions').style.display = visible ? '' : 'none';
    $('regions').style.fillOpacity = opacity();
    $('roads').style.display = showRoads() ? '' : 'none';
    $('selection')?.toggleAttribute('hidden', !visible);
    if (!visible) {
      localMap.focus(null);
      hover(null);
    }
    if (mode !== 'local' && overlay) {
      overlay.paint({
        colors: palette,
        selected,
        showAreas: visible,
        showRoads: showRoads(),
        points,
        opacity: opacity(),
        type: mode,
      });
    }
  }
  function refresh() {
    const key = $('indicator').value;
    metric = topicMap[key] === 'cerdas' ? cerdas.metrics($('grade').value)[key] : indicators[key];
    // Penduduk semester II 2025 dipakai oleh Jatim Siaga dan Jatim Sehat.
    topic = metric.key === 'population' && topic === 'sehat' ? 'sehat' : topicMap[metric.key];
    rows = loadRows();
    palette = Object.fromEntries(
      rows.map((r) => [
        r.id,
        val(r) == null ? null : metric.colors[metric.cuts.filter((t) => val(r) >= t).length],
      ]),
    );
    $('year').hidden = topic !== 'hijau';
    $('gender').hidden = topic !== 'kerja';
    $('period').hidden = !['siaga', 'sehat', 'cerdas'].includes(topic);
    $('period').textContent = period();
    $('schoolFilters').hidden = $('schoolOption').hidden = topic !== 'cerdas';
    if (topic === 'cerdas') {
      $('pointCount').textContent = fmt(schoolPoints.length, 0) + ' titik';
      $('schoolNote').textContent =
        'Tabel semester I 2026 mencakup ' +
        fmt(sum(series.cerdas.raw.schools.map((r) => r.jumlah)), 0) +
        ' lembaga lintas jenjang. Titik WFS hanya mengikuti status karena jenjang dan tahun tidak tersedia. KML tidak menyertakan titik.';
      syncSchoolLink();
    } else dashboardNav.setMap({});
    $('lines').checked = roadChoice ?? topic === 'siaga';
    $('roadCount').textContent = routes.features.length;
    $('credits').innerHTML = '<b>Sumber</b> · ' + names[topic] + ' &amp; Satu Peta';
    $('sourceTime').innerHTML =
      (series[topic].updated
        ? 'API · ' + series[topic].updated
        : 'Salinan lokal · ' + (topic === 'cerdas' ? '15' : '14') + ' Des 2026') +
      ' ' +
      icon('arrow-up-right', 15);
    const breaks = metric.cuts.map((value) => value.toLocaleString('id-ID'));
    const classes = metric.colors.map((color, i) => {
      const label =
        i === 0
          ? '&lt; ' + breaks[0]
          : i === 4
            ? '≥ ' + breaks[3]
            : breaks[i - 1] + ' – &lt;' + breaks[i];
      const count = Object.values(palette).filter((c) => c === color).length;
      return (
        '<div class="class-row"><i style="background:' +
        color +
        '"></i><span>' +
        label +
        '</span><span class="countbar"><i style="width:' +
        (count / rows.length) * 100 +
        '%;background:' +
        metric.tone +
        '"></i></span><b>' +
        count +
        '</b></div>'
      );
    });
    const none = rows.filter((r) => val(r) == null).length;
    if (none)
      classes.push(
        '<div class="class-row"><i class="void"></i><span>Data kosong</span><span></span><b>' +
          none +
          '</b></div>',
      );
    const unit = metric.suffix.trim();
    $('scaleKey').innerHTML =
      '<div class="key-head"><span>Legenda' +
      (unit ? ' (' + unit + ')' : '') +
      '</span><span>Wilayah</span></div>' +
      classes.join('');
    const notes = {
      hijau:
        'Rerata menghitung setiap wilayah dengan bobot sama. Nilai nol dipertahankan sesuai catatan DLH. Data kosong dikecualikan.',
      siaga:
        'Kerusakan mencakup rusak ringan dan berat pada semester II 2025. Garis jalan hanya menunjukkan jaringan. IRB menggunakan data 2024 yang mencakup 38 kode unik.',
      sehat:
        'Data puskesmas tahun 2025 dan penduduk semester II 2025. Rasio menunjukkan ketersediaan fasilitas per wilayah. Jarak tempuh, kapasitas, dan mutu layanan belum diukur.',
      cerdas:
        'Perbandingan memakai tabel Dinas Pendidikan semester I 2026 sesuai jenjang dan status pilihan. Rasio siswa per guru tidak menunjukkan ukuran kelas. Titik Satu Peta hanya menunjukkan lokasi dan tidak digunakan untuk menghitung rasio.',
      kerja:
        'Catatan terdaftar tahun 2025. Rasio membandingkan jumlah lowongan dengan pencari kerja. Penempatan dicatat terpisah.',
    };
    $('caveat').textContent = notes[topic];
    if (hovered) hover(null);
    renderRanking();
    paint();
    summary();
  }
  function summary() {
    const row = entry(),
      numbers = rows.map(val).filter(Number.isFinite);
    const avg = ['shown', 'water', 'risk'].includes(metric.key);
    const ratio = ratios[metric.key];
    let provincial;
    if (ratio) {
      const [numerator, denominator, factor] = ratio;
      const total = sum(rows.map((r) => r[denominator]));
      provincial = total ? (factor * sum(rows.map((r) => r[numerator]))) / total : null;
    } else provincial = avg ? mean(numbers) : numbers.length ? sum(numbers) : null;
    const n = row ? val(row) : provincial;
    const rankNote = row
      ? n != null
        ? 'Peringkat ' + rank(n) + ' dari ' + numbers.length
        : 'Data kosong'
      : avg
        ? 'Rerata ' + numbers.length + ' wilayah'
        : ratio
          ? 'Rasio provinsi'
          : 'Total ' + numbers.length + ' wilayah';
    const hint = row
      ? n == null
        ? topic === 'cerdas'
          ? 'Rasio kosong karena jumlah guru atau lembaga nol.'
          : 'Tidak ada angka pada sumber untuk periode ini.'
        : (avg ? 'Rerata wilayah' : ratio ? 'Rasio provinsi' : 'Total Jawa Timur') +
          ' · ' +
          metric.format(provincial)
      : 'Pilih kabupaten atau kota untuk melihat rinciannya.';
    $('insight').innerHTML =
      '<div class="summary-head"><span>' +
      icon(metric.icon, 17) +
      metric.label +
      '</span><small>' +
      period() +
      '</small></div><div class="summary-value"><strong>' +
      metric.format(n) +
      '</strong><b>' +
      rankNote +
      '</b></div><p>' +
      hint +
      '</p>';
    $('insight').style.setProperty('--tone', metric.tone);
    $('placeName').textContent = province();
    $('placeInfo').textContent = row ? 'Kode ' + row.code + ' · Jawa Timur' : '29 kabupaten · 9 kota';
    $('go').href =
      'https://www.google.com/maps/search/?' + new URLSearchParams({ api: '1', query: nameSearch() });
    $('go').setAttribute('aria-label', 'Buka ' + province() + ' di Google Maps');
  }
  function renderRanking() {
    ranking = [...rows].sort((a, b) => {
      const x = val(a),
        y = val(b);
      if (x == null || y == null)
        return Number(x == null) - Number(y == null) || a.id.localeCompare(b.id);
      return (descending ? y - x : x - y) || a.id.localeCompare(b.id);
    });
    const max = Math.max(1, ...rows.map(val));
    $('order').innerHTML =
      icon(descending ? 'arrow-down' : 'arrow-up', 15) + (descending ? 'Tertinggi' : 'Terendah');
    $('more').innerHTML =
      (all ? 'Ringkas' : 'Lihat semua 38') + icon(all ? 'arrow-up' : 'chevron-down', 15);
    $('more').setAttribute('aria-expanded', String(all));
    $('tiles').innerHTML = ranking
      .slice(0, all ? 38 : 5)
      .map((r) => {
        const v = val(r);
        return (
          '<button class="tile" id="tile' +
          r.id +
          '" data-id="' +
          r.id +
          '" aria-pressed="' +
          (r.id === selected) +
          '"><span>' +
          r.name +
          icon('chevron-right', 14) +
          '</span><b>' +
          metric.format(v) +
          '</b><span class="track"><i style="width:' +
          (100 * (v || 0)) / max +
          '%;background:' +
          metric.tone +
          '"></i></span></button>'
        );
      })
      .join('');
    $$('.tile').forEach((b) => {
      b.onclick = () => {
        choose(b.dataset.id);
        $('mapPanel').scrollIntoView({ block: 'nearest' });
      };
      b.onfocus = b.onmouseenter = () => localMap.focus(b.dataset.id);
      b.onblur = b.onmouseleave = () => localMap.focus(null);
    });
  }
  function choose(id, center = true) {
    if (id != null && !byID.has(id)) return;
    selected = id;
    dashboardNav.setRegion(id);
    hideList();
    search.value = '';
    search.blur();
    localMap.focus(null);
    if (!id) localMap.home();
    mark();
    summary();
    hover(null);
    updateLayers();
    if (center) {
      if (overlay && mode !== 'local') overlay.locate(id);
      else if (id) localMap.locate(id);
    }
    if (id && window.innerWidth < 890 && !expanded && center)
      $('mapPanel').scrollIntoView({ block: 'start' });
  }
  function notice(text) {
    $('alert').hidden = !text;
    $('alert').textContent = text;
  }
  function renderMode() {
    dashboardNav.keepSession(connecting || !!overlay);
    const local = mode === 'local';
    $$('[data-type]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.type === mode)));
    $('globeTitle').textContent = local ? (overlay ? 'Peta lokal' : 'Pratinjau lokal') : 'Google Maps';
    $('mapIntro').textContent = local
      ? 'Pilih wilayah untuk membaca data dari Open Data dan Satu Peta Jatim.'
      : 'Peta dasar Google Maps · ' + types[mode] + ' dengan lapisan Satu Peta Jatim.';
    $('localHost').hidden = !local;
    $('googleHost').hidden = local && !connecting;
    $('activation').hidden = !!overlay;
    $('baseMessage').textContent = navigator.onLine
      ? 'Google Maps sebagai peta dasar'
      : 'Peta lokal aktif · Sambungkan internet untuk Google Maps';
    $('baseDetails').hidden = !navigator.onLine;
    $('setup').hidden = !navigator.onLine;
    $('privacy').hidden = !navigator.onLine;
    if (local) {
      overlay?.paint({ points: null });
      localMap.resize();
      if (selected) localMap.locate(selected);
      else localMap.home();
    }
    hover(null);
    updateLayers();
  }
  function changeMode(next) {
    if (connecting) return;
    if (next !== 'local') {
      pendingType = next;
      if (!navigator.onLine) {
        notice('Google Maps memerlukan internet. Peta lokal tetap dapat digunakan.');
        return;
      }
      if (!overlay) {
        if (expanded) expand(false);
        $('baseMessage').textContent = 'Google Maps · ' + types[next];
        $('startKey').textContent = 'Aktifkan ' + types[next].toLowerCase();
        $('activation').scrollIntoView({ block: 'nearest' });
        $('browserKey').focus({ preventScroll: true });
        return;
      }
    }
    const fromLocal = mode === 'local';
    mode = next;
    notice('');
    renderMode();
    if (fromLocal && mode !== 'local') overlay.locate(selected);
  }
  function fallback(message) {
    overlay?.destroy();
    overlay = null;
    mode = 'local';
    renderMode();
    notice(message);
  }
  function setConnecting(busy) {
    connecting = busy;
    dashboardNav.keepSession(connecting || !!overlay);
    $('loading').hidden = !busy;
    $('startKey').disabled = busy;
    $('browserKey').disabled = busy;
    $('startKey').textContent = busy ? 'Memuat…' : 'Aktifkan';
    $$('[data-type],[data-sources]').forEach((b) => (b.disabled = busy));
  }
  async function startLayer(key) {
    if (connecting || overlay) return;
    if (!navigator.onLine) {
      notice('Sambungkan internet untuk mengaktifkan Google Maps.');
      return;
    }
    notice('');
    setConnecting(true);
    // fitBounds memerlukan ukuran sebenarnya saat peta pertama kali digambar.
    $('googleHost').style.visibility = 'hidden';
    $('googleHost').hidden = false;
    try {
      const controller = await loadGoogleLayer({
        container: $('googleHost'),
        key,
        boundaries: borders,
        roads: routes,
        select: (id) => choose(id, false),
        hover,
        schoolOptions,
        onError: fallback,
      });
      overlay = controller;
      mode = navigator.onLine ? pendingType : 'local';
      renderMode();
      if (mode !== 'local' && selected) overlay.locate(selected);
    } catch (e) {
      fallback(e.message || 'Google Maps belum dapat dimuat. Coba lagi atau gunakan peta lokal.');
    } finally {
      setConnecting(false);
      $('googleHost').hidden = mode === 'local';
      $('googleHost').style.visibility = '';
    }
  }
  function sources() {
    if (pop.open) pop.close();
    const target = topic;
    showSources(target, (payload) => {
      const reduced = window.mapBoundariesForDisplay(payload.boundaries);
      const updated =
        target === 'cerdas'
          ? { raw: payload.raw, points: payload.points }
          : { rows: attachNames(payload.rows, reduced) };
      const network = payload.roads || routes;
      overlay?.updateData(reduced, network);
      series[target] = { ...updated, updated: payload.updated };
      borders = reduced;

      routes = network;
      rebuild();
      refresh();
      if (mode === 'local' && selected) localMap.locate(selected);
    });
  }
  function exportKml() {
    try {
      const caption =
        topic === 'cerdas'
          ? 'Semester I 2026 · ' + $('grade').value + ' · ' + $('status').selectedOptions[0].textContent
          : period();
      const xml = window.createJatimKML({
        boundaries: borders,
        roads: routes,
        rows,
        metric,
        palette,
        period: caption,
        showRoads: showRoads(),
        showAreas: showAreas(),
        opacity: opacity(),
      });
      const url = URL.createObjectURL(
        new Blob([xml], { type: 'application/vnd.google-earth.kml+xml;charset=utf-8' }),
      );
      const a = document.createElement('a');
      a.href = url;
      a.download = 'jatim-' + metric.key + '-' + caption.replace(/[^a-z0-9]+/gi, '-') + '.kml';
      document.body.append(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 3000);
      notice(
        'KML siap diimpor ke Google My Maps.' + (showPoints() ? ' Titik sekolah tidak disertakan.' : ''),
      );
    } catch (e) {
      notice(e.message || 'KML tidak dapat dibuat.');
    }
  }
  let suggestions = [],
    position = -1;
  function hideList() {
    choices.hidden = true;
    position = -1;
    search.setAttribute('aria-expanded', 'false');
    search.removeAttribute('aria-activedescendant');
  }
  function list() {
    const q = search.value.toLowerCase().replace('kabupaten', 'kab.').trim();
    suggestions = regions.filter((r) => (r.name + ' ' + r.id + ' ' + r.code).toLowerCase().includes(q));
    position = -1;
    search.removeAttribute('aria-activedescendant');
    choices.innerHTML =
      suggestions
        .map(
          (r, i) =>
            '<div role="option" id="choice' +
            i +
            '" aria-selected="false" data-id="' +
            r.id +
            '">' +
            r.name +
            '<small>' +
            r.code +
            '</small></div>',
        )
        .join('') || '<p>Wilayah tidak ditemukan.</p>';
    search.setAttribute('aria-expanded', 'true');
    choices.hidden = false;
    choices.scrollTop = 0;
  }
  search.oninput = search.onfocus = search.onclick = list;
  search.onkeydown = (e) => {
    if (e.key === 'Escape') {
      hideList();
      return;
    }
    if (!['ArrowDown', 'ArrowUp', 'Enter'].includes(e.key)) return;
    e.preventDefault();
    if (choices.hidden) list();
    if (!suggestions.length) return;
    if (e.key === 'Enter') {
      choose(suggestions[Math.max(position, 0)].id);
      return;
    }
    position =
      position < 0
        ? e.key === 'ArrowDown'
          ? 0
          : suggestions.length - 1
        : (position + (e.key === 'ArrowDown' ? 1 : -1) + suggestions.length) % suggestions.length;
    $$('#choices [role=option]').forEach((n, i) =>
      n.setAttribute('aria-selected', String(i === position)),
    );
    search.setAttribute('aria-activedescendant', 'choice' + position);
    $('choice' + position).scrollIntoView({ block: 'nearest' });
  };
  choices.onmousedown = (e) => e.preventDefault();
  choices.onclick = (e) => {
    const r = e.target.closest('[data-id]');
    if (r) choose(r.dataset.id);
  };
  search.onblur = () =>
    setTimeout(() => {
      if (document.activeElement !== search) hideList();
    }, 140);
  $('province').onclick = () => choose(null);
  $('guide').onclick = $('keyHelp').onclick = () => {
    $('how').hidden = false;
    $('schoolDetails').hidden = true;
    $('popTitle').textContent = 'Panduan peta dasar';
    $('fileHint').hidden = location.protocol !== 'file:';
    pop.showModal();
    pop.scrollTop = 0;
  };
  $('close').onclick = () => pop.close();
  $('setup').onsubmit = (e) => {
    e.preventDefault();
    const key = $('browserKey').value.trim();
    $('browserKey').value = '';
    startLayer(key);
  };
  $('kml').onclick = exportKml;
  $$('[data-sources]').forEach((b) => (b.onclick = sources));
  $$('[data-type]').forEach((b) => (b.onclick = () => changeMode(b.dataset.type)));
  for (const id of ['indicator', 'year', 'gender', 'grade', 'status']) $(id).onchange = refresh;
  $('points').onchange = () => {
    syncSchoolLink();
    updateLayers();
  };
  $('lines').onchange = () => {
    roadChoice = showRoads();
    updateLayers();
  };
  $('areas').onchange = updateLayers;
  $('opacity').oninput = updateLayers;
  $('more').onclick = () => {
    all = !all;
    renderRanking();
  };
  $('order').onclick = () => {
    descending = !descending;
    renderRanking();
  };
  function expand(value) {
    expanded = value;
    $('mapPanel').classList.toggle('expanded', value);
    $$('.top,.explore-title,#activation,.thematic,.ranking,footer').forEach((n) => (n.inert = value));
    $('big').innerHTML = icon(value ? 'minimize' : 'maximize', 18);
    $('big').title = value ? 'Kembali ke halaman' : 'Perbesar tampilan peta';
    $('big').setAttribute('aria-label', $('big').title);
    localMap.resize();
  }
  $('big').onclick = () => expand(!expanded);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && expanded && !pop.open) expand(false);
  });
  window.addEventListener('offline', () => {
    mode = 'local';
    renderMode();
    notice('Koneksi terputus. Peta lokal aktif.');
  });
  window.addEventListener('online', () => {
    if (overlay) changeMode(pendingType);
    else {
      renderMode();
      notice('Koneksi tersedia. Aktifkan Google Maps untuk memakai peta dasar daring.');
    }
  });
  rebuild();
  refresh();
  renderMode();
})();
