// Definisi indikator dan pencocokan kode dipakai bersama oleh kedua halaman.
(() => {
  'use strict';
  const $$ = (s) => Array.from(document.querySelectorAll(s));
  const fmt = (v, d = 2) =>
    Number.isFinite(v)
      ? v.toLocaleString('id-ID', { minimumFractionDigits: d, maximumFractionDigits: d })
      : '—';
  const pct = (n) => (n == null ? '—' : fmt(n) + '%');
  const blue = '#157abe',
    green = '#07835f',
    orange = '#c35a20',
    purple = '#7755bd';
  const colors = {
    waste: ['#ddf4b3', '#a4e18a', '#57be75', '#139b6c', '#056548'],
    water: ['#cdebf7', '#80d8f3', '#42b3e5', '#207ecf', '#1954a5'],
    cost: ['#fff2cb', '#ffce80', '#ff9657', '#e65a32', '#a12a26'],
    risk: ['#f7deb7', '#fab9a0', '#ef7e85', '#bc4d78', '#792f6d'],
    health: ['#e9defe', '#ccadfa', '#ab80ee', '#754cbc', '#472284'],
  };
  const attributes = {
    shown: {
      label: 'Sampah terkelola',
      key: 'shown',
      format: pct,
      cuts: [20, 40, 60, 80],
      colors: colors.waste,
      tone: green,
      icon: 'recycle',
      suffix: '%',
    },
    water: {
      label: 'Indeks kualitas air',
      key: 'water',
      format: (v) => fmt(v),
      cuts: [50, 55, 60, 73],
      colors: colors.water,
      tone: blue,
      icon: 'droplet',
      suffix: '',
    },
    score: {
      label: 'Skor prioritas',
      key: 'score',
      format: (v) => fmt(v, 1),
      cuts: [20, 40, 60, 80],
      colors: colors.cost,
      tone: orange,
      icon: 'flag',
      suffix: '',
    },
    damaged: {
      label: 'Jalan rusak',
      key: 'damaged',
      format: (v) => (v == null ? '—' : fmt(v) + ' km'),
      cuts: [2, 5, 10, 15],
      colors: colors.cost,
      tone: orange,
      icon: 'construction',
      suffix: ' km',
    },
    risk: {
      label: 'Indeks risiko bencana',
      key: 'risk',
      format: (v) => fmt(v),
      cuts: [80, 90, 100, 110],
      colors: colors.risk,
      tone: '#993467',
      icon: 'shield-alert',
      suffix: '',
    },
  };
  function healthMetric(key, label, icon, cuts, suffix, digits = 0) {
    return {
      key,
      label,
      icon,
      cuts,
      suffix,
      tone: '#754cbc',
      colors: colors.health,
      format: (n) => (Number.isFinite(n) ? fmt(n, digits) + suffix : '—'),
    };
  }
  const health = {
    per100k: healthMetric(
      'per100k',
      'Puskesmas per 100.000 jiwa',
      'hospital',
      [1.8, 2.2, 2.6, 3],
      '',
      2,
    ),
    perArea: healthMetric('perArea', 'Puskesmas per 1.000 km²', 'map', [15, 20, 25, 50], '', 1),
    clinics: healthMetric('clinics', 'Jumlah puskesmas', 'hospital', [10, 20, 30, 40], ' unit'),
    inpatient: healthMetric('inpatient', 'Puskesmas rawat inap', 'hospital', [5, 15, 20, 25], ' unit'),
    outpatient: healthMetric(
      'outpatient',
      'Puskesmas nonrawat inap',
      'hospital',
      [2, 5, 10, 15],
      ' unit',
    ),
    perClinic: healthMetric(
      'perClinic',
      'Penduduk per puskesmas',
      'users',
      [30000, 35000, 45000, 50000],
      ' jiwa',
    ),
    population: healthMetric(
      'population',
      'Jumlah penduduk',
      'users',
      [250000, 750000, 1250000, 2000000],
      ' jiwa',
    ),
  };
  function attachNames(rows, borders) {
    const names = Object.fromEntries(
      borders.features.map((f) => {
        const code = f.properties['Kode Kabupaten'];
        const id = code.replace('.', '');
        const mapName = f.properties['Nama Kabupaten/Kota'];
        return [id, { code, name: id.startsWith('357') ? mapName : 'Kab. ' + mapName, mapName }];
      }),
    );
    return rows.map((r) => ({ ...r, ...names[r.id] }));
  }
  // Tab masuk ke satu wilayah. Tombol panah menelusuri data menurut kode.
  function browsePoints(selector) {
    const nodes = $$(selector);
    if (!nodes.length) return;
    nodes.forEach((el, i) => {
      el.setAttribute('tabindex', i === 0 ? '0' : '-1');
      el.setAttribute('aria-describedby', 'arrows');
      el.addEventListener('focus', () => {
        for (const n of nodes) n.setAttribute('tabindex', n === el ? '0' : '-1');
      });
      el.addEventListener('keydown', (e) => {
        const index = {
          ArrowDown: i + 1,
          ArrowRight: i + 1,
          ArrowUp: i - 1,
          ArrowLeft: i - 1,
          Home: 0,
          End: nodes.length - 1,
        }[e.key];
        if (index === undefined) return;
        e.preventDefault();
        nodes[(index + nodes.length) % nodes.length].focus({ preventScroll: true });
      });
    });
  }
  function legend(m) {
    const vals = [0, ...m.cuts.map((v) => v.toLocaleString('id-ID'))];
    return `<div class="legend-single"><b>${m.label}${m.suffix ? ' (' + m.suffix.trim() + ')' : ''}</b>${m.colors.map((c, i) => `<span><i style="background:${c}"></i>${!i ? '&lt; ' + vals[1] : i === 4 ? '≥ ' + vals[i] : vals[i] + '–&lt;' + vals[i + 1]}</span>`).join('')}</div>`;
  }

  window.petaUI = {
    fmt,
    pct,
    blue,
    green,
    orange,
    purple,
    attributes,
    health,
    attachNames,
    browsePoints,
    legend,
  };
})();
