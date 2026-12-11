import errno
from functools import partial
from http.client import HTTPConnection, HTTPException
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
from pathlib import Path
import socket
import sys
from urllib.parse import parse_qs, urlsplit
import webbrowser


GAME_DIR = Path(__file__).resolve().parent
ROOT = GAME_DIR.parent
HOST = "127.0.0.1"
PORTS = (*range(8000, 8010), *range(8765, 8775))
EDITOR_ENDPOINT = "/__editor/file"

if (GAME_DIR / "editor_data.py").is_file():
    sys.path.insert(0, str(GAME_DIR))
    import editor_data
else:
    editor_data = None


class GameServer(ThreadingHTTPServer):
    def server_bind(self):
        if hasattr(socket, "SO_EXCLUSIVEADDRUSE"):
            self.allow_reuse_address = False
            self.socket.setsockopt(socket.SOL_SOCKET, socket.SO_EXCLUSIVEADDRUSE, 1)
        super().server_bind()


class GameHandler(SimpleHTTPRequestHandler):
    def editor_reply(self, status, value):
        body = json.dumps(value, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def editor_request(self, write=False):
        port = self.server.server_port
        hosts = (f"localhost:{port}", f"{HOST}:{port}")
        host = self.headers.get("Host")
        if host not in hosts or (write and self.headers.get("Origin") != f"http://{host}"):
            self.editor_reply(403, {"error": "forbidden"})
            return
        path = parse_qs(urlsplit(self.path).query).get("path", [None])[0]
        if not write and path is None:
            self.editor_reply(200, {"editor": editor_data is not None})
            return
        if editor_data is None:
            self.editor_reply(503, {"error": "missing game/editor_data.py"})
            return
        try:
            if write:
                if self.headers.get_content_type() != "application/json":
                    self.editor_reply(415, {"error": "content-type"})
                    return
                length = int(self.headers.get("Content-Length", 0))
                if not 0 < length <= editor_data.MAX_REQUEST:
                    self.editor_reply(413, {"error": "size"})
                    return
                payload = json.loads(self.rfile.read(length))
                if not isinstance(payload, dict):
                    raise ValueError("request")
                result = editor_data.save_record(ROOT, path, payload)
            else:
                result = editor_data.snapshot(ROOT, path)
            self.editor_reply(200, result)
        except FileNotFoundError:
            self.editor_reply(404, {"error": "file"})
        except RuntimeError:
            self.editor_reply(409, {"error": "conflict"})
        except (ValueError, KeyError, RecursionError) as error:
            self.editor_reply(400, {"error": "data", "field": str(error)})
        except OSError:
            self.editor_reply(500, {"error": "disk"})

    def do_GET(self):
        if urlsplit(self.path).path == EDITOR_ENDPOINT:
            self.editor_request()
        else:
            super().do_GET()

    def do_PUT(self):
        if urlsplit(self.path).path == EDITOR_ENDPOINT:
            self.editor_request(write=True)
        else:
            self.send_error(404)


def serves_game(port):
    page = (ROOT / "index.html").read_bytes()
    connection = HTTPConnection(HOST, port, timeout=0.5)
    try:
        connection.request("GET", "/index.html")
        response = connection.getresponse()
        if response.status != 200 or response.read(len(page) + 1) != page:
            return False
        connection.request("GET", EDITOR_ENDPOINT)
        response = connection.getresponse()
        return response.status == 200 and json.loads(response.read(128)) == {"editor": editor_data is not None}
    except (OSError, HTTPException, ValueError):
        return False
    finally:
        connection.close()


def main():
    if editor_data is None:
        print("Data editor unavailable. Restore game/editor_data.py to enable it.", flush=True)
    handler = partial(GameHandler, directory=str(ROOT))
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
