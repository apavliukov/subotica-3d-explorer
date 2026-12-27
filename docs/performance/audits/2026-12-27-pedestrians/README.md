# Four pedestrian paths at 85e013f

Stage 4.2 needs a repeatable close turn and crossing traffic for testing
a shared walk clip. Use [these four circles and the fixed walking
camera](paths.mjs) as a diagnostic fixture. Run `node check.mjs` here
with site dependencies and the generated scene. See the [check](check.mjs)
and [output with snapshot hash](check.txt).

Each 15 s loop runs at 1.257 m/s with continuous tangent heading
(24°/s). Path bearings are radians from +X toward +Z. Camera angles
are degrees. At zero the nearest walker passes 3 m away toward −X.
Keep the path offsets fixed when staggering limb phases. Four pairs
cross twice each. The relative position traces a circle around the
difference of centres, so the absolute difference of its radius and
the centre distance gives the minimum separation over time. The
smallest is 2.123 m. Changing speeds or offsets invalidates this bound.

The nearest walkable boundary is at least 2.189 m away by subtracting
the loop radius from centre-to-edge distance. At 901 times per walker,
the centre and eight neighbouring probes (±0.25 m grid) cleared the
walk and furniture checks and avoided road polygons. The camera also
cleared both collision checks. At 16:9 and 1201 × 650, projected feet
and head centres (0 and 1.85 m) stayed within 0.869 of the frame
half-extent on both axes. This does not test occlusion, swinging limbs,
foot sliding or contact with the rendered paving.

Offline only. No runtime changes or UHD 620 measurements. Use the
unchanged scene as control for the staggered clip trial.

## Close turn at cb2f7e2

Hypothesis: one [procedural walk cycle](walkers.mjs) with 0.23 s offsets
can keep four walkers distinct and stop the inside shoe sliding through
the turn. A 0.56 s stance locks each shoe to its mid-stance path pose.
The swing interpolates path time and lifts the sole up to 115 mm.
The nominal sole bottom is 3 mm above world zero. This is a block
mannequin trial without shadow casting or contact shadows.

Compare the [production control](control0.png) with [eight phases](phases.png)
from 0 through 0.875 s at 125 ms steps. Each row is the original
700 × 300 region starting at (230, 200). The [pixel check](compare.py)
verified all RGB changes fit inside it. The nearest planted shoe's
35 × 4 interior patch stayed identical through 0.5 s. Its outline
stays put as the other leg swings past. At 0.75 s the legs merge in
projection and the red walker hides most of the green one. Green
reappears behind red on the right. No obvious reversed depth or missing
shoe at the near turn. The plain ground and absent shadows make exact
contact ambiguous. These samples cannot exclude sliding between frames
or clipping elsewhere on the loops.

One sequential pair plus a repeated control for counters. i7-8550U on
external power, one-minute load 0.94–1.42 at run boundaries. Chrome
159.0.8154.112, ANGLE Mesa Intel UHD Graphics 620 (KBL GT2), OpenGL ES
3.2 under Xvfb. Noon, 1280 × 720 viewport, 1201 × 650 canvas, DPR and
fixed ratio 1, same [snapshot](check.txt). Water inactive in both.

| Frozen view | Calls | Triangles | Clock subscribers |
| --- | ---: | ---: | ---: |
| Control repeat | 43 | 135025 | 0 |
| All eight phases | 44 | 135553 | 1 |

44 boxes add 528 triangles and one draw. Matrix payload is 2816 bytes
per update, colours 528 bytes once. Actual uploads unmeasured.
The [capture hook](turn.cjs) freezes time in temporary builds. From root:

```sh
export PLAYWRIGHT_PACKAGE="$(npm root -g)/@playwright/cli/node_modules/playwright"
d=docs/performance/audits/2026-12-27-birds
xvfb-run -a -s "-screen 0 1920x1080x24" node "$d/idle.cjs" --turn --fixed --capture
xvfb-run -a -s "-screen 0 1920x1080x24" node "$d/idle.cjs" --turn --fixed --capture --people
(cd docs/performance/audits/2026-12-27-pedestrians && python3 compare.py)
```

Keep for walking diagnostics only. No production change. No conclusion
on timing budgets, lifecycle, desktop presentation or other lights.
