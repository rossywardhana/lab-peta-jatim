# Atlas Jatim · Pasar kerja 2025

**Panduan demo 7 menit untuk pemateri dan mahasiswa ITATS**

Buka [index.html](index.html) dengan klik dua kali. Jika menerima ZIP, ekstrak dulu seluruh isinya. Dalam paket **Demo Peta Jatim**, pertahankan folder **Lab Peta Jatim** di samping **Atlas Jatim** karena keduanya berbagi tampilan dan navigasi. Peta, tabel, latihan, dan simulasi berjalan tanpa server atau internet.

Di paket lengkap, gunakan bilah atas untuk langsung berpindah antara **Atlas Jatim**, **Jatim Hijau**, **Jatim Siaga**, **Jatim Sehat**, **Jatim Cerdas**, dan **Google Maps**. Jika membuka rincian kabupaten atau kota, tutup dialog lalu pilih dashboard tujuan untuk menjelajahi wilayah yang sama. Menu khusus Atlas berada di bawah ilustrasi. Pada peta, warna biru yang lebih pekat berarti nilai indikator lebih tinggi.

**Google Maps** membawa indikator pasar kerja, gender, dan pilihan wilayah. Tautan di dialog rincian membuka tab baru. Untuk menjadikan Google Maps sebagai peta dasar di halaman itu, aktifkan kunci browser Maps JavaScript API saat terhubung ke internet. Tanpa kunci, aplikasi menampilkan pratinjau lokal Satu Peta.

**Pertanyaan pembuka** — Apakah wilayah dengan lowongan terbanyak juga punya lowongan terbanyak per 100 pencari kerja?

## Dari 342 baris menjadi peta

Gunakan **Semua gender** dan salinan lokal agar angka pada layar sesuai dengan contoh berikut.

1. **Lihat jumlah awal · 1 menit.** Pada **Peta Interaktif**, pilih **Lowongan kerja**. Kota Surabaya memimpin dengan 59.165 lowongan. Minta peserta menebak peringkatnya jika jumlah pencari kerja ikut diperhitungkan.
2. **Periksa data · 2 menit.** Buka **Lab Data** dan pilih **Kab. Bangkalan**. Setiap wilayah punya tiga indikator, masing-masing dengan rincian laki-laki, perempuan, dan total. Hasilnya 38 × 3 × 3 = 342 baris. Klik **Buat pivot**, lalu coba **Semua baris**. Jumlah pencari kerja menjadi 15.234 karena terhitung dua kali. Pilih **L + P** dan cocokkan dengan **JUMLAH**. Keduanya menghasilkan 7.617 orang.
3. **Hitung rasio · 1 menit.** Klik **Hitung rasio**. Kab. Bangkalan mencatat 1.204 ÷ 7.617 × 100 ≈ **15,8** lowongan per 100 pencari. Di **Kota Probolinggo**, 9.392 lowongan dan 4.544 pencari menghasilkan **206,7**. Rasio melampaui 100 jika lowongan lebih banyak daripada pencari.
4. **Gabungkan tabel dan peta · 1 menit.** Di **Join peta**, coba **Nama**, **Kode asli**, lalu **Kode bertitik**. Hasilnya berturut-turut 9, 0, dan 38 wilayah cocok. Nama kabupaten di peta tidak memakai awalan “Kabupaten”. Ubah format kode tabel `3526` menjadi `35.26` untuk menyamai kode peta. Klik **Lihat di peta**.
5. **Baca peta · 2 menit.** Tutup rincian wilayah dan klik ikon bidik di bawah tombol minus untuk kembali ke tampilan awal. Pilih **Lowongan per 100 pencari**. Buka **Bandingkan Wilayah** dan pilih Kota Surabaya serta Kota Probolinggo. Surabaya turun ke peringkat **23** dengan rasio **53,8**. Kota Probolinggo menempati peringkat pertama. Di **Tabel Data**, klik judul kolom **Rasio** untuk mengurutkan wilayah. Pilih **Unduh CSV** untuk menyimpan hasil sesuai filter.

