"""Batch 4. series5.py iris|samsung DEST BUILDS ROUNDS"""
import fcntl, functools, json, os, sys, threading, time
from http.server import ThreadingHTTPServer
from pathlib import Path
sys.path.insert(0, "scripts/performance")
import devices
from benchmark import Handler
kind, dest, builds = sys.argv[1], Path(sys.argv[2]), Path(sys.argv[3])
dest.mkdir(parents=True, exist_ok=True)
lock = open(f"build/bench/lock-{kind}", "w"); fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
device = devices.open_device({**os.environ, "DEVICE": kind})
screen = "full" if kind == "iris" else "window"
WALK, SWITCH = devices.DRIVER, str(Path(__file__).with_name("switch3.mjs"))
FEATURES = "&route=features&time=night&lens=1&lights=night,noon,golden"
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
            if "time=night" in query: assert any(r["time"] == "night" for r in data["runs"]) and all(r["lens"] for r in data["runs"] if r["time"] == "night"), "lens is off"
            with (dest / "conditions.jsonl").open("a") as f: f.write(json.dumps({"file": file, "build": name, "query": query, "before": before, "after": device.conditions()}) + "\n")
            print(time.strftime("%H:%M:%S"), "ok", file, flush=True); return
        except Exception as e:
            print(time.strftime("%H:%M:%S"), "FAILED", file, repr(e)[:600], flush=True)
            if path.exists(): path.rename(path.with_suffix(f".failed{attempt}"))
            time.sleep(30)
    raise SystemExit("Gave up on " + file)
base = "?profile=1&repeat=1&scale=adaptive&mute=1&clouds=cumulus&moon=full"
PLAIN = "?mute=1&time=noon&clouds=cumulus&moon=full"
for i in range(1, int(sys.argv[4]) + 1):
    order = ("main", "all") if i % 2 else ("all", "main")
    for n in order: record(n, base + "&route=classic&lights=golden,dusk", f"classic-{n}-{i}.json")
    for n in order[::-1]: record(n, base + FEATURES, f"features-{n}-{i}.json")
    for n in order: record(n, PLAIN, f"switch-{n}-{i}.json", SWITCH, "window")
    for early in ("start", "t"):
        for n in order: record(n, PLAIN + "&early=" + early, f"early{early}-{n}-{i}.json", SWITCH, "window")
