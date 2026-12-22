# P6 — Atmosphere and presentation: records

Screenshots, raw benchmark results and notes for the [P6 plan](../P6_PLAN.md).
The P6 analysis is in [PERFORMANCE.md](../PERFORMANCE.md#p6-sound-water-and-adaptive-resolution).

## Time of day

Chrome 159 on the Intel UHD 620 laptop, production build, 1280 × 720 at DPR 1,
default street view with the welcome card hidden. Use the round button, `T`
or `?time=` to switch the time.

| Noon | Golden | Dusk |
| --- | --- | --- |
| ![Noon](time-noon.jpg) | ![Golden hour](time-golden.jpg) | ![Dusk](time-dusk.jpg) |

Golden and dusk turn on bloom and the vignette by default. Until
21 December these effects ran on a multisampled half-float target. That made
golden and dusk the slowest views on the laptop. See
[Time of day and the effect chain](../PERFORMANCE.md#time-of-day-and-the-effect-chain).

### Edge smoothing in the effect chain

The crops below show the same golden frame with each edge treatment, enlarged
two times with nearest-neighbour scaling. The current build uses SMAA.

![MSAA, FXAA, SMAA and no smoothing at the tower and lamp](antialiasing.jpg)

FXAA was the cheapest option. It softened window bars and roof tiles. SMAA
looked close to MSAA and cost about 1.5 ms more than FXAA on the GPU. Without
smoothing, the tower and lamp edges showed visible steps.

### Raw results

[`time-of-day-bench.jsonl`](time-of-day-bench.jsonl) holds one line per flight.
`build` names the build. `variant` describes the effect chain. `config` gives
the query after `?time=`. Each 17-second run starts after the intro flight is
drawing steadily. It reports animation frame intervals (`fps`, `p95`), GPU time
per drawn frame (`gpuMean`, `gpuP95`) from `EXT_disjoint_timer_query_webgl2`,
megapixels drawn (`mpx`), draw calls per frame and JavaScript callback time
(`cpu`). Rerun with
[`site/scripts/time-of-day-bench.mjs`](../../site/scripts/time-of-day-bench.mjs).

## Walk benchmark for sound, water and adaptive resolution

[`walk-bench.jsonl`](walk-bench.jsonl) stores the final result line of each
P0.6 route run in the P6 table, without the route positions. Rows by `run`:

| `run` | Row in PERFORMANCE.md |
| --- | --- |
| `65658dd` | before sound |
| `ffef1b2` | P6.3 sound |
| `132359b` | P6.4 water |
| `perf` | `132359b` + overlay, overlay off |
| `new-1920` | Adaptive, 1920 × 1080 |
| `132359b-1920` | `132359b`, 1920 × 1080 |
| `new-1280` | Adaptive, repeat, 1280 × 720 |
| `final` | Final, load average 9 |
| `refactor-dcf4f9b` | Client refactor, before |
| `refactor-434b6ed` | Client refactor, after |
| `header-before-*`, `header-after-*` | Page header removed |

The first adaptive run at 1280 × 720 was overwritten by its repeat. Its
values exist only in the table. Rerun with
[`site/scripts/walk-bench.cjs`](../../site/scripts/walk-bench.cjs).

## Phone layout (P6.M first pass)

Chromium phone emulation on 21 December, taken from the working tree just
before `8e59c90` and before the time button was added. The overlay is `?perf=1` and emulation does not measure a phone's
GPU. The user's Android phone later confirmed the layout fits.

| Portrait, walking | Landscape, walking | Settings sheet |
| --- | --- | --- |
| ![Portrait walk with joystick hint](mobile-portrait.jpg) | ![Landscape walk](mobile-landscape.jpg) | ![Settings as a bottom sheet over the welcome card](mobile-settings.jpg) |

## Overhead map

`M` during a walk, 22 December. The arrow marks the player and the page header
is gone.

![Overhead map with the player's arrow](overhead-map.jpg)

## Profiler reports

[`profile-iris-xe-before.json.gz`](profile-iris-xe-before.json.gz) is the full
report of the [`?profile=1` profiler](../PERFORMANCE.md#profile-a-real-machine)
on Intel Iris Xe before the pixel limit for evening effects: three times of
day in a window, then in full screen.
[`profile-iris-xe-after.json.gz`](profile-iris-xe-after.json.gz) repeats it with
the limit. The
[analysis](../PERFORMANCE.md#evening-effects-in-full-screen-on-iris-xe) has
the summary.
