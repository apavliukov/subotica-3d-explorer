import functools
import subprocess
import threading
from http.server import ThreadingHTTPServer
from pathlib import Path
from benchmark import Handler, configure

configure()
dest = Path(__file__).resolve().parent
for mode in ("control", "split"):
    with ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Handler, directory=dest / (mode + "-fixed"))) as server:
        threading.Thread(target=server.serve_forever, daemon=True).start()
        try:
            subprocess.run(["node", dest / "views.cjs", f"http://127.0.0.1:{server.server_port}/", dest / mode], check=True)
        finally:
            server.shutdown()
