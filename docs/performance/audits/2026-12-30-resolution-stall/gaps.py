"""Gap and JavaScript time at every resolution step, and GPU time at each scale.

gaps.py FILE.json... reads profiler recordings; put the files of one build in one call."""
import json
import sys
from collections import defaultdict
from statistics import median

steps, gpu, others = defaultdict(list), defaultdict(list), defaultdict(int)
for name in sys.argv[1:]:
    for run in json.load(open(name))["runs"]:
        rows = [dict(zip(run["columns"], row)) for row in run["rows"]]
        after_step = set()
        for i in range(1, len(rows) - 1):
            if rows[i]["scale"] != rows[i - 1]["scale"]:
                # The wait inside a frame shows in the interval that follows it.
                steps[run["time"]].append((rows[i + 1]["interval"] or 0, rows[i]["cpu"]))
                after_step.update((i, i + 1))
            elif i not in after_step:
                others[run["time"]] += (rows[i]["interval"] or 0) >= 95
                if rows[i]["gpu"] is not None:
                    gpu[run["time"], rows[i]["scale"]].append(rows[i]["gpu"])
for light, values in steps.items():
    gaps, cpu = zip(*values)
    p90 = sorted(gaps)[int(len(gaps) * 0.9)]
    print(f"{light:7} steps {len(gaps):4}  next gap median {median(gaps):6.1f}  p90 {p90:6.1f}  max {max(gaps):6.1f}"
          f"  over 95 ms {sum(g >= 95 for g in gaps):3}  JS median {median(cpu):6.1f}  gaps away from steps {others[light]}")
for (light, scale), values in sorted(gpu.items()):
    if len(values) >= 100:
        print(f"{light:7} scale {scale:5}  GPU median {median(values):6.2f} ms  frames {len(values)}")
