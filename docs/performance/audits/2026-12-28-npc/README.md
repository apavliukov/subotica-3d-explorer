# Liberty Square figures

[Local Chrome close-ups](figures.png) at 0.17 s, with neighbouring figures hidden and neutral lighting. The first ten walkers and the first cyclist use the face proportions of the event figures. The dress hem follows the thighs to cover the leading leg. [Six stride phases](stride.png) show the first two walkers from the side. Check turns in motion during owner review.

In the initial 12-walker scene, the two instanced batches and their contact shadows submit 16,608 triangles in three draws (previously 2,688 triangles in two draws). The two cyclists submit 3,808 and 3,948 triangles in five draws each, including their contact shadows. Counts are from scene geometry and instance counts, without GPU timing. No extra animation subscription or shadow pass.

The local route fixture with the four additional walkers from feature/local-finds at 728049f filled both batches with finite transforms at 300 samples spaced 0.1 s apart. See the [combined scene](../2026-12-28-event-figures/README.md) for the final 16-walker counts.

Iris Xe and Samsung have no measurements for this change. Review before requesting a release run. Check the fountain crossing and close approaches to the cyclists. No new shader, texture, touch input or continuous drawing mode.
