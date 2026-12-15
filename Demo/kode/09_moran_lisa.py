"""Uji autokorelasi spasial puskesmas per 100.000 penduduk (slide Moran's I).
Diuji 14 Des 2026 (esda 2.5, libpysal 4.8): I = 0,292, p = 0,012; LISA p<0,05:
HH Ponorogo, Trenggalek, Magetan; LL Kab. Malang, Kota Malang, Kota Batu, Blitar, Jombang.
Kota Madiun (HH) berada tepat di batas p ~ 0,05, jadi bisa muncul atau tidak tergantung acakan.
Butuh: geopandas, libpysal, esda. Jalankan dari folder Demo."""
import geopandas as gpd
from libpysal.weights import Queen
from esda.moran import Moran, Moran_Local

hasil = gpd.read_file("06_hasil_join_puskesmas_ringan.geojson")
# Bobot ketetanggaan dihitung dari peta detail (versi ringan bisa kehilangan titik sudut bersama)
detail = gpd.read_file("04_batas_kabkota_jatim.geojson")
detail = detail.set_index("Kode Kabupaten").loc[hasil["Kode Kabupaten"]].reset_index()
w = Queen.from_dataframe(detail, use_index=True)
w.transform = "r"
y = hasil["puskesmas_per_100rb"]
mi = Moran(y, w, permutations=9999)
print(f"Moran's I = {mi.I:.3f}, p = {mi.p_sim:.4f}")
lisa = Moran_Local(y, w, permutations=9999, seed=42)
label = {1: "HH", 2: "LH", 3: "LL", 4: "HL"}
for nama, q, p in zip(hasil["Nama Kabupaten/Kota"], lisa.q, lisa.p_sim):
    if p < 0.05:
        print(label[q], nama, round(p, 3))
