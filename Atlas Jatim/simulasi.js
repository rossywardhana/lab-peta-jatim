(() => {
  'use strict';
  const format = new Intl.NumberFormat('id-ID').format;
  const decimal = new Intl.NumberFormat('id-ID', { minimumFractionDigits: 1, maximumFractionDigits: 1 })
    .format;
  const strategies = {
    low: ['Rasio terendah', 'Naikkan rasio terendah hingga menyamai wilayah berikutnya.'],
    even: ['Merata', 'Bagi sama banyak ke semua wilayah.'],
    share: ['Proporsional', 'Bagi sesuai jumlah pencari kerja di tiap wilayah.'],
    one: ['Fokus satu wilayah', 'Berikan seluruh tambahan ke wilayah pilihan.'],
  };
  const byRate = (a, b) => a.jobs * b.seekers - b.jobs * a.seekers;
  const byName = (a, b) => a.name.localeCompare(b.name, 'id');
  const sorts = {
    added: (a, b) => b.extra - a.extra || byRate(a, b),
    lowest: byRate,
    change: (a, b) => b.extra * a.seekers - a.extra * b.seekers || byRate(a, b),
    name: byName,
  };

  // Bekerja pada salinan agar simulasi tidak mengubah data peta.
  function allocate(rows, amount, mode, target) {
    const result = rows.map((r) => ({ ...r, extra: 0 }));
    if (mode === 'one') {
      result.find((r) => r.id === target).extra = amount;
    } else if (mode === 'low') {
      // Cari titik pemerataan dengan menyisihkan satu unit per wilayah.
      // Bulatkan ke atas agar tiap penerima mencapai titik tersebut, lalu
      // bagikan sisa (maksimal 38 unit) satu per satu ke rasio terkecil.
      const queue = [...result].sort(byRate);
      let jobs = Math.max(0, amount - queue.length),
        people = 0;
      for (const r of queue) {
        if (people && r.jobs * people >= jobs * r.seekers) break;
        people += r.seekers;
        jobs += r.jobs;
      }
      let left = amount;
      for (const r of result) {
        r.extra = Math.max(0, Math.ceil((jobs * r.seekers) / people) - r.jobs);
        left -= r.extra;
      }
      while (left-- > 0) {
        const first = result.reduce((a, b) =>
          (a.jobs + a.extra) * b.seekers <= (b.jobs + b.extra) * a.seekers ? a : b,
        );
        first.extra++;
      }
    } else {
      // Metode sisa terbesar memastikan jumlah alokasi tepat, termasuk ketika
      // anggaran tidak habis dibagi 38. Jika seri, dahulukan kode terkecil.
      const weight = (r) => (mode === 'share' ? r.seekers : 1);
      const sum = result.reduce((n, r) => n + weight(r), 0);
      const remainder = (r) => (amount * weight(r)) % sum;
      let left = amount;
      for (const r of result) {
        r.extra = Math.floor((amount * weight(r)) / sum);
        left -= r.extra;
      }
      const order = [...result].sort((a, b) => remainder(b) - remainder(a));
      for (const r of order.slice(0, left)) r.extra++;
    }
    for (const r of result) {
      r.after = r.jobs + r.extra;
      r.rate = Math.round((1000 * r.after) / r.seekers) / 10;
    }
    return result;
  }

  window.renderSimulation = function (container) {
    const { rows } = window.ATLAS;
    const icon = window.icon;
    const $ = (key) => container.querySelector('#sim-' + key);
    const total = (key) => rows.reduce((n, r) => n + r[key], 0);
    const jobs = total('jobs'),
      people = total('seekers');
    const initial = [...rows].sort(byRate)[0];
    const under = rows.filter((r) => 2 * r.jobs < r.seekers).length;
    let result;
    container.innerHTML = `
      <div class="hero sim-heading">
        <div>
          <h1>Simulasi Bursa Kerja</h1>
          <p>Uji skenario penambahan lowongan dengan jumlah pencari kerja yang tetap mengikuti data 2025.</p>
        </div>
        <button class="btn primary" id="sim-export">${icon('download', 17)} Unduh simulasi CSV</button>
      </div>
      <div class="sim-layout">
        <form class="panel sim-settings" id="sim-form">
          <div class="sim-line">
            <h2>${icon('sliders-horizontal', 20)} Atur skenario</h2>
            <button type="button" id="sim-reset">${icon('rotate-ccw', 15)} Atur ulang</button>
          </div>
          <div class="sim-amount">
            <label for="sim-count">Lowongan tambahan</label>
            <output for="sim-count" id="sim-display"></output>
          </div>
          <input type="range" min="0" max="100000" step="500" value="10000" id="sim-count">
          <div class="sim-line sim-limits"><span>0</span><span>100.000</span></div>
          <fieldset>
            <legend>Strategi pembagian</legend>
            ${Object.entries(strategies)
              .map(
                ([id, [label, desc]]) => `
              <label class="sim-choice">
                <input type="radio" name="strategy" value="${id}" ${id === 'low' ? 'checked' : ''}>
                <span>${label}<small>${desc}</small></span>
              </label>`,
              )
              .join('')}
            <label class="selector" id="sim-target" hidden>
              <select id="sim-place" aria-label="Wilayah penerima tambahan">
                ${[...rows]
                  .sort(byName)
                  .map(
                    (r) =>
                      `<option value="${r.id}" ${r.id === initial.id ? 'selected' : ''}>${r.name}</option>`,
                  )
                  .join('')}
              </select>${icon('chevron-down', 16)}
            </label>
          </fieldset>
          <p class="sim-note">${icon('info', 16)}<span>Hasil ini hanya untuk latihan. Simulasi tidak memprediksi perekrutan atau mempertimbangkan kecocokan keahlian.</span></p>
        </form>
        <div class="sim-results">
          <section class="sim-kpis" id="sim-kpis" aria-live="polite" aria-label="Dampak simulasi di Jawa Timur"></section>
          <div class="sim-message">${icon('lightbulb', 20)}<p id="sim-summary"></p></div>
          <section class="panel sim-chart">
            <div class="sim-line">
              <h2>${icon('chart-bar', 21)} Dampak per wilayah</h2>
              <label class="selector">
                <select id="sim-sort" aria-label="Urutkan wilayah">
                  <option value="added">Alokasi terbesar</option>
                  <option value="lowest">Rasio awal terendah</option>
                  <option value="change">Kenaikan rasio terbesar</option>
                  <option value="name">Nama wilayah</option>
                </select>${icon('chevron-down', 16)}
              </label>
            </div>
            <div class="sim-key">
              <span>Lowongan per 100 pencari kerja</span><b>Awal</b><b>Tambahan</b>
            </div>
            <div class="sim-scroll" tabindex="0" role="region" aria-label="Grafik 38 wilayah, gulir untuk melihat seluruh hasil">
              <div class="sim-grid sim-header"><span>Wilayah (38)</span><span></span><span>Awal ${icon('arrow-right', 14)} Akhir</span><span>Alokasi</span></div>
              <div id="sim-chart"></div>
            </div>
            <p class="sim-caption">Gulir grafik dan pilih wilayah untuk melihat rinciannya. Batas 50 dihitung sebelum pembulatan rasio.</p>
          </section>
        </div>
      </div>`;

    function stat(label, before, after, detail) {
      return `<article class="panel sim-stat">
        <h3>${label}</h3>
        <div><span>${before}</span>${icon('arrow-right', 17)}<strong>${after}</strong></div>
        <small>${detail}</small>
      </article>`;
    }

    function draw() {
      const max = Math.max(...result.map((r) => r.after / r.seekers));
      const ordered = [...result].sort(sorts[$('sort').value]);
      $('chart').innerHTML = ordered
        .map((r) => {
          const percent = 100 / r.seekers / max;
          const info = `${r.name} · ${format(r.seekers)} pencari kerja · ${format(r.jobs)} → ${format(r.after)} lowongan`;
          return `<details class="sim-details"><summary class="sim-grid sim-row" title="${info}">
          <span class="sim-name">${r.name}</span>
          <span class="sim-bar" aria-hidden="true"><i style="width:${r.jobs * percent}%"></i><i style="width:${r.extra * percent}%"></i></span>
          <span class="sim-rates">${decimal(r.ratio)} ${icon('arrow-right', 14)} <strong>${decimal(r.rate)}</strong></span>
          <span class="sim-extra">${r.extra ? '+' : ''}${format(r.extra)}</span>
        </summary><p>${format(r.seekers)} pencari kerja · ${format(r.jobs)} lowongan awal · ${format(r.after)} lowongan setelah simulasi</p></details>`;
        })
        .join('');
      $('chart').parentElement.scrollTop = 0;
    }

    function update() {
      const count = +$('count').value;
      const mode = $('form').elements.strategy.value;
      $('target').hidden = mode !== 'one';
      $('display').value = format(count);
      $('count').style.setProperty('--progress', count / 1000 + '%');
      $('count').setAttribute('aria-valuetext', format(count) + ' lowongan');
      result = allocate(rows, count, mode, $('place').value);
      const low = result.reduce((a, b) => (a.after * b.seekers <= b.after * a.seekers ? a : b));
      const left = result.filter((r) => 2 * r.after < r.seekers).length;
      const winners = result.filter((r) => r.extra > 0).sort(sorts.added);
      $('kpis').innerHTML =
        stat(
          'Rasio Jawa Timur',
          decimal((100 * jobs) / people),
          decimal((100 * (jobs + count)) / people),
          'Lowongan per 100 pencari',
        ) +
        stat('Rasio di bawah 50', under, left, 'Wilayah dari 38 kab/kota') +
        stat(
          'Rasio terendah',
          decimal(initial.ratio),
          decimal(low.rate),
          initial.id === low.id ? low.name : initial.name + ' → ' + low.name,
        );
      const first = winners[0];
      let sentence =
        'Geser pengatur lowongan untuk mencoba sebuah skenario. Semua wilayah masih mengikuti data 2025.';
      if (mode === 'even' && count) {
        const from = winners[winners.length - 1].extra;
        sentence = `Setiap wilayah mendapat <b>${format(from)}${from === first.extra ? '' : '–' + format(first.extra)} lowongan</b>. Rasionya naik lebih tajam di wilayah dengan lebih sedikit pencari kerja.`;
      } else if (mode === 'one' && count) {
        sentence = `Di <b>${first.name}</b>, jumlah lowongan naik dari <b>${format(first.jobs)}</b> menjadi <b>${format(first.after)}</b>. Rasio di 37 wilayah lain tetap.`;
      } else if (count) {
        sentence = `<b>${winners.length} wilayah</b> mendapat tambahan. Alokasi terbesar di <b>${first.name}</b> sebanyak <b>${format(first.extra)} lowongan</b>.`;
      }
      $('summary').innerHTML = sentence;
      draw();
    }
    $('form').oninput = update;
    $('sort').onchange = draw;
    $('reset').onclick = () => {
      $('form').reset();
      $('sort').value = 'added';
      update();
    };
    $('export').onclick = () => {
      const mode = $('form').elements.strategy.value;
      window.saveCSV(
        'simulasi-bursa-kerja-' + mode + '-' + $('count').value + '.csv',
        result.map((r) => ({
          simulasi: 'Hipotetis',
          tahun_dasar: 2025,
          strategi: strategies[mode][0],
          tambahan_jawa_timur: +$('count').value,
          kode_wilayah: r.id,
          wilayah: r.fullName,
          pencari_kerja: r.seekers,
          lowongan_awal: r.jobs,
          alokasi: r.extra,
          lowongan_akhir: r.after,
          rasio_awal_per_100: r.ratio,
          rasio_akhir_per_100: r.rate,
        })),
      );
    };
    update();
  };
})();
