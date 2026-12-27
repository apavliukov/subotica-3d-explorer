# Stage 4.10 — combined motion decision

Keep the [stage 3 scene](../2026-12-27-stage-3/README.md). No motion
trial qualified for inclusion. The [stage 4 exit criteria](../../PLAN.md#4-introduce-motion-one-change-at-a-time)
remain unmet. No device tier has a validated population limit.

From the repository root, `git diff --exit-code 1e52a48 675aca3 -- . ':(exclude)docs/performance/**'`
returned zero. All 162 changed paths were under docs/performance.
With identical production inputs, a ten-minute comparison on the busiest
route could measure baseline variability only. Skip the combined run.
This decision adds no hardware measurement or browser compatibility result.

## Evidence by trial

| Step | Reason to keep disabled |
| --- | --- |
| [4.1 Flock](../2026-12-27-birds/README.md#adaptive-repeats-at-8398889) | Warm legs met timing targets, but the median warm exit lost 1.35 FPS and silhouettes sometimes merged. |
| [4.2 Four walkers](../2026-12-27-pedestrians/README.md#fixed-submission-at-2292691) | First submission took 109.2 ms east and 135.7 ms west. |
| [4.3 Twelve walkers](../2026-12-27-pedestrians/README.md#population-at-c52bd06) | Matrix traffic tripled. Twelve missed 40 FPS and both counts missed interval p95. |
| [4.4 Distant poses](../2026-12-27-pedestrians/README.md#distant-poses-at-4c2d61b) | Straight legs changed the silhouette on 14 of 15 switch frames offline. |
| [4.5 Contact shadows](../2026-12-27-pedestrians/README.md#contact-patches-at-2fde1aa) | The patch disappeared abruptly at toe-off in the offline probe. |
| [4.6 Wind](../2026-12-27-wind/README.md#dry-holds-at-4256c88) | Visible trees kept drawing and produced 1,275 green-channel reversals of at least 16/255 per cycle. |
| [4.7 Flag](../2026-12-27-flag/README.md#dry-holds-at-6253098) | Distant motion kept drawing 102 and 119 frames in two seconds for little visible change. |
| [4.8 Cyclist](../2026-12-27-cyclist/README.md#fixed-passes-at-a6dec94) | Both returns exceeded 33.3 ms p95. |
| [4.9 Leaf fall](../2026-12-27-event/README.md#fixed-event-at-62634bf) | All twelve idle holds slept, but a 133.3 ms gap followed first submission. |

## Remaining coverage

UHD 620 trials used Xvfb. Visible motion is outside the zero-draw idle
rule. Continuous draws for subtle motion are a quality and cost trade-off.
The [desktop deficit](../2026-12-27-stage-2/README.md#desktop-budget)
persists. Prioritize the adaptive fullscreen 30 FPS floor on the actual
desktop. Alternating fixed and adaptive pairs across lights and sizes,
desktop lifecycle and water checks, the ten-minute desktop loop and
quiet Firefox timing remain open under the [protocol](../../README.md).
