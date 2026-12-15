// Peta dasar Google Maps dengan lapisan wilayah, jalan dan lokasi sekolah dari Satu Peta.
// Kunci browser diberikan saat diminta. Aplikasi tidak menyimpannya ke berkas atau penyimpanan browser.
(() => {
  'use strict';

  const defaultOpacity = 0.22;
  const authMessage =
    'Google Maps menolak akses. Periksa kunci, aktivasi Maps JavaScript API, penagihan, dan izin domain. Setelah memperbaikinya, muat ulang halaman.';
  const active = new Set();
  let loader,
    sessionKey,
    rejectLoading,
    rejected = false;
  const previousAuth = window.gm_authFailure;

  function authFailure() {
    rejected = true;
    rejectLoading?.(authMessage);
    for (const fail of [...active]) fail(authMessage);
    if (typeof previousAuth === 'function') previousAuth();
  }

  function loadAPI(key) {
    if (rejected) throw new Error(authMessage);
    if (sessionKey && sessionKey !== key) {
      throw new Error('Muat ulang halaman untuk menggunakan kunci Google Maps yang berbeda.');
    }
    if (loader) return loader;
    sessionKey = key;
    window.gm_authFailure = authFailure;
    if (window.google?.maps?.Map && window.google.maps.Data) return Promise.resolve(window.google.maps);

    const script = document.createElement('script');
    const callback = '__jatimMapsReady' + Date.now();
    const url = new URL('https://maps.googleapis.com/maps/api/js');
    url.search = new URLSearchParams({ key, loading: 'async', callback, language: 'id', region: 'ID' });
    script.src = url.href;
    script.async = true;

    loader = new Promise((resolve, reject) => {
      const timer = setTimeout(
        () => finish('Google Maps belum merespons. Periksa koneksi, lalu coba lagi.'),
        20000
      );
      function finish(message) {
        clearTimeout(timer);
        script.onerror = null;
        script.remove();
        delete window[callback];
        rejectLoading = null;
        if (message) {
          loader = sessionKey = null;
          reject(new Error(message));
        } else resolve(window.google.maps);
      }
      rejectLoading = finish;
      window[callback] = () => {
        if (!window.google?.maps?.Map || !window.google.maps.Data) {
          finish('Komponen peta Google tidak lengkap. Muat ulang halaman.');
        } else finish();
      };
      script.onerror = () => finish('Google Maps tidak dapat dimuat. Periksa koneksi dan izin browser.');
      document.head.append(script);
    });
    return loader;
  }

  const emptyBounds = () => ({ west: Infinity, east: -Infinity, north: -Infinity, south: Infinity });

  function include(box, [x, y]) {
    box.west = Math.min(box.west, x);
    box.east = Math.max(box.east, x);
    box.north = Math.max(box.north, y);
    box.south = Math.min(box.south, y);
  }

  // Pilih poligon terluas agar fokus Gresik atau Sumenep tidak bergeser ke pulau terluar.
  function mainBounds(geometry) {
    const invalid = 'Batas wilayah harus berupa poligon WGS 84 Jawa Timur.';
    const parts = geometry?.type === 'Polygon' ? [geometry.coordinates] : geometry?.coordinates;
    if (!['Polygon', 'MultiPolygon'].includes(geometry?.type) || !Array.isArray(parts))
      throw new Error(invalid);
    let largest = 0,
      best;
    for (const polygon of parts) {
      if (!Array.isArray(polygon) || !polygon.length) throw new Error(invalid);
      const box = emptyBounds();
      let area = 0;
      for (const ring of polygon) {
        if (!Array.isArray(ring) || ring.length < 4) throw new Error(invalid);
        let signed = 0;
        for (let i = 0; i < ring.length; i++) {
          if (!Array.isArray(ring[i])) throw new Error(invalid);
          const [x, y] = ring[i];
          if (!Number.isFinite(x) || !Number.isFinite(y) || x < 110 || x > 117 || y < -10 || y > -4) {
            throw new Error(invalid);
          }
          if (i) signed += ring[i - 1][0] * y - ring[i - 1][1] * x;
          if (ring === polygon[0]) include(box, ring[i]);
        }
        const last = ring[ring.length - 1];
        if (last[0] !== ring[0][0] || last[1] !== ring[0][1]) throw new Error(invalid);
        area += (ring === polygon[0] ? 1 : -1) * Math.abs(signed);
      }
      if (area > largest) {
        largest = area;
        best = box;
      }
    }
    if (!best) throw new Error(invalid);
    return best;
  }

  function prepare(boundaries, roads) {
    if (
      boundaries?.type !== 'FeatureCollection' ||
      !Array.isArray(boundaries.features) ||
      !boundaries.features.length
    )
      throw new Error('Batas kabupaten/kota belum tersedia.');
    const regions = new Map();
    const home = emptyBounds();
    const features = boundaries.features.map((feature) => {
      const code = feature?.properties?.['Kode Kabupaten'] ?? feature?.id;
      if (!/^35\.?\d{2}$/.test(code)) throw new Error('Kode batas wilayah tidak sesuai.');
      const id = String(code).replace('.', '');
      if (regions.has(id)) throw new Error('Ada kode wilayah ganda pada peta.');
      const box = mainBounds(feature.geometry);
      regions.set(id, box);
      include(home, [box.west, box.south]);
      include(home, [box.east, box.north]);
      return { type: 'Feature', id, properties: {}, geometry: feature.geometry };
    });
    if (
      roads &&
      (roads.type !== 'FeatureCollection' ||
        !Array.isArray(roads.features) ||
        roads.features.some((f) => !['LineString', 'MultiLineString'].includes(f?.geometry?.type)))
    ) {
      throw new Error('Geometri jaringan jalan harus berupa garis.');
    }
    return { regions, home, geo: { type: 'FeatureCollection', features }, roads };
  }

  // Gunakan proyeksi Google dan kelompokkan lokasi dengan cara yang sama seperti di peta lokal.
  function schoolOverlay(maps, map, host, options) {
    class Schools extends maps.OverlayView {
      onAdd() {
        this.svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        this.svg.setAttribute('class', 'school-overlay');
        this.svg.setAttribute('role', 'group');
        this.svg.setAttribute('aria-label', 'Lokasi sekolah dari Satu Peta');
        this.getPanes().overlayMouseTarget.append(this.svg);
        this.layer = createSchoolLayer({ ...options, svg: this.svg });
        this.layer.set(this.points);
      }
      setPoints(points) {
        if (this.points === points) return;
        this.points = points;
        if (this.layer) this.layer.set(points);
        else this.setMap(map);
      }
      draw() {
        if (this.frame) return;
        this.frame = requestAnimationFrame(() => {
          this.frame = null;
          const projection = this.getProjection();
          const width = host.clientWidth,
            height = host.clientHeight;
          if (!projection || !this.svg || !width || !height) return;
          // Panel Google bergeser saat peta digeser. Ikuti titik kiri atas wadah.
          const origin = projection.fromContainerPixelToLatLng(new maps.Point(0, 0));
          const offset = origin && projection.fromLatLngToDivPixel(origin);
          if (!offset) return;
          this.svg.style.left = offset.x + 'px';
          this.svg.style.top = offset.y + 'px';
          this.svg.setAttribute('width', width);
          this.svg.setAttribute('height', height);
          this.layer.draw({
            width,
            height,
            project(lon, lat) {
              const p = projection.fromLatLngToContainerPixel(new maps.LatLng(lat, lon));
              return p && [p.x, p.y];
            },
          });
        });
      }
      onRemove() {
        cancelAnimationFrame(this.frame);
        this.frame = null;
        this.layer?.destroy();
        this.svg?.remove();
        this.layer = this.svg = null;
      }
    }
    return new Schools();
  }

  window.loadGoogleLayer = async function ({
    container,
    key,
    boundaries,
    roads,
    select,
    hover,
    schoolOptions,
    onError,
  } = {}) {
    if (!(container instanceof HTMLElement)) throw new Error('Wadah peta tidak ditemukan.');
    if (typeof key !== 'string' || !/^[A-Za-z0-9_-]+$/.test(key.trim())) {
      throw new Error('Masukkan kunci Google Maps JavaScript API yang valid.');
    }
    const initial = prepare(boundaries, roads);
    const maps = await loadAPI(key.trim());
    if (rejected) throw new Error(authMessage);

    // Host terpisah agar pembersihan tidak menghapus kontrol dan tampilan cadangan milik halaman.
    const host = document.createElement('div');
    host.style.cssText = 'width:100%;height:100%;';
    container.append(host);
    let map,
      schools,
      current,
      hovered = null,
      destroyed = false;
    let style = {
      colors: {},
      selected: null,
      showAreas: true,
      showRoads: false,
      opacity: defaultOpacity,
      type: 'roadmap',
    };

    function preview(id) {
      if (id === hovered) return;
      hovered = id;
      if (typeof hover === 'function') hover(id);
    }

    function detach(layer) {
      if (!layer) return;
      for (const listener of layer.listeners) listener.remove();
      layer.areas.setMap(null);
      layer.routes?.setMap(null);
    }

    function destroy() {
      if (destroyed) return;
      destroyed = true;
      active.delete(fail);
      schools?.setMap(null);
      schools = null;
      detach(current);
      current = null;
      if (map) maps.event?.clearInstanceListeners(map);
      host.remove();
      preview(null);
    }

    function fail(message) {
      destroy();
      if (typeof onError === 'function') onError(message);
    }

    function locate(id) {
      if (destroyed) return;
      const box = id == null ? current.home : current.regions.get(String(id));
      if (box) map.fitBounds(box, id == null ? 15 : 34);
    }

    function paintLayers({ areas, routes }) {
      const hybrid = style.type === 'hybrid';
      const opacity = Number.isFinite(style.opacity)
        ? Math.min(1, Math.max(0, style.opacity))
        : defaultOpacity;
      areas.setStyle((feature) => {
        const id = String(feature.getId());
        const focus = id === style.selected;
        const color = style.colors?.[id];
        const valid = typeof color === 'string' && /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(color);
        return {
          fillColor: valid ? color : '#bbc7ce',
          fillOpacity: valid ? opacity : opacity * 0.52,
          strokeColor: focus ? (hybrid ? '#ffdf62' : '#071f36') : hybrid ? '#ffffff' : '#45636d',
          strokeWeight: focus ? 1.6 : 0.65,
          strokeOpacity: focus ? 0.85 : 0.4,
          zIndex: focus ? 2 : 1,
          clickable: true,
          cursor: 'pointer',
        };
      });
      areas.setMap(style.showAreas ? map : null);
      if (routes) {
        routes.setStyle({
          strokeColor: hybrid ? '#ffdc69' : '#372b45',
          strokeWeight: 1.1,
          strokeOpacity: 0.68,
          zIndex: 3,
          clickable: false,
        });
        routes.setMap(style.showRoads ? map : null);
      }
    }

    function paint(options = {}) {
      if (destroyed) return;
      const previousType = style.type;
      style = { ...style, ...options };
      if (!['roadmap', 'hybrid', 'terrain'].includes(style.type)) style.type = 'roadmap';
      if (style.type !== previousType) map.setMapTypeId(style.type);
      paintLayers(current);
      if (schoolOptions && style.points?.length) {
        schools ??= schoolOverlay(maps, map, host, schoolOptions);
        schools.setPoints(style.points);
      } else if (schools) {
        schools.setMap(null);
        schools = null;
      }
      if (!style.showAreas) preview(null);
    }

    // Bentuk kedua lapisan dahulu. Jika impor gagal, pertahankan tampilan sebelumnya.
    function replaceLayers({ regions, home, geo, roads }) {
      const next = { regions, home, areas: new maps.Data(), listeners: [] };
      const listen = (name, handle) => {
        const listener = next.areas.addListener(name, (event) => {
          if (destroyed || current !== next || !style.showAreas) return;
          const id = String(event.feature.getId());
          if (regions.has(id)) handle(id);
        });
        next.listeners.push(listener);
      };
      try {
        next.areas.addGeoJson(geo);
        if (roads?.features.length) {
          next.routes = new maps.Data();
          next.routes.addGeoJson(roads);
        }
        if (typeof select === 'function') listen('click', select);
        if (typeof hover === 'function') {
          listen('mouseover', preview);
          listen('mouseout', (id) => {
            if (hovered === id) preview(null);
          });
        }
        paintLayers(next);
      } catch {
        detach(next);
        throw new Error('Google Maps tidak dapat menampilkan lapisan wilayah dan jalan.');
      }
      const previous = current;
      current = next;
      detach(previous);
      preview(null);
    }

    function updateData(newBoundaries, newRoads) {
      if (!destroyed) replaceLayers(prepare(newBoundaries, newRoads));
    }

    try {
      map = new maps.Map(host, {
        center: { lat: -7.74, lng: 112.75 },
        zoom: 8,
        mapTypeId: 'roadmap',
        mapTypeControl: false,
        streetViewControl: false,
        fullscreenControl: false,
        clickableIcons: false,
        scaleControl: true,
        gestureHandling: 'cooperative',
      });
      replaceLayers(initial);
      locate(null);
      if (rejected) throw new Error(authMessage);
      active.add(fail);
      return { paint, locate, updateData, destroy };
    } catch {
      destroy();
      throw new Error(
        rejected
          ? authMessage
          : 'Google Maps tidak dapat menampilkan lapisan wilayah. Periksa data atau muat ulang halaman.'
      );
    }
  };
})();
