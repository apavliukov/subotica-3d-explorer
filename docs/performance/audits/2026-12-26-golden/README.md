# Golden hour GPU costs

[Stage 2.1](https://github.com/apavliukov/subotica-3d-explorer/issues/3)
on 444d4dd. Determine which passes warrant an equal-quality experiment.
The [temporary builds](run.py) use the same scene as the [thermal loop](../2026-12-26-thermal/README.md).
No shipped code changed.

On AC under Ubuntu 26.04.1, i7-8550U, Chrome 159, ANGLE Mesa UHD 620
OpenGL ES 3.2, Xvfb 1920 × 1080, 16.7 ms refresh estimate. Classic-v1
golden only, first then warm, fixed 1, DPR 1, 1280 × 720 browser,
1201 × 650 buffer, GTAO off. One-minute load at start and end follows.

- [Default chain](passes.json.gz), index-Bl2tsF_C.js, 20:28:27–20:30:20 UTC,
  load 1.88 to 4.58. Split elapsed queries before each effect. The scene
  includes initial frame work and output includes final work.
- [Lens disabled](off.json.gz), index-DEeIfzxV.js, 20:30:25–20:32:16 UTC,
  load 4.93 to 3.73. One elapsed query for direct rendering.

[Per-leg results](report.md) include first entry and warm returns. No missing
timers. Warm mean GPU time was 10.59 ms, split into scene 6.324, bloom
1.444, vignette 0.376, SMAA 1.563 and output 0.880 ms. Direct rendering
took 8.37 ms. The 2.22 ms difference includes a different render target,
antialiasing and timer overhead. It cannot be attributed to bloom alone.

Warm FPS was 36.86 versus 45.73. The default run included 11 gaps over
100 ms near Blue Fountain and a 5 FPS floor. Direct rendering had zero
and a 37 FPS floor. Both missed p95 at 33.4 ms. One ordered pair with
different query counts and uneven stalls cannot establish an FPS gain.
Keep the default chain. Test fewer bloom levels next with matching
screenshots and ordinary frame timers. No visual acceptance, startup,
memory, idle, map or lifecycle checks in this diagnostic.

Replay from the repository root with the archived profiles. For a new
capture copy run.py to a fresh build/bench subdirectory first.

```sh
audit=docs/performance/audits/2026-12-26-golden
PYTHONPATH=scripts/performance python3 "$audit/report.py"
# Capture command used for this record
PYTHONPATH=scripts/performance XVFB_SESSION=1 xvfb-run -a -s "-screen 0 1920x1080x24" flock -n build/bench/lock python3 build/bench/golden-stage2/run.py
```
