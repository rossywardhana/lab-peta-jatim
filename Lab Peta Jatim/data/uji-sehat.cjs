// Dari folder Lab Peta Jatim, jalankan node data/uji-sehat.cjs.
// Tambahkan --online untuk memeriksa metadata dan kedua tabel API dengan Node.js 18+.
'use strict';
const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
global.window = {};
require('./batas.js');
require('./siaga.js');
require('./sehat.js');
const { raw, sources, build, lisaMatches } = window.sehat;
const rows = build(raw);
const sum = key => rows.reduce((n, r) => n + r[key], 0);
const names = new Map(raw.population.map(r => [String(r.kode_kabupaten_kota), r.nama_kabupaten_kota]));
const regions = new Map(window.batas.local.features.map(({ properties: p }) => [
  p['Kode Kabupaten'].replace('.', ''), p
]));
assert.equal(raw.population, window.siaga.raw.population);
assert.equal(sources.population, window.siaga.sources.population);
assert.equal(raw.clinics.length, 76);
assert.equal(raw.population.length, 76);
assert.equal(rows.length, 38);
assert.equal(sum('clinics'), 976);
assert.equal(sum('inpatient'), 622);
assert.equal(sum('outpatient'), 354);
assert.equal(sum('population'), 42226212);
assert.equal(rows.filter(r => r.outpatient === 0).length, 5);
assert.equal(rows.filter(r => r.inpatient === 0).length, 5);

const actual = rows.map(r => {
  const p = regions.get(r.id);
  assert.equal(r.area, Number(p['Luas Wilayah'].toFixed(1)));
  assert.equal(r.perArea, Number((1000 * r.clinics / r.area).toFixed(1)));
  assert.equal(names.get(r.id).replace(/^KABUPATEN /, ''), p['Nama Kabupaten/Kota'].toUpperCase());
  return [r.id, p['Kode Kabupaten'], names.get(r.id), r.inpatient, r.outpatient,
    r.clinics, r.population, r.area, r.per100k, r.perClinic];
});
// Empat digit kode tabel dan kode peta bertitik dijaga sebagai teks.
// Sidik 380 sel tabel 03 tetap tersedia setelah aplikasi dipindahkan sendiri.
assert.equal(createHash('sha256').update(JSON.stringify(actual)).digest('hex'),
  '5b4165b1b80fd1187a03a67f09188fafe0b776e279610a43689f29081d51d678');

// Tiga CSV materi asli memakai format sederhana tanpa koma di dalam sel.
function readCSV(file) {
  const source = path.join(__dirname, '../../Demo', file);
  if (!fs.existsSync(source)) return null;
  const [header, ...lines] = fs.readFileSync(source, 'utf8').trim().split(/\r?\n/);
  return { fields: header.split(','), values: lines.map(line => line.split(',')) };
}
for (const [key, file] of [
  ['clinics', '01_puskesmas_2025_mentah.csv'],
  ['population', '02_penduduk_2025-S2_mentah.csv']
]) {
  const csv = readCSV(file);
  if (csv) {
    const values = raw[key].map(r => csv.fields.map(k => String(r[k])));
    assert.deepEqual(values.sort(), csv.values.sort());
  }
}
const table = readCSV('03_tabel_siap_analisis.csv');
if (table) assert.deepEqual(actual, table.values.map(r => r.map((v, i) => i < 3 ? v : Number(v))));

const ids = cluster => rows.filter(r => r.cluster === cluster).map(r => r.id);
assert.deepEqual(ids('HH'), ['3502', '3503', '3520']);
assert.deepEqual(ids('LL'), ['3505', '3507', '3517', '3573', '3579']);
assert.equal(ids('NS').length, 30);
assert.ok(lisaMatches(rows));
assert.ok(lisaMatches([...rows].reverse()));
assert.ok(!lisaMatches(rows.slice(1)));
assert.ok(!lisaMatches([rows[1], ...rows.slice(1)]));
assert.ok(!lisaMatches([{ ...rows[0], per100k: 4.08 }, ...rows.slice(1)]));
assert.deepEqual(build({clinics: [...raw.clinics].reverse(), population: [...raw.population].reverse()}), rows);

const edit = (key, patch) => ({...raw, [key]: [{...raw[key][0], ...patch}, ...raw[key].slice(1)]});
for (const key of ['clinics', 'population']) {
  assert.throws(() => build({...raw, [key]: raw[key].slice(1)}));
  for (const patch of [
    {kode_kabupaten_kota: 3502}, {nama_kabupaten_kota: 'PACITAN'},
    {periode_update: '2024'}, {satuan: 'KM'}, {kategori: raw[key][1].kategori},
    {id_index: raw[key][1].id_index}, {jumlah: -1}, {jumlah: null}, {jumlah: '9'}, {jumlah: 0.2}
  ]) assert.throws(() => build(edit(key, patch)));
}
const changed = build(edit('clinics', {jumlah: raw.clinics[0].jumlah + 1}));
assert.ok(!lisaMatches(changed));
assert.ok(changed.every(r => r.cluster === null));
assert.ok(lisaMatches(build(edit('population', {jumlah: raw.population[0].jumlah + 1}))));
assert.deepEqual(build(), rows);
console.log('Jatim Sehat lulus. Seluruh nilai tabel 03, luas, rasio dan 38 label LISA sesuai.');

async function read(url) {
  const res = await fetch(url, {signal: AbortSignal.timeout(20000)});
  assert.ok(res.ok, 'HTTP ' + res.status);
  return res.json();
}
async function online() {
  const data = {};
  for (const [key, source] of Object.entries(sources)) {
    const {data: meta} = await read(source.meta);
    assert.equal(meta.slug, source.meta.split('/').pop());
    assert.equal(meta.name, source.title);
    assert.equal(meta.organisasi_name, source.producer);
    const url = new URL(source.url);
    assert.equal(url.pathname, '/api/cleaned-bigdata/auto/' + meta.schema + '/' + meta.table);
    assert.deepEqual(JSON.parse(url.searchParams.get('where')), {periode_update: [source.year]});
    const {data: records, pagination} = await read(url);
    assert.equal(pagination.page, 1);
    assert.equal(pagination.total_page, 1);
    assert.equal(pagination.total_data, 76);
    assert.equal(pagination.has_next, false);
    data[key] = records;
  }
  const updated = build(data);
  if (JSON.stringify(updated) === JSON.stringify(rows)) {
    console.log('Kedua tabel API sesuai dengan salinan lokal.');
  } else {
    console.log('Nilai API berubah. Kecocokan LISA dengan data acuan:', lisaMatches(updated));
  }
}
if (process.argv.includes('--online')) online().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
