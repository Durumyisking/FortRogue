import errno
from functools import partial
from http.client import HTTPConnection, HTTPException
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import socket
import webbrowser


ROOT = Path(__file__).resolve().parents[1]
HOST = "127.0.0.1"
PORTS = (*range(8000, 8010), *range(8765, 8775))


class GameServer(ThreadingHTTPServer):
    def server_bind(self):
        if hasattr(socket, "SO_EXCLUSIVEADDRUSE"):
            self.allow_reuse_address = False
            self.socket.setsockopt(socket.SOL_SOCKET, socket.SO_EXCLUSIVEADDRUSE, 1)
        super().server_bind()


def serves_game(port):
    page = (ROOT / "index.html").read_bytes()
    connection = HTTPConnection(HOST, port, timeout=0.5)
    try:
        connection.request("GET", "/index.html")
        response = connection.getresponse()
        return response.status == 200 and response.read(len(page) + 1) == page
    except (OSError, HTTPException):
        return False
    finally:
        connection.close()


def main():
    handler = partial(SimpleHTTPRequestHandler, directory=str(ROOT))
    for port in PORTS:
        url = f"http://localhost:{port}/"
        try:
            server = GameServer((HOST, port), handler)
        except OSError as error:
            if error.errno not in (errno.EADDRINUSE, errno.EACCES):
                raise
            if serves_game(port):
                webbrowser.open(url)
                return
            continue

        with server:
            print(f"FortRogue | {url} | Close this window to stop the game server.", flush=True)
            webbrowser.open(url)
            try:
                server.serve_forever()
            except KeyboardInterrupt:
                pass
            return

    raise SystemExit("FortRogue could not start. No local game port is available.")


if __name__ == "__main__":
    main()
