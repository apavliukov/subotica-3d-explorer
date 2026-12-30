"""Longest gap in the nine frames after every resolution step, JavaScript time of the step, and GPU time at each scale.

The gap can come late: with an unchanged canvas it sits at the third frame after the step.

gaps.py FILE.json... reads profiler recordings; put the files of one build in one call."""
import json
import sys
from collections import Counter, defaultdict
from statistics import median

steps, gpu, others = defaultdict(list), defaultdict(list), defaultdict(int)
for name in sys.argv[1:]:
    for run in json.load(open(name))["runs"]:
        rows = [dict(zip(run["columns"], row)) for row in run["rows"]]
        after_step = set()
        for i in range(1, len(rows) - 8):
            if rows[i]["scale"] != rows[i - 1]["scale"]:
                after_step.update(range(i, i + 9))
                window = [rows[k]["interval"] or 0 for k in range(i, i + 9)]
                steps[run["time"]].append((max(window), rows[i]["cpu"], window.index(max(window))))
            elif i not in after_step:
                others[run["time"]] += (rows[i]["interval"] or 0) >= 95
                if rows[i]["gpu"] is not None:
                    gpu[run["time"], rows[i]["scale"]].append(rows[i]["gpu"])
for light, values in steps.items():
    gaps, cpu, places = zip(*values)
    p90 = sorted(gaps)[int(len(gaps) * 0.9)]
    print(f"{light:7} steps {len(gaps):4}  longest gap median {median(gaps):6.1f}  p90 {p90:6.1f}  max {max(gaps):6.1f}"
          f"  over 95 ms {sum(g >= 95 for g in gaps):3}  usual frame {Counter(places).most_common(1)[0][0]}  JS median {median(cpu):6.1f}  gaps away from steps {others[light]}")
for (light, scale), values in sorted(gpu.items()):
    if len(values) >= 100:
        print(f"{light:7} scale {scale:5}  GPU median {median(values):6.2f} ms  frames {len(values)}")
