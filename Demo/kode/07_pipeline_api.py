"""Lampiran teknis 1: ambil dataset Open Data Jatim lewat API, bersihkan, pivot.
Diuji: perulangan halaman 11 & 14 Des 2026 (respons tiruan); pengolahan 14 Des 2026 pada file 01 (cocok 38/38).
Butuh: pandas, requests."""
import json, requests, pandas as pd
API = "https://opendata.jatimprov.go.id/api"
def ambil(slug, periode):
    m = requests.get(f"{API}/datasets/{slug}")
    m = m.json()["data"]
    url = (f"{API}/cleaned-bigdata/auto/"
           f"{m['schema']}/{m['table']}")
    w = json.dumps({"periode_update": [periode]})
    rows, page = [], 1
    while True:
        q = {"page": page, "per_page": 500,
             "where": w}
        r = requests.get(url, params=q).json()
        if not r["data"]: break
        rows += r["data"]; page += 1
    return pd.DataFrame(rows)

def angka(x):
    if isinstance(x, str):
        x = x.strip()
        if x in ("", "-", "N/A"): return None
        if "," in x:  # 130.157,12
            x = x.replace(".", "").replace(",", ".")
    return pd.to_numeric(x, errors="coerce")
slug = ("jumlah-puskesmas-berdasarkan-pelayanan"
        "-rawat-inap-dan-non-rawat-inap")
df = ambil(slug, "2025")
k = df["kategori"].str.split()
df["kategori"] = k.str.join(" ")
df["jumlah"] = df["jumlah"].map(angka)
tbl = df.pivot_table(index="kode_kabupaten_kota",
        columns="kategori", values="jumlah",
        aggfunc="sum")
tbl.to_csv("puskesmas_2025_lebar.csv")
