# City Hall relief by frontage

[Issue 3](https://github.com/apavliukov/subotica-3d-explorer/issues/3), stage 2.4.
Can the camera frustum reject enough relief triangles to justify extra
draws without changing the image? The [temporary builds](run.py) use
2efaf0f and scene SHA-256
38b709cf5c72c432071a156df4e410e664ae5b45dc8b3ed7f25c2a4f3fd47e09.
The control merges all 15 authored edges. The candidate retains the
footprint checks and builds one mesh per edge with the same material,
finishes and shadow flags. Three.js tests each bounding sphere separately.
There is no test for walls blocking the view. The tower and roof are unchanged.

## Measurement

Ubuntu 26.04.1, i7-8550U on AC, Intel UHD 620 under Xvfb 1920 × 1080.
Chrome 159 via ANGLE Mesa ES 3.2, 1280 × 720 window, DPR 1,
1201 × 650 buffer at 16.7 ms refresh. Classic-v1, golden hour, fixed scale 1, lens on, GTAO off. Four seconds
settling before first and warm passes. UTC on 26 December, one-minute
load averages. Temperatures unavailable.

- [Merged](control.json.gz), index-Dcpowghh.js, 23:45:06–23:47:04, load 3.58 to 4.74.
- [Split](split.json.gz), index-Bv1PcKXH.js, 23:47:10–23:49:04, load 4.44 to 5.96.

The [per-leg report](report.md) has complete GPU samples. First GPU
mean fell from 14.67 to 14.50 ms. First entry had 27 gaps over 100 ms
in the control, including 21 on the crossing, versus one in the split.
The first passes differ too much to attribute the pacing change to culling.

Warm time-weighted submissions fell by 3,160 triangles (2.0%) at the
cost of 4.18 more draws per frame. At the opening, peak calls went from
102 to 115 while triangles fell from 218,564 to 218,324. Warm GPU there
rose from 15.45 to 16.70 ms. On the whole route warm CPU rose from
3.16 to 3.32 ms and GPU from 13.41 to 13.98 ms. Both passed CPU, GPU
and warm stall limits. Both missed mean FPS (32.88 to 32.12), floor
(24 to 25) and interval p95 (49.9 to 50 ms). One sequential pair
under varying load cannot establish a repeatable regression.

## Views

The [capture builds](capture.py) freeze water at six seconds and keep
scale fixed. The [camera script](views.cjs) places the eye 9 m out from
each edge midpoint at 1.65 m height with 0.42 rad upward pitch. These
are synthetic viewpoints without collision checks. It also opens the
map and samples the intro at 3.5 and 17.5 seconds. [Draw log](panels.txt)
lists the submitted relief triangles by mesh in the main pass, control
then split. [Pixel counts](pixels.txt) use the largest absolute RGB
channel difference per pixel in lossless captures.

The first capture build accessed window during Node sky baking. Guarding
the camera export fixed the build. Timing builds have no capture hooks.
All 15 target edges rendered. All street pairs, map and glide matched
pixel for pixel. On the first orbit 6,450 pixels differed by more than
eight levels, confined to x 32–245 and y 456–556 in the fading title.
The [title animation](../../../../site/src/style.css#L849) runs on wall
time even with the camera held still.

| Edge or pose | Merged | Split | Split triangles |
| --- | --- | --- | ---: |
| 0 | [A](control-0.webp) | [B](split-0.webp) | 4325 |
| 1 | [A](control-1.webp) | [B](split-1.webp) | 4085 |
| 2 | [A](control-2.webp) | [B](split-2.webp) | 6506 |
| 3 | [A](control-3.webp) | [B](split-3.webp) | 5663 |
| 4 | [A](control-4.webp) | [B](split-4.webp) | 4229 |
| 5 | [A](control-5.webp) | [B](split-5.webp) | 4469 |
| 6 | [A](control-6.webp) | [B](split-6.webp) | 6986 |
| 7 | [A](control-7.webp) | [B](split-7.webp) | 6746 |
| 8 | [A](control-8.webp) | [B](split-8.webp) | 5097 |
| 9 | [A](control-9.webp) | [B](split-9.webp) | 5622 |
| 10 | [A](control-10.webp) | [B](split-10.webp) | 6166 |
| 11 | [A](control-11.webp) | [B](split-11.webp) | 5115 |
| 12 | [A](control-12.webp) | [B](split-12.webp) | 5115 |
| 13 | [A](control-13.webp) | [B](split-13.webp) | 6746 |
| 14 | [A](control-14.webp) | [B](split-14.webp) | 6678 |
| map | [A](control-map.webp) | [B](split-map.webp) | 6986 |
| orbit | [A](control-orbit.webp) | [B](split-orbit.webp) | 6986 |
| glide | [A](control-glide.webp) | [B](split-glide.webp) | 6986 |
| Return to orbit | [A](control-return.webp) | [B](split-return.webp) | 6986 |

The [repeat](repeat.txt) reproduced the early title difference in the
[merged](control-repeat.webp) and [split](split-repeat.webp) images.
Returning to 3.5 seconds after the glide gave an exact match. The draw
log includes this return. The last two rows of the pixel report use
the return and early orbit from the repeat.

## Decision

Keep the merged relief. Splitting added draws without convincing GPU
savings. No production files changed. Desktop, adaptive, other lights,
fullscreen, startup, memory, transfers, uploads, idle, pause and hidden
tabs remain unmeasured for this variant. Decide separately whether
building occlusion warrants a trial.

## Replay

From the repository root with NumPy and Pillow.

```sh
d=docs/performance/audits/2026-12-27-frontages
export PYTHONPATH=scripts/performance
gzip -t "$d"/*.json.gz
python3 "$d/report.py" | diff - "$d/report.md"
python3 "$d/compare.py" | diff - "$d/pixels.txt"
tmp=$(mktemp -d build/bench/frontages-XXXXXX)
cp "$d"/*.py "$d"/views.cjs "$tmp/"
export XVFB_SESSION=1
run_locked() {
  xvfb-run -a -s "-screen 0 1920x1080x24" flock -n build/bench/lock python3 "$@"
}
run_locked "$tmp/run.py" &&
  run_locked "$tmp/run.py" --views &&
  run_locked "$tmp/views.py" > "$tmp/panels.txt" &&
  python3 "$tmp/compare.py"
```
