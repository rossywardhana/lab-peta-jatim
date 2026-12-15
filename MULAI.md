# Jawa Timur dalam Peta

Buka **[index.html](index.html)** di folder utama untuk memulai dari beranda. Jika memakai ZIP, ekstrak seluruh folder **Demo Peta Jatim** dahulu. Pertahankan posisi folder `beranda`, `Atlas Jatim`, dan `Lab Peta Jatim` agar tautan, peta, gambar, serta data tetap terhubung.

## Menjelajah dalam dua menit

Bilah atas di beranda dan setiap dashboard menyediakan tautan langsung ke lima dashboard dan Google Maps. Gunakan **Panduan** di beranda untuk melihat cara membaca peta dan **Sumber API** untuk menelusuri sepuluh tabel serta tiga lapisan peta.

1. Tekan **Jelajahi dashboard**. Pilih **Kab. Malang** dari menu **Semua wilayah**. Kelima kartu menyorot kabupaten yang sama.
2. Bandingkan angka pada kartu dengan contoh di bawah. Periksa periode dan satuan sebelum menarik kesimpulan.
3. Buka salah satu kartu. Pada Jatim Sehat dan Jatim Cerdas, rincian langsung tampil di samping atau di bawah peta. Di dashboard lain, tutup dialog rincian untuk menjelajahi peta.
4. Pilih **Atlas Jatim**, **Jatim Hijau**, **Jatim Siaga**, **Jatim Sehat**, atau **Jatim Cerdas** di bilah atas. Wilayah yang dipilih ikut terbawa. Garis berwarna menandai halaman aktif. Untuk menghapus pilihan, klik logo **Lab Peta Jatim** lalu pilih **Semua wilayah** di beranda.
5. Buka **Sumber API** untuk membaca metadata, melihat respons JSON atau GeoJSON, dan menyalin URL.

Di **Atlas Jatim**, menu di bawah ilustrasi membuka **Peta Interaktif**, **Tabel Data**, **Simulasi**, dan **Lab Data**. Warna biru yang lebih pekat menandakan nilai indikator yang lebih tinggi. Gunakan filter di atas peta untuk mengganti indikator dan kelompok gender.

