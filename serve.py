"""Pelayan web kecil untuk menghantar dashboard ke iPad melalui Wi-Fi.

Cara guna (Windows):  python serve.py
Kemudian buka alamat yang dipaparkan dalam Safari pada iPad.
Tekan Ctrl+C untuk berhenti.
"""
import http.server
import os
import socket
import socketserver

PORT = 8080


class Handler(http.server.SimpleHTTPRequestHandler):
    extensions_map = dict(http.server.SimpleHTTPRequestHandler.extensions_map)
    extensions_map.update({
        ".appcache": "text/cache-manifest",
        ".html": "text/html; charset=utf-8",
    })

    def end_headers(self):
        # Manifest mesti sentiasa disemak semula supaya kemas kini sampai ke iPad.
        if self.path.endswith(".appcache"):
            self.send_header("Cache-Control", "no-cache")
        super().end_headers()


def lan_ip():
    s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    try:
        s.connect(("10.255.255.255", 1))
        return s.getsockname()[0]
    except OSError:
        return "127.0.0.1"
    finally:
        s.close()


if __name__ == "__main__":
    os.chdir(os.path.dirname(os.path.abspath(__file__)))
    socketserver.TCPServer.allow_reuse_address = True
    with socketserver.TCPServer(("0.0.0.0", PORT), Handler) as httpd:
        print()
        print("  Dashboard sedia. Buka alamat ini dalam Safari pada iPad:")
        print()
        print("      http://%s:%d/" % (lan_ip(), PORT))
        print()
        print("  (PC dan iPad mesti guna Wi-Fi/rangkaian yang sama.)")
        print("  Tekan Ctrl+C untuk berhenti.")
        print()
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            pass
