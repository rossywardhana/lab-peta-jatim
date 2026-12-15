// Jalankan dari Lab Peta Jatim dengan node data/uji-cerdas.cjs.
// Tambahkan --online untuk memeriksa metadata, ketiga tabel dan titik WFS melalui Node.js 18+.
'use strict';

const assert = require('node:assert/strict');
global.window = {};
require('./batas.js');
require('./cerdas.js');
require('./sekolah.js');
require('../indikator.js');

const { sources, raw, build, metrics, simulate, pointSource } = window.cerdas;
const { source, local, build: points } = window.sekolah;
const { attachNames } = window.petaUI;
const borders = window.batas.local;
const fields = ['students', 'teachers', 'schools'];
const grades = ['SMK', 'SMA', 'PK-PLK'];
const statuses = ['Semua', 'Negeri', 'Swasta'];
const totals = {
  SMK: [
    [785052, 47933, 2171],
    [353350, 19625, 299],
    [431702, 28308, 1872],
  ],
  SMA: [
    [551704, 32890, 1509],
    [359123, 19250, 423],
    [192581, 13640, 1086],
  ],
  'PK-PLK': [
    [22936, 3801, 399],
    [6538, 1192, 68],
    [16398, 2609, 331],
  ],
};

assert.deepEqual(Object.keys(sources), fields);
assert.deepEqual(Object.keys(raw), fields);
const districts = new Map(attachNames(build(), borders).map((r) => [r.id, r.name]));
assert.equal(districts.size, 38);
assert.equal(districts.get('3507'), 'Kab. Malang');
assert.equal(districts.get('3573'), 'Kota Malang');

for (const key of fields) {
  const item = sources[key];
  const url = new URL(item.url);
  assert.equal(url.origin, 'https://opendata.jatimprov.go.id');
  assert.equal(url.searchParams.get('per_page'), '500');
  assert.deepEqual(JSON.parse(url.searchParams.get('where')), { periode_update: ['2026-S1'] });
  assert.equal(raw[key].length, 228);
  for (const row of raw[key]) {
    const name = districts.get(String(row.kode_kabupaten_kota));
    assert.equal(name.replace(/^Kab\. /, 'Kabupaten ').toUpperCase(), row.nama_kabupaten_kota);
  }
  // Perubahan kategori lain harus terdeteksi meski filter awal hanya memilih SMK.
  assert.throws(() => build({ ...raw, [key]: raw[key].slice(1) }));
  for (const patch of [
    { kode_provinsi: 32 },
    { nama_provinsi: 'JATIM' },
    { kode_kabupaten_kota: 9999 },
    { nama_kabupaten_kota: 'MALANG' },
    { tahun: 2025 },
    { periode_update: '2026-S2' },
    { satuan: 'UNIT' },
    { kategori: 'SMK' },
    { kategori: raw[key][1].kategori },
    { id: raw[key][6].id },
    { id_index: raw[key][1].id_index },
    { jumlah: '1' },
    { jumlah: -1 },
    { jumlah: null },
    { jumlah: 1.1 },
    { jumlah: Infinity },
  ]) {
    const bad = [{ ...raw[key][0], ...patch }, ...raw[key].slice(1)];
    assert.throws(() => build({ ...raw, [key]: bad }));
  }
}

assert.throws(() => build(raw, 'SD'));
assert.throws(() => build(raw, 'SMK', 'Gabungan'));
assert.throws(() => metrics('SD'));
const reversed = Object.fromEntries(fields.map((key) => [key, [...raw[key]].reverse()]));
for (const grade of grades) {
  const indicators = metrics(grade);
  assert.deepEqual(Object.keys(indicators), ['perTeacher', 'perSchool', ...fields]);
  assert.deepEqual(indicators.perTeacher.cuts, grade === 'PK-PLK' ? [4, 5, 6, 7] : [10, 14, 18, 22]);
  for (const [key, item] of Object.entries(indicators)) {
    assert.equal(item.key, key);
    assert.equal(item.tone, '#996000');
    assert.equal(item.colors.length, 5);
    assert.equal(item.cuts.length, 4);
    assert.ok(item.cuts.every((v, i) => i === 0 || v > item.cuts[i - 1]));
    assert.equal(item.format(null), '—');
    assert.equal(item.format(NaN), '—');
  }
  const sets = statuses.map((status, i) => {
    const rows = build(raw, grade, status);
    assert.deepEqual(rows, build(reversed, grade, status));
    assert.equal(rows.length, 38);
    assert.deepEqual(
      fields.map((key) => rows.reduce((total, r) => total + r[key], 0)),
      totals[grade][i],
    );
    for (const r of rows) {
      assert.match(r.id, /^35\d\d$/);
      assert.equal(r.perTeacher, r.teachers ? r.students / r.teachers : null);
      assert.equal(r.perSchool, r.schools ? r.students / r.schools : null);
      assert.equal(simulate(r, 0), r.perTeacher);
      assert.equal(simulate(r, 10), r.students / (r.teachers + 10));
    }
    return rows;
  });
  const [all, publicRows, privateRows] = sets;
  all.forEach((r, i) => {
    for (const key of fields) assert.equal(r[key], publicRows[i][key] + privateRows[i][key]);
  });
}

