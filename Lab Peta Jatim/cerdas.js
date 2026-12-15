(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const all = (query) => Array.from(document.querySelectorAll(query));
  const { fmt, attachNames, browsePoints, legend } = petaUI;
  const integer = (n) => fmt(n, 0);
  const params = new URLSearchParams(location.search);
  const grades = all('[data-grade]');
  for (const el of all('[data-icon]')) el.outerHTML = icon(el.dataset.icon, 18);
  const status = $('status'),
    indicator = $('indicator'),
    district = $('district');
  const search = $('schoolSearch'),
    extra = $('extra');
  const defaultIntro = $('byline').textContent.trim();
  const allSchools = new Option('Semua wilayah', '');
  district.add(allSchools);
  const codes = params.getAll('wilayah');
  let grade = grades.find((el) => el.dataset.grade === params.get('jenjang'))?.dataset.grade || 'SMK';
  if (['Negeri', 'Swasta'].includes(params.get('status'))) status.value = params.get('status');
  let metrics = cerdas.metrics(grade);
  for (const { label, key } of Object.values(metrics)) indicator.add(new Option(label, key));
  if (Object.hasOwn(metrics, params.get('indikator'))) indicator.value = params.get('indikator');
  const regions = attachNames(cerdas.build(), batas.local);
  const names = new Map(regions.map((r) => [r.id, r.name]));
  for (const row of regions.sort((a, b) => a.name.localeCompare(b.name, 'id')))
    district.add(new Option(row.name, row.id));

  // Tampilkan contoh Sidoarjo tanpa menyimpan pilihan baru sebelum ada interaksi.
  let selected = codes.length === 1 && names.has(codes[0]) ? codes[0] : null;
  let locationMode = params.get('titik') === '1';
  let view, raw, borders, rows, province, ranked, points;
  let ascending = false,
    expanded = false,
    showAll = false;
  let previousRegion,
    visible = [],
    activeSchool = null,
    page = 0,
    cluster = null;
  const perPage = 5;
  const metric = () => metrics[indicator.value];
  const currentID = () => selected || (locationMode ? null : '3515');
  const current = () => rows.find((r) => r.id === currentID());
  const statusText = () => status.options[status.selectedIndex].text;
  const layer = createSchoolLayer({ onPick: pickGroup, label: (id) => names.get(id) });
  const isSmall = () => matchMedia('(max-width:845px)').matches;
  const topic = () => grade + ' · ' + statusText();
  function mount(data) {
    const nextBorders = data.updated ? reduceBorders(data.boundaries) : data.boundaries;
    raw = data.raw;
    borders = nextBorders;
    points = [...data.points].sort((a, b) => a.name.localeCompare(b.name, 'id'));
    $('sourceTime').innerHTML =
      (data.updated ? 'Data API · ' + data.updated : 'Salinan lokal · 15 Des 2026') +
      ' ' +
      icon('arrow-up-right', 15);
    layer.destroy();
    view?.destroy();
    view = createMap({
      show: (id) => choose(id, 'map'),
      tip: (r) =>
        '<strong>' +
        r.name +
        '</strong>' +
        (locationMode
          ? 'Pilih untuk melihat sekolah'
          : metric().label + ' · ' + metric().format(r[metric().key])),
      boundaries: borders,
      roads: { features: [] },
      maxZoom: 60,
      onView: layer.draw,
      highlight(id) {
        document.querySelector('#table .linked')?.classList.remove('linked');
        if (id) $('rank' + id)?.classList.add('linked');
      },
    });
    browsePoints('#regions path');
    render();
  }
  function render() {
    metrics = cerdas.metrics(grade);
    rows = attachNames(cerdas.build(raw, grade, status.value), borders);
    const sum = (key) => rows.reduce((total, r) => total + r[key], 0);
    const students = sum('students'),
      teachers = sum('teachers'),
      schools = sum('schools');
    province = {
      students,
      teachers,
      schools,
      perTeacher: teachers ? students / teachers : null,
      perSchool: schools ? students / schools : null,
    };
    for (const el of grades) el.setAttribute('aria-pressed', el.dataset.grade === grade);
    const { key } = metric();
    ranked = rows
      .slice()
      .sort((a, b) => (b[key] ?? -1) - (a[key] ?? -1) || a.name.localeCompare(b.name, 'id'));
    table();
    paint();
  }
  function paint() {
    const { students, teachers, schools } = province;
    const figures = locationMode
      ? [
          ['map-pin', '#a86200', 'Titik sekolah', integer(points.length)],
          ['school', '#087c62', 'Negeri', integer(points.filter((s) => s.status === 'Negeri').length)],
          ['school', '#a4570e', 'Swasta', integer(points.filter((s) => s.status === 'Swasta').length)],
          ['map', '#167ab6', 'Kabupaten/kota', integer(new Set(points.map((s) => s.id)).size)],
        ]
      : [
          ['graduation-cap', '#a86200', 'Siswa ' + grade, integer(students)],
          ['book-open', '#167ab6', 'Guru ' + grade, integer(teachers)],
          ['school', '#0b8064', 'Lembaga ' + grade, integer(schools)],
          ['users', '#7851b2', 'Siswa per guru', fmt(province.perTeacher)],
        ];
    $('metrics').innerHTML = figures
      .map(
        ([glyph, color, label, value]) =>
          '<article><div class="metricicon" style="--tint:' +
          color +
          '">' +
          icon(glyph, 24) +
          '</div><div><div class="kpi-title">' +
          label +
          '</div><div class="kpi-value">' +
          value +
          '</div></div></article>',
      )
      .join('');
    $('grades').hidden = locationMode;
    $('schoolBadge').hidden = !locationMode;
    document.querySelector('.tablecard').hidden = locationMode;
    document.querySelector('.minor-actions [data-csv]').hidden = locationMode;
    $('period').textContent = locationMode ? 'Tahun lokasi tidak tercantum' : 'Semester I 2026';
    $('byline').textContent = locationMode
      ? 'Telusuri sekolah negeri dan swasta berdasarkan nama, kecamatan, atau NPSN. Pilih angka di peta untuk membuka daftar sekolah.'
      : defaultIntro;
    const m = metric();
    $('numbers').setAttribute('aria-pressed', !locationMode);
    $('locations').setAttribute('aria-pressed', locationMode);
    $('indicatorWrap').hidden = $('metricsDetail').hidden = locationMode;
    $('pointTitle').hidden = $('directory').hidden = !locationMode;
    $('mapPanel').classList.toggle('points', locationMode);
    allSchools.hidden = !locationMode;
    layer.set([]);
    view.paint(rows, m, null, false);
    if (locationMode) {
      $('legend').innerHTML =
        '<div class="school-key"><span><i></i>Negeri</span><span><i></i>Swasta</span><span><i>5</i>Jumlah lokasi berdekatan</span></div>';
      $('mapNote').textContent = 'Semua jenjang · Pilih angka untuk membuka daftar sekolah.';
    } else {
      $('legend').innerHTML = legend(m);
      $('mapNote').innerHTML = rows.some((r) => r[m.key] == null)
        ? '<i class="void"></i>Rasio tidak tersedia karena pembagi nol.'
        : 'Pilih wilayah untuk membandingkan dengan Jawa Timur.';
    }
    details();
  }
  function updateLinks() {
    const opts = { tema: 'cerdas', indikator: metric().key, jenjang: grade, status: status.value };
    if (locationMode) opts.titik = '1';
    dashboardNav.setRegion(selected);
    dashboardNav.setMap(opts);
    const query = new URLSearchParams(opts);
    if (currentID()) query.set('wilayah', currentID());
    $('districtMap').href = 'maps.html?' + query;
    if (location.protocol !== 'file:') {
      const url = new URL(location.href);
      for (const [k, v] of Object.entries({
        wilayah: selected,
        indikator: opts.indikator,
        jenjang: grade,
        status: opts.status,
        titik: opts.titik,
      })) {
        if (v) url.searchParams.set(k, v);
        else url.searchParams.delete(k);
      }
      history.replaceState(null, '', url);
    }
  }
  function rank(r) {
    const k = metric().key;
    return r[k] == null ? '—' : ranked.findIndex((a) => a[k] === r[k]) + 1;
  }
  function selection() {
    const id = currentID();
    district.value = id || '';
    $('locate').disabled = !id;
    for (const p of all('#regions path')) p.setAttribute('aria-pressed', p.dataset.id === id);
    for (const row of all('#table tbody tr')) row.classList.toggle('selected', row.id === 'rank' + id);
    $('selection')?.remove();
    if (id) {
      const ring = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      ring.id = 'selection';
      ring.setAttribute('d', $('area' + id).getAttribute('d'));
      $('outlines').insertBefore(ring, $('trace'));
    }
    updateLinks();
  }
  function details() {
    selection();
    if (locationMode) {
      filterPoints();
      return;
    }
    const r = current(),
      m = metric(),
      v = r[m.key];
    $('focusLabel').innerHTML = icon('map-pin', 15) + r.name + ' · ' + m.format(v);
    const count = ranked.filter((a) => a[m.key] != null).length;
    $('report').innerHTML =
      '<div class="edu-score"><div>' +
      m.label +
      '<strong>' +
      m.format(v) +
      '</strong></div><div><b>' +
      (v == null ? 'Tidak tersedia' : 'Urutan ' + rank(r) + ' dari ' + count) +
      '</b><span>Jatim · ' +
      m.format(province[m.key]) +
      '</span></div></div>' +
      '<dl>' +
      ['students', 'teachers', 'schools']
        .map(
          (k) =>
            '<div><dt>' +
            { students: 'Siswa', teachers: 'Guru', schools: 'Lembaga' }[k] +
            '</dt><dd>' +
            integer(r[k]) +
            '</dd></div>',
        )
        .join('') +
      '</dl>';
    extra.max = grade === 'PK-PLK' ? 50 : 500;
    extra.value = Math.min(Number(extra.value), Number(extra.max));
    $('maxTeachers').textContent = extra.max;
    simulate();
  }
  function simulate() {
    const r = current(),
      n = Number(extra.value);
    const result = cerdas.simulate(r, n);
    const valid = r.teachers > 0 && r.schools > 0;
    extra.disabled = !valid;
    $('reset').disabled = !valid || n === 0;
    $('extraValue').textContent = valid ? '+' + n : '—';
    extra.setAttribute('aria-valuetext', n + ' guru');
    extra.style.setProperty('--progress', valid ? (n / Number(extra.max)) * 100 + '%' : '0%');
    $('result').innerHTML = valid
      ? '<div>Rasio awal<b>' +
        fmt(r.perTeacher) +
        '</b></div>' +
        icon('arrow-right', 20) +
        '<div>Setelah simulasi<b>' +
        fmt(result) +
        '</b></div><small>Siswa per guru · ' +
        integer(r.teachers + n) +
        ' guru setelah simulasi</small>'
      : 'Simulasi tidak tersedia karena tidak ada guru atau lembaga yang tercatat untuk pilihan ini.';
  }
  function choose(id, from) {
    selected = id || null;
    if (from === 'table') locationMode = false;
    search.value = '';
    if (from !== 'map') view.home();
    if (from === 'table') paint();
    else details();
    if (locationMode && id) view.locate(id);
    if (expanded) return;
    if (from === 'table') $('mapPanel').scrollIntoView({ block: 'start' });
    if (from === 'map' && isSmall()) $('analysisPanel').scrollIntoView({ block: 'nearest' });
  }

  // Satu Peta tidak mencantumkan jenjang maupun periode untuk lokasi sekolah.
  function filterPoints() {
    activeSchool = cluster = null;
    const q = search.value.trim().toLowerCase();
    visible = points.filter(
      (s) =>
        (!selected || s.id === selected) &&
        (status.value === 'Semua' || status.value === s.status) &&
        (!q || [s.name, s.npsn, s.district, names.get(s.id)].join(' ').toLowerCase().includes(q)),
    );
    $('pointTitle').querySelector('span').textContent = integer(visible.length) + ' lokasi sekolah';
    $('focusLabel').innerHTML =
      icon('map-pin', 15) + (names.get(selected) || 'Jawa Timur') + ' · ' + statusText();
    page = 0;
    layer.set(visible);
    schoolList();
  }
  function pickGroup(group) {
    if (expanded) expand(false);
    if (group.length === 1) {
      pickSchool(group[0]);
      return;
    }
    if (activeSchool) return;
    cluster = group;
    page = 0;
    schoolList();
    if (isSmall()) $('directory').scrollIntoView({ block: 'nearest' });
  }
  function pickSchool(item) {
    if (activeSchool) return;
    previousRegion = selected;
    activeSchool = item;
    selected = item.id;
    selection();
    layer.set([item], item.npsn);
    $('pointTitle').querySelector('span').textContent = 'Lokasi sekolah';
    view.centerOn(item.lon, item.lat, 38);
    $('focusLabel').textContent = item.name;
    schoolList();
    if (isSmall()) $('mapPanel').scrollIntoView({ block: 'start' });
  }
  function schoolList() {
    const list = cluster || visible;
    const container = $('schoolResult');
    $('schoolCount').textContent = activeSchool
      ? 'Lokasi terpilih'
      : integer(list.length) + (cluster ? ' sekolah dalam kelompok' : ' sekolah ditemukan');
    $('clearSchools').textContent = activeSchool ? 'Kembali' : cluster ? 'Semua hasil' : 'Atur ulang';
    container.replaceChildren();
    const pages = Math.ceil(list.length / perPage);
    $('paging').hidden = !!activeSchool || pages <= 1;
    $('page').textContent = 'Halaman ' + (page + 1) + ' dari ' + pages;
    $('back').disabled = page === 0;
    $('next').disabled = page + 1 >= pages;
    if (activeSchool) {
      const item = activeSchool;
      const card = document.createElement('div');
      card.className = 'school-card';
      const title = document.createElement('h3');
      title.textContent = item.name;
      card.append(title);
      for (const text of [
        item.status + ' · NPSN ' + item.npsn,
        'Kec. ' + item.district + ' · ' + names.get(item.id),
        item.lat + ', ' + item.lon,
      ]) {
        const row = document.createElement('p');
        row.textContent = text;
        card.append(row);
      }
      const link = document.createElement('a');
      link.href =
        'https://www.google.com/maps/search/?api=1&query=' +
        encodeURIComponent(item.lat + ',' + item.lon);
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.className = 'tiny';
      link.innerHTML = 'Buka koordinat ' + icon('arrow-up-right', 15);
      card.append(link);
      container.append(card);
      return;
    }
    if (!list.length)
      container.textContent =
        'Nama atau NPSN tidak ditemukan. Coba pencarian lain atau pilih semua wilayah.';
    for (const item of list.slice(page * perPage, (page + 1) * perPage)) {
      const button = document.createElement('button'),
        name = document.createElement('b'),
        subtitle = document.createElement('span');
      name.textContent = item.name;
      subtitle.textContent = item.district + ' · ' + names.get(item.id) + ' · ' + item.status;
      button.append(name, subtitle);
      button.onclick = () => pickSchool(item);
      container.append(button);
    }
  }
  function mode(value) {
    if (locationMode === value) return;
    locationMode = value;
    search.value = '';
    view.home();
    paint();
    if (locationMode && selected) view.locate(selected);
  }

  function filtered() {
    const q = $('search')
      .value.toLowerCase()
      .trim()
      .replace(/^kabupaten\s+/, 'kab. ');
    const result = ranked.filter((r) => (r.name + ' ' + r.id + ' ' + r.code).toLowerCase().includes(q));
    if (!ascending) return result;
    const k = metric().key;
    return result.sort(
      (a, b) => (a[k] ?? Infinity) - (b[k] ?? Infinity) || a.name.localeCompare(b.name, 'id'),
    );
  }
  function table() {
    const m = metric();
    const list = filtered(),
      displayed = showAll ? list : list.slice(0, 8);
    const top = ranked[0][m.key] || 1;
    $('order').innerHTML =
      icon(ascending ? 'arrow-up' : 'arrow-down', 16) + (ascending ? 'Terendah' : 'Tertinggi');
    $('rankingNote').textContent = topic() + ' · ' + m.label + ' · Semester I 2026';
    const others = Object.values(metrics).filter((col) => col.key !== m.key);
    $('rankMetric').textContent = m.label;
    $('rankMetric').setAttribute('aria-sort', ascending ? 'ascending' : 'descending');
    const head = $('table').tHead.rows[0];
    while (head.cells.length > 2) head.deleteCell(-1);
    for (const col of others) {
      const th = document.createElement('th');
      th.scope = 'col';
      th.textContent = col.label;
      head.append(th);
    }
    $('table').tBodies[0].innerHTML =
      displayed
        .map((r) => {
          const v = r[m.key];
          const color = m.colors[m.cuts.filter((c) => v >= c).length];
          return (
            '<tr id="rank' +
            r.id +
            '" class="' +
            (r.id === currentID() ? 'selected' : '') +
            '"><td><button data-id="' +
            r.id +
            '"><span class="place">' +
            rank(r) +
            '</span>' +
            r.name +
            '</button></td>' +
            '<td><div class="gauge"><span><i style="width:' +
            (100 * (v ?? 0)) / top +
            '%;background:' +
            color +
            '"></i></span><b>' +
            m.format(v) +
            '</b></div></td>' +
            others.map((col) => '<td>' + col.format(r[col.key]) + '</td>').join('') +
            '</tr>'
          );
        })
        .join('') ||
      '<tr><td class="empty" colspan="6">Tidak ada wilayah yang cocok dengan pencarian.</td></tr>';
    for (const b of all('#table [data-id]')) {
      b.onmouseenter = b.onfocus = () => view.focus(b.dataset.id);
      b.onmouseleave = b.onblur = () => view.focus(null);
      b.onclick = () => choose(b.dataset.id, 'table');
    }
    $('total').textContent = displayed.length + ' dari ' + list.length + ' wilayah';
    $('more').hidden = list.length <= 8;
    $('more').textContent = showAll ? 'Tampilkan ringkas' : 'Tampilkan semua';
    for (const b of all('[data-csv]')) b.disabled = !list.length;
  }
  function download() {
    const content = [
      [
        'kode',
        'wilayah',
        'periode',
        'jenjang',
        'status',
        'siswa',
        'guru',
        'lembaga',
        'siswa_per_guru',
        'siswa_per_lembaga',
      ],
    ];
    for (const r of filtered()) {
      content.push([
        r.id,
        r.name,
        '2026-S1',
        grade,
        status.value,
        r.students,
        r.teachers,
        r.schools,
        r.perTeacher?.toFixed(2),
        r.perSchool?.toFixed(1),
      ]);
    }
    const href = URL.createObjectURL(
      new Blob(['\ufeff', content.map((r) => r.join(',')).join('\r\n')], {
        type: 'text/csv;charset=utf-8',
      }),
    );
    const link = document.createElement('a');
    link.href = href;
    link.download = 'jatim-cerdas-' + grade + '-' + status.value + '-2026-S1.csv';
    link.click();
    setTimeout(() => URL.revokeObjectURL(href), 1500);
  }
  function expand(state) {
    expanded = state;
    $('mapPanel').classList.toggle('expanded', state);
    const btn = $('expandMap');
    btn.innerHTML = icon(state ? 'minimize' : 'maximize', 17);
    btn.title = state ? 'Kembali ke dashboard' : 'Perbesar tampilan peta';
    btn.setAttribute('aria-label', btn.title);
    for (const el of all('.top,.hero,.statusbar,#metrics,#analysisPanel,.tablecard,footer'))
      el.inert = state;
    view.resize();
  }
  $('expandMap').onclick = () => expand(!expanded);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && expanded && !document.querySelector('dialog[open]')) expand(false);
  });
  $('numbers').onclick = () => mode(false);
  $('locations').onclick = () => mode(true);
  $('clearSchools').onclick = () => {
    if (activeSchool) {
      selected = previousRegion;
      activeSchool = null;
      selection();
      layer.set(visible);
      $('pointTitle').querySelector('span').textContent = integer(visible.length) + ' lokasi sekolah';
      $('focusLabel').textContent = (names.get(selected) || 'Jawa Timur') + ' · ' + statusText();
      view.home();
      if (selected) view.locate(selected);
      schoolList();
    } else if (cluster) {
      cluster = null;
      page = 0;
      schoolList();
    } else {
      search.value = '';
      choose(null, 'picker');
    }
  };
  $('back').onclick = () => {
    page--;
    schoolList();
  };
  $('next').onclick = () => {
    page++;
    schoolList();
  };
  search.oninput = () => {
    if (activeSchool) {
      selected = previousRegion;
      selection();
    }
    filterPoints();
    view.home();
    if (visible.length === 1) view.centerOn(visible[0].lon, visible[0].lat, 10);
    else if (selected) view.locate(selected);
  };
  indicator.onchange = render;
  status.onchange = () => {
    view.home();
    render();
    if (locationMode && selected) view.locate(selected);
  };
  for (const b of grades)
    b.onclick = () => {
      grade = b.dataset.grade;
      if (locationMode) {
        locationMode = false;
        view.home();
      }
      render();
    };
  district.onchange = () => choose(district.value, 'picker');
  $('locate').onclick = () => {
    view.locate(currentID());
    $('mapPanel').scrollIntoView({ block: 'nearest' });
  };
  extra.oninput = simulate;
  $('reset').onclick = () => {
    extra.value = 0;
    simulate();
  };
  $('search').oninput = () => {
    showAll = false;
    table();
  };
  $('order').onclick = () => {
    ascending = !ascending;
    table();
  };
  $('more').onclick = () => {
    showAll = !showAll;
    table();
    if (!showAll) document.querySelector('.tablecard').scrollIntoView({ block: 'nearest' });
  };
  for (const b of all('[data-csv]')) b.onclick = download;
  for (const b of all('[data-sources]'))
    b.onclick = () => {
      $('pop').close();
      showSources('cerdas', mount);
    };
  for (const b of all('[data-guide]'))
    b.onclick = () => {
      $('pop').showModal();
      $('pop').scrollTop = 0;
    };
  $('close').onclick = () => $('pop').close();
  mount({ raw: cerdas.raw, points: sekolah.local, boundaries: batas.local });
  if (locationMode && selected) view.locate(selected);
})();
