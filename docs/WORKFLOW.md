# Working in Codex

Updated 2026-12-19. [Field guide](FIELDWORK.md) · [Milestones and estimates](TECHNICAL_RESEARCH.md) · [Architecture](ARCHITECTURE.md)

Use GPT-6.2 Sol at Standard speed for implementation and GPT-6.3 Astra for major design decisions. The user selects the model. This guide does not switch models automatically.

## Current checkpoint

1. **Done.** Agreed the selection rules and applied them to the December 18 OSM snapshot. The [initial street scene](survey/PRELIMINARY_SELECTION.md) includes 78 of the 97 buildings and leaves 19 out of the draft. The full survey register and its observations are preserved. Additional field checks can happen during an ordinary street walk.
2. **Done · P0.1.** The [local Docker command](survey/README.md#check-the-retained-snapshot) verified the retained snapshot's checksum and opened its OSM XML in a clean local clone.
3. **Done · P0.2.** The [building import](survey/README.md#import-and-review-the-buildings) joins the survey by OSM type and ID, verifies all 97 buildings and prepares the agreed 78-building draft. It verifies four City Hall courtyards and two parts and generates an overhead map and quality report.
4. **Done · P0.3.** The [City Hall walk](WALK.md) uses the imported building scene. The orientation map and overhead view show north up, the four courtyards remain open, and the tower and main block are separate meshes. The walking view supports mouse look, WASD and building collisions.
5. **Done · P0.4.** The [walk](WALK.md) includes streets, paths, plazas and fountains. Exported surfaces share boundaries without area overlaps. The connected walking area reaches all four sides of the study square and stops at its boundary.
6. **Done · P0.5.** GitHub Actions checks the snapshot, geometry, reproducible scene and built site. The [Cloudflare runbook](DEPLOYMENT.md) covers the untextured baseline release and URL checks.
7. **Done · P0.6.** The [walk benchmark](PERFORMANCE.md) compares Chrome and Firefox on the laptop GPU. The walk batches the surrounding buildings and redraws as needed.
8. **Done · P0 release.** The untextured walk was the first release at `subotica.pavliukov.com`. Stage four is preserved for the [portfolio case study](PORTFOLIO.md).
9. **Done · P1.1.** The December 19 review indexed 93 originals and selected 46 frames. The local report at `build/fieldwork/city-hall-review/review.md` records the selected views, remaining gaps and supplementary references for the tower, roof and both fountains. The originals are under `build/fieldwork/photos/city-hall/`.
10. **Done · P1.2.** The [Blue Fountain facade pilot](WALK.md#p12-blue-fountain-facade-pilot) uses frames 002 and 005–007 for the entrance, base and window rhythm. Local comparison screenshots from the same starting camera are under `build/p1.2/`. Chrome and Firefox completed the [P0 route on Intel UHD 620](PERFORMANCE.md#p12-facade-pilot).
11. **Done · P1.3.** [City Hall and surrounding windows](WALK.md#p13-city-hall-and-surrounding-windows) and the [theatre and library](WALK.md#p13-theatre-and-library-facades) use the P1.2 palette. Local street views are under `build/p1.3/`.
12. **Done · P1.4.** [Both fountains and street furniture](WALK.md#p14-fountains-and-street-furniture) are in the walk. The P0 route produced the same trajectory with the furniture in place. Local street and raised views are under `build/p1.4/`.
13. **Done · P1.5.** [Chrome and Firefox met the P0 route budgets](PERFORMANCE.md#p15-textured-walk) on Intel UHD 620. Chrome reached the 33.3 ms p95 limit twice. The [portfolio](PORTFOLIO.md#stages-four-to-six) pairs both views with P0.6.
14. **Done · P2.1–P2.5.** The [City Hall model](CITY_HALL_MODEL.md) uses procedural geometry for the tower and the pitched roof around the four courtyards.
15. **Done · P2.6–P2.7.** The [hardware walks](PERFORMANCE.md#p26-city-hall-integration) met the required budgets. [Stage six](PORTFOLIO.md#stage-six-camera-review) records the baseline views for P2.8 and remaining approximations.
16. **Done · P2.8.** The [three camera comparisons](PORTFOLIO.md#p28-camera-review) and [performance check](PERFORMANCE.md#p28-city-hall-check) cover the revised City Hall roof.

17. **Done · P3.1a.** The [theatre comparison](p3/THEATRE.md) records both P2.8 cameras and the missing roof step.
18. **Done · P3.1b.** The [roof study](p3/THEATRE.md#p31b--height-evidence) separates municipal height references from inferred roof boundaries and records the portico orientation issue.
19. **Done · P3.1c.** The [theatre comparison](p3/THEATRE.md#p31c--walk-comparison) covers the stepped volumes, west portico, seven views and remaining estimates.
20. **Done · P3.2a.** The [library comparison](p3/LIBRARY.md) records the estimated elevations, revised facades and four paired views.
21. **Done · P3.2b.** The [frontage queue and map](p3/FRONTAGES.md) rank 16 targets and locate the likely turret in 047 outside the study area.
22. **Done · P3.3a.** The [building audit](p3/AUDIT.md) reconciles 78 selected parents and 19 exclusions, checks blank walls and estimates the remaining work.
23. **P3.3b · Ref 37 complete.** The [Korzo comparison](p3/FRONTAGES.md#vojnich-palace) shows the street roof and pointed bay from three positions.
24. **P3.3b · Ref 13.** The [roof comparison](p3/FRONTAGES.md#korzo-corner-roof) supports shipping procedural caps.
25. **P3.3b · Batch E.** [Seven street fronts](p3/AUDIT.md#batch-e-window-check) gained generic windows. This left 24 buildings without windows.
26. **P3.3b · Batch H.** [Four street fronts](p3/AUDIT.md#batch-h-window-check) gained 36 generic windows. This left 20 buildings without windows.
27. **P3.3b · Batch I.** [Four fronts on Браће Радића](p3/AUDIT.md#batch-i-window-check) gained 39 generic windows. This left 19 buildings without windows.
28. **P3.3b · Batch J.** [Four fronts on Димитрија Туцовића](p3/AUDIT.md#batch-j-window-check) gained 60 generic windows. This left 15 buildings without windows.
29. **P3.3b · Batch K.** [Three fronts on Трг цара Јована Ненада](p3/AUDIT.md#batch-k-window-check) gained 12 generic windows. Ref 38 now has two confirmed rows. The observation date remains unknown.
30. **P3.3b · Ref 35.** The [Hausbrandt entrance](p3/FRONTAGES.md#hausbrandt-entrance) uses the clipped corner opposite ref 63.
31. **P3.3b · Hausbrandt terrace.** [The canopy sign and seating](p3/FRONTAGES.md#hausbrandt-terrace) include seven tables, fourteen chairs and two parasols.

The full sequence and acceptance checks are in [Milestones and estimates](TECHNICAL_RESEARCH.md).

### Brief review · 2026-12-19

The initial review covered sections 8–9 of the original project brief at
`6c8ac3f`. The deployment and monitoring checks below cover the production
release at `bcabc8e`.

| Deliverables | Evidence and gaps |
|---|---|
| 1–2 · Browser walk and navigation | Chrome loaded the [public walk](https://subotica.pavliukov.com/) and clean build. Both captured the mouse, moved the map marker with W and switched to overhead view. |
| 3, 5, 10 · Pipeline, Docker and reproduction | The [documented commands](DEPLOYMENT.md#verify-without-publishing) passed in a clean Git archive, including the Cloudflare dry run and local HTTP probe. The import verified 97 parents, 78 selected, four courtyards and two parts. Both scene outputs matched. All five Node test files passed for `bcabc8e`, including the browser reporting and Worker tests. |
| 4, 9 · AI and costs | [AI decisions](TECHNICAL_RESEARCH.md#ai-and-deterministic-work) and [cost controls](COST_ESTIMATE.md) cover development assistance and a zero API budget. No model calls in the walk or import. The workflow recommends Sol for implementation and Astra for design. Actual primary model usage is unverified. |
| 6 · CI/CD | [CI built and deployed `bcabc8e`](https://github.com/apavliukov/subotica-3d-explorer/actions/runs/50548347872). Docker ran the Node tests after import. Wrangler published the verified build on push to `main` with `DEPLOY_PRODUCTION=true`. The public release check passed. |
| 7 · Monitoring and logging | [Public walk availability](https://github.com/apavliukov/subotica-3d-explorer/actions/runs/50548469312) passed on manual dispatch. The workflow checks the page, JS, CSS and scene every 15 minutes with up to two retries. The [monitoring runbook](DEPLOYMENT.md#monitoring) covers alerts and Workers Logs. |
| 8 · Architecture | [Architecture](ARCHITECTURE.md) covers the pipeline and controls. Document the static asset routing, error-reporting Worker and separate availability and release checks. |

**Release mismatch resolved.** The earlier public and local builds shared a
scene but used different JavaScript bundles. At `bcabc8e`, `make check-live`
verified the public JS and CSS references and bytes against the clean build.
Cloudflare version `c6297d00-620a-4bf6-8c06-7e09e2fcac90` served
`index-r52hnwye.js` (616,721 bytes) and `index-DGZvxqGY.css` (4,096 bytes).
The scene SHA-256 remained
`d192af4694ef2aedbc2c6f328247494f363eae9f3e06f7cec746802cc4eea59a`.

**Production logging verified.** Blocking `scene.json` in one Chrome session
triggered a `scene` report. The Worker returned HTTP 204. The saved
`walk-client-error` event matched the browser's Ray ID `a6c9dec419301f09`.
After unblocking the request and reloading, Chrome rendered the 3D view
without errors.

### New session

For the client demo, review the [eastern and southern approaches](p3/FRONTAGES.md#eastern-and-southern-approaches)
from inside the walk. The [audit](p3/AUDIT.md) now covers all 76
visible parents, including the corner at Максима Горког.
Prioritize visible rooflines, wall colors and openings.
Use simplified procedural variations where evidence is missing. Keep
estimates out of the observation register. Record capture date and review
date separately for new references. See [field sources](FIELDWORK.md).

1. Reserve 4–8 person-hours for P3.3c per the [audit](p3/AUDIT.md#effort-model).
   Run the [route](PERFORMANCE.md) in Chrome and Firefox on the target GPU,
   compare against P2, fix regressions and record remaining approximations.
2. Update the architecture and release notes, including actual AI use and
   deviations from the brief. For the next release, confirm the automatic
   deployment and repeat the [public checks](DEPLOYMENT.md#verify-the-published-release).

Use the [P3.3b priorities](P2_P3_PLAN.md#p33--remaining-buildings-and-verification)
for the remaining capacity. Keep the library and historic theatre heights
and theatre datum open for fieldwork.

For this week, allow up to 90% of the total weekly quota for the project,
including usage already spent. Keep 10% unspent. Check actual usage after
the first change and before expanding scope. The [effort estimate](p3/AUDIT.md#effort-model)
is in person-hours. It cannot predict quota consumption. If usage is
unknown, keep optional detail queued and continue the main checks.

### Optional City Hall follow-up

Revisit the facades only if time and tokens permit.

- [ ] Compare the [P2.8 views](PORTFOLIO.md#p28-camera-review) with the
  [reference photos](CITY_HALL_MODEL.md#p28-reference-notes). Record any
  remaining differences in bay proportions, windows and entrances by facade.
- [ ] Correct the most visible discrepancies supported by the photos and
  compare the affected views again using the same cameras.

## When to switch

| Task | Model | Expected outcome |
|---|---|---|
| P0.1. Snapshot, Docker, versions, clean clone | Sol | One reproducible way to read the input |
| P0.2. XML parsing, survey joins, validation | Sol | List of differences from the research baseline |
| Changes to courtyard, part or projection rules | Astra if ambiguous | Decision tied to a specific ID and a test case. Stay with Sol when existing rules suffice |
| P0.3. First scene, camera, WASD | Sol | Correct map orientation, four courtyards and a separate tower |
| P0.4. Roads and collisions | Sol, then Astra for systemic failures | If fixing one intersection breaks another, give Astra both examples and return the agreed algorithm to Sol |
| P0.5. CI and deployment preparation | Sol | Reproducible build, local HTTP check and Cloudflare runbook |
| P0.6. Performance | Sol for measurement, Astra before an expensive redesign | Compare the same route before and after. Justify GLB or spatial chunks with measurements |
| P1.1. Photo review | Sol | The completed review indexes 93 originals, selects 46 frames and records coverage gaps |
| P1.2. Blue Fountain facade and shared palette | Sol | Compare the pilot with the photos and P0 scene before applying the palette more broadly |
| P1.3. Landmark facades | Sol, then Astra if photos from two angles support conflicting roofline, massing or facade geometry choices | Bring Astra the two views and the competing interpretations. Return the agreed geometry to Sol for implementation |
| P1.4. Fountains and street furniture | Sol, then Astra if fitting the fountain reference to the mapped footprint requires changing shared surface or collision rules | Bring Astra the reference, map footprint and proposed rule changes. Use the documented circular nozzle layout for the first New Fountain model |
| P1.5. Performance and comparison views | Sol, then Astra if two measured attempts leave a budget miss that calls for a rendering redesign | Compare the same P0 route and bring Astra the browser measurements and the rendering trade-offs |
| P2. Detailed City Hall tower | Astra for silhouette and roof-junction decisions, then Sol for implementation | Compare street and aerial views before committing to the custom model |
| P3. Surrounding buildings | Sol, with Astra for ambiguous volumes | Start with the National Theatre height, then check the library and remaining frontages |
| Any small, well-defined edit | GPT-6 Luna | Labels, table formatting or known test cases with unchanged logic |

**Astra trigger.** Switch when incompatible options affect both data and rendering, or when Sol has isolated a failure but made no progress in two meaningful attempts. Stay with Sol when inputs, rules and expected results are clear. Run bulk calculations in scripts.

Example handoff to Astra:

> Assembly lost one of four courtyards in relation/1180039. Here are ring IDs, areas before and after, and a minimal failing test. Find the cause and propose a check. Leave the code unchanged.

Record the resulting rule once and give Sol a link, affected ID and acceptance criterion. In a fresh chat, share only relevant sections and a short summary of earlier attempts. Keep XML out of prompts. Avoid parallel agents for routine tasks.

## Usage

[OpenAI Plus estimates](https://learn.chatgpt.com/docs/pricing?codex-pricing-plans=individual) at discovery time ranged from 18–150 local messages per five hours for Astra, 17–180 for Sol and 350–3,000 for Luna. Astra and Sol overlap. Switching to Sol does not guarantee savings. [Usage rules](https://help.openai.com/en/articles/20001275-agentic-tools-in-chatgpt) depend on plan, context and settings. Check Settings → Usage for remaining allowance and reset times. Do not assume independent quotas. The MVP [API budget](COST_ESTIMATE.md) is zero.

## Skills and tooling

Use Matt Pocock's skills selectively. Choose grilling (the installed equivalent of grill-me) for open decisions, codebase-design for module boundaries, prototype for experiments, diagnosing-bugs for reproducible failures, tdd for regression coverage and code-review for review. A small fix rarely needs the entire sequence.

Keep Superpowers available without duplicating planning. OpenSpec is available locally. Defer initialization until data format and client releases evolve independently. Keep the current contract in ARCHITECTURE.md and use tests to verify it.

For performance work, keep the [five stages](performance/PLAN.md) in the
repository, tasks and specs in GitHub Issues, and measurements in the
[audit archive](performance/README.md). Revisit an [OpenSpec](https://github.com/Fission-AI/OpenSpec)
pilot when the profiler export and its consumers need independent versions
or parallel changes repeatedly conflict. Start with one compatibility
change and decide which document owns the contract before adoption.

| Area | Choice |
|---|---|
| OpenStreetMap | Invoke [$osm-building-survey](../.agents/skills/osm-building-survey/SKILL.md) for geometry and field checks. If discovery is stale, open the linked file. The skill supports any region. This project's boundary, IDs and expected counts live in [DATA_SOURCES.md](DATA_SOURCES.md) |
| Geospatial Python | Use the same skill and specific library documentation. [GeoMaster](https://www.skills.sh/eturkes/claude-scientific-skills/geomaster) covers more disciplines than this task needs |
| Three.js | Use `threejs-fundamentals` for scene setup, `threejs-materials` for surfaces, `threejs-textures` for UVs and color spaces, and `threejs-shaders` for custom GPU effects. Check r186 examples against the pinned r187 API with Context7. |
| Three.js performance | [Benchmark each meaningful change and archive the results](performance/README.md) |
| Blender | Use [blender-architecture](../.agents/skills/blender-architecture/SKILL.md) for photo references, mesh placement and static GLB export. |

### Local tools verified on 2026-12-19

The four Three.js skills are user-level Markdown references from
[cloudai-x/threejs-skills](https://github.com/cloudai-x/threejs-skills/tree/0e181866f095b5f06d005133876e926515390d95/skills)
(MIT). To reproduce, install the four named directories from that revision
under `~/.codex/skills/`. Check content, license, version, commands and
dependencies before updating.

[Blender 4.5.18 LTS](https://download.blender.org/release/Blender4.5/)
runs locally via `blender`. The Linux x64 archive matched the official SHA-256.
The project skill uses bundled Python in background mode without an MCP server.
A 2 m cube at (1, 2, 3) exported as the only mesh and loaded in Three.js
r187 at (1, 3, −2) with all dimensions preserved. Blender is optional for
asset authoring. The browser and production build need no Blender installation.
