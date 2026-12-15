#!/bin/zsh
# Pada paket lengkap, gunakan server bersama supaya Atlas juga dapat dibuka.
cd "${0:A:h}" || exit 1
if ! command -v python3 >/dev/null 2>&1; then
  echo 'Python 3 belum terpasang. Anda tetap bisa membuka maps.html untuk menggunakan peta lokal.'
  exit 1
fi
if [[ -f "../beranda/server.py" && -f "../Atlas Jatim/index.html" ]]; then
  exec python3 ../beranda/server.py --port 8080 --maps "$@"
fi
exec python3 - <<'PY'
import http.server
import webbrowser

try:
    server = http.server.ThreadingHTTPServer(("127.0.0.1", 8080), http.server.SimpleHTTPRequestHandler)
except OSError as error:
    print("Server lokal belum dapat dijalankan. Periksa apakah port 8080 sudah dipakai.", error)
    raise SystemExit(1)
address = "http://127.0.0.1:8080/maps.html"
with server:
    print("Lab Peta Jatim", address, flush=True)
    print("Biarkan jendela ini terbuka. Tekan Ctrl+C untuk menghentikan server.", flush=True)
    webbrowser.open(address)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("Server lokal berhenti.")
PY
