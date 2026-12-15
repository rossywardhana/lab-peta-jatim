// Jalankan dari folder aplikasi dengan "node data/periksa.cjs".
const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');

global.window = {};
require('./atlas.js');
const { rows, boundaries, raw, source } = window.ATLAS;
assert.ok(source.startsWith('https://opendata.jatimprov.go.id/dataset/'));
assert.equal(raw.length, 342);
// Sidik data 342 baris yang diambil dari API untuk periode 2025.
const sha = createHash('sha256').update(JSON.stringify(raw)).digest('hex');
assert.equal(sha, '4b363dbe177951179c78f615eefaad8bb02f584192c4abe9035f550235af0e85');
assert.equal(rows.length, 38);
assert.equal(boundaries.features.length, 38);
assert.equal(rows.filter((r) => r.fullName === r.mapName.toUpperCase()).length, 9);
assert.equal(new Set(rows.map((r) => r.code)).size, 38);
for (const r of rows) {
  assert.equal(r.id, r.code.replace('.', ''));
  assert.equal(r.fullName.replace('KABUPATEN ', ''), r.mapName.toUpperCase());
  for (const key of ['seekers', 'jobs', 'placed']) {
    assert.equal(r[key], r[key + 'M'] + r[key + 'F']);
  }
  assert.equal(r.ratio, Number(((100 * r.jobs) / r.seekers).toFixed(1)));
  assert.equal(r.gap, r.jobs - r.seekers);
}
const totals = {
  seekers: 585596,
  seekersM: 296721,
  seekersF: 288875,
  jobs: 413179,
  jobsM: 213448,
  jobsF: 199731,
  placed: 445938,
  placedM: 251108,
  placedF: 194830,
  gap: -172417,
};
for (const [key, expected] of Object.entries(totals)) {
  assert.equal(
    rows.reduce((n, r) => n + r[key], 0),
    expected
  );
}
assert.equal(rows.filter((r) => r.gap < 0).length, 31);
assert.equal(rows.filter((r) => r.placed > r.jobs).length, 26);
const ranked = [...rows].sort((a, b) => a.ratio - b.ratio);
assert.equal(ranked[0].name, 'Kab. Bangkalan');
assert.equal(ranked[0].ratio, 15.8);
assert.equal(ranked[37].name, 'Kota Probolinggo');
assert.equal(ranked[37].ratio, 206.7);
console.log(
  'Lulus. Data sumber, 114 rincian total, 38 kode wilayah, rasio, selisih, dan peringkat sesuai.'
);
