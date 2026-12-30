# Opening sky

Compared the shipped winter posters with the first live frame on local Intel
UHD 620 in muted Chrome at 1440 × 900 and 390 × 900. At noon, golden hour,
dusk and night the cloud formations line up. The wide night view also shows
the same full moon. The live sky stayed still through a four-second wait
on the welcome card and a resize event. The top 200 rows of the two live
captures were pixel-identical in all eight pairs. The WebP posters and the
live frames differ in compression and NPC colours.

Only the opening sky is held. The dome still prepares the other skies.
Walking, starting the flight or changing the light releases the wind.
No new draws or shader programs. No device timings on Iris Xe or Samsung.

[Noon poster](poster.webp) and [live view](live.webp).

## Contact shadows

[Before](before.webp) and [after](after.webp) at the guide, looking from
(54.5, −32.4) at noon. Also checked golden hour, dusk and night. The group
leaves at night. The 15 people across six events now use two soft contact
patches each, in one extra draw per visible event with people. Only the
child and guide group update their patches during movement. No extra
shadow map renders or animation frames. Device timings still pending.
