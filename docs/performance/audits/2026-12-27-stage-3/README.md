# Stage 3 decision at f313d3c

Close the four experiments for [issue 3](https://github.com/apavliukov/subotica-3d-explorer/issues/3).
The [acceptance criteria](../../PLAN.md#3-increase-architectural-and-sculptural-detail)
remain unmet. Keep the existing scene as the control for isolated motion
trials. No new detail tier qualifies for default use.

## Walking views and transitions

| Trial | Walking result | Decision |
| --- | --- | --- |
| [Entrance grille](../2026-12-27-portal/README.md#lateral-motion-at-e26dceb) | Baked bars improved distant coverage. The procedural bars had the smallest contrast changes over 21 lateral poses. | Keep procedural. The hybrid saved four triangles at the cost of another draw. |
| [Arch and balcony](../2026-12-27-portal/README.md#stage-32-upper-motion-at-d54b625) | Deeper reveals were visible and sampled gaps stayed open. The bright edge fragmented at grazing angles. | Hold the extra 238 triangles pending playback. [Ceramic filtering](../2026-12-27-ceramic/README.md#rib-mip-filtering-at-fb91b78) and [local occlusion](../2026-12-27-ceramic/README.md#local-occlusion-at-3a7496b) gave no reason to add maps. |
| [City Hall tiers](../2026-12-27-stage-3-3/README.md) | No walking gain across four sections. Matching flight frames for windows came with the full warm-up upload. | Keep all sections intact. A live entrance replacement still lacks first-turn evidence. |
| [Jovan Nenad](../2026-12-27-nenad/README.md#rear-transition-at-0225bbb) | Tinted folds restored rear relief at noon. Every sampled switch added at least four outline samples in both directions at both sizes. | Reject the hard switch along the tested approach. |
| [Garden sculptures](../2026-12-27-gardens/README.md#shoulder-transition-at-f2d775d) | Sloping shoulders removed the flat shelf on Bíró Károly. All 428 frontal switches displaced the outline by at least 1.46 px at 720p and 2.19 px at 1080p. | Keep the original figure. Neither sculpture sweep establishes perceived motion on a desktop. |

## Navigation and paired evidence

From the repository root, `git diff --exit-code 08b3ca6 f313d3c -- . ':(exclude)docs/performance/**'`
returned zero. Navigation, colliders and rendering stayed unchanged.
No tier was retained, so there is no combined candidate to benchmark.
The UHD 620 image pairs under Xvfb and offline projections support
rejection decisions only. This review added no hardware run.

The [desktop deficit](../2026-12-27-stage-2/README.md#desktop-budget)
persists. All 30 warm leg observations missed interval p95. Before
adoption, demonstrate a walking gain and continuous transitions in
motion, check navigation and cached shadows, then compare first use
and warm returns in alternating desktop pairs under the [protocol](../../README.md).
Fixed and adaptive window and fullscreen coverage across all lights,
desktop lifecycle and idle checks, the ten-minute desktop loop and
quiet Firefox timing remain open.
