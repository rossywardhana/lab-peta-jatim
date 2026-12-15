# Lab Peta Jatim

Empat demo dan satu halaman Google Maps untuk mempraktikkan cara menggabungkan tabel [Open Data Jatim](https://opendata.jatimprov.go.id/) dengan peta [Satu Peta Jatim](https://satupeta.jatimprov.go.id/). Peserta bisa memeriksa data, mengubah skenario, dan menulis satu ide riset.

**[Buka aplikasi](index.html) · [Google Maps](maps.html) · [Daftar sumber dan tautan API](SUMBER.md)**

## Mulai dalam satu menit

1. Jika memakai ZIP, ekstrak seluruh folder **Lab Peta Jatim**. Biarkan folder `assets` dan `data` berdampingan dengan `index.html`.
2. Buka `index.html` di peramban modern. Pengujian dilakukan di Chrome. Peta lokal, tabel, kuis, dan ekspor dapat digunakan tanpa internet, instalasi, atau akun. Google Maps dan pembaruan API memerlukan internet.
3. Pilih [Jatim Hijau](index.html#hijau), [Jatim Siaga](index.html#siaga), [Jatim Sehat](sehat.html), [Jatim Cerdas](cerdas.html), atau [Google Maps](maps.html) di bilah atas. Paket **Demo Peta Jatim** juga menampilkan **Atlas Jatim** untuk pasar kerja. Tutup dialog rincian lalu klik nama dashboard lain untuk melihat daerah yang sama. Tombol **Panduan** menjelaskan cara membaca angka sesuai demo aktif.
4. Buka **Sumber API**, lalu pilih satu sumber. Tunjukkan produsen, periode, unit, halaman dataset, dan alamat permintaan. Klik **Data**, **Metadata**, atau **GeoJSON WFS** untuk membuka respons asli di tab baru. Gunakan **Salin URL** untuk berbagi tautan.

Saat dibuka, aplikasi memakai salinan tanggal **14–15 Desember 2026**. Jika internet tersedia, tekan **Ambil dari API**. Aplikasi mengambil ulang periode demo untuk topik aktif, memeriksa kecocokan tabel dan geometri, lalu memperbarui peta. Batas wilayah versi penuh cukup besar. Batalkan pengambilan jika koneksi lambat. Kegagalan koneksi atau perubahan struktur sumber tidak mengganti data yang sedang ditampilkan.

Pembaruan dan draf peserta hanya berlaku selama halaman terbuka. Unduh hasil sebelum memuat ulang. Muat ulang halaman untuk kembali ke salinan lokal.

## Alur presentasi sekitar 15 menit

| Menit | Praktik | Pertanyaan untuk peserta |
| --- | --- | --- |
| 0–2 | Buka sumber, lihat JSON, tunjukkan kode tabel dan peta. | Bagaimana kita tahu kedua baris ini merujuk wilayah yang sama? |
| 2–6 | Geser pembatas Jatim Hijau dan uji perlakuan nilai nol. | Mengapa hasil berubah saat sebagian wilayah dikeluarkan? |
| 6–10 | Geser bobot Jatim Siaga dan periksa ruas di dua wilayah. | Pilihan kebijakan apa yang mengubah urutan prioritas? |
| 10–15 | Pilih **Tantangan**, jawab tiga soal lalu unduh draf riset. | Data tambahan apa yang dibutuhkan sebelum mengambil keputusan? |

## 1. Jatim Hijau

**Pertanyaan pembuka** — Apakah wilayah dengan persentase pengelolaan sampah lebih tinggi juga cenderung memiliki Indeks Kualitas Air (IKA) lebih tinggi?

- Pilih **2024**, geser pegangan putih pada peta, lalu bandingkan wilayah yang sama di kedua sisi. Hijau menunjukkan persentase sampah terkelola. Biru menunjukkan IKA. Warna lebih pekat berarti angka lebih tinggi dalam indikator yang sama. Lima kelas warna memakai batas tetap lintas tahun yang dipilih untuk latihan.
- Arahkan kursor ke satu titik diagram pencar. Peta dan tabel menyorot wilayah yang sama. Klik titik atau wilayah untuk membuka riwayat tiga tahun. Jika titik bertumpuk, pilih wilayah lewat pencarian tabel.
- Cari **Bondowoso**, pilih **2023**, lalu lihat riwayatnya. Kab. Bondowoso dan Kab. Pasuruan tidak melaporkan data sampah pada 2023. Tanda pisah menunjukkan angka yang tidak tersedia.
- Pilih **2025**. Aktifkan **Abaikan nol sampah** dan bandingkan nilai korelasi serta banyaknya titik. Tombol **Periksa data** memperlihatkan kedua perhitungan sekaligus. Tombol putar menelusuri ketiga tahun secara otomatis.

### Angka pembanding dari salinan lokal

| Tahun | Pasangan lengkap | Sampah tercatat nol | Pearson r | Pasangan tanpa nol | r tanpa nol |
| --- | ---: | ---: | ---: | ---: | ---: |
| 2023 | 36 | 0 | −0,060 | 36 | −0,060 |
| 2024 | 38 | 9 | +0,026 | 29 | +0,189 |
| 2025 | 38 | 21 | −0,392 | 17 | −0,520 |

Korelasi Pearson mengukur hubungan linear antara dua angka di wilayah yang sama untuk satu tahun. Garis putus-putus memperlihatkan arah tren linear. Perubahan dari 38 ke 17 pasangan pada 2025 juga mengubah komposisi wilayah. Produsen belum menjelaskan arti angka nol, sehingga kedua hasil perlu diperiksa. Korelasi tidak membuktikan sebab-akibat.

Setiap rerata memakai nilai tersedia dari satu indikator dengan bobot sama per wilayah. Saat nol dikecualikan, peta sampah dan reratanya ikut berubah. Rerata IKA tetap mencakup semua nilai IKA yang tersedia. Tabel menyimpan angka asli untuk memudahkan pengecekan. Angka 2025 tersedia melalui API walau deskripsi dataset masih menyebut 2024 sebagai tahun akhir.

## 2. Jatim Siaga

**Pertanyaan pembuka** — Jika ada Rp100 miliar untuk jalan provinsi, bagaimana pembagian dana berubah saat kita lebih mengutamakan kerusakan, risiko bencana, atau jumlah penduduk?

1. Tekan **Atur ulang**. Skenario awal memakai dana Rp100 miliar dengan bobot 50% untuk panjang jalan rusak, 30% untuk Indeks Risiko Bencana (IRB), dan 20% untuk penduduk.
2. Klik **Kab. Malang** untuk melihat rincian ruas. Bandingkan dengan **Kab. Jember**. Pindah dari **Prioritas** ke **Jalan rusak** atau **Risiko** untuk melihat nilai yang membentuk skor.
3. Ubah bobot risiko ke 100%, lalu ubah bobot penduduk ke 100%. Amati siapa yang mendapat alokasi terbesar. Dua bobot lain disesuaikan agar total tetap 100%.
4. Ubah dana dalam rentang Rp10–500 miliar. Nominal mengikuti dana. Skor dan urutan prioritas mengikuti bobot. Tekan **Cara hitung** untuk menunjukkan rumus dengan nilai aktual.

| Bobot kerusakan, IRB, penduduk | Penerima terbesar saat dana Rp100 miliar | Alokasi simulasi |
| --- | --- | ---: |
| 50%, 30%, 20% | Kab. Malang | Rp6.508.000.000 |
| 100%, 0%, 0% | Kab. Malang | Rp11.436.000.000 |
| 0%, 100%, 0% | Kab. Jember | Rp3.855.000.000 |
| 0%, 0%, 100% | Kota Surabaya | Rp7.438.000.000 |

### Cara menghitung dan batas penggunaan

- **Panjang rusak** merupakan jumlah rusak ringan dan berat pada semester II 2025. Dari 1.667 km jalan provinsi yang tercatat, 224,81 km termasuk dua kategori ini. Ada 232 ruas di 34 wilayah. Empat wilayah tanpa catatan ruas tetap kosong. Kota Pasuruan tercatat memiliki 0 km rusak. Sebanyak 33 wilayah memenuhi syarat alokasi.
- **Skor** adalah jumlah dari tiga komponen. Tiap komponen dihitung dengan mengalikan bobot dalam poin dengan nilai wilayah dibagi nilai maksimum di antara wilayah yang memenuhi syarat.
- **Alokasi** diperoleh dari dana dikalikan skor wilayah dibagi total skor. Nilainya dibulatkan ke bawah dalam juta rupiah. Sisa juta rupiah diberikan menurut pecahan terbesar, lalu kode wilayah terkecil jika nilainya sama.
- **Periode** jalan dan penduduk adalah semester II 2025. IRB memakai 2024 karena data tersebut memiliki 38 kode unik. Pada saat diperiksa, 38 baris IRB 2025 hanya mencakup 31 kode unik.
- **Garis jalan** memberi konteks jaringan provinsi. Layanan peta memuat 238 fitur, 236 dapat digambar. Tidak tersedia pengenal bersama untuk memasangkan garis dengan 232 ruas pada tabel. Kerusakan per ruas dibaca di tabel detail. Peta menampilkan skor tingkat wilayah.

Skenario ini merupakan latihan. Besaran dana dan bobot dipilih untuk demonstrasi. Model belum menghitung kebutuhan biaya konstruksi, volume lalu lintas, potensi bahaya tiap ruas, maupun anggaran pemerintah yang disetujui.

## 3. Jatim Sehat

**Pertanyaan pembuka** — Apakah wilayah dengan puskesmas terbanyak juga mempunyai jumlah puskesmas terbanyak per 100.000 penduduk?

1. Buka [Jatim Sehat](sehat.html). Tanpa pilihan dari beranda, panel memulai dari **Kab. Malang**, seperti contoh di [versi Claude](https://claude.ai/artifact/68hAE7WxZXwe9j7YS9NaUA). Di sini terdapat 39 puskesmas untuk 2.778.932 penduduk, atau 1,40 per 100.000 jiwa. Rasio tersebut berada di urutan 38 dari 38.
2. Pilih **Kota Mojokerto**. Dengan 6 puskesmas untuk 142.650 penduduk, rasionya menjadi 4,21 per 100.000 jiwa, tertinggi di Jawa Timur. Coba **Puskesmas per 1.000 km²** untuk membandingkan hasil berdasarkan luas.
3. Pilih indikator lain dari menu di atas peta. Daftar memuat rasio per 100.000 jiwa, kepadatan per 1.000 km², jumlah seluruh puskesmas, rawat inap, nonrawat inap, penduduk per puskesmas, dan jumlah penduduk. Warna ungu yang lebih pekat menunjukkan angka yang lebih tinggi.
4. Pilih **Klaster LISA**. Mode ini selalu memakai rasio per 100.000 jiwa. Kembali ke **Nilai indikator** untuk memulihkan pilihan sebelumnya. Lihat [metode dan sumber](SUMBER.md) untuk batasan analisis.
5. Klik **Tampilkan semua** untuk melihat 38 wilayah. Pilih urutan tertinggi atau terendah, cari nama atau kode, lalu klik nama untuk memilih wilayah di peta. Kedua tombol CSV mengunduh semua baris yang sesuai pencarian. Peringkat dihitung untuk seluruh provinsi. Nilai sama berbagi peringkat.
6. **Lihat di Google Maps** pada panel rincian membawa wilayah dan indikator angka ke peta dasar. Layer LISA hanya ada di dashboard Jatim Sehat.

## 4. Jatim Cerdas

1. Buka [Pemerataan Pendidikan](cerdas.html). Tanpa pilihan wilayah dari beranda, contoh awal adalah **Kab. Sidoarjo**, jenjang **SMK**, negeri dan swasta. Pilih **SMA**, **SMK**, atau **PK-PLK** (Pendidikan Khusus dan Pendidikan Layanan Khusus) untuk mengganti kelompok siswa, guru, dan lembaga.
2. Pada **Siswa per guru**, bandingkan Kab. Sidoarjo (22,55) dan Kab. Sumenep (7,84) dengan keseluruhan SMK di Jawa Timur (16,38). Rasio provinsi membagi total 785.052 siswa dengan 47.933 guru. Satu guru dapat mengajar beberapa kelas. Rasio ini saja belum cukup untuk menilai mutu atau kekurangan guru.
3. Kembali ke Sidoarjo. Di **Simulasi penambahan guru**, tambahkan 50 guru. Dengan 43.192 siswa tetap, jumlah guru naik dari 1.915 menjadi 1.965 dan rasio simulasi menjadi 21,98. **Atur ulang** mengembalikan tambahan ke nol. Skenario hanya mengubah hasil simulasi. Peta, peringkat dan unduhan CSV tetap memakai angka sumber.
4. Ganti indikator ke **Siswa per lembaga** atau salah satu dari tiga jumlah. Peringkat dan warna mengikuti indikator. Cari nama atau kode kabupaten/kota di tabel. CSV menyertakan semua baris yang cocok, termasuk yang belum tampil. Rasio tanpa pembagi ditandai arsiran pada peta dan tanda pisah di tabel.
5. Pilih **Lokasi sekolah**. Untuk menelusuri seluruh Jawa Timur, pilih **Semua wilayah** dan **Semua status**. Klik angka pada peta untuk membuka kelompok lokasi yang berdekatan. Coba ketik NPSN `20526020`, lalu klik nama sekolah untuk melihat titik, status, kecamatan, dan koordinat. Klik **Indikator** untuk kembali ke peta tematik.
6. Lapisan Satu Peta mencatat 4.000 NPSN. Tiga tabel Dinas Pendidikan semester I 2026 mencakup total 4.079 lembaga. Data titik tidak memuat jenjang atau tahun. Selisih tersebut tidak cukup untuk menyatakan bahwa ada 79 sekolah yang belum dipetakan. [Buka catatan sumber](SUMBER.md#jatim-cerdas).
7. **Lihat di Google Maps** membawa indikator, jenjang, status, wilayah dan pilihan titik. Pada peta Google, filter jenjang hanya memengaruhi warna wilayah. Status berlaku untuk wilayah dan titik. Ekspor KML menyertakan lapisan poligon dan garis yang aktif, tanpa titik sekolah.

## 5. Google Maps sebagai peta dasar

Buka [Jelajah Jawa Timur](maps.html). Peta dasar Google dan poligon kabupaten/kota menggunakan satu tampilan. Saat peta digeser atau diperbesar, warna wilayah dan garis jalan mengikuti koordinatnya. Google Maps menggambar latar, Satu Peta Jatim memasok bentuk wilayah, jaringan jalan, dan lokasi sekolah, sedangkan Open Data Jatim memasok nilai indikator.

### Mengaktifkan Google Maps

1. Untuk latihan dengan akun pribadi yang memenuhi syarat, buka [Maps Demo Key dari Google](https://developers.google.com/maps/documentation/javascript/demo-key). Google menyediakan kunci prototipe tanpa informasi penagihan, dengan batas penggunaan. Masuk dan tinjau ketentuannya sendiri. Anda juga dapat memakai kunci browser [Maps JavaScript API](https://developers.google.com/maps/documentation/javascript/get-api-key) yang sudah aktif. Kunci standar dapat dikenai biaya.
2. Pada Mac dengan Python 3, buka **Jalankan Demo.command** di folder utama lalu pilih **Google Maps**, atau buka [Jalankan Peta.command](<Jalankan Peta.command>) di folder **Lab Peta Jatim** untuk langsung menuju peta. Biarkan Terminal terbuka. Kunci yang dibatasi berdasarkan situs harus mengizinkan alamat situs yang digunakan. Jika dibuka melalui `file://`, peramban mungkin tidak mengirim informasi situs yang dibutuhkan Google.
3. Pilih **Jalan**, **Satelit**, atau **Medan**. Ketik kunci pada kolom **Kunci API Google Maps** dan tekan **Aktifkan**. Aplikasi memakai kunci di memori untuk memuat SDK dari Google. Kunci tidak disertakan dalam ZIP, hasil unduhan, atau panel sumber. Muat ulang halaman untuk mengakhiri sesi kunci. Ikuti [panduan pembatasan kunci](https://developers.google.com/maps/api-security-best-practices).
4. Setelah aktif, judul panel berubah menjadi **Google Maps**. Tombol **Lokal** menampilkan peta SVG yang siap dipakai tanpa internet. Untuk kembali ke Google, pilih lagi salah satu jenis peta dasar. Jika aktivasi belum berhasil, judul **Pratinjau lokal** menandai sumber tampilan yang digunakan.

Jika berkas perintah tidak dapat dijalankan, buka Terminal dari folder **Lab Peta Jatim** dan jalankan perintah berikut. Buka [halaman lokal](http://127.0.0.1:8080/maps.html) lalu tekan Ctrl+C di Terminal setelah selesai memakai aplikasi.

```sh
python3 -m http.server 8080 --bind 127.0.0.1
```

### Contoh presentasi tiga menit

1. Pilih **Jalan rusak**. Cari `3507` lalu tekan Enter. Panel menampilkan **25,71 km** jalan rusak di Kabupaten Malang pada semester II 2025. Klik kabupaten lain untuk mengganti pilihan atau gunakan **Seluruh Jatim** untuk kembali ke skala provinsi.
2. Ganti peta dasar dari **Jalan** ke **Satelit**. Opasitas warna awal adalah **22%**. Geser ke **10%** untuk memperjelas citra atau ke kanan untuk mempertegas perbedaan antarwilayah. Matikan **Batas dan warna wilayah** untuk menampilkan garis jalan provinsi saja. Garis tersebut memberi konteks jaringan. Data kerusakan hanya dapat dipasangkan pada tingkat wilayah.
3. Nyalakan kembali poligon dan pilih **Lowongan per 100 pencari**. Ubah pilihan jenis kelamin. Tunjukkan perbedaan antara rasio wilayah dan rasio seluruh provinsi.
4. Klik **Sumber API** untuk melihat URL asli. **Ambil dari API** memperbarui tabel topik terpilih, batas, dan jaringan jalan pada peta yang sama. Tab lain memiliki sesi data sendiri.

**Dua puluh indikator** mencakup lingkungan, jalan, risiko bencana, penduduk, puskesmas, pendidikan, dan pasar kerja. Jatim Sehat dan Jatim Siaga memakai tabel penduduk yang sama. Ambang indikator pendidikan dibedakan untuk PK-PLK. Aplikasi menjumlahkan penduduk, kilometer rusak, dan jumlah catatan pasar kerja. Persentase dan indeks memakai rerata sederhana wilayah dengan data. Rasio provinsi menggunakan total pembilang dibagi total penyebut, kemudian dikalikan faktor satuan jika perlu. Peringkat dihitung dari nilai terbesar. Angka sama berbagi peringkat.

Dari rincian Jatim Hijau atau Jatim Siaga, klik **Google Maps** untuk membawa wilayah yang dipilih. Tampilan prioritas Siaga membuka indikator jalan rusak. Halaman ini memakai angka asli. Untuk paket gabungan, pertahankan folder **Atlas Jatim** dan **Lab Peta Jatim** berdampingan. Tautan dari Atlas membawa indikator pasar kerja, jenis kelamin, serta kode wilayah bila tersedia. Saat peta Google aktif, navigasi menuju dashboard lain membuka tab baru agar sesi Google Maps tetap tersedia.

### Mengekspor lapisan ke Google My Maps

Pilih indikator dan lapisan yang diinginkan, lalu tekan **Unduh KML**. Aplikasi membuat berkas lokal yang memuat seluruh wilayah untuk periode aktif atau garis jalan sesuai pilihan. Berkas tidak memuat peta dasar Google. Setiap pulau disimpan sebagai bagian geometri tersendiri. Jangan menjumlahkan angka dari bagian dengan kode wilayah yang sama.

Jika ingin memakai berkas ini pada [Google My Maps](https://mymaps.google.com/), masuk melalui komputer, buat peta, tambahkan lapisan, pilih **Impor**, lalu buka berkas KML. [Petunjuk impor dari Google](https://support.google.com/mymaps/answer/3024836) menjelaskan batas format. Periksa kembali warna dan geometri setelah impor. Demo tidak otomatis mengunggah data.

## Menunjukkan cara menggabungkan data

Cari **3507** di tabel dan klik **Kab. Malang**. Buka **Bagaimana data ini masuk ke peta?**. Kolom kode di Open Data berisi `3507`, sedangkan properti `Kode Kabupaten` pada Satu Peta berisi `35.07`. Hapus tanda titik pada kode peta, periksa keunikannya, lalu gabungkan berdasarkan kode. Untuk Jatim Hijau, pasangkan juga tahunnya. Khusus tabel ruas jalan, nama lengkap wilayah dicocokkan dahulu dengan daftar wilayah pada tabel penduduk dan risiko.

Pilih **Unduh → Batas dan data wilayah**. Pada GeoJSON hasil gabungan, buka satu anggota `features` dan periksa `properties`. Kode, nama, serta indikator berada di sana. Bentuk wilayah tersimpan di `geometry`. Berkas lokal menggunakan batas yang sudah disederhanakan untuk tampilan provinsi. Setelah pembaruan berhasil, ekspor memakai batas penuh dari WFS.

## Interaksi dan hasil latihan

- Geser peta untuk berpindah, gunakan **+** dan **−** untuk mengubah skala, atau cubit dengan dua jari. Perkecil untuk melihat pulau di luar tampilan awal. Ikon bidik mengatur ulang tampilan. Ikon empat sudut memperluas peta.
- Gunakan **Tab** untuk masuk ke peta atau grafik, panah untuk berpindah wilayah, **Enter** untuk melihat detail, dan **Esc** untuk menutup dialog atau keluar dari tampilan peta besar.
- Pada Jatim Hijau dan Jatim Siaga, tekan judul kolom untuk mengurutkan tabel. **CSV** di dekat pencarian menyimpan seluruh hasil pencarian, termasuk baris yang belum terlihat. **Unduh** di atas menyimpan seluruh wilayah, tiga tahun lingkungan atau rincian ruas, dan GeoJSON. CSV memakai UTF-8, pemisah koma, serta titik desimal.
- Di **Tantangan** pada Jatim Hijau dan Jatim Siaga, selesaikan tiga soal. Gunakan **Isi contoh** bila diperlukan, lalu sesuaikan pertanyaan, dugaan, data, dan batas analisis. Pilih **Unduh .txt**. Isian peserta tetap di perangkat masing-masing.

## Susunan proyek

| Berkas | Peran |
| --- | --- |
| [index.html](index.html), [style.css](style.css), [app.js](app.js) | Halaman, tampilan, kendali antardemo, detail wilayah, dan ekspor |
| [assets/dashboard.js](assets/dashboard.js), [assets/dashboard.css](assets/dashboard.css) | Navigasi, pilihan wilayah, tampilan judul, dan ringkasan di beranda serta kelima dashboard |
| [cerdas.html](cerdas.html), [cerdas.js](cerdas.js), [cerdas.css](cerdas.css) | Pendidikan, peringkat dan simulasi guru |
| [school-layer.js](school-layer.js), [wilayah.css](wilayah.css) | Pengelompokan titik di kedua peta serta tampilan wilayah dan peringkat |
| [sehat.html](sehat.html), [sehat.js](sehat.js), [sehat.css](sehat.css) | Peta Puskesmas, klaster LISA dan tabel peringkat |
| [maps.html](maps.html), [maps.js](maps.js), [maps.css](maps.css), [google-layer.js](google-layer.js) | Peta dasar Google Maps beserta batas, jalan, dan titik sekolah |
| [kml.js](kml.js) | Penyederhanaan geometri dan ekspor lapisan terpilih |
| [model.js](model.js), [map.js](map.js), [indikator.js](indikator.js) | Analisis, simulasi, dan interaksi peta SVG |
| [sumber.js](sumber.js), [sumber.css](sumber.css) | Panel sumber, validasi metadata, dan pembaruan API |
| [tantangan.js](tantangan.js), [tantangan.css](tantangan.css) | Kuis dan lembar riset |
| [data](data/), [assets](assets/) | Salinan data dan peta, pengujian, ikon, ilustrasi, huruf, pustaka, dan lisensi |
| [SUMBER.md](SUMBER.md) | URL lengkap, periode, produsen, cara penggabungan, dan catatan kualitas |

Pengujian pengembangan bersifat opsional. Jika Node.js tersedia, jalankan dari folder ini.

```sh
node data/uji-hijau.cjs
node data/uji-siaga.cjs
node data/uji-sehat.cjs
node data/uji-cerdas.cjs
node data/uji-kerja.cjs
node data/uji-kml.cjs
node data/uji-model.cjs
```

Untuk memeriksa kesesuaian tiga tabel dan titik pendidikan dengan layanan daring, jalankan `node data/uji-cerdas.cjs --online` dengan Node.js 18 atau lebih baru.

Saat mengutip hasil, cantumkan nama produsen, judul dataset, periode, tanggal akses, lapisan peta, dan pilihan analisis. Salin tautan dari [daftar sumber](SUMBER.md) atau panel **Sumber API**.
