"""Resolution stall, PR 30: 7fa6d5d (change) against ece9370 (control). stall11.py iris DEST BUILDS: forced steps twice, then unpatched builds"""
import fcntl, functools, json, os, sys, threading, time
from http.server import ThreadingHTTPServer
from pathlib import Path
sys.path.insert(0, "scripts/performance")
import devices
sys.path.append(str(Path(__file__).parent))
from phone_tidy import tidy
from benchmark import Handler
kind, dest, builds = sys.argv[1], Path(sys.argv[2]), Path(sys.argv[3])
dest.mkdir(parents=True, exist_ok=True)
lock = open(f"build/bench/lock-{kind}", "w"); fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
device = devices.open_device({**os.environ, "DEVICE": kind})
screen = "full" if kind == "iris" else "window"
WALK, SWITCH = devices.DRIVER, str(Path(__file__).with_name("switch3.mjs"))
def record(name, query, file, driver=WALK, view=screen):
    path = dest / file
    if path.exists(): return
    for attempt in range(3):
        try:
            before = device.ready(); devices.DRIVER = driver
            with ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Handler, directory=builds / name)) as server:
                threading.Thread(target=server.serve_forever, daemon=True).start()
                try: device.record(server.server_port, query, path.resolve(), view)
                finally: server.shutdown()
            data = json.loads(path.read_text())
            assert device.gpu in data["environment"]["gpu"], data["environment"]["gpu"]
            assert all(r["lens"] for r in data["runs"] if r["time"] == "night"), "bloom is off at night"
            with (dest / "conditions.jsonl").open("a") as f: f.write(json.dumps({"file": file, "build": name, "query": query, "before": before, "after": device.conditions()}) + "\n")
            print(time.strftime("%H:%M:%S"), "ok", file, flush=True); return
        except Exception as e:
            print(time.strftime("%H:%M:%S"), "FAILED", file, repr(e)[:600], flush=True)
            if path.exists(): path.rename(path.with_suffix(f".failed{attempt}"))
            time.sleep(30)
    raise SystemExit("Gave up on " + file)
base = "?profile=1&repeat=1&scale=adaptive&mute=1&clouds=cumulus&moon=full"
PLAIN = "?mute=1&time=noon&clouds=cumulus&moon=full"
for i in (1, 2):
    for n in ("control", "change") if i == 1 else ("change", "control"): record(n + "-steps", base, f"steps-{n}-{i}.json")
for n in ("control", "change"): record(n, base, f"plain-{n}-1.json")
