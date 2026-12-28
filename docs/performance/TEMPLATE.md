# YYYY-MM-DD — Change under test

Copy into audits/YYYY-MM-DD-topic/README.md. Keep files beside the report.
Add a row to the archive in docs/performance/README.md after copying.

- Question, expected gain, issue and plan step
- Optimization or visible feature, v2 target, selected path and fallback
- Per-repeat misses, first stalls, median paired FPS loss by section,
  cumulative cost since the feature series began and remaining headroom
- Control and candidate commits, bundle names, snapshot, changed setting
- Device, OS, power, load, temperatures if available, browser, GPU, backend,
  display server, refresh, DPR, viewport and drawing buffer
- Route version, exact commands or URL, light, effects, scale mode, duration,
  warm-up, run order and interruptions

| Run / leg | FPS mean / worst second | Interval p95 / p99 / max | GPU mean / p95 | CPU mean / p95 | >35 / >100 ms | Scale | Peak calls / triangles |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Control | | | | | | | |
| Candidate | | | | | | | |

- First entry, transfer, memory, uploads, idle, pause and map checks
- Matching screenshots and visual differences
- Link each profiler export (.json.gz), input log and failure. Use unique
  filenames per build, mode and repeat. Check metadata for private details,
  preserve sample rows, test gzip integrity and parse JSON before recording.
- Budget verdict, paired deltas and spread, missing checks, decision,
  rollback condition and next experiment
