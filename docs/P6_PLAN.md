# P6 — Atmosphere and presentation

P6 makes the walk worth watching. It keeps the stylized, data-driven look
and adds light, motion, sound and a guided camera. Photorealism is out of
scope. The audience is a non-technical viewer from a CGI studio, so judge
each step by a still frame and a short clip at the same camera.

Keep the retained OSM snapshot, survey register, footprints, collision
boundaries and walking route unchanged. Keep the current noon daylight as
the default until P6.1 is signed off, so facade and roof color checks
from P5 stay comparable.

Effort is relative: **S** fits one short session, **M** one full session,
**L** several. Prefer steps that touch new modules over steps that touch
files under active edit.

## Order and file ownership

| Step | Effort | Main files | Conflicts with facade and roof work |
| --- | --- | --- | --- |
| P6.0 Render loop and presets | S | `main.js`, new `presets.js` | None |
| P6.1 Golden hour | M | `daylight.js`, `postprocessing.js` | None. Default stays noon |
| P6.2 Camera flight and photo mode | M | new `camera-flight.js`, `main.js` | None |
| P6.3 Sound | M | new `soundscape.js`, `main.js` | None |
| P6.4 Moving water | M | `fountains.js` | None |
| P6.5 Night | M–L | `daylight.js`, `materials.js`, facade modules, `street-furniture.js` | Yes. Start after the current texture pass |
| P6.6 Summer vegetation | M | `street-furniture.js`, `garden-frontages.js`, `northwest-garden.js` | Yes. Start after the current texture pass |
| P6.7 Color grade samples | S | `postprocessing.js`, capture script | Timebox to one session |
| P6.8 Showreel capture | M | new capture script | Needs P6.1–P6.4 |
| P6.9 AI usage accounting | S | `COST_ESTIMATE.md` | None |
| P6.W Winter and weather (optional) | M–L | shader chunk, new `weather.js` | After P6.6 |
| P6.P People and birds (optional) | M | new module | After P6.6 |

The demo minimum is P6.0–P6.4 plus the P6.8 clip. P6.5 night is the
strongest single frame if time allows.

## P6.0 — Render loop and presets · S

The walk renders on demand and keeps the last frame while idle. Moving
water, swaying trees and the camera flight need continuous frames.

- Render continuously only while an animated feature is enabled and the
  tab is visible. Otherwise keep on-demand rendering.
- Add a shared clock and pass elapsed time to animated materials.
- Read presets from the URL: `?time=noon|golden|dusk|night`,
  `?cinema=1` (GTAO, bloom, hidden interface, DPR up to 2) and `?mute=1`.
  `?lens=1` and `?gtao=1` keep working.

Check: the default walk still idles without new frames. The P4 benchmark
route stays within its budgets with all presets off.

## P6.1 — Golden hour · M

Move the sun along a fixed azimuth and altitude per preset. Rebuild the
sky texture and refresh the shadow map once on change. Warm the key light,
cool the hemisphere fill and lower exposure slightly. Lengthen the fog
toward the low sun.

- Presets: noon (current), golden (≈10° altitude from the west-southwest,
  behind the theatre), dusk (sun below the horizon, sky gradient only).
- Enable bloom by default in golden and dusk. The sun and glazing should
  glow without washing out the plaster.
- Check the shadow map coverage at low altitudes. Long shadows may need a
  larger frustum or a second, cheaper cascade.

Check: City Hall from the default camera, the Blue Fountain and the raised
view. Compare noon and golden side by side. Note the frame time on
Intel UHD 620 with bloom on.

## P6.2 — Camera flight and photo mode · M

An opening flight replaces the static first frame.

- 25–40 s along a Catmull–Rom spline: high orbit over the four courts,
  descent past the tower and clock, glide across Liberty Square, end at the
  current spawn at 1.65 m. Ease in and out. Keep the spline clear of
  geometry.
- Letterbox bars and a title card with the location and date. Any key or
  click skips. **Start walking** appears at the end.
