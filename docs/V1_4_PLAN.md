# Release 1.4 plan

The winter fair. Contents and order agreed with the owner on 30 December 2026. The [fair specification](V1_4_FAIR.md) describes
the main part. D-numbers are frames of the [photo review](V1_3_PHOTOS.md). Photos stay outside Git.

## Decisions by the owner

- Winter speed on Iris Xe comes first, then the fair.
- The space between the houses and the lawn on Трг републике is too narrow in 1.3 and has to match the real one.
- The fair shows variety. Sellers change each year, so an exact copy is not needed.
- The [map of 46 places](v1.4/fair-map.png) is approved. The first ten are outlined on it.
- Stalls carry strings of light like the lamp decorations. Some strings cross the aisle and hang between trees. The Holy Trinity is not lit.
- One early Iris Xe run after the first ten stalls. The dispatcher does it on request, when the work is ready.
- The 150 m rule for the library figures goes ([issue 25](https://github.com/apavliukov/subotica-3d-explorer/issues/25)). They still load after the start.

## Order and owners

Branches are `1.4.0/<task>` from `release/1.4`. Codex runs at medium effort, at most four sessions at once.

| # | Task | Agent | Starts after |
| --- | --- | --- | --- |
| 1 | Winter speed: save about 1 ms of GPU time at the trees of Republic Square, at equal look. Find the cause of the long first season change. Remove the 150 m rule | Claude | Now |
| 2 | Width of Трг републике: lawn, rail, trees, lamps, brick bands. See [the measurements](v1.4/WIDTH.md) | Codex | Now |
| 3 | Grey boxes for the first ten stalls: places, collisions, loading, snow, season change, local cost | Claude | 1, 2 |
| 4 | Stall bodies, then goods and furniture. See [bodies](v1.4/STALLS.md) and [goods](v1.4/GOODS.md) | Codex | 3 |
| 5 | Garlands, bulbs, night, sellers and visitors | Claude | 3 |
| 6 | Pictures by day and at night, the owner's look, the early Iris Xe run | Claude | 4, 5 |
| 7 | Step 2 of the fair, as far as the run allows | Both | 6 |
| 8 | City Hall walls: grey and pale parts of the east front. See [the survey](v1.4/CITY_HALL.md) | Codex | 2 |

The covered passage at the north corner of City Hall is a separate task after step 1. It opens the building shell and is the first
to move to a later release.

## Winter speed

Release 1.3 on [Iris Xe](performance/audits/2026-12-30-release-1.3/README.md): the trees of Republic Square at golden hour 44.1 to 42.3 FPS, the
main front at night 49.7 to 44.3. The minimum is 40, and the first stalls stand in the first of these views.

A diagnostic run on 30 December 2026 compared 1.3 without snow, without decorations and without both. It is inconclusive: the laptop
ran about 20% slower than in the release run, and even 1.2.0 showed no difference from 1.3. No cause is named. What is known:

- In the release run 1.3 costs roughly 0.2–1.1 ms of GPU time more than 1.2.0. Frames sit at the 16.7 ms of the display, so a small cost
  takes many FPS.
- The trees of Republic Square take 16.8–17.0 ms. Any saving in this view helps, whether or not winter causes it.
- On the main front part of the cost is there in autumn too. This comes from two autumn rounds and is a lead, not proof.
- The first switch to autumn took 100–133 ms, also without snow and decorations. Something else that changes with the season causes it.

## Budget

| Measure against 1.3.0 | First ten | Whole fair |
| --- | ---: | ---: |
| FPS loss on Iris Xe | up to 2.5% | up to 5% |
| Triangles | 70,000 | 150,000 |
| Extra draws in the aisle view | 8 | 15 |
| Fair chunk, gzip | 25 KB | 40 KB |
| First season change, Iris Xe | under 100 ms, no longer than 1.3 | the same |

The entry stays under 275 KB with gzip, so the fair loads with `import()`. The numbers are targets, not measurements.

| Early run: median FPS at the trees, golden hour | Decision |
| --- | --- |
| 41.2 or more and a loss up to 2.5% | Continue with step 2 |
| 40 to 41.2 | Keep the ten, add nothing in this view. Step 2 only around the Holy Trinity |
| Under 40, or a loss over 5% | Cut and measure once more |
| Still under 40 | The owner decides |

If 1.3.0 itself runs under 42 in that session, compare the paired loss. Start the run
with a short check of 1.2.0 along the main front at night: about 14.7 ms, or the laptop is slow and the run stops. The gain of task 1 is room for the fair, so measure task 1 separately.
Cut in this order: small goods, standing visitors, garlands between crowns, furniture, number of stalls. Keep the variety.

## Moved to a later release

New Fountain surroundings (D47–D54), conifers, clipped bushes and hedges (D01–D05), car park islands (D56, D57), relief and floodlights of
the yellow house (D64–D66), figures on the Lilly corner (D67–D70), roof pigeons (D34, D44, D45, D64–D66).

## Not confirmed

- The width is 19 m from photos, plausibly 17–21 m, against 13.8 m in 1.3. The owner may measure it. The rail near Bíró does not fit
  the same line and stays provisional.
- The gap between the lawn stalls and the rail is about 1 m from the owner's memory and 1.8 ± 0.8 m from photos. Use 1 m.
- Places at the Holy Trinity, the kiosks and City Hall are approximate.
- The [night survey](v1.4/NIGHT.md) shows trading after dark, lit counters and overhead swags. Closing time is unknown.
- No frame shows cheese for certain. Its display is our addition.
