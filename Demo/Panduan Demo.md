# Panduan Demo: Puskesmas per 100.000 Penduduk Jawa Timur

Data diuji pada **9 Desember 2026**. Semua file di folder ini adalah cadangan, kalau portal lambat saat demo live.

> ⚠️ **14 Desember 2026, sekitar 09.30 WIB:** alamat opendata.jatimprov.go.id (termasuk API-nya) menampilkan halaman situs lain berjudul "SIMPEG – Kabupaten Madiun", bukan portal Open Data. DNS normal, jadi masalahnya di sisi server portal. Satu Peta dan WFS-nya normal. Cek lagi pagi sebelum sesi; jika belum pulih, Demo 1 dijalankan sepenuhnya dari file `01`–`03`.

## Pertanyaan demo
> Kabupaten/kota mana yang jumlah puskesmasnya paling timpang dibanding jumlah penduduknya?

## Sumber data

| Peran | Dataset | Portal | Periode |
|---|---|---|---|
| Tabel 1 | Jumlah puskesmas berdasarkan pelayanan rawat inap dan non rawat inap (Dinas Kesehatan) | opendata.jatimprov.go.id/dataset/jumlah-puskesmas-berdasarkan-pelayanan-rawat-inap-dan-non-rawat-inap | 2025 |
| Tabel 2 | Jumlah Penduduk Berdasarkan Jenis Kelamin di Jawa Timur | opendata.jatimprov.go.id/dataset/jumlah-penduduk-jawa-timur-berdasarkan-jenis-kelamin | Semester II 2025 |
| Peta | Batas Administrasi Kabupaten Kota di Jawa Timur (Biro Pemerintahan & Otda, skala 1:250.000, versi 2023) | satupeta.jatimprov.go.id → Batas Wilayah | 2023 |

## Isi folder

| File | Isi |
|---|---|
| `01_puskesmas_2025_mentah.csv` | Tabel 1 apa adanya, format panjang: 76 baris (38 kab/kota × 2 kategori) |
| `02_penduduk_2025-S2_mentah.csv` | Tabel 2 apa adanya: 76 baris (laki-laki dan perempuan) |
| `03_tabel_siap_analisis.csv` | Hasil pivot + hitungan: 38 baris, dengan kolom `kode_peta` (format `35.26`) siap untuk join |
| `04_batas_kabkota_jatim.geojson` | Batas kab/kota detail penuh (13 MB) |
| `05_batas_kabkota_jatim_ringan.geojson` | Batas kab/kota disederhanakan (0,4 MB), cocok untuk geojson.io atau laptop pelan |
| `06_hasil_join_puskesmas_ringan.geojson` | Batas + data sudah tergabung, siap diwarnai |
| `peta_puskesmas_per_100rb.svg` | Peta choropleth jadi (buka di browser) |
| `grafik_puskesmas_5_tertinggi_terendah.svg` | Grafik batang 5 tertinggi dan 5 terendah |
| `kode/07_pipeline_api.py` | Kode Lampiran teknis 1: API → tabel lebar |
| `kode/08_ambil_peta_wfs.py` | Kode Lampiran teknis 2: batas kab/kota lewat WFS |
| `kode/09_moran_lisa.py` | Moran's I dan LISA (hasil di slide *Apakah pola di peta itu nyata?*) |

## Demo 1: Open Data → tabel (spreadsheet)
1. Buka Tabel 1 di portal, pilih periode **2025**, lalu unduh. Tunjukkan bahwa tiap kab/kota punya **2 baris** (rawat inap dan non rawat inap).
2. Pivot: baris = `kode_kabupaten_kota` + `nama_kabupaten_kota`, nilai = SUM `jumlah` → total puskesmas.
3. Ulangi untuk Tabel 2, periode **Semester II 2025** (`2025-S2`) → total penduduk.
4. Gabungkan kedua tabel dengan VLOOKUP/XLOOKUP pada `kode_kabupaten_kota`.
5. Kolom baru: `= total_puskesmas / penduduk * 100000`.
6. Urutkan, lalu ambil 5 tertinggi dan 5 terendah.

**Hasil yang diharapkan:** Jatim punya 976 puskesmas untuk 42,2 juta penduduk, rata-rata 2,31 per 100.000.
- Terendah: **Kab. Malang 1,40** (39 puskesmas, ±71 ribu jiwa per puskesmas).
- Tertinggi: **Kota Mojokerto 4,21** (6 puskesmas, ±24 ribu jiwa per puskesmas). Selisihnya sekitar 3 kali lipat.

**Catatan kualitas data untuk didiskusikan:** Kab. Malang tercatat 39 puskesmas rawat inap dan **0** non rawat inap, sementara kab/kota lain punya keduanya. Ajak peserta mempertanyakan angka seperti ini.

## Demo 2: Satu Peta → peta tematik (QGIS)
1. Di Satu Peta: klik **Buka peta** → Jelajahi Data → Batas Wilayah → **Batas Administrasi Kabupaten Kota di Jawa Timur**. Tunjukkan panel info: skala, WGS 84, status validasi, tautan metadata.
2. ⚠️ **Tombol unduh GeoJSON sempat timeout (error 504) saat diuji**, karena filenya sekitar 13 MB. Tunjukkan tombolnya saja, lalu pakai file cadangan `04` atau `05`.
3. Di QGIS: seret `05_batas_kabkota_jatim_ringan.geojson` dan `03_tabel_siap_analisis.csv` ke kanvas.
4. Tunjukkan masalahnya: atribut peta `Kode Kabupaten` = `35.26` (teks bertitik), `Nama Kabupaten/Kota` = `Bangkalan`; tabel memakai `3526` dan `KABUPATEN BANGKALAN`.
   - Join lewat nama mentah: **hanya 9 dari 38 cocok**.
   - Join lewat kode: **38 dari 38 cocok**.
5. Join, pilih salah satu cara:
   - **Cara cepat:** Layer Properties → Joins → `+` → layer = tabel 03, join field = `kode_peta`, target field = `Kode Kabupaten`.
   - **Cara "mengajar":** Field Calculator di layer batas → kolom baru `kode` (integer) dengan ekspresi `to_int(replace("Kode Kabupaten", '.', ''))`, lalu join ke `kode_kabupaten_kota`.
6. Symbology → **Graduated** → kolom `puskesmas_per_100rb` → 5 kelas. Di slide dipakai batas manual: < 1,8 · 1,8–2,2 · 2,2–2,6 · 2,6–3,0 · ≥ 3,0, warna hijau toska terang ke gelap.
7. Baca polanya: barat daya (Pacitan, Ponorogo, Madiun, Magetan) tinggi; Malang dan Sidoarjo rendah.

**Kalau QGIS bermasalah:** buka `06_hasil_join_puskesmas_ringan.geojson` di geojson.io atau kepler.gl (tanpa instalasi), atau tunjukkan `peta_puskesmas_per_100rb.svg`.

## Checklist hari H
- [ ] Buka tab: Open Data (Tabel 1 dan 2), Satu Peta (mapset batas kab/kota), QGIS dengan file sudah dimuat
- [ ] Salin folder Demo ke desktop agar cepat diakses
- [ ] Buka opendata.jatimprov.go.id: pastikan yang tampil portal Open Data, bukan halaman SIMPEG. Jika masih salah, umumkan di awal Demo 1 bahwa demo memakai data yang diunduh 9 Des.
- [ ] Cek ulang jumlah dataset di beranda Open Data (slide 5 menulis “40 ribu+”; dicek 40.269 pada 9 Des)
