# P6 — Atmosphere and presentation

P6 makes the walk worth watching. It keeps the stylized, data-driven look
and adds light, motion, sound and a guided camera. Photorealism is out of
scope. The audience is a non-technical viewer, so judge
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
| P6.U Interface and settings panel | M | `index.html`, `style.css`, `main.js`, `minimap.js`, new `settings-panel.js` | None |
| P6.M Mobile layout and touch controls | M–L | `style.css`, new `touch-controls.js`, `main.js` | None. After P6.U |
| P6.T Time of day switch | S | `index.html`, `style.css`, `main.js`, `settings-panel.js` | None. After P6.1 |
| P6.G Gamepad (optional) | S | new `gamepad-controls.js`, `main.js` | None. After P6.M |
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

Dropped on 2026-12-21: token totals are not needed. The
README explains how AI was used and keeps the $0 incremental cost.

The brief asks for controlled AI usage and cost tracking. Development ran
on a subscription, so no API calls were billed. Sum input, cached input
and output tokens from the local Codex session logs for this repository.
Report them per phase where dates allow, then price them at the API rates
in [COST_ESTIMATE.md](COST_ESTIMATE.md) as an equivalent cost. Label the
result as an estimate and keep the $0 incremental cost.

## P6.U — Interface and settings panel · M

Every option that a URL parameter turns on must also be visible and
switchable in the interface. URL parameters stay as shareable links and
set the initial state of the panel.

- Remove the location card (Subotica, Serbia / City Hall) for now. Its
  replacement is decided later.
- Reduce the inset of the overlay elements in the viewport to 16 px, about
  half of the current value.
- Settings panel behind a gear button, hidden by default. It lists the
  presets from P6.0 with toggles: time of day, cinema, GTAO, bloom,
  sound. New presets from later steps (night, summer, weather) join the
  same panel. Changing a toggle updates the URL without reloading.
- Fast walking: Caps Lock toggles 4× speed. Shift was tried and dropped.
  The speed and reset buttons show on touch screens only. `F` and the
  full screen button put the 3D view alone in full screen, without
  effects. Cinema left the panel after the P6 performance check and stays
  a `?cinema=1` link until it is retested; it fills the window without
  asking for full screen.
- Page header: removed on 22 December 2026 to give its height to the 3D view.
  `M` opens the overhead view as a big map with the player's arrow, without
  releasing the pointer; `N`, the settings panel or `?map=0` hides the
  minimap. The welcome card carries the page heading.
- Minimap: drop the "Study area" header line. Put a single **N** at the
  top center of the map. Move the City Hall legend and the 50 m scale
  onto the map as a semi-transparent overlay, so the block shrinks to the
  map itself.

Check: the default walk still idles without new frames with the panel
closed and open. Every URL preset has a matching control.

TODO: decide whether the welcome card needs a local flag, drawn in SVG. The
Serbian flag and the place name have left the card. Confirm first which
flag is meant: the Bunjevac flag or the city flag in light blue and
white. Unicode has no emoji for either.

TODO: choose one web font and bundle it. The stack starts with Avenir
Next, which only macOS has, so Windows and Linux show different faces.

Done: interface languages. English is the default; Hungarian, Serbian
(Cyrillic and Latin), Croatian, Bosnian, Montenegrin and Russian are
complete. Serbian in Latin script is transliterated from the Cyrillic. All strings live in
`site/src/ui/strings.js`; `site/src/ui/i18n.js` picks the language from
`?lang=`, then the visitor's last choice, then the browser. A round flag
on the welcome card opens the list. The performance overlay's readings stay in English. A native speaker should still review
the translations.

## P6.M — Mobile layout and touch controls · M–L

The walk must open and be usable on a phone.

Done (first pass, checked in Chromium phone emulation only):

- Touch screens (`hover: none` and `pointer: coarse`) get `html.touch`
  and a full-window layout: the footer gives way to the canvas, the map
  button opens the overhead view, and the OSM
  credits move onto the welcome card. The performance overlay moves to
  the bottom left, clear of the buttons on top. iPhone Safari has no element full screen, so this layout is the
  full screen there; the full screen button stays on Android only.
- Controls: a floating joystick under the left thumb (the touch point
  sets the centre, the drag sets direction and pace) and drag to look on
  the right half, both at once. Start walking replaces pointer lock with
  a touch walk; a pause button returns the welcome card. Reset and Speed
  stay as buttons; there is no key legend and no key badge.
- Settings open as a bottom sheet. A one-time hint names the two thumbs.
- Narrow desktop windows hide the key list while the welcome card is
  shown, since it covered the Start button.
- The overhead view hides the minimap on every screen; the street view
  brings it back as the visitor left it. The welcome card sits above the round tools where they meet.

Still open:

