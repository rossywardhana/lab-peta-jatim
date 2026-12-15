# Lab Peta Jatim

Jelajahi pasar kerja, lingkungan, jalan, dan puskesmas di **38 kabupaten dan kota Jawa Timur**. Empat dashboard ini menggabungkan tujuh tabel dari [Open Data Jatim](https://opendata.jatimprov.go.id/) dan dua lapisan dari [Satu Peta Jatim](https://satupeta.jatimprov.go.id/).

![Beranda dengan empat peta tematik Jawa Timur](docs/beranda.png)

## Mulai

Pilih **Code → Download ZIP** di GitHub, ekstrak seluruh folder, lalu buka `index.html` di peramban. Beranda dan keempat dashboard dapat digunakan tanpa internet. Pertahankan susunan folder agar data dan navigasi tetap terhubung.

Untuk mencoba demo, pilih **Kab. Malang** di beranda. Keempat kartu akan menampilkan nilai untuk wilayah yang sama. Klik kartu dan gunakan bilah atas untuk berpindah dashboard tanpa memilih ulang wilayah.

| Dashboard | Contoh eksplorasi |
| --- | --- |
| Atlas Jatim | Bandingkan lowongan per 100 pencari kerja terdaftar pada 2025. |
| Jatim Hijau | Telusuri perubahan pengelolaan sampah dan kualitas air selama 2023–2025. |
| Jatim Siaga | Simulasikan prioritas perbaikan jalan berdasarkan kerusakan, risiko bencana, dan jumlah penduduk. |
| Jatim Sehat | Bandingkan jumlah puskesmas per 100.000 penduduk dan lihat pola spasialnya. |

## Menjalankan server lokal

Untuk menjalankan aplikasi melalui HTTP, gunakan Python 3.7 atau lebih baru. Jalankan perintah berikut dari folder utama.

```sh
python3 beranda/server.py
```

Di Windows, gunakan `py -3 beranda/server.py`. Di macOS, Anda juga bisa membuka `Jalankan Demo.command`. Server membuka [beranda lokal](http://127.0.0.1:8081/). Tekan Ctrl+C di terminal untuk menghentikannya.

Menu **Google Maps** menyediakan pratinjau lokal. Peta dasar Google memerlukan koneksi internet dan kunci Maps JavaScript API milik Anda. Masukkan kunci melalui antarmuka saat demo. Jangan menyimpannya dalam kode atau mengunggahnya ke GitHub.

## Data dan panduan

Salinan lokal diambil pada **14 Desember 2026**. Periode pengamatan berbeda untuk tiap indikator. Buka **Sumber API** untuk melihat produsen, periode, dan URL yang digunakan. Hasil simulasi merupakan bahan latihan.

- [Panduan dua menit dan contoh Kabupaten Malang](MULAI.md)
- [Katalog sumber data, URL API, dan atribusi aset](Lab%20Peta%20Jatim/SUMBER.md)
- [Panduan Atlas Jatim](Atlas%20Jatim/PANDUAN.md) dan [Panduan Lab Peta Jatim](Lab%20Peta%20Jatim/PANDUAN.md)
- [Data dan skrip analisis puskesmas](Demo/) untuk Jatim Sehat, adaptasi dari [demo Claude](https://claude.ai/artifact/68hAE7WxZXwe9j7YS9NaUA)
- [Contoh KML jaringan jalan dan kondisi per wilayah](Jalan-Jatim-Semester-II-2025.kml)
