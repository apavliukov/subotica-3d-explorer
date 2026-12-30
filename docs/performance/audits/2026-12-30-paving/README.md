# Paving around City Hall

Matched noon views from (−32, −22) facing (−12, −36) in local Chrome on
Intel UHD 620, 960 × 540, fixed pedestrians and muted audio.
Compare [before](before-autumn-hall.jpg) at c6da6ed with
[autumn](after-autumn-hall.jpg) and [winter](after-winter-hall.jpg).
The yellow courses share the paving surface and disappear under settled snow.

The scene from the December 18 snapshot has 48 flat surface meshes instead of
42, with 12,497 triangles instead of 8,894 before frustum culling. The JSON
grows by 23,689 bytes with Node's default gzip. The new surfaces reuse the
existing textures and shaders. Walking and frontage masks, lawns, cycleways,
crossings and the yellow circle match the control exactly.

This was a visual check only. Iris Xe and Samsung timings remain open for
the release run. The main risk on Iris Xe is the additional ground meshes.
Samsung has no new shader, texture allocation or continuous animation.

Checked the distant bands while walking forward from (−42, −14) towards
(−10, −37) in autumn. No visible flicker in the sampled frames. The bands
and their surroundings share edges without overlapping faces.
