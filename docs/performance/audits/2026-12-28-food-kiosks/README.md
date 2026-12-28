# Food kiosks, 28 December 2026

Visible feature on 934f001. Two permanent kiosks near the east corner of City
Hall, in every season. [Position and estimates](../../../DATA_SOURCES.md#food-kiosks-by-city-hall).

## Cost

Two static meshes share the existing detail material: at most two more draw
calls in view, two more when the cached sun shadow is redrawn, and 12,196
triangles in total. No textures, lights or animation, so idle rendering is unchanged.

## Visual evidence

Local Chrome, Vite, `?time=noon&life=0`, 1300 × 600, Intel UHD 620.

- [From the New Fountain](square-noon.jpg), near the camera of frame 050.
  Taken before the final colors, dome profile and food pictures.
- [Close view](kiosks-noon.jpg) of the final model from (74.6, 4.3).

Golden hour was checked too. Night and dusk were not. The opening view faces
away from the kiosks, behind City Hall, so the posters stay valid.

## Missing coverage

No timing was recorded. The Samsung phone and the Iris Xe laptop are both
outstanding. Include the kiosks in the next combined run on those devices.
