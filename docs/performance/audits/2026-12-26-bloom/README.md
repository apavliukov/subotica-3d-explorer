# Three versus five bloom levels

[Issue 3](https://github.com/apavliukov/subotica-3d-explorer/issues/3), stage 2.1,
ee8089c. Can we remove four blur draws without losing the broad golden
hour glow? [Temporary production builds](run.py) used the same scene
(SHA-256 38b709cf5c72c432071a156df4e410e664ae5b45dc8b3ed7f25c2a4f3fd47e09).
At radius 0.45 the first three weights sum to 1.86 of 3. The candidate
scales strength by 3/1.86 and omits the last two samples and blur pairs.
Both still allocate five levels. No shipping changes.

Ubuntu 26.04.1, i7-8550U on AC, Chrome 159, ANGLE Mesa UHD 620 ES 3.2,
Xvfb 1920 × 1080, 16.7 ms, DPR 1, 1280 × 720 window, 1201 × 650 buffer.
Classic-v1 golden, lens on, GTAO off, fixed 1, ordinary GPU frame query,
four seconds settling then first and warm walks. UTC and one-minute load:

- [Five](five.json.gz), index-Dcpowghh.js, 20:34:30–20:36:23, 3.16 to 4.87.
- [Three](three.json.gz), index-DzWaodFD.js, 20:36:27–20:38:20, 4.64 to 4.23.

[Per-leg replay](report.md) shows warm peak calls falling from 102 to 98.
GPU mean changed from 10.18 to 10.17 ms warm and 10.41 to 10.52 ms first.
Warm leg deltas ranged from −0.15 to +0.12 ms. Warm FPS rose from 40.23
to 41.29 and floor from 28 to 34. Both missed p95 at 33.4 ms. Neither
had warm stalls over 100 ms. The first control walk had 15. One ordered
pair gives no reliable speedup.

[Separate captures](views.py) override only the camera pose in copies
of the built profiler. [Poses](views.cjs) and [RGB comparison](compare.py)
use lossless images. The browser clips the canvas to 1202 × 650 CSS pixels.

| View | Five | Three | Result |
| --- | --- | --- | --- |
| Portal bars | [Control](five-portal.webp) | [Candidate](three-portal.webp) | Identical |
| Roof tiles | [Control](five-roof.webp) | [Candidate](three-roof.webp) | Identical |
| Facade | [Control](five-facade.webp) | [Candidate](three-facade.webp) | Identical |
| Square | [Control](five-square.webp) | [Candidate](three-square.webp) | Identical |
| West | [Control](five-west.webp) | [Candidate](three-west.webp) | Narrower halo, darker roofs left of sun |

In the west view 26,238 pixels changed by more than eight levels in at
least one channel. Peak difference was 65 at (505, 348). Moving water
can also differ. The visible roof change alone rules out equal quality.
Keep five levels. Skip acceptance repeats, desktop, adaptive, lifecycle,
map, idle, startup and memory checks for this rejected diagnostic.
Test folding the vignette into the linear bloom blend next.

Replay from the root with NumPy and Pillow for image comparison.

```sh
d=docs/performance/audits/2026-12-26-bloom
gzip -t "$d"/*.json.gz
PYTHONPATH=scripts/performance python3 "$d/report.py" | diff - "$d/report.md"
python3 "$d/compare.py"
# New measurements in a fresh directory
tmp=$(mktemp -d build/bench/bloom-XXXXXX)
cp "$d"/run.py "$d"/views.* "$tmp/"
for script in run views; do
  PYTHONPATH=scripts/performance XVFB_SESSION=1 xvfb-run -a -s "-screen 0 1920x1080x24" flock -n build/bench/lock python3 "$tmp/$script.py" || exit 1
done
```
