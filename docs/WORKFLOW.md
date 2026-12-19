# Working in Codex

Recommendations dated 2026-12-18. [Field guide](FIELDWORK.md) · [Milestones and estimates](TECHNICAL_RESEARCH.md) · [Architecture](ARCHITECTURE.md)

Use GPT-6.2 Sol at Standard speed for implementation and GPT-6.3 Astra for major design decisions. The user selects the model. This guide does not switch models automatically.

## Current checkpoint

1. **Done.** Agreed the selection rules and applied them to the December 18 OSM snapshot. The [initial street scene](survey/PRELIMINARY_SELECTION.md) includes 78 of the 97 buildings and leaves 19 out of the draft. The full survey register and its observations are preserved. Additional field checks can happen during an ordinary street walk.
2. **Done · P0.1.** The [local Docker command](survey/README.md#check-the-retained-snapshot) verified the retained snapshot's checksum and opened its OSM XML in a clean local clone.
3. **Done · P0.2.** The [building import](survey/README.md#import-and-review-the-buildings) joins the survey by OSM type and ID, verifies all 97 buildings and prepares the agreed 78-building draft. It verifies four City Hall courtyards and two parts and generates an overhead map and quality report.
4. **Done · P0.3.** The [City Hall walk](WALK.md) uses the imported building scene. The orientation map and overhead view show north up, the four courtyards remain open, and the tower and main block are separate meshes. The walking view supports mouse look, WASD and building collisions.
5. **Done · P0.4.** The [walk](WALK.md) includes streets, paths, plazas and fountains. Exported surfaces share boundaries without area overlaps. The connected walking area reaches all four sides of the study square and stops at its boundary.
6. **Done · P0.5.** GitHub Actions checks the snapshot, geometry, reproducible scene and built site. The [Cloudflare runbook](DEPLOYMENT.md) covers the untextured baseline release and URL checks.
7. **Done · P0.6.** The [walk benchmark](PERFORMANCE.md) compares Chrome and Firefox on the laptop GPU. The walk batches the surrounding buildings and redraws as needed.
8. **Done · P0 release.** The untextured walk is live at `subotica.pavliukov.com`. Stage four is preserved for the [portfolio case study](PORTFOLIO.md).
9. **Done · P1.1.** The December 19 review indexed 93 originals and selected 46 frames. The local report at `build/fieldwork/city-hall-review/review.md` records the selected views, remaining gaps and supplementary references for the tower, roof and both fountains. The originals are under `build/fieldwork/photos/city-hall/`.
10. **Done · P1.2.** The [Blue Fountain facade pilot](WALK.md#p12-blue-fountain-facade-pilot) uses frames 002 and 005–007 for the entrance, base and window rhythm. Local comparison screenshots from the same starting camera are under `build/p1.2/`. Chrome and Firefox completed the [P0 route on Intel UHD 620](PERFORMANCE.md#p12-facade-pilot).
11. **Done · P1.3.** [City Hall and surrounding windows](WALK.md#p13-city-hall-and-surrounding-windows) and the [theatre and library](WALK.md#p13-theatre-and-library-facades) use the P1.2 palette. Local street views are under `build/p1.3/`.
12. **Done · P1.4.** [Both fountains and street furniture](WALK.md#p14-fountains-and-street-furniture) are in the walk. The P0 route produced the same trajectory with the furniture in place. Local street and raised views are under `build/p1.4/`.
13. **Done · P1.5.** [Chrome and Firefox met the P0 route budgets](PERFORMANCE.md#p15-textured-walk) on Intel UHD 620. Chrome reached the 33.3 ms p95 limit twice. The [portfolio](PORTFOLIO.md#stages-four-to-six) pairs both views with P0.6.
14. **Done · P2.1–P2.5.** The [City Hall model](CITY_HALL_MODEL.md) uses procedural geometry for the tower and the pitched roof around the four courtyards.
15. **Done · P2.6–P2.7.** The [hardware walks](PERFORMANCE.md#p26-city-hall-integration) met the required budgets. [Stage six](PORTFOLIO.md#stage-six-camera-review) records the baseline views for P2.8 and remaining approximations.
16. **Done · P2.8.** The [three camera comparisons](PORTFOLIO.md#p28-camera-review) and [performance check](PERFORMANCE.md#p28-city-hall-check) cover the revised City Hall roof.

The full sequence and acceptance checks are in [Milestones and estimates](TECHNICAL_RESEARCH.md).
17. **Done · P3.1a.** The [theatre comparison](p3/THEATRE.md) records both P2.8 cameras and the missing roof step.
18. **Done · P3.1b.** The [roof study](p3/THEATRE.md#p31b--height-evidence) separates municipal height references from inferred roof boundaries and records the portico orientation issue.
19. **Done · P3.1c.** The [theatre comparison](p3/THEATRE.md#p31c--walk-comparison) covers the stepped volumes, west portico, seven views and remaining estimates.
20. **Done · P3.2a.** The [library comparison](p3/LIBRARY.md) records the estimated elevations, revised facades and four paired views.
21. **Done · P3.2b.** The [frontage queue and map](p3/FRONTAGES.md) rank 16 targets and locate the likely turret in 047 outside the study area.
22. **Done · P3.3a.** The [building audit](p3/AUDIT.md) reconciles 78 selected parents and 19 exclusions, checks blank walls and estimates the remaining work.

### New session

Start with a short completion check against the project brief. Verify
the public walk, clean rebuild, data pipeline, CI and deployment,
monitoring, AI usage notes, costs and reproduction instructions. Record
any gaps and address blockers first. Preserve time for the P3.3c route,
both browser runs, regression fixes and documentation.

Use the [P3.3b priorities](P2_P3_PLAN.md#p33--remaining-buildings-and-verification)
for the remaining capacity. Begin with the silhouette of ref 37 on Корзо,
then reassess after its paired views and tests. Keep the library and
historic theatre heights and theatre datum open for fieldwork.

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

| Area | Choice |
|---|---|
| OpenStreetMap | Invoke [$osm-building-survey](../.agents/skills/osm-building-survey/SKILL.md) for geometry and field checks. If discovery is stale, open the linked file. The skill supports any region. This project's boundary, IDs and expected counts live in [DATA_SOURCES.md](DATA_SOURCES.md) |
| Geospatial Python | Use the same skill and specific library documentation. [GeoMaster](https://www.skills.sh/eturkes/claude-scientific-skills/geomaster) covers more disciplines than this task needs |
| Three.js fundamentals | Start with Three.js documentation and Context7. Compare the [existing skill](https://www.skills.sh/akillness/jeo-skills/threejs-fundamentals) against the pinned version if camera or scene issues recur |
| Three.js performance | Repeat the [walk benchmark](PERFORMANCE.md) as the scene grows |
| Blender and shaders | Wait for a concrete art task |

No third-party skills were installed during discovery. Check content, license, version, commands and dependencies before installing one. Create new skills for repeated decisions. Keep reusable procedures independent of local reference data. Installation alone does not guarantee token savings.
