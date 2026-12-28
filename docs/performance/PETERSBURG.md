# From one square to a walkable city

Research brief, 28 December 2026. Prioritize recognizable architecture,
continuous streets and a sense of activity on the Samsung phone and Iris Xe
laptop. Defer old-laptop optimization. The first decision is how to extend
the walk beyond the [study square](../../GLOSSARY.md) without losing the
quality of City Hall at eye level.

## Evidence so far

The [live page](https://ptikh.net/spb) fetched a
[versioned payload](https://867a08d5-b73c-4857-9b55-139611306c23.selstorage.ru/spb-aa5f3b6251.bin).
Static inspection only. The downloaded SHA-256 matched the loader value
`aa5f3b6251dbf3ce1a1a54e56db3bf4b3b0a4b5e5a028360dba4ef8724556605`.
The loader reads three little-endian lengths followed by raw DEFLATE
streams. Read the first four bytes of the inflated city section as a
little-endian JSON header length. The header describes the data arrays.

| Section | Packed bytes | Decoded bytes |
| --- | ---: | ---: |
| Main JavaScript | 1,300,243 | 3,521,121 |
| Worker | 391,383 | 890,789 |
| City | 6,129,564 | 9,162,115 |
| Header | 12 | — |
| Payload | 7,821,202 | 13,574,025 excluding header |

The package excludes the landing page and preview images. Decoded bytes
exclude generated geometry, textures and runtime memory. Metadata gives
126,260 building records and 29,330 road records. Buildings include
coordinate deltas, heights, roof attributes, colors and tile references.
Record counts do not establish unique real buildings or OSM tag coverage.
The client contains Three.js r188, WebGL 2, custom shaders, a worker,
a 65 × 67 grid with 500-unit cells and detail selection logic. The initial
payload already includes city data. Visible tile transitions, generation
cost and peak resident cells still need observation.

The [author](https://dtf.ru/neuralart/5497554-gta-6-v-sankt-peterburge-virtualnyy-gorod)
describes an OSM-based, life-size city assembled in about a day with Opus
5.6. He reports testing on RTX 3090 / Ryzen 9 5900 and Xiaomi 14 Ultra.
That estimate does not establish labor hours or performance on our devices.

## Remaining investigation

Estimates are active engineering hours for one person, excluding device
availability and unattended runs. Record the tested version each time.

| Work | Hours | Evidence and decision |
| --- | ---: | --- |
| Street and skyline review | 1–2 | Capture a landmark, ordinary block and courtyard at street level, across the street and in flight. Compare repeated windows, roofs, entrances, occlusion and transitions. Rank three details that matter while walking. |
| Map and height coverage | 2–3 | Use the project survey skill. Compare three 300 m squares per city covering a landmark, housing and an ordinary street. Retain dated extracts separately. Count valid height, levels, both and neither for parents and parts separately. Check ten matched footprints per city and two known street distances. Report uncertainty and distinguish inferred heights from source tags. |
| World construction | 2–3 | Trace startup, tile activation, worker output and disposal across a boundary and on fast return. Check whether facade detail is geometry, shader work or imagery. Compare total transfer and time to first control with our static build. |
| Movement and life | 1–2 | Compare walking, driving, flight and winter skating. Record collision behavior, camera changes, active crowds, near interactions and whether distant activity persists. Rank by usefulness to someone exploring Subotica. |
| Phone and Iris Xe | 2–3 | On both sites record cold and repeat load, 60 seconds walking, rapid turns, flight and ten minutes sustained use. Record actual buffers, browser, power, device model, touch, stalls and heating. Use browser traces where available. Mark unavailable counters unknown. Different cities preclude direct engine rankings. |
| Recommendation | 1 | Deliver a keep, test or defer list with screenshots, measured costs, confidence and prototype scope. |

Total remaining research estimate **9–14 hours**. Start with the visual
review and map sample. Stop a proposed rewrite if the existing pipeline
already delivers the same result.

## First candidate after research

Budget **12–22 additional hours** for an experimental continuous route
from City Hall along Korzo toward Raichle Palace, subject to map coverage.
Allow 3–5 h for a separate buffered snapshot and street alignment, 4–7 h
for facade families and simplified distant blocks, 3–6 h for a walking
and flying comparison with local activity, and 2–4 h for device checks.
Exclude a bespoke palace model, cars, winter physics and rollout citywide.

Use [build-time preparation](../adr/0002-static-scene-prepared-at-build-time.md)
and [height provenance](../adr/0003-record-the-origin-of-heights.md).
Keep the original square, survey notes and detailed landmarks intact.
Compare plain compressed data with compact per-block records before adding
a new file format. Try worker generation only if main-thread construction
causes visible delays. Use original assets and local observations.

Show the route at eye level and from above on both targets. Check continuous
pavement, door scale, skyline, repeated facades, first entry and frame gaps
at boundaries. Keep the experiment opt-in until the [protocol](README.md)
passes. Revert by selecting the existing study square.
