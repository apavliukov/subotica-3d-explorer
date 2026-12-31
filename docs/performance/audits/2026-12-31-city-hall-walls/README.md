# City Hall east wall

The [survey](../../../v1.4/CITY_HALL.md) places the broad shop across
the bend in the wall. One continuous run of ten unequal bays should keep
the three central windows together and distinguish the door to their south.

The facade grows from 7,860 to 9,452 triangles (+1,592) on the same
vertex-coloured mesh. No new draw, texture, shader or frame update.
The corner arch has a closed dark face until the passage has its own
shell and walking rules. No footprint, roof or collision change.

The [previous build](../2026-12-31-tree-view/README.md) reports 274,505
bytes gzip after the street merge. On 7f57744 with these changes the
production entry is 273,736 bytes with Node gzip level 9 (274,352 at
the default level). Sky shading and the performance overlay load on
first use. The optional modules cost 1.33 and 1.11 kB gzip respectively.

## Local comparison

Matched production views on c6a6578 with and without the relief, using
the December 18 snapshot, muted headless Chrome, SwiftShader, 1280 × 720,
DPR 1, eye 1.65 m and vertical field 60°. Autumn at noon, golden hour
and night, then winter at noon. Local captures only. The later street
merge and overlay split are included in the build and test checks above.

- From (65, −47) towards (41.82, 6, −31.29), the light centre spans
  three bays and the tall scallop lines up with the triple bank.
- From (56, −31) towards (46, 4, −25), the grille and smaller door
  occupy the next arch south. From (72, −8) the grey stops at the park.
- A tree in the survey view from (38, −57.1) obscures the bow.
  Moving closer to (34, −55) reveals the stone rolls and projecting glass.
  The whole cap is visible from the square.

The division points, heights, grille pattern, trim, seven facets and
cap profile are estimates. The dark finish uses the existing fine grain.
No timing, thermal or memory claims. Iris Xe geometry check pending
at release. Samsung unmeasured.
