# Working in Codex

Recommendations dated 2026-12-18. [Field guide](FIELDWORK.md) · [Milestones and estimates](TECHNICAL_RESEARCH.md) · [Architecture](ARCHITECTURE.md)

**Start with GPT-6.2 Sol at Standard speed.** Reserve GPT-6.3 Astra for the main design decisions described in the brief. The user selects the model. This guide does not switch models automatically.

## Current checkpoint

1. **Done.** Agreed the selection rules and applied them to the December 18 OSM snapshot. The [initial street scene](survey/PRELIMINARY_SELECTION.md) includes 78 of the 97 buildings and leaves 19 out of the draft. The full survey register and its observations are preserved. Additional field checks can happen during an ordinary street walk.
2. **Done · P0.1.** The [local Docker command](survey/README.md#check-the-retained-snapshot) verified the retained snapshot's checksum and opened its OSM XML in a clean local clone.
3. **Done · P0.2.** The [building import](survey/README.md#import-and-review-the-buildings) joins the survey by OSM type and ID, verifies all 97 buildings and prepares the agreed 78-building draft. It verifies four City Hall courtyards and two parts and generates an overhead map and quality report.
4. **Done · P0.3.** The [City Hall walk](WALK.md) uses the imported building scene. The orientation map and overhead view show north up, the four courtyards remain open, and the tower and main block are separate meshes. The walking view supports mouse look, WASD and building collisions.
5. **Done · P0.4.** The [walk](WALK.md) includes streets, paths, plazas and fountains. Exported surfaces share boundaries without area overlaps. The connected walking area reaches all four sides of the study square and stops at its boundary.
6. **Prepared · P0.5.** GitHub Actions checks the snapshot, geometry, reproducible scene and built site. The [Cloudflare runbook](DEPLOYMENT.md) covers the untextured baseline release and URL checks.
7. **Done · P0.6.** The [walk benchmark](PERFORMANCE.md) compares Chrome and Firefox on the laptop GPU. The walk batches the surrounding buildings and redraws as needed.
8. **Next · P0 release.** Publish the untextured walk at `subotica.pavliukov.com`. Stage four is preserved for the [portfolio case study](PORTFOLIO.md).
9. **P1.** Follow the [photo brief](VISUAL_SURVEY.md) and add materials and recognizable details. Use the stage-four views as the visual comparison.

The full sequence and acceptance checks are in [Milestones and estimates](TECHNICAL_RESEARCH.md).

### New session

Select **GPT-6.2 Sol at Standard speed** for P1.

> Publish and verify the untextured release first. Start P1 from the visual survey and portfolio notes. Use the walk benchmark as the performance baseline and preserve the retained snapshot and survey register.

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
| P1–P2. Materials and City Hall | Sol for repeated props, Astra for silhouette analysis | Identify details from personal photos at two angles. Check scale and rendering cost |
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
