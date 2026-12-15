"""Lampiran teknis 2: unduh batas kab/kota Jatim dari geoserver Satu Peta lewat WFS per halaman.
Diuji 14 Des 2026: 38 fitur, +-4 detik, EPSG:4326. Butuh: requests, geopandas."""
import requests, geopandas as gpd
WFS = "https://geoserver.jatimprov.go.id/geoserver/diskominfo/ows"
LAYER = "diskominfo:view_administrasi_ar_kabkot_jatim"
fitur, start = [], 0
while True:
    q = {"service": "WFS", "version": "2.0.0", "request": "GetFeature", "typeNames": LAYER,
         "count": 10, "startIndex": start, "sortBy": "ID", "outputFormat": "application/json"}
    f = requests.get(WFS, params=q).json()["features"]
    if not f:
        break
    fitur += f
    start += len(f)
peta = gpd.GeoDataFrame.from_features(fitur, crs=4326)
peta["geometry"] = peta.force_2d()   # buang nilai z
peta.to_file("batas_kabkota.geojson")
