# Subotica 3D Explorer technical discovery

2026-12-18 · [Data and methodology](DATA_SOURCES.md) · [Architecture](ARCHITECTURE.md) · [Budget](COST_ESTIMATE.md)

[Model and skill choices](WORKFLOW.md) · [Field survey and data preparation](FIELDWORK.md)

**Recommendation.** Start with a simple untextured walk around City Hall. The source provides real outlines, courtyards, two parts of different heights and mapped plaza surfaces. Street-level recognizability is the biggest uncertainty. Visual fidelity and frame rate still require testing.

## Feasibility

**Verified.** The 9 ha inventory contains 97 building objects, 104 movement lines and nine pedestrian polygons. Rendering the full inventory with City Hall replaced by two parts would yield 98 main volumes. Final scene selection is pending. The proposed [Three.js renderer](https://threejs.org/docs/pages/WebGLRenderer.html) requires WebGL 2. [ExtrudeGeometry](https://threejs.org/docs/pages/ExtrudeGeometry.html) adds depth to a flat shape, like lifting a floor plan to wall height. [PointerLockControls](https://threejs.org/docs/pages/PointerLockControls.html) handles mouse look. Walking and collision rules need separate implementation.

**Assumption.** Flat terrain and planar collision checks should suffice for streets without accessible interiors. Check slopes, steps and arches through personal observation before adding detail. An undersized main block or blocked pedestrian passage could hurt realism more than missing textures.

## Asset sizes and performance

**Measured input only.** The buffered XML was 1.74 MB or 207 KB gzipped before filtering. Visitors will not download it. The estimates below assume transfer compression for text and a cold cache. Verify actual hosting responses.

| Asset | Estimated transfer |
|---|---:|
| HTML, CSS, application and selected Three.js modules | 0.2–0.4 MB |
| JSON outlines, surfaces, points and properties | 0.05–0.3 MB |
| Total untextured prototype | 0.25–0.7 MB |
| Additional shared textures | 0.5–2 MB |
| Additional City Hall GLB excluding shared textures | 0.5–2 MB |
| Total detailed version | 1.25–4.7 MB |

**Basis.** An assumed 10,000 vertices × two coordinates × eight characters gives about 160 KB before separators and tags. Road buffering changes the vertex count. A plain 20-corner extrusion uses about 40 wall triangles and 36 cap triangles. For 98 such volumes that is roughly 7,500 triangles before bevels, courtyards or decoration. Reserve capacity for props. One uncompressed 1024² RGBA texture takes 4 MiB of GPU memory before mipmaps, even when the downloaded file is small.

**Targets pending benchmarks.** Desktop Chrome or Firefox with WebGL 2, integrated graphics, keyboard and mouse. Start at 1280×720 with pixel ratio 1. Aim for ≤100 draw calls per frame, ≤100,000 visible triangles, ≤64 MiB of textures and 60 fps with 30 fps acceptable. Instance repeated geometry and disable building bevels. Cap initial transfer at 5 MB. At 10 Mbps, 5 MB takes around four seconds to transfer alone.

**Test procedure.** Record GPU, browser and resolution. Run three cold starts at 10 Mbps, targeting control within six seconds. Walk for one minute from the square along the main block to a corner with a tower view and back. Check wall stops, surface flicker and gaps. Measure 95th percentile frame time (target ≤33.3 ms), transferred bytes, calls and triangles. Repeat in both browsers. For slow frames, disable props first, then reduce resolution and batch materials. Compare with baseline.

[P0.6 benchmark and rendering changes](PERFORMANCE.md)

## AI and deterministic work

| Task | Approach |
|---|---|
| Understanding a new stack, code discussion and test design | Astra via Codex for design questions and overlooked cases. Follow the [model guide](WORKFLOW.md) for routine work |
| Coordinate transforms, courtyards, surfaces, widths, heights and reports | Deterministic Python rules with reproducible output |
| Classifying a few personal photos | Start manually. Astra may suggest window patterns, colors, roof form and uncertainties. Keep photo IDs and review results |
| Real dimensions | Measurements or reliable sources. A single unscaled photo cannot establish accurate dimensions |
| Tower detail | Astra can outline components. Model in Blender if useful and check from two viewpoints |
| Movement, collisions and rendering | Browser JavaScript without runtime model requests |

## Risks and early checks

1. **Wrong heights.** 88 parent objects lack both height and floor count. Account for City Hall parts separately. Check 5–10 prominent facades and report provenance.
2. **Broken geometry.** Verify four courtyards and part coverage before rounding. Expand incomplete extracts. Keep courtyard holes open.
3. **Strips across a plaza.** No mapped line widths. Test full widths of 2 m for walking, 2.5 m for cycling, 4 m for service roads and 6 m for other roads. Check overhead geometry and remove duplicate surfaces.
4. **Empty horizon.** Retain the 38 boundary footprints intact in the inventory. If the horizon ends abruptly, add a background row from the buffer while preserving walking bounds.
5. **External services and rights.** Test offline map processing, attribution, licensing and absence of secrets. Use solid materials until photo rights are clear.

## Prioritized implementation plan

Active hours for one PHP/Laravel developer learning Python and 3D. Includes tool familiarization and excludes waiting and field trips.

| Priority | Stage | Acceptance check | Hours |
|---|---|---|---:|
| P0.1 | Docker, pinned data and licenses | Clean clone opens the verified snapshot | 4–6 |
| P0.2 | Python import and overhead review | Metric coordinates, courtyards and parts verified, baseline differences explained | 8–14 |
| P0.3 | First City Hall walk | Separate tower and main block, mouse look, walking and walls | 8–12 |
| P0.4 | Full square and surfaces | Walk without surface conflicts or escaping the bounds | 10–16 |
| P0.5 | CI and Cloudflare Workers Static Assets preparation | Reproducible build, attribution and local HTTP checks, and a deployment runbook | 5–9 |
| P0.6 | Laptop testing | Two browsers, measurements and critical fixes | 4–8 |
| P0 release | First public version of the untextured walk | Cloudflare custom domain, public HTTP and browser checks, and preserved portfolio reference frames | Included in P0.5 |
| P1.1 | Review the collected photo references (done) | The local fieldwork report indexes 93 originals, selects 46 frames and records supplementary references and gaps. | |
| P1.2 | Prototype the Blue Fountain facade and establish the shared palette | Compare City Hall's entrance arches, window rhythm, stone base and wall colors with frames 002 and 005–007 and the P0 scene at the same viewpoint. Extend the palette to walls, bases, roofs and paving and check paving scale and transitions. | |
| P1.3 | Make the landmark facades recognizable | Check City Hall's facade rhythm, main openings, roof color and tower silhouette from two street views. Give the theatre and library their characteristic facades and use repeated windows on surrounding buildings. | |
| P1.4 | Add square details | Match the Blue Fountain and New Fountain to their references. Place reusable benches, lamps and trees at checked positions and scales. Verify that the existing walking route remains usable. | |
| P1.5 | Verify the textured walk | Repeat the P0 Chrome and Firefox benchmark on Intel UHD 620. Check an initial compressed transfer of at most 5 MB and a walking 95th-percentile frame interval of at most 33.3 ms. Capture the matching street and north-up overhead portfolio views. | |
| P2.1–P2.7 | [City Hall tower and roof](P2_P3_PLAN.md) | Compare silhouettes and roof junctions, verify performance and capture stage six | 12–30 |
| P2.B | Optional API pilot | Five samples, caching, spend log and manual effort comparison | 3–6 |
| P3 | [Surrounding buildings](P2_P3_PLAN.md#p3--surrounding-buildings) | Check theatre height first, then library and remaining frontages | After audit |
| P4 | [Lighting and materials](P2_P3_PLAN.md#p4--lighting-and-materials) | After P3.3c, compare a fixed City Hall view and benchmark the walk in both browsers | After P3 review |

First walk in 20–32 cumulative hours. Public technical MVP in 39–65 hours. P1 is estimated at 8–16 hours in total, bringing the cumulative estimate to 47–81 hours. P2 through P4 are excluded from these totals. The optional API pilot is independent of the modeling work.