| Dashboard | Pratinjau Kabupaten Malang | Kegiatan |
| --- | --- | --- |
| [Atlas Jatim](Atlas%20Jatim/index.html?wilayah=3507#peta) | 77,8 lowongan per 100 pencari kerja terdaftar, 2025 | Bandingkan jumlah lowongan dan rasionya, lalu periksa pengaruh pilihan gender. |
| [Jatim Hijau](Lab%20Peta%20Jatim/index.html?wilayah=3507#hijau) | 41,50% sampah terkelola, 2024 | Bandingkan dengan indeks kualitas air dan lihat perubahan 2023–2025. |
| [Jatim Siaga](Lab%20Peta%20Jatim/index.html?wilayah=3507#siaga) | 25,71 km jalan provinsi rusak, semester II 2025 | Ubah bobot kerusakan jalan, risiko bencana, dan penduduk untuk menyimulasikan alokasi anggaran. |
| [Jatim Sehat](Lab%20Peta%20Jatim/sehat.html?wilayah=3507) | 39 puskesmas atau 1,40 unit per 100.000 penduduk, 2025 | Ganti indikator, bandingkan dengan Kota Mojokerto, lalu pilih **Klaster LISA**. |
| [Jatim Cerdas](Lab%20Peta%20Jatim/cerdas.html?wilayah=3507) | 53.521 siswa SMK dan 2.910 guru atau 18,39 siswa per guru, semester I 2026 | Geser jumlah tambahan guru. Buka **Lokasi sekolah** untuk mencari nama atau NPSN. |

Peta kecil menggunakan batas kabupaten/kota dari Satu Peta Jatim. Tampilan berfokus pada daratan utama dan Madura. Warna makin pekat menunjukkan nilai yang makin tinggi untuk indikator di kartu itu. Arsiran abu-abu menandakan data tidak tersedia. Garis di Jatim Siaga menunjukkan jaringan jalan provinsi, sedangkan angka kerusakan berlaku untuk seluruh wilayah. Prioritas dan anggaran merupakan simulasi.

### Peta pendidikan

Pilih [SMK di Kab. Sidoarjo](Lab%20Peta%20Jatim/cerdas.html?wilayah=3515&jenjang=SMK) dan bandingkan angka sumber dengan simulasi penambahan 50 guru. [Panduan Jatim Cerdas](Lab%20Peta%20Jatim/PANDUAN.md#4-jatim-cerdas) menjelaskan perhitungan, unduhan CSV, dan pencarian lokasi. Peta memakai 4.000 titik tersendiri. Sumber titik tidak mencantumkan tahun dan jenjang, sehingga jumlah lembaga tetap dihitung dari tabel semester I 2026.

### Peta Puskesmas

[Jatim Sehat](Lab%20Peta%20Jatim/sehat.html) adalah adaptasi lokal [dashboard Claude](https://claude.ai/artifact/68hAE7WxZXwe9j7YS9NaUA) berdasarkan materi dan data demo. Klik wilayah atau gunakan pencarian di peringkat. Tujuh indikator membantu membedakan jumlah fasilitas, rasio penduduk, dan kepadatan per luas wilayah. Mode LISA mengikuti analisis spasial yang disimpan dalam materi asli.

Folder [Demo](Demo/) memuat arsip sumber Puskesmas, termasuk [tabel akhir](Demo/03_tabel_siap_analisis.csv), [peta asli](Demo/peta_puskesmas_per_100rb.svg) dan [skrip analisis spasial](Demo/kode/09_moran_lisa.py). Berkas arsip bisa dibuka langsung dari folder hasil ekstraksi. Catatan ketersediaan portal di panduan lama mengacu pada waktu pembuatannya.

## Menjalankan demo

Kelima dashboard dan beranda menggunakan salinan lokal tanggal 14–15 Desember 2026. Untuk presentasi tanpa internet, buka `index.html` langsung. Beranda selalu menggunakan salinan ini. Pembaruan API di masing-masing dashboard berlaku dalam sesi dashboard tersebut.

Untuk menjalankan melalui HTTP dengan Python 3.7 atau lebih baru, klik **Jalankan Demo.command** di Mac atau jalankan perintah berikut dari folder utama.

```sh
python3 beranda/server.py
```

Di Windows, gunakan `py -3 beranda/server.py`. Buka [beranda lokal](http://127.0.0.1:8081/) dan biarkan terminal terbuka. Tekan Ctrl+C untuk berhenti. Jika port dipakai, pilih port lain melalui `--port 8082`.

### Google Maps

[Google Maps](Lab%20Peta%20Jatim/maps.html) menampilkan indikator dari kelima dashboard dalam satu peta. Pilihan wilayah dari beranda ikut dibawa. Tanpa kunci, halaman menampilkan pratinjau lokal. Untuk peta dasar Google, sambungkan internet dan masukkan kunci browser Maps JavaScript API yang diizinkan untuk alamat demo. Pastikan pengaturan kunci sesuai dengan alamat dan port yang dipakai. Kunci tidak disertakan dalam paket.

Pilih **Jalan**, **Satelit**, atau **Medan**. Opasitas awal warna wilayah adalah 22%. Saat peta Google aktif, tautan ke beranda dan kelima dashboard membuka tab baru agar sesi peta tetap tersedia. Berkas KML contoh di paket ZIP memuat data jalan semester II 2025. Untuk membuat versi lain gunakan **Unduh KML** pada halaman peta.

## Data dan materi

- [Sumber data dan URL API](Lab%20Peta%20Jatim/SUMBER.md) mencantumkan sepuluh tabel [Open Data Jatim](https://opendata.jatimprov.go.id/) dan tiga lapisan [Satu Peta Jatim](https://satupeta.jatimprov.go.id/).
- [Panduan Atlas Jatim](Atlas%20Jatim/PANDUAN.md) memuat contoh pencocokan data pasar kerja dan perhitungan rasio.
- [Panduan Lab Peta Jatim](Lab%20Peta%20Jatim/PANDUAN.md) memuat latihan, cara membaca data, dan petunjuk aktivasi Google Maps.
- Ilustrasi Bromo Tengger Semeru di menu **Panduan** beranda dibuat dengan bantuan AI. Peta tematik digambar dari geometri dan nilai dalam folder data.
