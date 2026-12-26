"""List Chrome events around the longest warm interval in a noon trace."""

import json
import sys
from pathlib import Path

from trace_noon import check_marks


def timeline(path, runs):
    check_marks(path, runs)
    rows = runs[1]["rows"]
    index = max(range(1, len(rows)), key=lambda i: rows[i][1])

    names = [f"walk:1:{i}" for i in (index - 1, index)]
    patterns = [f'"name":"{name}"'.encode() for name in names]
    patterns.extend([b'"FireAnimationFrame"', b'"Display::DrawAndSwap"', b'::SwapBuffers"'])
    marks = {}
    spans = []
    with path.open("rb") as stream:
        for line in stream:
            if not any(pattern in line for pattern in patterns):
                continue
            event = json.loads(line.rstrip(b",\r\n"))
            name = event["name"]
            if name in names:
                marks[name] = event
            elif event["ph"] == "X" and (
                name in ("FireAnimationFrame", "Display::DrawAndSwap")
                or name.endswith("::SwapBuffers")
            ):
                spans.append(event)

    previous, current = (marks[name] for name in names)
    start, end = previous["ts"], current["ts"]
    print(f"Warm row {index}: {rows[index][1]} ms, marks {(end-start)/1000:.3f} ms apart")
    print("PID/TID  start ms  duration ms  thread CPU ms  event")
    for event in sorted(spans, key=lambda e: e["ts"]):
        if event["ts"] > end or event["ts"] + event["dur"] < start:
            continue
        thread = (event["pid"], event["tid"])
        if event["name"] == "FireAnimationFrame" and thread != (current["pid"], current["tid"]):
            continue
        cpu = f"{event['tdur']/1000:.3f}" if "tdur" in event else "?"
        print(f"{thread[0]}/{thread[1]} {(event['ts']-end)/1000:9.3f} "
              f"{event['dur']/1000:12.3f} {cpu:14} {event['name']}")


if __name__ == "__main__":
    directory = Path(sys.argv[1])
    profile = json.loads((directory / "profile.json").read_text())
    timeline(directory / "trace.json", profile["runs"])
