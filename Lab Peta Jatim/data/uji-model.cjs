// Uji perhitungan di layar dengan salinan lokal, tanpa unduhan.
'use strict';
const assert = require('node:assert/strict');
global.window = {};
require('./hijau.js');
require('./siaga.js');
require('./batas.js');
require('../model.js');
const {
  petaModel: { analyze, simulate, sum },
  hijau,
  siaga,
  batas,
} = window;
const regions = batas.local.features.map((r) => r.properties['Kode Kabupaten'].replace('.', '')).sort();
const env = hijau.build(hijau.raw);
const road = siaga.build(siaga.raw);
const codes = (rows) => rows.map((r) => r.id).sort();
assert.equal(new Set(regions).size, 38);
assert.deepEqual(codes(road), regions);
for (const [year, n, zeros, r, adjusted] of [
  [2023, 36, 0, -0.06032, -0.06032],
  [2024, 38, 9, 0.026188, 0.189117],
  [2025, 38, 21, -0.391592, -0.520105],
]) {
  const ref = analyze(env, year, false);
  const alt = analyze(env, year, true);
  assert.deepEqual(codes(ref.rows), regions);
  assert.equal(ref.pairs.length, n);
  assert.equal(alt.pairs.length, n - zeros);
  assert.equal(ref.zeros.length, zeros);
  assert.equal(+ref.corr.toFixed(6), r);
  assert.equal(+alt.corr.toFixed(6), adjusted);
  assert.equal(alt.rows.filter((r) => r.shown === null).length, 38 - n + zeros);
  assert.equal(alt.rows.filter((r) => r.waste === 0).length, zeros);
}
assert.equal(analyze([], 2023, false).corr, null);
assert.equal(
  analyze(
    env.map((r) => ({ ...r, water: 12 })),
    2023,
    false
  ).corr,
  null
);

const base = simulate(road, 100, [50, 30, 20]);
assert.equal(base.ranked.length, 33);
assert.deepEqual(
  base.ranked.slice(0, 3).map((r) => [r.id, r.budget]),
  [
    ['3507', 6508],
    ['3509', 5943],
    ['3524', 5197],
  ]
);
assert.equal(simulate(road, 100, [0, 100, 0]).ranked[0].id, '3509');
assert.equal(simulate(road, 100, [0, 0, 100]).ranked[0].id, '3578');
assert.throws(() => simulate(road, 100, [0, 0, 0]));
let count = 0;
for (let damage = 0; damage <= 100; damage++) {
  for (let risk = 0; risk <= 100 - damage; risk++) {
    const amount = 10 + (count++ % 99) * 5;
    const { rows } = simulate(road, amount, [damage, risk, 100 - damage - risk]);
    assert.equal(sum(rows.map((r) => r.budget)), amount * 1000);
    for (const row of rows) {
      if (row.damaged === null) assert.equal(row.budget, null);
      else if (row.damaged === 0) assert.equal(row.budget, 0);
      else
        assert.ok(
          row.score > 0 && row.score <= 100.000001 && Number.isInteger(row.budget) && row.budget >= 0
        );
    }
  }
}
console.log('Uji model lulus untuk tiga tahun lingkungan dan ' + count + ' kombinasi bobot simulasi.');
