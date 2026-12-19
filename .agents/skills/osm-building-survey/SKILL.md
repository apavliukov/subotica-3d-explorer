---
name: osm-building-survey
description: Reconcile OpenStreetMap building footprints, building parts and field observations across OSM snapshots. Use for building imports, geometry checks and floor-count surveys in any region.
---

Find the project's source notes, survey schema and geometry contract. Identify the snapshot date, area of interest, coordinate system, boundary policy and any documented reference cases. Report missing assumptions that affect the result.

## Geometry

- Check referenced nodes and member ways before polygon assembly. Join fragmented rings, preserve holes and distinguish islands from holes. Flag incomplete relations.
- Use an appropriate local metric projection for area and distance. Apply the boundary policy after assembly. Distinguish intersecting footprints from fully contained ones.
- Avoid counting relation members twice. Keep buildings, building parts and independent buildings inside courtyards distinct. Report inventory counts separately from the subset selected for rendering or fieldwork.
- Before replacing a parent with its parts, compare the union against the parent using symmetric difference and check pairwise overlap before rounding. Report the tolerance and units. Keep part-specific heights on their own parts.

## Observations and updates

- Join by OSM element type and ID. Check for duplicate keys, version changes, missing elements, splits and merges. Review changed geometry and addresses before transferring observations. Display numbers and nearest points alone cannot establish identity.
- Preserve source tags, original names and manual edits. Keep observed floor counts separate from inferred heights. Flag missing dates, sources and conflicts without inventing values.
- Compare results with the appropriate snapshot baseline. Explain differences and list affected IDs. Keep large extracts out of the conversation.
- For publication, check source attribution, license notices and access to the applicable derivative data.
