# Fold the vignette into the bloom blend

[Issue 3](https://github.com/apavliukov/subotica-3d-explorer/issues/3), stage 2.1.
Can we save a full-screen draw without softening bars or roof tiles?
[Temporary builds](run.py) from 5c4650c used scene SHA-256
38b709cf5c72c432071a156df4e410e664ae5b45dc8b3ed7f25c2a4f3fd47e09.
The candidate samples both textures, adds them and applies the same
linear falloff before SMAA. Writing to the other composer target avoids
feedback and skips one half-float rounding step. Five bloom levels remain.

Ubuntu 26.04.1, i7-8550U, AC, Chrome 159, ANGLE Mesa UHD 620 ES 3.2,
Xvfb 1920 × 1080, 16.7 ms refresh, DPR 1, window 1280 × 720, buffer
1201 × 650. Classic-v1 golden, lens on, GTAO off, fixed scale 1, ordinary
frame queries. Four seconds settling then first and warm walks.
26 December UTC, one-minute load at start and end, no temperature log.

- [Separate](separate.json.gz), index-Dcpowghh.js, 22:55:38–22:57:31, 3.85 to 4.68.
- [Merged](merged.json.gz), index-1y56grKD.js, 22:57:38–22:59:32, 4.57 to 4.65.

[Per-leg replay](report.md) shows peak calls 102 to 101. Mean GPU fell
13.49 to 13.03 ms first and 13.18 to 12.75 ms warm. All five warm legs
saved 0.24–0.56 ms. Warm FPS rose 33.92 to 34.38. Both missed mean,
floor (28) and p95 (33.4 ms). Opening view warm p95 rose from 33.4 to
50 ms. Neither warm run stalled over 100 ms. First control stalled once.

[Camera overrides](views.py) used [matching poses](views.cjs) in copies
after timing. The initial west pair with moving water differed by over
eight RGB levels at 8,493 pixels ([control](separate-moving.webp),
[candidate](merged-moving.webp)). Setting water time to six seconds in
both capture copies reduced that count to ten. [RGB check](compare.py)
on 1202 × 650 lossless canvas clips uses maximum channel difference.

| View | Separate | Merged | Fixed water |
| --- | --- | --- | --- |
| Portal bars | [A](separate-portal.webp) | [B](merged-portal.webp) | Identical |
| Roof tiles | [A](separate-roof.webp) | [B](merged-roof.webp) | Identical |
| Square | [A](separate-square.webp) | [B](merged-square.webp) | Identical |
| Facade | [A](separate-facade.webp) | [B](merged-facade.webp) | Identical |
| West | [A](separate-west.webp) | [B](merged-west.webp) | 23 pixels above two levels, peak 45 at (976, 379) |

Keep the shipping chain. The [previous identical control](../2026-12-26-bloom/README.md)
averaged 10.18 ms warm, so the between-session shift exceeds the savings.
Retain this experiment for alternating desktop pairs before adoption.
Adaptive, other lights, fullscreen, flicker, lifecycle, idle, map, startup,
uploads and memory remain unverified. Next isolate garden post cost.

Replay from the root with NumPy and Pillow.

```sh
d=docs/performance/audits/2026-12-27-vignette
gzip -t "$d"/*.json.gz
PYTHONPATH=scripts/performance python3 "$d/report.py" | diff - "$d/report.md"
python3 "$d/compare.py"
# Fresh measurements and fixed-water captures
tmp=$(mktemp -d build/bench/vignette-XXXXXX)
cp "$d"/run.py "$d"/views.* "$tmp/"
for script in run views; do
  PYTHONPATH=scripts/performance XVFB_SESSION=1 xvfb-run -a -s "-screen 0 1920x1080x24" flock -n build/bench/lock python3 "$tmp/$script.py" || exit 1
done
```
