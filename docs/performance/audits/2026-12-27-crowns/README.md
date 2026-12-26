# Tree crown cost

[Issue 3](https://github.com/apavliukov/subotica-3d-explorer/issues/3), stage 2.3.
How much GPU time could simpler branches save on the classic walk?
[Temporary production builds](run.py) from 757d1c5 share scene SHA-256
38b709cf5c72c432071a156df4e410e664ae5b45dc8b3ed7f25c2a4f3fd47e09.
The second build restricts each merged tree draw to the two planter
cylinders and both trunk rods. Both builds retain the full vertex
buffers, bounds, instance transforms and collisions. No new batches.
Each omitted crown has seven forks of seven rods each, or 896 triangles.
All 42 trees together account for 37,632 triangles per full submission.
This deliberately removes visible branches to measure the opportunity
before paying for LOD selection. It cannot ship.

Ubuntu 26.04.1, i7-8550U on AC, Chrome 159, ANGLE Mesa Intel UHD 620
ES 3.2 under Xvfb 1920 × 1080. Window 1280 × 720, DPR 1, buffer
1201 × 650, refresh interval 16.7 ms. Classic-v1, golden hour, fixed
scale 1, lens on, GTAO off. Four seconds settling before the first and
warm sequence. UTC on 26 December, one-minute load averages, no temperatures.

- [Visible](visible.json.gz), index-Dcpowghh.js, 23:26:04–23:27:57, 3.63 to 4.41.
- [Hidden](hidden.json.gz), index-v2UuNNZv.js, 23:28:02–23:29:56, 4.11 to 6.80.

[Full report](report.md) with all GPU samples present. Peak calls
matched on every leg. Triangle deltas compare independent peaks, which
can occur at slightly different poses on moving legs.

| Leg | Peak calls | Peak triangles saved first / warm | Mean GPU ms saved first / warm |
| --- | ---: | ---: | ---: |
| New Fountain | 66 | 23,296 / 23,296 | 0.88 / 0.22 |
| Crossing | 87 | 37,632 / 37,977 | 0.70 / 0.11 |
| Blue Fountain | 65 | 14,336 / 14,336 | 0.63 / 0.01 |
| Opening | 102 | 37,632 / 37,632 | -0.06 / 0.62 |
| Park | 81 | 32,614 / 32,614 | 0.32 / 0.30 |
| Route | 102 | 37,632 / 37,632 | 0.47 / 0.23 |

First mean GPU fell from 13.71 to 13.24 ms. The only gap over 100 ms
was on first entry at New Fountain in the control. Warm GPU fell from
13.46 to 13.23 ms. Both met GPU, CPU and warm stall budgets. Both missed
warm FPS (33.42 to 33.33), floor (27 to 23) and p95 (33.4 to 33.5 ms).
One pair with changing load gives no reliable pacing gain. Keep full
crowns. Test a low-overhead distant tier with hysteresis and stable
shadows, since even complete removal saved little warm GPU time.
Desktop repeats, adaptive, other lights, fullscreen, startup, transfers,
memory, uploads, lifecycle, idle and map remain unverified.

[Capture copies](views.py) froze water at six seconds after timing.
The initial New Fountain pair differed across most of the image
(539,283 pixels above eight RGB levels). We repeated all [poses](views.cjs)
after 14 seconds instead of six and allowed 1.6 seconds per pose.
[Pixel check](compare.py) counts pixels differing by more than eight
levels in any channel.

| View | Full | Trunks only | Changed pixels |
| --- | --- | --- | ---: |
| New Fountain | [A](visible-new.webp) | [B](hidden-new.webp) | 5,834 |
| Blue Fountain | [A](visible-blue.webp) | [B](hidden-blue.webp) | 7,526 |
| Park | [A](visible-park.webp) | [B](hidden-park.webp) | 16,563 |

## Replay

From the repository root with Pillow and NumPy.

```sh
d=docs/performance/audits/2026-12-27-crowns
gzip -t "$d"/*.json.gz
PYTHONPATH=scripts/performance python3 "$d/report.py" | diff - "$d/report.md"
python3 "$d/compare.py"
tmp=$(mktemp -d build/bench/crowns-XXXXXX)
cp "$d"/run.py "$d"/views.* "$d"/compare.py "$tmp/"
for script in run views; do
  PYTHONPATH=scripts/performance XVFB_SESSION=1 xvfb-run -a -s "-screen 0 1920x1080x24" flock -n build/bench/lock python3 "$tmp/$script.py" || exit 1
done
python3 "$tmp/compare.py"
```
