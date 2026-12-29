# Library atlantes, 29 December 2026

Sculpted atlantes and the eagle over the library entrance replace the stacked
rings of `273129e`. Shape and sources: [library notes](../../../p3/LIBRARY.md).

[Before](before.webp) · [after](after.webp): camera at (133, 12), 1.65 m, toward
(138.2, 4, 21.1), `?time=golden&life=0&map=0`, headless Chrome, 1100 × 700.
The sky differs because clouds are random.

- The library mesh grew from 3,230 to 35,810 triangles. The number of meshes stays
  at 127. No new material, texture, shader or animation.
- The baked figures add 357 kB with gzip to the download and are unpacked once
  while the scene loads.
- There is no simpler version for a distant view, so the full mesh is drawn
  whenever the library is in view, and again in its shadow pass.

Visual and functional checks only. Iris Xe and Samsung are not measured. In the
release run, check the approach to the library and the load time on the phone.
