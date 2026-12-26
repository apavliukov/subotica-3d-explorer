# Projected crown size

[Issue 3](https://github.com/apavliukov/subotica-3d-explorer/issues/3), stage 2.3.
Can we retain the silhouette while spending less GPU time on distant twigs?
The [temporary builds](run.py) use 5cd4d94 and scene SHA-256
38b709cf5c72c432071a156df4e410e664ae5b45dc8b3ed7f25c2a4f3fd47e09.
The candidate keeps the planter, trunk and first three rods of each
fork in the original batches. Four terminal rods per fork move to one
extra instanced mesh per square. That removes 448 triangles per distant
tree, up to 18,816 across 42 trees. The extra instance matrices reserve
2,688 bytes before driver overhead. Only changed batches request uploads.

The projected diameter estimate uses 4.16 m, CSS viewport height and
vertical projection scale, divided by twice the distance to a point
4.7 m above the root. This approximates an on-axis view. Orthographic
projection omits distance. Tips appear at 60 px and disappear below
48 px. The [placement check](check.mjs) matched all 42 base transforms
and tested the sequence 47, 49, 59, 61, 59, 49, 47 px for every tree.

## Measurement

Ubuntu 26.04.1, i7-8550U on AC, Chrome 159, ANGLE Mesa Intel UHD 620
ES 3.2 under Xvfb 1920 × 1080. Window 1280 × 720, DPR 1, 1201 × 650 buffer, 16.7 ms refresh. Classic-v1,
golden hour, fixed scale 1, lens on, GTAO off. Four seconds settling
before first and warm passes. UTC on 26 December, one-minute load
averages, no temperatures.

- [Full](control.json.gz), index-Dcpowghh.js, 23:34:07–23:36:03, 3.40 to 6.17.
- [Split](lod.json.gz), index-ClKV34Nq.js, 23:36:09–23:38:03, 5.76 to 5.44.

The [per-leg report](report.md) has complete GPU samples. First GPU
mean fell from 14.07 to 13.68 ms, warm from 13.73 to 13.22 ms. The
opening peak fell from 218,564 to 199,748 triangles at 102 draws.
Warm GPU there stayed at 15.70 ms. New Fountain, the crossing and
park each gained one peak draw. Both builds met route GPU and CPU
budgets but missed warm FPS (30.70 to 33.95), floor (4 to 24) and
p95 (50 to 33.4 ms). The control had 16 warm gaps over 100 ms on
the crossing alone. The candidate had two on first entry at Blue
Fountain and none warm. Load varied and the runs were sequential.
A single pair cannot establish a pacing improvement.

## Image checks

The [capture build](capture.py) freezes water at six seconds.
The [camera script](views.cjs) advances by at most 15 cm per frame
toward the tree at (−64, −62) and back, then rebuilds the shadow map
at a fixed park pose. It opens the overhead map and holds the real
intro at 3.5 and 17.5 seconds. The [comparison](compare.py) counts
pixels changing by more than eight levels in any RGB channel.

[Initial counts](initial.txt) allowed adaptive resolution after leaving
the tour. Orbit and glide differed by 60,161 and 54,173 pixels.
[Fixed repeat](pixels.txt) confirmed a 1201 px drawing width throughout
(the screenshot includes a fractional CSS edge). Only flight counts
changed. The table uses the fixed repeat.

| Pose | Full | Split | Trees with tips in split | Changed pixels |
| --- | --- | --- | ---: | ---: |
| 44 px | [A](control-far.webp) | [B](lod-far.webp) | 5 | 482 |
| 54 px approaching | [A](control-in.webp) | [B](lod-in.webp) | 5 | 396 |
| 65 px | [A](control-near.webp) | [B](lod-near.webp) | 7 | 260 |
| 54 px receding | [A](control-out.webp) | [B](lod-out.webp) | 7 | 334 |
| 44 px return | [A](control-back.webp) | [B](lod-back.webp) | 6 | 325 |
| Park cached | [A](control-park.webp) | [B](lod-park.webp) | 7 | 198 |
| Park refreshed | [A](control-refresh.webp) | [B](lod-refresh.webp) | 7 | 165 |
| Map | [A](control-map.webp) | [B](lod-map.webp) | 0 | 162 |
| Orbit | [A](control-orbit.webp) | [B](lod-orbit.webp) | 0 | 330 |
| Glide | [A](control-glide.webp) | [B](lod-glide.webp) | 7 | 158 |

At the same 54 px pose the two directions differed by 62 pixels with
LOD. Returning to 44 px changed 159 pixels as a different tree retained
its tips. Both control pairs matched exactly. Refreshing shadows alone
changed 33 pixels in the candidate (maximum 53 levels) and zero in the
control. The cached shadow depends on which branches were present when
it was built.

Keep full crowns. The opening view gained no warm GPU time and the
split introduced inconsistent shadows. No deployed changes. Desktop
repeats, adaptive timing, other lights, fullscreen, startup, transfers,
actual uploads and memory, idle, pause and hidden tabs remain untested.
Next compare City Hall relief by frontage.

## Replay

From the repository root with NumPy and Pillow. Use a fresh output
directory for timing and instrumented captures.

```sh
d=docs/performance/audits/2026-12-27-crown-lod
gzip -t "$d"/*.json.gz
export PYTHONPATH=scripts/performance
python3 "$d/report.py" | diff - "$d/report.md"
python3 "$d/compare.py" | diff - "$d/pixels.txt"
tmp=$(mktemp -d build/bench/crown-lod-XXXXXX)
cp "$d"/*.py "$d"/check.mjs "$d"/views.cjs "$tmp/"
python3 "$tmp/run.py" --check
export XVFB_SESSION=1
run_locked() {
  xvfb-run -a -s "-screen 0 1920x1080x24" flock -n build/bench/lock python3 "$@"
}
run_locked "$tmp/run.py" &&
  run_locked "$tmp/run.py" --views &&
  run_locked "$tmp/views.py" &&
  python3 "$tmp/compare.py"
```
