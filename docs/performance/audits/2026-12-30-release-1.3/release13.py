"""Release 1.3 (ca25066) against 1.2.0 (5403621). release13.py iris|samsung DEST BUILDS"""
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
# Another account can be signed in and locked: look only at the session on the screen.
OLD = "@(Get-Process LogonUI -ErrorAction SilentlyContinue).Count"
assert devices.Iris.STATE.count(OLD) == 1
devices.Iris.STATE = """$console = (Add-Type -PassThru -Name Session -Namespace Bench -MemberDefinition '[DllImport("kernel32.dll")] public static extern uint WTSGetActiveConsoleSessionId();')::WTSGetActiveConsoleSessionId()
""" + devices.Iris.STATE.replace(OLD, "@(Get-Process LogonUI -ErrorAction SilentlyContinue | Where-Object SessionId -eq $console).Count")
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
HERE = Path(__file__).parent
SEASON, LOAD = str(HERE / "season13.mjs"), str(HERE / "load13.mjs")
FAIR = "&clouds=cumulus&moon=full"
CLASSIC, WINTER = "&route=classic&time=golden&lights=golden,dusk,noon", "&route=winter&time=golden&lights=golden,night"
AUTUMN, OPENING = "&route=winter&season=autumn&time=golden&lights=golden", "&route=opening&time=golden&lights=golden"
def seasons(n, i, times):
    for t in times: record(n, f"?mute=1&time={t}" + FAIR, f"season{t}-{n}-{i}.json", SEASON, "window")
try:
    if kind == "samsung":
        record("all", base + CLASSIC, "classic-all-1.json")
        record("all", base + WINTER + "&flakes=1", "flakes-all-1.json")
        seasons("all", 1, ("golden", "night"))
        for i in (1, 2): record("all", PLAIN + "&early=start", f"load-all-{i}.json", LOAD, "window")
        record("all", PLAIN, "switch-all-1.json", SWITCH, "window")
    else:
        TIMES = ("golden", "dusk", "night", "noon")
        for i in (1, 2, 3):
            order = ("main", "all") if i % 2 else ("all", "main")
            for n in order: record(n, base + CLASSIC, f"classic-{n}-{i}.json")
            for n in order[::-1]: record(n, base + WINTER, f"winter-{n}-{i}.json")
            record("all", base + WINTER + "&flakes=1", f"flakes-all-{i}.json")
            if i < 3:
                for n in order: record(n, base + AUTUMN, f"autumn-{n}-{i}.json")
                for n in order: seasons(n, i, TIMES)
            for n in order: record(n, PLAIN + "&early=start", f"load-{n}-{i}.json", LOAD, "window")
            if i == 1:
                for n in order: record(n, PLAIN, f"switch-{n}-1.json", SWITCH, "window")
        BUILDS = ["all", "allfar", "nofigures"]
        for i in range(1, 9):
            k = i % 3
            turn = BUILDS[k:] + BUILDS[:k]
            for n in turn if i % 2 else turn[::-1]: record(n, base.replace("&scale=adaptive", "") + OPENING, f"opening-{n}-{i}.json")
finally:
    if kind == "samsung": tidy(device)
