(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const all = (selector) => Array.from(document.querySelectorAll(selector));
  const { health, fmt, browsePoints, attachNames } = petaUI;
  const num = (value) => fmt(value, 0);
  for (const el of all('[data-icon]')) el.outerHTML = icon(el.dataset.icon, el.closest('nav') ? 19 : 18);

  const params = new URLSearchParams(location.search);
  const codes = params.getAll('wilayah');
  const initial = codes.length === 1 ? codes[0] : null;
  let rows = sehat.build();
  let selected = rows.some((r) => r.id === initial) ? initial : '3507';
  dashboardNav.setRegion(initial === selected ? initial : null);
  let view,
    expanded = false,
    ranked,
    provincial;
  let showAll = false,
    descending = true,
    lisa = false,
    available = true;
  const indicator = $('indicator'),
    district = $('district');
  for (const m of Object.values(health)) indicator.add(new Option(m.label, m.key));
  if (Object.hasOwn(health, params.get('indikator'))) indicator.value = params.get('indikator');
  const groups = { LL: 'Rendah–rendah', NS: 'Tidak signifikan', HH: 'Tinggi–tinggi' };
  const series = Object.keys(groups);
  const clusters = {
    label: 'Klaster LISA',
    key: 'classification',
    colors: ['#e6a23e', '#cbd5de', '#137c6c'],
    cuts: [1, 2],
    format: (n) => groups[series[n]],
  };
  function active() {
    return lisa ? health.per100k : health[indicator.value];
  }
  function byID(id) {
    return rows.find((r) => r.id === id);
  }
  function ranking(row) {
    const key = active().key;
    return 1 + ranked.findIndex((r) => r[key] === row[key]);
  }
  function color(row) {
    const m = lisa ? clusters : active();
    return m.colors[m.cuts.filter((t) => row[m.key] >= t).length];
  }
  function tooltip(row) {
    const m = active();
    return (
      '<strong>' +
      row.name +
      '</strong>' +
      m.label +
      ' · ' +
      m.format(row[m.key]) +
      (lisa ? '<br>Klaster LISA · ' + groups[row.cluster] : '')
    );
  }
  function mount(data, boundaries, updated) {
    const next = attachNames(data, boundaries);
    const borders = updated ? reduceBorders(boundaries) : boundaries;
    available = sehat.lisaMatches(next);
    if (!available) lisa = false;
    rows = next.map((r) => ({ ...r, classification: series.indexOf(r.cluster) }));
    district.replaceChildren();
    const alpha = [...rows].sort((a, b) => a.name.localeCompare(b.name, 'id'));
    for (const r of alpha) district.add(new Option(r.name, r.id));
    $('clusters').disabled = !available;
    $('clusters').title = available
      ? 'Klaster rasio per 100.000 jiwa'
      : 'Rasio berubah sejak analisis awal';
    $('sourceTime').innerHTML =
      (updated ? 'API · ' + updated : 'Salinan lokal · 14 Des 2026') + ' ' + icon('arrow-up-right', 15);
    view?.destroy();
    view = createMap({
      show: (id) => choose(id, 'map'),
      tip: tooltip,
      boundaries: borders,
      roads: { features: [] },
      highlight(id) {
        for (const el of all('#table .linked')) el.classList.remove('linked');
        if (id) $('rank' + id)?.classList.add('linked');
      },
    });
    browsePoints('#regions path');
    summary();
    render();
  }
  function summary() {
    const sum = (key) => rows.reduce((total, r) => total + r[key], 0);
    const clinics = sum('clinics'),
      population = sum('population');
    provincial = {
      clinics,
      population,
      inpatient: sum('inpatient'),
      outpatient: sum('outpatient'),
      per100k: (clinics * 100000) / population,
      perArea: (clinics * 1000) / sum('area'),
      perClinic: population / clinics,
    };
    const cards = [
      ['hospital', '#754cbc', 'Total puskesmas', num(clinics), 'unit'],
      ['users', '#0a78b2', 'Jumlah penduduk', num(population), 'jiwa'],
      ['map-pin', '#087b61', 'Per 100.000 jiwa', fmt(provincial.per100k), 'unit'],
      ['user-round-search', '#ba5b1d', 'Penduduk per puskesmas', num(provincial.perClinic), 'jiwa'],
    ];
    $('metrics').innerHTML = cards
      .map(
        ([glyph, tone, label, value, unit]) =>
          '<article><div class="metricicon" style="--tint:' +
          tone +
          '">' +
          icon(glyph, 24) +
          '</div>' +
          '<div><div class="kpi-title">' +
          label +
          '</div><div class="kpi-value">' +
          value +
          '<small>' +
          unit +
          '</small></div></div></article>',
      )
      .join('');
  }
  function displayLegend() {
    const m = active();
    const labels = lisa
      ? series.map(
          (group) => groups[group] + ' (' + rows.filter((r) => r.cluster === group).length + ')',
        )
      : [
          '&lt; ' + fmtCut(m.cuts[0]),
          ...m.cuts.slice(1).map((n, i) => fmtCut(m.cuts[i]) + '–&lt;' + fmtCut(n)),
          '≥ ' + fmtCut(m.cuts.at(-1)),
        ];
    function fmtCut(n) {
      if (n >= 100000) return num(n / 1000) + ' rb';
      return n.toLocaleString('id-ID');
    }
    const colors = lisa ? clusters.colors : m.colors;
    const title = lisa ? 'Klaster puskesmas per 100.000 jiwa' : m.label;
    $('legend').innerHTML =
      '<div class="legend-single' +
      (lisa ? ' lisa-key' : '') +
      '"><b>' +
      title +
      '</b>' +
      labels
        .map((text, i) => '<span><i style="background:' + colors[i] + '"></i>' + text + '</span>')
        .join('') +
      '</div>';
    $('mapNote').textContent = !available
      ? 'Rasio berubah. Klaster LISA perlu dihitung ulang.'
      : lisa
        ? 'Moran’s I = 0,292 · 9.999 permutasi · LISA lokal p < 0,05'
        : 'Pilih wilayah di peta untuk melihat rinciannya.';
  }
  function render() {
    const m = active();
    ranked = [...rows].sort((a, b) => b[m.key] - a[m.key] || a.name.localeCompare(b.name, 'id'));
    $('numbers').setAttribute('aria-pressed', String(!lisa));
    $('clusters').setAttribute('aria-pressed', String(lisa));
    indicator.disabled = lisa;
    indicator.value = m.key;
    view.paint(rows, lisa ? clusters : m, null, false);
    displayLegend();
    table();
    details();
  }
  function choose(id, from) {
    selected = id;
    dashboardNav.setRegion(id);
    if (from !== 'map') view.home();
    details();
    if (expanded) return;
    if (from === 'table') $('mapPanel').scrollIntoView({ block: 'start' });
    if (from === 'map' && matchMedia('(max-width: 845px)').matches)
      $('analysisPanel').scrollIntoView({ block: 'nearest' });
  }
  function details() {
    const r = byID(selected),
      m = active();
    district.value = selected;
    for (const path of all('#regions path'))
      path.setAttribute('aria-pressed', String(path.dataset.id === selected));
    for (const row of all('#table tbody tr'))
      row.classList.toggle('selected', row.id === 'rank' + selected);
    const ring = $('selection') || document.createElementNS('http://www.w3.org/2000/svg', 'path');
    ring.id = 'selection';
    ring.setAttribute('d', $('area' + selected).getAttribute('d'));
    $('outlines').insertBefore(ring, $('trace'));
    $('focusLabel').innerHTML =
      icon('map-pin', 15) + r.name + ' · ' + (lisa ? groups[r.cluster] : m.format(r[m.key]));
    const options = { indikator: m.key, tema: 'sehat' };
    dashboardNav.setMap(options);
    $('districtMap').href = 'maps.html?' + new URLSearchParams({ ...options, wilayah: selected });
    const fraction = ((100 * r.inpatient) / r.clinics).toFixed(2);
    const stats = [
      ['Penduduk', num(r.population) + ' jiwa'],
      ['Luas wilayah', fmt(r.area, 1) + ' km²'],
      ['Per 100.000 jiwa', fmt(r.per100k)],
      ['Per 1.000 km²', fmt(r.perArea, 1)],
      ['Penduduk per puskesmas', num(r.perClinic) + ' jiwa'],
      ['Klaster LISA', groups[r.cluster] || 'Belum dihitung'],
    ];
    const absolute = ['clinics', 'inpatient', 'outpatient', 'population'].includes(m.key);
    const reference = absolute ? 'Total Jatim' : 'Rasio Jatim';
    const comparison = provincial[m.key]
      ? fmt((100 * r[m.key]) / provincial[m.key], absolute ? 2 : 0) +
        '% dari ' +
        (absolute ? 'total' : 'rasio') +
        ' provinsi'
      : '—';
    $('report').innerHTML =
      '<div class="score"><div>' +
      m.label +
      '<b>' +
      m.format(r[m.key]) +
      '</b></div>' +
      '<div><strong>Peringkat ' +
      ranking(r) +
      ' dari ' +
      rows.length +
      '</strong><span>' +
      reference +
      ' · ' +
      m.format(provincial[m.key]) +
      '</span></div></div>' +
      '<p class="compare">' +
      comparison +
      '</p>' +
      '<div class="breakdown"><p><strong>' +
      num(r.clinics) +
      ' puskesmas</strong></p>' +
      '<div class="share" aria-hidden="true"><i style="width:' +
      fraction +
      '%"></i></div>' +
      '<div class="categories"><span>Rawat inap <b>' +
      num(r.inpatient) +
      '</b></span><span>Nonrawat inap <b>' +
      num(r.outpatient) +
      '</b></span></div></div>' +
      '<dl>' +
      stats.map(([label, value]) => '<div><dt>' + label + '</dt><dd>' + value + '</dd></div>').join('') +
      '</dl>';
  }
  function filtered() {
    const q = $('search')
      .value.trim()
      .toLowerCase()
      .replace(/^kabupaten\s+/, 'kab. ');
    const list = ranked.filter((r) => (r.name + ' ' + r.id + ' ' + r.code).toLowerCase().includes(q));
    return descending ? list : list.reverse();
  }
  function table() {
    const m = active(),
      list = filtered(),
      top = ranked[0][m.key] || 1;
    const slice = showAll ? list : list.slice(0, 8);
    $('order').innerHTML =
      icon(descending ? 'arrow-down' : 'arrow-up', 16) + (descending ? 'Tertinggi' : 'Terendah');
    $('rankingNote').textContent = m.label + ' · Pilih nama wilayah untuk melihat rincian.';
    const columns = {
      clinics: 'Puskesmas',
      inpatient: 'Rawat inap',
      outpatient: 'Nonrawat inap',
      population: 'Penduduk',
    };
    const extra = Object.keys(columns).map((key) => (key === m.key ? 'per100k' : key));
    extra.forEach((key, index) => {
      $('table').tHead.rows[0].cells[index + 2].textContent = columns[key] || 'Per 100.000 jiwa';
    });
    $('rankMetric').textContent = m.label;
    $('rankMetric').setAttribute('aria-sort', descending ? 'descending' : 'ascending');
    $('table').tBodies[0].innerHTML =
      slice
        .map(
          (r) =>
            '<tr id="rank' +
            r.id +
            '" class="' +
            (r.id === selected ? 'selected' : '') +
            '"><td><button data-id="' +
            r.id +
            '"><span class="place">' +
            ranking(r) +
            '</span>' +
            r.name +
            '</button></td>' +
            '<td><div class="gauge"><span><i style="width:' +
            (100 * r[m.key]) / top +
            '%;background:' +
            color(r) +
            '"></i></span><b>' +
            m.format(r[m.key]) +
            '</b></div></td>' +
            extra.map((key) => '<td>' + fmt(r[key], key === 'per100k' ? 2 : 0) + '</td>').join('') +
            '<td>' +
            fmt(r.area, 1) +
            '</td></tr>',
        )
        .join('') ||
      '<tr><td class="empty" colspan="7">Wilayah tidak ditemukan. Coba nama atau kode lain.</td></tr>';
    for (const btn of all('#table [data-id]')) {
      btn.onmouseenter = btn.onfocus = () => view.focus(btn.dataset.id);
      btn.onmouseleave = btn.onblur = () => view.focus(null);
      btn.onclick = () => choose(btn.dataset.id, 'table');
    }
    $('total').textContent = slice.length + ' dari ' + list.length + ' wilayah';
    $('more').hidden = list.length <= 8;
    $('more').textContent = showAll ? 'Tampilkan ringkas' : 'Tampilkan semua';
    for (const btn of all('[data-csv]')) btn.disabled = !list.length;
  }
  function download() {
    const fields = [
      'id',
      'code',
      'name',
      'clinics',
      'inpatient',
      'outpatient',
      'population',
      'area',
      'per100k',
      'perArea',
      'perClinic',
      'cluster',
    ];
    const csv = [
      [
        'kode',
        'kode_peta',
        'wilayah',
        'total_puskesmas',
        'rawat_inap',
        'non_rawat_inap',
        'penduduk_2025_s2',
        'luas_km2',
        'puskesmas_per_100rb',
        'puskesmas_per_1000_km2',
        'penduduk_per_puskesmas',
        'lisa_per_100rb',
      ],
    ];
    for (const r of filtered()) csv.push(fields.map((key) => r[key] ?? ''));
    const text = csv
      .map((row) => row.map((value) => '"' + String(value).replaceAll('"', '""') + '"').join(','))
      .join('\r\n');
    const url = URL.createObjectURL(new Blob(['\ufeff', text], { type: 'text/csv;charset=utf-8;' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'jatim-sehat-2025.csv';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  function expand(state) {
    expanded = state;
    $('mapPanel').classList.toggle('expanded', state);
    $('expandMap').innerHTML = icon(state ? 'minimize' : 'maximize', 17);
    $('expandMap').title = state ? 'Kembali ke dashboard' : 'Perbesar tampilan peta';
    $('expandMap').setAttribute('aria-label', $('expandMap').title);
    for (const el of all('.top,.hero,.statusbar,#metrics,#analysisPanel,.tablecard,footer'))
      el.inert = state;
    view.resize();
  }
  let previousIndicator;
  $('clusters').onclick = () => {
    if (lisa || !available) return;
    previousIndicator = indicator.value;
    lisa = true;
    render();
  };
  $('numbers').onclick = () => {
    if (!lisa) return;
    lisa = false;
    indicator.value = previousIndicator;
    render();
  };
  indicator.onchange = render;
  district.onchange = () => choose(district.value, 'picker');
  $('locate').onclick = () => {
    view.locate(selected);
    $('mapPanel').scrollIntoView({ block: 'nearest' });
  };
  $('order').onclick = () => {
    descending = !descending;
    table();
  };
  $('search').oninput = () => {
    showAll = false;
    table();
  };
  $('more').onclick = () => {
    showAll = !showAll;
    table();
    if (!showAll) document.querySelector('.tablecard').scrollIntoView({ block: 'nearest' });
  };
  for (const btn of all('[data-csv]')) btn.onclick = download;
  for (const btn of all('[data-sources]'))
    btn.onclick = () => {
      $('pop').close();
      showSources('sehat', ({ rows, boundaries, updated }) => mount(rows, boundaries, updated));
    };
  for (const btn of all('[data-guide]'))
    btn.onclick = () => {
      $('pop').showModal();
      $('pop').scrollTop = 0;
    };
  $('close').onclick = () => $('pop').close();
  $('expandMap').onclick = () => expand(!expanded);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && expanded && !document.querySelector('dialog[open]')) expand(false);
  });
  mount(rows, batas.local);
})();
