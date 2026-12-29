# Comparing two walk builds

The existing Linux runner defaults to UHD 620 for historical comparisons.
Use the standard column for Iris Xe and compatibility for Samsung. Record
both with [DEVICE](#other-devices). A local replay does not verify either
target.

Run from the repository root on the Linux laptop with an active
desktop and AC power. Leave Chrome visible. Use Node and pnpm from
[package.json](../../site/package.json), Python 3.11+, Git, tar, flock,
Chrome and Playwright. The runner looks for Playwright under the global
`@playwright/cli` installation. Set `PLAYWRIGHT_PACKAGE` to its absolute
package directory if necessary. Docker regenerates missing or stale scene data.

```sh
make benchmark
make benchmark BASE=main ROUTE=detail
make benchmark MODES=fixed
make benchmark BASE=d1de6ab PAIRS=3 SCREENS="window full"
```

Local changes under `site/` select HEAD as the control. With a clean site
the control is HEAD^ (the first parent). BASE overrides either choice. Use
a trusted revision with the same dependencies. Both builds run the current
profiler on the current generated scene. This isolates rendering changes.
It cannot compare import changes, profiler implementations or package upgrades.
The runner builds the walk with Vite in temporary directories, serves only
their outputs on loopback, and launches a fresh Chrome per recording.
No checkout switch is needed. A concurrent invocation fails at the lock.

The default runs one pair at 1280 × 720 in each of fixed and adaptive modes.
Allow about 22 minutes on the classic route. Each recording visits all three
lights twice per light after settling. The first pass includes first encounters
after shader preparation. It does not measure cold startup. The warm pass is
the immediate repeat. Both use the same timed camera path. Real keyboard
and pointer capture checks are separate in
[walk-bench.cjs](../../site/scripts/walk-bench.cjs). ROUTE=detail adds
close views of City Hall. SCREENS=full requests native full screen.
PAIRS=3 reverses order for the middle pair. Use the full protocol before
accepting rendering work. Use ALLOW_OTHER_GPU=1 on the Iris Xe host and verify the recorded GPU.
The flag only bypasses the UHD 620 hardware guard. Keep Xvfb results separate from desktop evidence.

## Other devices

Only the dispatcher thread runs these. Others send a request to the
[run queue](RUN-QUEUE.md).

```sh
make benchmark DEVICE=iris SCREENS=full
make benchmark DEVICE=samsung
```

Builds, server, pairs and reports stay on the development machine. The
device only runs Chrome. The walk reaches it through the SSH or adb
connection as 127.0.0.1, so no port opens and the network carries only the
initial load. [device-walk.mjs](../../site/scripts/device-walk.mjs) starts
Auto walk over the DevTools protocol and takes the JSON back.
[devices.py](../../scripts/performance/devices.py) checks the device before
every recording, stores its conditions in the manifest and cleans up.
Different devices can record at the same time.

**Iris Xe laptop.** Run [windows-setup.ps1](../../scripts/performance/windows-setup.ps1)
once as administrator. Add the same public key to `.ssh/authorized_keys` of
the ordinary user who sits at the desktop, and name that user in the `iris`
host of `~/.ssh/config` (or `IRIS_SSH=user@host`). The runner refuses an
administrator. A temporary scheduled task opens Chrome on the desktop with
a fresh profile. Before a series wake the laptop, unlock it and leave it on
AC power. The runner then keeps the display on until 15 minutes after the
last recording starts. Normal sleep settings stay in place.
`window` is 1280 × 720 at DPR 1. `full` is native full screen.

**Samsung phone.** Turn on wireless debugging and Stay awake, then
`adb pair` once and `adb connect IP:PORT`. The port can change after a
restart. Keep other developer options off. The phone uses its own Chrome
in the normal viewport, `SCREENS=window` only, so its shader cache is warm
between recordings. Leave it unlocked on the charger. Each recording waits
until the battery is at most 33 °C without thermal throttling. Chrome there
has no GPU timer: GPU columns stay unknown.

## Reading results

Each timestamped directory in `build/bench/` contains the manifest, Chrome
profiles, report.md and report.json. The JSON includes individual control
and candidate results by phase, light and section. Raw rows retain the
drawing buffer dimensions. Recompute without launching a browser using
`python3 scripts/performance/benchmark_report.py build/bench/<timestamp>`.

- Watch flags a median paired deterioration above 5% for investigation.
- Regression requires at least three pairs and every paired loss to exceed
  the control range for that metric. A regression fails the command.
- [Budget v2](README.md#acceptance-budget-v2) shows both thresholds for
  the same data. Apply the column for the path actually tested. JSON
  `misses` and `compatibilityMisses` list warm candidate metrics that
  missed in any repeat. `missedRuns` and `compatibilityMissedRuns` map
  them to one-based pair numbers shown in brackets. `firstStalls` lists
  first passes with intervals over 100 ms. Inspect the control in samples.
  A budget miss alone does not change the command exit status.
- Regression detection stays sensitive to small repeatable costs. For a
  visible feature review these flags under the [decision rules](README.md#decision-rules)
  even when the command exits 1. Use the unrounded median paired percentage
  in `fpsLossPercent` for the 5% allowance. Negative values mean gains. The watch flag uses the median absolute difference
  relative to the control median and serves only as a screen.
- A missing metric in any repeat makes that side's median unknown (`?`
  in Markdown, `null` in JSON). The paired delta, watch and regression
  checks require both medians. A measured candidate still gets a warm
  budget check when the control lacks timers.
- An interrupted recording or incompatible
  configuration fails the command. The runner retains downloaded profiles
  and writes the traceback to `report.md`. A manifest entry without
  `after` identifies an unfinished recording even if its JSON exists.
  Both runner and replay require a positive integer pair count and
  nonempty lists of distinct supported modes and screens.
  Replay requires exactly one completed manifest entry per expected
  control and candidate file, in either order. Missing, duplicate or
  unexpected entries fail replay and preserve the diagnostic.
  A successful comparison alone does not certify a release.

Copy the relevant evidence into the [audit archive](README.md) and record
the visual, idle, startup and hardware checks before accepting changes.

## Blank canvas control

Run `make benchmark-blank` on the same display before or after a fixed
window run. It uses the benchmark lock and writes a separate
`build/bench/blank-*/control.json`. For a software diagnostic only, use
`SOFTWARE_GL=1 ALLOW_OTHER_GPU=1`. Mark Xvfb runs with `XVFB_SESSION=1`.

Chrome clears a 1201 × 650 WebGL 2 buffer once per animation callback
at 1280 × 720 DPR 1. After two seconds it records one classic-v1 pass
worth of timestamps and clear submission times. The walk summary formulas
apply to the intervals. GPU time is unknown. This measures callback pacing
with minimal work, not physical presentation. Check renderer, dimensions,
load and power before comparing. Keep these samples out of paired reports.

## Fullscreen sizing

Chrome opens its initial window in fullscreen with a temporary profile and
its sandbox enabled. Use a window manager that honors fullscreen requests.
For example, with dwm installed, isolate the window manager inside Xvfb:

```sh
XVFB_SESSION=1 xvfb-run -a -s "-screen 0 1920x1080x24" sh -c '
  dwm & wm=$!
  trap "kill $wm" EXIT
  sleep 1
  kill -0 $wm && make benchmark BASE=HEAD MODES=fixed SCREENS=full
'
```

The launcher checks the fullscreen element against the CSS screen size.
The offline report checks every buffer against the recorded CSS viewport,
capped device pixel ratio and scale rounded to three decimals. Windowed
runs use the scene element size, which can be smaller than the browser
window. Corresponding passes must have matching viewports across versions
and pairs. Fullscreen passes also require a viewport equal to the screen.
Legacy window profiles with no viewport on any pass replay with a warning.
Partial viewport coverage fails validation.

Each automatic pass starts at zero with a null interval. Timestamps must
increase throughout the pass, including transitions between legs. The
report allows 0.105 ms of disagreement between a timestamp difference and
the recorded interval. Each timestamp rounds to 0.1 ms and the interval
rounds to 0.01 ms.

Each frame must identify a leg by its zero-based integer index in the
selected route. Indices must stay in order and every leg must have samples.

## Fixed noon trace

Run `make benchmark-trace` for one diagnostic recording at 1280 × 720.
It uses the shared lock, a temporary production build of the working tree
and a fresh Chrome window. For a virtual display smoke test use
`XVFB_SESSION=1 xvfb-run -a make benchmark-trace`. Keep the output local.
A Chrome trace can be large and include browser activity.

Open `build/bench/trace-*/trace.json` in the Chrome Performance panel.
Recording begins before Auto walk and covers settling, the first classic
pass, the transition and the warm repeat. In User Timing, `walk:1:964`
marks callback work for `runs[1].rows[964]` in the adjacent `profile.json`.
Both indices start at zero. Compare mark spacing with differences of
`t + wait` in milliseconds. Inspect nearby animation callbacks, compositor
tasks, GPU work and swap events. A mark alone cannot establish presentation
time. Check for missing marks and verify the renderer before interpretation.

Tracing and per-frame marks add overhead. Keep these files separate from
budget comparisons. Ordinary `make benchmark` runs all three lights without
enabling trace capture or emitting marks.

For offline comparison run
`python3 scripts/performance/trace_gap.py build/bench/trace-ha6f8fok`
with the desired trace directory. It checks all marks, skips the first
warm row (no interval) and prints spans overlapping the longest warm
mark gap selected by profiler interval. Times are relative to the
later mark. Callback events are restricted to its thread. Draw and swap
spans can include unrelated surfaces. Check their thread and nesting in
the trace before attributing delays. Missing events give no backend
evidence.

## Thermal loop

Run `make benchmark-thermal` on an idle desktop. This uses the shared
benchmark lock and a single production Chrome page at 1280 × 720, DPR 1.
The profiler prepares noon once and repeats classic-v1 at fixed scale
for 12 complete laps (about 604.5 seconds). The first lap counts toward
exposure and stays separate from the 11 warm returns. Each lap drains
pending timers for 150–500 ms. These breaks and initial setup contribute
no walking time. This is a sustained load check with short breaks.

Keep the printed build/bench/thermal-* directory. Inspect the GPU in
profile.json, the revision and display in manifest.json and the ten-second
load, AC and package temperature samples in conditions.jsonl. A missing
temperature is unknown. Package temperature alone cannot establish GPU
throttling. Sample desktop idle separately during a visible run.

Replay with `python3 scripts/performance/thermal.py DIRECTORY`. The command
recomputes thermal.json from raw rows, reports each leg and complete lap,
and prints lap FPS, p95 and stalls. Compare early and late warm laps and
retain outliers. A missing lap, interrupted route or invalid buffer fails
replay. This diagnostic does not replace paired comparisons.
