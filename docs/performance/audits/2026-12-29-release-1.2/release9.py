"""Release 1.2 (934a358) against 1.1.1 (273129e). release9.py iris|samsung DEST BUILDS: three rounds on the laptop, a short check on the phone"""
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
CLASSIC, PLACES, AUTUMN = "&route=classic&lights=golden,dusk", "&route=places&time=night&lights=night,golden", "&route=circle&season=autumn&time=golden&lights=golden"
try:
    if kind == "samsung":
        record("all", base + PLACES, "places-all-1.json")
        record("all", base + AUTUMN, "autumn-all-1.json")
        record("all", PLAIN, "switch-all-1.json", SWITCH, "window")
    else:
        for i in (1, 2, 3):
            order = ("main", "all") if i % 2 else ("all", "main")
            for n in order: record(n, base + CLASSIC, f"classic-{n}-{i}.json")
            for n in order[::-1]: record(n, base + PLACES, f"places-{n}-{i}.json")
            if i < 3:
                for n in order: record(n, base + AUTUMN, f"autumn-{n}-{i}.json")
            if i == 1:
                for n in order: record(n, PLAIN, f"switch-{n}-1.json", SWITCH, "window")
finally:
    if kind == "samsung": tidy(device)
