(() => {
  'use strict';

  const sessions = new Map();
  const symbols = {
    employment: 'briefcase-business',
    students: 'graduation-cap',
    teachers: 'users',
    schools: 'school',
    schoolPoints: 'map-pin',
    clinics: 'hospital',
    waste: 'recycle',
    water: 'droplet',
    roads: 'construction',
    risk: 'shield-alert',
    population: 'users',
    borders: 'map',
    routes: 'route',
  };
  const shortNames = {
    employment: 'Pasar kerja terdaftar',
    students: 'Siswa menurut jenjang dan status sekolah',
    teachers: 'Guru menurut jenjang dan status sekolah',
    schools: 'Jumlah lembaga pendidikan',
    schoolPoints: 'Lokasi sekolah',
    clinics: 'Puskesmas menurut jenis pelayanan',
    waste: 'Sampah terkelola',
    water: 'Indeks kualitas air',
    roads: 'Kondisi jalan provinsi',
    risk: 'Indeks risiko bencana',
    population: 'Jumlah penduduk',
    borders: 'Batas wilayah',
    routes: 'Garis jalan provinsi',
  };

  // Tampilkan dan gunakan daftar URL yang sama. Tabel kondisi jalan perlu dua halaman.
  function sourceList(topic) {
    const { sources, raw } = window[topic];
    const list = Object.entries(sources).map(([key, source]) => {
      const count = raw[key].length;
      const limit = Number(new URL(source.url).searchParams.get('per_page'));
      const urls = Array.from({ length: Math.ceil(count / limit) }, (_, i) => {
        const url = new URL(source.url);
        url.searchParams.set('page', i + 1);
        return url.href;
      });
      return { ...source, key, count, limit, urls, summary: count + ' baris · ' + source.unit };
    });
    list.push({
      key: 'borders',
      title: 'Batas administrasi kabupaten/kota Jawa Timur',
      producer: 'Biro Pemerintahan dan Otonomi Daerah Provinsi Jawa Timur',
      year: '2023',
      summary: '38 wilayah · 4 halaman WFS',
      urls: window.batas.urls,
      note: 'Skala 1:250.000, WGS 84. Satu Peta mengirim 10, 10, 10, lalu 8 wilayah. Kode tanpa titik di tabel dicocokkan dengan kode bertitik pada peta.',
    });
    if (topic === 'cerdas') {
      const source = window.cerdas.pointSource;
      list.push({
        ...source,
        key: 'schoolPoints',
        urls: [source.url],
        summary: '4.000 titik sekolah · WFS',
      });
    }
    if (topic === 'siaga' || document.body.dataset.topic === 'maps')
      list.push({
        ...window.roadSource,
        key: 'routes',
        year: 'Tahun tidak tercantum',
        urls: [window.roadSource.url],
        summary: 'Garis WFS untuk konteks',
      });
    return list;
  }

  async function read(url, signal) {
    const res = await fetch(url, {
      signal,
      cache: 'no-store',
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
    });
    if (!res.ok) throw new Error('Portal merespons HTTP ' + res.status + '.');
    return res.json();
  }

  async function readTable(item, signal, report) {
    report('Memeriksa metadata…');
    const { data: meta } = await read(item.meta, signal);
    const path = new URL(item.url).pathname;
    if (
      !meta ||
      meta.slug !== new URL(item.meta).pathname.split('/').pop() ||
      path !== '/api/cleaned-bigdata/auto/' + meta.schema + '/' + meta.table
    ) {
      throw new Error('Metadata portal tidak sesuai dengan tabel.');
    }
    const records = [];
    for (const [i, url] of item.urls.entries()) {
      report('Mengambil halaman ' + (i + 1) + ' dari ' + item.urls.length + '…');
      const { data, pagination: p } = await read(url, signal);
      if (
        p?.page !== i + 1 ||
        p.total_data !== item.count ||
        p.total_page !== item.urls.length ||
        p.has_next !== i + 1 < item.urls.length ||
        !Array.isArray(data) ||
        data.length !== Math.min(item.limit, item.count - records.length)
      ) {
        throw new Error('Jumlah baris atau halaman pada portal telah berubah.');
      }
      records.push(...data);
    }
    return records;
  }

  async function synchronize(topic, list, signal, report) {
    const raw = {};
    for (const item of list.filter((s) => s.meta)) {
      raw[item.key] = await readTable(item, signal, (text) => report(item.key, text));
    }
    report('', 'Memeriksa kategori, periode, dan nilai…');
    const rows = window[topic].build(raw);
    const boundaries = await window.batas.fetch(signal, (text) => report('borders', text));
    const codes = new Set(
      boundaries.features.map((f) => f.properties['Kode Kabupaten'].replace('.', '')),
    );
    if (new Set(rows.map((r) => r.id)).size !== codes.size || rows.some((r) => !codes.has(r.id))) {
      throw new Error('Kode tabel dan peta tidak cocok.');
    }
    let roads, received, points;
    if (topic === 'cerdas') {
      report('schoolPoints', 'Mengambil lokasi sekolah dari Satu Peta…');
      points = window.sekolah.build(await read(window.cerdas.pointSource.url, signal));
    }
    if (topic === 'siaga' || document.body.dataset.topic === 'maps') {
      report('routes', 'Mengambil garis dari Satu Peta…');
      const geo = await read(window.roadSource.url, signal);
      roads = window.prepareRoads(geo);
      received = geo.features.length;
    }
    const updated =
      new Intl.DateTimeFormat('id-ID', {
        timeZone: 'Asia/Jakarta',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hourCycle: 'h23',
      }).format(new Date()) + ' WIB';
    return { payload: { rows, raw, boundaries, roads, points, updated }, received };
  }

  // Hanya ikon dan struktur tetap yang ditulis sebagai HTML. Isi dan URL memakai API DOM.
  function node(tag, cls, text) {
    const el = document.createElement(tag);
    el.className = cls;
    if (text !== undefined) el.textContent = text;
    return el;
  }

  function urlBox(label, url) {
    const box = node('div', 'src-request');
    const tools = node('div', 'src-actions');
    const link = node('a', 'src-link');
    link.href = url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.textContent = label;
    link.insertAdjacentHTML('beforeend', window.icon('arrow-up-right', 14));
    link.title = 'Buka ' + label + ' di tab baru';
    const copy = node('button', 'src-copy');
    copy.type = 'button';
    copy.setAttribute('aria-live', 'polite');
    copy.setAttribute('aria-label', 'Salin URL ' + label);
    const code = node('code', 'src-code', url);
    const idle = window.icon('copy', 14) + 'Salin URL';
    copy.innerHTML = idle;
    let reset;
    copy.onclick = async () => {
      clearTimeout(reset);
      try {
        await navigator.clipboard.writeText(url);
        copy.innerHTML = window.icon('check', 14) + 'Tersalin';
      } catch {
        const range = document.createRange();
        range.selectNodeContents(code);
        const selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
        copy.textContent = 'URL dipilih · salin manual';
      }
      reset = setTimeout(() => {
        copy.innerHTML = idle;
      }, 2400);
    };
    tools.append(node('span', 'src-get', 'GET'), link, copy);
    box.append(tools, code);
    return box;
  }

  function sourceItem(item) {
    const detail = node('details', 'src-item');
    const head = node('summary', 'src-summary');
    const glyph = node('span', 'src-mark');
    glyph.innerHTML = window.icon(symbols[item.key], 19);
    const name = node('span', 'src-name');
    name.append(
      node('strong', '', shortNames[item.key]),
      node('span', '', item.year + ' · ' + item.summary),
    );
    head.append(glyph, name);
    head.insertAdjacentHTML('beforeend', window.icon('chevron-down', 17));
    const body = node('div', 'src-info');
    body.append(
      node('strong', '', item.title),
      node(
        'p',
        'src-producer',
        item.producer + ' · ' + (item.meta ? 'Open Data Jatim' : 'Satu Peta Jatim'),
      ),
      node('p', 'src-note', item.note),
    );
    const portal = node('a', 'src-portal', item.meta ? 'Halaman dataset' : 'Portal Satu Peta Jatim');
    portal.href = item.meta
      ? item.meta.replace('/api/datasets/', '/dataset/')
      : 'https://satupeta.jatimprov.go.id/';
    portal.target = '_blank';
    portal.rel = 'noopener noreferrer';
    portal.insertAdjacentHTML('beforeend', window.icon('arrow-up-right', 14));
    body.append(portal);
    if (item.meta) body.append(urlBox('Metadata', item.meta));
    item.urls.forEach((url, i) => {
      const desc = item.meta ? 'Data' : 'GeoJSON WFS';
      const label = desc + (item.urls.length > 1 ? ' · halaman ' + (i + 1) : '');
      body.append(urlBox(label, url));
    });
    detail.append(head, body);
    return detail;
  }

  // Beranda menampilkan satu daftar tanpa mengulang tabel penduduk dan batas wilayah.
  window.renderSourceCatalog = function (container) {
    const items = new Map();
    for (const topic of ['kerja', 'hijau', 'siaga', 'sehat', 'cerdas']) {
      for (const item of sourceList(topic)) items.set(item.key, item);
    }
    const tables = [...items.values()].filter((item) => item.meta);
    const layers = [...items.values()].filter((item) => !item.meta);
    container.replaceChildren(...[...tables, ...layers].map(sourceItem));
    return { tables: tables.length, layers: layers.length };
  };

  window.showSources = function (topic, apply) {
    if (document.querySelector('.src-dialog[open]')) return;
    const list = sourceList(topic);
    const dialog = node('dialog', 'src-dialog');
    dialog.setAttribute('aria-labelledby', 'src-title');
    dialog.innerHTML = `
      <div class="src-top">
        <div><h2 id="src-title">Sumber data &amp; API</h2>
        <p>${{ kerja: 'Pasar kerja', siaga: 'Jatim Siaga', hijau: 'Jatim Hijau', sehat: 'Jatim Sehat', cerdas: 'Jatim Cerdas' }[topic]} · Open Data &amp; Satu Peta</p></div>
        <button type="button" class="src-close" aria-label="Tutup" autofocus>${window.icon('x')}</button>
      </div>
      <div class="src-state">
        <div role="status" aria-live="polite"><strong class="src-current"></strong><p class="src-status"></p></div>
        <button type="button" class="btn primary src-sync"></button>
      </div>
      <div class="src-scroll">
        <p class="src-help">Buka tiap sumber untuk melihat catatan data dan menyalin URL permintaan GET.</p>
        <div class="src-list"></div>
        ${document.body.dataset.topic === 'maps' ? '<p class="src-credits">Peta dasar daring dari <a target="_blank" rel="noopener noreferrer" href="https://www.google.com/maps">Google Maps</a>. Angka dan batas berwarna bersumber dari tabel dan lapisan Jatim di atas. <a target="_blank" rel="noopener noreferrer" href="https://developers.google.com/maps/documentation/javascript/datalayer">Dokumentasi lapisan Data</a></p>' : ''}
        <p class="src-credits">Garis pantai sekitar Jawa Timur dari
          <a href="https://www.naturalearthdata.com/" target="_blank" rel="noopener noreferrer">Natural Earth</a>
          skala 1:10.000.000 melalui world-atlas. Lapisan ini disimpan lokal.</p>
      </div>`;
    const find = (selector) => dialog.querySelector(selector);
    const status = find('.src-status'),
      current = find('.src-current'),
      sync = find('.src-sync');
    const display = () => {
      const session = sessions.get(topic);
      current.textContent = session
        ? 'Data API · ' + session.updated
        : topic === 'cerdas'
          ? 'Salinan lokal · 15 Desember 2026'
          : 'Salinan lokal · 14 Desember 2026';
      const schools = list.find((item) => item.key === 'schoolPoints');
      if (schools)
        schools.summary =
          (session?.points ?? window.sekolah.local.length).toLocaleString('id-ID') +
          ' titik sekolah · WFS';
      const road = list.find((item) => item.key === 'routes');
      if (road) {
        const drawn = session?.drawn ?? window.roads.features.length;
        road.summary = drawn + ' dari ' + (session?.received ?? 238) + ' fitur tergambar';
      }
    };
    display();
    status.textContent = 'Pembaruan berlaku sampai halaman dimuat ulang.';
    const panel = find('.src-list');
    for (const item of list) panel.append(sourceItem(item));
    // Hanya tautan publik. URL skrip Google berkunci tidak pernah disalin ke panel.
    if (document.body.dataset.topic === 'maps') {
      const details = node('details', 'src-item');
      const summary = node('summary', 'src-summary');
      const badge = node('span', 'src-mark');
      badge.innerHTML = window.icon('earth', 19);
      const name = node('span', 'src-name');
      name.append(
        node('strong', '', 'Google Maps'),
        node('span', '', 'Peta dasar · jalan, satelit, dan medan'),
      );
      summary.append(badge, name);
      summary.insertAdjacentHTML('beforeend', window.icon('chevron-down', 17));
      const body = node('div', 'src-info');
      body.append(
        node(
          'p',
          'src-note',
          'Google menyediakan peta dan citra satelit. Nilai indikator berasal dari Open Data Jatim. Poligon berwarna mengikuti batas Satu Peta.',
        ),
      );
      body.append(urlBox('Buka lokasi', document.getElementById('go').href));
      body.append(
        urlBox(
          'Maps JavaScript API',
          'https://developers.google.com/maps/documentation/javascript/get-api-key',
        ),
      );
      body.append(
        urlBox(
          'Lapisan GeoJSON',
          'https://developers.google.com/maps/documentation/javascript/datalayer',
        ),
      );
      body.append(
        urlBox(
          'Jenis peta dasar',
          'https://developers.google.com/maps/documentation/javascript/maptypes',
        ),
      );
      details.append(summary, body);
      panel.append(details);
    }
    const idle = () => {
      sync.innerHTML = window.icon('refresh-cw', 16) + 'Ambil dari API';
    };
    idle();
    let request;
    sync.onclick = async () => {
      if (request) {
        request.abort();
        return;
      }
      request = new AbortController();
      const { signal } = request;
      let timedOut = false;
      const timer = setTimeout(() => {
        timedOut = true;
        request.abort();
      }, 45000);
      sync.innerHTML = window.icon('x', 16) + 'Batalkan';
      dialog.dataset.state = 'loading';
      let step;
      const report = (key, text) => {
        step = key;
        status.textContent = (key ? shortNames[key] + ' · ' : '') + text;
      };
      try {
        const { payload, received } = await synchronize(topic, list, signal, report);
        if (signal.aborted || !dialog.open) return;
        apply(payload);
        sessions.set(topic, {
          updated: payload.updated,
          points: payload.points?.length,
          drawn: payload.roads?.features.length,
          received,
        });
        display();
        list.forEach((row, index) => {
          if (!row.meta)
            panel.children[index].querySelector('.src-name span').textContent =
              row.year + ' · ' + row.summary;
        });
        dialog.dataset.state = 'ok';
        status.textContent = 'Data 38 wilayah berhasil diperbarui untuk sesi ini.';
      } catch (error) {
        if (!dialog.open) return;
        dialog.dataset.state = signal.aborted && !timedOut ? '' : 'error';
        const reason = timedOut
          ? 'Waktu tunggu habis.'
          : signal.aborted
            ? 'Dibatalkan.'
            : error instanceof TypeError || error instanceof SyntaxError
              ? 'Portal tidak dapat dibaca.'
              : error.message;
        status.textContent =
          (!signal.aborted && step ? shortNames[step] + ' · ' : '') +
          reason +
          ' Data sebelumnya tetap dipakai.';
      } finally {
        clearTimeout(timer);
        request = null;
        idle();
      }
    };
    find('.src-close').onclick = () => dialog.close();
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
    dialog.onclose = () => {
      request?.abort();
      dialog.remove();
    };
    document.body.append(dialog);
    dialog.showModal();
  };
})();
