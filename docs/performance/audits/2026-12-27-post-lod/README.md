# Distant garden rail posts

[Issue 3](https://github.com/apavliukov/subotica-3d-explorer/issues/3), stage 2.2.
Keep the shipping batch. Fewer triangles did not reliably improve GPU
time and the cached shadow depends on which post geometry was active
when the light changed.

## Experiment

[Temporary builds](run.py) from 6775e54, scene SHA-256
38b709cf5c72c432071a156df4e410e664ae5b45dc8b3ed7f25c2a4f3fd47e09.
Can two batches reduce vertex cost without changing silhouettes?
Switch from 90 to 36 triangles beyond 28 m in plan and back at 24 m.
Keep the stone base, shaft height and cap height. Leave rails and
collision untouched. Disable frustum culling on both variable batches.
Each change repacks both matrix buffers. One extra 693 × 64 byte
matrix allocation, plus geometry. Actual transfers and memory unmeasured.

Ubuntu 26.04.1, i7-8550U on AC, Chrome 159, ANGLE Mesa UHD 620 ES 3.2,
Xvfb 1920 × 1080, window 1280 × 720 DPR 1, viewport 1201 × 650,
16.7 ms refresh. Classic-v1 golden hour, fixed scale 1, lens on, GTAO off,
four seconds settling then first and warm walks. UTC on 26 December,
one-minute load averages, no temperature log.

- [Control](control.json.gz) index-Dcpowghh.js 23:18:32–23:20:28, 3.51 to 6.47.
- [Candidate](lod.json.gz) index-CILj0tnE.js 23:20:34–23:22:29, 6.19 to 7.49.

[Full per-leg metrics](report.md). GPU savings use rounded control minus
candidate means. Peak differences are for warm passes.

| Leg | First GPU saved (ms) | Warm GPU saved (ms) | Extra draws | Fewer triangles |
| --- | ---: | ---: | ---: | ---: |
| New Fountain | -1.86 | 0.08 | 1 | 37,044 |
| Crossing | -0.31 | -1.51 | 1 | 37,098 |
| Blue Fountain | 0.16 | 1.52 | 1 | 32,994 |
| Opening | -0.90 | 1.49 | 1 | 32,454 |
| Park | -0.62 | 1.93 | 1 | 36,450 |
| Route | -0.59 | 0.69 | 1 | 32,454 |

First GPU rose from 13.06 to 13.65 ms. Warm GPU fell from 14.68 to
13.99 ms. Both met route GPU and mean CPU budgets but missed FPS,
floor, p95 and stalls. All 11 warm control stalls were in the park.
All four warm candidate stalls were on the crossing, where CPU reached
5.05 ms mean. Changing load and one fixed-order pair preclude attribution.

## Geometry and shadows

[Matrix replay](check.mjs) matched all 693 transforms and checked
distance bounds at 401 camera positions out and back. No obvious gaps
in oblique views. Near silhouettes remained intact. Distant edges changed.
[Capture copies](views.py) froze water at six seconds after timing.
[Poses](views.cjs) and [RGB comparison](compare.py) use lossless images.
Counts use the largest absolute channel difference per pixel.

| View | Control | Candidate | Pixels over 8 levels |
| --- | --- | --- | ---: |
| New Fountain | [A](control-new.webp) | [B](lod-new.webp) | 138 |
| Blue Fountain | [A](control-blue.webp) | [B](lod-blue.webp) | 396 |
| Oblique east | [A](control-oblique.webp) | [B](lod-oblique.webp) | 267 |
| Oblique west | [A](control-west.webp) | [B](lod-west.webp) | 528 |
| West after shadow refresh | [A](control-refresh.webp) | [B](lod-refresh.webp) | 425 |

[Daylight](../../../../site/src/render/daylight.js) caches shadows.
Rebuilding the map once at the identical west pose changed zero control
pixels but 3,872 candidate pixels by more than two levels, 103 by more
than eight, maximum 12. A future variant needs stable shadow casters.
Moving flicker, desktop repeats, adaptive, other lights, fullscreen,
startup, lifecycle, idle and map remain unverified. No fence expansion.

## Replay

From the repository root with Pillow and NumPy. Use a fresh directory
for new measurements.

```sh
a=docs/performance/audits/2026-12-27-post-lod
gzip -t "$a"/*.json.gz
PYTHONPATH=scripts/performance python3 "$a/report.py" | diff - "$a/report.md"
PYTHONPATH=scripts/performance python3 "$a/run.py" --check
python3 "$a/compare.py"
tmp=$(mktemp -d build/bench/lod-XXXXXX)
cp "$a"/*.py "$a"/views.cjs "$a"/check.mjs "$tmp/"
for script in run views; do
  PYTHONPATH=scripts/performance XVFB_SESSION=1 xvfb-run -a -s "-screen 0 1920x1080x24" flock -n build/bench/lock python3 "$tmp/$script.py" || exit 1
done
python3 "$tmp/compare.py"
```
