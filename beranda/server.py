"""Server lokal Lab Peta Jatim dan Atlas Jatim. Memerlukan Python 3.7 atau lebih baru."""

import argparse
import os
import shutil
import webbrowser
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import quote, unquote

ROOT = Path(__file__).resolve().parent.parent
APPS = {"Atlas Jatim", "Lab Peta Jatim"}
MAPS = "/Lab%20Peta%20Jatim/maps.html"
TYPES = {
    ".html": "text/html; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".js": "text/javascript; charset=utf-8",
    ".json": "application/json; charset=utf-8",
    ".md": "text/plain; charset=utf-8",
    ".txt": "text/plain; charset=utf-8",
    ".svg": "image/svg+xml",
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".webp": "image/webp",
    ".woff2": "font/woff2",
}


def public_file(path):
    if path == "/" or (path.endswith("/") and path[1:-1] in APPS):
        path += "index.html"
    parts = path[1:].split("/")
    if path != "/index.html" and parts[0] not in APPS | {"beranda"}:
        return None
    if not path.startswith("/") or any(c in path for c in "\\\x00:"):
        return None
    if any(not item or item.startswith(".") for item in parts):
        return None
    file = ROOT.joinpath(*parts)
    # Jangan ikuti tautan simbolik atau tampilkan isi direktori.
    if file.suffix.lower() not in TYPES or not file.is_file() or file.resolve() != file:
        return None
    return file


class DemoServer(ThreadingHTTPServer):
    # Beberapa peserta dapat membuka semua aset dashboard secara bersamaan.
    request_queue_size = 128


class DemoHandler(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def do_GET(self):
        self.serve_file(True)

    def do_HEAD(self):
        self.serve_file(False)

    def serve_file(self, send_body):
        path, separator, query = self.path.partition("?")
        try:
            path = unquote(path, errors="strict")
            if path == "/maps.html" or (path.startswith("/") and path[1:] in APPS):
                target = MAPS if path == "/maps.html" else quote(path) + "/"
                self.send_response(302 if path == "/maps.html" else 301)
                self.send_header("Location", target + separator + query)
                self.send_header("Content-Length", "0")
                self.end_headers()
                return
            file = public_file(path)
            if file is None:
                self.send_error(404)
                return
            stream = file.open("rb")
        except (OSError, RuntimeError, ValueError):
            self.send_error(404)
            return
        with stream:
            self.send_response(200)
            self.send_header("Content-Type", TYPES[file.suffix.lower()])
            self.send_header("Content-Length", str(os.fstat(stream.fileno()).st_size))
            self.send_header("Cache-Control", "no-cache")
            self.send_header("X-Content-Type-Options", "nosniff")
            self.end_headers()
            if send_body:
                try:
                    shutil.copyfileobj(stream, self.wfile)
                except ConnectionError:
                    pass


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--port", type=int, default=8081, help="Port lokal, bawaan 8081")
    parser.add_argument("--no-browser", action="store_true", help="Jalankan tanpa membuka peramban")
    parser.add_argument("--maps", action="store_true", help="Buka langsung halaman Google Maps")
    args = parser.parse_args()
    if not 0 <= args.port <= 65535:
        parser.error("Port harus antara 0 dan 65535.")
    try:
        server = DemoServer(("127.0.0.1", args.port), DemoHandler)
    except OSError as error:
        parser.error(f"Port {args.port} tidak tersedia. Pilih port lain dengan --port. {error}")
    with server:
        entry = MAPS if args.maps else "/"
        address = f"http://127.0.0.1:{server.server_port}{entry}"
        print("Demo Jawa Timur", address, flush=True)
        print("Biarkan jendela ini terbuka. Tekan Ctrl+C untuk berhenti.", flush=True)
        if not args.no_browser:
            try:
                webbrowser.open(address)
            except (OSError, webbrowser.Error):
                print("Buka alamat di atas secara manual.", flush=True)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            print("Server demo berhenti.")


if __name__ == "__main__":
    main()
