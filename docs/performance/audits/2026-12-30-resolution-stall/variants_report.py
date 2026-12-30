"""Frame intervals after each variant of variants.py: variants_report.py FILE.json..."""
import json
import sys
from collections import defaultdict
from statistics import mean, median

NAMES = ["none", "all", "main", "passes", "pool", "warming"]
found = defaultdict(list)
for name in sys.argv[1:]:
    for run in json.load(open(name))["runs"]:
        rows = [dict(zip(run["columns"], row)) for row in run["rows"]]
        for i in range(1, len(rows) - 8):
            if rows[i]["scale"] != rows[i - 1]["scale"]:
                found[int(rows[i]["scale"]) % 10].append([rows[i + k]["interval"] or 0 for k in range(9)])
for variant, windows in sorted(found.items()):
    worst = [max(window) for window in windows]
    print(f"{NAMES[variant]:8} n {len(windows):3}  longest in frames 0-8: median {median(worst):5.1f}  max {max(worst):5.1f}"
          f"  from 50 ms {sum(w >= 49 for w in worst):3}  lost over 16.7 ms {median(sum(max(0, v - 16.7) for v in w) for w in windows):4.0f}"
          f"  mean by frame {' '.join(f'{mean(w[k] for w in windows):.0f}' for k in range(9))}")
