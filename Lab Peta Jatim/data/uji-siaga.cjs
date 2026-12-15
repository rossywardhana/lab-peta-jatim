// Jalankan dari folder aplikasi dengan node data/uji-siaga.cjs
// Tambahkan --online untuk menguji pembacaan API dan paginasi dengan Node.js 18+.
const assert = require('node:assert/strict');
global.window = {};
require('./siaga.js');
const { raw, sources, build } = window.siaga;
const rows = build(raw);
const roadRows = rows.filter(r => r.length !== null);
const segments = roadRows.flatMap(r => r.segments);
const sumKm = key => roadRows.reduce((n, r) => n + Math.round(r[key] * 100), 0) / 100;

assert.equal(raw.roads.length, 928);
assert.equal(raw.risk.length, 38);
assert.equal(raw.population.length, 76);
assert.equal(new Set(rows.map(r => r.id)).size, 38);
assert.equal(rows.reduce((n, r) => n + r.population, 0), 42226212);
assert.equal(Math.max(...rows.map(r => r.risk)), 122.07);
assert.equal(Math.min(...rows.map(r => r.risk)), 63.89);
assert.equal(segments.length, 232);
assert.equal(new Set(segments.map(s => s.name)).size, 219);
assert.equal(roadRows.length, 34);
assert.equal(sumKm('length'), 1667);
assert.equal(sumKm('light'), 143.98);
assert.equal(sumKm('heavy'), 80.83);
assert.equal(sumKm('damaged'), 224.81);
assert.equal(rows.find(r => r.id === '3507').damaged, 25.71);
assert.equal(rows.find(r => r.id === '3524').heavy, 17.9);
assert.equal(rows.find(r => r.id === '3575').damaged, 0);
assert.deepEqual(rows.filter(r => !r.segments.length).map(r => r.id), ['3526','3574','3576','3577']);
for (const r of rows.filter(x => !x.segments.length)) {
  assert.deepEqual([r.length, r.light, r.heavy, r.damaged], [null, null, null, null]);
}
const copy = () => JSON.parse(JSON.stringify(raw));
const reversed = copy();
Object.values(reversed).forEach(records => records.reverse());
assert.deepEqual(build(reversed), rows);
for (const edit of [
  v => v.roads.pop(),
  v => v.roads[0].nama_ruas_jalan = 'Nama tidak terdaftar',
  v => v.roads[1].jumlah = null,
  v => v.risk[1] = v.risk[0],
  v => v.risk[1].nilai_irb_kabupaten_kota = -1,
  v => v.population[1].periode_update = '2024-S2',
  v => v.population[2].jumlah = 1.5
]) {
  const input = copy();
  edit(input);
  assert.throws(() => build(input));
}
const revision = copy();
revision.roads[0].jumlah += 1;
assert.equal(build(revision)[0].length, rows[0].length + 1);
assert.deepEqual(build(), rows);
console.log('Data lokal lulus. Ada 38 wilayah, 232 ruas dan 224,81 km jalan rusak.');

async function checkAPI() {
  const input = {};
  for (const [key, source] of Object.entries(sources)) {
    const url = new URL(source.url);
    input[key] = [];
    for (let n = 1; ; n++) {
      url.searchParams.set('page', n);
      const response = await fetch(url, {signal: AbortSignal.timeout(20000)});
      assert.ok(response.ok);
      const page = await response.json();
      assert.equal(page.pagination.page, n);
      input[key].push(...page.data);
      assert.ok(input[key].length <= raw[key].length);
      if (!page.pagination.has_next) break;
      assert.ok(page.data.length > 0);
    }
  }
  const updated = build(input);
  console.log(JSON.stringify(updated) === JSON.stringify(rows)
    ? 'Data API lulus dan sesuai salinan lokal.'
    : 'Data API lulus validasi struktur, nilainya berbeda dari salinan lokal.');
}
if (process.argv.includes('--online')) checkAPI().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
