# Walk performance checkpoint

Start with the [living square preview](LIVING-SQUARE.md) on
`perf/automated-walk`. [Issue 3](https://github.com/apavliukov/subotica-3d-explorer/issues/3)
is deferred UHD 620 work. Keep the unrelated sound brief out of commits.
No push, merge or deployment.

## Session and measurement policy

The previous autonomous audit is inactive. Use the [current protocol](README.md).

- Group related tasks, fixes and verification in one session.
- Reuse existing evidence. Run focused benchmarks only for substantial
  changes and state which decision the result could change.
- Repeat only when the outcome could change that decision. Stop once
  the evidence rules out a candidate.
- Reserve the full acceptance suite for stage boundaries. Keep candidates
  experimental until they meet the [acceptance protocol](README.md).

## Stage 4 motion trials, desktop budget unmet

The Russian report on stages 1–3 was delivered in chat on 2026-12-27.
The separate Russian [stage 4 report](audits/2026-12-27-stage-4/README.md)
was delivered in chat on 2026-12-27. No motion qualified for production.
The desktop budget remains unverified.

Stage 1 closed by maintainer decision on 2026-12-26. Prioritize measured
savings at equal quality. Carry noisy desktop evidence and unresolved
stalls into acceptance. Do not resume standalone stage 1 investigations.

## Stage 1 archive

- Classic and detail paths have collision tests. The input walk targets
  waypoints and records missed legs before the remaining interaction checks.
- The paired runner builds isolated production snapshots, overlays the same
  profiler and generated scene, then records first and warm passes separately.
- Run `python3 -m unittest discover -s scripts/performance` for report checks.
- Check the latest manifest in `build/bench/` and the benchmark lock before
  resuming. Preserve partial results. Never run simultaneous GPU measurements.
- Pending evidence: quiet desktop adaptive comparison,
  quiet Firefox timing, desktop thermal loop and
  repeated pairs.
  Archive each decision in the performance index. Do not start fence work
  or detail additions until the comparison workflow is verified.

The [Xvfb pair](audits/2026-12-26-xvfb/README.md) completed both modes.
All 72 comparisons replayed exactly. Identical bundles showed high variance.
The [desktop attempt](audits/2026-12-26-desktop-interrupted/README.md)
stopped on input. Reserve desktop runs for a quiet period.

## Offline report verification

On 2026-12-26 the original five [report tests](../../scripts/performance/test_benchmark.py)
passed. Three synthetic pairs added 2 ms of CPU time per frame on the warm
golden New Fountain to Blue Fountain leg. With a constant 2 ms control,
the CLI exited 1 and flagged only that leg and its route total. With controls
of 1, 2 and 4 ms the same loss raised a watch and exited 0. Both reports
contained 36 rows. Temporary fixtures provide no hardware evidence.

The [Xvfb input smoke](audits/2026-12-26-input/README.md) verified
south-v2 on SwiftShader. A 60 s timeout at 1280 × 720 still allowed
all interaction checks to run. At 480 × 400 with a 600 s limit all four
legs passed. Neither run drew during the two idle seconds.

The [blank control](audits/2026-12-26-blank/README.md) passed independent
timestamp checks. Under Xvfb, [UHD 620](audits/2026-12-26-blank/README.md#intel-uhd-620-under-xvfb)
averaged 59.96 FPS with no gaps over 35 ms. SwiftShader averaged 34.74 FPS.

The [lifecycle probe](audits/2026-12-26-lifecycle/README.md) passed on
Chrome under Xvfb with SwiftShader. Use the dedicated profile launcher.
Playwright's default focus handling masked tab visibility in earlier runs.

The [Firefox input test](audits/2026-12-26-firefox/README.md) passed
under Xvfb with software rendering. All four legs retained capture and
idle recorded zero draws. The [offline replay](audits/2026-12-26-firefox/README.md#offline-replay-of-walking-intervals)
excludes the initial idle interval and preserves all 641 frames.
Run `node --test site/test/walk-summary.test.js` for regression checks.

The [fullscreen pair](audits/2026-12-26-fullscreen/README.md) verified
all 13,190 fixed frames at 1920 × 1080 on UHD 620 under Xvfb after rejecting
1918 × 972. All 18 warm candidate rows missed budget. Seven report tests pass.

The [Intel input smoke](audits/2026-12-26-input/README.md#uhd-620-under-xvfb)
passed all four legs with capture at 1280 × 720 and the default 15 s
timeout. Zero idle draws. Chrome needed explicit ANGLE gl-egl under Xvfb.

The [Intel lifecycle check](audits/2026-12-26-lifecycle/README.md#uhd-620-under-xvfb)
passed at 1280 × 720 under Xvfb. Both resumes advanced and all four
settled intervals had zero additional draws.

The [adaptive fullscreen pair](audits/2026-12-26-adaptive-fullscreen/README.md)
verified all 20,975 frames at 1920 × 1080 under Xvfb on UHD 620. Every warm
frame used 1056 × 594. All 18 warm candidate rows missed budget. Both
reports replayed exactly.

The [desktop blank control](audits/2026-12-26-blank/README.md#intel-uhd-620-on-the-desktop)
averaged 59.81 FPS on UHD 620 with no gaps over 100 ms on the quiet
repeat. The first trial had an idle counter reset and 11 such gaps.

The [quiet desktop fixed pair](audits/2026-12-26-desktop-fixed/README.md)
verified 23,847 frames and all 36 comparisons. Warm p95 was 33.4 ms
versus 16.8 ms blank. Both noon passes had a gap above 100 ms. Separate
presentation tracing remains open.

The [adaptive desktop attempts](audits/2026-12-26-desktop-adaptive/README.md)
verified 54,554 frames and 72 comparisons. Both pairs overlapped normal
desktop use. Defer desktop measurements until the machine is quiet.

## Window buffer replay

On 2026-12-26 the [report](../../scripts/performance/benchmark_report.py)
validated 78,401 desktop window frames across three pairs and 34,165
fullscreen frames across two pairs. The two older Xvfb window pairs
(50,149 frames) lack viewport data and replay with a warning. All six
archived JSON reports matched by value and Markdown matched byte for byte.
Ten report tests pass. This offline check adds no hardware measurements.

## Timestamp replay

On 2026-12-26 all 162,715 frames in the seven pairs above passed the
[timing checks](BENCHMARK.md). All six reports matched the archived JSON
by value and Markdown byte for byte. The rejected fullscreen trial was
excluded. All 13 tests passed, including synthetic invalid origins,
non-increasing and non-finite timestamps, rounding and a corrupt interval
between legs. No new GPU measurements.

## Detail route replay

On 2026-12-26 a synthetic detail-v1 pair produced all 48 combinations
of pass, light and section. A final frame with index 7 previously counted
only toward the total. The report now rejects it even when all seven legs
remain present and ordered. All 14 tests passed. Seven classic pairs
(162,715 frames) reproduced six JSON reports by value and Markdown byte
for byte. No new GPU measurements.

## One-sided GPU timers

On 2026-12-26 a synthetic 30 ms candidate with no control timers exposed
a skipped budget check. All 18 warm rows now flag GPU mean and p95.
Reversing the pair leaves both GPU budgets unknown. Both directions
show the measured side and omit GPU deltas, alerts and regressions.
All 15 tests passed. Seven classic pairs (162,715 frames) reproduced
six JSON reports by value and Markdown byte for byte. No new GPU runs.

## Candidate failure recovery

On 2026-12-26 the [runner test](../../scripts/performance/test_runner.py)
simulated candidate failure before and after download. Both retained the
control, all downloaded bytes, the unfinished manifest entry and the
inconclusive traceback. Replay now names the unfinished file instead of
raising KeyError and leaves the diagnostic intact. All 16 tests passed.
No browser or GPU run.

## Manifest coverage

On 2026-12-26 replay accepted both files without a candidate entry,
bypassing its power check. It also accepted duplicate and extra entries.
All three cases now fail before writing reports. All 17 tests passed.
Seven pairs (162,715 frames) reproduced six archived JSON reports by
value and Markdown byte for byte. No new GPU measurements.

## Replay configuration

On 2026-12-26 standalone replay returned success with no screens and
no recordings. Zero pairs raised TypeError. Runner and replay now share
one configuration check. All 18 tests passed, including 15 invalid
configurations that preserve existing diagnostics. Six archived reports
matched by JSON value and Markdown bytes across seven classic pairs.
No new hardware measurements.

Step 1.3 has deterministic coverage for both modes, route metadata,
buffers, rolling seconds, tails, missing timers and incomplete recordings.
Synthetic regressions exercise per-leg reporting. Stage 1 still needs
quiet desktop adaptive evidence, quiet Firefox timing, investigation of
persistent stalls, alternating reference pairs to quantify variance
and the ten-minute thermal check. Budget misses remain open.

## Adaptive desktop preflight

On 2026-12-26 at 19:12:32 UTC the i7-8550U was on AC with an active,
unlocked Wayland session. Load averages were 1.63, 1.90 and 3.09.
The benchmark lock was free. The latest run (20261226T184651Z) had
both recordings and reports. Mutter reported only 73.813 s since input.
Given the [two interrupted pairs](audits/2026-12-26-desktop-adaptive/README.md),
defer the eleven-minute visible run until a longer idle period. No new
GPU measurements or repeated polling.

## Fixed desktop timing

[Warm noon replay](audits/2026-12-26-desktop-fixed/README.md#warm-noon-gaps)
found 108.4 ms between control callback work and the next callback.
The candidate first interval included a drop in wait from 81.6 to
14.7 ms. Both timestamp misses stand. No new GPU measurements.

## Chrome trace smoke test

On 2026-12-26 [benchmark-trace](BENCHMARK.md#fixed-noon-trace) captured
both passes under Xvfb on UHD 620. See the [audit](audits/2026-12-26-noon-trace/README.md).
All 5,220 marks matched. All 18 Python and 38 site tests passed.

## Xvfb warm gap

[Row 2349](audits/2026-12-26-noon-trace/README.md#warm-row-2349)
had 144.546 ms between callback dispatches. A 160.733 ms software
draw used 29.413 ms of Viz thread CPU. The swap took 0.020 ms.
The 166.7 ms budget miss stands. Offline analysis only.

[Offline comparison](audits/2026-12-26-noon-trace/README.md#offline-comparison-check)
reproduced the manual timeline. All 18 tests passed. Desktop input
was recent (Mutter idle 0.751 s, then 51.715 s at 19:23:52 UTC).
No new desktop run.

## Desktop noon trace

[Quiet desktop replay](audits/2026-12-26-noon-trace/README.md#desktop-comparison)
matched 4,378 marks on UHD 620. Both displays used software Viz.
Warm row 1 had 66.7 ms between timestamps and 21.865 ms between marks.
No interval exceeded 100 ms. The p95 miss and earlier stalls remain open.

## Firefox desktop input

[Wayland on UHD 620](audits/2026-12-26-firefox/README.md#desktop-wayland)
passed all four legs and drew zero idle frames. Ten walking gaps exceeded
100 ms. Mutter idle reset near pointer release. Timing remains inconclusive.
For a future Firefox repeat sample idle throughout capture and release.

## Adaptive desktop samples

[Third pair](audits/2026-12-26-desktop-adaptive/README.md#sampled-desktop-pair)
replayed exactly. Both recordings had a Mutter idle reset, about five
minutes apart. No warm gaps over 100 ms. Timing remains inconclusive.

## Passive desktop control

[Ten minutes without a benchmark](audits/2026-12-26-desktop-adaptive/README.md#passive-desktop-control)
showed no resets across either expected five-minute boundary. The
third pair remains inconclusive. No new GPU measurements.

## Adaptive desktop repeat

[Fourth pair](audits/2026-12-26-desktop-adaptive/README.md#fourth-desktop-pair)
replayed exactly. Both runs had idle resets. The final four minutes
showed sustained desktop activity. All 36 comparisons raised alerts
with identical bundles. Reserve further desktop runs for a quiet period.

## Thermal loop preparation

[Fixed noon loop](BENCHMARK.md#thermal-loop) verified offline. Synthetic
CLI replay counted 604.8 s over 12 laps. Lap 12 fell from 50 to 25 FPS
and every leg showed p95 40 ms. Missing and shortened laps failed.
All 20 Python and 38 site tests, typecheck, targeted lint and production
build passed. No new GPU measurements or scheduled runs.

## Thermal loop on UHD 620

[Xvfb replay](audits/2026-12-26-thermal/README.md) verified 607.559 s.
Early and late warm medians were 45.39 and 45.29 FPS. Every lap missed
p95. Lap 7 had all 15 warm stalls. Fixed screen versus walk viewport
validation. Archived replay matched byte for byte. All 22 Python tests passed.

## Stage 2.1 golden hour

[UHD 620 pass costs](audits/2026-12-26-golden/README.md) under Xvfb.
Warm GPU 10.59 ms including bloom 1.44, vignette 0.38 and SMAA 1.56.
Bypassing the chain measured 8.37 ms but changes quality. Keep it on.

## Stage 2.1 bloom levels

[Three versus five](audits/2026-12-26-bloom/README.md) saved four draws
but narrowed the solar halo. Warm GPU 10.18 to 10.17 ms under Xvfb on
UHD 620. Reject the candidate. Keep five levels.

## Stage 2.1 vignette

[Merged blend](audits/2026-12-27-vignette/README.md) saved one draw.
Warm GPU 13.18 to 12.75 ms on UHD 620 under Xvfb. Four views identical,
ten west pixels differed by more than eight levels with water fixed.
Keep experimental pending desktop repeats. No shipping changes.

## Stage 2.2 garden posts

[Hidden posts](audits/2026-12-27-posts/README.md) removed one draw and
62,370 peak triangles on UHD 620 under Xvfb. First GPU 13.56 to 13.25 ms,
warm 13.62 to 12.68 ms. All 18 warm control stalls were on the crossing.
Variable load confounds pacing. Keep posts visible.

## Stage 2.2 spatial segments

[16 m grid](audits/2026-12-27-segments/README.md) matched 693 transforms
and four views within two RGB levels. UHD 620 under Xvfb saw 25 extra
peak calls, warm GPU 13.03 to 12.99 ms and CPU 2.89 to 3.32 ms.
Keep one batch.

## Stage 2.2 distant posts

[Two levels](audits/2026-12-27-post-lod/README.md) saved 32,454 peak
triangles for one extra draw on UHD 620 under Xvfb. First GPU rose
0.59 ms, warm fell 0.69 ms. Shadow refresh changed 103 pixels by over
eight levels only in the candidate. Keep the original batch.

## Stage 2.3 tree crowns

[Trunks only](audits/2026-12-27-crowns/README.md) saved 37,632 peak
triangles at equal draws on UHD 620 under Xvfb. First GPU fell 0.47 ms,
warm 0.23 ms. Warm FPS stayed near 33.4. Keep full crowns.

## Stage 2.3 projected crown size

[Terminal branches](audits/2026-12-27-crown-lod/README.md) saved 18,816
peak triangles on UHD 620 under Xvfb. Warm GPU 13.73 to 13.22 ms,
unchanged at the opening. The control stalled 16 times on the crossing.
Shadow refresh changed 33 pixels above eight levels only with LOD.
Keep full crowns.

## Stage 2.4 City Hall frontages

[Separate meshes](audits/2026-12-27-frontages/README.md) saved 2% of
time-weighted warm triangles on UHD 620 under Xvfb. Peak draws rose
from 102 to 115. First GPU fell 0.17 ms, warm rose 0.57 ms. Keep
merged relief. No shipping changes.

## Stage 2.4 building occlusion

[Evidence review](audits/2026-12-27-occlusion/README.md) found no
isolated cost for fully hidden cells. Defer the trial. Flight and
overhead unchanged. No stage 2 variant has shipped.

## Stage 2 desktop vignette

[Reversed order](audits/2026-12-27-vignette/desktop/README.md) on UHD 620.
Input stopped the candidate, then the control on retry. Warm candidate
31.81 FPS, seven stalls, GPU 13.95 ms. No paired delta. Keep separate
passes. Avoid further launches while the desktop is active.

## Stage 2 decision

[Offline review](audits/2026-12-27-stage-2/README.md) found zero combined
savings. All six quiet fixed desktop routes and 30 legs missed p95.
Keep default detail frozen. Avoid launches during desktop activity.

## Stage 3.1 entrance controls

[Twelve City Hall frames](audits/2026-12-27-portal/README.md#production-controls-at-4d831b1)
on UHD 620 under Xvfb. Close views show the full grille. Distant bars
drop out at golden hour and dusk. A lamp partially covers the flight
view. No timing claim. Default detail stays frozen.

## Stage 3.1 procedural entrance

[Buffer inspection](audits/2026-12-27-portal/README.md#procedural-baseline-at-df39736)
found 63 triangles, 9,828 attribute bytes and no dedicated draw.
Every triangle contributes frontally. Offline only. No shipping change.

## Stage 3.1 baked entrance

[UHD 620 under Xvfb](audits/2026-12-27-portal/README.md#baked-trial-at-f127dce)
matched twelve poses. Golden and dusk square contrast spans rose from
4 to 14. Saved 50 triangles at one extra draw and 1.33 MiB. No timings.

## Stage 3.1 hybrid entrance

[Hybrid frames](audits/2026-12-27-portal/README.md#hybrid-trial-at-d456d6a)
matched twelve UHD 620 controls under Xvfb. No visible lateral gaps.
Same distant contrast score as baked, softer close bars than procedural.
Four triangles saved for one draw and 1.33 MiB extra. Keep procedural.

## Stage 3.1 grille motion

[Golden lateral sequence](audits/2026-12-27-portal/README.md#lateral-motion-at-e26dceb)
on UHD 620 under Xvfb. All bars retained contrast. Procedural p95
contrast change was 1.18 levels against 4.42 baked and 5.48 hybrid.
Keep procedural. No playback timing claim.

## Stage 3.2 central arch

[Estimated 30 cm reveal](audits/2026-12-27-portal/README.md#stage-32-reveal-at-f12290b)
on UHD 620 under Xvfb matched twelve controls. No visible inner cracks.
The projecting crown obscures the centre bracket. +98 triangles.
No timing claim or production change.

## Stage 3.2 balcony cornice

[Projected band and brackets](audits/2026-12-27-portal/README.md#stage-32-cornice-at-1d81eea)
restored the middle bracket but clipped the balcony openings on UHD 620
under Xvfb. +120 triangles over recess. No timing or production change.

## Stage 3.2 balcony clearance

[Projected parapet](audits/2026-12-27-portal/README.md#stage-32-balcony-at-95af495)
cleared the lip in six close views. Both returns looked closed on
UHD 620 under Xvfb. +20 triangles over cornice. No timing claim.

## Stage 3.2 upper motion

[Golden pass](audits/2026-12-27-portal/README.md#stage-32-upper-motion-at-d54b625)
on UHD 620 under Xvfb. All 189 sampled gaps retained contrast. The
bright facet fragmented then disappeared without returning. Trial only.

## Stage 3.2 ceramic reference

[Entrance turret rib](audits/2026-12-27-ceramic/README.md) spans
1.21–1.31 px from the square and falls above both close frames.
Eight triangles. Offline only. Blender 4.5.18 LTS available.

## Stage 3.2 ceramic visibility

[Depth probe](audits/2026-12-27-ceramic/README.md#depth-visibility-at-c6e0db0)
found 69 visible pixel centres from the square and 44 at 17.5 s.
Both aimed close views and flight at 15.5 s were fully blocked. Offline only.

## Stage 3.2 ceramic normals

[Blender comparison](audits/2026-12-27-ceramic/README.md#blender-normals-at-9b046f8)
retained 3.64° mean normal difference from the square and 1.88° in
flight. Changed coverage under 0.3 pixel per view. Offline only.

## Stage 3.2 ceramic mips

[Filtered strips](audits/2026-12-27-ceramic/README.md#rib-mip-filtering-at-fb91b78)
increased mean normal error in both views. Keep the fold. Avoid 248
logical bytes and two standalone requests. Offline only.

## Stage 3.2 ceramic occlusion

[Blender local occlusion](audits/2026-12-27-ceramic/README.md#local-occlusion-at-3a7496b)
changed by 0.080 pp on average from the square and 0.095 pp in flight
at 32 × 32 with 512 rays. Only one flight pixel reached 1/255. Skip
the bake. Offline only.

## Stage 3.3 trials complete

[Four City Hall trials](audits/2026-12-27-stage-3-3/README.md)
support keeping existing geometry. Only the window extension was
tested live. It saved no draws or startup bytes. Desktop first-turn
timing remains unknown. No new tier or collision change.

## Stage 3.4 Jovan Nenad control

[Offline framing](audits/2026-12-27-nenad/README.md) found 2,004 figure
triangles and four clear walking positions. Keep the 6.5 m player
exclusion radius and existing flight mesh. No runtime change.

## Stage 3.4 Jovan Nenad views

[18 UHD 620 controls](audits/2026-12-27-nenad/README.md#production-controls-at-e1573a6)
under Xvfb show a straight cloak hem from behind. Branches obscure
part of the group at 17 s. No timing claim or runtime change.

## Stage 3.4 cloak trial

[Flared folds](audits/2026-12-27-nenad/README.md#flared-cloak-at-b42ee8d)
cost zero extra triangles but expose round ends in all three lights.
Rejected after 12 UHD 620 pairs under Xvfb. No runtime change.

## Stage 3.4 continuous hem

[Closed folds](audits/2026-12-27-nenad/README.md#continuous-hem-at-c475a41)
removed the round ends and saved 56 triangles in the temporary mesh.
Rear folds disappear at noon. 12 UHD 620 pairs under Xvfb. Trial only.

## Stage 3.4 alternating relief

[Tinted rear folds](audits/2026-12-27-nenad/README.md#alternating-relief-at-e9646d1)
restored noon contrast in 12 UHD 620 comparisons under Xvfb. Front
and 45° crops match plain. Trial only.

## Stage 3.4 rear transition

[Rear sweep](audits/2026-12-27-nenad/README.md#rear-transition-at-0225bbb)
found at least four extra outline samples on every switch in both
directions. Keep production on foot and in flight. Offline only.

## Stage 3.4 garden inventory

[Walking projections](audits/2026-12-27-gardens/README.md) cover ten
sculptures and the fountain vessels. Bíró Károly fills 715 px vertically
at 1.101 m. Two south busts reach 510 px. Offline only.

## Stage 3.4 garden views

[Six UHD 620 frames](audits/2026-12-27-gardens/README.md#production-controls-at-07bfadd)
under Xvfb show both figures unobstructed. Bíró Károly has a flat
shoulder line in all three lights. No runtime or timing change tested.

## Stage 3.4 shoulder trial

[Sloping shoulders](audits/2026-12-27-gardens/README.md#sloping-shoulders-at-093109b)
remove the flat shelf for two extra triangles. Three UHD 620 front pairs
under Xvfb, three identical S3 controls. Trial only.

## Stage 3.4 shoulder profile

[Three profile pairs](audits/2026-12-27-gardens/README.md#shoulder-profile-at-16ad018)
on UHD 620 under Xvfb show a wider join without a gap or spike at
1.261 m. A lighter facet appears at noon. Trial only.

## Stage 3.4 oblique shoulders

[Three 45° pairs](audits/2026-12-27-gardens/README.md#oblique-shoulders-at-0ce696c)
on UHD 620 under Xvfb show no exposed point or gap at 1.221 m.
Keep the ridge for transition testing only.

## Stage 3.4 shoulder transition

[Outline comparison](audits/2026-12-27-gardens/README.md#shoulder-transition-at-f2d775d)
found at least 1.46 px of frontal displacement at 720p and 2.19 px at
1080p across 428 poses. Keep production. Offline only.

## Stage 3 decision

[Exit review](audits/2026-12-27-stage-3/README.md) closed the trials
without accepting new detail. Navigation and rendering are unchanged.
Keep defaults frozen. Desktop pacing and compatibility checks remain open.

## Stage 4.1 flock framing

[Four offline controls](audits/2026-12-27-birds/README.md) separate
New Fountain animation from the trial sphere. Theatre and sky rays
verified. No motion or runtime change.

## Stage 4.1 idle baseline

[UHD 620 under Xvfb](audits/2026-12-27-birds/README.md#idle-baseline-at-f383ed7)
confirmed zero frames in eight dry windows and 120–121 in five wet
windows. Restoring water woke the walk. No production changes.

## Stage 4.1 flock idle trial

[UHD 620 under Xvfb](audits/2026-12-27-birds/README.md#flock-idle-trial-at-4ed3792)
confirmed one extra draw inside and none outside. Four dry exits slept.
Wet −5° returned 103 frames against 120. Trial only.

## Stage 4.1 adaptive wet returns

[Three UHD 620 pairs under Xvfb](audits/2026-12-27-birds/README.md#wet-returns-at-e6988fb)
gave −16, −3 and +3 return frames with birds. Only the first flock
run reduced scale. Inconclusive. No production change.

## Stage 4.1 fixed wet returns

[Three fixed pairs under Xvfb on UHD 620](audits/2026-12-27-birds/README.md#fixed-wet-returns-at-136395e)
verified ratio 1 in all 2,134 frames. Return deltas 0, −3, 0. Largest
loss on exit with birds offscreen. No production change.

## Stage 4.1 frozen wings

[Eight UHD 620 comparisons under Xvfb](audits/2026-12-27-birds/README.md#frozen-wings-at-025e44e)
show birds across the roofline with no depth loss. Some silhouettes
merge or read as triangles. Trial only.

## Stage 4.1 flock lifecycle

[One UHD 620 pair under Xvfb](audits/2026-12-27-birds/README.md#flock-lifecycle-at-c700989)
slept on pause, hidden tab and overhead. Hidden retained one subscriber
with no clock advance. All three returns resumed. Trial only.

## Stage 4.1 full orbit

[Offline projections](audits/2026-12-27-birds/README.md#full-orbit-at-c6d03af)
show brief overlaps in both dry views and no viewport clipping.
Keep formation for walking tests. No production change.

## Stage 4.1 walking leg

[Offline replay](audits/2026-12-27-birds/README.md#walking-leg-at-84a90c2)
cleared 601 stations. Five birds crossed the roofline at both aspects.
Water enters after the flock and stays on after exit. No runtime change.

## Stage 4.1 fixed walk

[One UHD 620 pair under Xvfb](audits/2026-12-27-birds/README.md#fixed-walk-at-712de1f)
cleared warm targets at 60.00 and 59.80 FPS. GPU rose 0.59 ms warm
and fell 0.49 ms on first entry. Trial only.

## Stage 4.1 adaptive walk

[One UHD 620 pair under Xvfb](audits/2026-12-27-birds/README.md#adaptive-walk-at-caaf86b)
held ratio 1 throughout. Both warm passes cleared targets. First flock
exit window fell to 49.89 FPS against 60.00. Trial only.

## Stage 4.1 decision

[Three adaptive pairs on UHD 620 under Xvfb](audits/2026-12-27-birds/README.md#adaptive-repeats-at-8398889)
showed no recurring first exit loss. Median warm exit delta −1.35 FPS.
All warm legs met timing targets. Keep the flock out of production and 4.10.

## Stage 4.2 pedestrian paths

[Four offline loops](audits/2026-12-27-pedestrians/README.md) cleared
walk and furniture checks. Eight crossings, minimum separation 2.123 m.
Nearest turn at 3 m. No runtime change.

## Stage 4.2 close turn

[Eight phases on UHD 620 under Xvfb](audits/2026-12-27-pedestrians/README.md#close-turn-at-cb2f7e2)
added one draw and 528 triangles. Stable sole patch through 0.5 s.
Leg silhouettes overlap at 0.75 s. Trial only.

## Stage 4.2 walking leg

[Offline replay](audits/2026-12-27-pedestrians/README.md#walking-leg-at-b4d2551)
cleared 901 stations and all 16 crossing sightlines at both aspects.
Water enters after 10 s. No runtime change.

## Stage 4.2 fixed walk

[One fixed UHD 620 pair under Xvfb](audits/2026-12-27-pedestrians/README.md#fixed-walk-at-758105e)
fell from 44.15 to 28.34 FPS warm with four stalls. Control p95
33.4 ms. Load rose to 6.50. Attribution unresolved. Trial only.

## Stage 4.2 reverse fixed walk

[Reverse UHD 620 pair under Xvfb](audits/2026-12-27-pedestrians/README.md#reverse-fixed-walk-at-09b7693)
had no stalls. Four walkers reached 59.00 FPS warm against 57.14.
Load stayed at 2.70–2.96. Order and load remain confounded. Trial only.

## Stage 4.2 third fixed walk

[Three fixed UHD 620 pairs under Xvfb](audits/2026-12-27-pedestrians/README.md#third-fixed-walk-at-3a283f9)
showed median warm dry CPU +1.09 ms and wet −0.13 ms. Third pair
load reached 10.48 with nine warm control stalls and three with four
walkers. Keep experimental.

## Full-screen priority clarified on 27 December

At the next desktop acceptance check, prioritize the [30 FPS floor](README.md#budget-agreed-on-26-december-2026)
in adaptive full screen. Revisit the [manual hotspots](../PERFORMANCE.md#manual-walk-on-the-slow-laptop-and-hotspots).
Compare normal Chrome launch with the benchmark's forced X11 and ANGLE
settings on the same route under similar load. Verify actual compositing
in each case. [Software Viz](audits/2026-12-26-noon-trace/README.md#desktop-comparison)
was observed in the harness. The user's browser path is unknown.
A spot check at 11:05 CET showed balanced power and a 1150 MHz GPU
maximum matching RP0. No settings changed. Record clocks and thermals
during the walk before drawing conclusions about throttling.

## Stage 4.2 fourth fixed walk

[Control first on UHD 620 under Xvfb](audits/2026-12-27-pedestrians/README.md#fourth-fixed-walk-at-db241a9)
started at 2.99 and 2.94 load. First dry CPU rose 0.48 ms, close to
the reverse pair. No stalls over 100 ms. Warm wet p95 missed at
33.4 ms with walkers. Load reached 4.93. Trial only.

## Stage 4.2 adaptive walk

[Four first on UHD 620 under Xvfb](audits/2026-12-27-pedestrians/README.md#adaptive-walk-at-fe96bc0)
held full scale. First dry CPU rose 0.30 ms. Opening gap 133.3 ms.
Warm wet p95 improved from 33.4 to 16.8 ms, reversing pair 4.
Keep experimental.

## Stage 4.2 reverse adaptive walk

[Control first on UHD 620 under Xvfb](audits/2026-12-27-pedestrians/README.md#reverse-adaptive-walk-at-3f4d29a)
reproduced the costly opening callback (65.6 ms, gap 100 ms).
Remaining dry CPU differed by 0.003 ms. Both warm wet p95 values
were 33.3 ms at full scale. Keep experimental.

## Stage 4.2 opening phases

[Control first on UHD 620 under Xvfb](audits/2026-12-27-pedestrians/README.md#opening-phases-at-546212b)
opened in 2.4 ms vs 4.7 ms with four. Warm 2.3 vs 1.6 ms.
Earlier opening spike unresolved. Four hit a 100.1 ms gap after the
first scale drop at 9.3329 s. Both warm p95 values missed at 33.4 ms.

## Stage 4.2 scale phases

[Four first on UHD 620 under Xvfb](audits/2026-12-27-pedestrians/README.md#scale-phases-at-ebd008b)
opened with 111.6 ms inside draw at scale 1. Warm first drops spent
42.6 vs 33.7 ms in useRatio. Both warm p95 values missed at 33.4 ms.
Four dropped further to 0.7225. Keep experimental.

## Stage 4.2 warm-up coverage

[Offline replay](audits/2026-12-27-pedestrians/README.md#warm-up-coverage-at-6985cda)
confirmed welcome and east hold skip walkers. A frame between begin
and pose activates all 44 instances at spawn. Prior submission in
the slow recording is unknown. No new hardware data.

## Stage 4.2 submission check

[Short UHD 620 checks under Xvfb](audits/2026-12-27-pedestrians/README.md#submission-check-at-6436eb6)
verified zero vs one prior submission and one per west frame in both
passes. Production unchanged. Timing pending.

## Stage 4.2 adaptive submission

[Cold then prior on UHD 620 under Xvfb](audits/2026-12-27-pedestrians/README.md#adaptive-submission-at-8d59da4)
showed slow first submission west (280.1 ms) or east (126.6 ms).
Both warm floors missed. Resolution and load differed. Trial only.

## Stage 4.2 fixed submission

[Prior then cold on UHD 620 under Xvfb](audits/2026-12-27-pedestrians/README.md#fixed-submission-at-2292691)
reproduced the slow first draw at scale 1 (109.2 ms east or 135.7 ms
west). Both warm passes missed mean FPS and p95. Reject forced east
submission as a fix. Keep walkers off.

## Stage 4.2 lifecycle

[Two UHD 620 pairs under Xvfb](audits/2026-12-27-pedestrians/README.md#lifecycle-at-354af88)
passed pause, map and dry offscreen idle. Hidden retained one
subscriber without frames or clock advance. All returns resumed.
Only water remained active in the original east hold. Keep walkers off.

## Stage 4.2 decision

[Shadow replay](audits/2026-12-27-pedestrians/README.md#shadow-cache-at-4284512)
found zero cached walker draws through motion and exit. Forced casting
retained one. Offline only. Keep four disabled due to first-use stalls.

## Stage 4.3 crowd paths

[Offline fixture](audits/2026-12-27-pedestrians/README.md#crowd-paths-at-7f71eb7)
passed separation and clearance for twelve. First four unchanged.
No hardware run.

## Stage 4.3 decision

[One fixed UHD 620 pair](audits/2026-12-27-pedestrians/README.md#population-at-c52bd06)
confirmed triple matrix bytes and equal peak calls. Twelve missed
warm mean and both missed p95. Keep off. No further count runs.

## Stage 4.4 decision

[Offline west replay](audits/2026-12-27-pedestrians/README.md#distant-poses-at-4c2d61b)
rejected straight legs at 12 m. At the worst switch 307 changed pixels
cleared the world at 1201 × 650. No hardware run. Keep walkers off.

## Stage 4.5 decision

[Offline contact probes](audits/2026-12-27-pedestrians/README.md#contact-patches-at-2fde1aa)
held through 24 light switches. Reject abrupt cutoff after 0.006 mm
of lift. Keep off with walkers. No UHD 620 or raster checks.

## Stage 4.6 wind screen

[South garden replay](audits/2026-12-27-wind/README.md)
found 51 and 130 single-sample edge reversals with clear rays.
Dry exit excludes all six bounds. Offline only. Keep wind off.

## Stage 4.6 decision

[Fixed UHD 620 pair under Xvfb](audits/2026-12-27-wind/README.md#dry-holds-at-4256c88)
confirmed zero exit draws. Visible sway drew 60 and 92 frames in
two-second holds and produced 1,275 green-channel reversals of at
least 16/255 per cycle. Keep trees static.

## Stage 4.7 controls

[Offline flag views](audits/2026-12-27-flag/README.md) verify two dry
sightlines and exits at both sizes. Synthetic lamp attachment only.
No hardware run or production change.

## Stage 4.7 decision

[Fixed UHD 620 pair under Xvfb](audits/2026-12-27-flag/README.md#dry-holds-at-6253098)
passed all eight exits. Far motion produced 30 green-channel steps
of at least 16/255 and no qualifying reversals per cycle but kept
drawing 102 and 119 frames in two seconds. Keep the flag out.

## Stage 4.8 controls

[Offline cyclist loop](audits/2026-12-27-cyclist/README.md) passed
720 steps, a clear 3 m pass and a lamp crossing. Both views dry.
No hardware run or production change.

## Stage 4.8 decision

[Fixed UHD 620 pair under Xvfb](audits/2026-12-27-cyclist/README.md#fixed-passes-at-a6dec94)
showed no seam stall. Six ground rays matched and the lamp hid most
of the rider. Both returns missed p95. Keep disabled.

## Stage 4.9 controls

[Offline leaf fall](audits/2026-12-27-event/README.md) verified 712
positions and a dry exit at both sizes. No production change or GPU run.

## Stage 4.9 decision

[Fixed UHD 620 pair under Xvfb](audits/2026-12-27-event/README.md#fixed-event-at-62634bf)
passed all twelve idle holds. Warm p95 16.8 ms. First visible submission
took 83.3 ms with a subsequent 133.3 ms gap. Keep disabled.

## Stage 4.10 decision

[Combined review](audits/2026-12-27-stage-4/README.md) found no accepted
motion and no production delta from 1e52a48 to 675aca3. Skip the identical
scene comparison. Desktop budget and compatibility remain unverified.

## Stage 5.1 comparison fixture

[Browser comparison v1](audits/2026-12-27-browser/README.md) freezes
the dusk route, four test walkers, interactions and image checks.
Offline camera checks passed. No GPU run or production change.

## Stage 5.2 Xvfb backend check

[Chrome probe](audits/2026-12-27-browser/README.md#backend-availability-at-26695aa)
found no adapter in three launches. Benchmark flags gave UHD 620
WebGL 2 fallback. Forced Vulkan lost both contexts. No route timing.

## Stage 5.2 desktop Chrome

[Quiet desktop probe](audits/2026-12-27-browser/README.md#desktop-chrome-at-27975c2)
confirmed no adapter and UHD 620 WebGL 2 fallback without extra flags.
Empty scene only. No native comparison or production change.

## Stage 5.2 desktop Firefox

[Firefox 156 on Wayland](audits/2026-12-27-browser/README.md#desktop-firefox-at-d1fd45d)
exposed no navigator.gpu. WebGL 2 fallback initialized with UHD 620
activity. Neither desktop browser provided a native pair. Defer porting.

## Stage 5.3 device preparation

[Portable r187 check](audits/2026-12-27-browser/README.md#portable-check-v1)
passed local JSON download checks. UHD 620 fallback reproduced under Xvfb.
Stronger laptop and Samsung unavailable. No native timing or mobile smoke.

## Stage 5.4 decision

[ADR 0008](../adr/0008-keep-webgl-2.md) retains Three.js WebGL 2.
No production changes or new measurements. The desktop budget remains
unverified. Step 5.2 needs a native UHD 620 adapter.

## Next step

Build the [first playable preview](LIVING-SQUARE.md#build-order-and-stopping-points).
The [Petersburg study](PETERSBURG.md) is independent and assigned to a
separate maintainer-managed session. No autonomous run queued.
