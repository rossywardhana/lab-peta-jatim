// Data diterapkan oleh pemanggil hanya setelah kedua portal dan hasil join lolos pemeriksaan.
(() => {
  'use strict';

  const wfs = 'https://geoserver.jatimprov.go.id/geoserver/diskominfo/ows';
  const layer = 'diskominfo:view_administrasi_ar_kabkot_jatim';
  // URL contoh di panel pengajaran mengikuti permintaan yang dikirim oleh aplikasi.
  const metadata = () => new URL(window.ATLAS.source.replace('/dataset/', '/api/datasets/'));
  let latest = {
    schema: 'dinas_tenaga_kerja_dan_transmigrasi_provinsi_jawa_timur',
    table: 'pncr_krj_trdftr_lwngn_krj_trdftr_dn_pnmptn_pmnhn_tng_krj_mnrt_k',
  };
  function tableURL() {
    const url = metadata();
    url.pathname = '/api/cleaned-bigdata/auto/' + latest.schema + '/' + latest.table;
    url.search = new URLSearchParams({
      page: '1',
      per_page: '500',
      where: JSON.stringify({ periode_update: ['2025'] }),
    });
    return url;
  }
  function mapURL(start) {
    const url = new URL(wfs);
    url.search = new URLSearchParams({
      service: 'WFS',
      version: '2.0.0',
      request: 'GetFeature',
      typeNames: layer,
      count: '10',
      startIndex: String(start),
      sortBy: 'ID',
      outputFormat: 'application/json',
    });
    return url;
  }
  const starts = [0, 10, 20, 30];
  window.atlasURLs = () => [metadata(), tableURL(), ...starts.map(mapURL)].map((url) => url.href);

  class DataError extends Error {}
  function check(condition, message) {
    if (!condition) throw new DataError(message);
  }

  async function getJSON(url, signal) {
    const response = await fetch(url, {
      signal,
      cache: 'no-store',
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
    });
    check(response.ok, 'Portal mengembalikan HTTP ' + response.status + '.');
    return response.json();
  }

  async function loadTable(atlas, signal, progress) {
    progress('Membaca metadata Disnakertrans…');
    const url = metadata();
    const { data } = await getJSON(url, signal);
    check(
      data &&
        data.slug === url.pathname.split('/').pop() &&
        [data.schema, data.table].every((s) => typeof s === 'string' && /^[a-z0-9_]+$/.test(s)),
      'Metadata tabel tidak sesuai.'
    );
    progress('Mengambil data tahun 2025…');
    latest = { schema: data.schema, table: data.table };
    const page = await getJSON(tableURL(), signal);
    check(
      Array.isArray(page.data) && page.data.length === 342 && !page.pagination?.has_next,
      'Diperlukan 342 baris data tahun 2025.'
    );

    // Teks, kode dan kategori harus sesuai dengan salinan tepercaya. Angka boleh direvisi.
    const key = (r) => r.kode_kabupaten_kota + '|' + r.kategori;
    const expected = new Map(atlas.raw.map((r) => [key(r), r]));
    const labels = [
      'kode_provinsi',
      'nama_provinsi',
      'kode_kabupaten_kota',
      'nama_kabupaten_kota',
      'periode_update',
      'tahun',
      'satuan',
      'kategori',
    ];
    return page.data.map((r) => {
      const ref = expected.get(key(r));
      check(
        ref &&
          labels.every((k) => ref[k] === r[k]) &&
          [r.id, r.id_index, r.jumlah].every((n) => Number.isSafeInteger(n) && n >= 0),
        'Data tidak sesuai atau ada kategori ganda.'
      );
      expected.delete(key(r));
      return { ...ref, id: r.id, id_index: r.id_index, jumlah: r.jumlah };
    });
  }

  function cleanRing(ring) {
    const invalid = 'Koordinat batas wilayah tidak valid.';
    check(Array.isArray(ring) && ring.length >= 4, invalid);
    for (const point of ring) {
      check(
        Array.isArray(point) &&
          (point.length === 2 || point.length === 3) &&
          Number.isFinite(point[0]) &&
          point[0] >= 110 &&
          point[0] <= 117 &&
          Number.isFinite(point[1]) &&
          point[1] >= -10 &&
          point[1] <= -4,
        invalid
      );
      point.length = 2; // Buang Z hanya pada hasil unduhan baru.
    }
    const last = ring[ring.length - 1];
    check(ring[0][0] === last[0] && ring[0][1] === last[1], invalid);
  }

  async function loadMap(atlas, signal, progress) {
    const code = 'Kode Kabupaten';
    const expected = new Map(atlas.boundaries.features.map(({ properties: p }) => [p[code], p]));
    const features = [];
    for (const start of starts) {
      progress('Mengambil batas wilayah ' + (start + 1) + '–' + Math.min(start + 10, 38) + '…');
      const page = await getJSON(mapURL(start), signal);
      check(
        page.type === 'FeatureCollection' &&
          Array.isArray(page.features) &&
          page.features.length === Math.min(10, 38 - start) &&
          page.numberMatched === 38,
        'Satu Peta harus memuat 38 wilayah.'
      );
      check(page.crs?.properties?.name === 'urn:ogc:def:crs:EPSG::4326', 'Peta harus memakai WGS 84.');
      for (const { properties: p, geometry } of page.features) {
        const ref = expected.get(p[code]);
        check(
          ref &&
            Object.keys(ref).every((k) =>
              typeof ref[k] === 'number' ? Number.isFinite(p[k]) : p[k] === ref[k]
            ),
          'Atribut wilayah berubah atau kode peta ganda.'
        );
        expected.delete(p[code]);
        check(
          geometry?.type === 'MultiPolygon' &&
            Array.isArray(geometry.coordinates) &&
            geometry.coordinates.length,
          'Bentuk batas wilayah tidak sesuai.'
        );
        for (const polygon of geometry.coordinates) {
          check(Array.isArray(polygon) && polygon.length, 'Poligon batas wilayah kosong.');
          polygon.forEach(cleanRing);
        }
        // Abaikan semua kolom selain skema lokal, termasuk atribut tambahan dari GeoServer.
        const properties = Object.fromEntries(Object.keys(ref).map((k) => [k, p[k]]));
        features.push({
          type: 'Feature',
          properties,
          geometry: {
            type: 'MultiPolygon',
            coordinates: geometry.coordinates,
          },
        });
      }
    }
    return { type: 'FeatureCollection', features };
  }

  window.fetchAtlas = async function (onProgress, signal) {
    const atlas = window.ATLAS;
    const request = new AbortController();
    const cancel = () => request.abort();
    const timeout = setTimeout(cancel, 35000);
    if (signal?.aborted) cancel();
    else signal?.addEventListener('abort', cancel, { once: true });
    let step = 'open';
    const loading = (message) => onProgress(step, 'loading', message);
    try {
      const raw = await loadTable(atlas, request.signal, loading);
      onProgress(step, 'ok', '342 baris · 9 kategori');
      step = 'wfs';
      const boundaries = await loadMap(atlas, request.signal, loading);
      onProgress(step, 'ok', '38 batas wilayah · WGS 84');
      step = 'join';
      loading('Memeriksa total dan kode wilayah…');
      const rows = atlas.join(raw, boundaries);
      check(rows.length === 38, 'Hasil penggabungan belum lengkap.');
      onProgress(step, 'ok', '38 dari 38 wilayah cocok');
      return { rows, raw, boundaries };
    } catch (error) {
      const message = signal?.aborted
        ? 'Pengambilan data dibatalkan.'
        : request.signal.aborted
          ? 'Waktu tunggu portal habis.'
          : error instanceof DataError
            ? error.message
            : step === 'join'
              ? 'Total, kategori, atau kode tidak sesuai.'
              : 'Portal tidak dapat diakses atau respons tidak valid.';
      onProgress(step, 'error', message);
      throw new Error(message);
    } finally {
      clearTimeout(timeout);
      signal?.removeEventListener('abort', cancel);
    }
  };
})();
