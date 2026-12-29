"""Release 1.1.1 (273129e) against 1.0.0 (934f001). release8.py iris|samsung DEST BUILDS: three rounds on the laptop, night on the phone"""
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
try:
    if kind == "samsung":
        record("all", base + "&route=features&time=night&lights=night", "features-all-1.json")
        record("all", base + "&route=classic&lights=dusk,night", "classic-all-1.json")
        record("all", PLAIN, "switch-all-1.json", SWITCH, "window")
    else:
        for i in (1, 2, 3):
            lights = "noon,golden,dusk" if i == 1 else "golden,dusk"
            for n in ("main", "all") if i % 2 else ("all", "main"): record(n, base + "&route=classic&lights=" + lights, f"classic-{n}-{i}.json")
            if i == 1:
                for n in ("main", "all"): record(n, PLAIN, f"switch-{n}-1.json", SWITCH, "window")
                record("all", base + "&route=classic&time=night&lights=night", "night-all-1.json")
                record("all", base + "&route=features&time=night&lights=night,golden", "features-all-1.json")
finally:
    if kind == "samsung": tidy(device)
