# Food kiosks, 28 December 2026

Visible feature on 934f001. Two permanent kiosks near the east corner of City
Hall, in every season. [Position and estimates](../../../DATA_SOURCES.md#food-kiosks-by-city-hall).

## Cost

Two kiosks and two moving workers share the existing detail material: at most
four more draw calls in view, two more when the cached sun shadow is redrawn,
and 23,168 triangles in total. No textures, lights or transparent glass.

The workers move only in frames that something else requests, such as walking
or street life in view. They never request a frame, so a still view stays idle
and the workers pause with it.

At night the workers are hidden and one shutter mesh per kiosk takes their
place, so the draw count does not grow.

## Visual evidence

Local Chrome, Vite, `?time=noon&life=0`, 1300 × 600, Intel UHD 620.

- [From the New Fountain](square-noon.jpg), near the camera of frame 050.
- [Facing the hatches](kiosks-noon.jpg) from (72, 1).
- [The cook and the baker](workers-noon.jpg), about 2 m from each hatch.

- [Closed at night](closed-night.jpg), `?time=night&life=0` in a trial merge with
  `visual/night` 344f219. Without street life the electric light is off.

The first version was also checked at golden hour. Dusk was not. The opening view faces
away from the kiosks, behind City Hall, so the posters stay valid.

## Device runs

No regression on Iris Xe or the Samsung phone, always in builds combined with
other work. See the [first batch](../2026-12-28-device-batch/README.md) for the
open kiosks and the [second](../2026-12-28-device-batch-2/README.md) for the
closed ones. Idle, startup and heat were not measured.
