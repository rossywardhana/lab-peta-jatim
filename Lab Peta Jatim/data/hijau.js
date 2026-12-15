// Jatim Hijau · Salinan API Open Data Jatim, diakses 14 Desember 2026.
// Kedua daftar mempertahankan urutan, jenis nilai, dan nama kolom dari respons data.
(() => {
  'use strict';

  const sources = {
    "waste": {
      "title": "Persentase Sampah yang Dikelola",
      "producer": "Dinas Lingkungan Hidup Provinsi Jawa Timur",
      "year": "2023–2025",
      "unit": "persen",
      "note": "Persentase sampah yang melalui pengurangan dan penanganan. Pada 2023 dua kabupaten tidak melaporkan data. Angka nol pada 2024 dan 2025 dipertahankan karena metadata tidak menjelaskan artinya.",
      "meta": "https://opendata.jatimprov.go.id/api/datasets/persentase-sampah-yang-dikelola",
      "url": "https://opendata.jatimprov.go.id/api/cleaned-bigdata/auto/dinas_lingkungan_hidup_provinsi_jawa_timur/persentase_sampah_yang_dikelola?page=1&per_page=500&where=%7B%22periode_update%22%3A%5B%222023%22%2C%222024%22%2C%222025%22%5D%7D"
    },
    "water": {
      "title": "Indeks Kualitas Air (IKA)",
      "producer": "Dinas Lingkungan Hidup Provinsi Jawa Timur",
      "year": "2023–2025",
      "unit": "Indeks",
      "note": "Indeks gabungan parameter kualitas air per wilayah. Metadata kedua tabel mencantumkan 2024 sebagai tahun akhir, tetapi periode 2025 berstatus disetujui dan tersedia untuk 38 kabupaten/kota.",
      "meta": "https://opendata.jatimprov.go.id/api/datasets/indeks-kualitas-air-ika",
      "url": "https://opendata.jatimprov.go.id/api/cleaned-bigdata/auto/dinas_lingkungan_hidup_provinsi_jawa_timur/indeks_kualitas_air_ika?page=1&per_page=500&where=%7B%22periode_update%22%3A%5B%222023%22%2C%222024%22%2C%222025%22%5D%7D"
    }
  };
  const raw = {
    waste: [
      {"id":1,"id_index":11,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3501,"nama_kabupaten_kota":"KABUPATEN PACITAN","persentase_sampah_yang_dikelola":"30.02","periode_update":"2023","satuan":"PERSEN","tahun":"2023"},
      {"id":2,"id_index":22,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3502,"nama_kabupaten_kota":"KABUPATEN PONOROGO","persentase_sampah_yang_dikelola":"84.53","periode_update":"2023","satuan":"PERSEN","tahun":"2023"},
      {"id":3,"id_index":33,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3503,"nama_kabupaten_kota":"KABUPATEN TRENGGALEK","persentase_sampah_yang_dikelola":"67.83","periode_update":"2023","satuan":"PERSEN","tahun":"2023"},
      {"id":4,"id_index":44,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3504,"nama_kabupaten_kota":"KABUPATEN TULUNGAGUNG","persentase_sampah_yang_dikelola":"44.39","periode_update":"2023","satuan":"PERSEN","tahun":"2023"},
      {"id":5,"id_index":55,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3505,"nama_kabupaten_kota":"KABUPATEN BLITAR","persentase_sampah_yang_dikelola":"61.81","periode_update":"2023","satuan":"PERSEN","tahun":"2023"},
      {"id":6,"id_index":66,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3506,"nama_kabupaten_kota":"KABUPATEN KEDIRI","persentase_sampah_yang_dikelola":"29.68","periode_update":"2023","satuan":"PERSEN","tahun":"2023"},
      {"id":7,"id_index":77,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3507,"nama_kabupaten_kota":"KABUPATEN MALANG","persentase_sampah_yang_dikelola":"53.54","periode_update":"2023","satuan":"PERSEN","tahun":"2023"},
      {"id":8,"id_index":88,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3508,"nama_kabupaten_kota":"KABUPATEN LUMAJANG","persentase_sampah_yang_dikelola":"54.89","periode_update":"2023","satuan":"PERSEN","tahun":"2023"},
      {"id":9,"id_index":99,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3509,"nama_kabupaten_kota":"KABUPATEN JEMBER","persentase_sampah_yang_dikelola":"27.01","periode_update":"2023","satuan":"PERSEN","tahun":"2023"},
      {"id":10,"id_index":1010,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3510,"nama_kabupaten_kota":"KABUPATEN BANYUWANGI","persentase_sampah_yang_dikelola":"57.37","periode_update":"2023","satuan":"PERSEN","tahun":"2023"},
      {"id":11,"id_index":1111,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3511,"nama_kabupaten_kota":"KABUPATEN BONDOWOSO","persentase_sampah_yang_dikelola":"TIDAK MELAPORKAN DATA","periode_update":"2023","satuan":"PERSEN","tahun":"2023"},
      {"id":12,"id_index":1212,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3512,"nama_kabupaten_kota":"KABUPATEN SITUBONDO","persentase_sampah_yang_dikelola":"71.12","periode_update":"2023","satuan":"PERSEN","tahun":"2023"},
      {"id":13,"id_index":1313,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3513,"nama_kabupaten_kota":"KABUPATEN PROBOLINGGO","persentase_sampah_yang_dikelola":"44.27","periode_update":"2023","satuan":"PERSEN","tahun":"2023"},
      {"id":14,"id_index":1414,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3514,"nama_kabupaten_kota":"KABUPATEN PASURUAN","persentase_sampah_yang_dikelola":"TIDAK MELAPORKAN DATA","periode_update":"2023","satuan":"PERSEN","tahun":"2023"},
      {"id":15,"id_index":1515,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3515,"nama_kabupaten_kota":"KABUPATEN SIDOARJO","persentase_sampah_yang_dikelola":"60.87","periode_update":"2023","satuan":"PERSEN","tahun":"2023"},
      {"id":16,"id_index":1616,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3516,"nama_kabupaten_kota":"KABUPATEN MOJOKERTO","persentase_sampah_yang_dikelola":"43.24","periode_update":"2023","satuan":"PERSEN","tahun":"2023"},
      {"id":17,"id_index":1717,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3517,"nama_kabupaten_kota":"KABUPATEN JOMBANG","persentase_sampah_yang_dikelola":"43.41","periode_update":"2023","satuan":"PERSEN","tahun":"2023"},
      {"id":18,"id_index":1818,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3518,"nama_kabupaten_kota":"KABUPATEN NGANJUK","persentase_sampah_yang_dikelola":"40.53","periode_update":"2023","satuan":"PERSEN","tahun":"2023"},
      {"id":19,"id_index":1919,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3519,"nama_kabupaten_kota":"KABUPATEN MADIUN","persentase_sampah_yang_dikelola":"50.02","periode_update":"2023","satuan":"PERSEN","tahun":"2023"},
      {"id":20,"id_index":2020,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3520,"nama_kabupaten_kota":"KABUPATEN MAGETAN","persentase_sampah_yang_dikelola":"71.33","periode_update":"2023","satuan":"PERSEN","tahun":"2023"},
      {"id":21,"id_index":2121,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3521,"nama_kabupaten_kota":"KABUPATEN NGAWI","persentase_sampah_yang_dikelola":"39.76","periode_update":"2023","satuan":"PERSEN","tahun":"2023"},
      {"id":22,"id_index":2222,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3522,"nama_kabupaten_kota":"KABUPATEN BOJONEGORO","persentase_sampah_yang_dikelola":"34.09","periode_update":"2023","satuan":"PERSEN","tahun":"2023"},
      {"id":23,"id_index":2323,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3523,"nama_kabupaten_kota":"KABUPATEN TUBAN","persentase_sampah_yang_dikelola":"64.70","periode_update":"2023","satuan":"PERSEN","tahun":"2023"},
      {"id":24,"id_index":2424,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3524,"nama_kabupaten_kota":"KABUPATEN LAMONGAN","persentase_sampah_yang_dikelola":"50.73","periode_update":"2023","satuan":"PERSEN","tahun":"2023"},
      {"id":25,"id_index":2525,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3525,"nama_kabupaten_kota":"KABUPATEN GRESIK","persentase_sampah_yang_dikelola":"77.20","periode_update":"2023","satuan":"PERSEN","tahun":"2023"},
      {"id":26,"id_index":2626,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3526,"nama_kabupaten_kota":"KABUPATEN BANGKALAN","persentase_sampah_yang_dikelola":"36.76","periode_update":"2023","satuan":"PERSEN","tahun":"2023"},
      {"id":27,"id_index":2727,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3527,"nama_kabupaten_kota":"KABUPATEN SAMPANG","persentase_sampah_yang_dikelola":"9.47","periode_update":"2023","satuan":"PERSEN","tahun":"2023"},
      {"id":28,"id_index":2828,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3528,"nama_kabupaten_kota":"KABUPATEN PAMEKASAN","persentase_sampah_yang_dikelola":"60.90","periode_update":"2023","satuan":"PERSEN","tahun":"2023"},
      {"id":29,"id_index":2929,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3529,"nama_kabupaten_kota":"KABUPATEN SUMENEP","persentase_sampah_yang_dikelola":"24.89","periode_update":"2023","satuan":"PERSEN","tahun":"2023"},
      {"id":30,"id_index":3030,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3571,"nama_kabupaten_kota":"KOTA KEDIRI","persentase_sampah_yang_dikelola":"94.68","periode_update":"2023","satuan":"PERSEN","tahun":"2023"},
      {"id":31,"id_index":3131,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3572,"nama_kabupaten_kota":"KOTA BLITAR","persentase_sampah_yang_dikelola":"97.76","periode_update":"2023","satuan":"PERSEN","tahun":"2023"},
      {"id":32,"id_index":3232,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3573,"nama_kabupaten_kota":"KOTA MALANG","persentase_sampah_yang_dikelola":"98.68","periode_update":"2023","satuan":"PERSEN","tahun":"2023"},
      {"id":33,"id_index":3333,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3574,"nama_kabupaten_kota":"KOTA PROBOLINGGO","persentase_sampah_yang_dikelola":"83.76","periode_update":"2023","satuan":"PERSEN","tahun":"2023"},
      {"id":34,"id_index":3434,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3575,"nama_kabupaten_kota":"KOTA PASURUAN","persentase_sampah_yang_dikelola":"96.24","periode_update":"2023","satuan":"PERSEN","tahun":"2023"},
      {"id":35,"id_index":3535,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3576,"nama_kabupaten_kota":"KOTA MOJOKERTO","persentase_sampah_yang_dikelola":"98.98","periode_update":"2023","satuan":"PERSEN","tahun":"2023"},
      {"id":36,"id_index":3636,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3577,"nama_kabupaten_kota":"KOTA MADIUN","persentase_sampah_yang_dikelola":"99.00","periode_update":"2023","satuan":"PERSEN","tahun":"2023"},
      {"id":37,"id_index":3737,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3578,"nama_kabupaten_kota":"KOTA SURABAYA","persentase_sampah_yang_dikelola":"99.09","periode_update":"2023","satuan":"PERSEN","tahun":"2023"},
      {"id":38,"id_index":3838,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3579,"nama_kabupaten_kota":"KOTA BATU","persentase_sampah_yang_dikelola":"93.89","periode_update":"2023","satuan":"PERSEN","tahun":"2023"},
      {"id":77,"id_index":7677,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3501,"nama_kabupaten_kota":"KABUPATEN PACITAN","persentase_sampah_yang_dikelola":"31.15","periode_update":"2025","satuan":"PERSEN","tahun":"2025"},
      {"id":78,"id_index":7678,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3502,"nama_kabupaten_kota":"KABUPATEN PONOROGO","persentase_sampah_yang_dikelola":"0.0","periode_update":"2025","satuan":"PERSEN","tahun":"2025"},
      {"id":79,"id_index":7679,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3503,"nama_kabupaten_kota":"KABUPATEN TRENGGALEK","persentase_sampah_yang_dikelola":"53.49","periode_update":"2025","satuan":"PERSEN","tahun":"2025"},
      {"id":80,"id_index":7680,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3504,"nama_kabupaten_kota":"KABUPATEN TULUNGAGUNG","persentase_sampah_yang_dikelola":"0.0","periode_update":"2025","satuan":"PERSEN","tahun":"2025"},
      {"id":81,"id_index":7681,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3505,"nama_kabupaten_kota":"KABUPATEN BLITAR","persentase_sampah_yang_dikelola":"0.0","periode_update":"2025","satuan":"PERSEN","tahun":"2025"},
      {"id":82,"id_index":7682,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3506,"nama_kabupaten_kota":"KABUPATEN KEDIRI","persentase_sampah_yang_dikelola":"57.8","periode_update":"2025","satuan":"PERSEN","tahun":"2025"},
      {"id":83,"id_index":7683,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3507,"nama_kabupaten_kota":"KABUPATEN MALANG","persentase_sampah_yang_dikelola":"0.0","periode_update":"2025","satuan":"PERSEN","tahun":"2025"},
      {"id":84,"id_index":7684,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3508,"nama_kabupaten_kota":"KABUPATEN LUMAJANG","persentase_sampah_yang_dikelola":"0.0","periode_update":"2025","satuan":"PERSEN","tahun":"2025"},
      {"id":85,"id_index":7685,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3509,"nama_kabupaten_kota":"KABUPATEN JEMBER","persentase_sampah_yang_dikelola":"0.0","periode_update":"2025","satuan":"PERSEN","tahun":"2025"},
      {"id":86,"id_index":7686,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3510,"nama_kabupaten_kota":"KABUPATEN BANYUWANGI","persentase_sampah_yang_dikelola":"0.0","periode_update":"2025","satuan":"PERSEN","tahun":"2025"},
      {"id":87,"id_index":7687,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3511,"nama_kabupaten_kota":"KABUPATEN BONDOWOSO","persentase_sampah_yang_dikelola":"0.0","periode_update":"2025","satuan":"PERSEN","tahun":"2025"},
      {"id":88,"id_index":7688,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3512,"nama_kabupaten_kota":"KABUPATEN SITUBONDO","persentase_sampah_yang_dikelola":"0.0","periode_update":"2025","satuan":"PERSEN","tahun":"2025"},
      {"id":89,"id_index":7689,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3513,"nama_kabupaten_kota":"KABUPATEN PROBOLINGGO","persentase_sampah_yang_dikelola":"0.0","periode_update":"2025","satuan":"PERSEN","tahun":"2025"},
      {"id":90,"id_index":7690,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3514,"nama_kabupaten_kota":"KABUPATEN PASURUAN","persentase_sampah_yang_dikelola":"0.0","periode_update":"2025","satuan":"PERSEN","tahun":"2025"},
      {"id":91,"id_index":7691,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3515,"nama_kabupaten_kota":"KABUPATEN SIDOARJO","persentase_sampah_yang_dikelola":"64.13","periode_update":"2025","satuan":"PERSEN","tahun":"2025"},
      {"id":92,"id_index":7692,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3516,"nama_kabupaten_kota":"KABUPATEN MOJOKERTO","persentase_sampah_yang_dikelola":"0.0","periode_update":"2025","satuan":"PERSEN","tahun":"2025"},
      {"id":93,"id_index":7693,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3517,"nama_kabupaten_kota":"KABUPATEN JOMBANG","persentase_sampah_yang_dikelola":"52.98","periode_update":"2025","satuan":"PERSEN","tahun":"2025"},
      {"id":94,"id_index":7694,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3518,"nama_kabupaten_kota":"KABUPATEN NGANJUK","persentase_sampah_yang_dikelola":"19.77","periode_update":"2025","satuan":"PERSEN","tahun":"2025"},
      {"id":95,"id_index":7695,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3519,"nama_kabupaten_kota":"KABUPATEN MADIUN","persentase_sampah_yang_dikelola":"62.3","periode_update":"2025","satuan":"PERSEN","tahun":"2025"},
      {"id":96,"id_index":7696,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3520,"nama_kabupaten_kota":"KABUPATEN MAGETAN","persentase_sampah_yang_dikelola":"77.89","periode_update":"2025","satuan":"PERSEN","tahun":"2025"},
      {"id":97,"id_index":7697,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3521,"nama_kabupaten_kota":"KABUPATEN NGAWI","persentase_sampah_yang_dikelola":"13.21","periode_update":"2025","satuan":"PERSEN","tahun":"2025"},
      {"id":98,"id_index":7698,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3522,"nama_kabupaten_kota":"KABUPATEN BOJONEGORO","persentase_sampah_yang_dikelola":"0.0","periode_update":"2025","satuan":"PERSEN","tahun":"2025"},
      {"id":99,"id_index":7699,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3523,"nama_kabupaten_kota":"KABUPATEN TUBAN","persentase_sampah_yang_dikelola":"60.3","periode_update":"2025","satuan":"PERSEN","tahun":"2025"},
      {"id":100,"id_index":7700,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3524,"nama_kabupaten_kota":"KABUPATEN LAMONGAN","persentase_sampah_yang_dikelola":"0.0","periode_update":"2025","satuan":"PERSEN","tahun":"2025"},
      {"id":101,"id_index":7701,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3525,"nama_kabupaten_kota":"KABUPATEN GRESIK","persentase_sampah_yang_dikelola":"0.0","periode_update":"2025","satuan":"PERSEN","tahun":"2025"},
      {"id":102,"id_index":7702,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3526,"nama_kabupaten_kota":"KABUPATEN BANGKALAN","persentase_sampah_yang_dikelola":"0.0","periode_update":"2025","satuan":"PERSEN","tahun":"2025"},
      {"id":103,"id_index":7703,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3527,"nama_kabupaten_kota":"KABUPATEN SAMPANG","persentase_sampah_yang_dikelola":"0.0","periode_update":"2025","satuan":"PERSEN","tahun":"2025"},
      {"id":104,"id_index":7704,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3528,"nama_kabupaten_kota":"KABUPATEN PAMEKASAN","persentase_sampah_yang_dikelola":"61.55","periode_update":"2025","satuan":"PERSEN","tahun":"2025"},
      {"id":105,"id_index":7705,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3529,"nama_kabupaten_kota":"KABUPATEN SUMENEP","persentase_sampah_yang_dikelola":"0.0","periode_update":"2025","satuan":"PERSEN","tahun":"2025"},
      {"id":106,"id_index":7706,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3571,"nama_kabupaten_kota":"KOTA KEDIRI","persentase_sampah_yang_dikelola":"93.78","periode_update":"2025","satuan":"PERSEN","tahun":"2025"},
      {"id":107,"id_index":7707,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3572,"nama_kabupaten_kota":"KOTA BLITAR","persentase_sampah_yang_dikelola":"0.0","periode_update":"2025","satuan":"PERSEN","tahun":"2025"},
      {"id":108,"id_index":7708,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3573,"nama_kabupaten_kota":"KOTA MALANG","persentase_sampah_yang_dikelola":"98.97","periode_update":"2025","satuan":"PERSEN","tahun":"2025"},
      {"id":109,"id_index":7709,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3574,"nama_kabupaten_kota":"KOTA PROBOLINGGO","persentase_sampah_yang_dikelola":"77.4","periode_update":"2025","satuan":"PERSEN","tahun":"2025"},
      {"id":110,"id_index":7710,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3575,"nama_kabupaten_kota":"KOTA PASURUAN","persentase_sampah_yang_dikelola":"92.82","periode_update":"2025","satuan":"PERSEN","tahun":"2025"},
      {"id":111,"id_index":7711,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3576,"nama_kabupaten_kota":"KOTA MOJOKERTO","persentase_sampah_yang_dikelola":"0.0","periode_update":"2025","satuan":"PERSEN","tahun":"2025"},
      {"id":112,"id_index":7712,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3577,"nama_kabupaten_kota":"KOTA MADIUN","persentase_sampah_yang_dikelola":"0.0","periode_update":"2025","satuan":"PERSEN","tahun":"2025"},
      {"id":113,"id_index":7713,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3578,"nama_kabupaten_kota":"KOTA SURABAYA","persentase_sampah_yang_dikelola":"99.13","periode_update":"2025","satuan":"PERSEN","tahun":"2025"},
      {"id":114,"id_index":7714,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3579,"nama_kabupaten_kota":"KOTA BATU","persentase_sampah_yang_dikelola":"64.54","periode_update":"2025","satuan":"PERSEN","tahun":"2025"},
      {"id":115,"id_index":7715,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3501,"nama_kabupaten_kota":"KABUPATEN PACITAN","persentase_sampah_yang_dikelola":"29.52","periode_update":"2024","satuan":"PERSEN","tahun":"2024"},
      {"id":116,"id_index":7716,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3502,"nama_kabupaten_kota":"KABUPATEN PONOROGO","persentase_sampah_yang_dikelola":"0.0","periode_update":"2024","satuan":"PERSEN","tahun":"2024"},
      {"id":117,"id_index":7717,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3503,"nama_kabupaten_kota":"KABUPATEN TRENGGALEK","persentase_sampah_yang_dikelola":"45.25","periode_update":"2024","satuan":"PERSEN","tahun":"2024"},
      {"id":118,"id_index":7718,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3504,"nama_kabupaten_kota":"KABUPATEN TULUNGAGUNG","persentase_sampah_yang_dikelola":"15.92","periode_update":"2024","satuan":"PERSEN","tahun":"2024"},
      {"id":119,"id_index":7719,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3505,"nama_kabupaten_kota":"KABUPATEN BLITAR","persentase_sampah_yang_dikelola":"59.43","periode_update":"2024","satuan":"PERSEN","tahun":"2024"},
      {"id":120,"id_index":7720,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3506,"nama_kabupaten_kota":"KABUPATEN KEDIRI","persentase_sampah_yang_dikelola":"29.56","periode_update":"2024","satuan":"PERSEN","tahun":"2024"},
      {"id":121,"id_index":7721,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3507,"nama_kabupaten_kota":"KABUPATEN MALANG","persentase_sampah_yang_dikelola":"41.5","periode_update":"2024","satuan":"PERSEN","tahun":"2024"},
      {"id":122,"id_index":7722,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3508,"nama_kabupaten_kota":"KABUPATEN LUMAJANG","persentase_sampah_yang_dikelola":"0.0","periode_update":"2024","satuan":"PERSEN","tahun":"2024"},
      {"id":123,"id_index":7723,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3509,"nama_kabupaten_kota":"KABUPATEN JEMBER","persentase_sampah_yang_dikelola":"24.35","periode_update":"2024","satuan":"PERSEN","tahun":"2024"},
      {"id":124,"id_index":7724,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3510,"nama_kabupaten_kota":"KABUPATEN BANYUWANGI","persentase_sampah_yang_dikelola":"57.33","periode_update":"2024","satuan":"PERSEN","tahun":"2024"},
      {"id":125,"id_index":7725,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3511,"nama_kabupaten_kota":"KABUPATEN BONDOWOSO","persentase_sampah_yang_dikelola":"1.14","periode_update":"2024","satuan":"PERSEN","tahun":"2024"},
      {"id":126,"id_index":7726,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3512,"nama_kabupaten_kota":"KABUPATEN SITUBONDO","persentase_sampah_yang_dikelola":"12.91","periode_update":"2024","satuan":"PERSEN","tahun":"2024"},
      {"id":127,"id_index":7727,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3513,"nama_kabupaten_kota":"KABUPATEN PROBOLINGGO","persentase_sampah_yang_dikelola":"28.01","periode_update":"2024","satuan":"PERSEN","tahun":"2024"},
      {"id":128,"id_index":7728,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3514,"nama_kabupaten_kota":"KABUPATEN PASURUAN","persentase_sampah_yang_dikelola":"0.0","periode_update":"2024","satuan":"PERSEN","tahun":"2024"},
      {"id":129,"id_index":7729,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3515,"nama_kabupaten_kota":"KABUPATEN SIDOARJO","persentase_sampah_yang_dikelola":"63.85","periode_update":"2024","satuan":"PERSEN","tahun":"2024"},
      {"id":130,"id_index":7730,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3516,"nama_kabupaten_kota":"KABUPATEN MOJOKERTO","persentase_sampah_yang_dikelola":"28.32","periode_update":"2024","satuan":"PERSEN","tahun":"2024"},
      {"id":131,"id_index":7731,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3517,"nama_kabupaten_kota":"KABUPATEN JOMBANG","persentase_sampah_yang_dikelola":"43.63","periode_update":"2024","satuan":"PERSEN","tahun":"2024"},
      {"id":132,"id_index":7732,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3518,"nama_kabupaten_kota":"KABUPATEN NGANJUK","persentase_sampah_yang_dikelola":"0.0","periode_update":"2024","satuan":"PERSEN","tahun":"2024"},
      {"id":133,"id_index":7733,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3519,"nama_kabupaten_kota":"KABUPATEN MADIUN","persentase_sampah_yang_dikelola":"38.27","periode_update":"2024","satuan":"PERSEN","tahun":"2024"},
      {"id":134,"id_index":7734,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3520,"nama_kabupaten_kota":"KABUPATEN MAGETAN","persentase_sampah_yang_dikelola":"55.01","periode_update":"2024","satuan":"PERSEN","tahun":"2024"},
      {"id":135,"id_index":7735,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3521,"nama_kabupaten_kota":"KABUPATEN NGAWI","persentase_sampah_yang_dikelola":"26.36","periode_update":"2024","satuan":"PERSEN","tahun":"2024"},
      {"id":136,"id_index":7736,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3522,"nama_kabupaten_kota":"KABUPATEN BOJONEGORO","persentase_sampah_yang_dikelola":"0.0","periode_update":"2024","satuan":"PERSEN","tahun":"2024"},
      {"id":137,"id_index":7737,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3523,"nama_kabupaten_kota":"KABUPATEN TUBAN","persentase_sampah_yang_dikelola":"54.86","periode_update":"2024","satuan":"PERSEN","tahun":"2024"},
      {"id":138,"id_index":7738,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3524,"nama_kabupaten_kota":"KABUPATEN LAMONGAN","persentase_sampah_yang_dikelola":"14.84","periode_update":"2024","satuan":"PERSEN","tahun":"2024"},
      {"id":139,"id_index":7739,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3525,"nama_kabupaten_kota":"KABUPATEN GRESIK","persentase_sampah_yang_dikelola":"0.0","periode_update":"2024","satuan":"PERSEN","tahun":"2024"},
      {"id":140,"id_index":7740,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3526,"nama_kabupaten_kota":"KABUPATEN BANGKALAN","persentase_sampah_yang_dikelola":"10.81","periode_update":"2024","satuan":"PERSEN","tahun":"2024"},
      {"id":141,"id_index":7741,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3527,"nama_kabupaten_kota":"KABUPATEN SAMPANG","persentase_sampah_yang_dikelola":"0.0","periode_update":"2024","satuan":"PERSEN","tahun":"2024"},
      {"id":142,"id_index":7742,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3528,"nama_kabupaten_kota":"KABUPATEN PAMEKASAN","persentase_sampah_yang_dikelola":"61.29","periode_update":"2024","satuan":"PERSEN","tahun":"2024"},
      {"id":143,"id_index":7743,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3529,"nama_kabupaten_kota":"KABUPATEN SUMENEP","persentase_sampah_yang_dikelola":"17.84","periode_update":"2024","satuan":"PERSEN","tahun":"2024"},
      {"id":144,"id_index":7744,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3571,"nama_kabupaten_kota":"KOTA KEDIRI","persentase_sampah_yang_dikelola":"0.0","periode_update":"2024","satuan":"PERSEN","tahun":"2024"},
      {"id":145,"id_index":7745,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3572,"nama_kabupaten_kota":"KOTA BLITAR","persentase_sampah_yang_dikelola":"95.86","periode_update":"2024","satuan":"PERSEN","tahun":"2024"},
      {"id":146,"id_index":7746,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3573,"nama_kabupaten_kota":"KOTA MALANG","persentase_sampah_yang_dikelola":"98.33","periode_update":"2024","satuan":"PERSEN","tahun":"2024"},
      {"id":147,"id_index":7747,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3574,"nama_kabupaten_kota":"KOTA PROBOLINGGO","persentase_sampah_yang_dikelola":"16.81","periode_update":"2024","satuan":"PERSEN","tahun":"2024"},
      {"id":148,"id_index":7748,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3575,"nama_kabupaten_kota":"KOTA PASURUAN","persentase_sampah_yang_dikelola":"20.45","periode_update":"2024","satuan":"PERSEN","tahun":"2024"},
      {"id":149,"id_index":7749,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3576,"nama_kabupaten_kota":"KOTA MOJOKERTO","persentase_sampah_yang_dikelola":"0.0","periode_update":"2024","satuan":"PERSEN","tahun":"2024"},
      {"id":150,"id_index":7750,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3577,"nama_kabupaten_kota":"KOTA MADIUN","persentase_sampah_yang_dikelola":"97.52","periode_update":"2024","satuan":"PERSEN","tahun":"2024"},
      {"id":151,"id_index":7751,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3578,"nama_kabupaten_kota":"KOTA SURABAYA","persentase_sampah_yang_dikelola":"98.75","periode_update":"2024","satuan":"PERSEN","tahun":"2024"},
      {"id":152,"id_index":7752,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3579,"nama_kabupaten_kota":"KOTA BATU","persentase_sampah_yang_dikelola":"92.02","periode_update":"2024","satuan":"PERSEN","tahun":"2024"}
    ],
    water: [
      {"id":1,"id_index":11,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3501,"nama_kabupaten_kota":"KABUPATEN PACITAN","indeks_kualitas_air":50.0,"periode_update":"2023","satuan":"INDEKS","tahun":"2023"},
      {"id":2,"id_index":22,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3502,"nama_kabupaten_kota":"KABUPATEN PONOROGO","indeks_kualitas_air":51.72,"periode_update":"2023","satuan":"INDEKS","tahun":"2023"},
      {"id":3,"id_index":33,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3503,"nama_kabupaten_kota":"KABUPATEN TRENGGALEK","indeks_kualitas_air":49.48,"periode_update":"2023","satuan":"INDEKS","tahun":"2023"},
      {"id":4,"id_index":44,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3504,"nama_kabupaten_kota":"KABUPATEN TULUNGAGUNG","indeks_kualitas_air":57.06,"periode_update":"2023","satuan":"INDEKS","tahun":"2023"},
      {"id":5,"id_index":55,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3505,"nama_kabupaten_kota":"KABUPATEN BLITAR","indeks_kualitas_air":59.41,"periode_update":"2023","satuan":"INDEKS","tahun":"2023"},
      {"id":6,"id_index":66,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3506,"nama_kabupaten_kota":"KABUPATEN KEDIRI","indeks_kualitas_air":62.97,"periode_update":"2023","satuan":"INDEKS","tahun":"2023"},
      {"id":7,"id_index":77,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3507,"nama_kabupaten_kota":"KABUPATEN MALANG","indeks_kualitas_air":65.0,"periode_update":"2023","satuan":"INDEKS","tahun":"2023"},
      {"id":8,"id_index":88,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3508,"nama_kabupaten_kota":"KABUPATEN LUMAJANG","indeks_kualitas_air":54.62,"periode_update":"2023","satuan":"INDEKS","tahun":"2023"},
      {"id":9,"id_index":99,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3509,"nama_kabupaten_kota":"KABUPATEN JEMBER","indeks_kualitas_air":56.67,"periode_update":"2023","satuan":"INDEKS","tahun":"2023"},
      {"id":10,"id_index":1010,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3510,"nama_kabupaten_kota":"KABUPATEN BANYUWANGI","indeks_kualitas_air":60.4,"periode_update":"2023","satuan":"INDEKS","tahun":"2023"},
      {"id":11,"id_index":1111,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3511,"nama_kabupaten_kota":"KABUPATEN BONDOWOSO","indeks_kualitas_air":48.46,"periode_update":"2023","satuan":"INDEKS","tahun":"2023"},
      {"id":12,"id_index":1212,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3512,"nama_kabupaten_kota":"KABUPATEN SITUBONDO","indeks_kualitas_air":66.55,"periode_update":"2023","satuan":"INDEKS","tahun":"2023"},
      {"id":13,"id_index":1313,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3513,"nama_kabupaten_kota":"KABUPATEN PROBOLINGGO","indeks_kualitas_air":47.78,"periode_update":"2023","satuan":"INDEKS","tahun":"2023"},
      {"id":14,"id_index":1414,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3514,"nama_kabupaten_kota":"KABUPATEN PASURUAN","indeks_kualitas_air":56.98,"periode_update":"2023","satuan":"INDEKS","tahun":"2023"},
      {"id":15,"id_index":1515,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3515,"nama_kabupaten_kota":"KABUPATEN SIDOARJO","indeks_kualitas_air":54.32,"periode_update":"2023","satuan":"INDEKS","tahun":"2023"},
      {"id":16,"id_index":1616,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3516,"nama_kabupaten_kota":"KABUPATEN MOJOKERTO","indeks_kualitas_air":54.93,"periode_update":"2023","satuan":"INDEKS","tahun":"2023"},
      {"id":17,"id_index":1717,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3517,"nama_kabupaten_kota":"KABUPATEN JOMBANG","indeks_kualitas_air":55.14,"periode_update":"2023","satuan":"INDEKS","tahun":"2023"},
      {"id":18,"id_index":1818,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3518,"nama_kabupaten_kota":"KABUPATEN NGANJUK","indeks_kualitas_air":60.97,"periode_update":"2023","satuan":"INDEKS","tahun":"2023"},
      {"id":19,"id_index":1919,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3519,"nama_kabupaten_kota":"KABUPATEN MADIUN","indeks_kualitas_air":61.92,"periode_update":"2023","satuan":"INDEKS","tahun":"2023"},
      {"id":20,"id_index":2020,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3520,"nama_kabupaten_kota":"KABUPATEN MAGETAN","indeks_kualitas_air":52.86,"periode_update":"2023","satuan":"INDEKS","tahun":"2023"},
      {"id":21,"id_index":2121,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3521,"nama_kabupaten_kota":"KABUPATEN NGAWI","indeks_kualitas_air":52.07,"periode_update":"2023","satuan":"INDEKS","tahun":"2023"},
      {"id":22,"id_index":2222,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3522,"nama_kabupaten_kota":"KABUPATEN BOJONEGORO","indeks_kualitas_air":58.42,"periode_update":"2023","satuan":"INDEKS","tahun":"2023"},
      {"id":23,"id_index":2323,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3523,"nama_kabupaten_kota":"KABUPATEN TUBAN","indeks_kualitas_air":59.76,"periode_update":"2023","satuan":"INDEKS","tahun":"2023"},
      {"id":24,"id_index":2424,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3524,"nama_kabupaten_kota":"KABUPATEN LAMONGAN","indeks_kualitas_air":56.9,"periode_update":"2023","satuan":"INDEKS","tahun":"2023"},
      {"id":25,"id_index":2525,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3525,"nama_kabupaten_kota":"KABUPATEN GRESIK","indeks_kualitas_air":49.38,"periode_update":"2023","satuan":"INDEKS","tahun":"2023"},
      {"id":26,"id_index":2626,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3526,"nama_kabupaten_kota":"KABUPATEN BANGKALAN","indeks_kualitas_air":53.08,"periode_update":"2023","satuan":"INDEKS","tahun":"2023"},
      {"id":27,"id_index":2727,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3527,"nama_kabupaten_kota":"KABUPATEN SAMPANG","indeks_kualitas_air":56.67,"periode_update":"2023","satuan":"INDEKS","tahun":"2023"},
      {"id":28,"id_index":2828,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3528,"nama_kabupaten_kota":"KABUPATEN PAMEKASAN","indeks_kualitas_air":50.0,"periode_update":"2023","satuan":"INDEKS","tahun":"2023"},
      {"id":29,"id_index":2929,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3529,"nama_kabupaten_kota":"KABUPATEN SUMENEP","indeks_kualitas_air":50.0,"periode_update":"2023","satuan":"INDEKS","tahun":"2023"},
      {"id":30,"id_index":3030,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3571,"nama_kabupaten_kota":"KOTA KEDIRI","indeks_kualitas_air":62.86,"periode_update":"2023","satuan":"INDEKS","tahun":"2023"},
      {"id":31,"id_index":3131,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3572,"nama_kabupaten_kota":"KOTA BLITAR","indeks_kualitas_air":67.78,"periode_update":"2023","satuan":"INDEKS","tahun":"2023"},
      {"id":32,"id_index":3232,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3573,"nama_kabupaten_kota":"KOTA MALANG","indeks_kualitas_air":49.44,"periode_update":"2023","satuan":"INDEKS","tahun":"2023"},
      {"id":33,"id_index":3333,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3574,"nama_kabupaten_kota":"KOTA PROBOLINGGO","indeks_kualitas_air":50.0,"periode_update":"2023","satuan":"INDEKS","tahun":"2023"},
      {"id":34,"id_index":3434,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3575,"nama_kabupaten_kota":"KOTA PASURUAN","indeks_kualitas_air":50.0,"periode_update":"2023","satuan":"INDEKS","tahun":"2023"},
      {"id":35,"id_index":3535,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3576,"nama_kabupaten_kota":"KOTA MOJOKERTO","indeks_kualitas_air":52.63,"periode_update":"2023","satuan":"INDEKS","tahun":"2023"},
      {"id":36,"id_index":3636,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3577,"nama_kabupaten_kota":"KOTA MADIUN","indeks_kualitas_air":51.43,"periode_update":"2023","satuan":"INDEKS","tahun":"2023"},
      {"id":37,"id_index":3737,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3578,"nama_kabupaten_kota":"KOTA SURABAYA","indeks_kualitas_air":49.02,"periode_update":"2023","satuan":"INDEKS","tahun":"2023"},
      {"id":38,"id_index":3838,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3579,"nama_kabupaten_kota":"KOTA BATU","indeks_kualitas_air":63.18,"periode_update":"2023","satuan":"INDEKS","tahun":"2023"},
      {"id":39,"id_index":3939,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3501,"nama_kabupaten_kota":"KABUPATEN PACITAN","indeks_kualitas_air":52.5,"periode_update":"2024","satuan":"INDEKS","tahun":"2024"},
      {"id":40,"id_index":4040,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3502,"nama_kabupaten_kota":"KABUPATEN PONOROGO","indeks_kualitas_air":54.14,"periode_update":"2024","satuan":"INDEKS","tahun":"2024"},
      {"id":41,"id_index":4141,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3503,"nama_kabupaten_kota":"KABUPATEN TRENGGALEK","indeks_kualitas_air":55.5,"periode_update":"2024","satuan":"INDEKS","tahun":"2024"},
      {"id":42,"id_index":4242,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3504,"nama_kabupaten_kota":"KABUPATEN TULUNGAGUNG","indeks_kualitas_air":50.0,"periode_update":"2024","satuan":"INDEKS","tahun":"2024"},
      {"id":43,"id_index":4343,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3505,"nama_kabupaten_kota":"KABUPATEN BLITAR","indeks_kualitas_air":53.4,"periode_update":"2024","satuan":"INDEKS","tahun":"2024"},
      {"id":44,"id_index":4444,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3506,"nama_kabupaten_kota":"KABUPATEN KEDIRI","indeks_kualitas_air":62.97,"periode_update":"2024","satuan":"INDEKS","tahun":"2024"},
      {"id":45,"id_index":4545,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3507,"nama_kabupaten_kota":"KABUPATEN MALANG","indeks_kualitas_air":66.62,"periode_update":"2024","satuan":"INDEKS","tahun":"2024"},
      {"id":46,"id_index":4646,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3508,"nama_kabupaten_kota":"KABUPATEN LUMAJANG","indeks_kualitas_air":55.79,"periode_update":"2024","satuan":"INDEKS","tahun":"2024"},
      {"id":47,"id_index":4747,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3509,"nama_kabupaten_kota":"KABUPATEN JEMBER","indeks_kualitas_air":39.66,"periode_update":"2024","satuan":"INDEKS","tahun":"2024"},
      {"id":48,"id_index":4848,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3510,"nama_kabupaten_kota":"KABUPATEN BANYUWANGI","indeks_kualitas_air":60.0,"periode_update":"2024","satuan":"INDEKS","tahun":"2024"},
      {"id":49,"id_index":4949,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3511,"nama_kabupaten_kota":"KABUPATEN BONDOWOSO","indeks_kualitas_air":48.1,"periode_update":"2024","satuan":"INDEKS","tahun":"2024"},
      {"id":50,"id_index":5050,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3512,"nama_kabupaten_kota":"KABUPATEN SITUBONDO","indeks_kualitas_air":54.12,"periode_update":"2024","satuan":"INDEKS","tahun":"2024"},
      {"id":51,"id_index":5151,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3513,"nama_kabupaten_kota":"KABUPATEN PROBOLINGGO","indeks_kualitas_air":36.25,"periode_update":"2024","satuan":"INDEKS","tahun":"2024"},
      {"id":52,"id_index":5252,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3514,"nama_kabupaten_kota":"KABUPATEN PASURUAN","indeks_kualitas_air":59.72,"periode_update":"2024","satuan":"INDEKS","tahun":"2024"},
      {"id":53,"id_index":5353,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3515,"nama_kabupaten_kota":"KABUPATEN SIDOARJO","indeks_kualitas_air":49.71,"periode_update":"2024","satuan":"INDEKS","tahun":"2024"},
      {"id":54,"id_index":5454,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3516,"nama_kabupaten_kota":"KABUPATEN MOJOKERTO","indeks_kualitas_air":51.64,"periode_update":"2024","satuan":"INDEKS","tahun":"2024"},
      {"id":55,"id_index":5555,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3517,"nama_kabupaten_kota":"KABUPATEN JOMBANG","indeks_kualitas_air":54.0,"periode_update":"2024","satuan":"INDEKS","tahun":"2024"},
      {"id":56,"id_index":5656,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3518,"nama_kabupaten_kota":"KABUPATEN NGANJUK","indeks_kualitas_air":56.25,"periode_update":"2024","satuan":"INDEKS","tahun":"2024"},
      {"id":57,"id_index":5757,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3519,"nama_kabupaten_kota":"KABUPATEN MADIUN","indeks_kualitas_air":64.23,"periode_update":"2024","satuan":"INDEKS","tahun":"2024"},
      {"id":58,"id_index":5858,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3520,"nama_kabupaten_kota":"KABUPATEN MAGETAN","indeks_kualitas_air":56.51,"periode_update":"2024","satuan":"INDEKS","tahun":"2024"},
      {"id":59,"id_index":5959,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3521,"nama_kabupaten_kota":"KABUPATEN NGAWI","indeks_kualitas_air":51.38,"periode_update":"2024","satuan":"INDEKS","tahun":"2024"},
      {"id":60,"id_index":6060,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3522,"nama_kabupaten_kota":"KABUPATEN BOJONEGORO","indeks_kualitas_air":58.4,"periode_update":"2024","satuan":"INDEKS","tahun":"2024"},
      {"id":61,"id_index":6161,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3523,"nama_kabupaten_kota":"KABUPATEN TUBAN","indeks_kualitas_air":58.72,"periode_update":"2024","satuan":"INDEKS","tahun":"2024"},
      {"id":62,"id_index":6262,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3524,"nama_kabupaten_kota":"KABUPATEN LAMONGAN","indeks_kualitas_air":57.69,"periode_update":"2024","satuan":"INDEKS","tahun":"2024"},
      {"id":63,"id_index":6363,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3525,"nama_kabupaten_kota":"KABUPATEN GRESIK","indeks_kualitas_air":50.0,"periode_update":"2024","satuan":"INDEKS","tahun":"2024"},
      {"id":64,"id_index":6464,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3526,"nama_kabupaten_kota":"KABUPATEN BANGKALAN","indeks_kualitas_air":64.0,"periode_update":"2024","satuan":"INDEKS","tahun":"2024"},
      {"id":65,"id_index":6565,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3527,"nama_kabupaten_kota":"KABUPATEN SAMPANG","indeks_kualitas_air":61.82,"periode_update":"2024","satuan":"INDEKS","tahun":"2024"},
      {"id":66,"id_index":6666,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3528,"nama_kabupaten_kota":"KABUPATEN PAMEKASAN","indeks_kualitas_air":49.05,"periode_update":"2024","satuan":"INDEKS","tahun":"2024"},
      {"id":67,"id_index":6767,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3529,"nama_kabupaten_kota":"KABUPATEN SUMENEP","indeks_kualitas_air":50.0,"periode_update":"2024","satuan":"INDEKS","tahun":"2024"},
      {"id":68,"id_index":6868,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3571,"nama_kabupaten_kota":"KOTA KEDIRI","indeks_kualitas_air":62.0,"periode_update":"2024","satuan":"INDEKS","tahun":"2024"},
      {"id":69,"id_index":6969,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3572,"nama_kabupaten_kota":"KOTA BLITAR","indeks_kualitas_air":56.11,"periode_update":"2024","satuan":"INDEKS","tahun":"2024"},
      {"id":70,"id_index":7070,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3573,"nama_kabupaten_kota":"KOTA MALANG","indeks_kualitas_air":53.27,"periode_update":"2024","satuan":"INDEKS","tahun":"2024"},
      {"id":71,"id_index":7171,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3574,"nama_kabupaten_kota":"KOTA PROBOLINGGO","indeks_kualitas_air":41.43,"periode_update":"2024","satuan":"INDEKS","tahun":"2024"},
      {"id":72,"id_index":7272,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3575,"nama_kabupaten_kota":"KOTA PASURUAN","indeks_kualitas_air":50.0,"periode_update":"2024","satuan":"INDEKS","tahun":"2024"},
      {"id":73,"id_index":7373,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3576,"nama_kabupaten_kota":"KOTA MOJOKERTO","indeks_kualitas_air":51.58,"periode_update":"2024","satuan":"INDEKS","tahun":"2024"},
      {"id":74,"id_index":7474,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3577,"nama_kabupaten_kota":"KOTA MADIUN","indeks_kualitas_air":52.14,"periode_update":"2024","satuan":"INDEKS","tahun":"2024"},
      {"id":75,"id_index":7575,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3578,"nama_kabupaten_kota":"KOTA SURABAYA","indeks_kualitas_air":49.26,"periode_update":"2024","satuan":"INDEKS","tahun":"2024"},
      {"id":76,"id_index":7676,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3579,"nama_kabupaten_kota":"KOTA BATU","indeks_kualitas_air":65.11,"periode_update":"2024","satuan":"INDEKS","tahun":"2024"},
      {"id":77,"id_index":7677,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3501,"nama_kabupaten_kota":"KABUPATEN PACITAN","indeks_kualitas_air":71.92,"periode_update":"2025","satuan":"INDEKS","tahun":"2025"},
      {"id":78,"id_index":7678,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3502,"nama_kabupaten_kota":"KABUPATEN PONOROGO","indeks_kualitas_air":73.09,"periode_update":"2025","satuan":"INDEKS","tahun":"2025"},
      {"id":79,"id_index":7679,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3503,"nama_kabupaten_kota":"KABUPATEN TRENGGALEK","indeks_kualitas_air":76.3,"periode_update":"2025","satuan":"INDEKS","tahun":"2025"},
      {"id":80,"id_index":7680,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3504,"nama_kabupaten_kota":"KABUPATEN TULUNGAGUNG","indeks_kualitas_air":69.76,"periode_update":"2025","satuan":"INDEKS","tahun":"2025"},
      {"id":81,"id_index":7681,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3505,"nama_kabupaten_kota":"KABUPATEN BLITAR","indeks_kualitas_air":75.09,"periode_update":"2025","satuan":"INDEKS","tahun":"2025"},
      {"id":82,"id_index":7682,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3506,"nama_kabupaten_kota":"KABUPATEN KEDIRI","indeks_kualitas_air":74.21,"periode_update":"2025","satuan":"INDEKS","tahun":"2025"},
      {"id":83,"id_index":7683,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3507,"nama_kabupaten_kota":"KABUPATEN MALANG","indeks_kualitas_air":80.41,"periode_update":"2025","satuan":"INDEKS","tahun":"2025"},
      {"id":84,"id_index":7684,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3508,"nama_kabupaten_kota":"KABUPATEN LUMAJANG","indeks_kualitas_air":75.85,"periode_update":"2025","satuan":"INDEKS","tahun":"2025"},
      {"id":85,"id_index":7685,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3509,"nama_kabupaten_kota":"KABUPATEN JEMBER","indeks_kualitas_air":76.76,"periode_update":"2025","satuan":"INDEKS","tahun":"2025"},
      {"id":86,"id_index":7686,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3510,"nama_kabupaten_kota":"KABUPATEN BANYUWANGI","indeks_kualitas_air":76.83,"periode_update":"2025","satuan":"INDEKS","tahun":"2025"},
      {"id":87,"id_index":7687,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3511,"nama_kabupaten_kota":"KABUPATEN BONDOWOSO","indeks_kualitas_air":76.83,"periode_update":"2025","satuan":"INDEKS","tahun":"2025"},
      {"id":88,"id_index":7688,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3512,"nama_kabupaten_kota":"KABUPATEN SITUBONDO","indeks_kualitas_air":72.11,"periode_update":"2025","satuan":"INDEKS","tahun":"2025"},
      {"id":89,"id_index":7689,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3513,"nama_kabupaten_kota":"KABUPATEN PROBOLINGGO","indeks_kualitas_air":70.38,"periode_update":"2025","satuan":"INDEKS","tahun":"2025"},
      {"id":90,"id_index":7690,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3514,"nama_kabupaten_kota":"KABUPATEN PASURUAN","indeks_kualitas_air":70.78,"periode_update":"2025","satuan":"INDEKS","tahun":"2025"},
      {"id":91,"id_index":7691,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3515,"nama_kabupaten_kota":"KABUPATEN SIDOARJO","indeks_kualitas_air":71.8,"periode_update":"2025","satuan":"INDEKS","tahun":"2025"},
      {"id":92,"id_index":7692,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3516,"nama_kabupaten_kota":"KABUPATEN MOJOKERTO","indeks_kualitas_air":78.48,"periode_update":"2025","satuan":"INDEKS","tahun":"2025"},
      {"id":93,"id_index":7693,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3517,"nama_kabupaten_kota":"KABUPATEN JOMBANG","indeks_kualitas_air":73.98,"periode_update":"2025","satuan":"INDEKS","tahun":"2025"},
      {"id":94,"id_index":7694,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3518,"nama_kabupaten_kota":"KABUPATEN NGANJUK","indeks_kualitas_air":77.51,"periode_update":"2025","satuan":"INDEKS","tahun":"2025"},
      {"id":95,"id_index":7695,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3519,"nama_kabupaten_kota":"KABUPATEN MADIUN","indeks_kualitas_air":74.57,"periode_update":"2025","satuan":"INDEKS","tahun":"2025"},
      {"id":96,"id_index":7696,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3520,"nama_kabupaten_kota":"KABUPATEN MAGETAN","indeks_kualitas_air":79.01,"periode_update":"2025","satuan":"INDEKS","tahun":"2025"},
      {"id":97,"id_index":7697,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3521,"nama_kabupaten_kota":"KABUPATEN NGAWI","indeks_kualitas_air":73.24,"periode_update":"2025","satuan":"INDEKS","tahun":"2025"},
      {"id":98,"id_index":7698,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3522,"nama_kabupaten_kota":"KABUPATEN BOJONEGORO","indeks_kualitas_air":76.77,"periode_update":"2025","satuan":"INDEKS","tahun":"2025"},
      {"id":99,"id_index":7699,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3523,"nama_kabupaten_kota":"KABUPATEN TUBAN","indeks_kualitas_air":75.85,"periode_update":"2025","satuan":"INDEKS","tahun":"2025"},
      {"id":100,"id_index":7700,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3524,"nama_kabupaten_kota":"KABUPATEN LAMONGAN","indeks_kualitas_air":72.84,"periode_update":"2025","satuan":"INDEKS","tahun":"2025"},
      {"id":101,"id_index":7701,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3525,"nama_kabupaten_kota":"KABUPATEN GRESIK","indeks_kualitas_air":67.61,"periode_update":"2025","satuan":"INDEKS","tahun":"2025"},
      {"id":102,"id_index":7702,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3526,"nama_kabupaten_kota":"KABUPATEN BANGKALAN","indeks_kualitas_air":73.7,"periode_update":"2025","satuan":"INDEKS","tahun":"2025"},
      {"id":103,"id_index":7703,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3527,"nama_kabupaten_kota":"KABUPATEN SAMPANG","indeks_kualitas_air":79.72,"periode_update":"2025","satuan":"INDEKS","tahun":"2025"},
      {"id":104,"id_index":7704,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3528,"nama_kabupaten_kota":"KABUPATEN PAMEKASAN","indeks_kualitas_air":65.59,"periode_update":"2025","satuan":"INDEKS","tahun":"2025"},
      {"id":105,"id_index":7705,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3529,"nama_kabupaten_kota":"KABUPATEN SUMENEP","indeks_kualitas_air":71.8,"periode_update":"2025","satuan":"INDEKS","tahun":"2025"},
      {"id":106,"id_index":7706,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3571,"nama_kabupaten_kota":"KOTA KEDIRI","indeks_kualitas_air":68.87,"periode_update":"2025","satuan":"INDEKS","tahun":"2025"},
      {"id":107,"id_index":7707,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3572,"nama_kabupaten_kota":"KOTA BLITAR","indeks_kualitas_air":70.86,"periode_update":"2025","satuan":"INDEKS","tahun":"2025"},
      {"id":108,"id_index":7708,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3573,"nama_kabupaten_kota":"KOTA MALANG","indeks_kualitas_air":71.12,"periode_update":"2025","satuan":"INDEKS","tahun":"2025"},
      {"id":109,"id_index":7709,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3574,"nama_kabupaten_kota":"KOTA PROBOLINGGO","indeks_kualitas_air":69.17,"periode_update":"2025","satuan":"INDEKS","tahun":"2025"},
      {"id":110,"id_index":7710,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3575,"nama_kabupaten_kota":"KOTA PASURUAN","indeks_kualitas_air":63.49,"periode_update":"2025","satuan":"INDEKS","tahun":"2025"},
      {"id":111,"id_index":7711,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3576,"nama_kabupaten_kota":"KOTA MOJOKERTO","indeks_kualitas_air":69.13,"periode_update":"2025","satuan":"INDEKS","tahun":"2025"},
      {"id":112,"id_index":7712,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3577,"nama_kabupaten_kota":"KOTA MADIUN","indeks_kualitas_air":74.2,"periode_update":"2025","satuan":"INDEKS","tahun":"2025"},
      {"id":113,"id_index":7713,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3578,"nama_kabupaten_kota":"KOTA SURABAYA","indeks_kualitas_air":65.41,"periode_update":"2025","satuan":"INDEKS","tahun":"2025"},
      {"id":114,"id_index":7714,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3579,"nama_kabupaten_kota":"KOTA BATU","indeks_kualitas_air":71.6,"periode_update":"2025","satuan":"INDEKS","tahun":"2025"}
    ]
  };

  // Daftar acuan dibuat sekali dari salinan lokal sebelum sinkronisasi apa pun.
  const regions = new Map(raw.water.map(row =>
    [String(row.kode_kabupaten_kota), row.nama_kabupaten_kota]
  ));
  const years = [2023, 2024, 2025];
  const codeOf = value => typeof value === 'string' || Number.isInteger(value) ? String(value) : '';

  function readValue(value, context) {
    if (value === null) return null;
    if (typeof value === 'string') {
      const text = value.trim();
      if (['', '-', 'N/A', 'TIDAK MELAPORKAN DATA'].includes(text)) return null;
      // Hanya sel bernilai angka yang dikonversi. Nol tetap angka, termasuk "0.0".
      if (/^\d+(?:[.,]\d+)?$/.test(text)) value = Number(text.replace(',', '.'));
    }
    if (!Number.isFinite(value) || value < 0 || value > 100) {
      throw new Error(context + ' memuat nilai yang tidak valid.');
    }
    return value;
  }

  function indexRows(list, source, field) {
    if (!Array.isArray(list) || list.length !== 38 * years.length) {
      throw new Error(source.title + ' harus memuat 38 wilayah untuk setiap tahun 2023–2025.');
    }
    const values = new Map();
    for (const row of list) {
      const id = codeOf(row?.kode_kabupaten_kota);
      const year = codeOf(row?.tahun);
      if (!regions.has(id) || regions.get(id) !== row.nama_kabupaten_kota ||
          codeOf(row.kode_provinsi) !== '35' || row.nama_provinsi !== 'JAWA TIMUR' ||
          !years.some(y => String(y) === year) || year !== codeOf(row.periode_update) ||
          row.satuan !== source.unit.toUpperCase()) {
        throw new Error(source.title + ' memuat wilayah, tahun, atau satuan yang tidak sesuai.');
      }
      const key = year + '/' + id;
      const context = source.title + ' (' + key + ')';
      if (values.has(key)) throw new Error(context + ' muncul lebih dari sekali.');
      values.set(key, readValue(row[field], context));
    }
    return values;
  }

  // Urutan kedua respons berbeda. Pasangkan berdasarkan tahun dan kode, bukan nomor baris.
  function build(data) {
    const waste = indexRows(data?.waste, sources.waste, 'persentase_sampah_yang_dikelola');
    const water = indexRows(data?.water, sources.water, 'indeks_kualitas_air');
    const codes = [...regions.keys()].sort();
    if (codes.length !== 38) throw new Error('Acuan wilayah Jawa Timur tidak lengkap.');
    return years.flatMap(year => codes.map(id => {
      const key = year + '/' + id;
      return { id, year, waste: waste.get(key), water: water.get(key) };
    }));
  }

  window.hijau = { raw, sources, build };
})();
