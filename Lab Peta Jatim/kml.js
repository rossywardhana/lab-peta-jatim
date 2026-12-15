// Ekspor lokal. Setiap pulau dan setiap garis menjadi Placemark tersendiri.
(() => {
  'use strict';

  const xml = (value) =>
    String(value)
      .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g, '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&apos;');
  const info = {
    shown: ['persen', 'DLH'],
    water: ['indeks', 'DLH'],
    damaged: ['km', 'Dinas PU Bina Marga'],
    risk: ['poin', 'BPBD'],
    population: ['jiwa', 'Dinas Pemberdayaan Perempuan, Perlindungan Anak dan Kependudukan'],
    jobs: ['posisi', 'Disnakertrans'],
    seekers: ['orang', 'Disnakertrans'],
    placed: ['orang', 'Disnakertrans'],
    ratio: ['lowongan per 100 pencari', 'Disnakertrans'],
    perTeacher: ['siswa per guru', 'Dinas Pendidikan'],
    perSchool: ['siswa per lembaga', 'Dinas Pendidikan'],
    students: ['siswa', 'Dinas Pendidikan'],
    teachers: ['guru', 'Dinas Pendidikan'],
    schools: ['lembaga', 'Dinas Pendidikan'],
    per100k: [
      'puskesmas per 100.000 penduduk',
      'Dinas Kesehatan dan Dinas Pemberdayaan Perempuan, Perlindungan Anak dan Kependudukan',
    ],
    perArea: ['puskesmas per 1.000 km²', 'Dinas Kesehatan dan Satu Peta'],
    clinics: ['unit', 'Dinas Kesehatan'],
    inpatient: ['unit rawat inap', 'Dinas Kesehatan'],
    outpatient: ['unit non rawat inap', 'Dinas Kesehatan'],
    perClinic: [
      'jiwa per puskesmas',
      'Dinas Kesehatan dan Dinas Pemberdayaan Perempuan, Perlindungan Anak dan Kependudukan',
    ],
  };
  const code = (f) => f.properties['Kode Kabupaten'].replace('.', '');
  const polygons = (f) =>
    f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates;
  const borderCredit = 'Batas administrasi dari Satu Peta Jatim, versi 2023, skala 1:250.000.';
  const roadCredit =
    'Jaringan jalan provinsi dari Satu Peta Jatim (dinaspu:jln_prov). Tahun tidak tercantum. Garis menunjukkan jaringan. Lokasi kerusakan tidak tersedia.';

  // KML menyimpan warna sebagai alfa, biru, hijau, merah.
  function color(hex, opacity) {
    const alpha = Math.round(255 * opacity)
      .toString(16)
      .padStart(2, '0');
    return (alpha + hex.slice(5) + hex.slice(3, 5) + hex.slice(1, 3)).toLowerCase();
  }

  function lineStyle(hex, opacity, width) {
    return `<LineStyle><color>${color(hex, opacity)}</color><width>${width}</width></LineStyle>`;
  }

  function coordinates(points) {
    return points
      .map(([x, y]) => {
        if (!Number.isFinite(x) || !Number.isFinite(y) || Math.abs(x) > 180 || Math.abs(y) > 90)
          throw new Error('Koordinat WGS 84 tidak valid.');
        return x + ',' + y;
      })
      .join(' ');
  }

  function signedArea(points) {
    const [x, y] = points[0];
    let area = 0;
    for (let i = 1; i < points.length; i++) {
      const [a, b] = points[i - 1],
        [c, d] = points[i];
      area += (a - x) * (d - y) - (c - x) * (b - y);
    }
    return area / 2;
  }

  // Sederhanakan WFS berukuran penuh satu kali untuk layar dan ekspor.
  // Jika penyederhanaan meruntuhkan pulau atau lubang, pakai cincin asli.
  function mapBoundariesForDisplay(boundaries) {
    const count = boundaries.features.reduce(
      (sum, f) =>
        sum +
        polygons(f)
          .flat()
          .reduce((n, r) => n + r.length, 0),
      0
    );
    if (count <= 100000 || !window.reduceBorders) return boundaries;
    const reduced = new Map(
      window.reduceBorders(boundaries).features.map((f) => [code(f), polygons(f)])
    );
    const features = boundaries.features.map((f) => {
      const simple = reduced.get(code(f));
      const parts = polygons(f).map((part, i) =>
        part.map((points, j) => {
          const ring = simple?.[i]?.[j];
          return ring?.length >= 4 && signedArea(ring) ? ring : points;
        })
      );
      const coordinates = f.geometry.type === 'Polygon' ? parts[0] : parts;
      return { ...f, geometry: { ...f.geometry, coordinates } };
    });
    return { ...boundaries, features };
  }
  window.mapBoundariesForDisplay = mapBoundariesForDisplay;

  // Cincin luar berlawanan arah jarum jam. Cincin lubang searah jarum jam.
  function ring(points, inner) {
    const [x, y] = points[0];
    const end = points[points.length - 1];
    if (end[0] !== x || end[1] !== y) points = [...points, points[0]];
    const area = signedArea(points);
    if (!area) return '';
    const tag = inner ? 'innerBoundaryIs' : 'outerBoundaryIs';
    const ordered = area < 0 === inner ? points : [...points].reverse();
    return (
      '<' +
      tag +
      '><LinearRing><coordinates>' +
      coordinates(ordered) +
      '</coordinates></LinearRing></' +
      tag +
      '>'
    );
  }

  function placemark(name, description, style, data, shape) {
    const attributes = Object.entries(data)
      .map(([key, value]) => '<Data name="' + key + '"><value>' + xml(value) + '</value></Data>')
      .join('');
    return (
      '<Placemark><name>' +
      xml(name) +
      '</name><description>' +
      xml(description) +
      '</description><styleUrl>#' +
      style +
      '</styleUrl><ExtendedData>' +
      attributes +
      '</ExtendedData>' +
      shape +
      '</Placemark>'
    );
  }

  function areas({ boundaries, rows, metric, palette, period, opacity }, styles, features) {
    const records = new Map(rows.map((row) => [row.id, row]));
    const [unit, agency] = info[metric.key] || [metric.suffix || '', 'Pemerintah'];
    const source = 'Open Data Jatim, ' + agency + ' Provinsi Jawa Timur.';
    for (const f of mapBoundariesForDisplay(boundaries).features) {
      const id = code(f),
        r = records.get(id);
      if (!r) throw new Error('Data wilayah ' + id + ' tidak tersedia.');
      const n = r[metric.key],
        value = Number.isFinite(n) ? metric.format(n) : 'Data kosong';
      const hex = palette?.[id];
      const valid = Number.isFinite(n) && /^#[a-f\d]{6}$/i.test(hex);
      const fill = valid ? color(hex, opacity) : color('#bbc7ce', opacity * 0.52);
      const style = 'area' + fill;
      if (!styles.has(style))
        styles.set(
          style,
          '<Style id="' +
            style +
            '">' +
            lineStyle('#45636d', 0.4, 0.65) +
            '<PolyStyle><color>' +
            fill +
            '</color><fill>1</fill><outline>1</outline></PolyStyle></Style>'
        );
      const parts = polygons(f);
      let drawn = 0;
      parts.forEach((part) => {
        const rings = part.map((points, j) => ring(points, j > 0));
        if (!rings[0]) return;
        drawn++;
        const desc =
          metric.label +
          ' · ' +
          value +
          ' · ' +
          period +
          '. ' +
          source +
          ' ' +
          borderCredit +
          (parts.length > 1
            ? ' Nilai berlaku untuk seluruh wilayah. Hindari penjumlahan antarbagian.'
            : '');
        const data = {
          Kode: r.code,
          Wilayah: r.name,
          Bagian: drawn,
          Indikator: metric.label,
          Nilai: Number.isFinite(n) ? n : '',
          Satuan: unit,
          Periode: period,
        };
        features.push(placemark(r.name, desc, style, data, '<Polygon>' + rings.join('') + '</Polygon>'));
      });
      if (!drawn) throw new Error('Batas wilayah ' + id + ' tidak dapat digambar.');
    }
    return source + ' ' + borderCredit;
  }

  function routes(roads, styles, features) {
    styles.set('road', '<Style id="road">' + lineStyle('#372b45', 0.68, 1.1) + '</Style>');
    for (const { properties: p, geometry: g } of roads.features) {
      const lines = g.type === 'LineString' ? [g.coordinates] : g.coordinates;
      lines.forEach((points, i) => {
        if (points.length < 2) throw new Error('Koordinat garis jalan tidak lengkap.');
        features.push(
          placemark(
            p.name,
            roadCredit,
            'road',
            { ID_WFS: p.objectid, Bagian: i + 1, Status: p.status, Periode: 'Tidak tercantum' },
            '<LineString><tessellate>1</tessellate><coordinates>' +
              coordinates(points) +
              '</coordinates></LineString>'
          )
        );
      });
    }
  }

  window.createJatimKML = function (options) {
    const { showAreas = true, showRoads = false, metric, period, roads, opacity } = options;
    if (!showAreas && !showRoads) throw new Error('Pilih setidaknya satu lapisan untuk diekspor.');
    const styles = new Map(),
      features = [],
      credits = [];
    const label = showAreas ? metric.label + ' · ' + period : 'Jaringan jalan provinsi';
    if (showAreas)
      credits.push(
        areas(
          { ...options, opacity: Number.isFinite(opacity) ? Math.max(0, Math.min(1, opacity)) : 0.22 },
          styles,
          features
        )
      );
    if (showRoads) {
      routes(roads, styles, features);
      credits.push(roadCredit);
    }
    const kml =
      '<?xml version="1.0" encoding="UTF-8"?>\n' +
      '<kml xmlns="http://www.opengis.net/kml/2.2"><Document><name>Jawa Timur · ' +
      xml(label) +
      '</name><description>' +
      xml(credits.join(' ')) +
      '</description>\n' +
      [...styles.values()].join('\n') +
      '\n' +
      features.join('\n') +
      '\n</Document></kml>';
    if (features.length > 2000 || new TextEncoder().encode(kml).length >= 5000000)
      throw new Error('Berkas terlalu besar. Coba ekspor tiap lapisan secara terpisah.');
    return kml;
  };
})();