Di samping legenda, **Manual** memakai batas rasio 25, 50, 75, dan 100. **Interval sama** membagi rentang nilai menjadi lima bagian. **Kuantil** membagi wilayah menjadi lima kelompok yang hampir sama banyak. Klik warna tertinggi pada legenda. Dengan interval sama hanya satu wilayah masuk kelas itu, sedangkan dengan kuantil ada tujuh. Angka setiap wilayah tetap sama.

## Batas penafsiran

Rasio Jawa Timur sebesar **70,6** berasal dari 413.179 lowongan dibagi 585.596 pencari kerja, lalu dikalikan 100. Angka ini hanya mencakup data terdaftar dan tidak mengukur peluang seseorang diterima.

Di **26 dari 38 wilayah**, jumlah penempatan melampaui jumlah lowongan. Periksa periode, cakupan, dan kelompok yang dicatat sebelum menyimpulkan berapa lowongan yang terisi. Ketiga indikator belum tentu merujuk pada orang atau lowongan yang sama.

## Tantangan tambahan · 2 menit

Buka **Simulasi** dan tetapkan **10.000** lowongan tambahan. Bandingkan dua strategi sambil mempertahankan jumlah pencari kerja tahun 2025.

| Strategi | Rasio Jawa Timur | Rasio terendah | Wilayah dengan rasio di bawah 50 |
|---|---:|---:|---:|
| Kondisi awal | 70,6 | 15,8 | 10 |
| Rasio terendah | 72,3 | 42,8 | 10 |
| Merata | 72,3 | 19,3 | 9 |

Strategi mana yang dipilih jika tujuannya menaikkan rasio terendah? Bagaimana jika tujuannya mengurangi jumlah wilayah di bawah 50? Gunakan **Unduh simulasi CSV** untuk mendiskusikan hasil. Skenario hipotetis ini tidak mengubah data peta atau memprediksi perekrutan.

## Pembaruan dan sumber

Dengan koneksi internet, klik **Sinkronkan API** di bawah ilustrasi atau di bagian bawah halaman, lalu **Ambil dari API**. Unduhan tabel 2025 dan batas wilayah berukuran sekitar 15 MB. Jika kedua sumber lolos pemeriksaan, hasilnya berlaku selama sesi ini. Muat ulang halaman untuk kembali ke salinan lokal. Jika sinkronisasi gagal, data sebelumnya tetap tersedia.

Klik **Sumber API** di kanan atas. Klik URL untuk membuka respons asli atau gunakan **Salin URL**. Permintaan pertama memfilter `periode_update` untuk 2025 dan meminta hingga 500 baris. Permintaan kedua menampilkan metadata. Pilih **Halaman WFS** untuk melihat URL tiap halaman batas wilayah. Aplikasi mengambil empat halaman dengan `startIndex` 0, 10, 20, dan 30. Data lengkap hasil sinkronisasi dapat disimpan melalui **Unduh Data**. Selama memakai salinan lokal, GeoJSON yang tersedia adalah versi ringan.

Kedua layanan diuji pada 14 Desember 2026.

- [Open Data Jatim · Disnakertrans Jawa Timur](https://opendata.jatimprov.go.id/dataset/pencari-kerja-terdaftar-lowongan-kerja-terdaftar-dan-penempatanpemenuhan-tenaga-kerja-menurut-kabupatenkota-dan-jenis-kelamin) — pencari kerja, lowongan terdaftar, dan penempatan menurut wilayah dan jenis kelamin, 2025.
- [Satu Peta Jatim](https://satupeta.jatimprov.go.id/) — Biro Pemerintahan dan Otonomi Daerah, batas administrasi kabupaten/kota versi 2023, skala 1:250.000, WGS 84. Aplikasi menyederhanakan batas untuk tampilan peta.
- [Natural Earth](https://www.naturalearthdata.com/about/terms-of-use/) melalui [world-atlas](https://github.com/topojson/world-atlas) — garis pantai pulau sekitar sebagai latar peta, domain publik.
