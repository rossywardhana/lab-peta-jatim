// Jalankan node data/uji-kml.cjs untuk uji lokal tanpa internet.
// Tambahkan jalur GeoJSON batas penuh sebagai argumen untuk menguji penyederhanaan.
'use strict';
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
global.window = {};
for (const file of [
  './batas',
  './jalan',
  './siaga',
  './cerdas',
  '../indikator',
  '../assets/topo.min',
  '../kml',
])
  require(file + '.js');

const { batas, roads, siaga, petaUI, createJatimKML, mapBoundariesForDisplay } = window;
const rows = petaUI.attachNames(siaga.build(siaga.raw), batas.local);
const options = {
  boundaries: batas.local,
  roads,
  rows,
  metric: petaUI.attributes.damaged,
  palette: Object.fromEntries(rows.map((r) => [r.id, r.damaged == null ? null : '#1234ab'])),
  period: 'Semester II 2025',
  opacity: 0.5,
  showAreas: true,
  showRoads: true,
};
const count = (s, tag) => s.split('<' + tag + '>').length - 1;
function verify(xml, polygons, holes, lines) {
  const bytes = Buffer.byteLength(xml);
  const total = count(xml, 'Placemark');
  assert.ok(bytes < 5000000 && total < 2000);
  assert.equal(total, polygons + lines);
  assert.equal(count(xml, 'Polygon'), polygons);
  assert.equal(count(xml, 'outerBoundaryIs'), polygons);
  assert.equal(count(xml, 'innerBoundaryIs'), holes);
  assert.equal(count(xml, 'LineString'), lines);
  const border = '<LineStyle><color>666d6345</color><width>0.65</width></LineStyle>';
  const road = '<LineStyle><color>ad452b37</color><width>1.1</width></LineStyle>';
  assert.equal(xml.includes(border), polygons > 0);
  assert.equal(xml.includes(road), lines > 0);
  assert.doesNotMatch(xml, /<(MultiGeometry|Folder|NetworkLink)>/);
  for (const [, style] of xml.matchAll(/<styleUrl>#([^<]+)<\/styleUrl>/g))
    assert.ok(xml.includes('<Style id="' + style + '">'));
  for (const [, type, path] of xml.matchAll(
    /<(outer|inner)BoundaryIs><LinearRing><coordinates>([^<]+)</g
  )) {
    const points = path.split(' ').map((s) => s.split(',').map(Number));
    assert.deepEqual(points[0], points[points.length - 1]);
    assert.ok(points.length >= 4);
    const area = points
      .slice(1)
      .reduce((sum, [x, y], i) => sum + points[i][0] * y - points[i][1] * x, 0);
    assert.ok(type === 'outer' ? area > 0 : area < 0);
  }
  // xmllint memeriksa keseluruhan dokumen tanpa akses jaringan jika tersedia.
  const check = spawnSync('xmllint', ['--nonet', '--noout', '-'], { input: xml, encoding: 'utf8' });
  if (check.error?.code === 'ENOENT') console.warn('xmllint tidak tersedia. Uji sintaks XML dilewati.');
  else assert.equal(check.status, 0, check.stderr);
  console.log(total, 'Placemark,', bytes, 'byte. Uji geometri dan gaya lulus.');
}

const both = createJatimKML(options);
verify(both, 201, 7, 236);
assert.ok(both.includes('<PolyStyle><color>80ab3412</color>'));
const fallback = createJatimKML({ ...options, opacity: undefined });
assert.ok(fallback.includes('<PolyStyle><color>38ab3412</color>'));
assert.ok(fallback.includes('<PolyStyle><color>1dcec7bb</color>'));
assert.ok(createJatimKML({ ...options, opacity: 0 }).includes('<PolyStyle><color>00ab3412</color>'));
assert.ok(both.includes('Data kosong') && both.includes('0,00 km'));
assert.ok(both.includes('Dinas PU Bina Marga') && both.includes('dinaspu:jln_prov'));
for (const row of rows) assert.ok(both.includes('<name>' + row.name + '</name>'));
const areas = createJatimKML({ ...options, showRoads: false, period: 'A & B < C' });
verify(areas, 201, 7, 0);
assert.ok(areas.includes('A &amp; B &lt; C'));
verify(createJatimKML({ showAreas: false, showRoads: true, roads }), 0, 0, 236);
assert.throws(() => createJatimKML({ showAreas: false, showRoads: false }));
assert.equal(createJatimKML(options), both);

// Poligon pendidikan membawa nilai tabel, terpisah dari titik WFS tanpa jenjang dan tahun.
const { cerdas } = window;
const schoolRows = petaUI.attachNames(cerdas.build(cerdas.raw, 'PK-PLK', 'Negeri'), batas.local);
const period = 'Semester I 2026 · PK-PLK · Negeri';
for (const metric of Object.values(cerdas.metrics('PK-PLK'))) {
  const palette = Object.fromEntries(
    schoolRows.map((r) => [
      r.id,
      r[metric.key] == null ? null : metric.colors[metric.cuts.filter((c) => r[metric.key] >= c).length],
    ])
  );
  const output = createJatimKML({
    ...options,
    rows: schoolRows,
    metric,
    palette,
    period,
    showRoads: false,
  });
  verify(output, 201, 7, 0);
  assert.ok(output.includes('Dinas Pendidikan') && output.includes(metric.label));
  assert.equal(count(output, 'Point'), 0);
  assert.doesNotMatch(output, /NPSN|NaN|Infinity|undefined/);
  for (const r of schoolRows) {
    const row = output.split('<Placemark><name>' + r.name + '</name>')[1].split('</Placemark>')[0];
    assert.ok(row.includes('<Data name="Periode"><value>' + period + '</value>'));
    const value = r[metric.key];
    assert.ok(row.includes('<Data name="Nilai"><value>' + (value ?? '') + '</value>'));
    assert.ok(row.includes(value == null ? 'Data kosong' : metric.format(value)));
  }
}

if (process.argv[2]) {
  const full = JSON.parse(require('node:fs').readFileSync(process.argv[2], 'utf8'));
  const reduced = mapBoundariesForDisplay(full);
  assert.deepEqual(
    reduced.features.map((f) => f.properties),
    full.features.map((f) => f.properties)
  );
  const parts = full.features.flatMap((f) => f.geometry.coordinates);
  const holes = parts.reduce((n, p) => n + p.length - 1, 0);
  verify(createJatimKML({ ...options, boundaries: reduced }), parts.length, holes, 236);
}
