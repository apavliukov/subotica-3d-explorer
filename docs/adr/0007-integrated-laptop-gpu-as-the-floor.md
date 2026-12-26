# Treat an integrated laptop GPU as the performance floor

Target set 2026-12-18 and revised 2026-12-21. Recorded retrospectively on
2026-12-22.

The walk should open on an ordinary laptop, so new detail is judged on a Core
i7-8550U with Intel UHD 620, aiming for about 30 FPS in a normal window. The
look is stylized on purpose: geographically accurate, not photorealistic. The
early target of 100,000 triangles stopped being a hard limit on 2026-12-21.
Profiling on this laptop shows that shading close walls and the number of
pixels matter most.

## Update on 26 December 2026

Aim for 40 FPS on average and at least 30 sustained. Apply the
[budget and comparison protocol](../performance/README.md) to each
meaningful rendering change. Keep triangle counts as diagnostic data.

## Consequences

- The walk draws on demand. Continuous drawing needs a reason, such as
  movement or water in view during a walk.
- Resolution drops while moving when the frame rate falls, and a sharp frame
  follows once the view is still.
- Ambient occlusion stays off by default. Bloom is on only at golden hour and
  dusk.
- A visual change that costs frame time needs a measurement on this laptop.

Sources: [Performance](../PERFORMANCE.md), [technical research](../TECHNICAL_RESEARCH.md#asset-sizes-and-performance).
