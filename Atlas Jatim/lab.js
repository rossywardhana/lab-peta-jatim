// Latihan interaktif. Semua pilihan hanya mengubah tampilan latihan.
(() => {
  'use strict';

  const steps = ['Data mentah', 'Pivot tabel', 'Hitung rasio', 'Join peta'];
  const initial = {
    step: 0,
    id: '3526',
    compare: '3574',
    metric: 'seekers',
    aggregate: 'sum',
    key: 'name',
  };
  const state = { ...initial };
  const indicators = {
    seekers: { label: 'Pencari kerja', icon: 'user-round-search', category: 'PENCARI KERJA TERDAFTAR' },
    jobs: { label: 'Lowongan', icon: 'briefcase-business', category: 'LOWONGAN KERJA TERDAFTAR' },
    placed: { label: 'Penempatan', icon: 'badge-check', category: 'PENEMPATAN PEMENUHAN TENAGA KERJA' },
  };
  const number = (n, places = 0) => n.toLocaleString('id-ID', { minimumFractionDigits: places });
  const symbol = (name, size = 18) => window.icon(name, size);

  function regionSelect(label, field, rows) {
    const list = [...rows].sort((a, b) => a.name.localeCompare(b.name, 'id'));
    return `<label class="lab-select">${label}
      <span>${symbol('map-pin')}
        <select data-field="${field}">${list
          .map(
            (row) =>
              `<option value="${row.id}" ${row.id === state[field] ? 'selected' : ''}>${row.name}</option>`,
          )
          .join('')}
        </select>${symbol('chevron-down', 16)}
      </span></label>`;
  }

  function choices(label, field, options) {
    return `<div class="lab-choices" role="group" aria-label="${label}">
      ${Object.entries(options)
        .map(
          ([key, text]) => `<button type="button" data-field="${field}"
        data-value="${key}" aria-pressed="${state[field] === key}">${text}</button>`,
        )
        .join('')}
    </div>`;
  }

  function intro(title, text, controls = '') {
    return `<div class="lab-intro"><div><h2 tabindex="-1">${title}</h2><p>${text}</p></div>${controls}</div>`;
  }

  function hint(message, warning = false) {
    return `<div role="status" class="lab-hint${warning ? ' lab-warn' : ''}">
      ${symbol(warning ? 'triangle-alert' : 'info', 19)}<span>${message}</span></div>`;
  }

  function raw(row, data) {
    const field = state.metric;
    const { label, icon, category } = indicators[field];
    const records = data.raw.filter((d) => String(d.kode_kabupaten_kota) === row.id);
    const sample = records.filter((d) => d.kategori.includes(category));
    const male = row[field + 'M'],
      female = row[field + 'F'];
    const options = Object.fromEntries(
      Object.entries(indicators).map(([key, item]) => [key, item.label]),
    );
    return (
      intro(
        'Mengapa ada sembilan baris per wilayah?',
        'Disnakertrans Jatim mencatat tiga baris untuk setiap indikator. Pilih salah satu dari tiga indikator untuk melihat rinciannya.',
        choices('Indikator', 'metric', options),
      ) +
      `<div class="lab-pair lab-source">
        <div class="lab-card">
          <div class="lab-caption">
            <h3>${row.name} · ${row.id}</h3>
            <span class="lab-count">${sample.length} dari ${records.length} baris</span>
          </div>
          <table aria-label="Data mentah ${label} di ${row.name}"><thead><tr><th>Kategori</th><th>Jumlah</th></tr></thead>
            <tbody>${sample.map((d) => `<tr><td>${d.kategori}</td><td>${number(+d.jumlah)}</td></tr>`).join('')}</tbody>
          </table>
        </div>
        <div class="lab-card lab-split">
          <div><span class="lab-icon">${symbol(icon, 22)}</span><h3>${label} · 2025</h3></div>
          <strong>${number(row[field])}</strong>
          <div class="lab-split-track"><span style="width:${(100 * male) / (male + female)}%"></span></div>
          <div class="lab-fields">
            <span>Laki-laki<b>${number(male)}</b></span><span>Perempuan<b>${number(female)}</b></span>
          </div>
        </div>
      </div>` +
      hint(
        '<strong>Perhatikan awalan “JUMLAH”.</strong> Baris ini sudah memuat total laki-laki dan perempuan. Apa yang terjadi jika ketiga baris dijumlahkan?',
      )
    );
  }

  function pivot(row, { rows }) {
    const op = state.aggregate;
    const metrics = Object.keys(indicators);
    const validCount = rows.filter((r) => metrics.every((k) => r[k + 'M'] + r[k + 'F'] === r[k])).length;
    const messages = {
      sum: `<strong>${validCount} dari ${rows.length} wilayah cocok.</strong> Jumlah laki-laki dan perempuan sesuai dengan baris JUMLAH untuk ketiga indikator.`,
      total: `<strong>Cukup ambil tiga baris JUMLAH.</strong> Susun nilainya menjadi tiga kolom pada satu baris untuk kode wilayah ${row.id}.`,
      all: '<strong>Terhitung dua kali.</strong> Setiap nilai sudah masuk ke rincian dan baris JUMLAH. Pilih L + P atau gunakan baris JUMLAH saja.',
    };
    function result(field) {
      const { label, icon } = indicators[field];
      const x = row[field + 'M'],
        y = row[field + 'F'],
        total = row[field];
      const value = op === 'sum' ? x + y : op === 'total' ? total : x + y + total;
      const expression =
        op === 'sum'
          ? `${number(x)} + ${number(y)}`
          : op === 'total'
            ? 'Baris JUMLAH'
            : `${number(x)} + ${number(y)} + ${number(total)}`;
      return `<div class="lab-card">
        <div class="lab-caption"><span class="lab-icon">${symbol(icon, 20)}</span><h3>${label}</h3></div>
        <div class="lab-fields"><span>Laki-laki<b>${number(x)}</b></span><span>Perempuan<b>${number(y)}</b></span></div>
        <div class="lab-sum">
          <div>${expression}</div>
          <div><strong>${number(value)}</strong>
            <span class="lab-badge${value === total ? '' : ' lab-mismatch'}">${value === total ? 'Sesuai' : '2× total'}</span>
          </div>
        </div>
      </div>`;
    }
    return (
      intro(
        'Dari sembilan baris menjadi satu',
        `Buat pivot untuk <strong>${row.name}</strong>. Uji cara menghitung setiap kolom agar hasilnya sesuai dengan data sumber.`,
        choices('Cara menghitung total', 'aggregate', {
          sum: 'L + P',
          total: 'JUMLAH',
          all: 'Semua baris',
        }),
      ) +
      `<div class="lab-trio">${metrics.map(result).join('')}</div>` +
      hint(messages[op], op === 'all')
    );
  }

  function ratio(row, { rows }) {
    const other = rows.find((r) => r.id === state.compare);
    const lesson =
      row.ratio > 100 || other.ratio > 100
        ? 'Rasio bisa melebihi 100 saat lowongan terdaftar lebih banyak daripada pencari kerja. Angka ini tidak mengukur peluang diterima.'
        : row.ratio === other.ratio
          ? 'Rasio kedua wilayah sama setelah pembulatan satu desimal. Bandingkan juga jumlah pencari kerja dan lowongan di masing-masing wilayah.'
          : 'Rasio membandingkan dua jumlah yang terdaftar. Setiap lowongan bisa mensyaratkan keterampilan berbeda, jadi rasio tidak mengukur peluang diterima.';
    function chart(title, field, places) {
      const max = Math.max(...rows.map((r) => r[field]));
      return `<div class="lab-card lab-chart"><h3>${title}</h3>${[row, other]
        .map((r) => {
          const rank = rows.filter((x) => x[field] > r[field]).length + 1;
          return `<div class="lab-series"><div>${r.name} <small>#${rank}</small><b>${number(r[field], places)}</b></div>
          <div class="lab-track"><span style="width:${(100 * r[field]) / max}%"></span></div></div>`;
        })
        .join('')}</div>`;
    }
    return (
      intro(
        'Berapa lowongan per 100 pencari kerja?',
        'Bagi jumlah lowongan dengan jumlah pencari kerja, lalu kalikan 100. Amati perubahan peringkat di 38 wilayah.',
        regionSelect(
          'Pembanding',
          'compare',
          rows.filter((r) => r.id !== row.id),
        ),
      ) +
      `<div class="lab-pair">${chart('Jumlah lowongan terdaftar', 'jobs', 0)}${chart('Lowongan per 100 pencari kerja', 'ratio', 1)}</div>
      <div class="lab-formula" role="status"><b>${row.name}</b><span>${number(row.jobs)} ÷ ${number(row.seekers)} × 100 ≈ <strong>${number(row.ratio, 1)}</strong></span>
        <p>${lesson}</p></div>`
    );
  }

  function join(row, { rows, boundaries }) {
    const byName = state.key === 'name';
    const formatted = state.key === 'dotted';
    const keys = new Set(
      boundaries.features.map(({ properties: p }) =>
        byName ? p['Nama Kabupaten/Kota'].toUpperCase() : p['Kode Kabupaten'],
      ),
    );
    const tableKey = (r) => (byName ? r.fullName.toUpperCase() : formatted ? r.code : r.id);
    const matches = (r) => keys.has(tableKey(r));
    const count = rows.filter(matches).length;
    const explanation = {
      name: 'Huruf besar dan kecil diabaikan. Nama kabupaten di peta tidak memuat awalan “KABUPATEN” sehingga hanya nama kota yang cocok.',
      original: `Kode tabel <b>${row.id}</b> belum memuat titik seperti kode peta <b>${row.code}</b>. Coba format kode bertitik.`,
      dotted: `Sisipkan titik setelah dua digit pertama dan pertahankan angka nol. Kode <b>${row.id}</b> menjadi <b>${row.code}</b>. Seluruh wilayah kini bisa dipetakan.`,
    };
    return (
      intro(
        'Gabungkan tabel dengan batas wilayah',
        'Uji kolom penghubung antara tabel hasil pivot dan peta administrasi dari Satu Peta Jatim.',
        choices('Kunci join', 'key', { name: 'Nama', original: 'Kode asli', dotted: 'Kode bertitik' }),
      ) +
      `<div class="lab-pair">
        <div class="lab-card lab-match"><div><h3>${row.name}</h3>
          <span class="lab-badge${matches(row) ? '' : ' lab-mismatch'}">${matches(row) ? 'Cocok' : 'Tidak cocok'}</span></div>
          <div>Tabel <b>${tableKey(row)}</b></div>
          <div>Peta <b>${byName ? row.mapName : row.code}</b></div>
        </div>
        <div class="lab-card lab-result"><h3>Hasil join se-Jawa Timur</h3>
          <div><strong>${count}</strong> dari ${rows.length} wilayah cocok</div>
          <div class="lab-segments" aria-hidden="true">${rows
            .map(
              (r) =>
                `<span title="${r.name} · ${matches(r) ? 'Cocok' : 'Tidak cocok'}" class="${matches(r) ? 'lab-ok' : ''}"></span>`,
            )
            .join('')}
          </div></div></div>` +
      hint(explanation[state.key], count !== rows.length)
    );
  }

  window.renderLab = function (container) {
    const data = window.ATLAS;
    container.innerHTML = `<section class="lab-page">
      <div class="hero"><div><h1>Lab Data</h1><p>Olah ${data.raw.length} baris data pasar kerja 2025 dari Open Data Jatim menjadi peta dalam empat langkah.</p></div>
        ${regionSelect('Wilayah contoh', 'id', data.rows)}</div>
      <div class="lab-panel">
        <div class="lab-steps" role="group" aria-label="Langkah latihan"></div>
        <div class="lab-body"></div>
        <div class="lab-footer"></div>
      </div></section>`;
    const root = container.querySelector('.lab-page');
    const stage = root.querySelector('.lab-body');
    const footer = root.querySelector('.lab-footer');
    const nav = root.querySelector('.lab-steps');
    const region = root.querySelector('[data-field="id"]');

    function draw() {
      const row = data.rows.find((r) => r.id === state.id);
      const step = state.step;
      region.value = row.id;
      nav.innerHTML = steps
        .map(
          (label, i) => `<button type="button" data-step="${i}"
        aria-current="${step === i ? 'step' : 'false'}" class="${i < step ? 'lab-past' : ''}">
        <span>${i < step ? symbol('check', 17) : i + 1}</span>${label}</button>`,
        )
        .join('');
      stage.innerHTML = [raw, pivot, ratio, join][step](row, data);
      const toMap = step === 3 && state.key === 'dotted';
      const nextLabel = [
        'Buat pivot',
        state.aggregate === 'all' ? 'Pakai L + P dan lanjut' : 'Hitung rasio',
        'Join peta',
        toMap ? 'Lihat di peta' : 'Coba kode bertitik',
      ][step];
      footer.innerHTML = `<button type="button" class="lab-reset" data-lab-action="reset">${symbol('rotate-ccw', 16)}Ulangi</button>
        ${step > 0 ? `<button type="button" class="lab-back" data-step="${step - 1}" aria-label="Kembali">${symbol('arrow-left')}<span>Kembali</span></button>` : ''}
        <button type="button" class="lab-next" data-lab-action="next">${nextLabel}${symbol(toMap ? 'map' : 'arrow-right')}</button>`;
    }

    root.addEventListener('change', (event) => {
      const field = event.target.dataset.field;
      if (field !== 'id' && field !== 'compare') return;
      if (field === 'id' && event.target.value === state.compare) state.compare = state.id;
      state[field] = event.target.value;
      draw();
      if (field === 'compare') stage.querySelector('select').focus({ preventScroll: true });
    });

    root.addEventListener('click', (event) => {
      const button = event.target.closest('button');
      if (!button || !button.closest('.lab-panel')) return;
      const { field, value, step, labAction: action } = button.dataset;
      if (field) {
        state[field] = value;
        draw();
        stage.querySelector('[aria-pressed="true"]').focus({ preventScroll: true });
        return;
      }
      if (action === 'reset') Object.assign(state, initial);
      if (step !== undefined) state.step = +step;
      if (action === 'next') {
        if (state.step < 3) state.step++;
        else if (state.key !== 'dotted') state.key = 'dotted';
        else return window.showRegion(state.id);
      }
      if (state.step >= 2 && state.aggregate === 'all') state.aggregate = 'sum';
      draw();
      stage.querySelector('h2').focus({ preventScroll: true });
      if (nav.getBoundingClientRect().top < 80) root.scrollIntoView({ block: 'start' });
    });
    draw();
  };
})();
