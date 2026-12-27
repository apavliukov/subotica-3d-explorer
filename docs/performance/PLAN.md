# Five stages for a more detailed browser walk

Start from the [December audit](audits/2026-12-26-uhd620/README.md).
The stages are planned work. Track implementation in GitHub Issues.
For every significant change run the [comparison and archive routine](README.md).
Use the last accepted build as control and retain the stage starting build
to catch cumulative losses. Keep experiments independently reversible.

## 1. Stabilize measurement and walking

Closed on 2026-12-26 by maintainer decision ([issue 2](https://github.com/apavliukov/subotica-3d-explorer/issues/2)).
The paired runner and replay checks are in use. See the [archive](README.md)
for desktop variation and the Xvfb thermal loop. Remaining work from 1.4
and 1.5 moves to stage 2 acceptance. Quiet desktop variance, Firefox timing,
desktop thermal behavior and the cause of occasional stalls remain open.
Use the measured deficits as the baseline. Keep default detail unchanged.

- [x] 1.1 Version the input route in site/scripts/walk-bench.cjs. Replace
  the blocked first leg with verified waypoints. Assert positions and
  collision clearance. Test a blocked path deliberately. Run reset, resize,
  capture release and overhead checks even when a leg fails.
- [x] 1.2 Preserve the current automatic route for comparison. Add a second
  route in site/src/profile/tour.js approaching the portal, walking along
  the facade and looking up at the clock. Cover the yellow corner, both
  fountains and the park exit. Test camera position, pitch and stage timing.
- [x] 1.3 Record effective scale, buffer dimensions and route version for
  both modes. Add reproducible summaries for rolling seconds, p95, pauses,
  missing timers and partial runs. Test against saved samples and synthetic
  stalls. Make hardware runs repeatable locally and save reports even on
  assertion failure. Keep deterministic tests independent of GPU speed.
- [ ] 1.4 Compare Chrome desktop and Xvfb on Intel. Trace presentation
  separately if interval spikes persist with low GPU and CPU times. Include
  a blank canvas control and a Firefox desktop check. Separate system load,
  first uploads and sustained shader cost. Address each verified bottleneck.
- [ ] 1.5 Publish paired reference runs and a ten-minute thermal check.

**Exit** — valid routes, trustworthy reports and known variance. Carry any
budget shortfall into stage 2 as the first optimization target.

## 2. Recover time at equal visual quality

[Experiments reviewed](audits/2026-12-27-stage-2/README.md). Desktop budget still unmet under [issue 3](https://github.com/apavliukov/subotica-3d-explorer/issues/3).

- [x] 2.1 Measure the scene and effect passes separately. At golden hour
  compare lens off as a diagnostic, fewer bloom levels, then a vignette
  merged at the same point in linear colour. Inspect window bars and tiles.
- [x] 2.2 Hide garden posts only for a cost estimate. If meaningful, compare
  the current batch with spatial segments, then simplified distant posts.
  Check oblique angles, gaps, silhouettes and shadow continuity before
  extending the fence. Measure extra draw calls.
- [x] 2.3 Repeat independently for tree crowns. Test projected-size levels
  of detail (LOD) with different entry and exit thresholds. Walk back and
  forth across each threshold. Check the opening flight and overhead map.
- [x] 2.4 Compare per-frontage culling at City Hall with the merged relief.
  Only test conservative occlusion behind buildings if scene cost warrants
  it. Bypass street occlusion in flight and overhead. Avoid repeating the
  inconclusive depth pre-pass and distant-material trials without new evidence.

**Exit** — record savings per experiment and combined. Confirm the budget
on the desktop before expanding default detail. Keep failing variants off.

## 3. Increase architectural and sculptural detail

- [ ] 3.1 Select one documented entrance bay. Capture the doorway,
  cross-square view, lateral approach and flight under all lights.
  Compare procedural geometry, baked ornament and a hybrid. Preserve
  front-to-back order and remove covered faces.
- [ ] 3.2 Model arches, deep reveals, cornices and silhouettes. Try Blender
  offline for complex ceramic relief, normals and local occlusion without
  directional light. Compare texture memory, mip stability and requests.
  Follow [ADR 0005](../adr/0005-procedural-buildings-instead-of-blender.md)
  before shipping a different asset format.
- [ ] 3.3 Gate nearby sections by projected size. Use the entrance, windows,
  roof ceramics and tower as successive trials. Check first-turn uploads
  because warm-up disables frustum culling. Keep collisions unchanged.
- [ ] 3.4 Pilot a closer Jovan Nenad mesh with the existing distant model
  and collider. Compare garden sculptures separately before adding more.

**Exit** — visible improvement from walking height, stable transitions,
unchanged navigation and paired evidence for each retained tier.

## 4. Introduce motion one change at a time

Each row requires its own before/after run and saved decision before the
next row. Counts are trial sizes. If a row regresses, reduce its scope
or switch it off and repeat. Do not combine unmeasured additions.

| Step | Single trial | Specific checks |
| --- | --- | --- |
| 4.1 | One flock of 12 instanced birds | Phase wing motion on GPU. Check sky, rooftops and exit from view. |
| 4.2 | Four pedestrians on authored paths | Stagger shared clips. Check feet, walls, path crossings and close turns. |
| 4.3 | Increase to 12 pedestrians only | Compare CPU, uploads and calls against four. Track a crowded view. |
| 4.4 | Distant simplified poses | Compare with the same count. Inspect gait and LOD switches. |
| 4.5 | Small contact shadows | Check grounding at all lights and after switching time. |
| 4.6 | Wind on one group of trees | Inspect edges, shimmer and idle cost away from water. |
| 4.7 | One animated flag | Check fabric motion near and far and idle behavior. |
| 4.8 | One cyclist | Check path timing, occlusion and close passes. |
| 4.9 | One short local event | Measure the busiest second and verify return to idle. |
| 4.10 | Combined accepted features | Compare against the end of stage 3 on the busiest route for ten minutes. |

Reuse the animation clock and water visibility rules. Stop work when hidden,
paused, overhead or outside active views. Reconstruct motion on re-entry.
Keep actors out of the cached 4096² sun shadow map and verify no stale
silhouettes. Test the same view with water visible and absent. Preserve
zero settled draws where nothing visible moves.

**Exit** — each addition and the cumulative result pass the budget and
quality comparison. Keep measured population limits per device tier.

Before starting 5.1, report stages 1–4 in detail to the maintainer in
Russian in chat. Include measurements against targets, accepted and
rejected changes, missing coverage and links to the audits.

## 5. Compare browser rendering technologies


Use one identical slice with the portal, water, moving people and evening
lighting. Compare output captures, frame tails, cold start, memory and
development effort. No alternative backend was benchmarked here.

- Keep Three.js/WebGL 2 as control. Move procedural generation and baking
  offline if startup becomes limiting. This alone cannot reduce steady
  shading cost.
- Test [Three.js WebGPU](https://threejs.org/manual/pages/webgpurenderer)
  if submission or crowd updates grow expensive. Verify the actual backend.
  Budget for rewriting water and sky shader hooks and the effects stack.
- Consider Babylon.js or PlayCanvas for an asset workflow trial, or a
  custom WebGPU renderer for specialized visibility and crowd processing.
  Require measured wins before porting the city.
- Screen Godot web and Unity web builds for browser compatibility, transfer
  and startup before a full trial. Native-only replacements, including
  Unreal desktop, fall outside the browser requirement.

- [x] 5.1 Freeze the same scene slice, cameras, interactions and visible quality.
- [ ] 5.2 Compare the control and one WebGPU prototype on UHD 620. Record
  fallback behavior, shader warm-up, input latency and browser coverage.
- [ ] 5.3 Batch a stronger-laptop comparison and mobile smoke test. Expand
  to other candidates only for a measured limitation the prototype leaves open.
- [x] 5.4 Record a keep or migrate decision with costs, evidence, browser
  fallback and rollback plan in [ADR 0008](../adr/0008-keep-webgl-2.md).

The [backend probes](audits/2026-12-27-browser/README.md) leave 5.2 open
until native WebGPU is available on UHD 620. Step 5.3 awaits device access.

**Exit** — retain the current browser walk unless a candidate shows
repeatable benefits at equivalent quality and preserves access by URL.
