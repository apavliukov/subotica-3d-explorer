# Adaptive desktop window during normal use

[Issue 2](https://github.com/apavliukov/subotica-3d-explorer/issues/2), step 1.4.
Two serial invocations of `make benchmark MODES=adaptive` ran on AC with
Chrome 159, XWayland, ANGLE Mesa Intel UHD 620 OpenGL ES 3.2, DPR 1,
1280 × 720 window and 1201 × 650 viewport. Classic-v1, all three lights,
first and warm passes. Both completed with desktop input.

| Pair | UTC | Mutter idle before → after (s) | One-minute load | Frames | Watch rows |
| --- | --- | --- | --- | ---: | ---: |
| [First](interrupted/report.md) | 18:35:41–18:46:39 | 977.209 → 188.409 | 2.36 → 3.73 → 3.34 | 28,485 | 19 |
| [Repeat](repeat/report.md) | 18:46:51–18:57:56 | 200.766 → 70.299 | 2.90 → 10.00 → 5.16 | 26,069 | 29 |

Each directory includes the manifest, raw recordings and JSON report.
Offline replay reproduced both reports in both formats byte for byte.
Across 54,554 frames, both dimensions agreed with viewport times scale
allowing for three-decimal scale rounding and integer pixel flooring.
Independent checks matched both sides of all 72 rows for frame count,
FPS, worst trailing second, p95, gaps over 35 and 100 ms, mean scale
and mean pixel count.

| Warm routes | FPS range | p95 ms | Gaps over 100 ms | Range of mean scale |
| --- | ---: | ---: | ---: | ---: |
| [Quiet fixed](../2026-12-26-desktop-fixed/README.md) | 37.58–40.97 | 33.4 | 2 | 1 |
| Adaptive first pair | 45.47–48.41 | 33.4 | 1 | 0.670–0.850 |
| Adaptive repeat | 28.98–47.90 | 33.4–50.1 | 3 | 0.550–0.943 |

All 18 warm candidate rows missed budget in each pair. Repeat dusk
control held 660 × 357 throughout the warm walk and averaged 28.98 FPS.
Dusk candidate averaged 47.90 FPS at mean scale 0.801. Desktop input
and changing load prevent isolating the effect of adaptive resolution
or explaining individual stalls. Keep as diagnostics. A quiet pair
remains pending. No rendering edits, visual acceptance, cold startup,
memory, interaction, idle draw or thermal checks in this measurement.

## Sampled desktop pair

On 2026-12-26 the [third pair](sampled/report.md) used the same settings
on display :0. All six JavaScript bundle hashes matched between dc40b95
and 6cc0b48. The [manifest](sampled/manifest.json) spans 19:33:52–19:44:41 UTC.
All 46 [desktop samples](sampled/desktop.csv) showed AC power. Samples
were taken about every 15 seconds, plus a final reading at command exit.
Mutter idle rose to 419.641 s before falling to 10.898 s during control,
then rose to 296.641 s before falling to 11.681 s during candidate.
Subtracting idle from whole-second UTC places the last resets near
19:38:34 and 19:43:33, roughly five minutes apart. Neither coincided
with the browser change at 19:39:15. The counter cannot identify the source.

Across 27,632 frames the only interval over 100 ms was 116.8 ms on first
candidate noon. Warm routes averaged 41.1–47.9 FPS at mean scales
0.720–0.808. All six had p95 33.4 ms. Warm golden control fell to
24 renders in a trailing second. Both report formats replayed byte
for byte with 21 watch rows and 18 warm candidate budget misses.
Timing remains inconclusive. Check for periodic resets outside the
benchmark before repeating. No rendering changes or visual acceptance.

## Passive desktop control

On 2026-12-26 from 19:46:29 to 19:56:29 UTC, with no benchmark running
and desktop settings unchanged, we queried Mutter Core GetIdletime
every 15 seconds. All 41 [samples](passive.csv) showed AC power.
Intervals ranged from 14.980 to 15.019 s. Idle rose continuously from
175.323 to 775.324 s. Subtracting idle from each UTC reading placed
the last reset between 19:43:34.305 and 19:43:34.311 UTC, consistent
with the third pair's final reset given its whole-second timestamps.

A continuing five-minute cycle would have reset idle near 19:48:34
and 19:53:34 UTC. Neither reset occurred. This window gives no evidence
of a persistent desktop cycle. It cannot identify what triggered the
earlier resets. Keep the third pair inconclusive and sample throughout
the next adaptive repeat. No GPU timing was collected.

## Fourth desktop pair

On 2026-12-26 the [fourth pair](fourth/report.md) repeated the third
pair's settings. All six bundle hashes matched across both pairs.
The [manifest](fourth/manifest.json) covers 19:58:24–20:09:13 UTC.
All 45 [samples](fourth/desktop.csv) from launch through command exit
showed AC power. We sampled every 15 seconds and once at exit.

Mutter idle rose from 882.402 to 1047.416 s before dropping to 0.424 s
at 20:01:16 UTC during control. Candidate began at 20:03:47. From
20:04:31 through exit every reading was below eight seconds. This
differs from the third pair's two isolated drops. The samples cannot
identify the input source. Neither recording qualifies as quiet.

Warm control averaged 46.5–47.9 FPS with no gaps over 100 ms. Warm
candidate averaged 32.4–42.1 FPS with three such gaps at noon and
one at golden hour. First candidate noon had twelve more. Warm golden
candidate reached p95 50.0 ms at mean scale 0.550. Offline replay
reproduced both reports byte for byte. All 36 rows raised alerts and
all 18 warm candidate rows missed budget. Keep as evidence of variation
with identical builds. Timing remains inconclusive for acceptance.
