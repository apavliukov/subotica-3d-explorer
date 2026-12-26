# Garden rail post cost

[Issue 3](https://github.com/apavliukov/subotica-3d-explorer/issues/3), stage 2.2.
Would culling parts of the post batch save enough GPU time to justify
extra draws? [Temporary builds](run.py) from 521b16a share scene SHA-256
38b709cf5c72c432071a156df4e410e664ae5b45dc8b3ed7f25c2a4f3fd47e09.
The second build sets only the Garden rail posts mesh invisible. Both
build all 693 instances of the 90-triangle model and retain the rails,
garden beds and collisions. Hiding every post estimates the opportunity
before adding any segmentation overhead. It cannot ship.

Ubuntu 26.04.1, i7-8550U on AC, Chrome 159, ANGLE Mesa Intel UHD 620
ES 3.2 under Xvfb 1920 × 1080. Window 1280 × 720, DPR 1, buffer
1201 × 650, refresh interval 16.7 ms. Classic-v1, golden hour, fixed
scale 1, lens on, GTAO off. First walk then warm repeat for each build.
Times below are UTC on 26 December with one-minute load averages.
No temperature log.

- [Visible](visible.json.gz), index-Dcpowghh.js, 23:04:10–23:06:05, 3.52 to 7.11.
- [Hidden](hidden.json.gz), index-DYV7zeb3.js, 23:06:11–23:08:04, 6.78 to 4.95.

After four seconds settling, [per-leg results](report.md) show one
fewer peak draw on every leg. Peak route triangles fell from 218,564
to 156,194, exactly 693 × 90 fewer. First mean GPU fell from 13.56 to
13.25 ms and warm from 13.62 to 12.68 ms.

| Mean GPU ms saved, visible minus hidden | First | Warm |
| --- | ---: | ---: |
| New Fountain | -0.11 | 1.23 |
| Crossing | 0.53 | 1.59 |
| Blue Fountain | 0.33 | 0.31 |
| Opening | 0.75 | 0.48 |
| Park | 0.24 | 0.81 |

Warm FPS rose from 30.27 to 34.20, floor from 3 to 26 and p95 fell
from 50 to 33.4 ms. Both missed all three targets. GPU and mean CPU
passed for the route. All 18 warm control gaps above 100 ms occurred
on the crossing, where mean CPU also fell from 5.60 to 3.28 ms.
Hidden had zero warm gaps above 100 ms. Changing load and a single
pair prevent attributing the stalls or the full FPS difference to posts.

[Capture copies](views.py) fixed water time at six seconds and used
[matching poses](views.cjs) after timing. The oblique view shows two
unsupported horizontal rails beside the bench. [Pixel check](compare.py)
counts pixels with any RGB channel changing by more than eight levels.

| View | Visible | Hidden | Changed pixels |
| --- | --- | --- | ---: |
| New Fountain | [A](visible-new.webp) | [B](hidden-new.webp) | 699 |
| Blue Fountain | [A](visible-blue.webp) | [B](hidden-blue.webp) | 3,701 |
| Oblique | [A](visible-oblique.webp) | [B](hidden-oblique.webp) | 8,637 |

Keep the shipping batch. Four legs improved on both passes, enough
to test spatial segmentation with unchanged geometry and count the
extra draws. Desktop repeats, adaptive, other lights, fullscreen,
startup, uploads, memory, lifecycle, idle and map remain unverified.

Replay from the root with Pillow and NumPy. Use a temporary directory
for new measurements.

```sh
d=docs/performance/audits/2026-12-27-posts
gzip -t "$d"/*.json.gz
PYTHONPATH=scripts/performance python3 "$d/report.py" | diff - "$d/report.md"
python3 "$d/compare.py"
tmp=$(mktemp -d build/bench/posts-XXXXXX)
cp "$d"/run.py "$d"/views.* "$d"/compare.py "$tmp/"
for script in run views; do
  PYTHONPATH=scripts/performance XVFB_SESSION=1 xvfb-run -a -s "-screen 0 1920x1080x24" flock -n build/bench/lock python3 "$tmp/$script.py" || exit 1
done
python3 "$tmp/compare.py"
```