- Photo mode: hide the interface, adjust field of view and depth of field
  (bokeh pass) and save a PNG with the attribution line.

Check: the flight ends exactly at spawn with walking controls working.
No frame shows the camera inside a wall or under the paving.

## P6.3 — Sound · M

Use the Web Audio API with procedurally generated sources. No audio files,
licenses or extra downloads.

- Fountains: filtered noise positioned at each fountain with
  distance falloff.
- City Hall clock: synthesized bell strikes on the hour and a short chime
  at the end of the camera flight.
- Ambience: low city bed and occasional birds. Footsteps while walking,
  timed to speed.
- Start audio only after a user gesture. Add a mute button and honor
  `?mute=1`.

Check: volume balance at spawn, beside each fountain and in the gardens.
No audio context starts before interaction.

## P6.4 — Moving water · M

- Blue Fountain and New Fountain: scrolling normal ripples on the basin
  surface and a sky reflection that follows the time preset.
- Jets: animated translucent columns or GPU particles with a small splash
  ring. Stay within 10,000 additional triangles or 2,000 particles.
- Ћупови basin in the northwest garden: ripples only.

Check: water reads as moving in a 5 s clip. Paused tabs stop animating.

## P6.5 — Night · M–L

Start after the current facade and roof texture work lands.

- Window glow: a per-window emissive value from a stable hash. Mostly warm,
  some dark, a few cool. No new geometry.
- Lamps: emissive heads on all instanced lamps and a fake light pool on the
  paving (decal or ground shader term). No per-lamp real lights.
- City Hall: floodlit facade and an illuminated clock face.
- Moon or starless deep blue sky. Bloom on.

Check: City Hall from Liberty Square at night is the hero frame. The
minimap and overhead view stay readable.

## P6.6 — Summer vegetation · M

The current trees are bare (December field photos). Add a summer preset.

- Leaf canopies as instanced low-poly clusters matching the existing shrub
  style, colored per species group. Keep trunks and branches.
- Vertex-shader sway on canopies and shrubs, driven by the P6.0 clock.
- Greener lawns and flowering beds in the gardens.
- Canopies must not block walking or the default City Hall sightline.

Check: the garden, lantern and City Hall cameras from P4.7. Triangle
count stays under the P4 peak plus 30,000.

## P6.7 — Color grade samples · S

Render four grades from the same three cameras and pick one:
current ACES, AgX, ACES with a warm highlight LUT and a lower-saturation
"architectural model" grade. Include one variant with a darker City Hall
red. Do not tune individual facades in this step.

## P6.8 — Showreel capture · M

Record a 60–90 s clip for the presentation: flight → walk to the Blue
Fountain → golden hour → night (if ready) → raised view. Capture frames
deterministically with a fixed time step through Playwright and encode
with ffmpeg at 1920 × 1080, 30 fps. A live demo follows the clip.

## P6.9 — AI usage accounting · S

The brief asks for controlled AI usage and cost tracking. Development ran
on a subscription, so no API calls were billed. Sum input, cached input
and output tokens from the local Codex session logs for this repository.
Report them per phase where dates allow, then price them at the API rates
in [COST_ESTIMATE.md](COST_ESTIMATE.md) as an equivalent cost. Label the
result as an estimate and keep the $0 incremental cost.

## P6.W — Winter and weather (optional) · M–L

- Snow on upward-facing surfaces through a shared shader term on normal Y,
  masked away from walls. Roofs, ledges, lawns and benches turn white
  without new geometry.
- Falling snow as a camera-attached particle volume. Gray overcast sky and
  softer shadows.
- Rain variant: wet paving with darker albedo and lower roughness to show
  lamp reflections at night.

## P6.P — People and birds (optional)

Low-poly walkers following the path network at walking speed, ignoring
collision with the player. A flock of pigeons on Liberty Square that lifts
off when the player approaches. Keep the count small and instanced.

## Not planned for the demo

A swipe comparison between field photos and renders invites a
photorealism comparison the stylized scene cannot win. Use side-by-side
reference pairs on the portfolio page instead.