- Lower default DPR and effects on small screens. Golden and dusk turn
  bloom on by default. Its main cost, a multisampled half-float target, was
  removed on 2026-12-21 (see [PERFORMANCE.md](PERFORMANCE.md#time-of-day-and-the-effect-chain)).
  Measure golden on a phone before dropping bloom there. Keep cinema
  available.
- Tap-to-walk toward a point was not built; compare it after phone tests.

Checked on the user's Android phone on 2026-12-21: the layout fits.

Check: walking and looking on a mid-range Android phone and an iPhone in
portrait and landscape. The page never scrolls or zooms during a drag.
Measure the frame rate with `?perf=1` at noon and golden.

## P6.T — Time of day switch · S

Done (checked in Chromium on a desktop window and a 844×390 touch layout):

- A round button under the settings button cycles noon → golden → dusk
  → night → noon (`nextTime` in `presets.js`). Its line icon shows the
  current time: sun, low sun over the horizon, setting half sun, moon.
- Hotkey `T`, shown on the button and in the key list.
- The settings panel shows the icons in its segmented control. The
  welcome card has the same control with the ready times only, above
  Start walking and Play intro; a choice there relights the scene behind
  the card at once.
- All three controls edit the one `time` setting in `settings-panel.js`,
  stay in sync, and write the URL.

Release 1.3 replaced the round button and the photo mode icons with one button that
opens a panel of two rows, season and light. `G` moves on to the next season.

Still open: check the card on a real phone in landscape.

## P6.G — Gamepad (optional) · S

Unfinished and parked: it does not work on a real Steam Deck yet. Built so far
(checked in Chromium with an emulated gamepad only):

- `gamepad-controls.js` reads the sticks and buttons once per display frame,
  and only while a gamepad with the standard mapping is connected. Reading
  draws nothing, so the idle walk still renders on demand.
- Left stick walks, right stick looks, a held trigger or a left stick click
  goes fast. The other keys have buttons as well, except full screen, which
  browsers allow only after a click, a touch or a key.
- Start walking from a gamepad does not capture the mouse, as on touch
  screens. A mouse click during that walk captures it.
- The directional pad moves the focus on the welcome card and in the settings.
- The key list names the buttons of the device used last.

- The arrow keys walk and a right click pauses, for the Desktop layout of the
  Deck, where the controls act as a mouse and keyboard.

First try on a Steam Deck in Desktop Mode, 2026-12-22, before the arrow keys and
the right click:

- Desktop layout: the right stick looks as a mouse, the left stick does nothing.
- Gamepad layout: no button or stick reaches the page. The cause is not
  confirmed. The likely one is a Flatpak browser without access to the
  controllers; the browser in use is not known yet.

Still open:

- Apply the Flatpak override from [WALK.md](WALK.md#gamepad-and-steam-deck), start
  the browser from Steam and check that a gamepad test page sees the controller.
  If it does and the walk does not, note its `id` and `mapping`.
- Then test the walk on the Deck: every button, sound after a gamepad-only start,
  the turning speed, and the arrow keys and right click in the Desktop layout.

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

## P6.Q — Graphics quality presets (after the demo)

A game-style quality setting, so each device picks what it can carry.
Low keeps today's default with adaptive resolution. High turns on the
Cinema effects (GTAO, bloom, DPR up to 2) for strong GPUs. The slow
laptop is not meant to run High. Cinema stays a `?cinema=1` link until
this lands. Consider choosing the starting preset from a short frame
time sample on load.

## Not planned for the demo

A swipe comparison between field photos and renders invites a
photorealism comparison the stylized scene cannot win. Use side-by-side
reference pairs on the portfolio page instead.

## December 20 walk follow-up

- [x] Close both private entrances on Аге Мамужића beside the City Hall gardens.
  Keep the pavement open. These two barriers are a local exception to the
  collision freeze. See [field notes](p3/FRONTAGES.md#entrance-gates-and-lane-return).
- [x] Add windows and extend the roof slopes on the returns visible at the
  right turn toward Штросмајерова by the three-section ochre building.
- [x] Align the City Hall north entrance mosaic with the central ridge.
  The repeat follows the ridge and the pattern descends on each side.
- [ ] Inspect every roof from street level, oblique views and above.
  Move past corners and check eaves, valleys, dormers and party walls for
  protruding faces, flicker, gaps and stretched tiles. Record the survey
  reference and camera position for each defect and repeat after repair.

## December 21 priorities

The [13 street walk repairs](p5/roads/README.md) and New Fountain square repairs are complete.
The [rear elevation survey](p5/REAR.md) is complete. Verify openings against photos. See the [field plan](p5/README.md#december-21-walk-priorities)
for measurements and the separate City Hall window and roof work. Keep
the continuous window surrounds deferred.

## December 21 walk follow-up

- [x] Close the lane from Димитрија Туцовића between 78 and 63 (ways
  77685155 and 77685130) with the wide wooden gate. The yard behind it is
  private. Its other entrance already has the hotel gate between 69 and 71,
  so the yard is now closed on both sides. This barrier is a local
  exception to the collision freeze. The rear elevations facing the yard
  stay in place. See [field notes](p3/FRONTAGES.md#hotel-yard-lane-gate).
- [x] Fold the round tools under a menu button. Pause stays above it on
  touch screens. Pressing outside the tools or Escape folds the menu.
  Tab opens and folds it during a walk, since the folded buttons hide
  their key badges.

## December 28 — next changes

- [ ] **Winter fair on Liberty Square.** Shown only with the winter season.
  - Planned for 1.4, see the [specification](V1_4_FAIR.md).
  - Huts in three variations, instanced, with string lights, standing
    visitors and steam. No brand names. Keep the walking routes open and add
    collisions.
  - Waits for the owner's reference frames of the fair: photos and stills
    from public videos. Keep them outside the repository and record sources.
  - Also needs the season mode and the night preset in `main`.
  - New module `environment/winter-fair.js`. The two
    [food kiosks](DATA_SOURCES.md#food-kiosks-by-city-hall) are done and stay
    in every season.
- [ ] **Events for the night.** The daytime events below stop at night. Think
  of a few scenes that belong to the dark square.

### When events run

Staged events run in the morning, by day and in the evening: the kiosk
workers and the local finds, such as the wedding, the balloon, the selfie and
the busker. At night they are off, and the kiosks close their shutters.
Passers-by keep walking. This is more natural and makes night the lighter mode.
`environment/square-events.js` holds the rule. New events must follow it.
