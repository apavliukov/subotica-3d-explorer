# Blank WebGL canvas under Xvfb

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