const malang = build().find((r) => r.id === '3507');
assert.deepEqual(malang, {
  id: '3507',
  students: 53521,
  teachers: 2910,
  schools: 143,
  perTeacher: 53521 / 2910,
  perSchool: 53521 / 143,
});
assert.equal(metrics().perTeacher.format(malang.perTeacher), '18,39');
assert.equal(metrics().perSchool.format(malang.perSchool), '374,3');
for (const extra of [-1, 0.5, '15', null, Infinity, Number.MAX_SAFE_INTEGER])
  assert.equal(simulate(malang, extra), null);
assert.equal(simulate(null, 1), null);
for (const [status, expected] of [
  ['Negeri', ['3571', '3574', '3576']],
  ['Swasta', ['3511', '3527']],
]) {
  const rows = build(raw, 'PK-PLK', status);
  for (const key of ['perTeacher', 'perSchool']) {
    assert.deepEqual(
      rows.filter((r) => r[key] === null).map((r) => r.id),
      expected,
    );
  }
}

assert.equal(source, pointSource);
assert.equal(local.length, 4000);
assert.equal(new Set(local.map((r) => r.npsn)).size, 4000);
assert.equal(new Set(local.map((r) => r.id)).size, 38);
assert.equal(new Set(local.map((r) => [r.lon, r.lat].join(','))).size, 3974);
assert.equal(local.filter((r) => r.status === 'Negeri').length, 787);
assert.equal(local.filter((r) => r.status === 'Swasta').length, 3213);
assert.deepEqual(
  local.find((r) => r.npsn === '20526020'),
  {
    npsn: '20526020',
    name: 'SDLB ABCD PGRI 2 JAJAG',
    status: 'Swasta',
    district: 'Gambiran',
    id: '3510',
    lon: 114.1606,
    lat: -8.4014,
  },
);

// Susun kembali GeoJSON memakai nama dari batas kabupaten/kota sebagai acuan independen.
const features = local.map((r) => ({
  type: 'Feature',
  geometry: { type: 'MultiPoint', coordinates: [[r.lon, r.lat]] },
  properties: {
    NPSN: Number(r.npsn),
    Nama: r.name,
    Status: r.status,
    Kecamatan: r.district,
    Kabupaten: districts.get(r.id),
  },
}));
const collection = { type: 'FeatureCollection', features, numberMatched: 4000, numberReturned: 4000 };
assert.deepEqual(points(collection), local);
assert.throws(() => points({ ...collection, features: features.slice(1) }));
assert.throws(() => points({ ...collection, numberMatched: 4001 }));
assert.throws(() => points({ ...collection, crs: { properties: { name: 'EPSG:3857' } } }));
for (const patch of [
  { NPSN: features[1].properties.NPSN },
  { NPSN: null },
  { Status: 'Lainnya' },
  { Kabupaten: 'Malang' },
  { Nama: '<img src=x>' },
  { Kecamatan: '' },
]) {
  const bad = { ...features[0], properties: { ...features[0].properties, ...patch } };
  assert.throws(() => points({ ...collection, features: [bad, ...features.slice(1)] }));
}
for (const coordinates of [
  [],
  [[-7, 112]],
  [[110.9, NaN]],
  [
    [111, -7],
    [112, -7],
  ],
]) {
  const bad = { ...features[0], geometry: { type: 'MultiPoint', coordinates } };
  assert.throws(() => points({ ...collection, features: [bad, ...features.slice(1)] }));
}
console.log(
  'Jatim Cerdas lulus. 684 baris, 9 kombinasi jenjang/status, 38 wilayah dan 4.000 titik sekolah.',
);

async function read(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(25000) });
  assert.ok(response.ok, 'HTTP ' + response.status + ' ' + url);
  return response.json();
}

async function online() {
  const api = {};
  for (const [key, item] of Object.entries(sources)) {
    const { data: metadata } = await read(item.meta);
    assert.equal(metadata.slug, item.meta.split('/').pop());
    assert.equal(metadata.name, item.title);
    assert.equal(metadata.organisasi_name, item.producer);
    assert.equal(metadata.satuan.toLowerCase(), item.unit);
    assert.equal(
      new URL(item.url).pathname,
      '/api/cleaned-bigdata/auto/' + metadata.schema + '/' + metadata.table,
    );
    const { data, pagination } = await read(item.url);
    assert.equal(pagination.page, 1);
    assert.equal(pagination.total_page, 1);
    assert.equal(pagination.total_data, 228);
    assert.equal(pagination.has_next, false);
    api[key] = data;
  }
  for (const grade of grades) {
    for (const status of statuses)
      assert.deepEqual(build(api, grade, status), build(raw, grade, status));
  }
  const onlinePoints = points(await read(source.url));
  const sorted = (rows) => [...rows].sort((a, b) => a.npsn.localeCompare(b.npsn));
  assert.deepEqual(sorted(onlinePoints), sorted(local));
  console.log(
    'Metadata, angka Open Data Jatim dan titik WFS Satu Peta Jatim cocok dengan salinan lokal.',
  );
}
if (process.argv.includes('--online'))
  online().catch((error) => {
    console.error(error.message.slice(0, 1000));
    process.exitCode = 1;
  });
