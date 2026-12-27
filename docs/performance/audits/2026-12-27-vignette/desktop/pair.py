from benchmark import configure, conditions, record, output
from pathlib import Path
from threading import Event, Thread
import sys

configure()
dest = Path(__file__).resolve().parent
done = Event()
def sample(mode):
    idle = output("gdbus", "call", "--session", "--dest", "org.gnome.Mutter.IdleMonitor",
                  "--object-path", "/org/gnome/Mutter/IdleMonitor/Core",
                  "--method", "org.gnome.Mutter.IdleMonitor.GetIdletime")
    c = conditions()
    print(mode, c["time"], *c["load"], c["ac"], int(idle.split()[1].rstrip(",)")), sep=",", flush=True)

def monitor():
    while not done.wait(10):
        sample(mode)

print("mode,utc,load1,load5,load15,ac,idle_ms", flush=True)
for mode in ("merged", "separate"):
    sample(mode)
    done.clear()
    thread = Thread(target=monitor)
    thread.start()
    try:
        record(Path(sys.argv[1]) / mode, dest / (mode + ".json"), "fixed", "window")
    finally:
        done.set()
        thread.join()
        sample(mode)
