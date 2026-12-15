(() => {
  'use strict';
  const $ = (id) => document.getElementById(id),
    $$ = (s) => Array.from(document.querySelectorAll(s));
  const { analyze, simulate, mean, sum } = window.petaModel;
  const { fmt, pct, blue, green, orange, purple, attributes, attachNames, browsePoints, legend } =
    window.petaUI;
  const money = (n) =>
    n == null ? '—' : n >= 1000 ? 'Rp' + fmt(n / 1000, 3) + ' miliar' : 'Rp' + fmt(n, 0) + ' juta';
  const signed = (n) => (n == null ? '—' : (n > 0 ? '+' : '') + fmt(n, 3));
  const esc = (s) =>
    String(s)
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;');
  const states = {
    hijau: { mode: 'both', data: hijau.build(hijau.raw), sort: 'shown' },
    siaga: { mode: 'score', data: siaga.build(siaga.raw), sort: 'score' },
  };
  const defaults = [50, 30, 20];
  let year = 2024,
    skipZero = false,
    weights = defaults.slice(),
    amount = 100,
    lines = true;
  let topic,
    st,
    env,
    view,
    result,
    timer = null,
    shownRows = [],
    query = '',
    more = false,
    reverse = true,
    expanded = false;
  const pop = $('pop');
  $$('[data-icon]').forEach((el) => (el.outerHTML = icon(el.dataset.icon, el.closest('nav') ? 19 : 18)));
  for (const state of Object.values(states)) {
    state.data = attachNames(state.data, batas.local);
    state.boundaries = batas.local;
    state.roads = window.roads;
  }
  function apply(payload) {
    const data = attachNames(payload.rows, payload.boundaries);
    const reduced = reduceBorders(payload.boundaries);
    Object.assign(st, {
      data,
      display: reduced,
      boundaries: payload.boundaries,
      roads: payload.roads || window.roads,
      updated: payload.updated,
    });
    mountMap();
    redraw();
  }
  function mapTip(r) {
    return (
      `<strong>${r.name}</strong>` +
      (env
        ? `Sampah terkelola · ${pct(r.waste)}<br>Indeks kualitas air · ${fmt(r.water)}${r.waste === 0 && skipZero ? '<br>Nol dikecualikan dari analisis' : ''}`
        : `Jalan rusak · ${attributes.damaged.format(r.damaged)}<br>Indeks risiko · ${fmt(r.risk)}<br>Alokasi · ${money(r.budget)}`)
    );
  }
  function mountMap() {
    if (view) view.destroy();
    view = createMap({
      boundaries: st.display || st.boundaries,
      roads: st.roads,
      show: region,
      tip: mapTip,
      highlight(id) {
        $$('.linked').forEach((el) => el.classList.remove('linked'));
        if (id) $$('[data-link="' + id + '"]').forEach((el) => el.classList.add('linked'));
      },
    });
    browsePoints('#regions path');
    view.divide(43);
  }
  function navigate() {
    stop();
    if (expanded) expand(false);
    $$('dialog[open]').forEach((d) => d.close());
    topic = location.hash === '#siaga' ? 'siaga' : 'hijau';
    st = states[topic];
    env = topic === 'hijau';
    document.body.dataset.topic = topic;
    document.title = (env ? 'Jatim Hijau' : 'Jatim Siaga') + ' · Lab Peta Jatim';
    $('heading').textContent = env ? 'Sampah & Kualitas Air' : 'Prioritas Perbaikan Jalan';
    $('byline').textContent = env
      ? 'Bandingkan dua indikator lingkungan di 38 wilayah Jawa Timur.'
      : 'Uji alokasi anggaran dengan kondisi jalan, risiko bencana, dan jumlah penduduk.';
    $('years').hidden = !env;
    $('hypothetical').hidden = env;
    $('mapTitle').textContent = env ? 'Peta Perbandingan' : 'Peta Prioritas';
    $('credits').innerHTML =
      '<b>Sumber API</b> &nbsp;·&nbsp; ' +
      (env ? 'DLH Jatim' : 'Bina Marga, BPBD &amp; Kependudukan') +
      ' &nbsp;·&nbsp; Satu Peta Jatim';
    $('tableTitle').textContent = env ? 'Data per Wilayah' : 'Alokasi per Wilayah';
    $('mode').innerHTML =
      '<div class="seg">' +
      (env
        ? [
            ['both', 'Bandingkan'],
            ['shown', 'Sampah'],
            ['water', 'Air'],
          ]
        : [
            ['score', 'Prioritas'],
            ['damaged', 'Jalan rusak'],
            ['risk', 'Risiko'],
          ]
      )
        .map(
          ([k, t]) =>
            `<button data-mode="${k}">${k === 'both' ? icon('columns-2', 15) : ''}${t}</button>`,
        )
        .join('') +
      '</div>';
    query = $('search').value = '';
    more = false;
    reverse = st.sort !== 'name';
    mountMap();
    redraw();
    window.scrollTo(0, 0);
    const codes = new URLSearchParams(location.search).getAll('wilayah');
    const initialId = codes.length === 1 && result.rows.some((r) => r.id === codes[0]) ? codes[0] : null;
    dashboardNav.setRegion(initialId);
    if (initialId && ['', '#hijau', '#siaga'].includes(location.hash)) region(initialId);
  }
  function redraw(sliding = false) {
    result = env ? analyze(st.data, year, skipZero) : simulate(st.data, amount, weights);
    $('sourceTime').innerHTML =
      (st.updated ? 'API · ' + st.updated : 'Salinan lokal · 14 Des 2026') +
      ' ' +
      icon('arrow-up-right', 15);
    $$('[data-year]').forEach((b) => b.setAttribute('aria-pressed', +b.dataset.year === year));
    stats();
    paint();
    if (env) scatter();
    else budget(sliding);
    table();
  }
  function kpi(pic, tint, label, value, unit = '', info = '') {
    return `<article><div class="metricicon" style="--tint:${tint}">${icon(pic, 24)}</div>
  <div><div class="kpi-title">${label}${info ? `<button data-do="${info}" aria-label="Penjelasan ${label}" title="Penjelasan ${label}">${icon('info', 14)}</button>` : ''}</div>
  <div class="kpi-value">${value}${unit ? `<small>${unit}</small>` : ''}</div></div></article>`;
  }
  function stats() {
    const r = result;
    $('metrics').innerHTML = env
      ? kpi(
          'recycle',
          green,
          'Rerata sampah terkelola',
          pct(mean(r.rows.map((d) => d.shown).filter(Number.isFinite))),
          '',
          'guide',
        ) +
        kpi(
          'droplet',
          blue,
          'Rerata kualitas air',
          fmt(mean(r.all.map((d) => d.water).filter(Number.isFinite))),
          'IKA',
          'guide',
        ) +
        kpi('map-pin', purple, 'Pasangan data', r.pairs.length, 'dari 38 wilayah', 'quality') +
        kpi(
          'clipboard-check',
          orange,
          'Perlu diperiksa',
          r.zeros.length + r.missing.length,
          'wilayah',
          'quality',
        )
      : kpi('route', green, 'Panjang jalan provinsi', fmt(sum(r.rows.map((d) => d.length))), 'km') +
        kpi(
          'construction',
          orange,
          'Jalan rusak',
          fmt(sum(r.rows.map((d) => d.damaged))),
          'km',
          'quality',
        ) +
        kpi(
          'map-pin',
          purple,
          'Penerima simulasi',
          r.rows.filter((d) => d.budget > 0).length,
          'dari 38 wilayah',
          'guide',
        ) +
        kpi('wallet', blue, 'Dana simulasi', 'Rp' + fmt(amount, 0), 'miliar');
  }
  function mapOptions() {
    const indikator = env
      ? st.mode === 'water'
        ? 'water'
        : 'shown'
      : st.mode === 'risk'
        ? 'risk'
        : 'damaged';
    return env ? { indikator, tahun: year } : { indikator };
  }
  function paint() {
    dashboardNav.setMap(mapOptions());
    const both = st.mode === 'both';
    const left = attributes[both ? 'shown' : st.mode],
      right = both ? attributes.water : null;
    const active = [left, right].filter(Boolean);
    $$('[data-mode]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.mode === st.mode));
    $('tags').innerHTML = active
      .map((m) => `<span class="tag" style="--tone:${m.tone}">${icon(m.icon, 16)}${m.label}</span>`)
      .join('');
    $('legend').innerHTML = active.map(legend).join('');
    const grey = result.rows.some((r) => active.some((m) => r[m.key] == null));
    $('mapCaption').innerHTML =
      (env
        ? `<span>${icon(both ? 'chevrons-left-right' : 'mouse-pointer-click', 16)}${both ? 'Geser pembatas untuk membandingkan peta.' : 'Pilih wilayah untuk melihat data tiga tahun.'}</span>`
        : `<label><input type="checkbox" id="roadsCheck" ${lines ? 'checked' : ''}>Garis jalan provinsi</label><span>Garis jaringan tidak menunjukkan titik kerusakan.</span>`) +
      (grey
        ? `<span><i class="void"></i>${env ? (skipZero ? 'Kosong atau nol dikecualikan' : 'Tidak dilaporkan') : 'Tanpa data jalan'}</span>`
        : '');
    if (!env)
      $('roadsCheck').onchange = (e) => {
        lines = e.target.checked;
        view.paint(result.rows, left, right, lines);
      };
    view.paint(result.rows, left, right, !env && lines);
  }
  function scatter() {
    const { pairs, corr, slope, xMean, yMean } = result;
    const low = Math.min(30, Math.floor(Math.min(...pairs.map((r) => r.water)) / 10) * 10);
    const high = Math.max(90, Math.ceil(Math.max(...pairs.map((r) => r.water)) / 10) * 10);
    const x = (n) => 36 + n * 3.25,
      y = (n) => 193 - (176 * (n - low)) / (high - low);
    let grid = '';
    for (let i = 0; i <= 4; i++) {
      const xx = x(i * 25),
        val = low + ((high - low) * i) / 4,
        yy = y(val);
      grid += `<path d="M${xx} 17V193M36 ${yy}H361"/><text x="${xx}" y="212" text-anchor="middle">${i * 25}</text><text x="25" y="${yy + 4}" text-anchor="end">${fmt(val, Number.isInteger(val) ? 0 : 1)}</text>`;
    }
    const trend =
      slope === null
        ? ''
        : `<path d="M36 ${y(yMean - slope * xMean)}L361 ${y(yMean + slope * (100 - xMean))}" stroke="#ed9850" stroke-dasharray="6 4" stroke-width="2" clip-path="url(#plot)"/>`;
    const label =
      corr == null
        ? 'Tidak terdefinisi'
        : Math.abs(corr) < 0.1
          ? 'Mendekati nol'
          : corr < 0
            ? 'Arah negatif'
            : 'Arah positif';
    const pts = pairs
      .map(
        (r) =>
          `<circle tabindex="0" role="button" aria-label="${r.name}, sampah ${pct(r.waste)}, IKA ${fmt(r.water)}" data-link="${r.id}" data-point="${r.id}" cx="${x(r.waste)}" cy="${y(r.water)}" r="5.8" fill="${r.waste === 0 ? '#d98c27' : '#079d7a'}"/>`,
      )
      .join('');
    $('analysisPanel').innerHTML = `
  <div class="cardhead"><h2>${icon('chart-scatter', 21)}Korelasi Indikator</h2><button class="info" data-do="guide" aria-label="Penjelasan korelasi">${icon('info', 17)}</button></div>
  <div class="scatter-body">
    <div class="corr"><div><strong>r = ${signed(corr)}</strong><p>Pearson · ${pairs.length} wilayah</p></div><b>${label}</b></div>
    <div class="plot-wrap"><div class="y-title">Indeks kualitas air</div>
      <svg viewBox="0 0 382 220" class="chart" role="group" aria-label="Diagram pencar sampah terkelola dan indeks kualitas air">
       <defs><clipPath id="plot"><rect x="36" y="17" width="325" height="176"/></clipPath></defs>
       <g class="grid">${grid}</g>${trend}${pts}</svg><div class="x-title">Sampah terkelola (%)</div>
       <div class="chart-tip" hidden></div></div>
    <div class="key"><span><i></i>Wilayah</span>${result.zeros.length && !skipZero ? '<span><i class="yellow"></i>Nilai nol</span>' : ''}<span><i class="dash"></i>Tren linear</span></div>
    <div class="zero-control"><label><input type="checkbox" id="skip" role="switch" ${skipZero ? 'checked' : ''}>Abaikan nol sampah</label><button data-do="quality">Periksa data ${icon('arrow-right', 14)}</button></div>
    <div class="explain">${corr == null ? 'Pasangan yang bervariasi belum cukup untuk menghitung korelasi.' : Math.abs(corr) < 0.1 ? 'Hubungan linear sangat kecil pada tahun ini.' : corr < 0 ? 'Wilayah dengan persentase sampah terkelola lebih tinggi cenderung memiliki IKA lebih rendah.' : 'Persentase sampah terkelola dan IKA cenderung naik bersama.'} Korelasi tidak menunjukkan sebab-akibat.</div>
  </div>`;
    $('skip').onchange = (e) => {
      skipZero = e.target.checked;
      stop();
      redraw();
      $('skip').focus({ preventScroll: true });
    };
    browsePoints('[data-point]');
    const tip = document.querySelector('.chart-tip');
    $$('[data-point]').forEach((el) => {
      const r = pairs.find((d) => d.id === el.dataset.point);
      el.onmouseenter = el.onfocus = () => {
        view.focus(r.id);
        tip.innerHTML = mapTip(r);
        tip.hidden = false;
        const pt = el.getBoundingClientRect(),
          par = tip.parentElement.getBoundingClientRect();
        tip.style.left =
          Math.min(par.width - tip.offsetWidth, Math.max(0, pt.left - par.left - tip.offsetWidth / 2)) +
          'px';
        tip.style.top =
          (pt.top - par.top > tip.offsetHeight + 10
            ? pt.top - par.top - tip.offsetHeight - 7
            : pt.bottom - par.top + 6) + 'px';
      };
      el.onmouseleave = el.onblur = () => {
        tip.hidden = true;
        view.focus(null);
      };
      el.onclick = () => region(r.id);
      el.onkeydown = (e) => {
        if ([' ', 'Enter'].includes(e.key)) {
          e.preventDefault();
          region(r.id);
        }
      };
    });
  }
  function budget(sliding) {
    const labels = ['Panjang jalan rusak', 'Risiko bencana', 'Jumlah penduduk'];
    if (!sliding) {
      $('analysisPanel').innerHTML =
        `<div class="cardhead"><h2>${icon('sliders-horizontal', 20)}Simulasi Anggaran</h2><button class="tiny" data-do="reset">${icon('rotate-ccw', 15)}Atur ulang</button></div>
 <div class="budget-body"><div class="fund"><div class="change"><label for="amount">Dana simulasi</label><b id="fundValue"></b></div>
 <input id="amount" type="range" min="10" max="500" step="5" value="${amount}"><div class="change"><small>Rp10 miliar</small><small>Rp500 miliar</small></div></div>
 <div class="change weight-label"><b>Bobot prioritas</b><button class="tiny" data-do="guide">Cara hitung ${icon('info', 15)}</button></div>
 ${labels.map((label, i) => `<div class="weight"><div class="change"><label for="weight${i}">${label}</label><output id="share${i}"></output></div><input id="weight${i}" data-weight="${i}" type="range" min="0" max="100" step="1" value="${weights[i]}"></div>`).join('')}
 <div class="rank-head">Tiga alokasi terbesar</div><div id="best"></div><p class="explain">Latihan hipotetis dengan anggaran dan bobot pilihan Anda. Biaya perbaikan aktual belum dihitung.</p></div>`;
      $('amount').oninput = (e) => {
        amount = +e.target.value;
        redraw(true);
      };
      $$('[data-weight]').forEach((input) => {
        let initial;
        input.onpointerdown = () => {
          initial = weights.slice();
        };
        input.onchange =
          input.onpointercancel =
          input.onblur =
            () => {
              initial = null;
            };
        input.oninput = (e) => {
          const i = +input.dataset.weight,
            j = (i + 1) % 3,
            k = (i + 2) % 3;
          const basis = initial || weights.slice();
          weights[i] = +input.value;
          const rest = 100 - weights[i],
            total = basis[j] + basis[k];
          weights[j] = Math.round(rest * (total ? basis[j] / total : 0.5));
          weights[k] = rest - weights[j];
          redraw(true);
        };
      });
    }
    $('fundValue').textContent = 'Rp' + amount + ' miliar';
    for (let i = 0; i < 3; i++) {
      $('weight' + i).value = weights[i];
      $('share' + i).textContent = weights[i] + '%';
      $('weight' + i).setAttribute('aria-valuetext', weights[i] + ' persen');
    }
    $$('.budget-body input').forEach((el) =>
      el.style.setProperty('--val', ((el.value - el.min) / (el.max - el.min)) * 100 + '%'),
    );
    $('best').innerHTML = result.ranked
      .slice(0, 3)
      .map(
        (r, i) =>
          `<button data-region="${r.id}" data-link="${r.id}"><i>${i + 1}</i>${r.name}<b>${money(r.budget)}</b></button>`,
      )
      .join('');
    bindLinks('#best button');
  }
  function bindLinks(selector) {
    $$(selector).forEach((el) => {
      el.onmouseenter = el.onfocus = () => view.focus(el.dataset.link);
      el.onmouseleave = el.onblur = () => view.focus(null);
    });
  }
  function table() {
    const columns = env
      ? { name: 'Kabupaten/kota', shown: 'Sampah terkelola', water: 'IKA', state: 'Status data' }
      : {
          name: 'Kabupaten/kota',
          damaged: 'Rusak (km)',
          risk: 'IRB 2024',
          population: 'Penduduk',
          score: 'Skor',
          budget: 'Alokasi (Rp juta)',
        };
    const status = (r) =>
      r.waste == null
        ? 'Tidak dilaporkan'
        : r.waste === 0
          ? skipZero
            ? 'Nol dikecualikan'
            : 'Tercatat nol'
          : 'Lengkap';
    const val = (r) => (st.sort === 'state' ? status(r) : st.sort === 'shown' ? r.waste : r[st.sort]);
    shownRows = result.rows
      .filter((r) =>
        (r.name + ' ' + r.code + ' ' + r.id)
          .toLowerCase()
          .includes(query.trim().toLowerCase().replace('kabupaten', 'kab.')),
      )
      .sort((a, b) => {
        const x = val(a),
          y = val(b);
        if (x == null || y == null) return (x == null) - (y == null);
        const cmp = typeof x === 'number' ? x - y : x.localeCompare(y, 'id');
        return (reverse ? -cmp : cmp) || a.id.localeCompare(b.id);
      });
    $('tableNote').innerHTML =
      `<span>${env ? 'Tahun ' + year + ' · Persentase dan indeks per kabupaten/kota' : 'Jalan dan penduduk semester II 2025 · Indeks risiko 2024 · Alokasi simulasi'}</span><button class="tiny" data-do="quality">${icon('clipboard-check', 15)}Periksa data</button>`;
    document.querySelector('#table thead').innerHTML =
      '<tr>' +
      Object.entries(columns)
        .map(
          ([key, label]) =>
            `<th aria-sort="${key === st.sort ? (reverse ? 'descending' : 'ascending') : 'none'}"><button data-sort="${key}">${label}${icon(st.sort === key ? (reverse ? 'arrow-down' : 'arrow-up') : 'arrow-up-down', 14)}</button></th>`,
        )
        .join('') +
      '</tr>';
    document.querySelector('#table tbody').innerHTML =
      shownRows
        .slice(0, more ? 38 : 6)
        .map(
          (r) =>
            `<tr data-link="${r.id}"><td><button data-region="${r.id}"><small>${r.code}</small>${r.name}</button></td>${
              env
                ? `<td>${pct(r.waste)}</td><td>${fmt(r.water)}</td><td><span class="badge ${r.waste ? '' : 'check'}">${status(r)}</span></td>`
                : `<td>${fmt(r.damaged)}</td><td>${fmt(r.risk)}</td><td>${fmt(r.population, 0)}</td><td>${fmt(r.score, 1)}</td><td><b>${fmt(r.budget, 0)}</b></td>`
            }</tr>`,
        )
        .join('') ||
      `<tr><td class="empty" colspan="${Object.keys(columns).length}">Wilayah tidak ditemukan. Coba kata kunci lain.</td></tr>`;
    $('total').textContent =
      'Menampilkan ' +
      Math.min(more ? 38 : 6, shownRows.length) +
      ' dari ' +
      shownRows.length +
      ' wilayah';
    $('more').hidden = shownRows.length <= 6;
    $('more').textContent = more ? 'Tampilkan lebih sedikit' : 'Tampilkan semua';
    document.querySelector('.csv').disabled = !shownRows.length;
    bindLinks('tr[data-link]');
  }
  function modal(title, ico, body) {
    stop();
    pop.innerHTML = `<div class="topline"><h2 id="popTitle">${icon(ico, 22)}${title}</h2><button class="box-btn" data-do="close" aria-label="Tutup">${icon('x', 18)}</button></div><div class="popbody">${body}</div>`;
    if (!pop.open) pop.showModal();
    pop.scrollTop = 0;
  }
  const note = (txt) => `<div class="note">${icon('info', 18)}<span>${txt}</span></div>`;
  const mini = (headers, rows) =>
    `<div class="mini"><table><thead><tr>${headers.map((t) => '<th>' + t + '</th>').join('')}</tr></thead><tbody>${rows.map((cells) => '<tr>' + cells.map((t) => '<td>' + t + '</td>').join('') + '</tr>').join('')}</tbody></table></div>`;
  function region(id) {
    const r = result.rows.find((r) => r.id === id);
    if (!r) return;
    dashboardNav.setRegion(id);
    view.focus(id);
    let info;
    if (env) {
      const hist = st.data.filter((d) => d.id === id).sort((a, b) => a.year - b.year);
      info = `<div class="detailnums"><div>Sampah terkelola<b>${pct(r.waste)}</b></div><div>Indeks kualitas air<b>${fmt(r.water)}</b></div></div>
  <h3>Perubahan tahunan</h3>
  ${mini(
    ['Tahun', 'Sampah terkelola', 'IKA'],
    hist.map((d) => [d.year, pct(d.waste), fmt(d.water)]),
  )}
  ${note(r.waste === null ? 'Wilayah ini tidak melaporkan data sampah untuk tahun yang dipilih. Persentase dikosongkan dan wilayah tidak masuk perhitungan korelasi.' : r.waste === 0 ? 'Sumber mencatat nol tanpa menjelaskan penyebabnya. ' + (skipZero ? 'Wilayah ini dikecualikan dari korelasi.' : 'Nilainya ikut dihitung dalam korelasi.') : 'Kedua indikator tersedia. Angka sampah memakai persen dan kualitas air memakai nilai indeks.')}`;
    } else {
      const segments = r.segments || [];
      info = `<div class="detailnums"><div>Skor prioritas<b>${fmt(r.score, 1)}</b></div><div>Alokasi simulasi<b>${money(r.budget)}</b></div></div>
  <p>IRB 2024 sebesar ${fmt(r.risk)} poin. Jumlah penduduk semester II 2025 sebanyak ${fmt(r.population, 0)} jiwa.</p>
  ${
    r.damaged === null
      ? note(
          'Tabel tidak memuat ruas jalan provinsi di wilayah ini. Panjang rusak dan alokasi dikosongkan.',
        )
      : `<h3>${segments.length} ruas · ${fmt(r.length)} km jalan provinsi</h3>
   <p>Rusak ringan <b>${fmt(r.light)} km</b> dan rusak berat <b>${fmt(r.heavy)} km</b>. Total kerusakan <b>${fmt(r.damaged)} km</b>.</p>
   ${mini(
     ['Nama ruas', 'Panjang (km)', 'Rusak (km)'],
     [...segments]
       .sort((a, b) => b.damaged - a.damaged)
       .map((d) => [esc(d.name), fmt(d.length), fmt(d.damaged)]),
   )}
   ${note('Garis WFS tidak memiliki kode penghubung yang sama dengan tabel Bina Marga. Skor berlaku untuk wilayah. Kerusakan pada ruas tertentu hanya ditampilkan dalam tabel.')}`
  }`;
    }
    const join = `<details class="joinbox"><summary>Bagaimana data ini masuk ke peta?</summary>
 <div class="joinpair"><span>Open Data<b>${r.id}</b></span>${icon('arrow-right', 18)}<span>Satu Peta<b>${r.code}</b></span></div>
 <p>${env ? 'Tabel sampah dan IKA dipasangkan berdasarkan kode kabupaten/kota dan tahun ' + year + '.' : 'Tabel jalan hanya memuat nama wilayah. Nama lengkap dicocokkan dengan tabel penduduk. Kode wilayahnya kemudian dipakai untuk menambahkan IRB.'} Setelah tanda titik pada kode peta dihapus, kedua sumber memiliki kode yang sama. Kode ini menghubungkan angka dengan poligon ${r.name}.</p></details>`;
    modal(
      r.name,
      'map-pin',
      `<p class="subtext">Kode ${r.code} · ${env ? 'Tahun ' + year : 'Jalan provinsi semester II 2025'}</p>${info}${join}<div class="pop-actions"><a class="btn visit-google" href="maps.html?${new URLSearchParams({ ...mapOptions(), wilayah: r.id })}" target="_blank" rel="noopener">${icon('map-pinned', 16)}Google Maps</a><button data-locate="${r.id}" class="btn primary">${icon('locate', 17)}Tunjukkan di peta</button></div>`,
    );
  }
  function quality() {
    const list = (items) => (items.length ? items.map((r) => r.name).join(', ') : 'Tidak ada');
    const r = result;
    if (env) {
      modal(
        'Pemeriksaan data',
        'clipboard-check',
        `<p>Nilai kosong selalu dikeluarkan dari korelasi. Bandingkan hasil sebelum dan sesudah nilai nol sampah dikecualikan.</p>
 ${mini(
   ['Tahun', 'Pasangan lengkap', 'Tanpa nol'],
   [2023, 2024, 2025].map((y) => [
     y,
     ...[false, true].map((skip) => {
       const a = analyze(st.data, y, skip);
       return 'r = ' + signed(a.corr) + ' (n = ' + a.pairs.length + ')';
     }),
   ]),
 )}
 <h3>${year} · ${r.missing.length} wilayah tanpa pasangan lengkap</h3><p>${list(r.missing)}</p>
 <h3>${year} · ${r.zeros.length} wilayah dengan nol sampah</h3><p>${list(r.zeros)}</p>
 ${note('Metadata tidak menjelaskan arti nol. Nilai nol dipertahankan secara bawaan. Metadata kedua tabel menyebut tahun akhir 2024, sedangkan API juga menyediakan tahun 2025. Konfirmasikan ke DLH sebelum menarik kesimpulan tren.')}
 <div class="pop-actions"><button data-do="toggleZero" class="btn primary">${skipZero ? 'Sertakan nilai nol' : 'Abaikan nol sampah'}</button></div>`,
      );
    } else {
      modal(
        'Cakupan data jalan',
        'clipboard-check',
        `<p>Data semester II 2025 berisi ${sum(r.rows.map((d) => d.segments.length))} ruas di ${r.rows.filter((d) => d.length !== null).length} wilayah. Kondisi baik, sedang, rusak ringan, dan rusak berat dijumlahkan per ruas.</p>
 <h3>Tanpa catatan ruas</h3><p>${list(r.rows.filter((d) => d.damaged === null))}. Data kosong ditandai arsiran pada peta prioritas dan kerusakan.</p>
 <h3>Tercatat nol kilometer rusak</h3><p>${list(r.rows.filter((d) => d.damaged === 0))}. Nilai nol tetap ditampilkan. Hanya wilayah yang mencatat kerusakan di atas 0 km yang mendapat alokasi.</p>
 <h3>Mengapa memakai IRB 2024?</h3><p>Data BPBD 2024 memuat 38 kode unik. Saat diperiksa, tabel 2025 hanya memuat 31 kode unik dalam 38 baris. Tujuh kode kota tercatat dua kali.</p>
 ${note('Garis jalan dan tabel kondisi berasal dari sumber berbeda. Peta menampilkan ' + st.roads.features.length + ' garis yang dapat digambar. Tahun jaringan tidak tercantum pada layanan WFS.')}<div class="pop-actions"><button data-do="sources" class="btn primary">Lihat sumber API</button></div>`,
      );
    }
  }
  function guide() {
    modal(
      env ? 'Panduan Jatim Hijau' : 'Panduan Jatim Siaga',
      'book-open',
      env
        ? `<h3>Apakah kedua indikator bergerak bersama?</h3>
 <ol><li>Pilih tahun atau tekan putar untuk menelusuri 2023–2025. Geser pegangan putih pada peta untuk melihat dua indikator di wilayah yang sama.</li>
 <li>Arahkan kursor ke titik grafik untuk menyorot wilayah. Klik titik atau peta untuk melihat riwayatnya. Titik yang berimpit dapat dipilih lewat tabel.</li>
 <li>Pada 2025, coba <b>Abaikan nol sampah</b>. Bandingkan koefisien korelasi dan jumlah pasangan. Angka mentah di tabel tetap sama.</li></ol>
 <h3>Cara membaca angka</h3>
 <p>Rerata dihitung per indikator dari nilai yang tersedia dengan bobot yang sama untuk setiap wilayah. Peta memakai lima kelas dengan ambang yang tetap antarperiode. Batasnya dipilih untuk latihan visualisasi dan tidak menyatakan standar mutu resmi. Warna lebih pekat menandakan nilai lebih tinggi.</p>
 <p>Korelasi Pearson mengukur hubungan linear pada wilayah yang memiliki kedua nilai. Nilai r berkisar dari −1 hingga +1. Garis putus-putus adalah regresi linear sederhana. Hubungan dapat dipengaruhi variabel lain dan kualitas pelaporan.</p>
 ${note('Sampah terkelola mencakup pengurangan dan penanganan sampah. Indeks Kualitas Air (IKA) merangkum parameter kualitas air. Keduanya menggunakan satuan berbeda.')}`
        : `<h3>Bagaimana membagi Rp100 miliar?</h3>
 <ol><li>Atur dana dan bobot. Mengubah satu bobot menyesuaikan dua lainnya secara proporsional agar total tetap 100%.</li>
 <li>Beralih antara skor prioritas, kilometer rusak, dan risiko bencana. Klik wilayah untuk melihat daftar ruas dari Bina Marga.</li>
 <li>Bandingkan alokasi ketika bobot kerusakan dominan dan ketika jumlah penduduk lebih diutamakan.</li></ol>
 <h3>Skor dan pembagian dana</h3>
 <p>Wilayah harus memiliki jalan provinsi rusak, data risiko, serta jumlah penduduk. Panjang rusak adalah jumlah rusak ringan dan berat. Tiap indikator dibagi nilai tertinggi di antara wilayah yang memenuhi syarat.</p>
 <div class="formula">Skor = ${weights[0]} × (km rusak / ${fmt(result.max[0])}) + ${weights[1]} × (IRB / ${fmt(result.max[1])}) + ${weights[2]} × (penduduk / ${fmt(result.max[2], 0)})</div>
 <p>Alokasi sebanding dengan skor dibagi total skor. Nilai dalam juta rupiah dibulatkan ke bawah. Sisa dana dibagikan menurut pecahan terbesar. Nilai seri diurutkan menurut kode wilayah terkecil.</p>
 ${note('Model kelas ini tidak memperkirakan biaya konstruksi. Indeks risiko bencana 2024 mewakili wilayah. Jalan dan penduduk menggunakan semester II 2025. Alokasi tidak menentukan titik kerusakan atau proyek aktual.')}`,
    );
  }
  function save(filename, data, mime) {
    const url = URL.createObjectURL(new Blob([data], { type: mime })),
      link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 3000);
  }
  function csv(filename, records) {
    if (!records.length) return;
    const fields = Object.keys(records[0]);
    const string = (v) => (v == null ? '' : '"' + String(v).replaceAll('"', '""') + '"');
    save(
      filename + '.csv',
      '\ufeff' +
        [fields, ...records.map((r) => fields.map((k) => r[k]))]
          .map((line) => line.map(string).join(','))
          .join('\r\n') +
        '\r\n',
      'text/csv;charset=utf-8',
    );
  }
  function record(r) {
    const common = { kode: r.id, kode_peta: r.code, wilayah: r.name };
    return env
      ? {
          ...common,
          tahun: r.year,
          sampah_terkelola_persen: r.waste,
          ika: r.water,
          abaikan_nol: skipZero ? 'ya' : 'tidak',
          pasangan_analisis: r.included ? 'ya' : 'tidak',
        }
      : {
          ...common,
          jalan_2025_s2_km: r.length,
          rusak_ringan_km: r.light,
          rusak_berat_km: r.heavy,
          total_rusak_km: r.damaged,
          irb_2024: r.risk,
          penduduk_2025_s2: r.population,
          bobot_rusak: weights[0],
          bobot_risiko: weights[1],
          bobot_penduduk: weights[2],
          skor: r.score == null ? null : +r.score.toFixed(5),
          dana_simulasi_miliar: amount,
          alokasi_simulasi_juta: r.budget,
        };
  }
  function exportsDialog() {
    modal(
      'Unduh data',
      'download',
      `<p>Gunakan data aktif dari ${st.updated ? 'API pukul ' + st.updated : 'salinan lokal'}. Berkas mencakup seluruh wilayah tanpa filter pencarian.</p>
 <div class="downloads">
 ${[
   [
     'table',
     'file-spreadsheet',
     env ? 'Tabel lingkungan ' + year : 'Skor dan alokasi simulasi',
     'CSV · 38 wilayah',
   ],
   [
     'all',
     'table-2',
     env ? 'Data tiga tahun' : 'Kondisi per ruas jalan',
     env ? 'CSV · 114 baris' : 'CSV · 232 ruas',
   ],
   [
     'geo',
     'map',
     'Batas dan data wilayah',
     'GeoJSON · 38 wilayah · ' + (st.updated ? 'detail penuh' : 'batas ringan'),
   ],
   ...(!env ? [['routes', 'route', 'Garis jalan provinsi', 'GeoJSON · garis yang disederhanakan']] : []),
 ]
   .map(
     ([key, ico, name, hint]) =>
       `<button data-file="${key}">${icon(ico, 22)}<span><b>${name}</b><small>${hint}</small></span>${icon('download', 16)}</button>`,
   )
   .join('')}
 </div>${note('Cantumkan produsen, tahun data, serta tautan Open Data dan Satu Peta. Nilai kosong dipertahankan. ' + (env ? 'Kolom pasangan analisis mengikuti pilihan perlakuan nol.' : 'Alokasi adalah hasil simulasi.'))}<div class="pop-actions"><button class="btn primary" data-do="sources">Sumber API</button></div>`,
    );
  }
  function download(key) {
    const filename = 'jatim-' + topic + (env ? '-' + year : '-simulasi');
    if (key === 'table') return csv(filename, result.rows.map(record));
    if (key === 'filter') return csv(filename + '-pilihan', shownRows.map(record));
    if (key === 'all') {
      if (env)
        return csv(
          'lingkungan-jatim-2023-2025',
          [2023, 2024, 2025].flatMap((y) => analyze(st.data, y, skipZero).rows.map(record)),
        );
      return csv(
        'ruas-jalan-provinsi-2025-S2',
        result.rows.flatMap((r) =>
          r.segments.map((s) => ({
            kode: r.id,
            wilayah: r.name,
            ruas: s.name,
            panjang_km: s.length,
            rusak_ringan_km: s.light,
            rusak_berat_km: s.heavy,
            rusak_total_km: s.damaged,
          })),
        ),
      );
    }
    const fc =
      key === 'routes'
        ? st.roads
        : {
            type: 'FeatureCollection',
            features: st.boundaries.features.map((f) => ({
              ...f,
              properties: {
                ...f.properties,
                ...record(result.rows.find((r) => r.code === f.properties['Kode Kabupaten'])),
              },
            })),
          };
    save(
      (key === 'routes' ? 'jaringan-provinsi-jatim' : filename) + '.geojson',
      JSON.stringify(fc),
      'application/geo+json',
    );
  }
  function play() {
    if (timer) {
      stop();
      return;
    }
    $('play').innerHTML = icon('pause', 17);
    $('play').title = 'Jeda';
    $('play').setAttribute('aria-label', 'Jeda');
    const next = () => {
      year = year === 2025 ? 2023 : year + 1;
      redraw();
    };
    next();
    timer = setInterval(next, 2900);
  }
  function stop() {
    clearInterval(timer);
    timer = null;
    $('play').innerHTML = icon('play', 17);
    $('play').title = 'Putar perubahan tahun';
    $('play').setAttribute('aria-label', $('play').title);
  }
  function expand(state) {
    expanded = state;
    $('mapPanel').classList.toggle('expanded', state);
    $('expandMap').innerHTML = icon(state ? 'minimize' : 'maximize', 17);
    $('expandMap').title = state ? 'Kembali ke dasbor' : 'Perbesar tampilan peta';
    $('expandMap').setAttribute('aria-label', $('expandMap').title);
    $$('.top,.hero,.statusbar,#metrics,#analysisPanel,.tablecard,footer').forEach(
      (n) => (n.inert = state),
    );
    view.resize();
  }
  $('play').onclick = play;
  $('expandMap').onclick = () => expand(!expanded);
  $('search').oninput = (e) => {
    query = e.target.value;
    more = false;
    table();
  };
  $('more').onclick = () => {
    more = !more;
    table();
    if (!more) document.querySelector('.tablecard').scrollIntoView({ block: 'nearest' });
  };
  let pendingLocate;
  pop.onclose = () => {
    if (pendingLocate) {
      view.locate(pendingLocate);
      pendingLocate = null;
    } else view.focus(null);
  };
  pop.onclick = (e) => {
    if (e.target === pop) {
      const b = pop.getBoundingClientRect();
      if (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom)
        pop.close();
    }
  };
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !document.querySelector('dialog[open]') && expanded) expand(false);
  });
  document.addEventListener('click', (e) => {
    const el = e.target.closest('button');
    if (!el) return;
    const d = el.dataset;
    if (d.year) {
      stop();
      year = +d.year;
      redraw();
    }
    if (d.mode) {
      st.mode = d.mode;
      paint();
    }
    if (d.region) region(d.region);
    if (d.locate) {
      pendingLocate = d.locate;
      pop.close();
      $('mapPanel').scrollIntoView({ block: 'nearest' });
    }
    if (d.sort) {
      reverse = st.sort === d.sort ? !reverse : d.sort !== 'name';
      st.sort = d.sort;
      table();
      document.querySelector('[data-sort="' + d.sort + '"]').focus({ preventScroll: true });
    }
    if (d.file) download(d.file);
    if (!d.do) return;
    stop();
    switch (d.do) {
      case 'sources':
        pop.close();
        showSources(topic, apply);
        break;
      case 'challenge':
        showChallenge(topic, env ? st.data : result.rows);
        break;
      case 'close':
        pop.close();
        break;
      case 'guide':
        guide();
        break;
      case 'quality':
        quality();
        break;
      case 'toggleZero':
        skipZero = !skipZero;
        pop.close();
        redraw();
        break;
      case 'reset':
        weights = defaults.slice();
        amount = 100;
        redraw();
        break;
      case 'csv':
        download('filter');
        break;
      case 'export':
        exportsDialog();
        break;
    }
  });
  window.addEventListener('hashchange', navigate);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop();
  });
  navigate();
})();
