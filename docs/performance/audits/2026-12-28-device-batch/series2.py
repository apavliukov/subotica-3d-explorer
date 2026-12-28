"""Interleaved recordings of several builds on Iris. Usage: series.py DEST BUILDS MODE rounds..."""
import fcntl, functools, json, os, sys, threading, time
from http.server import ThreadingHTTPServer
from pathlib import Path
sys.path.insert(0, "scripts/performance")
from benchmark import Handler
from devices import Iris
dest, builds, mode, rounds = Path(sys.argv[1]), Path(sys.argv[2]), sys.argv[3], [int(r) for r in sys.argv[4:]]
dest.mkdir(parents=True, exist_ok=True)
lock = open("build/bench/lock-iris", "w"); fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
device = Iris(os.environ)
ORDER = ["main", "night", "fair", "seasons", "finds", "all"]
def record(name, extra, file):
    path = dest / file
    if path.exists(): return
    for attempt in range(3):
        try:
            before = device.ready()
            with ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Handler, directory=builds / name)) as server:
                threading.Thread(target=server.serve_forever, daemon=True).start()
                query = f"?profile=1&repeat=1&scale={mode}" + extra
                try: device.record(server.server_port, query, path.resolve(), "full")
                finally: server.shutdown()
            entry = {"file": file, "build": name, "query": query, "before": before, "after": device.conditions()}
            assert device.gpu in json.loads(path.read_text())["environment"]["gpu"]
            with (dest / "conditions.jsonl").open("a") as f: f.write(json.dumps(entry) + "\n")
            print(time.strftime("%H:%M:%S"), "ok", file, flush=True); return
        except Exception as e:
            print(time.strftime("%H:%M:%S"), "FAILED", file, repr(e)[:600], flush=True)
            if path.exists(): path.rename(path.with_suffix(f".failed{attempt}"))
            time.sleep(60)
    raise SystemExit("Gave up on " + file)
JOBS = [
    ("main", "&route=features&lights=golden,dusk", "features-main"),
    ("all", "&route=features&lights=golden,dusk", "features-all"),
    ("night", "&route=classic&lights=night&lens=1", "nightlens-night"),
    ("all", "&route=classic&lights=night&lens=1", "nightlens-all"),
    ("all", "&route=features&lights=night&lens=1", "nightfeatures-all"),
]
for i in rounds:
    for name, extra, file in (JOBS if i % 2 else JOBS[::-1]):
        record(name, extra, f"{file}-{i}.json")
