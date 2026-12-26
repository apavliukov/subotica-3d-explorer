# Desktop comparison interrupted

Chrome 159 on Intel UHD 620, XWayland desktop, AC, 1280 × 720 window
at DPR 1. The control used a076c26 with the shared profiler under
development. [Manifest](manifest.json) and [control rows](control.json.gz)
cover the classic fixed route, first and warm passes for each light.

Warm control FPS was 38.9 at noon, 38.1 at golden hour and 34.1 at dusk.
Dusk had 19 gaps over 100 ms. Development work continued on the laptop
during the trial. The candidate stopped on a key or click. The runner
returned failure and did not produce a paired verdict.

**Inconclusive.** Retain the interruption as a failure-path check. Repeat
on a quiet desktop before acceptance. Use Xvfb separately to verify
unattended reporting without taking keyboard focus.
