// Jalankan dari folder Lab Peta Jatim dengan node data/uji-hijau.cjs.
'use strict';
const assert = require('node:assert/strict');
global.window = {};
require('./hijau.js');
const { raw, sources, build } = window.hijau;

for (const [key, source] of Object.entries(sources)) {
  assert.equal(raw[key].length, 114);
  const params = new URL(source.url).searchParams;
  assert.equal(params.get('per_page'), '500');
  assert.deepEqual(JSON.parse(params.get('where')), { periode_update: ['2023', '2024', '2025'] });
}
const rows = build(raw);
assert.equal(rows.length, 114);
assert.deepEqual(rows, build({ ...raw, waste: raw.waste.slice().reverse() }));
assert.deepEqual(rows[0], { id: '3501', year: 2023, waste: 30.02, water: 50 });
assert.deepEqual(rows.filter(r => r.waste === null).map(r => r.id), ['3511', '3514']);

function pearson(pairs) {
  const sum = f => pairs.reduce((a, r) => a + f(r), 0);
  const x = sum(r => r.waste) / pairs.length;
  const y = sum(r => r.water) / pairs.length;
  return sum(r => (r.waste - x) * (r.water - y)) /
    Math.sqrt(sum(r => (r.waste - x) ** 2) * sum(r => (r.water - y) ** 2));
}

// Hasil pembanding dihitung terpisah dari respons API tanggal 14 Desember 2026.
const expected = [
  [2023, 36, 0, -0.060320, -0.060320],
  [2024, 38, 9,  0.026188,  0.189117],
  [2025, 38, 21, -0.391592, -0.520105]
];
for (const [year, n, zeros, allR, positiveR] of expected) {
  const group = rows.filter(r => r.year === year);
  assert.equal(group.length, 38);
  assert.equal(new Set(group.map(r => r.id)).size, 38);
  assert.ok(group.every(r => /^35(0[1-9]|1\d|2\d|7[1-9])$/.test(r.id) && Number.isFinite(r.water)));
  const pairs = group.filter(r => r.waste !== null);
  const positive = pairs.filter(r => r.waste > 0);
  assert.equal(pairs.length, n);
  assert.equal(pairs.length - positive.length, zeros);
  assert.equal(+pearson(pairs).toFixed(6), allR);
  assert.equal(+pearson(positive).toFixed(6), positiveR);
}

// Pembaruan harus menolak kunci ganda, cakupan berbeda, dan nilai rusak.
const replace = (key, edits) => ({
  ...raw, [key]: [{ ...raw[key][0], ...edits }, ...raw[key].slice(1)]
});
assert.throws(() => build({ ...raw, waste: raw.waste.slice(1) }));
assert.throws(() => build(replace('water', raw.water[1])));
for (const edits of [
  { kode_provinsi: 34 }, { kode_kabupaten_kota: 3500 }, { nama_kabupaten_kota: 'KOTA BATU' },
  { satuan: 'PERSEN' }, { periode_update: '2025' }, { periode_update: '2026', tahun: 2026 }
]) assert.throws(() => build(replace('water', edits)));
for (const value of [true, undefined, 'rusak', '9.2%', '3e1', -1, 101, NaN, Infinity]) {
  assert.throws(() => build(replace('waste', { persentase_sampah_yang_dikelola: value })));
}
assert.equal(build(replace('water', { indeks_kualitas_air: null }))[0].water, null);
assert.equal(build(replace('water', { indeks_kualitas_air: '0.0' }))[0].water, 0);
assert.equal(build(replace('water', { indeks_kualitas_air: '58,27' }))[0].water, 58.27);
assert.deepEqual(build(raw), rows);
console.log('Jatim Hijau lulus. 114 pasangan wilayah dan tahun, 112 pasangan angka, 30 angka nol pada data sampah.');
