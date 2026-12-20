# P2–P4 delivery plan

P2 covers City Hall. P3 starts with the reported National Theatre height
discrepancy and continues around the square. The optional API pilot can run
independently. Neither milestone depends on paid services.

## P2 — City Hall tower and roof

Start from [P1.5](PERFORMANCE.md#p15-textured-walk) at commit `093c455`.
Keep the retained OSM snapshot, register, imported footprints, four open
courtyards, collision boundaries and walking route unchanged. Model the
tower and main block separately. The mapped tower tip is 76 m. The main
block's 13.2 m is an estimate from four floors. Document the eave and ridge
assumptions before adding a roof to that volume.

### P2.1 — Architectural references · 1–2 h

See the [City Hall model notes](CITY_HALL_MODEL.md) with a component diagram, proportions,
source IDs and uncertainties. Use the December 19 local review in
`build/fieldwork/city-hall-review/review.md`.

| Reference | Decision it supports |
| --- | --- |
| 002–004 and 050 | Frontage and corner alignment. The tower top is cropped. |
| 033 and 15:33:49 | Compare the park and Blue Fountain silhouettes. Branches obscure part of 033. |
| 15:33:00 and 15:35:09 | Roof layout and tower junction |
| 15:33:27 | Gallery, clock faces, roof slopes and tile pattern |

Start with these views. Seek a clear full profile from the park or Liberty
Square if the second silhouette remains ambiguous. Separate mapped values,
measurements and visual estimates. Record which details remain hidden.

### P2.2 — Prototype and modeling decision · 1–3 h

Block out the shaft, gallery, clock section, roof and spire using the
existing procedural model. Compare two street views and an oblique aerial
view before committing to a format. Check the base against relation
21304031 v1 and the tip against 76 m. Record the decision in the model notes.

| Option | When to choose it |
| --- | --- |
| Procedural Three.js | Simple profiles reproduce the silhouette and give a compact build. |
| Blender to GLB | The roof junction or ornament needs direct mesh editing. |
| Blender Python to GLB | Repeated variants justify maintaining an export script. |

Keep P1 facades and ordinary buildings procedural. If adopting GLB, keep
the editable source under `assets/city-hall/`, export to
`site/public/models/city-hall-tower.glb`, include it in the production
build and verify the served asset. Keep the P1 tower available on load
failure. Display only one tower at a time.

### P2.3 — Tower geometry · 3–7 h

See the [completed geometry and camera comparison](CITY_HALL_MODEL.md#p23-tower-geometry).

Match the silhouette first. Shape the base and shaft, grouped recessed
windows, projecting cornices, gallery openings and rails, clock surrounds,
roof transitions and spire. Compare untextured renders with the two street
references. Aim for at most 20,000 additional triangles.

### P2.4 — Main roof and junction · 2–5 h

See the [completed roof and junction checks](CITY_HALL_MODEL.md#p24-main-roof-and-junction).

Build the slopes, ridges, gables and tower junction around the four courts
of relation 21304032 v3. Check street, raised and north-up views for gaps,
flicker, intersections and covered courtyards. Aim for at most 12,000
additional triangles. Recheck the tower silhouette against the new roof.

### P2.5 — Materials and detail · 2–5 h

See the [material comparison and asset sizes](CITY_HALL_MODEL.md#p25-materials-and-detail).

Reuse the P1 palette and shared materials. Prioritize the ceramic roof
pattern, plaster, stone, metal and glass at walking distance. Add clock
hands and markings, trim, railings and ceramic accents where visible.
Use small shared texture atlases if needed. Compare the same cameras
before and after detailing and record asset sizes.

### P2.6 — Integration and performance · 2–4 h

See the [integration checks and hardware results](PERFORMANCE.md#p26-city-hall-integration).

Check scale, orientation, minimap, view switching, wall stops and the P0
trajectory. For GLB, test a missing asset and successful replacement.
Repeat the [benchmark protocol](PERFORMANCE.md) after substantial geometry
changes and at completion. Use the same browser backends as P1.5 on Intel
UHD 620, 1280×720 at DPR 1, three cold loads at 10 Mbps and the one-minute
walk. Count instanced geometry. Chrome reached 33.3 ms twice in P1.5.

| Metric | P2 planning target | Project limit |
| --- | ---: | ---: |
| Compressed startup | ≤3 MB total, including ≤1.5 MB GLB and ≤1 MB new textures if used | ≤5 MB |
| Median cold load | ≤6 s | ≤6 s |
| Peak submitted triangles | ≤85,000 | ≤100,000 |
| Peak draw calls | ≤15 above the matching P1.5 view | ≤100 |
| Texture memory | ≤64 MiB | ≤64 MiB |
| Walking mean FPS | 60 preferred | ≥30 |
| Walking p95 interval | ≤33.3 ms | ≤33.3 ms |

If a budget slips, isolate the expensive component. Batch compatible
geometry and materials, simplify hidden details and reduce texture cost.
Consider distance-based detail only if measurements justify it. After two
unsuccessful measured attempts, review the rendering design with Astra.

### P2.7 — Portfolio and sign-off · 1–4 h

See the [completed stage six review](PORTFOLIO.md#stage-six-camera-review).

Add stage six to the [portfolio](PORTFOLIO.md). Pair the default street
and north-up views with P0.6 and P1.5. Capture the Blue Fountain, park,
Liberty Square and a raised 45° view as well. Record camera settings,
build, attribution, benchmark results and remaining approximations.
Check the final screenshots against the P2.1 references.

P2.1–P2.7 total **12–30 active hours**, excluding field trips and waiting.

### P2.8 — Architectural fidelity pass

The [P2.7 captures](PORTFOLIO.md#stage-six-camera-review) are the baseline.
Use the [five new references](CITY_HALL_MODEL.md#p28-reference-notes)
for one focused pass before P3.1. The original time estimate excludes this work.

1. Add the small pointed turret immediately right of the north entrance.
2. Shape the scalloped entrance gable and its pale trim.
3. Give the projecting corner bays hipped roofs and finials.
4. Replace the uniform tile repeat with white and green ridge bands.
5. Refine the curved copper profile around the clock and gallery.

Reuse procedural Three.js geometry and shared materials. Parameterize the
roof and finial profiles. Include side-wing lanterns only if they can reuse
that geometry. Defer fine ironwork, relief carving and the coat of arms.
Use the supplied evidence without a new reference search.

Compare the Blue Fountain, park and raised 45° cameras at the
[P2.7 settings](PORTFOLIO.md#capture-settings-and-sign-off). Check the
roof junctions, four open courts, 76 m tip and unchanged collision route.
Run the City Hall tests and check submitted triangles including instances,
draw calls, texture memory and compressed startup against P2.6. Refresh
the portfolio once after review. If the counts stay in budget and the
walk remains smooth, repeat the full hardware benchmark after P3.
Investigate regressions immediately. Keep P2.6 timings attributed to their
original build.

## P2.B — Optional API pilot · 3–6 h

Compare manual and assisted review on the same five buildings of varying
complexity. Record visible floors, window groups, materials, roof form,
uncertainty and evidence. Compare review time including corrections, errors,
cost and usefulness for facade generation. Keep suggestions out of automatic
builds. Expand only if review time falls without sacrificing accuracy.

Follow the [spending controls](COST_ESTIMATE.md#spending-controls).
The default cap is $0. A separate spending decision can enable a $1 pilot
within a $10 total ceiling. Verify prices, cache responses, log usage and
cost, and disable automatic retries. No runtime API dependency.

## P3 — Surrounding buildings

Use P2.8 (`8178fa8`) as the visual baseline. P2.6 remains the last
[hardware measurement](PERFORMANCE.md#p26-city-hall-integration).
Keep the optional City Hall facade review and P2.B off the critical path.

### Delivery order

| Step | Deliverable | Ready to move on when |
|---|---|---|
| P3.1a | Theatre baseline and photo comparison | Two reproducible cameras, mapped facade segments and evidence gaps for each volume are recorded. |
| P3.1b | Theatre height decision | Each proposed roof height has a source, datum and uncertainty. Keep the fallback for unsupported changes and list the measurement needed. |
| P3.1c | Theatre implementation if supported | Tests cover the affected roof and facade extents. Paired views and the overhead check pass. Skip geometry changes if the evidence is insufficient. |
| P3.2a | Library comparison | Repeat the same evidence and geometry checks using the square and oblique views. |
| P3.2b | Square frontage queue | Identify visible objects by type, ID and version. Rank skyline errors ahead of surface detail. |
| P3.3a | Full inventory audit and effort estimate | Reconcile 78 selected and 19 excluded objects. Give each selected object a disposition, evidence reference or gap, and street batch. |
| P3.3b | Street batches | Record changed IDs, paired views and outstanding observations per batch. Recheck the walking route after each geometry change. |
| P3.3c | Phase review | Publish the comparison and open issues in the project docs. Record both browser runs and any regressions against the [walk budgets](PERFORMANCE.md). |

For each implementation batch, run the site tests and production build.
If import logic or data changes, also repeat the snapshot and reproducibility
checks. Verify that City Hall and unrelated buildings retain their geometry.
Record progress in [Workflow](WORKFLOW.md) so the next session can resume
at the first open step.

### P3.1 — National Theatre height and volumes

The first reported discrepancy is the theatre at Корзо 2, survey ref 16,
`way/77810121` v15. P1.5 uses one estimated 9 m fallback. The register has
no observed level count. The correct height remains open.

1. Capture the P2.8 walk from the P1.5 view across the New Fountain and an oblique side view.
   Compare [frames 046, 048 and 049](WALK.md#p13-theatre-and-library-facades)
   with the roofline and neighboring buildings.
2. Check the historic frontage, portico, glazed return and newer volume
   separately. Seek a reliable height or scaled reference for each distinct
   roofline. Flag missing views. A floor count alone may misrepresent a
   tall auditorium or portico.
3. Follow [fieldwork rules](FIELDWORK.md) and [height provenance](ARCHITECTURE.md).
   Keep original tags and observations intact. Key corrections by type and
   ID, cite evidence and label visual estimates. If wings differ, keep the
   shared floor count open. Do not infer meters from one unscaled photo.
4. Adjust supported volumes and their facade overlays together. Compare
   identical cameras before and after. Check roof steps, window alignment,
   portico depth, ground contact, collisions and the overhead footprint.
   Report unresolved heights explicitly.

### P3.2 — Library and square frontages

Check City Library (`way/79469503` v8) next. It also uses 9 m in P1.5.
Compare frames 051–053 and 047. Audit the remaining visible frontages
around Liberty Square and the Blue Fountain. Rank discrepancies by their
effect on the street skyline and the quality of available evidence.

### P3.3 — Remaining buildings and verification

[P3.3a](p3/AUDIT.md) reconciled 78 selected parents and 19 exclusions.
The [inventory](p3/inventory.csv) records each disposition and evidence gap.
Preserve the exclusions unless a separate selection review changes them.

For P3.3b, follow the [completion and usage priorities](WORKFLOW.md#new-session).
Treat the street batches as a queue. The full estimate includes optional work.

1. **Done.** [Ref 37](p3/FRONTAGES.md#vojnich-palace) has a pointed bay
   and a pitched street roof. [Blender and skill setup](WORKFLOW.md#local-tools-verified-on-2026-12-19)
   passed a GLB round trip before ref 13.
2. **Ref 13.** The [Blender pilot](p3/FRONTAGES.md#korzo-corner-roof) favours procedural caps. Target GPU checks remain open.
   **Batch E.** [Seven fronts](p3/AUDIT.md#batch-e-window-check) now use the mapped pavement 3 m from the street walls.
   **Batch H.** [Four fronts](p3/AUDIT.md#batch-h-window-check) use 2 m on Аге Мамужића. The southern boundary cuts across ref 88.
   **Batch I.** [Four fronts](p3/AUDIT.md#batch-i-window-check) use 1.5 m or 2 m on Браће Радића.
   **Batch J.** [Four fronts](p3/AUDIT.md#batch-j-window-check) use 2.75 m on Димитрија Туцовића.
   **Batch K.** [Three fronts](p3/AUDIT.md#batch-k-window-check) gained four bays. Ref 38 now has two confirmed rows. The observation date remains unknown.
   Check party walls again before extending the fix to another street.
   Review 4 only once the crown can be tied to the correct footprint.
3. Defer individual shopfronts, ornament, fine material work and weakly
   supported roof changes until the main checks pass. Carry unresolved
   items into P3.3c with their IDs. They can remain open at release.

Work in small street-by-street batches. Prioritize height and volume,
then roofline, openings and materials. Keep paired views and a list of
unresolved objects for each batch. Repeat the P0 route and compare both
browsers with the accepted P2 build. Update the estimate using actual batch results.

Time of day, animated water, traffic, pedestrians,
interiors and expansion beyond 300 × 300 m remain separate backlog items.

#### Street review follow-up

Use [the inventory](p3/inventory.csv) for survey refs, OSM identities and
repeatable camera positions. Frame numbers below refer to the December 19
photo set. Compare before and after at eye height. Check the silhouette,
entrance depth and ground-floor use as well as the window rhythm.

1. **Корзо.** Start with the green two-storey ref 61. Use frames 060–064
   for the arcade, parapet and storefronts. Former hotel use is unconfirmed.
   Compare its eaves with 13 and 37 in 070 and 081. Review the existing
   corner roof on 13 and balcony on 37. Limit 31 to the setback visible
   above 13 in 049 until a closer view is available.
2. **City Hall gardens.** Walk both gaps from City Hall to the music school
   (3) and to 27. Match the school elevation to the photo set. Use 045,
   047 and 073 to separate 24 from 27 near the library. Trace paths,
   planted beds and tree groups, then check benches, sightlines and
   collisions from both directions.
3. **Трг републике.** [First pass complete](p3/FRONTAGES.md#ref-4--hungarian-general-credit-bank-palace)
   for 4, 18, 11 and 5 beside the café on 35. Follow up outside the fair
   to confirm facade divisions, floor counts and individual shop entrances.
4. **Remaining approaches.** [First pass complete](p3/FRONTAGES.md#west-junction)
   for 63, 65 and 64. Confirm the break between 65 and 64 on site. The
   [Штросмајерова pass](p3/FRONTAGES.md#štrosmajerova-approach) runs from
   19 at Матка Вуковића 1 through 12 and 7 to even numbers 4–16 and odd
   numbers 3–9. Recheck the division at 19, the pharmacy passage and
   both southern rows from the opposite pavement.

#### Ref 13 Blender pilot

- Match both caps on way/77810122 v8 to frames 070, 072 and 081. Check
  their spacing against the rounded corner and ref 37. Keep the survey
  footprint and collisions unchanged.
- Compare a simple procedural profile with a Blender mesh. Follow
  [blender-architecture](../.agents/skills/blender-architecture/SKILL.md).
  Reuse one cap if the photos support it. Keep editable sources under
  `assets/korzo/` and trial the GLB under `site/public/models/`.
- Compare fixed views from Корзо and the square, bytes, triangles, draw calls
  and route performance. Ship the GLB only if the visible improvement
  justifies its cost. Test missing-asset fallback and avoid drawing both
  variants. Record the decision and paired views before expanding the batch.
- After the main checks, revisit ref 37's balcony and trim, then City Hall
  ornament and shared plaster, tile, glass and metal materials as time allows.

## P4 — Lighting and materials

Use realistic daylight and textured surfaces (preview A) as the visual direction.
Match individual facade colors to field photos under comparable light.

**Rendering baseline accepted.** Keep the [current daylight and materials](p4/README.md)
with front-to-back facade layers. Further performance work is on hold.

Use the playable
[Métro Paris](https://developers.openai.com/showcase/metro-paris) as a
reference for lighting and surface detail. Keep Three.js and WebGL 2.
Start with one fixed street view of City Hall from Liberty Square.
Save the P3 baseline and compare each change at the same camera and resolution.

| Step | Work | What to check |
| --- | --- | --- |
| P4.1 | Balance sunlight and ambient fill. Add soft dynamic shadows with PCF filtering. | Cornices cast shadows and objects meet the ground without visible gaps or flicker. |
| P4.2 | Add an HDR sky and environment lighting. Match the fog to the horizon and test the transition from shade into the square. | Shaded facades retain detail and distant roofs remain legible. |
| P4.3 | Introduce shared PBR materials for plaster, stone, roof tiles, metal and glass. Use normal and roughness maps where visible. | Windows reflect the sky and surface highlights vary by material. |
| P4.4 | Trial ground-truth ambient occlusion (GTAO). | Recesses and contact points gain depth without halos or doubled shadows. |
| P4.5 | [Stone paving pass complete](p4/README.md#p45-stone-paving). | Checked joint scale and seams at walking height. Timed the default walk on hardware. |
| P4.6 | [ACES daylight tuning complete](p4/README.md#p46-aces-daylight). | Checked pale plaster, roof colors and highlights from the square and above. |
| P4.7 | [Vegetation and street details complete](p4/README.md#p47-vegetation-and-street-details). | Checked sightlines and walking clearance. The walk peaked at 117,695 triangles. |
| P4.8 | [Street lens trial complete](p4/README.md#p48-street-lens-trial). | Compared the square and sun. Overhead frames match. Keep lens effects off by default. |

The [P4 hardware benchmark](PERFORMANCE.md#p4-default-walk-on-intel-uhd-620)
records paired views, transfer size, frame intervals, draw calls and triangles
for Chrome and Firefox on Intel UHD 620. The default load fits within 5 MB.
[Front-to-back facade layers](PERFORMANCE.md#front-to-back-facade-layers)
cut mean GPU time by 28% on the fixed route. Firefox met the 33.3 ms walking
p95 limit. Chrome missed it on Xvfb (66.7 and 33.4 ms).
[Desktop traces](PERFORMANCE.md#chrome-frame-preparation-and-presentation)
showed periodic presentation stalls even on simple canvas controls.
The 100,000 triangle target remains open. Keep GTAO and lens effects
optional. Revisit optimization after a substantial scene change or a
reproducible slowdown specific to the walk. Use the
[benchmark protocol](PERFORMANCE.md#p06-walk-benchmark) for comparisons.

## Street review after the P4.4 trial

Take these steps alongside P4.5, starting with walking access. Keep the
300 × 300 m study area.

1. **Done.** Walking now covers connected open ground across roads, paths
   and lawns. Bidirectional tests cover the Blue Fountain, the gardens by
   the music school and a cycleway crossing. Solid obstacles and the study
   boundary still stop the player.
2. **Done.** Textured lawns follow paving edges and leave crossings clear.
   Cycleways use muted burgundy in the scene, minimap and survey preview.
   Checked Штросмајерова at walking height.
3. **Done.** On Аге Мамужића, grey ref 55 follows the yard by yellow ref 80
   toward the centre. Ref 81 opposite shares walls with 72 and 88.
   Extended windows and trim on exposed sides of 41, 54, 55, 72, 80
   and 81, around the courtyard of 28 and along the green office wing
   of 27 near the music school. Side and courtyard spacing is inferred
   from street elevations. Checked at walking height in Chrome.

[P5.1](p5/README.md) adds the monument by the New Fountain. [P5.2](p5/README.md#p52--street-furniture) adds bollards and benches. [P5.3](p5/README.md#p53--northwest-garden) restores the northwest garden paths and lawns. [P5.4](p5/README.md#p54--west-streets) corrects the west streets. Continue with the [field corrections](p5/README.md#next-session).

Compare the [City Hall](p3/style-0.jpg), [Korzo approach](p3/style-1.jpg)
and [music school](p3/style-2.jpg) at matching street cameras. Left uses
cooler shadows and fine surface variation. Right uses warm, simplified
surfaces and stepped shading. These are preview renders only.
