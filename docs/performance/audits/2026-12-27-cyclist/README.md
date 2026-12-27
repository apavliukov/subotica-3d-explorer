# Stage 4.8 cyclist controls at 5629665

[Issue 3](https://github.com/apavliukov/subotica-3d-explorer/issues/3).
Can one rider pass close to the viewer and behind a lamp without a
jump at the loop seam or incorrect depth ordering? Synthetic fixture
only. Run `node docs/performance/audits/2026-12-27-cyclist/check.mjs`
with Node 24 and site dependencies. See the [path](path.mjs),
[checks](check.mjs) and [output with scene hash](check.txt).

The centre circles (68, −18) at radius 5 m in 12 active seconds,
starting westbound at (68, −13). Speed is 2.618 m/s. All 720 steps
at 60 Hz including the wrap match speed divided by 60 within 1 µm.
The start and end poses match. At every step a 5 × 3 grid on a
2 × 0.8 m tangent footprint cleared walk and furniture checks and
stayed off roads. This samples clearance and assumes a fixed viewer.

Both eyes use walk height and aim at the pass centre at y = 0.9 m.
At 1201 × 650 and 1920 × 1080 all eight corners up to 1.8 m high
fit at 121 samples over each two-second window. Water is out of view.

- From (68, −10) the closest horizontal centre distance is 3 m at
  12 s. All 20 rays cleared the visible world across the seam.
- From (89, −21.5) the rider passes behind the lamp at (82, −22)
  at 6 s. At offsets −1, −0.25, 0, +0.25 and +1 s the lamp blocks
  0, 3, 4, 4 and 0 of four rays. Only the rear hub clears at −0.25 s.
  Probe hubs at ±0.55 m along the tangent and 0.34 m high, torso
  and head at 1.2 and 1.65 m above the centre.

Retain both controls for a paired trial. Rays test geometry only.
No rider rendered, UHD 620 measurement or production change yet.
Check depth, cadence, wheel contact and frame gaps in the browser.
