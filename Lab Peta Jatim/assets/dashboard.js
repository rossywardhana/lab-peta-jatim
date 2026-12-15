// Navigasi bersama, juga untuk versi yang dibuka langsung lewat file://.
(() => {
  'use strict';
  const brand = document.querySelector('.top .brand');
  const nav = document.querySelector('.top nav');
  const home = document.body.dataset.topic === 'beranda';
  const atlas = document.body.dataset.topic === 'atlas';
  const root = home ? '' : '../';
  const lab = home || atlas ? root + 'Lab%20Peta%20Jatim/' : '';
  const work = atlas ? '' : root + 'Atlas%20Jatim/';
  const pages = [
    ['atlas', 'Atlas Jatim', 'briefcase-business', work + 'index.html', '#peta'],
    ['hijau', 'Jatim Hijau', 'leaf', lab + 'index.html', '#hijau'],
    ['siaga', 'Jatim Siaga', 'route', lab + 'index.html', '#siaga'],
    ['sehat', 'Jatim Sehat', 'hospital', lab + 'sehat.html'],
    ['cerdas', 'Jatim Cerdas', 'graduation-cap', lab + 'cerdas.html'],
    ['maps', 'Google Maps', 'map-pinned', lab + 'maps.html'],
  ];
  const links = {};
  for (const [key, name, picture] of pages) {
    const a = document.createElement('a');
    a.dataset.dashboard = key;
    a.innerHTML = icon(picture, 19) + '<span>' + name + '</span>';
    if (key === 'maps') a.id = 'openMaps';
    nav.append(a);
    links[key] = a;
  }

  let region = null;
  let mapOptions = {};
  let inSession = false;
  // Kartu beranda dan tautan di panduan mengikuti tujuan menu yang sama.
  const shortcuts = document.querySelectorAll('[data-visit]');
  const logo = new Image();
  function update() {
    const topic = document.body.dataset.topic;
    for (const [key, name, , path, hash = ''] of pages) {
      const a = links[key];
      const params = new URLSearchParams(key === 'maps' ? mapOptions : {});
      if (topic === 'maps' && key === 'cerdas' && mapOptions.tema === 'cerdas') {
        for (const field of ['indikator', 'jenjang', 'status', 'titik']) {
          const value = mapOptions[field];
          if (value != null && value !== '') params.set(field, value);
        }
      }
      if (region) params.set('wilayah', region);
      a.href = path + (params.size ? '?' + params : '') + hash;
      if (key === topic) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
      if (inSession && key !== topic) {
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        a.title = name + ' di tab baru';
      } else {
        a.removeAttribute('target');
        a.removeAttribute('title');
      }
    }
    for (const link of shortcuts) link.href = links[link.dataset.visit].href;
    if (logo.naturalWidth) {
      brand.href = '../index.html' + (region ? '?wilayah=' + region : '') + '#dashboard';
      brand.target = inSession ? '_blank' : '_self';
      brand.title = inSession ? 'Kembali ke Beranda di tab baru' : 'Kembali ke Beranda';
      brand.setAttribute('aria-label', 'Lab Peta Jatim · ' + brand.title);
    }
  }

  if (!home) {
    // Sembunyikan tujuan yang tidak tersedia pada paket terpisah.
    const sibling = new Image();
    sibling.onerror = () => {
      if (atlas) nav.hidden = true;
      else links.atlas.hidden = true;
    };
    sibling.src = atlas ? lab + 'assets/emblem.svg' : work + 'assets/brand.svg';
    logo.onload = () => {
      brand.rel = 'noopener noreferrer';
      brand.insertAdjacentHTML('afterbegin', icon('arrow-left', 17));
      update();
    };
    logo.src = '../beranda/logo.svg';
  }

  // Klik ulang halaman yang aktif tidak memuat ulang data atau sesi Google.
  nav.addEventListener('click', (event) => {
    const active = event.target.closest('a[aria-current]');
    if (!active || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    if (atlas && location.hash !== '#peta') return;
    event.preventDefault();
    window.scrollTo(0, 0);
  });
  window.dashboardNav = {
    setRegion(id) {
      region = id;
      update();
    },
    setMap(options) {
      mapOptions = options;
      update();
    },
    keepSession(value) {
      inSession = value;
      update();
    },
  };
  update();
})();
