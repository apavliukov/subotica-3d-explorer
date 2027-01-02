# Walk performance

The walk must remain accessible in a browser. Use the [two budgets](#acceptance-budget-v2) for new detail. Start with the [living square](LIVING-SQUARE.md). The [city research brief](PETERSBURG.md) runs separately. The [five-stage plan](PLAN.md) records earlier work.
Keep new measurements, trade-offs and decisions in this directory.
See [make benchmark](BENCHMARK.md) for paired runs and [progress](PROGRESS.md) for the current checkpoint.
Request laptop and phone runs by the [device run rules](RUN-QUEUE.md).

## Audit archive

| Date | Build | Evidence | Decision |
| --- | --- | --- | --- |
| 2027-01-02 | 61eb447 + strings of light | [Winter fair strings](audits/2027-01-02-fair-garlands/README.md) | One draw, 6,852 triangles and 1,352 bytes gzip in the lazy fair. Night cost under the noise on UHD 620, no new programs on a season change. Iris Xe and Samsung unmeasured. |
| 2027-01-02 | a8dc434 + falling lights | [North walk lights](audits/2027-01-02-light-sticks/README.md) | One draw, 48 triangles, isolated median 0.011 ms on UHD 620. Whole-frame change unresolved. Iris Xe and Samsung unmeasured. |
| 2027-01-02 | a8dc434 + stall bodies | [Winter fair stalls](audits/2027-01-02-fair-models/README.md) | One draw, 18,659 triangles and 5,087 bytes gzip. First autumn 133 ms on UHD 620. Iris Xe and Samsung unmeasured. |
| 2027-01-01 | 4591102 | [Winter fair boxes](audits/2027-01-01-fair-boxes/README.md) | One draw and 120 triangles. First autumn 83–233 ms on UHD 620. Iris Xe and Samsung unmeasured. |
| 2026-12-31 | 7f57744 + season preparation | [First season change](audits/2026-12-31-season-pause/README.md) | No program links on season changes on UHD 620. Iris Xe and Samsung unmeasured. |
| 2026-12-31 | 7f57744 + east wall | [City Hall east wall](audits/2026-12-31-city-hall-walls/README.md) | 1,592 more triangles on the same facade draw. Iris Xe and Samsung unmeasured. |
| 2026-12-31 | d9535df + ground order | [Republic Square trees](audits/2026-12-31-tree-view/README.md) | UHD 620 median savings of 0.69–1.02 ms per view by drawing the base plane after paving. All 12 image pairs match. Iris Xe and Samsung unmeasured. |
| 2026-12-31 | 24c2100 | [Republic Square width](audits/2026-12-31-street-width/README.md) | One more draw and 914 fewer triangles in four local views. Iris Xe and Samsung unmeasured. |
| 2026-12-30 | 5403621 (1.2.0) vs ca25066 (1.3) | [Release 1.3](audits/2026-12-30-release-1.3/README.md) | Whole routes on Iris Xe lose up to 4.0%. The main front at night loses 12.2% and five more sections are over 5%: accepted by the owner for 1.3.0, to be optimized in 1.5. No gaps over 100 ms. The 150 m rule for the library figures saves nothing. Samsung holds 60 FPS. |
| 2026-12-30 | e5aad80 + tree rows | [Trees and city model](audits/2026-12-30-tree-rows/README.md) | Three pairs with snow on UHD 620. The row views keep the same draw count. One more draw by Bíró. Iris Xe and Samsung unmeasured. |
| 2026-12-30 | e5aad80 + leaf lighting | [Autumn leaves at night](audits/2026-12-30-autumn-leaves/README.md) | The same street lighting on a direct start and after a season change. No extra draws. UHD 620 visual check only. |
| 2026-12-30 | 536420e + wire decorations | [Deer, snowflakes, stars and 2027](audits/2026-12-30-wire-decorations/README.md) | Five winter meshes with 50,900 triangles on two existing materials, in a chunk of their own. First season switch 250–267 ms against 200–233 ms without them on UHD 620. Iris Xe and Samsung unmeasured. |
| 2026-12-30 | 536420e + winter decorations | [Theatre fir, sleigh and Santa](audits/2026-12-30-winter-decorations/README.md) | Four winter meshes, 34,854 triangles on shared materials. Season checks on UHD 620. Iris Xe and Samsung pending. |
| 2026-12-30 | ece9370 + fixed canvas | [Resolution stall](audits/2026-12-30-resolution-stall/README.md) | All 43 gaps in the 1.2 Iris Xe recordings follow a canvas resize. Steps now resize only the effect chain: gaps from 95 ms fall from 157 to 2 there, but about 50 ms remain at the third frame, from resizing the effect targets. |
| 2026-12-30 | c6da6ed + paving | [City Hall paving](audits/2026-12-30-paving/README.md) | Six more static meshes and 3,603 more triangles before culling. Same walking mask. UHD 620 visual check only. Iris Xe and Samsung pending. |
| 2026-12-30 | 9a5f86e + theatre | [National Theatre portico](audits/2026-12-30-theatre/README.md) | 2,375 more triangles in the same draw. Autumn and snow checked on UHD 620. Iris Xe and Samsung unmeasured. |
| 2026-12-30 | c6da6ed + small corrections | [Lamp, statue, kiosks and post box](audits/2026-12-30-small-corrections/README.md) | One extra instanced mesh and 3,240 more triangles. UHD 620 visual check only. Iris Xe pending. |
| 2026-12-30 | c6da6ed + winter fountains | [Fountains in winter](audits/2026-12-30-winter-fountains/README.md) | One tent mesh on a shared material, light frames and swans on one glowing material. Winter draws no fountain water. First season switch 233–367 ms against 417–517 ms before, on a busy UHD 620. Iris Xe and Samsung pending. |
| 2026-12-30 | 74c6e9e + cycleway | [Roundabout shops](audits/2026-12-30-cycle-strip/README.md) | Two surface outlines changed. Same walking mask. UHD 620 visual check only. |
| 2026-12-30 | 622569b + lazy models | [Lazy library sculptures](audits/2026-12-30-lazy-models/README.md) | Main bundle 621 to 261 KB with gzip. 34,100 fewer triangles in the opening view. Same picture on UHD 620. Iris Xe and Samsung pending. |
| 2026-12-29 | d0e9b08 vs live season switch | [Season switch](audits/2026-12-29-season-switch/README.md) | UHD 620 only: 50–220 ms per switch, nothing kept. Samsung and Iris Xe pending. |
| 2026-12-29 | d0e9b08 + stars | [Stars and Moon](audits/2026-12-29-stars/README.md) | One draw at night or dusk. Checked camera motion at full and reduced resolution on UHD 620. Iris Xe and Samsung pending. |
| 2026-12-29 | Opening sky | [Poster comparison](audits/2026-12-29-opening-sky/README.md) | Four lights at two widths on UHD 620. No sky drift on the welcome card. |
| 2026-12-29 | 5403621 + snow prototype | [Winter snow](audits/2026-12-29-snow/README.md) | Settled snow adds no scene draws and 1.29 ms mean GPU time in the fixed UHD 620 view. Optional snowfall adds one draw. Shared shaders and a precomputed map reduced the first season switch to 33–183 ms in the integration run. Iris Xe and Samsung pending. |
| 2026-12-29 | 273129e (1.1.1) vs 934a358 (1.2) | [Release 1.2](audits/2026-12-29-release-1.2/README.md) | Whole routes on Iris Xe lose up to 2.9%. The opening view at golden hour loses 8.1% on the route and 2.5% alone, accepted by the owner. Fewer gaps over 100 ms. Samsung holds 60 FPS. JavaScript grows by 370 kB with gzip. |
| 2026-12-29 | 934f001 (1.0.0) vs 273129e (1.1.1) | [Release 1.1.1](audits/2026-12-29-release-1.1.1/README.md) | Measured after the release. Whole routes on Iris Xe are as fast or faster. The walk between the fountains at dusk loses 7.2%. A 117 ms gap at each resolution step in the opening view at dusk. Samsung holds 60 FPS. |
| 2026-12-29 | 8251bc1 + cars | [Parked cars](audits/2026-12-29-parked-cars/README.md) | Ten instanced cars add three draw calls and 0.1–0.3 ms of GPU time on UHD 620. Samsung and Iris Xe pending. |
| 2026-12-29 | 8251bc1 + square details | [Post box, kiosks and trees](audits/2026-12-29-square-details/README.md) | Six extra draws on the approach. Iris Xe and Samsung pending. |
| 2026-12-29 | Sri Chinmoy memorial | [Before](audits/2026-12-29-peace-memorial/before.webp) and [after](audits/2026-12-29-peace-memorial/after.webp) | Noon at (−57, −73) on UHD 620. Same garden batch, no additional draws. Iris Xe and Samsung unmeasured. |
| 2026-12-29 | 273129e + atlantes | [Library atlantes](audits/2026-12-29-atlantes/README.md) | Visual checks. 32,580 more triangles and 357 kB of download, no new draws. Iris Xe and Samsung pending. |
| 2026-12-29 | 7f891e1 + park monuments | [Northwest garden and south busts](audits/2026-12-29-park-monuments/README.md) | Nine matched views including Bíró Károly. One fewer draw where jug water was visible. Iris Xe and Samsung pending. |
| 2026-12-29 | 7f891e1 + ground | [South parking and Liberty Square](audits/2026-12-29-ground/README.md) | Ten paired views. Walking mask unchanged. Device timing pending. |
| 2026-12-29 | e3cb084 vs clouds with the pause fix, people | [Fourth device batch](audits/2026-12-29-device-batch-4/README.md) | The pause on a light switch is fixed. Whole routes lose up to 2.0% on Iris Xe, the tour group at night 6.9% from the clouds. Samsung holds 60 FPS. |
| 2026-12-29 | b9adc76 vs finds, signs, clouds | [Third device batch](audits/2026-12-29-device-batch-3/README.md) | Walk within the FPS budget on both devices. Light switches on Iris Xe got worse, up to 1.4 s first and 167 ms later: prepare the skies ahead. |
| 2026-12-28 | bdd4879 + clouds | [Clouds](audits/2026-12-28-clouds/README.md) | Five skies in four presets, slow drift. 0.2 to 0.5 ms per frame on UHD 620 standing still. Device timing waits for acceptance. |
| 2026-12-28 | 0b05118 + bdd4879 + finds | [Signs, kiosks and night](audits/2026-12-28-finds-interface/README.md#with-place-signs-kiosks-and-night) | Functional checks. Finds now draw from 80 m. Measured in the third batch. |
| 2026-12-28 | 728049f + NPC appearance | [Walkers](audits/2026-12-28-npc/README.md) and [event figures](audits/2026-12-28-event-figures/README.md) | Visual checks. One additional pedestrian draw. Measured with clouds in the fourth device batch. |
| 2026-12-28 | e512409 vs finds, interface, night kiosks | [Second device batch](audits/2026-12-28-device-batch-2/README.md) | No regression. Samsung within budget. Iris Xe has 117 ms gaps at resolution steps, in main as well: make the step cheaper. |
| 2026-12-28 | 934f001 vs night, kiosks, seasons, finds | [First device batch](audits/2026-12-28-device-batch/README.md) | Three rounds on Iris Xe and Samsung. All warm sections within budget on the tested routes. The finds were not drawn: remeasure. |
| 2026-12-28 | 934f001 + kiosks | [Food kiosks](audits/2026-12-28-food-kiosks/README.md) | Visual check. Four meshes. Timing is in both device batches above. |
| 2026-12-28 | e3b1fd1 + plan and signs | [Shared plan and six signs](audits/2026-12-28-plan-sign/README.md) | Desktop and emulated touch checks. Iris Xe and Samsung pending. |
| 2026-12-28 | f37aa2a + ba79271 | [Finds and interface](audits/2026-12-28-finds-interface/README.md) | UHD 620 functional checks. Samsung and Iris Xe pending. |
| 2026-12-28 | 4473d9c + flags | [Four entrance flags](audits/2026-12-28-four-flags/README.md) | Two UHD 620 views. Samsung and Iris Xe pending. |
| 2026-12-28 | 0a76ee9 + alignment | [Centred pair](audits/2026-12-28-angled-flags/README.md#centred-pair) | UHD 620 front view. Samsung and Iris Xe pending. |
| 2026-12-28 | 41f92dc + poles | [Inclined flags](audits/2026-12-28-angled-flags/README.md) | UHD 620 side view. Samsung and Iris Xe pending. |
| 2026-12-28 | caeb8c8 + wedding and flag | [State flag and musicians](audits/2026-12-28-wedding-flags/README.md) | UHD 620 visual checks. Samsung and Iris Xe pending. |
| 2026-12-28 | 53b927d + flag | [Bunjevci flag](audits/2026-12-28-bunjevci/README.md) | UHD 620 entrance view. Samsung and Iris Xe pending. |
| 2026-12-28 | 07eec1c + pedestrians | [East facade](audits/2026-12-28-east-walk/README.md) | Eight per side. UHD 620 visual check. Samsung and Iris Xe pending. |
| 2026-12-28 | 35e8464 + placement | [Eight finds](audits/2026-12-28-finds/README.md#eight-finds) | Six triggers and four UHD 620 views. Samsung and Iris Xe pending. |
| 2026-12-28 | c722f28 + finds | [Musician and cat](audits/2026-12-28-finds/README.md) | Two UHD 620 views. Samsung and Iris Xe timing pending. |
| 2026-12-28 | c722f28 + interface | [Light, captions and camera](audits/2026-12-28-interface/README.md) | Desktop functional check only. Samsung and Iris Xe pending. |
| 2026-12-28 | 934f001 + seasons and clock | [Winter opening](audits/2026-12-28-seasons/README.md) | Golden poster reviewed. Samsung and Iris Xe timing pending. |
| 2026-12-28 | a27fcb3 + shield | [City Hall arms](audits/2026-12-28-city-arms/README.md) | Three visual checks. Device timing deferred to the combined review. |
| 2026-12-28 | 88ab082 + windows | [North facade](audits/2026-12-28-north-windows/README.md) | Five visual checks. Device timing deferred to the combined review. |
| 2026-12-28 | 69f2ea9–0417111 + polish | [Combined square](audits/2026-12-28-square-review/README.md) | Visual review only. Keep behind `?life=1`. Target device runs deferred. |
| 2026-12-28 | 664e01f | [Living square preview](audits/2026-12-28-living-square/README.md) | Four walkers and 12 birds behind `?life=1`. Visual check only. Samsung and Iris Xe pending. |
| 2026-12-28 | 0ef62bd / a0f7041 | [Budget v2 replay](audits/2026-12-28-budget/README.md) | Offline. Three of 30 warm sections still exceed 33.5 ms. Both noon runs stall. |
| 2026-12-27 | 230c111 | [ADR 0008](../adr/0008-keep-webgl-2.md) | Keep WebGL 2. No native pair on UHD 620. Offline review. |
| 2026-12-27 | 612afa3 + portable check | [Device export](audits/2026-12-27-browser/README.md#portable-check-v1) | JSON verified locally. Laptop and Samsung pending. |
| 2026-12-27 | d1fd45d + desktop probe | [Desktop Firefox](audits/2026-12-27-browser/README.md#desktop-firefox-at-d1fd45d) | No navigator.gpu. WebGL 2 fallback initialized with UHD 620 activity. |
| 2026-12-27 | 27975c2 + desktop probe | [Desktop Chrome](audits/2026-12-27-browser/README.md#desktop-chrome-at-27975c2) | No WebGPU adapter. Both contexts used UHD 620 WebGL 2 without extra flags. |
| 2026-12-27 | 26695aa + probe | [Backend availability](audits/2026-12-27-browser/README.md#backend-availability-at-26695aa) | Chrome under Xvfb. No WebGPU adapter. Benchmark flags gave UHD 620 WebGL 2 fallback. |
| 2026-12-27 | 1f3f5a2 | [Browser comparison v1](audits/2026-12-27-browser/README.md) | Offline freeze. Six stages and 18 camera samples. No backend measurements. |
| 2026-12-27 | 675aca3 | [Stage 4 decision](audits/2026-12-27-stage-4/README.md) | No motion accepted. Production unchanged since stage 3. Offline review. |
| 2026-12-27 | 62634bf + probe | [Leaf event](audits/2026-12-27-event/README.md#fixed-event-at-62634bf) | UHD 620 under Xvfb. All holds slept. First gap reached 133.3 ms. Keep disabled. |
| 2026-12-27 | 1deed28 | [Local event controls](audits/2026-12-27-event/README.md) | Offline. Eight falling leaves in a dry view with a dry exit. Timing pending. |
| 2026-12-27 | a6dec94 + probe | [Cyclist passes](audits/2026-12-27-cyclist/README.md#fixed-passes-at-a6dec94) | UHD 620 under Xvfb. Both returns missed p95. Keep disabled. |
| 2026-12-27 | 5629665 | [Cyclist controls](audits/2026-12-27-cyclist/README.md) | Offline. Clear 3 m pass and partial then full lamp occlusion at sampled points. |
| 2026-12-27 | 6253098 + probe | [Flag dry holds](audits/2026-12-27-flag/README.md#dry-holds-at-6253098) | UHD 620 under Xvfb. All exits slept. Reject continuous distant motion for little visible change. |
| 2026-12-27 | dc819f3 | [Flag controls](audits/2026-12-27-flag/README.md) | Offline. Two clear views and two dry exits for a synthetic lamp flag. |
| 2026-12-27 | 4256c88 + probe | [Wind dry holds](audits/2026-12-27-wind/README.md#dry-holds-at-4256c88) | UHD 620 under Xvfb. Zero exit draws. Reject continuous sway due to visible idle cost and edge reversals. |
| 2026-12-27 | c7b53b1 | [South garden wind](audits/2026-12-27-wind/README.md) | Offline. 51 and 130 single-sample reversals. Dry exit excludes all six trees. Keep off pending browser check. |
| 2026-12-27 | 2fde1aa | [Contact patches](audits/2026-12-27-pedestrians/README.md#contact-patches-at-2fde1aa) | Offline. Stable through 24 light switches. Reject abrupt cutoff at toe-off. |
| 2026-12-27 | 4c2d61b | [Distant poses](audits/2026-12-27-pedestrians/README.md#distant-poses-at-4c2d61b) | Offline. Reject straight legs at 12 m. Silhouette changed on 14 of 15 switch frames. |
| 2026-12-27 | c52bd06 + probe | [Population](audits/2026-12-27-pedestrians/README.md#population-at-c52bd06) | UHD 620 under Xvfb. Twelve missed warm mean and p95. Keep off. |
| 2026-12-27 | 7f71eb7 + fixture | [Crowd paths](audits/2026-12-27-pedestrians/README.md#crowd-paths-at-7f71eb7) | Offline. Minimum separation 1.170 m. Timing pending. |
| 2026-12-27 | 4284512 | [Walker shadow cache](audits/2026-12-27-pedestrians/README.md#shadow-cache-at-4284512) | Offline. Zero walker shadow draws. Keep four disabled due to first-use stalls. |
| 2026-12-27 | 354af88 + harness | [Walker lifecycle](audits/2026-12-27-pedestrians/README.md#lifecycle-at-354af88) | UHD 620 under Xvfb. Zero dry idle frames offscreen. All returns resumed. Keep off. |
| 2026-12-27 | 2292691 | [Fixed submission](audits/2026-12-27-pedestrians/README.md#fixed-submission-at-2292691) | UHD 620 under Xvfb. First submission took 109.2 ms east or 135.7 ms west. Keep walkers off. |
| 2026-12-27 | 8d59da4 | [Adaptive submission](audits/2026-12-27-pedestrians/README.md#adaptive-submission-at-8d59da4) | UHD 620 under Xvfb. Slow first submission in both views. Warm floors 15 and 29 FPS. Scale and load differed. |
| 2026-12-27 | 6436eb6 + harness | [Submission check](audits/2026-12-27-pedestrians/README.md#submission-check-at-6436eb6) | UHD 620 under Xvfb. Verified zero vs one prior pedestrian submission. Timing pending. |
| 2026-12-27 | 6985cda | [Pedestrian warm-up](audits/2026-12-27-pedestrians/README.md#warm-up-coverage-at-6985cda) | Offline. Welcome skips walkers. Active spawn may submit them before the hold. |
| 2026-12-27 | ebd008b | [Scale phases](audits/2026-12-27-pedestrians/README.md#scale-phases-at-ebd008b) | UHD 620 under Xvfb. Opening draw 111.6 ms with four. Both runs spent over 33 ms resizing warm. Trial only. |
| 2026-12-27 | 546212b | [Opening phases](audits/2026-12-27-pedestrians/README.md#opening-phases-at-546212b) | UHD 620 under Xvfb. Four opened in 4.7 ms. First scale drop coincided with a 100.1 ms gap. Trial only. |
| 2026-12-27 | 3f4d29a | [Reverse adaptive pedestrian walk](audits/2026-12-27-pedestrians/README.md#reverse-adaptive-walk-at-3f4d29a) | UHD 620 under Xvfb. Opening callback 65.6 ms with walkers. Both warm passes met timing targets. Trial only. |
| 2026-12-27 | fe96bc0 | [Adaptive pedestrian walk](audits/2026-12-27-pedestrians/README.md#adaptive-walk-at-fe96bc0) | UHD 620 under Xvfb. Full scale throughout. Four walkers opened with a 133.3 ms gap. Repeat control first. |
| 2026-12-27 | db241a9 | [Fourth fixed pedestrian walk](audits/2026-12-27-pedestrians/README.md#fourth-fixed-walk-at-db241a9) | UHD 620 under Xvfb. No stalls with similar starting loads. Warm wet p95 33.4 ms with walkers. Trial only. |
| 2026-12-27 | 3a283f9 | [Third fixed pedestrian walk](audits/2026-12-27-pedestrians/README.md#third-fixed-walk-at-3a283f9) | UHD 620 under Xvfb. Nine warm control stalls and three with walkers. Load reached 10.48. Trial only. |
| 2026-12-27 | 09b7693 | [Reverse pedestrian walk](audits/2026-12-27-pedestrians/README.md#reverse-fixed-walk-at-09b7693) | UHD 620 under Xvfb. No stalls in reverse order. Load also changed. Trial only. |
| 2026-12-27 | 758105e | [Fixed pedestrian walk](audits/2026-12-27-pedestrians/README.md#fixed-walk-at-758105e) | UHD 620 under Xvfb. Four warm stalls with walkers as load rose. Repeat in reverse order. |
| 2026-12-27 | b4d2551 | [Pedestrian walk](audits/2026-12-27-pedestrians/README.md#walking-leg-at-b4d2551) | Offline. All 16 crossing rays clear on the westbound leg. UHD 620 timing pending. |
| 2026-12-27 | cb2f7e2 | [Close pedestrian turn](audits/2026-12-27-pedestrians/README.md#close-turn-at-cb2f7e2) | Eight UHD 620 phases under Xvfb. Stable sole patch through 0.5 s. One extra draw. Trial only. |
| 2026-12-27 | 85e013f | [Pedestrian paths](audits/2026-12-27-pedestrians/README.md) | Offline. Eight crossings, minimum separation 2.123 m. UHD 620 pending. |
| 2026-12-27 | 8398889 | [Flock decision](audits/2026-12-27-birds/README.md#adaptive-repeats-at-8398889) | Three UHD 620 pairs under Xvfb. First exit loss did not recur. Warm exits slightly slower. Keep off. |
| 2026-12-27 | caaf86b | [Adaptive flock walk](audits/2026-12-27-birds/README.md#adaptive-walk-at-caaf86b) | UHD 620 under Xvfb. Full scale throughout. Repeat first-pass exit. |
| 2026-12-27 | 712de1f | [Fixed flock walk](audits/2026-12-27-birds/README.md#fixed-walk-at-712de1f) | UHD 620 under Xvfb. Both warm legs cleared targets. GPU cost inconclusive. |
| 2026-12-27 | 84a90c2 | [Flock walk](audits/2026-12-27-birds/README.md#walking-leg-at-84a90c2) | Offline. Clear route with five roof crossings by distinct birds. UHD 620 pending. |
| 2026-12-27 | c6d03af | [Full orbit](audits/2026-12-27-birds/README.md#full-orbit-at-c6d03af) | Brief overlaps, no viewport clipping. Offline only. Keep formation for walking tests. |
| 2026-12-27 | c700989 | [Flock lifecycle](audits/2026-12-27-birds/README.md#flock-lifecycle-at-c700989) | UHD 620 under Xvfb. Hidden tab retained one subscriber with zero frames. All returns resumed. |
| 2026-12-27 | 025e44e | [Frozen wings](audits/2026-12-27-birds/README.md#frozen-wings-at-025e44e) | Eight UHD 620 frames under Xvfb matched without depth testing. Trial only. |
| 2026-12-27 | 136395e | [Fixed wet returns](audits/2026-12-27-birds/README.md#fixed-wet-returns-at-136395e) | UHD 620 under Xvfb. Return loss at most three frames. Trial only. |
| 2026-12-27 | e6988fb | [Adaptive wet returns](audits/2026-12-27-birds/README.md#wet-returns-at-e6988fb) | UHD 620 under Xvfb. One large loss in three pairs. Check fixed scale. |
| 2026-12-27 | 4ed3792 | [Flock idle trial](audits/2026-12-27-birds/README.md#flock-idle-trial-at-4ed3792) | UHD 620 under Xvfb. Four dry exits slept. Repeat the slower wet return. |
| 2026-12-27 | f383ed7 | [Flock idle baseline](audits/2026-12-27-birds/README.md#idle-baseline-at-f383ed7) | UHD 620 under Xvfb. Eight dry windows slept. Water resumed after restoration. |
| 2026-12-27 | 1e52a48 | [Flock controls](audits/2026-12-27-birds/README.md) | Four offline poses separate water and flock visibility. See idle baseline above. |
| 2026-12-27 | f313d3c | [Stage 3 decision](audits/2026-12-27-stage-3/README.md) | No new tier accepted. Keep the existing scene for motion trials. Offline review. |
| 2026-12-27 | f2d775d | [Shoulder transition](audits/2026-12-27-gardens/README.md#shoulder-transition-at-f2d775d) | All 428 frontal poses exceed one pixel at both sizes. Keep production. Offline only. |
| 2026-12-27 | 0ce696c | [Oblique shoulders](audits/2026-12-27-gardens/README.md#oblique-shoulders-at-0ce696c) | Three UHD 620 pairs under Xvfb. No protruding tip at 45°. Test transition. |
| 2026-12-27 | 16ad018 | [Shoulder profile](audits/2026-12-27-gardens/README.md#shoulder-profile-at-16ad018) | Three UHD 620 pairs under Xvfb. No gap below the head. Check the oblique view. |
| 2026-12-27 | 093109b | [Sloping shoulders](audits/2026-12-27-gardens/README.md#sloping-shoulders-at-093109b) | Three UHD 620 pairs per figure under Xvfb. S3 unchanged. Check the profile. |
| 2026-12-27 | 07bfadd | [Garden views](audits/2026-12-27-gardens/README.md#production-controls-at-07bfadd) | Six UHD 620 frames under Xvfb. Test Bíró Károly’s shoulder contour. |
| 2026-12-27 | e797117 | [Garden sculptures](audits/2026-12-27-gardens/README.md) | Ten sculptures and fountain vessels. Check Bíró Károly and S3 first. Offline only. |
| 2026-12-27 | 0225bbb | [Rear transition](audits/2026-12-27-nenad/README.md#rear-transition-at-0225bbb) | Reject hard switch at all 214 sampled distances. Offline only. |
| 2026-12-27 | e9646d1 | [Alternating relief](audits/2026-12-27-nenad/README.md#alternating-relief-at-e9646d1) | 12 UHD 620 triples under Xvfb. Noon folds visible. Test transition. |
| 2026-12-27 | c475a41 | [Continuous hem](audits/2026-12-27-nenad/README.md#continuous-hem-at-c475a41) | 12 UHD 620 pairs under Xvfb. 56 fewer triangles. Weak noon folds. |
| 2026-12-27 | b42ee8d | [Flared cloak](audits/2026-12-27-nenad/README.md#flared-cloak-at-b42ee8d) | 12 UHD 620 pairs under Xvfb. No extra triangles. Reject exposed caps. |
| 2026-12-27 | e1573a6 | [Jovan Nenad views](audits/2026-12-27-nenad/README.md#production-controls-at-e1573a6) | 18 UHD 620 frames under Xvfb. Test the cloak outline on foot. |
| 2026-12-27 | 055854a | [Jovan Nenad control](audits/2026-12-27-nenad/README.md) | 2,004 figure triangles in one 5,468-triangle mesh. Offline only. |
| 2026-12-27 | dd29b17 | [City Hall tier decisions](audits/2026-12-27-stage-3-3/README.md) | Keep existing geometry in all four sections. No demonstrated walking gain. |
| 2026-12-27 | 51e841f | [Tower clock marks](audits/2026-12-27-tower/README.md) | No in-frame sample below 0.9 px for the whole group of marks. Keep 64 triangles. Offline only. |
| 2026-12-27 | 19f9d0d | [Roof flight comparison](audits/2026-12-27-ceramic/README.md#flight-comparison-at-19f9d0d) | All 12 UHD 620 pairs differed under Xvfb. Peak 120/255. Keep all ribs. |
| 2026-12-27 | eb8c6b4 | [Roof rib widths](audits/2026-12-27-ceramic/README.md#stage-33-roof-widths-at-eb8c6b4) | 32 triangles eligible through 11.65 s of flight at both resolutions. Offline only. |
| 2026-12-27 | 39253e7 | [Live window extension](audits/2026-12-27-windows/README.md#live-extension-at-39253e7) | 18 identical UHD 620 pairs under Xvfb. Zero buffer calls on extension. Trial only. |
| 2026-12-27 | 5ff823c | [Close window comparison](audits/2026-12-27-windows/README.md#close-comparison-at-5ff823c) | Eight pixels changed by 1/255 across twelve UHD 620 pairs under Xvfb. Proceed to live trial only. |
| 2026-12-27 | 96531be | [Window buffers](audits/2026-12-27-windows/README.md#window-buffers-at-96531be) | Full payload at warm-up, zero extra bytes on extension. Offline only. |
| 2026-12-27 | 819767c | [Window flight comparison](audits/2026-12-27-windows/README.md#flight-comparison-at-819767c) | All 12 UHD 620 pairs identical under Xvfb at 6 and 11 s. Keep full detail pending buffer checks. |
| 2026-12-27 | 688eff1 | [Window widths](audits/2026-12-27-windows/README.md) | Both rows below 0.9 px through 11.433 s of flight. Keep walking detail. Offline only. |
| 2026-12-27 | ab3d3f1 | [Entrance buffers](audits/2026-12-27-portal/README.md#stage-33-entrance-buffers-at-ab3d3f1) | Five new buffers, 1,126,944 bytes. Skip whole-facade switch. Offline only. |
| 2026-12-27 | 23c4271 | [Flight comparison](audits/2026-12-27-portal/README.md#stage-33-flight-comparison-at-23c4271) | Six UHD 620 pairs identical at 6 s under Xvfb. Live switch untested. |
| 2026-12-27 | fb88e42 | [Entrance displacement bound](audits/2026-12-27-portal/README.md#stage-33-displacement-bound-at-fb88e42) | Flight only at both resolutions. Hold on foot. Offline only. |
| 2026-12-27 | fecdd43 | [Distant entrance](audits/2026-12-27-portal/README.md#stage-33-distant-entrance-at-fecdd43) | Both shifts below one pixel only in mid-flight. Reject span alone. Offline only. |
| 2026-12-27 | 10d02ae | [Entrance projection](audits/2026-12-27-portal/README.md#stage-33-entrance-projection-at-10d02ae) | First 34 approach samples offscreen. Keep the tier stable during both legs. Offline only. |
| 2026-12-27 | 3a7496b | [Local rib occlusion](audits/2026-12-27-ceramic/README.md#local-occlusion-at-3a7496b) | One flight pixel and no square pixels reached 1/255. Skip the bake. Offline only. |
| 2026-12-27 | fb91b78 | [Rib mip filtering](audits/2026-12-27-ceramic/README.md#rib-mip-filtering-at-fb91b78) | Auto mean error 11.77° square and 16.17° flight. Keep folded normals. Offline only. |
| 2026-12-27 | 9b046f8 | [Blender rib normals](audits/2026-12-27-ceramic/README.md#blender-normals-at-9b046f8) | Filtered mean difference 3.64° square and 1.88° flight. Offline only. |
| 2026-12-27 | c6e0db0 | [Ceramic rib visibility](audits/2026-12-27-ceramic/README.md#depth-visibility-at-c6e0db0) | Visible from the square and at 17.5 s. Both aimed close views blocked. Offline only. |
| 2026-12-27 | 3931c1e | [Ceramic rib projection](audits/2026-12-27-ceramic/README.md) | Eight triangles. About one pixel across from the square. Offline only. |
| 2026-12-27 | d54b625 | [Arch and balcony motion](audits/2026-12-27-portal/README.md#stage-32-upper-motion-at-d54b625) | Sampled gaps stayed open. Bright edge fragmented before disappearing. Trial only. |
| 2026-12-27 | 95af495 | [Balcony clearance](audits/2026-12-27-portal/README.md#stage-32-balcony-at-95af495) | Clear pattern and closed returns. Trial only. |
| 2026-12-27 | 1d81eea | [Balcony cornice](audits/2026-12-27-portal/README.md#stage-32-cornice-at-1d81eea) | Bracket visible, balcony openings clipped. Trial only. |
| 2026-12-27 | f12290b | [Projected arch](audits/2026-12-27-portal/README.md#stage-32-reveal-at-f12290b) | Visible reveals, +98 triangles. Crown obscures a bracket. Trial only. |
| 2026-12-27 | e26dceb | [Lateral grille motion](audits/2026-12-27-portal/README.md#lateral-motion-at-e26dceb) | Procedural bars had the smallest contrast changes across 21 poses. Keep procedural. |
| 2026-12-27 | d456d6a | [Hybrid arch](audits/2026-12-27-portal/README.md#hybrid-trial-at-d456d6a) | Continuous distant grille, softer close bars. Four triangles saved for an extra draw. Keep procedural. |
| 2026-12-27 | f127dce | [Baked arch](audits/2026-12-27-portal/README.md#baked-trial-at-f127dce) | Better distant grille contrast coverage. Extra draw and 1.33 MiB. Trial only. |
| 2026-12-27 | df39736 | [Procedural entrance](audits/2026-12-27-portal/README.md#procedural-baseline-at-df39736) | All 63 triangles contribute frontally. Keep as control. |
| 2026-12-27 | 4d831b1 | [Entrance controls](audits/2026-12-27-portal/README.md#production-controls-at-4d831b1) | Twelve UHD 620 frames. Distant bars drop out and a lamp partly obscures the flight view. |
| 2026-12-27 | db9d351 | [Entrance framing](audits/2026-12-27-portal/README.md) | Central City Hall arch fits four views. See captures above. |
| 2026-12-27 | 08b3ca6 | [Stage 2 summary](audits/2026-12-27-stage-2/README.md) | No savings shipped. All 30 warm desktop legs missed p95. Keep default detail frozen. |
| 2026-12-27 | da8e4c8 | [Desktop vignette retry](audits/2026-12-27-vignette/desktop/README.md) | Warm candidate stalled seven times. Input stopped control. Keep separate passes. |
| 2026-12-27 | b7535cd | [Building occlusion](audits/2026-12-27-occlusion/README.md) | Defer until hidden batches account for measurable street cost. |
| 2026-12-27 | 2efaf0f | [City Hall frontages](audits/2026-12-27-frontages/README.md) | 13 extra peak draws saved 240 peak triangles. Keep merged relief. |
| 2026-12-27 | 5cd4d94 | [Projected crown size](audits/2026-12-27-crown-lod/README.md) | Unchanged opening GPU and stale shadows. Keep full crowns. |
| 2026-12-27 | 757d1c5 | [Tree crown cost](audits/2026-12-27-crowns/README.md) | Removing branches saved 0.23 ms warm GPU in one pair. Keep full crowns. |
| 2026-12-27 | 6775e54 | [Distant posts](audits/2026-12-27-post-lod/README.md) | Mixed GPU timings and stale shadows. Keep one batch. |
| 2026-12-27 | 4c1b2f3 | [Garden post segments](audits/2026-12-27-segments/README.md) | 25 extra peak draws saved 0.04 ms warm GPU. Keep one batch. |
| 2026-12-27 | 521b16a | [Garden post cost](audits/2026-12-27-posts/README.md) | Hiding posts saved 0.94 ms warm GPU in one noisy pair. Test spatial segments. |
| 2026-12-27 | 5c4650c | [Merged vignette](audits/2026-12-27-vignette/README.md) | One fewer draw, warm GPU down 0.43 ms in one pair. Keep experimental. |
| 2026-12-26 | ee8089c | [Bloom levels](audits/2026-12-26-bloom/README.md) | Keep five. Three narrowed the halo with no clear GPU gain. |
| 2026-12-26 | 444d4dd | [Golden hour passes](audits/2026-12-26-golden/README.md) | Warm GPU 10.59 ms, bloom 1.44 ms. Keep lens enabled. |
| 2026-12-26 | 00d11c1 | [Thermal loop on UHD 620](audits/2026-12-26-thermal/README.md) | Xvfb late median 45.29 FPS. Lap 7 had 15 warm stalls. Desktop pending. |
| 2026-12-26 | 0e84193 + thermal runner | [Offline thermal replay](PROGRESS.md#thermal-loop-preparation) | Synthetic slowdown isolated to lap 12. Hardware pending. |
| 2026-12-26 | a986ec0 | [Fourth adaptive desktop pair](audits/2026-12-26-desktop-adaptive/README.md#fourth-desktop-pair) | Idle reset in both runs. Four warm candidate gaps over 100 ms. |
| 2026-12-26 | 35b5c3e | [Passive desktop control](audits/2026-12-26-desktop-adaptive/README.md#passive-desktop-control) | No idle resets in ten minutes outside the benchmark. |
| 2026-12-26 | 6cc0b48 | [Adaptive desktop samples](audits/2026-12-26-desktop-adaptive/README.md#sampled-desktop-pair) | Idle reset twice about five minutes apart. Warm p95 33.4 ms. |
| 2026-12-26 | dc40b95 | [Firefox desktop](audits/2026-12-26-firefox/README.md#desktop-wayland) | UHD 620 input passed. Idle reset leaves pacing inconclusive. |
| 2026-12-26 | a245ce7 | [Desktop noon trace](audits/2026-12-26-noon-trace/README.md#desktop-comparison) | Software Viz on both displays. Desktop warm maximum 66.7 ms, p95 still 33.4 ms. |
| 2026-12-26 | 60645c4 + tracing | [Noon trace under Xvfb](audits/2026-12-26-noon-trace/README.md) | [Warm gap replay](audits/2026-12-26-noon-trace/README.md#offline-comparison-check) overlapped a 160.7 ms Viz draw. Desktop presentation unverified. |
| 2026-12-26 | a0f7041 | [Warm noon gaps](audits/2026-12-26-desktop-fixed/README.md#warm-noon-gaps) | Callback starts were 117.8 and 33.2 ms apart. Presentation remains unknown. |
| 2026-12-26 | 1f0baf0 + validation | [Replay configuration](PROGRESS.md#replay-configuration) | Reject empty comparisons. Six archived reports unchanged. |
| 2026-12-26 | a203bf5 + report fix | [Manifest coverage](PROGRESS.md#manifest-coverage) | Reject missing, duplicate and extra entries. Six archived reports unchanged. |
| 2026-12-26 | 8a04d3a + runner test | [Candidate failure recovery](PROGRESS.md#candidate-failure-recovery) | Both simulated failures preserved available profiles and diagnostics. Replay identifies the unfinished recording. |
| 2026-12-26 | 93cb225 + report fix | [One-sided GPU timers](PROGRESS.md#one-sided-gpu-timers) | Check warm candidate budgets even when control timers are missing. Seven classic pairs unchanged. |
| 2026-12-26 | b8f1517 + report checks | [Detail route replay](PROGRESS.md#detail-route-replay) | Verified 48 synthetic rows. Reject unknown stage indices. Seven classic pairs unchanged. |
| 2026-12-26 | 25d2a4b + report checks | [Timestamp replay](PROGRESS.md#timestamp-replay) | Seven pairs passed. Reject inconsistent timing before comparing versions. |
| 2026-12-26 | b2da961 | [Adaptive desktop window](audits/2026-12-26-desktop-adaptive/README.md) | Both pairs overlapped desktop input. Pacing comparison inconclusive. |
| 2026-12-26 | a0f7041 | [Desktop fixed window on UHD 620](audits/2026-12-26-desktop-fixed/README.md) | Six warm routes at p95 33.4 ms. Both noon runs had a gap over 100 ms. |
| 2026-12-26 | 0ef62bd | [Desktop blank canvas on UHD 620](audits/2026-12-26-blank/README.md#intel-uhd-620-on-the-desktop) | Quiet repeat sustained 59.81 FPS with no gaps over 100 ms. |
| 2026-12-26 | 58f6d6e | [Adaptive fullscreen on UHD 620](audits/2026-12-26-adaptive-fullscreen/README.md) | All warm frames used 1056 × 594 under Xvfb. Budget missed. |
| 2026-12-26 | edb7b1b | [UHD 620 lifecycle](audits/2026-12-26-lifecycle/README.md#uhd-620-under-xvfb) | Pause and hidden tab stopped draws under Xvfb. Both resumes passed. |
| 2026-12-26 | edb7b1b | [UHD 620 input](audits/2026-12-26-input/README.md#uhd-620-under-xvfb) | Four legs passed with the default timeout. Zero idle draws. |
| 2026-12-26 | 1494b04 | [Blank canvas on UHD 620](audits/2026-12-26-blank/README.md#intel-uhd-620-under-xvfb) | Xvfb sustained 59.96 FPS. |
| 2026-12-26 | b502573 + harness | [Fullscreen on UHD 620](audits/2026-12-26-fullscreen/README.md) | Verified 1920 × 1080 under Xvfb. Fixed mode missed budget. |
| 2026-12-26 | c5661c0 | [Firefox input](audits/2026-12-26-firefox/README.md) | Capture and idle passed on software rendering. [Replay](audits/2026-12-26-firefox/README.md#offline-replay-of-walking-intervals) excludes the initial idle gap. Desktop follow-up above. |
| 2026-12-26 | b21e34a + harness | [Pause and tab visibility](audits/2026-12-26-lifecycle/README.md) | SwiftShader stopped drawing and resumed walking. Intel follow-up above. |
| 2026-12-26 | d360bf7 + control | [Blank canvas](audits/2026-12-26-blank/README.md) | SwiftShader missed pacing targets without the scene. |
| 2026-12-26 | d34a547 | [Xvfb input smoke](audits/2026-12-26-input/README.md) | Four waypoints passed on SwiftShader with extended timeout. |
| 2026-12-26 | a076c26 + profiler | [Xvfb identical bundles](audits/2026-12-26-xvfb/README.md) | Both modes reproduced. High variance, warm budget missed. |
| 2026-12-26 | a076c26 + profiler | [Interrupted desktop comparison](audits/2026-12-26-desktop-interrupted/README.md) | Inconclusive. Control only. |
| 2026-12-26 | d1de6ab | [UHD 620, two fixed runs and one adaptive walk](audits/2026-12-26-uhd620/README.md) | Baseline incomplete. Repair the route and verify desktop presentation. |
| Through 2026-12-23 | Multiple | [Earlier measurements, including Iris Xe](../PERFORMANCE.md) | Preserve historical settings and results for comparison. |

## Acceptance budget v2

Effective 28 December 2026. [Hardware rationale](HARDWARE.md).
The Samsung phone and Iris Xe 46A6 laptop are the two primary devices.
Explore appearance and geographic coverage first. Measure before enabling
a change by default. Record missing coverage separately for each device.
UHD 620 testing is deferred and does not gate either target.

| Warm metric | Standard · Iris Xe | Mobile · Samsung |
| --- | ---: | ---: |
| Mean FPS | ≥ 40, aim for 60 | ≥ 30 |
| Worst full second | ≥ 30 frames | ≥ 30 frames |
| Render interval p95 | ≤ 33.5 ms | ≤ 33.5 ms |
| Intervals over 100 ms | 0 | 0 |
| GPU mean / p95 | ≤ 20 / 25 ms | record for diagnosis |
| JavaScript callback mean | ≤ 5 ms | record for diagnosis |
| Draws in two settled seconds without visible motion | 0 | 0 |

At 60 Hz two refresh periods take 33.333… ms. Allow 33.5 ms for clock
precision and small cadence variation, including 59.94 Hz. This is a
fixed 30 FPS pacing target on all displays. Never round before checking.
Keep raw p95 and compare tails even within budget. See the
[archived replay](audits/2026-12-28-budget/README.md).

Check every clean warm repeat, light, section and complete route.
Distinguish camera holds with ongoing rendering from intentional idle,
which is excluded. A stall during a hold still matters. Record cold
startup, first encounters and returns separately. Investigate any first
gap over 100 ms and block a repeatable new hitch after input starts.
Check first submission separately when the trace starts after that draw.

Use the normal mobile viewport and adaptive native laptop fullscreen
for the user-facing
verdict. Keep fixed scale and windowed results for attribution and quality
checks. Report display and buffer sizes together. Include matched
1920 × 1080 buffers when possible. Xvfb alone cannot establish acceptance.

### Budget agreed on 26 December 2026

Historical v1 reports used the standard limits above on UHD 620 with
p95 ≤ 33.3 ms. Preserve those verdicts. Label any new replay with v2.

### Measurement conventions

Use the smallest count of renders in a complete trailing second ending
at each render as the initial sustained-floor check. Report gaps separately.
Use total intervals divided by elapsed seconds for mean FPS. Record p99, maximum, intervals
over 35 ms, CPU p95, scale distribution, peak calls, triangles including
instances and upload or memory changes. CPU and GPU overlap. Missing GPU
timers mean unknown. The profiler's late percentage measures missed
refreshes and depends on display Hz.

[ADR 0007](../adr/0007-integrated-laptop-gpu-as-the-floor.md) retired
the triangle cap. Track deltas by view and batch. Investigate large
changes using GPU timings. The December peak of 223,504 submitted
triangles is a reference point only. Keep startup within the existing
5 MB compressed and six-second targets using the historical cold protocol.

## Routine for each rendering change

Device runs in steps 2 and 3 happen once, as the last check before a release and
after the owner accepts the work. They do not follow each change. See the
[device run rules](RUN-QUEUE.md#when-a-run-happens).

1. State the hypothesis, expected visible gain, affected views and one
   change to test. Use a production control and candidate with the same
   snapshot, route version, settings, viewport, power and browser backend.
   This applies to materials, textures, geometry, shadows, postprocessing,
   animation, visibility and optimizations. Documentation alone needs no run.
2. Before the release, run a focused before/after comparison on the Iris Xe.
   Check the Samsung when a [phone risk](RUN-QUEUE.md#which-device) applies.
   Use [Auto walk](../PERFORMANCE.md#profile-a-real-machine)
   for fixed scale and a matched adaptive recording for actual use.
   Until stage 1 lands, also record the affected location by hand.
   Capture first entry and warm returns. Keep both results and matching
   screenshots. Check pause, hidden tab, overhead map and idle draws.
3. For acceptance of a substantial change, run at least three alternating
   pairs, reversing order between pairs. Test all three lights
   on the laptop at 1280 × 720 DPR 1 and native fullscreen. Log background
   load, power and renderer. Use Xvfb for diagnostics. Compare medians,
   spread and individual bad runs. Repeat noisy or conflicting results.
   At stage boundaries check a ten-minute loop and browser compatibility.
4. Apply the decision rules below to each path separately. Report absolute
   misses, changes against control and uncertainty independently.
5. Save an [audit record](TEMPLATE.md) and add it to the archive above.
   Retain failed trials and record the decision to keep, revise or revert.
   Link the evidence from the relevant GitHub issue when applicable.

## Decision rules

- **Optimization.** Require repeatable savings at equal visual quality.
  Reject a reproducible loss outside control variation. A recovery can
  improve an already failing control. Keep remaining deficits open.
- **Visible feature.** Document the visible gain before timing. With all
  applicable limits met, allow up to 5% median paired FPS cost per section
  and route, including the cumulative comparison with the last accepted
  baseline before the feature series. Compute each loss as
  (control FPS − candidate FPS) / control FPS. For example, 60 to 58 is
  eligible and 50 to 35 fails. Review any repeatable CPU or GPU increase
  against remaining headroom. This allowance never excuses worse sustained
  floor below target, new stalls, repeatable tail deterioration beyond
  clock precision, hidden resolution cuts or visible defects.
- **Device differences.** Allow different view distances, effects and
  actor counts. Verify the selected path on each target. Preserve URL
  access, controls, pause, visibility, overhead map, resume and idle
  behavior. Use the report’s compatibility column for mobile pacing.
- **Inconclusive.** Missing required device runs or metrics, conflicting
  pairs and unexplained outliers leave the affected path experimental.
  Keep failed runs. Repeat only to resolve the decision. Record reasons
  for excluding interrupted runs. A benchmark exit code alone cannot
  approve a feature.

## Device checks

Use the same build and route on both devices. Record the phone model,
refresh setting, touch behavior, sustained pacing and heat. The mobile
limits are provisional. The reported smooth experience is anecdotal.
There is no mobile 120 FPS acceptance target. Keep historical UHD 620
comparisons available for a later optimization pass.
