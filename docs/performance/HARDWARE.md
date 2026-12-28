# Hardware reference candidates, 28 December 2026

Research for the [v2 acceptance protocol](README.md#acceptance-budget-v2). No new benchmark.

## Who might visit

Use Serbia and Europe as proxies until we have measurements from visitors.
StatCounter's November 2026 page views split as follows. These percentages
describe traffic. A person can contribute many views.

| Region | Phone | Desktop including laptops | Tablet | Windows within desktop |
| --- | ---: | ---: | ---: | ---: |
| [Serbia](https://gs.statcounter.com/platform-market-share/desktop-mobile-tablet/serbia) | 56.02% | 43.45% | 0.54% | [89.33%](https://gs.statcounter.com/os-market-share/desktop/serbia) |
| [Europe](https://gs.statcounter.com/platform-market-share/desktop-mobile-tablet/europe) | 53.52% | 44.25% | 2.23% | [76.59%](https://gs.statcounter.com/os-market-share/desktop/europe) |

## Desktop reference

[Web3D Survey](https://web3dsurvey.com/) collects reports on participating
sites including Three.js. The audience is self-selected. Reports can repeat.
In the [Intel table](https://web3dsurvey.com/webgl2/vendors/Google%20Inc.%20%28Intel%29),
Google Inc. (Intel) accounted for 42.17% of identified Windows WebGL 2
reports. Within that group, sum only the published Windows rows naming
each family. Values below are shares in percentage points on the lookup date.

| Family | Device IDs in order | Shares | Sum |
| --- | --- | --- | ---: |
| Iris Xe | 9A49, A7A1, 46A6, 46A8, A7A0 | 7.15 + 2.82 + 2.72 + 2.45 + 2.19 | 17.33% |
| UHD 620 | 5917, 3EA0 | 2.33 + 2.08 | 4.41% |

The listed Windows rows cover 81.05% of that Intel group. Generic names,
omitted rows and the mix of laptops and desktops prevent a median estimate.
The [AMD table](https://web3dsurvey.com/webgl2/vendors/Google%20Inc.%20%28AMD%29)
also has many generic Radeon names. Avoid assigning them to one generation.

Approximate PassMark G3D scores give an independent scale for test selection.
[UHD 620 and Iris Xe](https://www.videocardbenchmark.net/compare/3805vs4265/Intel-UHD-Graphics-620-vs-Intel-Iris-Xe)
score 1,040 and 2,591. [Radeon Vega 8 and 780M](https://www.videocardbenchmark.net/compare/4818vs3895/Radeon-780M-vs-Radeon-Vega-8)
score 1,562 and 6,780. These aggregates cannot predict browser FPS.

Use the available [Iris Xe 46A6](../p6/profile-iris-xe-after.json.gz)
as a provisional standard graphics reference. The browser reported 20
logical processors. Do not generalize its CPU results to ordinary laptops.
[Prior runs](../PERFORMANCE.md#evening-effects-in-full-screen-on-iris-xe)
predate the current route and include no test walkers. Keep UHD 620 as
the compatibility check. Include Apple Silicon with Safari when available
to check a different browser and graphics stack.

Compare the same build and route at 1920 × 1080 drawing buffer, then native
adaptive fullscreen. Record actual buffer sizes. [European desktop traffic](https://gs.statcounter.com/screen-resolution-stats/desktop/europe)
most often reported 1920 × 1080 (32.44%). Screen statistics alone cannot
establish the canvas resolution. Keep existing protocol runs separate.

## Mobile reference

[Samsung accounted for 38.27%](https://gs.statcounter.com/vendor-market-share/mobile/serbia)
of Serbian mobile page views. Identify the available phone before assigning
a tier. Include a modest Android device if the Samsung is a flagship.
Mali-G57 MC2 accounted for 25.12% within [Google Inc. (ARM)](https://web3dsurvey.com/webgl2/vendors/Google%20Inc.%20%28ARM%29)
on Android and Adreno 619 for 9.58% within [Google Inc. (Qualcomm)](https://web3dsurvey.com/webgl2/vendors/Google%20Inc.%20%28Qualcomm%29)
on Android. These are candidates for coverage. Check sustained walking,
touch and heating independently of desktop performance.
