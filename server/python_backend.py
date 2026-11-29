import json
import os
import signal
import sys
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlparse

PYTHON_PORT = int(os.environ.get("PYTHON_PORT", "5001"))


class ReusableThreadingHTTPServer(ThreadingHTTPServer):
    allow_reuse_address = True
    daemon_threads = True


class RequestHandler(BaseHTTPRequestHandler):
    server_version = "CalanderQ-Internal"
    sys_version = ""

    def _send_json(self, status_code: int, payload: dict) -> None:
        body = json.dumps(payload).encode("utf-8")
        self.send_response(status_code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self) -> None:
        path = urlparse(self.path).path.rstrip("/") or "/"
        if path == "/api/python/health":
            self._send_json(
                200,
                {
                    "status": "ok",
                },
            )
            return

        self._send_json(
            404,
            {
                "error": {
                    "message": "Endpoint not found.",
                }
            },
        )

    def do_POST(self) -> None:
        self._send_json(405, {"error": {"message": "Method not allowed."}})

    def do_PUT(self) -> None:
        self._send_json(405, {"error": {"message": "Method not allowed."}})

    def do_DELETE(self) -> None:
        self._send_json(405, {"error": {"message": "Method not allowed."}})

    def log_message(self, format: str, *args) -> None:
        # Keep stdout/stderr quiet unless an actual error occurs
        return


def main() -> None:
    server = ReusableThreadingHTTPServer(("127.0.0.1", PYTHON_PORT), RequestHandler)

    def handle_shutdown(_signum, _frame) -> None:
        sys.exit(0)

    signal.signal(signal.SIGTERM, handle_shutdown)
    signal.signal(signal.SIGINT, handle_shutdown)

    print(f"Python backend listening on http://127.0.0.1:{PYTHON_PORT}", flush=True)
    try:
        server.serve_forever()
    except (KeyboardInterrupt, SystemExit):
        pass
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
