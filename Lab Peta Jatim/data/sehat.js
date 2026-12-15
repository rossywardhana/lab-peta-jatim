// Jatim Sehat · Open Data Jatim 2025, diperiksa 14 Desember 2026.
// Muat setelah siaga.js agar kedua topik memakai data penduduk yang sama.
(() => {
  'use strict';

  const sources = {
    clinics: {
      "title": "Jumlah puskesmas berdasarkan pelayanan rawat inap dan non rawat inap",
      "producer": "Dinas Kesehatan Provinsi Jawa Timur",
      "year": "2025",
      "unit": "unit",
      "note": "Dua baris per wilayah mencatat puskesmas rawat inap dan nonrawat inap. Jumlah keduanya dibandingkan dengan penduduk semester II 2025 dan luas wilayah dari Satu Peta 2023. Rasio mengukur ketersediaan, tanpa memperhitungkan jarak atau kapasitas.",
      "meta": "https://opendata.jatimprov.go.id/api/datasets/jumlah-puskesmas-berdasarkan-pelayanan-rawat-inap-dan-non-rawat-inap",
      "url": "https://opendata.jatimprov.go.id/api/cleaned-bigdata/auto/dinas_kesehatan_provinsi_jawa_timur/jmlh_psksms_brdsrkn_plynn_rwt_np_dn_nn_rwt_np?page=1&per_page=500&where=%7B%22periode_update%22%3A%5B%222025%22%5D%7D"
    },
    population: window.siaga.sources.population,
  };

  // Seluruh kolom pada berkas 01 cocok dengan API, termasuk kategori dan satuan.
  const raw = {
    clinics: [
      {"id":267,"id_index":532267,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3501,"nama_kabupaten_kota":"KABUPATEN PACITAN","periode_update":"2025","kategori":"PELAYANAN NON RAWAT INAP","jumlah":9,"satuan":"UNIT","tahun":2025},
      {"id":267,"id_index":532268,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3501,"nama_kabupaten_kota":"KABUPATEN PACITAN","periode_update":"2025","kategori":"PELAYANAN RAWAT INAP","jumlah":15,"satuan":"UNIT","tahun":2025},
      {"id":268,"id_index":532269,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3502,"nama_kabupaten_kota":"KABUPATEN PONOROGO","periode_update":"2025","kategori":"PELAYANAN NON RAWAT INAP","jumlah":13,"satuan":"UNIT","tahun":2025},
      {"id":268,"id_index":532270,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3502,"nama_kabupaten_kota":"KABUPATEN PONOROGO","periode_update":"2025","kategori":"PELAYANAN RAWAT INAP","jumlah":19,"satuan":"UNIT","tahun":2025},
      {"id":269,"id_index":532271,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3503,"nama_kabupaten_kota":"KABUPATEN TRENGGALEK","periode_update":"2025","kategori":"PELAYANAN NON RAWAT INAP","jumlah":3,"satuan":"UNIT","tahun":2025},
      {"id":269,"id_index":532272,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3503,"nama_kabupaten_kota":"KABUPATEN TRENGGALEK","periode_update":"2025","kategori":"PELAYANAN RAWAT INAP","jumlah":19,"satuan":"UNIT","tahun":2025},
      {"id":270,"id_index":532273,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3504,"nama_kabupaten_kota":"KABUPATEN TULUNGAGUNG","periode_update":"2025","kategori":"PELAYANAN NON RAWAT INAP","jumlah":15,"satuan":"UNIT","tahun":2025},
      {"id":270,"id_index":532274,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3504,"nama_kabupaten_kota":"KABUPATEN TULUNGAGUNG","periode_update":"2025","kategori":"PELAYANAN RAWAT INAP","jumlah":17,"satuan":"UNIT","tahun":2025},
      {"id":271,"id_index":532275,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3505,"nama_kabupaten_kota":"KABUPATEN BLITAR","periode_update":"2025","kategori":"PELAYANAN NON RAWAT INAP","jumlah":9,"satuan":"UNIT","tahun":2025},
      {"id":271,"id_index":532276,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3505,"nama_kabupaten_kota":"KABUPATEN BLITAR","periode_update":"2025","kategori":"PELAYANAN RAWAT INAP","jumlah":16,"satuan":"UNIT","tahun":2025},
      {"id":272,"id_index":532277,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3506,"nama_kabupaten_kota":"KABUPATEN KEDIRI","periode_update":"2025","kategori":"PELAYANAN NON RAWAT INAP","jumlah":29,"satuan":"UNIT","tahun":2025},
      {"id":272,"id_index":532278,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3506,"nama_kabupaten_kota":"KABUPATEN KEDIRI","periode_update":"2025","kategori":"PELAYANAN RAWAT INAP","jumlah":8,"satuan":"UNIT","tahun":2025},
      {"id":273,"id_index":532279,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3507,"nama_kabupaten_kota":"KABUPATEN MALANG","periode_update":"2025","kategori":"PELAYANAN NON RAWAT INAP","jumlah":0,"satuan":"UNIT","tahun":2025},
      {"id":273,"id_index":532280,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3507,"nama_kabupaten_kota":"KABUPATEN MALANG","periode_update":"2025","kategori":"PELAYANAN RAWAT INAP","jumlah":39,"satuan":"UNIT","tahun":2025},
      {"id":274,"id_index":532281,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3508,"nama_kabupaten_kota":"KABUPATEN LUMAJANG","periode_update":"2025","kategori":"PELAYANAN NON RAWAT INAP","jumlah":0,"satuan":"UNIT","tahun":2025},
      {"id":274,"id_index":532282,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3508,"nama_kabupaten_kota":"KABUPATEN LUMAJANG","periode_update":"2025","kategori":"PELAYANAN RAWAT INAP","jumlah":25,"satuan":"UNIT","tahun":2025},
      {"id":275,"id_index":532283,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3509,"nama_kabupaten_kota":"KABUPATEN JEMBER","periode_update":"2025","kategori":"PELAYANAN NON RAWAT INAP","jumlah":4,"satuan":"UNIT","tahun":2025},
      {"id":275,"id_index":532284,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3509,"nama_kabupaten_kota":"KABUPATEN JEMBER","periode_update":"2025","kategori":"PELAYANAN RAWAT INAP","jumlah":46,"satuan":"UNIT","tahun":2025},
      {"id":276,"id_index":532285,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3510,"nama_kabupaten_kota":"KABUPATEN BANYUWANGI","periode_update":"2025","kategori":"PELAYANAN NON RAWAT INAP","jumlah":27,"satuan":"UNIT","tahun":2025},
      {"id":276,"id_index":532286,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3510,"nama_kabupaten_kota":"KABUPATEN BANYUWANGI","periode_update":"2025","kategori":"PELAYANAN RAWAT INAP","jumlah":18,"satuan":"UNIT","tahun":2025},
      {"id":277,"id_index":532287,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3511,"nama_kabupaten_kota":"KABUPATEN BONDOWOSO","periode_update":"2025","kategori":"PELAYANAN NON RAWAT INAP","jumlah":0,"satuan":"UNIT","tahun":2025},
      {"id":277,"id_index":532288,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3511,"nama_kabupaten_kota":"KABUPATEN BONDOWOSO","periode_update":"2025","kategori":"PELAYANAN RAWAT INAP","jumlah":25,"satuan":"UNIT","tahun":2025},
      {"id":278,"id_index":532289,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3512,"nama_kabupaten_kota":"KABUPATEN SITUBONDO","periode_update":"2025","kategori":"PELAYANAN NON RAWAT INAP","jumlah":3,"satuan":"UNIT","tahun":2025},
      {"id":278,"id_index":532290,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3512,"nama_kabupaten_kota":"KABUPATEN SITUBONDO","periode_update":"2025","kategori":"PELAYANAN RAWAT INAP","jumlah":17,"satuan":"UNIT","tahun":2025},
      {"id":279,"id_index":532291,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3513,"nama_kabupaten_kota":"KABUPATEN PROBOLINGGO","periode_update":"2025","kategori":"PELAYANAN NON RAWAT INAP","jumlah":13,"satuan":"UNIT","tahun":2025},
      {"id":279,"id_index":532292,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3513,"nama_kabupaten_kota":"KABUPATEN PROBOLINGGO","periode_update":"2025","kategori":"PELAYANAN RAWAT INAP","jumlah":20,"satuan":"UNIT","tahun":2025},
      {"id":280,"id_index":532293,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3514,"nama_kabupaten_kota":"KABUPATEN PASURUAN","periode_update":"2025","kategori":"PELAYANAN NON RAWAT INAP","jumlah":16,"satuan":"UNIT","tahun":2025},
      {"id":280,"id_index":532294,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3514,"nama_kabupaten_kota":"KABUPATEN PASURUAN","periode_update":"2025","kategori":"PELAYANAN RAWAT INAP","jumlah":17,"satuan":"UNIT","tahun":2025},
      {"id":281,"id_index":532295,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3515,"nama_kabupaten_kota":"KABUPATEN SIDOARJO","periode_update":"2025","kategori":"PELAYANAN NON RAWAT INAP","jumlah":17,"satuan":"UNIT","tahun":2025},
      {"id":281,"id_index":532296,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3515,"nama_kabupaten_kota":"KABUPATEN SIDOARJO","periode_update":"2025","kategori":"PELAYANAN RAWAT INAP","jumlah":14,"satuan":"UNIT","tahun":2025},
      {"id":282,"id_index":532297,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3516,"nama_kabupaten_kota":"KABUPATEN MOJOKERTO","periode_update":"2025","kategori":"PELAYANAN NON RAWAT INAP","jumlah":10,"satuan":"UNIT","tahun":2025},
      {"id":282,"id_index":532298,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3516,"nama_kabupaten_kota":"KABUPATEN MOJOKERTO","periode_update":"2025","kategori":"PELAYANAN RAWAT INAP","jumlah":17,"satuan":"UNIT","tahun":2025},
      {"id":283,"id_index":532299,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3517,"nama_kabupaten_kota":"KABUPATEN JOMBANG","periode_update":"2025","kategori":"PELAYANAN NON RAWAT INAP","jumlah":14,"satuan":"UNIT","tahun":2025},
      {"id":283,"id_index":532300,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3517,"nama_kabupaten_kota":"KABUPATEN JOMBANG","periode_update":"2025","kategori":"PELAYANAN RAWAT INAP","jumlah":20,"satuan":"UNIT","tahun":2025},
      {"id":284,"id_index":532301,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3518,"nama_kabupaten_kota":"KABUPATEN NGANJUK","periode_update":"2025","kategori":"PELAYANAN NON RAWAT INAP","jumlah":6,"satuan":"UNIT","tahun":2025},
      {"id":284,"id_index":532302,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3518,"nama_kabupaten_kota":"KABUPATEN NGANJUK","periode_update":"2025","kategori":"PELAYANAN RAWAT INAP","jumlah":14,"satuan":"UNIT","tahun":2025},
      {"id":285,"id_index":532303,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3519,"nama_kabupaten_kota":"KABUPATEN MADIUN","periode_update":"2025","kategori":"PELAYANAN NON RAWAT INAP","jumlah":16,"satuan":"UNIT","tahun":2025},
      {"id":285,"id_index":532304,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3519,"nama_kabupaten_kota":"KABUPATEN MADIUN","periode_update":"2025","kategori":"PELAYANAN RAWAT INAP","jumlah":10,"satuan":"UNIT","tahun":2025},
      {"id":286,"id_index":532305,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3520,"nama_kabupaten_kota":"KABUPATEN MAGETAN","periode_update":"2025","kategori":"PELAYANAN NON RAWAT INAP","jumlah":3,"satuan":"UNIT","tahun":2025},
      {"id":286,"id_index":532306,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3520,"nama_kabupaten_kota":"KABUPATEN MAGETAN","periode_update":"2025","kategori":"PELAYANAN RAWAT INAP","jumlah":19,"satuan":"UNIT","tahun":2025},
      {"id":287,"id_index":532307,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3521,"nama_kabupaten_kota":"KABUPATEN NGAWI","periode_update":"2025","kategori":"PELAYANAN NON RAWAT INAP","jumlah":3,"satuan":"UNIT","tahun":2025},
      {"id":287,"id_index":532308,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3521,"nama_kabupaten_kota":"KABUPATEN NGAWI","periode_update":"2025","kategori":"PELAYANAN RAWAT INAP","jumlah":21,"satuan":"UNIT","tahun":2025},
      {"id":288,"id_index":532309,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3522,"nama_kabupaten_kota":"KABUPATEN BOJONEGORO","periode_update":"2025","kategori":"PELAYANAN NON RAWAT INAP","jumlah":9,"satuan":"UNIT","tahun":2025},
      {"id":288,"id_index":532310,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3522,"nama_kabupaten_kota":"KABUPATEN BOJONEGORO","periode_update":"2025","kategori":"PELAYANAN RAWAT INAP","jumlah":26,"satuan":"UNIT","tahun":2025},
      {"id":289,"id_index":532311,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3523,"nama_kabupaten_kota":"KABUPATEN TUBAN","periode_update":"2025","kategori":"PELAYANAN NON RAWAT INAP","jumlah":25,"satuan":"UNIT","tahun":2025},
      {"id":289,"id_index":532312,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3523,"nama_kabupaten_kota":"KABUPATEN TUBAN","periode_update":"2025","kategori":"PELAYANAN RAWAT INAP","jumlah":8,"satuan":"UNIT","tahun":2025},
      {"id":290,"id_index":532313,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3524,"nama_kabupaten_kota":"KABUPATEN LAMONGAN","periode_update":"2025","kategori":"PELAYANAN NON RAWAT INAP","jumlah":1,"satuan":"UNIT","tahun":2025},
      {"id":290,"id_index":532314,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3524,"nama_kabupaten_kota":"KABUPATEN LAMONGAN","periode_update":"2025","kategori":"PELAYANAN RAWAT INAP","jumlah":31,"satuan":"UNIT","tahun":2025},
      {"id":291,"id_index":532315,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3525,"nama_kabupaten_kota":"KABUPATEN GRESIK","periode_update":"2025","kategori":"PELAYANAN NON RAWAT INAP","jumlah":16,"satuan":"UNIT","tahun":2025},
      {"id":291,"id_index":532316,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3525,"nama_kabupaten_kota":"KABUPATEN GRESIK","periode_update":"2025","kategori":"PELAYANAN RAWAT INAP","jumlah":16,"satuan":"UNIT","tahun":2025},
      {"id":292,"id_index":532317,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3526,"nama_kabupaten_kota":"KABUPATEN BANGKALAN","periode_update":"2025","kategori":"PELAYANAN NON RAWAT INAP","jumlah":1,"satuan":"UNIT","tahun":2025},
      {"id":292,"id_index":532318,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3526,"nama_kabupaten_kota":"KABUPATEN BANGKALAN","periode_update":"2025","kategori":"PELAYANAN RAWAT INAP","jumlah":21,"satuan":"UNIT","tahun":2025},
      {"id":293,"id_index":532319,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3527,"nama_kabupaten_kota":"KABUPATEN SAMPANG","periode_update":"2025","kategori":"PELAYANAN NON RAWAT INAP","jumlah":1,"satuan":"UNIT","tahun":2025},
      {"id":293,"id_index":532320,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3527,"nama_kabupaten_kota":"KABUPATEN SAMPANG","periode_update":"2025","kategori":"PELAYANAN RAWAT INAP","jumlah":21,"satuan":"UNIT","tahun":2025},
      {"id":294,"id_index":532321,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3528,"nama_kabupaten_kota":"KABUPATEN PAMEKASAN","periode_update":"2025","kategori":"PELAYANAN NON RAWAT INAP","jumlah":0,"satuan":"UNIT","tahun":2025},
      {"id":294,"id_index":532322,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3528,"nama_kabupaten_kota":"KABUPATEN PAMEKASAN","periode_update":"2025","kategori":"PELAYANAN RAWAT INAP","jumlah":21,"satuan":"UNIT","tahun":2025},
      {"id":295,"id_index":532323,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3529,"nama_kabupaten_kota":"KABUPATEN SUMENEP","periode_update":"2025","kategori":"PELAYANAN NON RAWAT INAP","jumlah":0,"satuan":"UNIT","tahun":2025},
      {"id":295,"id_index":532324,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3529,"nama_kabupaten_kota":"KABUPATEN SUMENEP","periode_update":"2025","kategori":"PELAYANAN RAWAT INAP","jumlah":31,"satuan":"UNIT","tahun":2025},
      {"id":296,"id_index":532325,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3571,"nama_kabupaten_kota":"KOTA KEDIRI","periode_update":"2025","kategori":"PELAYANAN NON RAWAT INAP","jumlah":6,"satuan":"UNIT","tahun":2025},
      {"id":296,"id_index":532326,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3571,"nama_kabupaten_kota":"KOTA KEDIRI","periode_update":"2025","kategori":"PELAYANAN RAWAT INAP","jumlah":3,"satuan":"UNIT","tahun":2025},
      {"id":297,"id_index":532327,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3572,"nama_kabupaten_kota":"KOTA BLITAR","periode_update":"2025","kategori":"PELAYANAN NON RAWAT INAP","jumlah":3,"satuan":"UNIT","tahun":2025},
      {"id":297,"id_index":532328,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3572,"nama_kabupaten_kota":"KOTA BLITAR","periode_update":"2025","kategori":"PELAYANAN RAWAT INAP","jumlah":0,"satuan":"UNIT","tahun":2025},
      {"id":298,"id_index":532329,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3573,"nama_kabupaten_kota":"KOTA MALANG","periode_update":"2025","kategori":"PELAYANAN NON RAWAT INAP","jumlah":16,"satuan":"UNIT","tahun":2025},
      {"id":298,"id_index":532330,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3573,"nama_kabupaten_kota":"KOTA MALANG","periode_update":"2025","kategori":"PELAYANAN RAWAT INAP","jumlah":0,"satuan":"UNIT","tahun":2025},
      {"id":299,"id_index":532331,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3574,"nama_kabupaten_kota":"KOTA PROBOLINGGO","periode_update":"2025","kategori":"PELAYANAN NON RAWAT INAP","jumlah":4,"satuan":"UNIT","tahun":2025},
      {"id":299,"id_index":532332,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3574,"nama_kabupaten_kota":"KOTA PROBOLINGGO","periode_update":"2025","kategori":"PELAYANAN RAWAT INAP","jumlah":2,"satuan":"UNIT","tahun":2025},
      {"id":300,"id_index":532333,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3575,"nama_kabupaten_kota":"KOTA PASURUAN","periode_update":"2025","kategori":"PELAYANAN NON RAWAT INAP","jumlah":8,"satuan":"UNIT","tahun":2025},
      {"id":300,"id_index":532334,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3575,"nama_kabupaten_kota":"KOTA PASURUAN","periode_update":"2025","kategori":"PELAYANAN RAWAT INAP","jumlah":0,"satuan":"UNIT","tahun":2025},
      {"id":301,"id_index":532335,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3576,"nama_kabupaten_kota":"KOTA MOJOKERTO","periode_update":"2025","kategori":"PELAYANAN NON RAWAT INAP","jumlah":6,"satuan":"UNIT","tahun":2025},
      {"id":301,"id_index":532336,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3576,"nama_kabupaten_kota":"KOTA MOJOKERTO","periode_update":"2025","kategori":"PELAYANAN RAWAT INAP","jumlah":0,"satuan":"UNIT","tahun":2025},
      {"id":302,"id_index":532337,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3577,"nama_kabupaten_kota":"KOTA MADIUN","periode_update":"2025","kategori":"PELAYANAN NON RAWAT INAP","jumlah":6,"satuan":"UNIT","tahun":2025},
      {"id":302,"id_index":532338,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3577,"nama_kabupaten_kota":"KOTA MADIUN","periode_update":"2025","kategori":"PELAYANAN RAWAT INAP","jumlah":0,"satuan":"UNIT","tahun":2025},
      {"id":303,"id_index":532339,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3578,"nama_kabupaten_kota":"KOTA SURABAYA","periode_update":"2025","kategori":"PELAYANAN NON RAWAT INAP","jumlah":40,"satuan":"UNIT","tahun":2025},
      {"id":303,"id_index":532340,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3578,"nama_kabupaten_kota":"KOTA SURABAYA","periode_update":"2025","kategori":"PELAYANAN RAWAT INAP","jumlah":23,"satuan":"UNIT","tahun":2025},
      {"id":304,"id_index":532341,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3579,"nama_kabupaten_kota":"KOTA BATU","periode_update":"2025","kategori":"PELAYANAN NON RAWAT INAP","jumlah":2,"satuan":"UNIT","tahun":2025},
      {"id":304,"id_index":532342,"kode_provinsi":35,"nama_provinsi":"JAWA TIMUR","kode_kabupaten_kota":3579,"nama_kabupaten_kota":"KOTA BATU","periode_update":"2025","kategori":"PELAYANAN RAWAT INAP","jumlah":3,"satuan":"UNIT","tahun":2025},
    ],
    population: window.siaga.raw.population,
  };

  // Kode, luas (km²) dan rasio dari tabel 03. Klaster mengikuti slide Moran
  // dan Demo/kode/09_moran_lisa.py. Angka LISA tidak dihitung ulang di peramban.
  const reference = [
    ["3501",1433.6,4.07,"NS"],
    ["3502",1418.6,3.26,"HH"],
    ["3503",1249.2,2.92,"HH"],
    ["3504",1144.5,2.8,"NS"],
    ["3505",1745.2,1.97,"LL"],
    ["3506",1523.6,2.18,"NS"],
    ["3507",3473.4,1.4,"LL"],
    ["3508",1797.1,2.22,"NS"],
    ["3509",3313.5,1.9,"NS"],
    ["3510",3592.9,2.48,"NS"],
    ["3511",1555,3.13,"NS"],
    ["3512",1653.7,2.86,"NS"],
    ["3513",1724.5,2.71,"NS"],
    ["3514",1493.3,1.95,"NS"],
    ["3515",724,1.51,"NS"],
    ["3516",984.6,2.32,"NS"],
    ["3517",1109.8,2.46,"LL"],
    ["3518",1289.1,1.73,"NS"],
    ["3519",1113.6,3.52,"NS"],
    ["3520",706.4,3.17,"HH"],
    ["3521",1395.8,2.63,"NS"],
    ["3522",2312.6,2.55,"NS"],
    ["3523",1973.5,2.58,"NS"],
    ["3524",1752.7,2.33,"NS"],
    ["3525",1256.4,2.38,"NS"],
    ["3526",1301,2.11,"NS"],
    ["3527",1228.3,2.06,"NS"],
    ["3528",795.2,2.28,"NS"],
    ["3529",2084,2.69,"NS"],
    ["3571",67.2,2.98,"NS"],
    ["3572",33.2,1.85,"NS"],
    ["3573",111.1,1.79,"LL"],
    ["3574",54.7,2.45,"NS"],
    ["3575",39,3.74,"NS"],
    ["3576",20.2,4.21,"NS"],
    ["3577",36.1,2.99,"NS"],
    ["3578",335.9,2.1,"NS"],
    ["3579",194.2,2.2,"LL"],
  ];
  const ratios = new Map(reference.map(([id, , ratio]) => [id, ratio]));
  const names = new Map(raw.population.map(r => [r.kode_kabupaten_kota, r.nama_kabupaten_kota]));

  function lisaMatches(rows) {
    return Array.isArray(rows) && rows.length === 38 &&
      new Set(rows.map(r => r?.id)).size === 38 &&
      rows.every(r => ratios.has(r?.id) && ratios.get(r.id) === r.per100k);
  }

  function pivot(data, key, categories) {
    const source = sources[key];
    const records = data?.[key];
    if (!Array.isArray(records) || records.length !== 76)
      throw new Error(source.title + ' memerlukan 76 baris.');
    const groups = new Map();
    const indices = new Set();
    for (const r of records) {
      const code = r?.kode_kabupaten_kota;
      // Sumber penduduk memakai dua spasi di antara kedua kata LAKI.
      const category = typeof r?.kategori === 'string' ? r.kategori.trim().replace(/\s+/g, ' ') : '';
      const index = categories.indexOf(category);
      if (index < 0 || !names.has(code) || names.get(code) !== r.nama_kabupaten_kota ||
          r.kode_provinsi !== 35 || r.nama_provinsi !== 'JAWA TIMUR' ||
          r.tahun !== 2025 || r.periode_update !== source.year || r.satuan !== source.unit.toUpperCase() ||
          ![r.jumlah, r.id_index, r.id].every(v => Number.isSafeInteger(v) && v >= 0))
        throw new Error('Periksa wilayah, periode, kategori, satuan, dan nilai pada tabel ' + source.title + '.');
      const id = String(code);
      if (!groups.has(id)) groups.set(id, []);
      const pair = groups.get(id);
      if (indices.has(r.id_index) || pair[index] !== undefined)
        throw new Error('Nomor baris atau kategori ganda untuk wilayah ' + id + '.');
      indices.add(r.id_index);
      pair[index] = r.jumlah;
    }
    if (groups.size !== 38) throw new Error('Cakupan wilayah tidak lengkap.');
    return groups;
  }

  // Ikuti tabel 03 untuk angka tepat di tengah. Contoh Pacitan 24.586,5 menjadi 24.586.
  function roundEven(n) {
    const lower = Math.floor(n);
    return n - lower === 0.5 && lower % 2 === 0 ? lower : Math.round(n);
  }

  function build(data = raw) {
    const units = pivot(data, 'clinics', ['PELAYANAN RAWAT INAP', 'PELAYANAN NON RAWAT INAP']);
    const residents = pivot(data, 'population', ['JUMLAH PENDUDUK LAKI LAKI', 'JUMLAH PENDUDUK PEREMPUAN']);
    const rows = reference.map(([id, area, , cluster]) => {
      const [inpatient, outpatient] = units.get(id);
      const [male, female] = residents.get(id);
      const clinics = inpatient + outpatient;
      const population = male + female;
      if (!Number.isSafeInteger(clinics) || !Number.isSafeInteger(population) || !population || !clinics)
        throw new Error('Periksa penyebut rasio pada wilayah ' + id + '.');
      return {
        id, clinics, inpatient, outpatient, population, area,
        per100k: Math.round(10000000 * clinics / population) / 100,
        perArea: Math.round(10000 * clinics / area) / 10,
        perClinic: roundEven(population / clinics),
        cluster,
      };
    });
    // Nilai lokal dipengaruhi tetangga. Satu perubahan menonaktifkan seluruh hasil lama.
    if (!lisaMatches(rows)) rows.forEach(r => { r.cluster = null; });
    return rows;
  }

  window.sehat = { raw, sources, build, lisaMatches };
})();
