"""Small local web server to send the dashboard to an iPad over Wi-Fi.

Optional: the dashboard is normally served by GitHub Pages. Use this only
when testing changes locally, or if GitHub Pages cannot be opened.

Usage:  python serve.py
Then open the printed address in Safari on the iPad. Press Ctrl+C to stop.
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
        ".js": "application/javascript; charset=utf-8",
        ".css": "text/css; charset=utf-8",
        ".webmanifest": "application/manifest+json",
    })

    def end_headers(self):
        # The manifest must always be re-checked so updates reach the iPad.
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
        print("  Dashboard ready. Open this address in Safari on the iPad:")
        print()
        print("      http://%s:%d/" % (lan_ip(), PORT))
        print()
        print("  (The computer and the iPad must be on the same Wi-Fi network.)")
        print("  Press Ctrl+C to stop.")
        print()
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            pass
