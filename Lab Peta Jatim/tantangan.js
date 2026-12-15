// Tantangan membaca data. Hanya draf dalam tab ini yang disimpan selama sesi.
(() => {
  'use strict';
  const sessions = new Map();
  const icon = (name, size = 18) => window.icon(name, size);
  const finite = Number.isFinite;
  const fmt = (n) => n.toLocaleString('id-ID', { maximumFractionDigits: 2 });
  const escape = (value) =>
    String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
  const region = (r) => r.name || r.id;
  const count = (n) => n + ' wilayah';

  function coverage(green, rows) {
    const base = green ? rows.filter((r) => r.year === 2023) : rows;
    const missing = base.filter((r) => (green ? !finite(r.waste) || !finite(r.water) : !finite(r.damaged)));
    const zero = base.filter((r) => r.damaged === 0);
    const n = base.length - missing.length;
    const names = missing.length <= 2 ? missing.map(region).join(' dan ') : count(missing.length);
    const explain = green
      ? (missing.length ? names + ' tidak memiliki pasangan data lengkap. ' : '') +
        'Bandingkan hanya wilayah yang punya angka untuk kedua indikator.'
      : (zero.length ? region(zero[0]) + ' memiliki catatan 0 km dan tetap dihitung. ' : '') +
        'Wilayah tanpa catatan jalan provinsi perlu ditandai sebagai data kosong.';
    const options = [...new Set([base.length, n, n - 1, n - 2, n + 1, n + 2])]
      .filter((x) => x >= 0 && x <= base.length)
      .slice(0, 3);
    return {
      label: 'Cakupan data',
      title: green
        ? 'Berapa wilayah yang bisa dipakai untuk membandingkan sampah dan kualitas air pada 2023?'
        : 'Berapa wilayah yang bisa dibandingkan berdasarkan kondisi jalan provinsi semester II 2025?',
      caption: green ? 'Data tahun 2023' : 'Jalan provinsi · Semester II 2025',
      stats: [
        ['Jumlah wilayah', base.length],
        [green ? 'Data tidak lengkap' : 'Tanpa catatan jalan', missing.length],
      ],
      choices: options.map(count),
      correct: options.indexOf(n),
      why: explain,
    };
  }

  function compare(green, rows) {
    const [x, y] = green ? ['waste', 'water'] : ['damaged', 'risk'];
    const eligible = rows.filter((r) => (!green || r.year === 2025) && finite(r[x]) && finite(r[y]));
    const by = (k) => [...eligible].sort((a, b) => b[k] - a[k]);
    const a = by(x)[0];
    const b = by(y).find((r) => r !== a && r[x] !== a[x] && r[y] !== a[y]);
    if (!b)
      return {
        label: 'Perbandingan',
        title: 'Apakah perbedaan satu indikator saja cukup untuk membuktikan hubungan sebab akibat?',
        caption: 'Data yang bisa dipasangkan',
        stats: [['Wilayah', eligible.length]],
        choices: ['Selalu cukup', 'Belum cukup', 'Cukup jika angkanya tinggi'],
        correct: 1,
        why: 'Periksa waktu pencatatan, faktor lain dan kelengkapan data sebelum mengambil kesimpulan.',
      };
    const first = region(a),
      second = region(b);
    const same = a[y] > b[y];
    return {
      label: 'Perbandingan',
      title: 'Wilayah mana yang mencatat angka lebih tinggi untuk kedua indikator sekaligus?',
      caption: green ? 'Jawa Timur · 2025' : 'Jalan provinsi 2025 · Risiko bencana 2024',
      table: [
        [
          'Wilayah',
          ...(green ? ['Sampah dikelola', 'Indeks kualitas air'] : ['Jalan rusak', 'Indeks risiko']),
        ],
        ...[a, b].map((row) => [region(row), fmt(row[x]) + (green ? '%' : ' km'), fmt(row[y])]),
      ],
      choices: [first, second, 'Tidak ada. Masing-masing lebih tinggi pada satu indikator.'],
      correct: same ? 0 : 2,
      why: green
        ? `${first} mencatat persentase sampah dikelola lebih tinggi. Indeks kualitas air lebih tinggi di ${same ? first : second}. Bandingkan nilai dalam kolom yang sama.`
        : `Jalan rusak lebih panjang di ${first}. Indeks risiko bencana lebih tinggi di ${same ? first : second}. Indeks ini berlaku untuk seluruh wilayah, sehingga risiko tiap ruas perlu diperiksa lagi.`,
    };
  }

  function zeros(rows) {
    const observations = (year) =>
      rows.filter((r) => r.year === year && finite(r.water) && finite(r.waste));
    const withoutZero = observations(2025).filter((r) => r.waste !== 0);
    return {
      label: 'Menafsirkan angka nol',
      title: 'Jika persentase sampah dikelola tercatat 0%, apa langkah awal yang paling masuk akal?',
      caption: 'Wilayah dengan data lengkap dan sampah dikelola 0%',
      stats: [2023, 2024, 2025].map((y) => [y, observations(y).filter((r) => r.waste === 0).length]),
      choices: [
        'Menganggap tidak ada kegiatan pengelolaan sampah.',
        'Menanyakan arti nol kepada penyedia data dan membandingkan hasil dengan dan tanpa nol.',
        'Mengganti semua angka nol dengan rata-rata wilayah lain.',
      ],
      correct: 1,
      why: `Pada 2025 ada ${count(observations(2025).length)} dengan pasangan lengkap. Jika nol disisihkan, tersisa ${count(withoutZero.length)}. Perubahan jumlah wilayah dapat memengaruhi kesimpulan.`,
    };
  }

  function allocation(rows) {
    const highest = rows.filter((r) => finite(r.budget)).sort((a, b) => b.budget - a.budget)[0];
    return {
      label: 'Menafsirkan simulasi',
      title: 'Apa arti angka anggaran yang muncul pada simulasi?',
      caption: highest ? 'Alokasi terbesar dalam skenario aktif' : 'Cakupan skenario',
      stats: highest
        ? [[region(highest), 'Rp' + fmt(highest.budget) + ' juta']]
        : [['Wilayah', rows.length]],
      choices: [
        'Perkiraan pembagian dana sesuai pengaturan yang dipilih.',
        'Dana yang sudah disetujui pemerintah untuk perbaikan jalan.',
        'Biaya pasti untuk memperbaiki seluruh ruas yang rusak.',
      ],
      correct: 0,
      why: 'Ubah bobot dan bandingkan urutan prioritas. Untuk memperkirakan biaya nyata, periksa kondisi setiap ruas dan biaya perbaikan per kilometer.',
    };
  }

  const prompts = ['Pertanyaan riset', 'Dugaan awal', 'Cara menguji', 'Keterbatasan data'];
  const examples = {
    hijau: [
      'Bagaimana hubungan persentase sampah dikelola dengan Indeks Kualitas Air di Jawa Timur pada 2025?',
      'Wilayah dengan persentase pengelolaan sampah lebih tinggi cenderung memiliki indeks kualitas air lebih tinggi.',
      'Buat diagram pencar untuk semua pasangan lengkap. Bandingkan arah hubungan saat nilai nol disertakan dan disisihkan.',
      'Arti nilai nol perlu dikonfirmasi. Sumber pencemaran lain juga dapat memengaruhi kualitas air.',
    ],
    siaga: [
      'Bagaimana perubahan bobot risiko bencana memengaruhi urutan prioritas perbaikan jalan provinsi?',
      'Wilayah dengan indeks risiko tinggi akan naik peringkat ketika bobot risiko diperbesar.',
      'Pertahankan jumlah anggaran, lalu bandingkan lima wilayah pertama pada dua pengaturan bobot.',
      'Indeks risiko 2024 menggambarkan tingkat wilayah. Data jalan semester II 2025 hanya mencakup ruas provinsi.',
    ],
  };

  function evidence(q) {
    const body = q.table
      ? `<table><thead><tr>${q.table[0].map((t) => `<th>${t}</th>`).join('')}</tr></thead>
          <tbody>${q.table
            .slice(1)
            .map(
              ([name, v, w]) => `<tr><th scope="row">${escape(name)}</th><td>${v}</td><td>${w}</td></tr>`
            )
            .join('')}</tbody></table>`
      : `<div class="tq-stats">${q.stats
          .map(([label, value]) => `<div><span>${escape(label)}</span><b>${escape(value)}</b></div>`)
          .join('')}</div>`;
    return `<div class="tq-data"><small>${q.caption}</small>${body}</div>`;
  }

  function save(topic, title, responses) {
    const content = [
      'Ide riset mahasiswa · ' + title,
      ...responses.map((text, i) => prompts[i] + '\n' + text.trim()),
      'Sumber latihan · Lab Peta Jatim, Open Data Jatim dan Satu Peta Jatim',
      topic === 'hijau'
        ? 'Sampah dan Indeks Kualitas Air 2023–2025'
        : 'Kondisi jalan provinsi dan penduduk semester II 2025, indeks risiko bencana 2024. Anggaran bersifat hipotetis.',
    ].join('\n\n');
    const link = document.createElement('a');
    link.href = URL.createObjectURL(
      new Blob(['\uFEFF' + content + '\n'], { type: 'text/plain;charset=utf-8' })
    );
    link.download = 'ide-riset-jatim-' + topic + '.txt';
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(link.href), 2000);
  }

  window.showChallenge = function (topic, rows) {
    const green = topic === 'hijau';
    const title = green ? 'Jatim Hijau' : 'Jatim Siaga';
    const questions = [coverage(green, rows), compare(green, rows), green ? zeros(rows) : allocation(rows)];
    const signature = JSON.stringify(questions);
    const state = sessions.get(topic) || { draft: prompts.map(() => '') };
    if (state.signature !== signature) Object.assign(state, { signature, step: 0, answers: [] });
    sessions.set(topic, state);

    const dialog = document.createElement('dialog');
    dialog.className = 'tq-dialog tq-' + topic;
    dialog.setAttribute('aria-labelledby', 'tq-title');
    dialog.innerHTML = `
      <div class="tq-top">
        <span class="tq-emblem">${icon(green ? 'leaf' : 'route', 23)}</span>
        <div><b>Tantangan riset</b><small>${title} · 5 menit</small></div>
        <button type="button" aria-label="Tutup tantangan" data-tq="close">${icon('x', 20)}</button>
      </div>
      <div class="tq-progress" aria-hidden="true"></div>
      <div class="tq-body"></div>
      <div class="tq-foot"></div>`;
    const get = (selector) => dialog.querySelector(selector);
    const body = get('.tq-body'),
      footer = get('.tq-foot');
    const score = () => questions.filter((q, i) => q.correct === state.answers[i]).length;

    function worksheet() {
      body.innerHTML = `
        <div class="tq-kicker">${icon('badge-check', 16)} ${score()} dari ${questions.length} jawaban tepat</div>
        <h2 id="tq-title" tabindex="-1">Rancang risetmu</h2>
        <div class="tq-tools"><span>Tulis satu kalimat per bagian.</span>
          <button type="button" data-tq="example">${icon('lightbulb', 16)} Isi contoh</button>
        </div>
        <form id="tq-form">${prompts
          .map(
            (prompt, i) => `
          <label>${prompt}<textarea name="idea${i}" rows="2" required maxlength="1200"
            placeholder="${['Apa yang ingin kamu ketahui?', 'Apa hasil yang kamu perkirakan?', 'Data apa yang akan kamu bandingkan?', 'Apa yang masih perlu diperiksa?'][i]}"></textarea></label>`
          )
          .join('')}
          <small class="tq-status" role="status">Draf tersimpan selama halaman ini terbuka.</small>
        </form>`;
      const fields = [...body.querySelectorAll('textarea')];
      fields.forEach((field, i) => {
        field.value = state.draft[i];
        field.oninput = () => {
          field.setCustomValidity(field.value.trim() ? '' : 'Tuliskan satu kalimat.');
          state.draft[i] = field.value;
          get('.tq-status').textContent = 'Draf tersimpan selama halaman ini terbuka.';
          get('[data-tq="example"]').disabled = fields.every((f) => f.value.trim());
        };
      });
      const example = get('[data-tq="example"]');
      example.disabled = fields.every((f) => f.value.trim());
      example.onclick = () => {
        fields.forEach((field, i) => {
          if (field.value.trim()) return;
          field.value = examples[topic][i];
          field.oninput();
        });
        get('.tq-status').textContent = 'Contoh mengisi bagian kosong. Sesuaikan dengan idemu.';
      };
      get('#tq-form').onsubmit = (event) => {
        event.preventDefault();
        save(topic, title, state.draft);
        get('.tq-status').textContent = 'Unduhan ide riset sudah dimulai.';
      };
      footer.innerHTML = `
        <button type="button" data-tq="repeat">${icon('rotate-ccw', 16)} Ulangi kuis</button>
        <button class="btn primary" form="tq-form" type="submit">${icon('download', 17)} Unduh .txt</button>`;
    }

    function quiz(q) {
      const picked = state.answers[state.step];
      const answered = picked !== undefined;
      const good = picked === q.correct;
      const last = state.step === questions.length - 1;
      body.innerHTML = `
        <div class="tq-kicker">Soal ${state.step + 1} dari ${questions.length} · ${q.label}</div>
        <h2 id="tq-title" tabindex="-1">${q.title}</h2>
        ${evidence(q)}
        <div class="tq-options">${q.choices
          .map((choice, i) => {
            const right = answered && i === q.correct;
            const wrong = !good && picked === i;
            return `<button type="button" data-tq-answer="${i}" class="${right ? 'tq-right' : wrong ? 'tq-wrong' : ''}"
            ${answered ? 'disabled' : ''}><span>${'ABC'[i]}</span>${escape(choice)}
            ${right ? icon('circle-check') : wrong ? icon('circle-x') : ''}</button>`;
          })
          .join('')}</div>
        <div class="tq-feedback" role="status"></div>`;
      if (answered) {
        get('.tq-feedback').innerHTML =
          `<b>${good ? 'Tepat.' : 'Jawaban yang tepat adalah ' + 'ABC'[q.correct] + '.'}</b> ${escape(q.why)}`;
      }
      footer.innerHTML = `
        ${
          state.step
            ? `<button type="button" data-tq="back">${icon('arrow-left', 16)} Kembali</button>`
            : `<small>${answered ? 'Jawaban tercatat' : 'Pilih satu jawaban'}</small>`
        }
        <button class="btn primary" type="button" data-tq="next" ${answered ? '' : 'disabled'}>
          ${last ? 'Susun ide riset' : 'Berikutnya'}${icon('arrow-right', 17)}</button>`;
    }

    function draw(answered = false) {
      const q = questions[state.step];
      get('.tq-progress').innerHTML = Array.from(
        { length: 4 },
        (_, i) => `<span class="${i <= state.step ? 'tq-done' : ''}"></span>`
      ).join('');
      if (q) quiz(q);
      else worksheet();
      if (!answered) body.scrollTop = 0;
      if (dialog.open) {
        const focus = answered ? get('[data-tq="next"]') : get('#tq-title');
        focus.focus({ preventScroll: true });
      }
      if (answered) body.scrollTop = body.scrollHeight;
    }

    dialog.addEventListener('click', (event) => {
      const button = event.target.closest('button');
      if (!button || button.disabled) return;
      const { tq, tqAnswer } = button.dataset;
      if (tq === 'close') return dialog.close();
      if (tqAnswer !== undefined) {
        state.answers[state.step] = Number(tqAnswer);
        draw(true);
        return;
      }
      if (tq === 'repeat') Object.assign(state, { step: 0, answers: [] });
      else if (tq === 'back') state.step--;
      else if (tq === 'next') state.step++;
      else return;
      draw();
    });
    dialog.addEventListener('close', () => dialog.remove(), { once: true });
    document.body.append(dialog);
    draw();
    dialog.showModal();
    get('#tq-title').focus({ preventScroll: true });
  };
})();
