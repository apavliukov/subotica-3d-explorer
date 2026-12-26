# Blank WebGL canvas

[Issue 2](https://github.com/apavliukov/subotica-3d-explorer/issues/2), step 1.4.
Can callback pacing fall below the walking target without the scene?
The new control on d360bf7 loads no bundle or snapshot. It changes the
blue clear value by one level per frame. No geometry or GPU timers.

```sh
XVFB_SESSION=1 SOFTWARE_GL=1 ALLOW_OTHER_GPU=1 xvfb-run -a -s "-screen 0 1920x1080x24" make benchmark-blank
```

The sandbox launch ended with SIGTRAP before sampling. The retry outside
the sandbox completed on Ubuntu 26.04.1, i7-8550U, AC, Chrome 159.0.8154.112,
ANGLE Vulkan SwiftShader. One-minute load rose from 3.70 to 5.16.
1280 × 720 DPR 1, buffer 1201 × 650, 2 s warm-up then 50.377 s minimum.
Physical refresh and temperatures unknown.

[Raw callbacks and summary](control.json.gz) contain 1,752 timestamps.
Mean 34.74 FPS, worst second 19. Interval p95 / p99 / max measured
33.4 / 50.1 / 83.4 ms. 67 intervals exceeded 35 ms, none exceeded
100 ms. CPU clear submission mean / p95 was 0.030 / 0.100 ms.
Independent timestamp checks reproduced FPS, floor, p95 and count over 35 ms.

Keep the control. Even the blank software run missed the walking thresholds.
This single run cannot explain the earlier Intel results or measure physical
presentation. Repeat on UHD 620 under desktop and Xvfb alongside fixed walks
before attributing stalls to the scene. No application visuals changed.

## Intel UHD 620 under Xvfb

On 1494b04, under the Makefile benchmark lock outside the sandbox:

```sh
XVFB_SESSION=1 xvfb-run -a -s "-screen 0 1920x1080x24" make benchmark-blank
```

Ubuntu 26.04.1, i7-8550U, AC, Chrome 159.0.8154.112, ANGLE Mesa Intel
UHD Graphics 620 (KBL GT2), OpenGL ES 3.2. One-minute load rose from
1.59 to 1.74. The viewport, DPR and buffer matched the fixed window walk.
After 2 s of warm-up the [raw recording](intel.json.gz) captured 3,022
callbacks in 50.3813 s. Independent timestamp replay verified 59.96 FPS,
a worst second of 59, p95 / p99 / max of 16.7 / 16.8 / 33.3 ms and zero
intervals above 35 or 100 ms. CPU submission mean / p95 was 0.020 / 0.100 ms.

Keep this as a pacing reference. All six warm fixed whole-route passes in
the [earlier window pair](../2026-12-26-xvfb/report.md#window--fixed)
were slower at 30.2–43.2 FPS with p95 of 33.4–50.1 ms. Xvfb sustained
near-60 FPS with a blank canvas on Intel. These separate runs cannot
isolate scene cost from load or presentation delays. GPU timers,
temperature and physical display pacing remain unknown. Repeat the
control on the desktop alongside a fixed walk.

## Intel UHD 620 on the desktop

On 0ef62bd, `make benchmark-blank` ran on AC under XWayland, eDP-1
1920 × 1080 at 59.96 Hz. Chrome version, arguments, Intel renderer,
1280 × 720 viewport, DPR 1, 1201 × 650 buffer and warm-up matched the
Intel Xvfb control. Independent replay used consecutive timestamps and
binary search for each complete trailing second.

[First run](desktop-1.json.gz) recorded 2,836 callbacks in 50.3782 s.
Mean 56.27 FPS, floor 13, p95 / p99 / max 16.8 / 50.1 / 183.4 ms.
43 intervals exceeded 35 ms. All 11 over 100 ms ended between 28.82
and 32.77 s after the first sample. CPU mean / p95 was 0.024 / 0.100 ms.
One-minute load rose from 4.03 to 4.86. Mutter idle time fell from
62.45 s before launch to 18.36 s after exit. Keep as an interrupted
trial. The counter alone cannot establish what caused the stalls.

[Quiet repeat](desktop-2.json.gz) recorded 3,014 callbacks in 50.3782 s.
Mutter idle time advanced from 61.46 to 115.63 s. Load fell from 2.94
to 2.60. Mean 59.81 FPS, floor 52, p95 / p99 / max 16.8 / 16.8 / 50.1 ms.
Three intervals exceeded 35 ms and none exceeded 100 ms. CPU mean / p95
was 0.025 / 0.100 ms. Replay confirmed all timing summaries for both
desktop runs and the Intel Xvfb recording.

Keep the repeat as the desktop pacing reference. It met the walking
interval targets with three gaps above 35 ms versus zero under Xvfb.
The runs had different background loads. GPU time, temperature and
physical presentation remain unknown. Compare a quiet fixed walk before
attributing delays to rendering.
