// Jalankan dengan node data/uji-kerja.cjs dari folder Lab Peta Jatim.
// Tambahkan --online untuk memeriksa metadata dan data API memakai Node.js 18+.
'use strict';
const assert = require('node:assert/strict');
global.window = {};
require('./kerja.js');
const { raw, sources, build } = window.kerja;
const rows = build(raw);
const source = sources.employment;
const url = new URL(source.url);
assert.equal(url.searchParams.get('page'), '1');
assert.equal(url.searchParams.get('per_page'), '500');
assert.deepEqual(JSON.parse(url.searchParams.get('where')), {periode_update: ['2025']});
assert.equal(raw.employment.length, 342);
assert.equal(rows.length, 38);
assert.equal(new Set(rows.map(r => r.id)).size, 38);
assert.deepEqual(rows[0], {id: '3501', jobs: 2065, seekers: 2954, placed: 2694,
  jobsM: 1046, jobsF: 1019, seekersM: 1393, seekersF: 1561, placedM: 979, placedF: 1715});
const totals = {
  seekers: 585596, seekersM: 296721, seekersF: 288875,
  jobs: 413179, jobsM: 213448, jobsF: 199731,
  placed: 445938, placedM: 251108, placedF: 194830
};
for (const [field, total] of Object.entries(totals)) {
  assert.equal(rows.reduce((n, row) => n + row[field], 0), total);
}
for (const row of rows) {
  assert.match(row.id, /^35(0[1-9]|1\d|2\d|7[1-9])$/);
  for (const suffix of ['', 'M', 'F']) assert.ok(row['seekers' + suffix] > 0);
}
assert.equal(rows.filter(r => r.placed > r.jobs).length, 26);
assert.deepEqual(build({employment: [...raw.employment].reverse()}), rows);

const edit = patch => ({employment: [{...raw.employment[0], ...patch}, ...raw.employment.slice(1)]});
assert.throws(() => build({employment: raw.employment.slice(1)}));
for (const patch of [
  {kategori: raw.employment[1].kategori}, {id_index: raw.employment[1].id_index},
  {kode_kabupaten_kota: 3502}, {nama_kabupaten_kota: 'PACITAN'},
  {tahun: 2024}, {periode_update: '2024'}, {satuan: 'KM'},
  {jumlah: null}, {jumlah: -1}, {jumlah: 0.1}, {jumlah: '2065'}, {jumlah: 2066}
]) assert.throws(() => build(edit(patch)));
console.log('Jatim Kerja lulus. Ada 38 wilayah dan 114 total yang cocok dengan rincian jenis kelamin.');

async function read(target) {
  const response = await fetch(target, {signal: AbortSignal.timeout(20000)});
  assert.ok(response.ok, 'HTTP ' + response.status);
  return response.json();
}
async function checkAPI() {
  const {data: meta} = await read(source.meta);
  assert.equal(meta.slug, source.meta.split('/').pop());
  assert.equal(meta.name, source.title);
  assert.equal(meta.organisasi_name, source.producer);
  assert.equal(url.pathname, '/api/cleaned-bigdata/auto/' + meta.schema + '/' + meta.table);
  const {data: employment, pagination} = await read(url);
  assert.equal(pagination.total_data, 342);
  assert.equal(pagination.total_page, 1);
  assert.equal(pagination.has_next, false);
  const online = build({employment});
  console.log(JSON.stringify(online) === JSON.stringify(rows)
    ? 'Data API sesuai dengan salinan lokal.'
    : 'Data API lulus validasi struktur, nilainya berbeda dari salinan lokal.');
}
if (process.argv.includes('--online')) checkAPI().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
