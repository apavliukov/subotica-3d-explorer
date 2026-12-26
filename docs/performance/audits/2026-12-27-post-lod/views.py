import functools
import shutil
import subprocess
import tempfile
import threading
from http.server import ThreadingHTTPServer
from pathlib import Path
from benchmark import Handler, configure

configure()
dest = Path(__file__).resolve().parent
for mode in ("control", "lod"):
    with tempfile.TemporaryDirectory() as tmp:
        shutil.copytree(dest / mode, tmp, dirs_exist_ok=True)
        main, = Path(tmp).glob("assets/index-*.js")
        code = main.read_text()
        water = "update:e=>{r7.value=e}"
        assert code.count(water) == 1
        anchor = "v.info.reset();let k="
        assert code.count(anchor) == 1
        code = code.replace(anchor, "v.info.reset();if(window.refreshShadow){for(const o of b.children)if(o.shadow)o.shadow.needsUpdate=true;window.refreshShadow=false}let k=")
        main.write_text(code.replace(water, "update:e=>{r7.value=6}"))
        profiler, = Path(tmp).glob("assets/profiler-*.js")
        source = profiler.read_text()
        anchor = "u.at(t),{x:"
        assert source.count(anchor) == 1
        profiler.write_text(source.replace(anchor, "(window.pose ?? u.at(t)),{x:"))
        with ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Handler, directory=tmp)) as server:
            threading.Thread(target=server.serve_forever, daemon=True).start()
            try:
                subprocess.run(["node", dest / "views.cjs", f"http://127.0.0.1:{server.server_port}/", dest / mode], check=True)
            finally:
                server.shutdown()
