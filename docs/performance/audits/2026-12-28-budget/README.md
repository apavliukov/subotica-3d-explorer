# Budget v2 on the archived UHD 620 desktop pair

Question: does the new p95 tolerance admit 60 Hz cadence while retaining
real stalls? Replayed the [fixed window pair](../2026-12-26-desktop-fixed/README.md)
without a GPU. No production change. See the [v2 report](report.md) and
[protocol](../../README.md#acceptance-budget-v2).

Count each side separately for three lights and five warm sections.
These include camera holds. The six complete routes reuse the same frames.
The generated report flags candidate misses only. The table counts both
sides using unrounded samples.

| Check | Sections missing / 30 | Routes missing / 6 |
| --- | ---: | ---: |
| v1 p95 ≤ 33.3 ms | 30 | 6 |
| v2 p95 ≤ 33.5 ms | 3 | 0 |
| v2 standard, any measured timing miss | 21 | 5 |
| v2 compatibility, any measured timing miss | 3 | 2 |

The remaining section p95 values were 50 ms at the opening and 66.8 ms
at each fountain, all at noon. The control and candidate each stalled
once at noon, with respective floors of 14 and 15. The route p95 was
33.4 ms in both. Retain per-section checks and individual stalls.

Only one pair, fixed window on UHD 620. Standard scores illustrate the
thresholds on the same data. No Iris Xe, adaptive fullscreen, mobile or
feature acceptance follows from this replay. Original verdicts stand.

## Reproduce from the repository root

```sh
src=docs/performance/audits/2026-12-26-desktop-fixed
out=$(mktemp -d)
cp "$src/manifest.json" "$out/"
for file in "$src"/window-*.json.gz; do
  gzip -dc "$file" > "$out/$(basename "$file" .gz)"
done
python3 scripts/performance/benchmark_report.py "$out"
diff -u docs/performance/audits/2026-12-28-budget/report.md "$out/report.md"
```
