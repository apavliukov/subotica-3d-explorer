# A living Liberty Square for the first minute

The living square now loads by default. Use `?life=0` for the control
walk. Existing `?life=1` links still work. Samsung and Iris Xe timing is
pending for the combined scene.

Working plan, 28 December 2026. Start from local commit 4152f51. The
reviewer should see a recognizable City Hall, notice people crossing the
square and discover a small event by walking toward the fountain. This
must work when the opening flight is skipped, including on a phone.

## Two independent sessions

- Astra owns the walk, its tests, this plan and new visual audits. Work
  inside the existing study square. The first preview needs no new map,
  external models, backend change or result from the city study.
- Claude can take the [Petersburg study](PETERSBURG.md) in a separate T3
  session based on 4152f51. Use a separate worktree for edits, or stay
  read-only in the shared checkout. Keep findings in a new research
  directory. Leave site code, generated scene, existing surveys, benchmark
  scripts and this plan untouched. Schedule physical device runs separately.
- [Issue 3](https://github.com/apavliukov/subotica-3d-explorer/issues/3)
  tracks UHD 620 recovery. Defer it to compatibility work. Preserve its
  open deficits. The study can inform later city expansion after the demo.

## Full composition

Aim for 12 distinct pedestrians, two cyclists, a flock of 12 pigeons,
soft ground contact, a breeze in nearby crowns, a short fall of leaves
and one flag if a convincing mounting point is available. Treat counts
as art direction. Reduce distant activity on the phone first. Preserve
the foreground encounter, readable architecture and working controls.

| Moment | What the visitor sees | What to check |
| --- | --- | --- |
| Welcome | City Hall with a readable foreground behind the card | Still composition, no continuous animation under the menu |
| Flight at 10.5–15.5 s | Birds cross open sky beside the tower | Clear clock face, varied wing phases, no camera clipping |
| Landing or immediate skip | A pair crosses the middle distance while a solo walker approaches the fountain | Visible within three seconds of control in portrait and landscape |
| First 10 s on foot | A cyclist passes behind the walkers and continues out of view | No collision with the spawn or sudden reversal |
| Approach to the fountain | Ground pigeons lift as the visitor approaches, then settle away from the path | Trigger once per approach, allow retreat and re-entry |
| Return at dusk | Warm windows and lamps frame different silhouettes | Compare existing light presets first, keep the tower prominent |

## Build order and stopping points

Estimates are incremental active hours for one developer. Device access,
unattended measurements and design revisions can extend elapsed time.
Capture a short before/after sequence for each playable milestone.

1. **First playable preview, 2–4 h.** Add one URL switch, proposed
   `?life=1`, with the unchanged walk as control. Adapt the archived
   [walkers](audits/2026-12-27-pedestrians/walkers.mjs) and
   [flock](audits/2026-12-27-birds/flock.mjs) into site modules. Start
   with four walkers in two groups and 12 airborne birds. Replace the
   small circular tracks with clear paths in the landing view. Check the
   welcome, skip, full landing and first turn before adding more actors.
   Use the existing animation clock. Warm visible materials before the
   first encounter and record the time to usable controls separately.
   Deliver this preview as soon as it runs, even if device checks are pending.
2. **Street life, 3–5 h.** Spread 12 people across the landing, fountain
   and side paths. Vary proportions, clothing, gait and pauses. Keep
   planted feet stable and fade contact patches through toe-off. Adapt
   the [cyclist](audits/2026-12-27-cyclist/trial.mjs) with rotating wheels,
   pedalling and a through route. Add the second rider only after checking
   separation. Keep actors out of cached static shadows.
3. **Interactive moment, 2–4 h.** Add perched or feeding poses, a
   staggered takeoff, short arc and return for the existing flock.
   Test approach by walking and running, camera turns and repeated visits.
   Keep airborne birds and ground birds part of the same population.
4. **Atmosphere, 2–4 h.** Compare golden hour and dusk at the same camera.
   Try a brief local gust and [leaves](audits/2026-12-27-event/trial.mjs).
   Reject edge shimmer and endless redraws for distant detail. The
   [flag mount](audits/2026-12-27-flag/README.md) was synthetic. Omit it
   if it distracts from the architecture or lacks a credible location.
5. **Demo review, 2–4 h.** Fix the most visible defects first. Record
   matched phone and laptop runs, check the combined result against
   4152f51 and document remaining risks. Keep a single switch to revert.

Total estimate **11–21 active hours** including the first preview. If
time is short, keep the first two milestones and reserve time for review.
Defer cars, free flight, seasons and map expansion.

## Evidence before default activation

Follow the [protocol](README.md#acceptance-budget-v2). Save new evidence
under a dated audit directory. Never edit historical trials. Use a fixed
clock for visual checks and real elapsed time for performance. Test the
same landing and fountain route with and without the feature, at all
three lights. Check occlusion, path clearance, first draw, gap after
first draw, cold start, repeated passes, adaptive scale and heat. Test
pause, hidden tab, map, return, reset and zero settled draws when no
motion is visible. Check that skip and replay cannot duplicate actors.

Target Iris Xe at 40 FPS mean or better and Samsung at 30, with the
shared 30-frame floor. Separate startup from sustained walking. Missing
devices keep the preview experimental. Record missing coverage explicitly.
UHD 620 can reveal a bug locally and has no release veto. No push or deploy.
