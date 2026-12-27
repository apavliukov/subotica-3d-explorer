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
