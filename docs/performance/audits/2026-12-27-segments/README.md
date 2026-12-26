# Garden rail posts in 16 m cells

[Issue 3](https://github.com/apavliukov/subotica-3d-explorer/issues/3), stage 2.2.
Can frustum culling recover the [cost of hidden posts](../2026-12-27-posts/README.md)
while preserving all the ironwork? [Temporary builds](run.py) from 4c1b2f3
share scene SHA-256 38b709cf5c72c432071a156df4e410e664ae5b45dc8b3ed7f25c2a4f3fd47e09.
The candidate groups placements by floor(x / 16), floor(z / 16).
The [matrix check](check.mjs) matched all 693 transforms across one
control batch and 51 candidate batches sharing the same 90-triangle
geometry. Rails, material and collisions are unchanged.

Ubuntu 26.04.1, i7-8550U on AC, Chrome 159, ANGLE Mesa Intel UHD 620
ES 3.2 under Xvfb 1920 × 1080. Window 1280 × 720, DPR 1. Classic-v1,
golden hour, fixed scale 1, lens on, GTAO off. Four seconds settling,
then first and warm walks. UTC on 26 December, one-minute load averages.
No temperature log.

- [Control](control.json.gz), index-Dcpowghh.js, 23:10:56–23:12:49, 2.51 to 4.93.
- [Segments](segments.json.gz), index-CF3VAGqs.js, 23:12:54–23:14:48, 4.69 to 5.28.

Both runs used a 1201 × 650 buffer and 16.7 ms refresh interval.
[Full per-leg report](report.md). GPU savings are control minus candidate.
Draw and triangle differences compare warm peaks independently.

| Leg | First GPU saved (ms) | Warm GPU saved (ms) | Extra draws | Fewer triangles |
| --- | ---: | ---: | ---: | ---: |
| New Fountain | 1.11 | 0.74 | 3 | 57,330 |
| Crossing | 0.56 | -0.11 | 34 | 24,405 |
| Blue Fountain | 1.23 | -0.23 | 21 | 37,530 |
| Opening | 1.07 | 0.01 | 25 | 28,440 |
| Park | 0.41 | 0.06 | 18 | 43,010 |
| Route | 0.65 | 0.04 | 25 | 28,440 |

First mean GPU fell from 13.35 to 12.70 ms. Warm GPU barely moved
(13.03 to 12.99 ms), while mean CPU rose from 2.89 to 3.32 ms.
Both met GPU and mean CPU budgets. Warm FPS fell from 35.06 to 33.69,
floor from 27 to 20. Both missed those targets and p95 (33.4 ms).
Only the segmented warm walk had a gap over 100 ms (100.1 ms on the
crossing). One fixed-order pair cannot attribute that gap to batching.

[Capture copies](views.py) froze water at six seconds after timing.
[Four poses](views.cjs) compared with [lossless RGB checks](compare.py)
showed differences of at most two levels confined to the bottom left
13 × 13 pixels. No visible railing gaps or silhouette changes in these views.

| View | Control | Segments |
| --- | --- | --- |
| New Fountain | [A](control-new.webp) | [B](segments-new.webp) |
| Blue Fountain | [A](control-blue.webp) | [B](segments-blue.webp) |
| Oblique east | [A](control-oblique.webp) | [B](segments-oblique.webp) |
| Oblique west | [A](control-west.webp) | [B](segments-west.webp) |

Keep the single batch. The warm gain at New Fountain did not carry
through the crossing, where peak calls rose from 87 to 121. Test simpler
distant posts next. Desktop repeats, adaptive, other lights, fullscreen,
moving shadow continuity, startup, uploads, memory, lifecycle, idle and
map remain unverified.

Replay from the root with Pillow and NumPy. Measure in a fresh directory.

```sh
a=docs/performance/audits/2026-12-27-segments
gzip -t "$a"/*.json.gz
PYTHONPATH=scripts/performance python3 "$a/report.py" | diff - "$a/report.md"
PYTHONPATH=scripts/performance python3 "$a/run.py" --check
python3 "$a/compare.py"
tmp=$(mktemp -d build/bench/segments-XXXXXX)
cp "$a"/*.py "$a"/views.cjs "$a"/check.mjs "$tmp/"
for script in run views; do
  PYTHONPATH=scripts/performance XVFB_SESSION=1 xvfb-run -a -s "-screen 0 1920x1080x24" flock -n build/bench/lock python3 "$tmp/$script.py" || exit 1
done
python3 "$tmp/compare.py"
```
